import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Transport } from "../worker/src/v3-transport-api.js";
function makeDb(){
 const DB={prepare(sql){const s={sql,bind(...args){s.args=args;return s;},async first(){if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};if(sql.includes("v2_world_progress"))return {xp:0};if(sql.includes("v3_specialist_offers"))return null;if(sql.includes("v3_vehicle_ownership"))return null;return null;},async all(){if(sql.includes("v3_vehicle_ownership"))return {results:[]};return {results:[]};}};return s;}};
 return DB;
}
const user={id:"transport-player"},headers={};
const stateUrl=new URL("https://game.test/api/v3/transport/state");
const getReq=()=>new Request(stateUrl);
const claimReq=id=>new Request("https://game.test/api/v3/transport/claim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({blueprintId:id})});
test("transport state only lists vehicles authorized for the selected branch",async()=>{
 const response=await handleV3Transport(getReq(),{DB:makeDb()},stateUrl,user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.branch,"Dreadmarch Covenant");
 assert.deepEqual(data.vehicles.map(item=>item.id),["dreadmarch-war-wagon"]);
 assert.equal(data.mounts.travelSpeedBonus,0);
});
test("vehicle claims enforce branch and world-rank gates",async()=>{
 const db=makeDb();
 const locked=await handleV3Transport(claimReq("dreadmarch-war-wagon"),{DB:db},new URL("https://game.test/api/v3/transport/claim"),user,headers);
 assert.equal(locked.status,403);
 assert.equal((await locked.json()).requiredRank,10);
 const wrongBranch=await handleV3Transport(claimReq("terrafort-bastion-wagon"),{DB:db},new URL("https://game.test/api/v3/transport/claim"),user,headers);
 assert.equal(wrongBranch.status,403);
});
