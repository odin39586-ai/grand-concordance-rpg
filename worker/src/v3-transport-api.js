import { getV3VehicleBlueprints, validateV3VehicleOperation } from "./v3-transport.js";
import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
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
export async function handleV3Transport(request,env,url,user,headers){
 if(url.pathname!=="/api/v3/transport/state"&&url.pathname!=="/api/v3/transport/claim")return null;
 const [playerIdentity,rank,specialistUnlocked]=await Promise.all([identity(env,user.id),progression(env,user.id),specialist(env,user.id)]);
 if(!playerIdentity?.branch)return json({error:"Choose your military branch before acquiring transport."},409,headers);
 const branch=playerIdentity.branch;
 if(request.method==="GET"&&url.pathname==="/api/v3/transport/state"){
  const blueprints=branch==="Concordant Vanguard Corps"?(specialistUnlocked?getV3VehicleBlueprints():[]):getV3VehicleBlueprints(branch);
  const owned=await env.DB.prepare("SELECT id,blueprint_id,branch,vehicle_state_json,created_at FROM v3_vehicle_ownership WHERE user_id=? ORDER BY created_at").bind(user.id).all();
  const ownedIds=new Set((owned.results||[]).map(item=>item.blueprint_id));
  return json({ok:true,branch,worldRank:rank,specialistUnlocked,vehicles:blueprints.map(item=>({...item,requiredRank:COSTS[item.type]?.rank||10,cost:COSTS[item.type],owned:ownedIds.has(item.id)})),owned:owned.results||[],mounts:{appearanceOnly:true,travelSpeedBonus:0,combatBonus:0,progressionBonus:0}},200,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/transport/claim"){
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
 return json({error:"Method not allowed."},405,headers);
}
