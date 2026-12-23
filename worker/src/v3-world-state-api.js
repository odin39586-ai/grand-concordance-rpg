import {
  normalizeV3RealmState,
  advanceV3OfflineWorldState,
  applyV3RealmOperation,
  advanceV3SettlementState
} from "./v3-world-simulation.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const REALMS=["aether","verdant","pyra","tide","sky","umbra","frost"];
const DEFAULT_METRICS={stability:70,militaryReadiness:70,economy:70,supplies:70,morale:70,threat:20,environment:70};

async function currentRealm(env,userId){
  const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
  return row?.realm_id||"aether";
}
async function readStates(env){
  const [rows,influenceRows,settlementRows]=await Promise.all([
    env.DB.prepare("SELECT realm_id,control,metrics_json,updated_at,version FROM v3_realm_state ORDER BY realm_id").all(),
    env.DB.prepare("SELECT realm_id,light_influence,dark_influence,updated_at FROM v3_realm_influence ORDER BY realm_id").all(),
    env.DB.prepare("SELECT settlement_id,realm_id,name,stability,supplies,defence,environment,updated_at,version FROM v3_settlement_state ORDER BY realm_id").all()
  ]);
  const influence=new Map((influenceRows.results||[]).map(row=>[row.realm_id,row]));
  const settlements=new Map((settlementRows.results||[]).map(row=>[row.realm_id,row]));
  return (rows.results||[]).map(row=>{
    let metrics={...DEFAULT_METRICS};try{metrics={...metrics,...JSON.parse(row.metrics_json||"{}")}}catch{}
    const points=influence.get(row.realm_id)||{};
    return {...normalizeV3RealmState({realmId:row.realm_id,control:row.control,state:metrics,...metrics,updatedAt:Number(row.updated_at)||0,version:Number(row.version)||1}),
      influence:{light:Number(points.light_influence)||0,dark:Number(points.dark_influence)||0},settlement:settlements.get(row.realm_id)||null};
  });
}

async function advanceRealmSnapshot(env,snapshot,now){
  let current={realmId:snapshot.realmId,control:snapshot.control,state:snapshot.state,updatedAt:snapshot.updatedAt,version:snapshot.version};
  for(let attempt=0;attempt<3;attempt++){
    const next=advanceV3OfflineWorldState({...current,...current.state},now);
    if(next.simulatedMs<3600000)return Object.freeze({...next,state:current.state,updatedAt:current.updatedAt,version:current.version});
    const saved=await env.DB.prepare("UPDATE v3_realm_state SET metrics_json=?,updated_at=?,version=? WHERE realm_id=? AND version=?")
      .bind(JSON.stringify(next.state),next.updatedAt,next.version,next.realmId,current.version).run();
    if(Number(saved?.meta?.changes)===1)return next;
    const latest=await env.DB.prepare("SELECT realm_id,control,metrics_json,updated_at,version FROM v3_realm_state WHERE realm_id=?").bind(current.realmId).first();
    if(!latest)return next;
    let metrics={...DEFAULT_METRICS};try{metrics={...metrics,...JSON.parse(latest.metrics_json||"{}")}}catch{}
    current={realmId:latest.realm_id,control:latest.control,state:metrics,updatedAt:Number(latest.updated_at)||0,version:Number(latest.version)||1};
  }
  return advanceV3OfflineWorldState({...current,...current.state},now);
}

async function advanceSettlementSnapshot(env,snapshot,now){
  let current=snapshot;
  for(let attempt=0;attempt<3;attempt++){
    const next=advanceV3SettlementState(current,now);
    if(next.simulatedMs<3600000)return Object.freeze({...next,stability:Number(current.stability)||0,supplies:Number(current.supplies)||0,defence:Number(current.defence)||0,environment:Number(current.environment)||0,updatedAt:Number(current.updated_at??current.updatedAt)||0,version:Number(current.version)||1});
    const saved=await env.DB.prepare("UPDATE v3_settlement_state SET stability=?,supplies=?,defence=?,environment=?,updated_at=?,version=? WHERE realm_id=? AND version=?")
      .bind(next.stability,next.supplies,next.defence,next.environment,next.updatedAt,next.version,next.realmId,current.version).run();
    if(Number(saved?.meta?.changes)===1)return next;
    const latest=await env.DB.prepare("SELECT settlement_id,realm_id,name,stability,supplies,defence,environment,updated_at,version FROM v3_settlement_state WHERE realm_id=?").bind(current.realm_id||current.realmId).first();
    if(!latest)return next;
    current=latest;
  }
  return advanceV3SettlementState(current,now);
}

