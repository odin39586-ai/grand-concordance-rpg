import { V3_ACADEMY_QUESTS, V3_ACADEMY_FINAL_EXAM } from "./v3-academy.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const freshState=()=>({completed:[],questStep:0,examStep:0,examCorrect:0,examPassed:false,examAttempts:0});
const parseState=value=>{try{const state=JSON.parse(value||"{}");return {completed:Array.isArray(state.completed)?state.completed.filter(id=>V3_ACADEMY_QUESTS.some(q=>q.id===id)):[],questStep:Math.max(0,Math.min(1,Math.floor(Number(state.questStep)||0))),examStep:Math.max(0,Math.min(V3_ACADEMY_FINAL_EXAM.length,Math.floor(Number(state.examStep)||0))),examCorrect:Math.max(0,Math.min(V3_ACADEMY_FINAL_EXAM.length,Math.floor(Number(state.examCorrect)||0))),examPassed:state.examPassed===true,examAttempts:Math.max(0,Math.floor(Number(state.examAttempts)||0))};}catch{return freshState();}};
const proofDetails={
 "field-mission":{label:"Complete at least one realm mission and claim its verified reward.",sql:"SELECT COUNT(*) AS count FROM v2_mission_claims WHERE user_id=?",minimum:1},
 "movement-record":{label:"Move through a field operation and record server-verified movement.",sql:"SELECT COUNT(*) AS count FROM v3_battle_reports WHERE user_id=? AND CAST(json_extract(report_json,'$.movement[0].distance') AS REAL)>0",minimum:1},
 "combat-actions":{label:"Complete two field strikes and use a defensive response during an active operation.",sql:"SELECT CASE WHEN SUM(action='attack')>=2 AND SUM(action IN ('guard','evade'))>=1 THEN 1 ELSE 0 END AS count FROM v3_mission_combat_actions WHERE user_id=?",minimum:1},
 "three-missions":{label:"Complete and claim three realm missions.",sql:"SELECT COUNT(*) AS count FROM v2_mission_claims WHERE user_id=?",minimum:3},
 "field-rewards":{label:"Recover resources from a verified field mission.",sql:"SELECT COALESCE(wood+stone+essence,0) AS count FROM v2_world_resources WHERE user_id=?",minimum:1},
 "equipment-item":{label:"Acquire at least one piece of character equipment.",sql:"SELECT COUNT(*) AS count FROM v3_character_equipment_inventory WHERE user_id=?",minimum:1},
 "gathering-harvest":{label:"Harvest at least one resource node with a compatible tool.",sql:"SELECT COUNT(*) AS count FROM v3_gathering_harvest_requests WHERE user_id=?",minimum:1},
 "completed-mission":{label:"Complete a field operation so its report is recorded.",sql:"SELECT COUNT(*) AS count FROM v2_mission_attempts WHERE user_id=? AND completed_at IS NOT NULL",minimum:1}
};
async function getPracticalTask(DB,userId,quest){
 const proof=proofDetails[quest?.practicalProof];if(!proof)return null;
 const row=await DB.prepare(proof.sql).bind(userId).first();const count=Number(row?.count||0);
 return {ready:count>=proof.minimum,label:proof.label,progress:Math.min(count,proof.minimum),required:proof.minimum};
}
const stateView=(state,identity,practicalTask=null)=>{
 const nextQuest=V3_ACADEMY_QUESTS[state.completed.length]||null;
 const activeQuestion=nextQuest?.steps[state.questStep]||null;
 const examQuestion=state.completed.length===V3_ACADEMY_QUESTS.length&&!state.examPassed?V3_ACADEMY_FINAL_EXAM[state.examStep]||null:null;
 return {campaign:identity.campaign,branch:identity.branch,curriculum:V3_ACADEMY_QUESTS.map(quest=>({id:quest.id,title:quest.title,topic:quest.topic,brief:quest.brief,steps:quest.steps.length})),completedCount:state.completed.length,totalQuests:V3_ACADEMY_QUESTS.length,completed:state.completed,activeQuest:nextQuest?{id:nextQuest.id,title:nextQuest.title,topic:nextQuest.topic,brief:nextQuest.brief,step:state.questStep,totalSteps:nextQuest.steps.length,practicalTask,question:activeQuestion?{prompt:activeQuestion.prompt,options:activeQuestion.options}:null}:null,exam:{unlocked:state.completed.length===V3_ACADEMY_QUESTS.length,step:state.examStep,total:V3_ACADEMY_FINAL_EXAM.length,correct:state.examCorrect,attempts:state.examAttempts,passed:state.examPassed,passMark:4,question:examQuestion?{prompt:examQuestion.prompt,options:examQuestion.options}:null},complete:state.examPassed};
};

