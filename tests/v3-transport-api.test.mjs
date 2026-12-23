import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Transport } from "../worker/src/v3-transport-api.js";
import { getV3TravelRoutes, validateV3TravelRoute, getV3TravelEvent } from "../worker/src/v3-transport.js";
import { xpRequiredForV3Rank } from "../worker/src/v3-ranks.js";
function makeDb(){
 const DB={prepare(sql){const s={sql,bind(...args){s.args=args;return s;},async first(){if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};if(sql.includes("v2_world_progress"))return {xp:0};if(sql.includes("v3_specialist_offers"))return null;if(sql.includes("v2_realm_exploration"))return {realm_id:"aether"};if(sql.includes("v3_vehicle_ownership"))return null;return null;},async all(){if(sql.includes("v3_vehicle_ownership"))return {results:[]};return {results:[]};},async run(){return {meta:{changes:1}};}};return s;}};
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
test("transport route board exposes server-side realm rank requirements",async()=>{
 const response=await handleV3Transport(getReq(),{DB:makeDb()},stateUrl,user,headers);
 const data=await response.json();
 const verdant=data.routes.find(route=>route.id==="aether-verdant-road");
 assert.equal(verdant.requiredRank,6);
 assert.equal(verdant.rankUnlocked,false);
 assert.equal(verdant.available,false);
});

test("travel API rejects a destination realm before its minimum world rank",async()=>{
 const rank=20;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};
  if(sql.includes("v2_world_progress"))return {xp:xpRequiredForV3Rank(rank)};
  if(sql.includes("v3_specialist_offers"))return null;
  if(sql.includes("v2_realm_exploration"))return {realm_id:"aether"};
  if(sql.includes("v3_vehicle_travel_requests"))return null;
  return null;
 },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;},async batch(){throw new Error("A locked route must not create a travel request");}};
 const request=new Request("https://game.test/api/v3/transport/travel",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({routeId:"aether-pyra-road",vehicleId:"vehicle-1",requestId:"travel_locked_0001"})});
 const response=await handleV3Transport(request,{DB},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,403);
 assert.equal(data.requiredRank,21);
 assert.equal(data.realmId,"pyra");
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
 const all=["aether","verdant","pyra","tide","sky","umbra","frost"];
 const reached=new Set(["aether"]),queue=["aether"];
 while(queue.length){const from=queue.shift();for(const route of getV3TravelRoutes(from)){if(!reached.has(route.to)){reached.add(route.to);queue.push(route.to);}}}
 assert.deepEqual([...reached].sort(),all.sort(),"every realm must be reachable from Aetherion");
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

function makeOperationsDb(){
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},
   async first(){
    if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};
    if(sql.includes("v2_world_progress"))return {xp:0};
    if(sql.includes("v3_specialist_offers"))return null;
    if(sql.includes("v3_banner")||sql.includes("v3_vehicle_operation_requests"))return null;
    if(sql.includes("FROM v3_vehicle_ownership WHERE user_id=? AND id=?"))return {id:"vehicle-1",blueprint_id:"dreadmarch-war-wagon",branch:"Dreadmarch Covenant",vehicle_state_json:'{"status":"stored","durability":45}'};
    if(sql.includes("v2_character_roster"))return {slot:2};
    if(sql.includes("v3_vehicle_crew_assignments"))return null;
    return null;
   },
   async all(){return {results:[]};},
   async run(){return {meta:{changes:1}};}
  };return q;},
  async batch(statements){return statements.map(()=>({meta:{changes:1}}));}
 };
 return DB;
}
test("vehicle repair restores durability with a replay-safe operation record",async()=>{
 const request=new Request("https://game.test/api/v3/transport/repair",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({vehicleId:"vehicle-1",requestId:"repair_request_0001"})});
 const response=await handleV3Transport(request,{DB:makeOperationsDb()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.durability,100);
 assert.deepEqual(data.cost,{wood:10,stone:5,essence:2});
});
test("vehicle crew assignment requires an owned vehicle and unlocked companion slot",async()=>{
 const request=new Request("https://game.test/api/v3/transport/crew/assign",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({vehicleId:"vehicle-1",characterSlot:2,role:"navigator"})});
 const response=await handleV3Transport(request,{DB:makeOperationsDb()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.assignment.role,"navigator");
});


test("replayed vehicle repair requests return the stored result without a second resource debit",async()=>{
 const stored={ok:true,vehicleId:"vehicle-1",durability:100,cost:{wood:10,stone:5,essence:2}};
 let resourceDebitAttempted=false;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};
  if(sql.includes("v2_world_progress"))return {xp:0};
  if(sql.includes("v3_specialist_offers"))return null;
  if(sql.includes("v3_vehicle_operation_requests"))return {result_json:JSON.stringify(stored)};
  return null;
 },async all(){return {results:[]};},async run(){if(sql.includes("UPDATE v2_world_resources"))resourceDebitAttempted=true;return {meta:{changes:1}};}};return q;},async batch(){resourceDebitAttempted=true;return [{meta:{changes:1}}];}};
 const request=new Request("https://game.test/api/v3/transport/repair",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({vehicleId:"vehicle-1",requestId:"repair_replay_0001"})});
 const response=await handleV3Transport(request,{DB},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.deepEqual(data,stored);
 assert.equal(resourceDebitAttempted,false);
});

test("seasonal guardian mount rewards require a defeated spectacle, event claim and contribution",async()=>{
 const event={event_id:"frostbound-convergence",realm_id:"frost",boss_name:"Frostbound Titan",status:"defeated",damage:300};
 const saved={mount_id:"frostbound-convergence-guardian-mount",event_id:event.event_id,realm_id:event.realm_id,boss_name:event.boss_name,acquired_at:1234};
 let mountReads=0;
 const db={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},
  async first(){
   if(sql.includes("v3_player_identity"))return {campaign:"dark",branch:"Dreadmarch Covenant"};
   if(sql.includes("v2_world_progress"))return {xp:0};
   if(sql.includes("v3_specialist_offers"))return null;
   if(sql.includes("FROM v3_event_spectacles s JOIN v3_event_spectacle_contributions"))return event;
   if(sql.includes("FROM v3_mount_collection"))return ++mountReads===1?null:saved;
   return null;
  },
  async all(){return {results:[]};},
  async run(){return {meta:{changes:1}};}
 };return q;},async batch(){return [];}};
 const request=new Request("https://game.test/api/v3/transport/mounts/claim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({eventId:event.event_id})});
 const response=await handleV3Transport(request,{DB:db},new URL(request.url),user,headers),data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.ok,true);
 assert.equal(data.mount.mount_id,saved.mount_id);
 assert.equal(data.appearanceOnly,true);
 assert.deepEqual(data.bonuses,{travelSpeed:0,combat:0,progression:0});
});
