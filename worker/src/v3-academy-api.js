import { V3_ACADEMY_QUESTS, V3_ACADEMY_FINAL_EXAM } from "./v3-academy.js";
import { getV3AcademyGrade } from "./v3-onboarding.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const freshState=()=>({completed:[],questStep:0,questAttempts:{},reportCards:[],principalAward:null,commanderEvaluation:null,examStep:0,examCorrect:0,examPassed:false,examAttempts:0});
const parseState=value=>{try{const state=JSON.parse(value||"{}");const questAttempts=state.questAttempts&&typeof state.questAttempts==="object"&&!Array.isArray(state.questAttempts)?state.questAttempts:{};return {completed:Array.isArray(state.completed)?state.completed.filter(id=>V3_ACADEMY_QUESTS.some(q=>q.id===id)):[],questStep:Math.max(0,Math.min(1,Math.floor(Number(state.questStep)||0))),questAttempts,reportCards:Array.isArray(state.reportCards)?state.reportCards.filter(card=>V3_ACADEMY_QUESTS.some(q=>q.id===card?.lessonId)):[],principalAward:state.principalAward&&typeof state.principalAward==="object"?state.principalAward:null,commanderEvaluation:state.commanderEvaluation&&typeof state.commanderEvaluation==="object"?state.commanderEvaluation:null,examStep:Math.max(0,Math.min(V3_ACADEMY_FINAL_EXAM.length,Math.floor(Number(state.examStep)||0))),examCorrect:Math.max(0,Math.min(V3_ACADEMY_FINAL_EXAM.length,Math.floor(Number(state.examCorrect)||0))),examPassed:state.examPassed===true,examAttempts:Math.max(0,Math.floor(Number(state.examAttempts)||0))};}catch{return freshState();}};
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
 const reportById=new Map(state.reportCards.map(card=>[card.lessonId,card]));
 return {campaign:identity.campaign,branch:identity.branch,curriculum:V3_ACADEMY_QUESTS.map(quest=>{const card=reportById.get(quest.id);return {id:quest.id,title:quest.title,topic:quest.topic,brief:quest.brief,steps:quest.steps.length,grade:card?.grade||null,score:card?.score??null};}),completedCount:state.completed.length,totalQuests:V3_ACADEMY_QUESTS.length,completed:state.completed,reportCards:state.reportCards,principalAward:state.principalAward,commanderEvaluation:state.commanderEvaluation,activeQuest:nextQuest?{id:nextQuest.id,title:nextQuest.title,topic:nextQuest.topic,brief:nextQuest.brief,step:state.questStep,totalSteps:nextQuest.steps.length,attempts:Number(state.questAttempts[nextQuest.id]?.[state.questStep]||0),practicalTask,question:activeQuestion?{prompt:activeQuestion.prompt,options:activeQuestion.options}:null}:null,exam:{unlocked:state.completed.length===V3_ACADEMY_QUESTS.length,step:state.examStep,total:V3_ACADEMY_FINAL_EXAM.length,correct:state.examCorrect,attempts:state.examAttempts,passed:state.examPassed,passMark:4,question:examQuestion?{prompt:examQuestion.prompt,options:examQuestion.options}:null},complete:state.examPassed};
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
  next.questAttempts={...state.questAttempts};
  const attempts=[...(next.questAttempts[quest.id]||[])];
  attempts[state.questStep]=Math.max(0,Number(attempts[state.questStep])||0)+1;
  next.questAttempts[quest.id]=attempts;
  if(correct){
   if(state.questStep+1<quest.steps.length)next.questStep=state.questStep+1;
   else{
    const points=quest.steps.map((_,index)=>Math.max(0,50-(Math.max(1,Number(attempts[index])||1)-1)*10));
    const score=points.reduce((sum,value)=>sum+value,0);
    const grade=getV3AcademyGrade(score);
    const reportCard={lessonId:quest.id,title:quest.title,topic:quest.topic,score,grade,attempts:attempts.slice(0,quest.steps.length),completedAt:now,feedback:score>=96?"Outstanding command judgement.":score>=81?"Strong work with sound field decisions.":score>=71?"A capable result; review the areas that cost marks.":score>=61?"Developing understanding; revisit the lesson guidance.":score>=51?"Further practice is recommended before advanced field duties.":"Repeat the lesson material and strengthen the fundamentals."};
    next.completed.push(quest.id);next.questStep=0;next.reportCards=[...state.reportCards,reportCard];rewardXp=120;claimId="academy-quest:"+quest.id;
    resultMessage="Lesson complete. Your report card awards grade "+grade+" ("+score+"%). Your command record earned 120 experience.";
    if(next.completed.length===V3_ACADEMY_QUESTS.length)next.principalAward={title:"Academy Completion Crest",description:"Awarded by the Academy Principal for completing all ten classes.",awardedAt:now};
    resultMessage+=" Your report card has been added to your Academy records.";
   }
  }
 }else if(mode==="exam"){
  if(state.completed.length!==V3_ACADEMY_QUESTS.length)return json({error:"The final practical examination unlocks after all ten Academy quests."},409,headers);
  if(step!==state.examStep||step>=V3_ACADEMY_FINAL_EXAM.length)return json({error:"That examination step is no longer active. Refresh your Academy record."},409,headers);
  const question=V3_ACADEMY_FINAL_EXAM[state.examStep];correct=answer===question.correct;
  next.examStep=state.examStep+1;next.examCorrect=state.examCorrect+(correct?1:0);
  if(next.examStep===V3_ACADEMY_FINAL_EXAM.length){
   next.examAttempts=state.examAttempts+1;
   if(next.examCorrect>=4){
    next.examPassed=true;rewardXp=500;claimId="academy-final-exam";
    const averageScore=next.reportCards.length?Math.round(next.reportCards.reduce((sum,card)=>sum+Number(card.score||0),0)/next.reportCards.length):0;
    let personality="supportive";
    try{const opening=await env.DB.prepare("SELECT profile_json FROM v3_onboarding_profiles WHERE user_id=?").bind(user.id).first();const parsed=JSON.parse(opening?.profile_json||"{}");if(["supportive","strict","excellence-focused"].includes(parsed.commanderPersonality))personality=parsed.commanderPersonality;}catch{}
    const relationship=Math.max(0,Math.min(100,50+Math.round((averageScore-70)/2)));
    next.commanderEvaluation={averageScore,grade:getV3AcademyGrade(averageScore),personality,relationship,summary:personality==="strict"?"Your commander recognizes your discipline and identifies clear areas for continued improvement.":personality==="excellence-focused"?"Your commander reviews your strongest results and sets a demanding standard for the missions ahead.":"Your commander praises your progress and offers guidance for your next assignment.",evaluatedAt:now};
    resultMessage="Practical examination passed. The Principal's award is confirmed and your commander has completed your performance evaluation.";
   }else{next.examStep=0;next.examCorrect=0;resultMessage="The practical examination was not passed. Review your lessons and try again.";}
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