export async function handleV3Academy(request,env,url,user,headers){
 if(url.pathname!=="/api/v3/academy"&&url.pathname!=="/api/v3/academy/answer")return null;
 const identity=await env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
 if(!identity)return json({error:"Choose your campaign and branch before entering the Academy."},409,headers);
 const now=Date.now();
 await env.DB.prepare("INSERT OR IGNORE INTO v3_academy_progress(user_id,state_json,updated_at) VALUES(?,?,?)").bind(user.id,JSON.stringify(freshState()),now).run();
 const row=await env.DB.prepare("SELECT state_json FROM v3_academy_progress WHERE user_id=?").bind(user.id).first();
 const state=parseState(row?.state_json);
 const activeQuest=V3_ACADEMY_QUESTS[state.completed.length]||null;
 const practicalTask=await getPracticalTask(env.DB,user.id,activeQuest);
 if(request.method==="GET")return json({academy:stateView(state,identity,practicalTask)},200,headers);
 if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
 let body;try{body=await request.json();}catch{return json({error:"Invalid Academy answer."},400,headers);}
 const requestId=String(body?.requestId||"");
 if(!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"A unique answer request ID is required."},400,headers);
 const replay=await env.DB.prepare("SELECT result_json FROM v3_academy_attempts WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
 if(replay?.result_json){try{return json(JSON.parse(replay.result_json),200,headers);}catch{}}
 if(state.examPassed)return json({error:"The Academy is already complete.",academy:stateView(state,identity,practicalTask)},409,headers);
 const mode=String(body?.mode||"quest");
 const answer=Number(body?.answerIndex);
 const step=Number(body?.stepIndex);
 if(!Number.isInteger(answer)||!Number.isInteger(step)||answer<0||answer>2)return json({error:"Choose one of the available answers."},400,headers);
 let next={...state,completed:[...state.completed]},correct=false,explanation="",rewardXp=0,claimId=null,resultMessage="";
 if(mode==="quest"){
  const quest=V3_ACADEMY_QUESTS[state.completed.length];
  if(!quest)return json({error:"Complete the ten Academy quests before the final examination."},409,headers);
  if(String(body?.questId)!==quest.id||step!==state.questStep)return json({error:"That lesson step is no longer active. Refresh your Academy record."},409,headers);
  const question=quest.steps[state.questStep];correct=answer===question.correct;explanation=question.explanation;
  if(correct&&state.questStep===quest.steps.length-1&&quest.practicalProof&&!practicalTask?.ready){return json({error:"Complete the required field activity before finishing this Academy lesson.",practicalTask,academy:stateView(state,identity,practicalTask)},403,headers);}
  if(correct){
   if(state.questStep+1<quest.steps.length)next.questStep=state.questStep+1;
   else{next.completed.push(quest.id);next.questStep=0;rewardXp=120;claimId="academy-quest:"+quest.id;resultMessage="Lesson complete. Your command record earned 120 experience.";}
  }
 }else if(mode==="exam"){
  if(state.completed.length!==V3_ACADEMY_QUESTS.length)return json({error:"The final practical examination unlocks after all ten Academy quests."},409,headers);
  if(step!==state.examStep||step>=V3_ACADEMY_FINAL_EXAM.length)return json({error:"That examination step is no longer active. Refresh your Academy record."},409,headers);
  const question=V3_ACADEMY_FINAL_EXAM[state.examStep];correct=answer===question.correct;
  next.examStep=state.examStep+1;next.examCorrect=state.examCorrect+(correct?1:0);
  if(next.examStep===V3_ACADEMY_FINAL_EXAM.length){
   next.examAttempts=state.examAttempts+1;
   if(next.examCorrect>=4){next.examPassed=true;rewardXp=500;claimId="academy-final-exam";resultMessage="Practical examination passed. The Academy certifies your command readiness.";}
   else{next.examStep=0;next.examCorrect=0;resultMessage="The practical examination was not passed. Review your lessons and try again.";}
  }
  explanation=correct?"Sound judgement. Continue the practical examination.":"Review the field doctrine and choose the safest proportionate response.";
 }else return json({error:"Unknown Academy activity."},400,headers);
 const nextQuest=V3_ACADEMY_QUESTS[next.completed.length]||null;
 const nextPracticalTask=await getPracticalTask(env.DB,user.id,nextQuest);
 const result={ok:true,correct,explanation,message:resultMessage,academy:stateView(next,identity,nextPracticalTask),rewardXp};
 const statements=[
  env.DB.prepare("UPDATE v3_academy_progress SET state_json=?,updated_at=? WHERE user_id=? AND state_json=?").bind(JSON.stringify(next),now,user.id,row.state_json)
 ];
 statements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_academy_attempts(user_id,request_id,result_json,created_at) SELECT ?,?,?,? WHERE changes()=1").bind(user.id,requestId,JSON.stringify(result),now));
 if(rewardXp>0){
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_progress(user_id,xp,completed_count,updated_at) VALUES(?,0,0,?)").bind(user.id,now).run();
  await env.DB.prepare("INSERT OR IGNORE INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,0,1,?)").bind(user.id,identity.branch,now).run();
  statements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_academy_claims(user_id,claim_id,reward_xp,created_at) SELECT ?,?,?,? WHERE changes()=1").bind(user.id,claimId,rewardXp,now));
  statements.push(env.DB.prepare("UPDATE v2_world_progress SET xp=xp+?,completed_count=completed_count+?,updated_at=? WHERE user_id=? AND changes()=1").bind(rewardXp,mode==="quest"&&next.completed.length>state.completed.length?1:0,now,user.id));
  statements.push(env.DB.prepare("UPDATE v3_branch_progress SET xp=xp+?,updated_at=? WHERE user_id=? AND branch=? AND changes()=1").bind(rewardXp,now,user.id,identity.branch));
 }
 const batch=await env.DB.batch(statements);
 if(!batch?.[0]?.meta?.changes)return json({error:"Your Academy record changed in another session. Refresh and continue from the saved step."},409,headers);
 const attempt=await env.DB.prepare("SELECT result_json FROM v3_academy_attempts WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
 if(attempt?.result_json){try{return json(JSON.parse(attempt.result_json),200,headers);}catch{}}
 return json(result,200,headers);
}
