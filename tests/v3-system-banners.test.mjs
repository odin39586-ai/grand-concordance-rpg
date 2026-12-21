import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { getV3SystemBannerRotations, validateV3BannerDefinition, chooseV3BannerReward, handleV3Banners } from "../worker/src/v3-banners-api.js";
import { getV3NamedEventSchedule } from "../worker/src/v3-events.js";

test("system banner catalogue publishes all three tiers across five categories and both character campaigns",()=>{
 const now=Date.UTC(2026,11,20),banners=getV3SystemBannerRotations(now);
 assert.equal(banners.length,18);
 assert.equal(new Set(banners.map(x=>x.bannerId)).size,18);
 for(const tier of ["Classic","Supreme","Master"])for(const category of ["Characters","Weapons","Tools","Armour","Pets"]){
  const expected=category==="Characters"?2:1;
  assert.equal(banners.filter(x=>x.tier===tier&&x.category===category).length,expected);
 }
});

test("published system rotations have valid odds, rarity pools and faction boundaries",()=>{
 const now=Date.UTC(2026,11,20);
 for(const banner of getV3SystemBannerRotations(now)){
  assert.equal(Object.values(banner.publishedOdds).reduce((a,b)=>a+b,0),10000);
  assert.equal(validateV3BannerDefinition(banner,banner.startsAt).ok,true,banner.bannerId);
  const rarities=new Set(banner.rewardPool.map(item=>Number(item.stars)));
  const publishedRarities=Object.keys(banner.publishedOdds).map(Number).sort((a,b)=>a-b);
  if(banner.tier==="Supreme"){
   assert.deepEqual(publishedRarities,[3,4,5]);
   assert.equal(banner.pityRewardStars,6);
   assert.deepEqual([...rarities].sort((a,b)=>a-b),[3,4,5,6]);
   assert.equal(banner.rewardPool.some(item=>Number(item.stars)===6),true);
  }else assert.deepEqual([...rarities].sort((a,b)=>a-b),publishedRarities);
  if(banner.category==="Characters")assert.ok(banner.rewardPool.every(item=>item.campaign===banner.campaign));
  else assert.ok(banner.rewardPool.every(item=>item.campaign==="shared"));
 }
});

test("Light and Dark Master character banners have separate seven-star release pools",()=>{
 const now=Date.UTC(2026,11,20),banners=getV3SystemBannerRotations(now).filter(x=>x.tier==="Master"&&x.category==="Characters");
 const light=banners.find(x=>x.campaign==="light"),dark=banners.find(x=>x.campaign==="dark");
 const lightSeven=light.rewardPool.filter(x=>x.stars===7),darkSeven=dark.rewardPool.filter(x=>x.stars===7);
 assert.equal(lightSeven.length,2);assert.equal(darkSeven.length,2);
 assert.ok(lightSeven.every(x=>x.campaign==="light"&&x.releaseId));
 assert.ok(darkSeven.every(x=>x.campaign==="dark"&&x.releaseId));
 assert.notEqual(lightSeven[0].id,darkSeven[0].id);
 const activeIds=getV3NamedEventSchedule(2026).filter(e=>e.startsAt<=now&&e.endsAt>now).map(e=>e.id);
 const lightRoll=chooseV3BannerReward({definition:light,playerCampaign:"light",activeReleaseIds:activeIds,random:()=>.99999});
 const darkRoll=chooseV3BannerReward({definition:dark,playerCampaign:"light",activeReleaseIds:activeIds,random:()=>.99999});
 assert.equal(lightRoll.ok,true);
 assert.equal(darkRoll.ok,false);
});

test("system banner migration stores first-party definitions without attributing them to a player",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec(readFileSync(new URL("../worker/migrations/0057_v3_system_banner_rotations.sql",import.meta.url),"utf8"));
  const columns=db.prepare("PRAGMA table_info(v3_banner_system_definitions)").all().map(row=>row.name);
  assert.ok(columns.includes("banner_id"));
  assert.ok(columns.includes("reward_pool_json"));
  assert.ok(!columns.includes("created_by"));
  db.prepare("INSERT INTO v3_banner_system_definitions(banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").run("system-classic-tools","Classic","Tools","shared","Classic Tools Reliquary",100,200,'{"1":7000,"2":2500,"3":500}','[]',100);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_banner_system_definitions").get().count,1);
 }finally{db.close();}
});

