import { getV3VehicleBlueprints, validateV3VehicleOperation, getV3TravelRoutes, validateV3TravelRoute, getV3TravelEvent } from "./v3-transport.js";
import { getV3RankProgress } from "./v3-ranks.js";
import { V2_REALM_GATES } from "./v2-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const REALM_MIN_RANK=Object.freeze(Object.fromEntries(V2_REALM_GATES.map(realm=>[realm.id,realm.minRank])));
const COSTS=Object.freeze({
 ground:{rank:10,wood:20,stone:10,essence:5},
 siege:{rank:25,wood:60,stone:60,essence:20},
 ship:{rank:10,wood:50,stone:20,essence:15},
 underwater:{rank:25,wood:70,stone:40,essence:40},
 airship:{rank:10,wood:70,stone:30,essence:40},
 "flying-vessel":{rank:25,wood:100,stone:60,essence:70}
});
async function identity(env,userId){return env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(userId).first();}
async function progression(env,userId){const row=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(userId).first();return getV3RankProgress(row?.xp||0).rank;}
async function specialist(env,userId){const row=await env.DB.prepare("SELECT status FROM v3_specialist_offers WHERE user_id=? ORDER BY offered_at DESC LIMIT 1").bind(userId).first();return row?.status==="accepted";}
async function currentRealm(env,userId){
 let row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
 if(row?.realm_id)return row.realm_id;
 const now=Date.now();
 await env.DB.prepare("INSERT OR IGNORE INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) VALUES(?,'aether',?,?,1,1)").bind(userId,now,now).run();
 row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
 return row?.realm_id||"aether";
}
function parseState(value){try{return JSON.parse(value||"{}")}catch{return {}}}
async function settleArrivedTravel(env,userId,now){
 const trip=await env.DB.prepare("SELECT request_id,vehicle_id,to_realm,arrives_at,status FROM v3_vehicle_travel_requests WHERE user_id=? AND status='traveling' AND arrives_at<=? ORDER BY departed_at LIMIT 1").bind(userId,now).first();
 if(!trip)return null;
 const vehicle=await env.DB.prepare("SELECT vehicle_state_json FROM v3_vehicle_ownership WHERE user_id=? AND id=?").bind(userId,trip.vehicle_id).first();
 const state=parseState(vehicle?.vehicle_state_json);
 const storedState=JSON.stringify({...state,status:"stored",lastArrivedAt:now});
 const arrivedResult=JSON.stringify({ok:true,requestId:trip.request_id,vehicleId:trip.vehicle_id,toRealm:trip.to_realm,status:"arrived",arrivedAt:now});
 const batch=await env.DB.batch([
  env.DB.prepare("UPDATE v3_vehicle_travel_requests SET status='arrived',result_json=? WHERE user_id=? AND request_id=? AND status='traveling' AND arrives_at<=?").bind(arrivedResult,userId,trip.request_id,now),
  env.DB.prepare("UPDATE v2_realm_exploration SET is_current=0 WHERE user_id=? AND is_current=1 AND changes()=1").bind(userId),
  env.DB.prepare("INSERT INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) SELECT ?,?,?,?,1,1 WHERE changes()=1 ON CONFLICT(user_id,realm_id) DO UPDATE SET last_visited_at=excluded.last_visited_at,visit_count=v2_realm_exploration.visit_count+1,is_current=1").bind(userId,trip.to_realm,now,now),
  env.DB.prepare("UPDATE v3_vehicle_ownership SET vehicle_state_json=? WHERE user_id=? AND id=? AND changes()=1").bind(storedState,userId,trip.vehicle_id)
 ]);
 if(!batch[0]?.meta?.changes||!batch[2]?.meta?.changes||!batch[3]?.meta?.changes)return null;
 return {requestId:trip.request_id,toRealm:trip.to_realm,status:"arrived",arrivedAt:now};
}
export async function handleV3Transport(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/transport/state","/api/v3/transport/claim","/api/v3/transport/travel","/api/v3/transport/repair","/api/v3/transport/crew/assign","/api/v3/transport/crew/remove","/api/v3/transport/mounts/claim"].includes(path))return null;
 const [playerIdentity,rank,specialistUnlocked]=await Promise.all([identity(env,user.id),progression(env,user.id),specialist(env,user.id)]);
 if(!playerIdentity?.branch)return json({error:"Choose your military branch before acquiring transport."},409,headers);
 const branch=playerIdentity.branch;
 if(request.method==="GET"&&path==="/api/v3/transport/state"){
  const now=Date.now();
  await currentRealm(env,user.id);
  await settleArrivedTravel(env,user.id,now);
  const realm=await currentRealm(env,user.id);
  const blueprints=["Concordant Vanguard Corps","Eclipse Directorate"].includes(branch)?(specialistUnlocked?getV3VehicleBlueprints(branch):[]):getV3VehicleBlueprints(branch);
  const [owned,activeTravel,history,crewAssignments]=await Promise.all([
   env.DB.prepare("SELECT id,blueprint_id,branch,vehicle_state_json,created_at FROM v3_vehicle_ownership WHERE user_id=? ORDER BY created_at").bind(user.id).all(),
   env.DB.prepare("SELECT request_id,vehicle_id,from_realm,to_realm,departed_at,arrives_at,status FROM v3_vehicle_travel_requests WHERE user_id=? AND status='traveling' ORDER BY departed_at DESC LIMIT 1").bind(user.id).first(),
   env.DB.prepare("SELECT request_id,from_realm,to_realm,departed_at,arrives_at,status FROM v3_vehicle_travel_requests WHERE user_id=? ORDER BY departed_at DESC LIMIT 10").bind(user.id).all(),
   env.DB.prepare("SELECT vehicle_id,character_slot,role,assigned_at FROM v3_vehicle_crew_assignments WHERE user_id=? ORDER BY assigned_at").bind(user.id).all()
  ]);
  const ownedRows=owned.results||[];
  const ownedIds=new Set(ownedRows.map(item=>item.blueprint_id));
  const blueprintById=new Map(getV3VehicleBlueprints().map(item=>[item.id,item]));
  const routes=getV3TravelRoutes(realm).map(route=>{
   const requiredRank=REALM_MIN_RANK[route.to]||1;
   const rankUnlocked=rank>=requiredRank;
   const compatible=ownedRows.find(item=>{
    const blueprint=blueprintById.get(item.blueprint_id),state=parseState(item.vehicle_state_json);
    const authorized=validateV3VehicleOperation({blueprintId:item.blueprint_id,branch,specialistUnlocked}).ok;
    return rankUnlocked&&authorized&&blueprint&&route.vehicleTypes.includes(blueprint.type)&&state.status!=="traveling"&&Number(state.durability??100)>0;
   });
   return {...route,requiredRank,rankUnlocked,available:Boolean(compatible),vehicleId:compatible?.id||null};
  });
  return json({ok:true,branch,worldRank:rank,specialistUnlocked,currentRealm:realm,activeTravel:activeTravel||null,travelHistory:history.results||[],routes,vehicles:blueprints.map(item=>({...item,requiredRank:COSTS[item.type]?.rank||10,cost:COSTS[item.type],owned:ownedIds.has(item.id)})),owned:ownedRows,crew:crewAssignments.results||[],mounts:{appearanceOnly:true,travelSpeedBonus:0,combatBonus:0,progressionBonus:0,collection:(await env.DB.prepare("SELECT mount_id,event_id,realm_id,boss_name,acquired_at FROM v3_mount_collection WHERE user_id=? ORDER BY acquired_at DESC").bind(user.id).all()).results||[],eligible:(await env.DB.prepare("SELECT s.event_id,s.realm_id,s.boss_name,c.damage FROM v3_event_spectacles s JOIN v3_event_spectacle_contributions c ON c.event_id=s.event_id AND c.user_id=? JOIN v3_event_claims r ON r.event_id=s.event_id AND r.user_id=? WHERE s.status='defeated' AND c.damage>=100 AND NOT EXISTS(SELECT 1 FROM v3_mount_collection m WHERE m.user_id=? AND m.event_id=s.event_id)").bind(user.id,user.id,user.id).all()).results||[]}},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/transport/mounts/claim"){
  const body=await request.json().catch(()=>({})),eventId=String(body?.eventId||"");
  if(!/^[a-z0-9-]{3,100}$/.test(eventId))return json({error:"Choose a valid completed seasonal spectacle."},400,headers);
  const [event,prior]=await Promise.all([
   env.DB.prepare("SELECT s.event_id,s.realm_id,s.boss_name,s.status,c.damage FROM v3_event_spectacles s JOIN v3_event_spectacle_contributions c ON c.event_id=s.event_id AND c.user_id=? JOIN v3_event_claims r ON r.event_id=s.event_id AND r.user_id=? WHERE s.event_id=?").bind(user.id,user.id,eventId).first(),
   env.DB.prepare("SELECT mount_id,event_id,realm_id,boss_name,acquired_at FROM v3_mount_collection WHERE user_id=? AND event_id=?").bind(user.id,eventId).first()
  ]);
  if(prior)return json({ok:true,alreadyOwned:true,mount:prior,appearanceOnly:true},200,headers);
  if(!event||event.status!=="defeated"||Number(event.damage)<100)return json({error:"Earn the seasonal event reward and contribute to defeating its guardian before claiming this mount."},403,headers);
  const mount={mountId:event.event_id+"-guardian-mount",eventId:event.event_id,realmId:event.realm_id,bossName:event.boss_name,acquiredAt:Date.now()};
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO v3_mount_collection(user_id,mount_id,event_id,realm_id,boss_name,acquired_at) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_event_spectacles WHERE event_id=? AND status='defeated') AND EXISTS(SELECT 1 FROM v3_event_claims WHERE user_id=? AND event_id=?) AND EXISTS(SELECT 1 FROM v3_event_spectacle_contributions WHERE user_id=? AND event_id=? AND damage>=100)").bind(user.id,mount.mountId,eventId,event.realm_id,event.boss_name,mount.acquiredAt,eventId,user.id,eventId,user.id,eventId).run();
  const saved=await env.DB.prepare("SELECT mount_id,event_id,realm_id,boss_name,acquired_at FROM v3_mount_collection WHERE user_id=? AND event_id=?").bind(user.id,eventId).first();
  if(!saved)return json({error:"The mount reward could not be recorded. Refresh and try again."},503,headers);
  return json({ok:true,alreadyOwned:!inserted.meta?.changes,mount:saved,appearanceOnly:true,bonuses:{travelSpeed:0,combat:0,progression:0}},inserted.meta?.changes?201:200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/transport/claim"){
  const body=await request.json().catch(()=>({}));
  const blueprintId=String(body?.blueprintId||"");
  const validation=validateV3VehicleOperation({blueprintId,branch,specialistUnlocked});
  if(!validation.ok)return json({error:validation.error},403,headers);
  const blueprint=validation.blueprint,cost=COSTS[blueprint.type]||COSTS.ground;
  if(rank<cost.rank)return json({error:"Your world rank is too low for this vehicle.",requiredRank:cost.rank},403,headers);
  const prior=await env.DB.prepare("SELECT id FROM v3_vehicle_ownership WHERE user_id=? AND blueprint_id=?").bind(user.id,blueprint.id).first();
  if(prior)return json({error:"You already own this vehicle blueprint."},409,headers);
  const now=Date.now(),id="vehicle-"+crypto.randomUUID();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_vehicle_ownership WHERE user_id=? AND blueprint_id=?)").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,user.id,blueprint.id),
   env.DB.prepare(`INSERT OR IGNORE INTO v3_vehicle_ownership(id,user_id,blueprint_id,branch,vehicle_state_json,created_at) SELECT ?,?,?,?,'{"status":"stored","durability":100}',? WHERE changes()=1`).bind(id,user.id,blueprint.id,branch,now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"You do not have enough resources, or this vehicle was already claimed."},409,headers);
  if(!batch[1]?.meta?.changes)return json({error:"Vehicle ownership could not be recorded. Refresh and check your inventory."},409,headers);
  return json({ok:true,vehicle:{id,blueprintId:blueprint.id,branch,type:blueprint.type,status:"stored",durability:100},cost},201,headers);
 }

 if(request.method==="POST"&&path==="/api/v3/transport/repair"){
  const body=await request.json().catch(()=>({})),vehicleId=String(body?.vehicleId||""),requestId=String(body?.requestId||"");
  if(!vehicleId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Choose an owned vehicle and provide a unique repair request ID."},400,headers);
  const prior=await env.DB.prepare("SELECT result_json FROM v3_vehicle_operation_requests WHERE user_id=? AND request_id=? AND operation='repair'").bind(user.id,requestId).first();
  if(prior)return new Response(prior.result_json,{status:200,headers});
  const vehicle=await env.DB.prepare("SELECT id,blueprint_id,branch,vehicle_state_json FROM v3_vehicle_ownership WHERE user_id=? AND id=?").bind(user.id,vehicleId).first();
  if(!vehicle)return json({error:"That vehicle is not owned by your account."},404,headers);
  if(vehicle.branch!==branch||!validateV3VehicleOperation({blueprintId:vehicle.blueprint_id,branch,specialistUnlocked}).ok)return json({error:"Your branch is not authorized to repair this vehicle."},403,headers);
  const state=parseState(vehicle.vehicle_state_json),durability=Math.max(0,Math.min(100,Number(state.durability??100)));
  if(state.status==="traveling")return json({error:"A vehicle cannot be repaired while it is traveling."},409,headers);
  if(durability>=100)return json({error:"This vehicle is already fully repaired."},409,headers);
  const cost={wood:10,stone:5,essence:2},now=Date.now(),nextState=JSON.stringify({...state,status:"stored",durability:100,lastRepairedAt:now});
  const result={ok:true,requestId,vehicleId,operation:"repair",previousDurability:durability,durability:100,cost};
  const resultJson=JSON.stringify(result);
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_vehicle_ownership SET vehicle_state_json=? WHERE user_id=? AND id=? AND vehicle_state_json=? AND COALESCE(json_extract(vehicle_state_json,'$.status'),'stored')<>'traveling' AND EXISTS(SELECT 1 FROM v2_world_resources WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?)").bind(nextState,user.id,vehicleId,vehicle.vehicle_state_json,user.id,cost.wood,cost.stone,cost.essence),
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND EXISTS(SELECT 1 FROM v3_vehicle_ownership WHERE user_id=? AND id=? AND vehicle_state_json=?)").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,user.id,vehicleId,nextState),
   env.DB.prepare("INSERT INTO v3_vehicle_operation_requests(user_id,request_id,vehicle_id,operation,result_json,created_at) SELECT ?,?,?,'repair',?,? WHERE changes()=1").bind(user.id,requestId,vehicleId,resultJson,now)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"Repair could not be completed. Check that you have 10 wood, 5 stone and 2 essence, then refresh."},409,headers);
  return json(result,201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/transport/crew/assign"){
  const body=await request.json().catch(()=>({})),vehicleId=String(body?.vehicleId||""),slot=Number(body?.characterSlot),role=String(body?.role||"");
  if(!vehicleId||![2,3].includes(slot)||!["navigator","engineer","scout"].includes(role))return json({error:"Choose an owned vehicle, a companion slot (2 or 3), and a valid crew role."},400,headers);
  const vehicle=await env.DB.prepare("SELECT id,branch,vehicle_state_json FROM v3_vehicle_ownership WHERE user_id=? AND id=?").bind(user.id,vehicleId).first();
  if(!vehicle)return json({error:"That vehicle is not owned by your account."},404,headers);
  if(vehicle.branch!==branch)return json({error:"Your branch is not authorized to crew this vehicle."},403,headers);
  if(parseState(vehicle.vehicle_state_json).status==="traveling")return json({error:"Crew cannot be reassigned while the vehicle is traveling."},409,headers);
  const companion=await env.DB.prepare("SELECT slot FROM v2_character_roster WHERE user_id=? AND slot=?").bind(user.id,slot).first();
  if(!companion)return json({error:"Unlock that companion slot before assigning crew."},409,headers);
  const existing=await env.DB.prepare("SELECT vehicle_id FROM v3_vehicle_crew_assignments WHERE user_id=? AND character_slot=?").bind(user.id,slot).first();
  if(existing&&existing.vehicle_id!==vehicleId)return json({error:"That companion is already assigned to another vehicle."},409,headers);
  const now=Date.now();
  try{
   await env.DB.prepare("INSERT INTO v3_vehicle_crew_assignments(user_id,vehicle_id,character_slot,role,assigned_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,vehicle_id,character_slot) DO UPDATE SET role=excluded.role,assigned_at=excluded.assigned_at").bind(user.id,vehicleId,slot,role,now).run();
  }catch{return json({error:"The vehicle already has its available crew assignments filled."},409,headers);}
  return json({ok:true,assignment:{vehicleId,characterSlot:slot,role,assignedAt:now}},201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/transport/crew/remove"){
  const body=await request.json().catch(()=>({})),vehicleId=String(body?.vehicleId||""),slot=Number(body?.characterSlot);
  if(!vehicleId||![2,3].includes(slot))return json({error:"Choose a vehicle and companion slot to remove."},400,headers);
  const vehicle=await env.DB.prepare("SELECT id,branch,vehicle_state_json FROM v3_vehicle_ownership WHERE user_id=? AND id=?").bind(user.id,vehicleId).first();
  if(!vehicle)return json({error:"That vehicle is not owned by your account."},404,headers);
  if(vehicle.branch!==branch)return json({error:"Your branch is not authorized to manage this crew."},403,headers);
  if(parseState(vehicle.vehicle_state_json).status==="traveling")return json({error:"Crew cannot be reassigned while the vehicle is traveling."},409,headers);
  const removed=await env.DB.prepare("DELETE FROM v3_vehicle_crew_assignments WHERE user_id=? AND vehicle_id=? AND character_slot=?").bind(user.id,vehicleId,slot).run();
  return json({ok:Boolean(removed?.meta?.changes),vehicleId,characterSlot:slot},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/transport/travel"){
  const body=await request.json().catch(()=>({}));
  const routeId=String(body?.routeId||""),vehicleId=String(body?.vehicleId||""),requestId=String(body?.requestId||"");
  if(!routeId||!vehicleId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Choose a route and owned vehicle, and provide a unique travel request ID."},400,headers);
  await currentRealm(env,user.id);
  await settleArrivedTravel(env,user.id,Date.now());
  const prior=await env.DB.prepare("SELECT result_json FROM v3_vehicle_travel_requests WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
  if(prior)return new Response(prior.result_json,{status:200,headers});
  const active=await env.DB.prepare("SELECT request_id FROM v3_vehicle_travel_requests WHERE user_id=? AND status='traveling'").bind(user.id).first();
  if(active)return json({error:"You are already traveling. Complete your current journey before starting another."},409,headers);
  const realm=await currentRealm(env,user.id);
  const route=getV3TravelRoutes(realm).find(item=>item.id===routeId);
  if(!route)return json({error:"That route is not available from your current realm."},404,headers);
  const requiredRank=REALM_MIN_RANK[route.to]||1;
  if(rank<requiredRank)return json({error:"Your world rank is too low to enter this realm.",requiredRank,realmId:route.to},403,headers);
  const vehicle=await env.DB.prepare("SELECT id,blueprint_id,branch,vehicle_state_json FROM v3_vehicle_ownership WHERE user_id=? AND id=?").bind(user.id,vehicleId).first();
  if(!vehicle)return json({error:"That vehicle is not owned by your account."},404,headers);
  const blueprint=getV3VehicleBlueprints().find(item=>item.id===vehicle.blueprint_id);
  const authorized=validateV3VehicleOperation({blueprintId:vehicle.blueprint_id,branch,specialistUnlocked});
  if(!authorized.ok||vehicle.branch!==branch)return json({error:"Your branch is not authorized to operate this vehicle."},403,headers);
  const routeValidation=validateV3TravelRoute({routeId,currentRealm:realm,vehicleType:blueprint?.type});
  if(!routeValidation.ok)return json({error:routeValidation.error},409,headers);
  const vehicleState=parseState(vehicle.vehicle_state_json),durability=Number(vehicleState.durability??100);
  if(vehicleState.status==="traveling")return json({error:"This vehicle is already assigned to a journey."},409,headers);
  if(durability<1)return json({error:"This vehicle needs repairs before it can travel."},409,headers);
  const now=Date.now(),arrivesAt=now+route.durationMs;
  const event=getV3TravelEvent({routeId,requestId});
   const crew=await env.DB.prepare("SELECT character_slot,role FROM v3_vehicle_crew_assignments WHERE user_id=? AND vehicle_id=? ORDER BY character_slot").bind(user.id,vehicleId).all();
   const result={ok:true,requestId,routeId,fromRealm:route.from,toRealm:route.to,vehicleId,blueprintId:vehicle.blueprint_id,status:"traveling",departedAt:now,arrivesAt,durationMs:route.durationMs,event,crew:crew.results||[]};
  const resultJson=JSON.stringify(result),nextState=JSON.stringify({...vehicleState,status:"traveling",durability:durability-1,routeId,destination:route.to});
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_vehicle_ownership SET vehicle_state_json=? WHERE user_id=? AND id=? AND vehicle_state_json=? AND NOT EXISTS(SELECT 1 FROM v3_vehicle_travel_requests WHERE user_id=? AND status='traveling')").bind(nextState,user.id,vehicleId,vehicle.vehicle_state_json,user.id),
   env.DB.prepare("INSERT INTO v3_vehicle_travel_requests(user_id,request_id,vehicle_id,from_realm,to_realm,departed_at,arrives_at,status,result_json) SELECT ?,?,?,?,?,?,?,'traveling',? WHERE changes()=1 AND NOT EXISTS(SELECT 1 FROM v3_vehicle_travel_requests WHERE user_id=? AND status='traveling')").bind(user.id,requestId,vehicleId,route.from,route.to,now,arrivesAt,resultJson,user.id)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes)return json({error:"The vehicle or route changed in another session. Refresh and try again."},409,headers);
  return json(result,202,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}
