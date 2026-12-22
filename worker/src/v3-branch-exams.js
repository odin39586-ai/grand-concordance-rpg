const BANKS=Object.freeze({
 "Terrafort Legion":[
  {id:"tf-terrain",prompt:"A fortified ground route is exposed to enemy fire. What should the Legion prioritize?",options:["Study terrain, cover and civilian routes before choosing an approach","Charge the shortest path","Ignore the supply road"],correct:0},
  {id:"tf-reserve",prompt:"A defensive flank is weakening. What is the reserve's purpose?",options:["Provide a flexible response to reinforce the threatened position","Leave the formation without orders","Pursue a separate objective"],correct:0},
  {id:"tf-convoy",prompt:"A supply convoy is delayed by a damaged bridge. What should command do?",options:["Assess alternate routes and protect the convoy","Abandon the supplies","Send the escort away"],correct:0},
  {id:"tf-civilian",prompt:"A civilian evacuation corridor crosses the battle area. What is the command priority?",options:["Keep the corridor protected and coordinate movement","Use it as an unmarked supply route","Close it without informing residents"],correct:0},
  {id:"tf-engineer",prompt:"Before opening a temporary crossing, what must engineers verify?",options:["Load limits, banks, current and approach routes","Only the banner colour","The mission reward"],correct:0}
 ],
 "Naval Defence":[
  {id:"naval-current",prompt:"A flotilla approaches an unfamiliar channel. What should the escort do first?",options:["Verify charts, currents and hazards","Increase speed without scouting","Separate the vessels"],correct:0},
  {id:"naval-rescue",prompt:"A ship sends a distress signal during a blockade. What is the soundest response?",options:["Coordinate a safe rescue corridor while maintaining fleet awareness","Ignore the signal","Send every vessel into the blockade"],correct:0},
  {id:"naval-supply",prompt:"Why are protected sea lanes essential to a long campaign?",options:["They keep supplies and relief moving between ports","They replace all ground operations","They guarantee every voyage is safe"],correct:0},
  {id:"naval-weather",prompt:"A storm changes the planned approach. What should the commander do?",options:["Reassess conditions and communicate a revised route","Follow the old plan regardless","Hide the weather report"],correct:0},
  {id:"naval-port",prompt:"A harbour is damaged but still shelters civilians. What is the first objective?",options:["Secure the harbour and preserve safe evacuation and relief access","Block every entrance","Prioritize trophies over relief"],correct:0}
 ],
 "Aerial Defence":[
  {id:"air-relay",prompt:"A storm relay stops transmitting. What should aerial command do?",options:["Verify the relay and establish a safe alternate signal route","Assume the entire network is lost","Fly into the storm without a plan"],correct:0},
  {id:"air-altitude",prompt:"What is the main value of altitude advantage?",options:["Improved observation and manoeuvre options while managing exposure","Guaranteed victory","Freedom from coordination"],correct:0},
  {id:"air-extraction",prompt:"Before an aerial extraction, what must be confirmed?",options:["Landing zone security, wind and ground signals","Only the destination name","The reward list"],correct:0},
  {id:"air-rescue",prompt:"A traveller is stranded on a high ridge. What should the rescue team assess?",options:["Wind, landing space and extraction options","Descend immediately without scouting","Leave without reporting"],correct:0},
  {id:"air-formation",prompt:"Why do aerial units use standardized signals?",options:["To coordinate when distance and weather make speech difficult","To replace mission planning","To avoid ground communication"],correct:0}
 ],
 "Dreadmarch Covenant":[
  {id:"dread-pass",prompt:"A strategic pass is controlled by a rival force. What should Dreadmarch command study first?",options:["Approaches, supply access and defensive positions","The rival's ceremonial colours","A direct charge without reconnaissance"],correct:0},
  {id:"dread-supply",prompt:"A long advance is losing supply cohesion. What should command restore?",options:["A protected supply route and clear distribution plan","A faster march without stores","Independent orders for every unit"],correct:0},
  {id:"dread-intel",prompt:"An intelligence report has an unknown source. How should it be treated?",options:["Verify it and mark its reliability","Treat it as confirmed","Destroy all other reports"],correct:0},
  {id:"dread-council",prompt:"Two allied units dispute command priority. What is the best response?",options:["Clarify the shared objective and command structure","Allow both to act independently","Ignore the conflict"],correct:0},
  {id:"dread-risk",prompt:"An operation's cost becomes unacceptable. What should the commander do?",options:["Reassess the objective and report the changed risk","Continue for prestige","Conceal the losses"],correct:0}
 ],
 "Abyssal Dominion":[
  {id:"abyssal-depth",prompt:"A deepwater route is poorly charted. What is the safest first action?",options:["Survey depth, current and hazards before committing the fleet","Send the entire fleet at full speed","Ignore the chart"],correct:0},
  {id:"abyssal-port",prompt:"A rival port controls the only nearby supply inlet. What should the Dominion evaluate?",options:["Alternative access and the consequences of isolating the port","Only its banner","An unplanned assault"],correct:0},
  {id:"abyssal-rescue",prompt:"A vessel is damaged in dangerous water. What should the escort establish?",options:["A coordinated rescue and extraction plan","A second vessel in the same hazard","No communication"],correct:0},
  {id:"abyssal-signal",prompt:"A beacon gives conflicting navigation signals. What is the correct response?",options:["Cross-check with independent observations","Choose whichever signal is nearest","Ignore all instruments"],correct:0},
  {id:"abyssal-logistics",prompt:"Why should a fleet preserve reserve supplies?",options:["To adapt to delays, damage and changing routes","To avoid planning","To replace all repairs"],correct:0}
 ],
 "Ebonwing Host":[
  {id:"ebonwing-recon",prompt:"An enemy relay network is hidden among the high spires. What should Ebonwing do?",options:["Reconnoitre and map the signal links before acting","Attack the first visible tower","Ignore the weather"],correct:0},
  {id:"ebonwing-altitude",prompt:"What is the main risk of holding a high-altitude position too long?",options:["Exposure to weather and predictable counterattack","Loss of all ground routes","Automatic loss of rank"],correct:0},
  {id:"ebonwing-coord",prompt:"Two aerial groups approach the same target. What is essential?",options:["A shared timing plan and clear signals","Independent attack orders","Silence between units"],correct:0},
  {id:"ebonwing-extract",prompt:"A storm closes the planned extraction route. What should the commander do?",options:["Choose a verified alternate route and notify the ground team","Continue into the storm","Abandon the squad"],correct:0},
  {id:"ebonwing-intel",prompt:"A captured signal contains incomplete information. What is the soundest use?",options:["Verify the pattern and label uncertainty before acting","Treat every fragment as fact","Destroy the signal record"],correct:0}
 ]
});

