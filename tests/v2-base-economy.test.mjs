import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {V2_CRAFT_RECIPES} from "../worker/src/v2-world.js";
import {getV2OutpostStorageCapacity,getV2OutpostUpgradeCost,getV2OutpostHourlyProduction,V2_OUTPOST_MAX_LEVEL} from "../worker/src/v2-base-progression.js";

function fixture(){
 const db=new DatabaseSync(":memory:");
 db.exec(`
  PRAGMA foreign_keys=ON;
  CREATE TABLE users(id TEXT PRIMARY KEY);
  CREATE TABLE v2_world_resources(user_id TEXT PRIMARY KEY REFERENCES users(id),wood INTEGER NOT NULL,stone INTEGER NOT NULL,essence INTEGER NOT NULL,updated_at INTEGER NOT NULL);
  CREATE TABLE v2_base_outposts(user_id TEXT NOT NULL REFERENCES users(id),tier TEXT NOT NULL,realm_id TEXT NOT NULL,level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 12),created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(user_id,tier));
  CREATE TABLE v2_owned_equipment(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),recipe_id TEXT NOT NULL,created_at INTEGER NOT NULL);
  INSERT INTO users VALUES('player-a');
  INSERT INTO v2_world_resources VALUES('player-a',1000,1000,1000,1);
  INSERT INTO v2_base_outposts VALUES('player-a','Easy','aether',1,10,10);
 `);
 return db;
}

function upgrade(db,userId,tier,now){
 const base=db.prepare("SELECT level FROM v2_base_outposts WHERE user_id=? AND tier=?").get(userId,tier);
 if(!base||base.level>=V2_OUTPOST_MAX_LEVEL)return false;
 const cost=getV2OutpostUpgradeCost(base.level);
 db.exec("BEGIN IMMEDIATE");
 try{
  const paid=db.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?")
   .run(cost.wood,cost.stone,cost.essence,now,userId,cost.wood,cost.stone,cost.essence);
  const raised=db.prepare("UPDATE v2_base_outposts SET level=level+1,updated_at=? WHERE user_id=? AND tier=? AND level=? AND changes()=1")
   .run(now,userId,tier,base.level);
  db.exec("COMMIT");
  return paid.changes===1&&raised.changes===1;
 }catch(error){db.exec("ROLLBACK");throw error;}
}

test("upgrade progression charges exactly once, blocks underfunded upgrades and stops at level twelve",()=>{
 const db=fixture();
 try{
  for(let level=1;level<12;level++)assert.equal(upgrade(db,"player-a","Easy",level+20),true);
  assert.equal(db.prepare("SELECT level FROM v2_base_outposts WHERE user_id='player-a'").get().level,12);
  assert.equal(upgrade(db,"player-a","Easy",99),false);
  const before=db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get();
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM v2_base_outposts").get().n,1);
  assert.deepEqual({...before},{wood:1000-[3,4,5,6,8,10,12,15,18,20,24].reduce((a,b)=>a+b,0),stone:1000-[2,3,4,5,6,7,9,12,14,17,20].reduce((a,b)=>a+b,0),essence:1000-[0,0,0,0,1,2,3,5,7,9,12].reduce((a,b)=>a+b,0)});
  db.prepare("UPDATE v2_world_resources SET wood=0,stone=0,essence=0 WHERE user_id='player-a'").run();
  assert.equal(upgrade(db,"player-a","Easy",100),false);
  assert.equal(db.prepare("SELECT level FROM v2_base_outposts WHERE user_id='player-a'").get().level,12);
 }finally{db.close();}
});

test("crafting enforces the recipe's facility gate and never spends materials on a failed craft",()=>{
 const db=fixture();
 try{
  const recipe=V2_CRAFT_RECIPES["concordance-sevenfold-circlet"];
  const attempt=()=>{
   const level=db.prepare("SELECT MAX(level) AS level FROM v2_base_outposts WHERE user_id='player-a'").get().level||0;
   if(level<(recipe.minBaseLevel||3))return false;
   db.exec("BEGIN IMMEDIATE");
   try{
    const paid=db.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?")
     .run(recipe.wood,recipe.stone,recipe.essence,"player-a",recipe.wood,recipe.stone,recipe.essence);
    const owned=db.prepare("INSERT INTO v2_owned_equipment(id,user_id,recipe_id,created_at) SELECT 'crafted-1',?,?,100 WHERE changes()=1")
     .run("player-a","concordance-sevenfold-circlet",100);
    db.exec("COMMIT");
    return paid.changes===1&&owned.changes===1;
   }catch(error){db.exec("ROLLBACK");throw error;}
  };
  const before=db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get();
  assert.equal(attempt(),false);
  assert.deepEqual({...db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get()},{...before});
  db.prepare("UPDATE v2_base_outposts SET level=12 WHERE user_id='player-a' AND tier='Easy'").run();
  db.prepare("UPDATE v2_world_resources SET wood=0,stone=0,essence=0 WHERE user_id='player-a'").run();
  assert.equal(attempt(),false);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM v2_owned_equipment").get().n,0);
 }finally{db.close();}
});

test("storage and hourly production stay bounded across multiple outposts",()=>{
 const db=fixture();
 try{
  db.prepare("UPDATE v2_base_outposts SET level=12 WHERE user_id='player-a' AND tier='Easy'").run();
  db.prepare("INSERT INTO v2_base_outposts VALUES('player-a','Medium','verdant',9,10,10)").run();
  const bases=db.prepare("SELECT level FROM v2_base_outposts WHERE user_id='player-a'").all();
  const cap=getV2OutpostStorageCapacity(bases);
  assert.equal(cap,5750);
  const hourly=bases.reduce((sum,base)=>{
   const rates=getV2OutpostHourlyProduction(base.level);
   for(const key of Object.keys(sum))sum[key]+=rates[key];
   return sum;
  },{wood:0,stone:0,essence:0});
  assert.deepEqual(hourly,{wood:5,stone:4,essence:4});
  db.prepare("UPDATE v2_world_resources SET wood=MIN(?,wood+?),stone=MIN(?,stone+?),essence=MIN(?,essence+?) WHERE user_id=?")
   .run(cap,10000,cap,10000,cap,10000,"player-a");
  assert.deepEqual({...db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get()},{wood:cap,stone:cap,essence:cap});
 }finally{db.close();}
});
