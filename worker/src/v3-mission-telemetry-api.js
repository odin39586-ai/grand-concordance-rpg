const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export async function handleV3MissionTelemetry(request,env,url,user,headers){
 if(url.pathname==="/api/v3/mission/combat"){
  if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
  let body;try{body=await request.json();}catch{return json({error:"Invalid combat action."},400,headers);}
  const attemptId=String(body?.attemptId||""),eventId=String(body?.eventId||""),action=String(body?.action||"");
  if(!/^[A-Za-z0-9_-]{8,80}$/.test(attemptId)||!/^[A-Za-z0-9_-]{8,80}$/.test(eventId))return json({error:"A valid mission attempt and event ID are required."},400,headers);
  const minimumGaps={attack:280,signature:1000,guard:250,evade:250,heal:800,ward:800,focus:800};
  if(!Object.hasOwn(minimumGaps,action))return json({error:"That combat action is not eligible for telemetry."},400,headers);
  const attempt=await env.DB.prepare("SELECT id,stage,completed_at FROM v2_mission_attempts WHERE id=? AND user_id=?").bind(attemptId,user.id).first();
  if(!attempt||attempt.completed_at||Number(attempt.stage)<1||Number(attempt.stage)>=5)return json({error:"This mission attempt is not active for combat telemetry."},409,headers);
  const duplicate=await env.DB.prepare("SELECT action,accepted_at FROM v3_mission_combat_actions WHERE user_id=? AND event_id=?").bind(user.id,eventId).first();
  if(duplicate)return json({ok:true,duplicate:true,action:duplicate.action},200,headers);
  const now=Date.now();
  const latest=await env.DB.prepare("SELECT accepted_at FROM v3_mission_combat_actions WHERE user_id=? AND attempt_id=? ORDER BY accepted_at DESC LIMIT 1").bind(user.id,attemptId).first();
  if(latest&&now-Number(latest.accepted_at)<100)return json({error:"Combat telemetry is arriving too quickly."},429,headers);
  const lastSame=await env.DB.prepare("SELECT accepted_at FROM v3_mission_combat_actions WHERE user_id=? AND attempt_id=? AND action=? ORDER BY accepted_at DESC LIMIT 1").bind(user.id,attemptId,action).first();
  if(lastSame&&now-Number(lastSame.accepted_at)<minimumGaps[action])return json({error:"That combat action is being recorded faster than its allowed interval."},429,headers);
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO v3_mission_combat_actions(user_id,attempt_id,event_id,action,accepted_at) VALUES(?,?,?,?,?)").bind(user.id,attemptId,eventId,action,now).run();
  if(!inserted?.meta?.changes)return json({error:"The combat action was already recorded or could not be accepted."},409,headers);
  const totals=await env.DB.prepare("SELECT action,COUNT(*) AS count FROM v3_mission_combat_actions WHERE user_id=? AND attempt_id=? GROUP BY action").bind(user.id,attemptId).all();
  const actions=Object.fromEntries((totals.results||[]).map(row=>[String(row.action),Number(row.count)||0]));
  return json({ok:true,action,actions,total:Object.values(actions).reduce((sum,value)=>sum+value,0)},200,headers);
 }
 if(url.pathname!=="/api/v3/mission/movement")return null;
 if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
 let body;try{body=await request.json();}catch{return json({error:"Invalid movement input."},400,headers);}
 const attemptId=String(body?.attemptId||"");
 if(!/^[A-Za-z0-9_-]{8,80}$/.test(attemptId))return json({error:"A valid mission attempt is required."},400,headers);
 let dx=Number(body?.dx),dy=Number(body?.dy);
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)>1||Math.abs(dy)>1)return json({error:"Movement direction is outside the permitted range."},400,headers);
 const length=Math.hypot(dx,dy);if(length>1){dx/=length;dy/=length;}
 if(!dx&&!dy)return json({ok:true,movement:null},200,headers);
 const attempt=await env.DB.prepare("SELECT id,stage,completed_at FROM v2_mission_attempts WHERE id=? AND user_id=?").bind(attemptId,user.id).first();
 if(!attempt||attempt.completed_at||Number(attempt.stage)>=5)return json({error:"This mission attempt is not active."},409,headers);
 const now=Date.now(),sprint=body?.sprint===true;
 await env.DB.prepare("INSERT OR IGNORE INTO v3_mission_movement(user_id,attempt_id,last_input_at,updated_at) VALUES(?,?,?,?)").bind(user.id,attemptId,now-100,now-100).run();
 const previous=await env.DB.prepare("SELECT x,y,last_input_at,steps,distance,sprint_seconds,moving_seconds,updated_at FROM v3_mission_movement WHERE user_id=? AND attempt_id=?").bind(user.id,attemptId).first();
 if(!previous)return json({error:"Movement telemetry could not be initialized."},503,headers);
 const since=now-Number(previous.last_input_at||now);
 if(since<40)return json({error:"Movement input is arriving too quickly."},429,headers);
 const elapsed=Math.min(.2,Math.max(0,since/1000)),speed=sprint?0.127:0.0876;
 const x=clamp(Number(previous.x)+dx*speed*elapsed,.01,.99),y=clamp(Number(previous.y)+dy*speed*1.6*elapsed,.04,.99);
 const distance=Math.hypot(x-Number(previous.x),y-Number(previous.y));
 if(distance<=0)return json({ok:true,movement:{steps:Number(previous.steps)||0,distance:Number(previous.distance)||0,sprintSeconds:Number(previous.sprint_seconds)||0,movingSeconds:Number(previous.moving_seconds)||0}},200,headers);
 const updated=await env.DB.prepare("UPDATE v3_mission_movement SET x=?,y=?,last_input_at=?,steps=steps+1,distance=distance+?,sprint_seconds=sprint_seconds+?,moving_seconds=moving_seconds+?,updated_at=? WHERE user_id=? AND attempt_id=? AND last_input_at=?").bind(x,y,now,distance,sprint?elapsed:0,elapsed,now,user.id,attemptId,previous.last_input_at).run();
 if(!updated?.meta?.changes)return json({error:"Movement telemetry changed; retry the latest movement input."},409,headers);
 return json({ok:true,movement:{steps:Number(previous.steps||0)+1,distance:Number(previous.distance||0)+distance,sprintSeconds:Number(previous.sprint_seconds||0)+(sprint?elapsed:0),movingSeconds:Number(previous.moving_seconds||0)+elapsed}},200,headers);
}