export function getV3BranchExam(branch,targetRank=2){
 const questions=BANKS[String(branch)]||[];
 if(questions.length!==5)return null;
 return questions.map((question,index)=>{
  const correctAnswer=question.options[question.correct];
  const distractors=question.options.filter((option,optionIndex)=>optionIndex!==question.correct);
  const correct=(index*2+Math.max(0,Number(targetRank)-2)+1)%3;
  const options=distractors.slice();options.splice(correct,0,correctAnswer);
  return {...question,options,correct};
 });
}
export function gradeV3BranchExam(branch,answers,targetRank=2){
 const questions=getV3BranchExam(branch,targetRank);
 if(!questions||!answers||typeof answers!=="object"||Array.isArray(answers))return {ok:false,error:"No approved branch examination exists for this commission."};
 if(questions.some(question=>!Number.isInteger(Number(answers[question.id]))||Number(answers[question.id])<0||Number(answers[question.id])>=question.options.length))return {ok:false,error:"Answer every branch examination question before submitting."};
 const correct=questions.filter(question=>Number(answers[question.id])===question.correct).length;
 return {ok:true,correct,total:questions.length,passed:correct>=4};
}
export function getV3BranchExamPublic(branch,targetRank=2){
 return (getV3BranchExam(branch,targetRank)||[]).map(({id,prompt,options})=>({id,prompt,options}));
}

const PROMOTION_REWARDS=Object.freeze({
 "Terrafort Legion":{wood:6,stone:7,essence:2},
 "Naval Defence":{wood:3,stone:5,essence:7},
 "Aerial Defence":{wood:5,stone:2,essence:7},
 "Dreadmarch Covenant":{wood:7,stone:6,essence:2},
 "Abyssal Dominion":{wood:2,stone:5,essence:8},
 "Ebonwing Host":{wood:5,stone:3,essence:7},
 "Concordant Vanguard Corps":{wood:6,stone:6,essence:6},
 "Eclipse Directorate":{wood:4,stone:4,essence:9}
});
export function getV3BranchPromotionReward(branch,rank){
 const base=PROMOTION_REWARDS[String(branch)];if(!base)return null;
 const multiplier=1+Math.floor(Math.max(0,Number(rank)-2)/5);
 return {wood:base.wood*multiplier,stone:base.stone*multiplier,essence:base.essence*multiplier};
}