async function getWorldState(env,userId,headers){
  const realmPromise=currentRealm(env,userId);
  const realmIdForMission=await realmPromise;
  const [realmId,states,mission,identity,resources]=await Promise.all([
    realmPromise,
    readStates(env),
    env.DB.prepare("SELECT m.mission_id FROM v2_mission_claims m WHERE m.user_id=? AND m.mission_id LIKE ? AND NOT EXISTS(SELECT 1 FROM v3_realm_action_claims a WHERE a.action_id='mission:'||m.user_id||':'||m.mission_id) ORDER BY m.claimed_at DESC LIMIT 1").bind(userId, realmIdForMission+"-%").first(),
    env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(userId).first(),
    env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(userId).first()
  ]);
  const now=Date.now();
  const advanced=await Promise.all(states.map(state=>advanceRealmSnapshot(env,state,now)));
  const advancedSettlements=await Promise.all(states.map(item=>item.settlement?advanceSettlementSnapshot(env,item.settlement,now):null));
  const realms=advanced.map((state,index)=>({...state,influence:states[index].influence,settlement:advancedSettlements[index],metrics:state.state}));
  return json({ok:true,currentRealm:realmId,campaign:String(identity?.campaign||"").toLowerCase(),eligibleMissionId:mission?.mission_id||null,resources:resources||{wood:0,stone:0,essence:0},realms},200,headers);
}

async function contributeVerifiedMission(request,env,user,headers){
  const body=await request.json().catch(()=>({}));
  const missionId=String(body?.missionId||"");
  if(!/^[a-z0-9-]{3,100}$/.test(missionId))return json({error:"Provide a valid completed mission identifier."},400,headers);
  const realmId=await currentRealm(env,user.id);
  if(!REALMS.includes(realmId)||!missionId.startsWith(realmId+"-"))return json({error:"Complete a mission in your current realm before contributing."},403,headers);
  const mission=await env.DB.prepare("SELECT mission_id,claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,missionId).first();
  if(!mission)return json({error:"This mission has not been completed and claimed on your account."},403,headers);
  const actionId="mission:"+user.id+":"+missionId;
  const now=Date.now(),effects={morale:1,stability:1,threat:-1};
  const log=JSON.stringify({actionType:"verified-mission",missionId,effects,at:now});
  const batch=await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO v3_realm_action_claims(action_id,user_id,realm_id,action_type,created_at) SELECT ?,?,?,'verified-mission',? WHERE EXISTS(SELECT 1 FROM v2_realm_exploration WHERE user_id=? AND realm_id=? AND is_current=1) AND EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=?)").bind(actionId,user.id,realmId,now,user.id,realmId,user.id,missionId),
    env.DB.prepare("UPDATE v3_realm_state SET metrics_json=json_set(metrics_json,'$.morale',MIN(100,COALESCE(json_extract(metrics_json,'$.morale'),70)+1),'$.stability',MIN(100,COALESCE(json_extract(metrics_json,'$.stability'),70)+1),'$.threat',MAX(0,COALESCE(json_extract(metrics_json,'$.threat'),20)-1)),updated_at=?,version=version+1 WHERE realm_id=? AND changes()=1").bind(now,realmId),
    env.DB.prepare("INSERT INTO v3_world_simulation_log(id,realm_id,simulated_at,changes_json) SELECT ?,?,?,? WHERE changes()=1").bind(actionId,realmId,now,log)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"This mission has already contributed to the shared realm effort."},409,headers);
  const state=(await readStates(env)).find(item=>item.realmId===realmId);
  return json({ok:true,realmId,missionId,effects,realm:state?{control:state.control,metrics:state.state,influence:state.influence,version:state.version}:null},201,headers);
}