test("Banner Hall seeds first-party system rotations and returns them without player attribution",async()=>{
 const systemRows=new Map(),eventRows=new Map(),wallet={classic_gems:0,supreme_gems:0,master_gems:0,diamonds:5000,duplicate_shards:0};
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},
   async first(){
    if(sql.includes("SELECT campaign FROM v3_player_identity"))return {campaign:"light"};
    if(sql.includes("SELECT xp FROM v2_world_progress"))return {xp:1000};
    if(sql.includes("SELECT classic_gems"))return wallet;
    if(sql.includes("SELECT role FROM user_roles"))return null;
    return null;
   },
   async all(){
    if(sql.includes("FROM v3_banner_system_definitions"))return {results:[...systemRows.values()]};
    return {results:[]};
   },
   async run(){return {meta:{changes:1}};}
  };return q;},
  async batch(items){
   for(const item of items){
    if(item.sql.includes("INSERT OR IGNORE INTO v3_banner_system_definitions")){
     const a=item.args;systemRows.set(a[0],{banner_id:a[0],tier:a[1],category:a[2],campaign:a[3],title:a[4],starts_at:a[5],ends_at:a[6],published_odds_json:a[7],reward_pool_json:a[8],created_at:a[9]});
    }else if(item.sql.includes("INSERT OR IGNORE INTO v3_named_events"))eventRows.set(item.args[0],item.args[0]);
   }
   return items.map(()=>({meta:{changes:1}}));
  }
 };
 const request=new Request("https://game.test/api/v3/banners");
 const response=await handleV3Banners(request,{DB},new URL(request.url),{id:"banner-player",username:"Player",email:"player@example.test"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.banners.length,18);
 assert.ok(data.banners.every(banner=>banner.source==="system"));
 assert.ok(data.banners.every(banner=>!Object.hasOwn(banner,"created_by")));
 assert.equal(data.exchangeRates.Classic,10);
 assert.equal(data.exchangeRates.Supreme,25);
 assert.equal(data.exchangeRates.Master,50);
 assert.ok(eventRows.size>=1);
 const again=await handleV3Banners(request,{DB},new URL(request.url),{id:"banner-player",username:"Player",email:"player@example.test"},{});
 assert.equal((await again.json()).banners.length,18);
 assert.equal(systemRows.size,18,"system rotations must seed idempotently");
});


test("Supreme banners publish only three-to-five-star odds and guarantee a random six-star on pull 100",()=>{
 const now=Date.UTC(2026,11,20),banners=getV3SystemBannerRotations(now).filter(x=>x.tier==="Supreme");
 assert.equal(banners.length,6);
 for(const banner of banners){
  assert.deepEqual(Object.keys(banner.publishedOdds).map(Number).sort((a,b)=>a-b),[3,4,5]);
  assert.equal(Object.values(banner.publishedOdds).reduce((a,b)=>a+b,0),10000);
  assert.equal(banner.pityRewardStars,6);
  assert.ok(banner.rewardPool.some(item=>Number(item.stars)===6));
  const ordinary=chooseV3BannerReward({definition:banner,playerCampaign:banner.campaign==="shared"?"light":banner.campaign,pityCount:98,random:()=>0.99999});
  assert.equal(ordinary.ok,true);
  assert.equal(ordinary.reward.stars,5);
  assert.equal(ordinary.pityTriggered,false);
  const guaranteed=chooseV3BannerReward({definition:banner,playerCampaign:banner.campaign==="shared"?"light":banner.campaign,pityCount:99,random:()=>0.99999});
  assert.equal(guaranteed.ok,true);
  assert.equal(guaranteed.reward.stars,6);
  assert.equal(guaranteed.pityTriggered,true);
 }
});


test("custom Supreme banner validation requires a six-star pity reward without publishing six-star odds",()=>{
 const base={tier:"Supreme",category:"Weapons",campaign:"shared",startsAt:100,endsAt:200,publishedOdds:{"3":6000,"4":2500,"5":1500},rewardPool:[{id:"supreme-3",stars:3,campaign:"shared"},{id:"supreme-4",stars:4,campaign:"shared"},{id:"supreme-5",stars:5,campaign:"shared"}]};
 assert.equal(validateV3BannerDefinition(base,100).ok,false);
 const complete={...base,rewardPool:[...base.rewardPool,{id:"supreme-6",stars:6,campaign:"shared"}]};
 const result=validateV3BannerDefinition(complete,100);
 assert.equal(result.ok,true);
 assert.equal(result.definition.pityRewardStars,6);
 assert.deepEqual(Object.keys(result.definition.publishedOdds),["3","4","5"]);
});
