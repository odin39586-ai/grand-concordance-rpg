import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Transport } from "../worker/src/v3-transport-api.js";
import { getV3TravelRoutes, validateV3TravelRoute, getV3TravelEvent } from "../worker/src/v3-transport.js";
function makeDb(){
 const DB={prepare(sql){const s={sql,bind(...args){s.args=args;return s;},async first(){if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};if(sql.includes("v2_world_progress"))return {xp:0};if(sql.includes("v3_specialist_offers"))return null;if(sql.includes("v3_vehicle_ownership"))return null;return null;},async all(){if(sql.includes("v3_vehicle_ownership"))return {results:[]};return {results:[]};},async run(){return {meta:{changes:1}};}};return s;}};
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


test("vehicle route graph connects all seven realms with compatible transport modes",()=>{
 const routes=getV3TravelRoutes("aether");
 assert.ok(routes.some(route=>route.to==="verdant"&&route.vehicleTypes.includes("ground")));
 assert.ok(routes.some(route=>route.to==="tide"&&route.vehicleTypes.includes("ship")));
 assert.ok(routes.some(route=>route.to==="sky"&&route.vehicleTypes.includes("airship")));
 assert.equal(validateV3TravelRoute({routeId:"aether-verdant-road",currentRealm:"aether",vehicleType:"ground"}).ok,true);
 assert.equal(validateV3TravelRoute({routeId:"aether-verdant-road",currentRealm:"aether",vehicleType:"ship"}).ok,false);
 assert.equal(validateV3TravelRoute({routeId:"aether-verdant-road",currentRealm:"verdant",vehicleType:"ground"}).ok,false);
 assert.equal(getV3TravelRoutes("frost").length,3);
});

test("all eight military branches have branch-specific vehicle options", async () => {
 const { getV3VehicleBlueprints, validateV3VehicleOperation } = await import("../worker/src/v3-transport.js");
 const branches = [
  "Terrafort Legion","Naval Defence","Aerial Defence","Concordant Vanguard Corps",
  "Dreadmarch Covenant","Abyssal Dominion","Ebonwing Host","Eclipse Directorate"
 ];
 for (const branch of branches) {
  const options = getV3VehicleBlueprints(branch);
  assert.ok(options.length >= 1, `missing vehicle for ${branch}`);
  for (const vehicle of options) {
   assert.equal(validateV3VehicleOperation({ blueprintId: vehicle.id, branch, specialistUnlocked: true }).ok, true);
  }
 }
 assert.equal(validateV3VehicleOperation({ blueprintId: "eclipse-void-sloop", branch: "Dreadmarch Covenant" }).ok, false);
 assert.equal(validateV3VehicleOperation({ blueprintId: "vanguard-concordant-escort", branch: "Concordant Vanguard Corps" }).ok, false);
 assert.equal(validateV3VehicleOperation({ blueprintId: "vanguard-concordant-escort", branch: "Concordant Vanguard Corps", specialistUnlocked: true }).ok, true);
 assert.equal(validateV3VehicleOperation({ blueprintId: "eclipse-void-sloop", branch: "Eclipse Directorate" }).ok, false);
 assert.equal(validateV3VehicleOperation({ blueprintId: "eclipse-void-sloop", branch: "Eclipse Directorate", specialistUnlocked: true }).ok, true);
});

test("travel encounters are deterministic, route-specific and non-economic",()=>{
 const first=getV3TravelEvent({routeId:"aether-verdant-road",requestId:"journey_00000001"});
 const second=getV3TravelEvent({routeId:"aether-verdant-road",requestId:"journey_00000001"});
 assert.deepEqual(first,second);
 assert.equal(first.impact,"narrative-only");
 assert.ok(first.title&&first.description);
});
