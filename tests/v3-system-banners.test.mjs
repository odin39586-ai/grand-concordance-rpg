import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { getV3SystemBannerRotations, validateV3BannerDefinition, chooseV3BannerReward } from "../worker/src/v3-banners-api.js";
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
  assert.deepEqual([...rarities].sort((a,b)=>a-b),Object.keys(banner.publishedOdds).map(Number).sort((a,b)=>a-b));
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
 const darkRoll=chooseV3BannerReward({definition:dark,playerCampaign:"dark",activeReleaseIds:activeIds,random:()=>.99999});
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
