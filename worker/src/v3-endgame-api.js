import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
export const V3_ENDGAME_CONTRACTS=Object.freeze([
 {id:"daily-frontier",title:"Frontier Rotation",period:"daily",required:2,xp:600,description:"Complete two different realm operations today."},
 {id:"daily-capstone",title:"Guardian's Last Stand",period:"daily",required:1,xp:900,description:"Complete one realm's twentieth operation today."},
 {id:"weekly-fieldwork",title:"Seven Realms Expedition",period:"weekly",required:5,xp:2200,description:"Complete five verified field operations this week."}
]);
const periodStart=(period,now)=>{
 const date=new Date(now),dayStart=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
 if(period==="daily")return {key:date.toISOString().slice(0,10),start:dayStart};
 const weekday=date.getUTCDay(),daysSinceMonday=(weekday+6)%7,start=dayStart-daysSinceMonday*86400000;
 return {key:new Date(start).toISOString().slice(0,10),start};
};
const chooseAttempts=(contract,attempts)=>{
 if(contract.id==="daily-frontier"){
  const byMission=new Map();for(const attempt of attempts)if(!byMission.has(attempt.mission_id))byMission.set(attempt.mission_id,attempt);
  return [...byMission.values()].slice(0,contract.required).map(item=>item.id);
 }
 if(contract.id==="daily-capstone")return attempts.filter(item=>String(item.mission_id).endsWith("-20")).slice(0,1).map(item=>item.id);
 return attempts.slice(0,contract.required).map(item=>item.id);
};
const contractView=(contract,attempts,claimed,now)=>{
 const period=periodStart(contract.period,now),eligible=chooseAttempts(contract,attempts.filter(item=>Number(item.completed_at)>=period.start));
 let progress=0;
 if(contract.id==="daily-frontier")progress=new Set(attempts.filter(item=>Number(item.completed_at)>=period.start).map(item=>item.mission_id)).size;
 else if(contract.id==="daily-capstone")progress=attempts.some(item=>Number(item.completed_at)>=period.start&&String(item.mission_id).endsWith("-20"))?1:0;
 else progress=attempts.filter(item=>Number(item.completed_at)>=period.start).length;
 const wasClaimed=claimed.has(contract.id+":"+period.key);
 return {...contract,periodKey:period.key,progress:Math.min(progress,contract.required),claimed:wasClaimed,ready:!wasClaimed&&eligible.length===contract.required,attemptIds:wasClaimed?[]:eligible};
};

export async function handleV3Endgame(request,env,url,user,headers){
 if(url.pathname!=="/api/v3/endgame/contracts"&&url.pathname!=="/api/v3/endgame/contracts/claim")return null;
 if(!["GET","POST"].includes(request.method))return json({error:"Method not allowed."},405,headers);
 const identity=await env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
 if(!identity)return json({error:"Choose your campaign and branch before entering endgame operations."},409,headers);
 const world=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first();
 const rank=getV3RankProgress(world?.xp||0);
 if(rank.rank<61)return json({error:"Endgame contracts unlock at World Rank 61.",requiredRank:61,worldRank:rank.rank},403,headers);
 const now=Date.now();
 const weekly=periodStart("weekly",now);
 const attemptsResult=await env.DB.prepare("SELECT id,mission_id,completed_at FROM v2_mission_attempts WHERE user_id=? AND stage>=5 AND completed_at IS NOT NULL AND completed_at>=? ORDER BY completed_at DESC LIMIT 100").bind(user.id,weekly.start).all();
 const attempts=(attemptsResult.results||[]).map(item=>({id:String(item.id),mission_id:String(item.mission_id),completed_at:Number(item.completed_at)}));
 const claimsResult=await env.DB.prepare("SELECT contract_id,period_key FROM v3_endgame_contract_claims WHERE user_id=?").bind(user.id).all();
 const claimed=new Set((claimsResult.results||[]).map(item=>String(item.contract_id)+":"+String(item.period_key)));
 if(request.method==="GET")return json({endgame:{worldRank:rank.rank,contracts:V3_ENDGAME_CONTRACTS.map(contract=>contractView(contract,attempts,claimed,now))}},200,headers);
 let body;try{body=await request.json();}catch{return json({error:"Invalid endgame contract claim."},400,headers);}
 const contract=V3_ENDGAME_CONTRACTS.find(item=>item.id===String(body?.contractId||""));
 if(!contract)return json({error:"Unknown endgame contract."},400,headers);
 const period=periodStart(contract.period,now),periodKey=period.key;
 if(claimed.has(contract.id+":"+periodKey))return json({error:"This contract has already been claimed for the current period."},409,headers);
 const attemptIds=Array.isArray(body?.attemptIds)?[...new Set(body.attemptIds.map(String))]:[];
 if(attemptIds.length!==contract.required)return json({error:"Submit the required number of distinct verified mission attempts."},400,headers);
 const verified=await env.DB.prepare("SELECT id,mission_id,completed_at FROM v2_mission_attempts WHERE user_id=? AND stage>=5 AND completed_at IS NOT NULL AND completed_at>=? AND id IN (SELECT value FROM json_each(?))").bind(user.id,period.start,JSON.stringify(attemptIds)).all();
 const rows=verified.results||[];
 if(rows.length!==attemptIds.length)return json({error:"One or more mission attempts are missing, incomplete, outside this period or belong to another account."},403,headers);
 if(contract.id==="daily-frontier"&&new Set(rows.map(item=>item.mission_id)).size<2)return json({error:"Frontier Rotation requires two different realm operations."},403,headers);
 if(contract.id==="daily-capstone"&&!rows.some(item=>String(item.mission_id).endsWith("-20")))return json({error:"Guardian's Last Stand requires a completed twentieth realm operation."},403,headers);
 await env.DB.prepare("INSERT OR IGNORE INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,0,1,?)").bind(user.id,identity.branch,now).run();
 const results=await env.DB.batch([
  env.DB.prepare("INSERT OR IGNORE INTO v3_endgame_contract_claims(user_id,contract_id,period_key,xp_awarded,attempt_ids_json,claimed_at) VALUES(?,?,?,?,?,?)").bind(user.id,contract.id,periodKey,contract.xp,JSON.stringify(attemptIds),now),
  env.DB.prepare("UPDATE v2_world_progress SET xp=xp+?,updated_at=? WHERE user_id=? AND changes()=1").bind(contract.xp,now,user.id),
  env.DB.prepare("UPDATE v3_branch_progress SET xp=xp+?,updated_at=? WHERE user_id=? AND branch=? AND changes()=1").bind(contract.xp,now,user.id,identity.branch)
 ]);
 if(!results?.[0]?.meta?.changes)return json({error:"This endgame contract was already claimed for the current period."},409,headers);
 const refreshed=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first();
 const updatedRank=getV3RankProgress(refreshed?.xp||0);
 return json({ok:true,contractId:contract.id,periodKey,xpAwarded:contract.xp,worldRank:updatedRank.rank,branch:identity.branch},200,headers);
}