async function performRealmOperation(request,env,user,headers){
  const body=await request.json().catch(()=>({}));
  const missionId=String(body?.missionId||"");
  const operationType=String(body?.operationType||"");
  if(!/^[a-z0-9-]{3,100}$/.test(missionId))return json({error:"Choose a verified mission in your current realm."},400,headers);
  const realmId=await currentRealm(env,user.id);
  if(!REALMS.includes(realmId)||!missionId.startsWith(realmId+"-"))return json({error:"The operation must be based on a mission in your current realm."},403,headers);
  const mission=await env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,missionId).first();
  if(!mission)return json({error:"Complete and claim this realm mission before ordering a shared-world operation."},403,headers);
  const identity=await env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
  const campaign=String(identity?.campaign||"").toLowerCase();
  if(!["light","dark"].includes(campaign))return json({error:"Your Light or Dark campaign identity could not be verified."},409,headers);
  const now=Date.now();
  const preview=applyV3RealmOperation({realmId,control:"neutral",...DEFAULT_METRICS,updatedAt:now,version:1},operationType,now);
  if(!preview.ok)return json({error:preview.error},400,headers);
  const cost=preview.cost;
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  const operationId="realm:"+user.id+":"+missionId+":"+operationType;
  const batch=await env.DB.batch([
    env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_realm_operation_claims WHERE operation_id=?) AND EXISTS(SELECT 1 FROM v2_realm_exploration WHERE user_id=? AND realm_id=? AND is_current=1) AND EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=?)")
      .bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,operationId,user.id,realmId,user.id,missionId),
    env.DB.prepare("INSERT OR IGNORE INTO v3_realm_operation_claims(operation_id,user_id,realm_id,campaign,operation_type,mission_id,created_at) SELECT ?,?,?,?,?,?,? WHERE changes()=1")
      .bind(operationId,user.id,realmId,campaign,operationType,missionId,now),
    env.DB.prepare("UPDATE v3_realm_state SET metrics_json=json_set(metrics_json,'$.stability',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.stability'),70)+?)),'$.militaryReadiness',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.militaryReadiness'),70)+?)),'$.economy',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.economy'),70)+?)),'$.supplies',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.supplies'),70)+?)),'$.morale',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.morale'),70)+?)),'$.threat',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.threat'),20)+?)),'$.environment',MIN(100,MAX(0,COALESCE(json_extract(metrics_json,'$.environment'),70)+?)),updated_at=?,version=version+1 WHERE realm_id=? AND changes()=1")
      .bind(preview.effects.stability||0,preview.effects.militaryReadiness||0,preview.effects.economy||0,preview.effects.supplies||0,preview.effects.morale||0,preview.effects.threat||0,preview.effects.environment||0,now,realmId),
    env.DB.prepare("UPDATE v3_settlement_state SET stability=MIN(100,MAX(0,stability+?)),supplies=MIN(100,MAX(0,supplies+?)),defence=MIN(100,MAX(0,defence+?)),environment=MIN(100,MAX(0,environment+?)),updated_at=?,version=version+1 WHERE realm_id=? AND changes()=1")
      .bind(preview.effects.stability||0,preview.effects.supplies||0,preview.effects.militaryReadiness||0,preview.effects.environment||0,now,realmId),
    env.DB.prepare("UPDATE v3_realm_influence SET light_influence=light_influence+?,dark_influence=dark_influence+?,updated_at=? WHERE realm_id=? AND changes()=1")
      .bind(campaign==="light"?preview.influence:0,campaign==="dark"?preview.influence:0,now,realmId),
    env.DB.prepare("UPDATE v3_realm_state SET control=(SELECT CASE WHEN light_influence+dark_influence<10 THEN 'neutral' WHEN ABS(light_influence-dark_influence)<10 OR light_influence+dark_influence<20 THEN 'contested' WHEN light_influence>dark_influence THEN 'light' ELSE 'dark' END FROM v3_realm_influence WHERE realm_id=?),updated_at=?,version=version+1 WHERE realm_id=? AND changes()=1")
      .bind(realmId,now,realmId),
    env.DB.prepare("INSERT INTO v3_world_simulation_log(id,realm_id,simulated_at,changes_json) SELECT ?,?,?,? WHERE changes()=1")
      .bind(operationId,realmId,now,JSON.stringify({operationType,campaign,missionId,cost,effects:preview.effects,influence:preview.influence,at:now}))
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"This operation was already completed, or your account lacks the required materials."},409,headers);
  if(!batch[1]?.meta?.changes)return json({error:"The operation could not be recorded. Refresh the realm board before trying again."},409,headers);
  const [realm,resources]=await Promise.all([
    readStates(env).then(states=>states.find(item=>item.realmId===realmId)),
    env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first()
  ]);
  return json({ok:true,operation:{id:operationId,type:operationType,campaign,missionId,cost,effects:preview.effects,influence:preview.influence},realm:realm?{realmId,control:realm.control,metrics:realm.state,influence:realm.influence,settlement:realm.settlement,version:realm.version}:null,resources},201,headers);
}

export async function handleV3WorldState(request,env,url,user,headers){
  const path=url.pathname;
  if(!["/api/v3/world-state","/api/v3/world-state/contribute","/api/v3/world-state/operation"].includes(path))return null;
  if(request.method==="GET"&&path==="/api/v3/world-state")return getWorldState(env,user.id,headers);
  if(request.method==="POST"&&path==="/api/v3/world-state/contribute")return contributeVerifiedMission(request,env,user,headers);
  if(request.method==="POST"&&path==="/api/v3/world-state/operation")return performRealmOperation(request,env,user,headers);
  return json({error:"Method not allowed."},405,headers);
}
