import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Competition } from "../worker/src/v3-competition-api.js";

function database(){
 return {prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};
  if(sql.includes("FROM v2_world_progress"))return {xp:15000};
  if(sql.includes("FROM v3_character_progression"))return {rarity:3,evolution_stage:1,awakened:0};
  if(sql.includes("FROM v3_pvp_ratings"))return {rating:1350,wins:4,losses:2,draws:1,prestige:6};
  if(sql.includes("FROM v3_pvp_queue"))return null;
  return null;
 },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;}};
}
const user={id:"player-one"},headers={};
test("competitive state derives loadout and rating on the server and documents protected areas",async()=>{
 const request=new Request("https://game.test/api/v3/competition/state");
 const response=await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.profile.campaign,"light");
 assert.equal(data.profile.rating,1350);
 assert.equal(data.cosmeticOnlyRewards,true);
 assert.deepEqual(data.protectedZones,["story","academy","safe-hub","housing"]);
 assert.ok(data.profile.loadout.power>0);
});
test("unknown competition routes are left for the Worker router",async()=>{
 const request=new Request("https://game.test/api/v3/competition/not-a-route");
 assert.equal(await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers),null);
});

test("Concordance Cup exposes an eight-player knockout bracket without paid rewards",async()=>{
 const request=new Request("https://game.test/api/v3/competition/tournaments");
 const response=await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.format,"Eight-player single elimination");
 assert.equal(data.championReward,"Concordance Cup champion cosmetic and +5 prestige");
 assert.ok(Array.isArray(data.bracket));
});
