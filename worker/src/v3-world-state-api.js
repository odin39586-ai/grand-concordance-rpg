import { normalizeV3RealmState, advanceV3OfflineWorldState } from "./v3-world-simulation.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const REALMS=["aether","verdant","pyra","tide","sky","umbra","frost"];
const DEFAULT_METRICS={stability:70,militaryReadiness:70,economy:70,supplies:70,morale:70,threat:20,environment:70};
async function currentRealm(env,userId){
  const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
  return row?.realm_id||"aether";
}
async function readStates(env){
  const rows=await env.DB.prepare("SELECT realm_id,control,metrics_json,updated_at,version FROM v3_realm_state ORDER BY realm_id").all();
  return (rows.results||[]).map(row=>{
    let metrics={...DEFAULT_METRICS};try{metrics={...metrics,...JSON.parse(row.metrics_json||"{}")}}catch{}
    return normalizeV3RealmState({realmId:row.realm_id,control:row.control,state:metrics,...metrics,updatedAt:Number(row.updated_at)||0,version:Number(row.version)||1});
  });
}
export async function handleV3WorldState(request,env,url,user,headers){
  if(url.pathname!=="/api/v3/world-state"&&url.pathname!=="/api/v3/world-state/contribute")return null;
  if(request.method==="GET"&&url.pathname==="/api/v3/world-state"){
    const [realmId,states]=await Promise.all([currentRealm(env,user.id),readStates(env)]);
    const now=Date.now();
    const advanced=states.map(state=>advanceV3OfflineWorldState({...state,...state.state},now));
    for(let i=0;i<states.length;i++){
      if(advanced[i].simulatedMs>=3600000){
        const state=advanced[i];
        await env.DB.prepare("UPDATE v3_realm_state SET metrics_json=?,updated_at=?,version=? WHERE realm_id=? AND version=?")
          .bind(JSON.stringify(state.state),state.updatedAt,state.version,state.realmId,states[i].version).run();
      }
    }
    return json({ok:true,currentRealm:realmId,realms:advanced.map(state=>({realmId:state.realmId,control:state.control,metrics:state.state,updatedAt:state.updatedAt,version:state.version,simulatedMs:state.simulatedMs}))},200,headers);
  }
  if(request.method==="POST"&&url.pathname==="/api/v3/world-state/contribute"){
    const body=await request.json().catch(()=>({}));
    const missionId=String(body?.missionId||"");
    if(!/^[a-z0-9-]{3,100}$/.test(missionId))return json({error:"Provide a valid completed mission identifier."},400,headers);
    const realmId=await currentRealm(env,user.id);
    if(!REALMS.includes(realmId)||!missionId.startsWith(realmId+"-"))return json({error:"Complete a mission in your current realm before contributing."},403,headers);
    const mission=await env.DB.prepare("SELECT mission_id,claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,missionId).first();
    if(!mission)return json({error:"This mission has not been completed and claimed on your account."},403,headers);
    const actionId="mission:"+user.id+":"+missionId;
    const now=Date.now();
    const effects={morale:1,stability:1,threat:-1};
    const log=JSON.stringify({actionType:"verified-mission",missionId,effects,at:now});
    const batch=await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO v3_realm_action_claims(action_id,user_id,realm_id,action_type,created_at) SELECT ?,?,?,'verified-mission',? WHERE EXISTS(SELECT 1 FROM v2_realm_exploration WHERE user_id=? AND realm_id=? AND is_current=1) AND EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=?)").bind(actionId,user.id,realmId,now,user.id,realmId,user.id,missionId),
      env.DB.prepare("UPDATE v3_realm_state SET metrics_json=json_set(metrics_json,'$.morale',MIN(100,COALESCE(json_extract(metrics_json,'$.morale'),70)+1),'$.stability',MIN(100,COALESCE(json_extract(metrics_json,'$.stability'),70)+1),'$.threat',MAX(0,COALESCE(json_extract(metrics_json,'$.threat'),20)-1)),updated_at=?,version=version+1 WHERE realm_id=? AND changes()=1").bind(now,realmId),
      env.DB.prepare("INSERT INTO v3_world_simulation_log(id,realm_id,simulated_at,changes_json) SELECT ?,?,?,? WHERE changes()=1").bind(actionId,realmId,now,log)
    ]);
    if(!batch[0]?.meta?.changes)return json({error:"This mission has already contributed to the shared realm effort."},409,headers);
    const states=await readStates(env);
    const state=states.find(item=>item.realmId===realmId);
    return json({ok:true,realmId,missionId,effects,realm:state?{control:state.control,metrics:state.state,version:state.version}:null},201,headers);
  }
  return json({error:"Method not allowed."},405,headers);
}
