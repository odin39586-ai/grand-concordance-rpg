import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Housing } from "../worker/src/v3-housing-api.js";

function db(){
 const DB={prepare(sql){let args=[];const s={sql,bind(...v){args=v;return s;},async first(){if(sql.includes("v2_realm_exploration"))return {realm_id:"aether"};if(sql.includes("v2_world_progress"))return {xp:0};return null;},async all(){if(sql.includes("v3_housing_plots"))return {results:[]};return {results:[]};},async run(){return {meta:{changes:0}};}};return s;},async batch(){return [{meta:{changes:0}},{meta:{changes:0}}];}};
 return DB;
}
const user={id:"housing-player"},headers={};
const url=new URL("https://game.test/api/v3/housing/state");
const getReq=()=>new Request(url);
const postReq=plotId=>new Request("https://game.test/api/v3/housing/claim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({plotId})});

test("housing state lists the current realm plot and its rank gate",async()=>{
 const response=await handleV3Housing(getReq(),{DB:db()},url,user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.currentRealm,"aether");
 assert.equal(data.worldRank,1);
 assert.equal(data.availablePlots.length,1);
 assert.equal(data.availablePlots[0].id,"aether-solspire-terrace");
 assert.equal(data.availablePlots[0].ok,false);
 assert.equal(data.availablePlots[0].requiredRank,10);
});
test("housing claims enforce current realm and rank on the server",async()=>{
 const wrongRealm=await handleV3Housing(postReq("verdant-heartwood-clearing"),{DB:db()},new URL("https://game.test/api/v3/housing/claim"),user,headers);
 assert.equal(wrongRealm.status,409);
 const lowRank=await handleV3Housing(postReq("aether-solspire-terrace"),{DB:db()},new URL("https://game.test/api/v3/housing/claim"),user,headers);
 assert.equal(lowRank.status,409);
 assert.equal((await lowRank.json()).requiredRank,10);
});