const SPECIALIST_EXAMS=Object.freeze({
 "Concordant Vanguard Corps":[
 {id:"vanguard-unity",prompt:"A joint operation receives conflicting orders from ground, sea and aerial commanders. What must the Vanguard do first?",options:["Clarify the shared objective and establish one coordinated command plan","Allow each branch to pursue its own victory condition","Withdraw without notifying the allied branches"],correct:0},
 {id:"vanguard-priority",prompt:"A guardian threatens a civilian evacuation while enemy support units reinforce it. What is the soundest priority?",options:["Pursue the guardian regardless of the evacuation","Coordinate protection of the evacuation and disrupt the support threat","Split the force into unconnected groups"],correct:1},
 {id:"vanguard-evidence",prompt:"A realm leader requests immediate action based on an unverified report. What should a Vanguard officer do?",options:["Treat the report as certain","Ignore the leader","Verify the intelligence, communicate uncertainty and choose a proportionate response"],correct:2},
 {id:"vanguard-reserve",prompt:"A joint force has one reserve unit and several active fronts. How should it be used?",options:["Keep it available for the most consequential verified threat","Commit it to the first request without assessment","Use it for a separate prestige objective"],correct:0},
 {id:"vanguard-accountability",prompt:"After a difficult operation ends in failure, what does the Vanguard command record?",options:["Only the parts that support its reputation","The outcome, decisions, losses, recovery and lessons accurately","A victory claim to preserve morale"],correct:1}
 ],
 "Eclipse Directorate":[
 {id:"eclipse-source",prompt:"An intercepted report could expose an informant if circulated widely. What should an Eclipse officer do?",options:["Verify the report and restrict identifying details to authorized handlers","Publish the source to every allied unit","Discard the report without assessment"],correct:0},
 {id:"eclipse-interdict",prompt:"A hostile force depends on a relay network to coordinate reinforcements. What is the Directorate's best first move?",options:["Strike every visible structure immediately","Map the network and identify the smallest decisive disruption point","Ignore the relay and pursue a ceremonial target"],correct:1},
 {id:"eclipse-counter",prompt:"A guardian begins adapting to the squad's repeated attack pattern. What should the team do?",options:["Repeat the same sequence faster","Withdraw permanently","Change timing and approach while using observed openings to disrupt its adaptation"],correct:2},
 {id:"eclipse-cover",prompt:"A covert operation risks compromising a civilian relief route. What takes priority?",options:["Preserve the relief route and revise the operation's approach","Use the route as cover without warning anyone","Continue unchanged to protect the mission timetable"],correct:0},
 {id:"eclipse-accountability",prompt:"After a precision operation fails, what belongs in the Directorate's report?",options:["Only the successful parts","Verified objectives, uncertainty, collateral effects and lessons learned","An invented success to protect secrecy"],correct:1}
 ]
});
function specialistQuestions(branch){return SPECIALIST_EXAMS[String(branch)]||null;}
export function getV3SpecialistExam(branch="Concordant Vanguard Corps"){return (specialistQuestions(branch)||[]).map(question=>({...question}));}
export function getV3SpecialistExamPublic(branch="Concordant Vanguard Corps"){return (specialistQuestions(branch)||[]).map(({id,prompt,options})=>({id,prompt,options}));}
export function gradeV3SpecialistExam(answers,branch="Concordant Vanguard Corps"){
 const questions=specialistQuestions(branch);
 if(!questions||!answers||typeof answers!=="object"||Array.isArray(answers)||questions.some(question=>!Number.isInteger(Number(answers[question.id]))||Number(answers[question.id])<0||Number(answers[question.id])>=question.options.length))return {ok:false,error:"Answer all five specialist examination questions."};
 const correct=questions.filter(question=>Number(answers[question.id])===question.correct).length;
 return {ok:true,correct,total:questions.length,passed:correct>=4};
}
