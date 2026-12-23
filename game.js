const REALMS = [
 {id:'aether',name:'Aetherion Crown',capital:'Solspire',direction:'Central Continent',theme:'Royal plains and ancient roads',rank:1,desc:'The political heart of the Concordance. The High Council and Grand Military Command oversee the fragile peace from Solspire.',symbol:'✧',color:'gold',places:[['Solspire','Capital city and seat of the High Council',1],['Crownwatch Fields','Open training grounds outside the capital',1],['The Concordant Archive','A library of treaties and old magic',10],['Dawnmeadow Crossing','A busy trade crossroads where envoys meet',1],['The Sunken Tribunal','A sealed council chamber beneath the old city',30]]},
 {id:'verdant',name:'Verdant Reach',capital:'Sylvaris',direction:'Eastern Realm',theme:'Enchanted forests and hidden villages',rank:6,desc:'A vast green realm where ancient trees shelter nature mages, forgotten shrines, and villages concealed beneath living canopies.',symbol:'❧',color:'green',places:[['Sylvaris','Capital woven among colossal trees',1],['Whisperleaf Trail','A woodland path filled with strange signals',1],['The Forgotten Watchtower','An abandoned tower where an eerie light has returned',10],['Moonpetal Hollow','A hidden glade filled with luminous flowers',10],['Elderbough Sanctuary','A sacred grove guarded by ancient woodland spirits',30]]},
 {id:'pyra',name:'Pyraxis Dominion',capital:'Cindervault',direction:'Southeastern Realm',theme:'Volcanoes, ashlands, and forge-cities',rank:21,desc:'A rugged dominion shaped by fire. Its master smiths forge enchanted arms beneath volcanic peaks, guarded by disciplined fire legions.',symbol:'♨',color:'red',places:[['Cindervault','Fortress-capital built around a great forge',10],['Emberglass Pass','A dangerous volcanic mountain route',20],['The Heartforge Caldera','An ancient chamber of living flame',40],['Ashenfall Village','A settlement of glassworkers beside the lava fields',10],['The Cinder Wastes','A scorched battlefield where fire elementals roam',30]]},
 {id:'tide',name:'Tidemarch Expanse',capital:'Nerathis',direction:'Southwestern Realm',theme:'Coasts, waterways, and drowned ruins',rank:26,desc:'A realm of ocean kingdoms and winding waterways. Water mages chart the tides while explorers seek the ruins beneath the waves.',symbol:'≈',color:'blue',places:[['Nerathis','Harbor capital of the ocean kingdoms',10],['Saltwind Coast','A rugged shore patrolled by sea beasts',10],['The Drowned Reliquary','A submerged ruin sealed by old magic',30],['Pearlcurrent Village','A stilt-town of navigators and tidecallers',10],['The Leviathan Trench','A deep-sea ravine marked by ancient wards',40]]},
 {id:'sky',name:'Skyrend Heights',capital:'Aurelion',direction:'Northeastern Realm',theme:'High mountains, storms, and sky-citadels',rank:31,desc:'Towering mountains and stormlands rise above the clouds. Floating cities and aerial fortresses watch over the high passes.',symbol:'⚡',color:'blue',places:[['Aurelion','Capital city among the high peaks',20],['Thunderstep Ridge','A storm-lashed mountain crossing',20],['The Tempest Bastion','An aerial fortress hidden in the clouds',40],['Cloudrest Monastery','A quiet sanctuary above the storm line',20],['The Shattered Spires','A dangerous chain of peaks struck by wild lightning',30]]},
 {id:'umbra',name:'Umbral Veil',capital:'Noctharrow',direction:'Northwestern Realm',theme:'Shadowed valleys and forbidden ruins',rank:36,desc:'A mysterious borderland of long twilight. Its scholars guard forbidden knowledge and study the boundary between light and shadow.',symbol:'☾',color:'purple',places:[['Noctharrow','Shadowbound capital of scholars and wardens',30],['Gloamwood','A forest where paths shift after dusk',30],['The Hollow Observatory','A sealed observatory beneath a darkened sky',50],['Duskmire Hamlet','A village where lanterns burn without flame',30],['The Veilscar Catacombs','A buried complex of forbidden records',40]]},
 {id:'frost',name:'Frostbound Marches',capital:'Glaciera',direction:'Northern Realm',theme:'Frozen wilderness and ancient giant halls',rank:41,desc:'The final realm is a land of hard-won peace. Glaciera, once a frontier stronghold, now serves as the Concordance’s peaceful military capital, where the forces of all seven realms gather to defend the lasting accord.',symbol:'❄',color:'ice',places:[['Glaciera','Peaceful military capital and seat of the united realm defence command',41],['Whitefang Expanse','A blizzard-swept hunting ground',40],['The Titanwake Vault','A legendary chamber beneath the oldest glacier',50],['Frostwolf Outpost','A northern watch post facing the endless blizzard',40],['The Shiverdeep Caverns','A crystal cavern beneath the ancient ice',50]]}
];

const STORY_CHAPTERS=[
 {realm:'aether',title:'A Fracture in the Concordance',chapter:'Chapter I',rank:50,summary:'Strange disturbances ripple beneath Solspire. The High Council asks you to investigate the old seals and discover why the ancient accord is weakening.',revelation:'The first seal bears a mark that does not belong to any known realm.'},
 {realm:'verdant',title:'The Whispering Roots',chapter:'Chapter II',rank:45,summary:'A signal spreads through the living forests of Sylvaris. The wardens believe the roots are carrying a warning from a forgotten alliance.',revelation:'The forest remembers an enemy that the histories tried to erase.'},
 {realm:'pyra',title:'The Ember Covenant',chapter:'Chapter III',rank:30,summary:'The forges of Cindervault awaken without a smith. Deep below the volcano, an ancient covenant is being rewritten in living fire.',revelation:'The enemy is gathering the broken pieces of a weapon built to divide the realms.'},
 {realm:'tide',title:'Echoes Beneath the Tide',chapter:'Chapter IV',rank:25,summary:'A message rises from the drowned ruins near Nerathis. Its warning links the sea wards to the failing seals across the continent.',revelation:'The seven seals were designed to protect one another; their separation is making them vulnerable.'},
 {realm:'sky',title:'The Stormbound Oath',chapter:'Chapter V',rank:20,summary:'The storm citadels of Aurelion detect a force moving above the clouds. The aerial wardens must unite their knowledge with the other branches.',revelation:'The enemy is preparing a coordinated assault on every realm.'},
 {realm:'umbra',title:'The Veil Unmasked',chapter:'Chapter VI',rank:15,summary:'The scholars of Noctharrow uncover the truth hidden in the Veilscar records: the conflict was engineered to keep the realms divided.',revelation:'Only a united force can reach the source of the war and end it.'},
 {realm:'frost',title:'The Last Concordance',chapter:'Chapter VII',rank:10,summary:'At Glaciera, the peaceful military capital, the seven realms assemble for their final stand. The last confrontation will bring every enemy force together. Victory will end the war and secure peace across the Concordance.',revelation:'The united forces of the seven realms must defeat the Eclipse Sovereign and every remaining enemy host. Victory at Glaciera will end the war and secure peace across the Concordance.'}
];
function chapterCapitalDiscovered(chapter){return state.discovered.includes(chapter.realm+':0')||(chapter.realm==='aether'&&state.discovered.includes('aether'))}
function renderStoryline(){
 const panel=document.getElementById('gc-storyline-panel');if(!panel)return;
 const c=state.character,completed=STORY_CHAPTERS.filter(chapterCapitalDiscovered).length;
 panel.innerHTML='<div class="storyline-heading"><div><div class="eyebrow">THE SEVEN-REALM SAGA</div><h3>The Fractured Concordance</h3><p>Follow the trail of the failing seals from Solspire to the united command at Glaciera.</p></div><div class="storyline-count">'+completed+' / 7<br><small>capital records</small></div></div><div class="storyline-track">'+STORY_CHAPTERS.map((chapter,index)=>{
  const realm=realmById(chapter.realm),done=chapterCapitalDiscovered(chapter),rankReady=rankAllowed(c.rank,realm.rank),storyReady=index===0||chapterCapitalDiscovered(STORY_CHAPTERS[index-1]),available=rankReady&&storyReady;
  const status=done?'Capital record secured':available?'Chapter available':!rankReady?'Requires Rank '+chapter.rank+' or better':'Complete the previous capital record';
  return '<article class="story-chapter '+(done?'is-complete':available?'is-available':'is-locked')+'"><div class="story-chapter-mark">'+(done?'✓':chapter.chapter.replace('Chapter ','') )+'</div><div class="story-chapter-copy"><div class="eyebrow">'+chapter.chapter+' · '+realm.name+'</div><h4>'+chapter.title+'</h4><p>'+chapter.summary+'</p><small>'+status+' · Capital: '+realm.capital+'</small>'+(done?'<blockquote>'+chapter.revelation+'</blockquote>':'')+'</div></article>';
 }).join('')+'</div><p class="storyline-footnote">Realm access follows military rank. Each chapter’s capital record advances the central story. The final chapter leads to the united defence of all seven realms.</p>';
}

const RANK_NAMES = ['Recruit','Initiate','Cadet','Apprentice','Junior Soldier','Soldier','Senior Soldier','Specialist','Corporal','Sergeant','Staff Sergeant','Senior Sergeant','Master Sergeant','Warrant Officer','Senior Warrant Officer','Lieutenant','First Lieutenant','Captain','Senior Captain','Major','Senior Major','Lieutenant Colonel','Colonel','Senior Colonel','Brigadier','Brigadier General','Major General','Lieutenant General','General','High General','Marshal','High Marshal','War Marshal','Grand Marshal','Legion Commander','High Commander','Supreme Commander','Realm Commander','Grand Strategist','High Strategist','Concordant Champion','Arcane Champion','Realm Guardian','High Guardian','Warden Commander','Grand Warden','Exalted Commander','Supreme Warden','Concordance Paragon','Grand Commander'];
const QUESTS = [
 {id:'q1',title:'The First Muster',type:'Training',realm:'aether',rank:1,desc:'Report to the command yard and complete your first readiness check. The Legion needs to know its forces are prepared.',objective:'Complete a training bout in the Combat Arena.',reward:10,marks:2,icon:'⚔'},
 {id:'q2',title:'Whispers in the Green',type:'Exploration',realm:'verdant',rank:1,desc:'A strange signal has been heard along the Whisperleaf Trail. Travel into Verdant Reach and investigate the disturbance.',objective:'Discover the Whisperleaf Trail in Verdant Reach.',reward:20,marks:4,icon:'❧'},
 {id:'q3',title:'The Forgotten Watchtower',type:'Regional mission',realm:'verdant',rank:10,desc:'A forgotten watchtower has begun shining at night. Find the source of the signal and report your findings to the local warden.',objective:'Discover the Forgotten Watchtower.',reward:35,marks:7,icon:'⌑'},
 {id:'q4',title:'Ashes of the Old Road',type:'Frontier mission',realm:'pyra',rank:10,desc:'An old trade road has been buried beneath fresh ash. Survey the route and identify whether it is safe for Concordant patrols.',objective:'Discover Emberglass Pass.',reward:45,marks:9,icon:'♨'},
 {id:'q5',title:'A Message Beneath the Waves',type:'Investigation',realm:'tide',rank:10,desc:'A sealed message has washed ashore near Nerathis. Search the coastal route for the source of the message.',objective:'Discover Saltwind Coast.',reward:30,marks:6,icon:'≈'},
 {id:'q6',title:'The Envoys’ Crossing',type:'Diplomatic escort',realm:'aether',rank:1,desc:'Escort a delegation across the central trade road and inspect the old meeting grounds.',objective:'Discover Dawnmeadow Crossing.',reward:25,marks:5,icon:'✧'},
 {id:'q7',title:'The Tribunal Below',type:'Ancient investigation',realm:'aether',rank:30,desc:'An old chamber beneath Solspire has begun to resonate with unfamiliar magic. Record its seal markings.',objective:'Discover The Sunken Tribunal.',reward:80,marks:12,icon:'⚖'},
 {id:'q8',title:'Petals After Midnight',type:'Regional investigation',realm:'verdant',rank:10,desc:'The Moonpetal Hollow is glowing beyond its usual season. Find the source of the change.',objective:'Discover Moonpetal Hollow.',reward:35,marks:7,icon:'❀'},
 {id:'q9',title:'The Elderbough Oath',type:'Sanctuary mission',realm:'verdant',rank:30,desc:'The wardens request a formal survey of the sacred grove and its protective wards.',objective:'Discover Elderbough Sanctuary.',reward:85,marks:13,icon:'❧'},
 {id:'q10',title:'Glassmakers of Ashenfall',type:'Supply mission',realm:'pyra',rank:10,desc:'Survey the village workshops and report on the supply lines serving the volcanic frontier.',objective:'Discover Ashenfall Village.',reward:40,marks:7,icon:'♨'},
 {id:'q11',title:'Fire Beneath the Waste',type:'Frontier mission',realm:'pyra',rank:30,desc:'Unusual elemental activity has been reported across the Cinder Wastes. Map the affected ground.',objective:'Discover The Cinder Wastes.',reward:90,marks:14,icon:'🔥'},
 {id:'q12',title:'Pearlcurrent Dispatch',type:'Coastal mission',realm:'tide',rank:10,desc:'Visit the navigators of Pearlcurrent and recover their missing route ledger.',objective:'Discover Pearlcurrent Village.',reward:40,marks:7,icon:'≈'},
 {id:'q13',title:'Into the Leviathan Trench',type:'High-risk expedition',realm:'tide',rank:40,desc:'A chain of ancient wards has awakened in the deep trench. Record their locations from the safe survey ledge.',objective:'Discover The Leviathan Trench.',reward:110,marks:17,icon:'◉'},
 {id:'q14',title:'Letters Above the Clouds',type:'Diplomatic mission',realm:'sky',rank:20,desc:'Carry a sealed dispatch to the Cloudrest Monastery and document the mountain approach.',objective:'Discover Cloudrest Monastery.',reward:55,marks:9,icon:'⚡'},
 {id:'q15',title:'The Shattered Spires',type:'Mountain expedition',realm:'sky',rank:30,desc:'Survey the lightning-struck peaks and identify a safe route for future patrols.',objective:'Discover The Shattered Spires.',reward:95,marks:15,icon:'⛰'},
 {id:'q16',title:'Lanterns in Duskmire',type:'Mystery investigation',realm:'umbra',rank:30,desc:'The lanterns of Duskmire are burning without fuel. Interview the locals and record the phenomenon.',objective:'Discover Duskmire Hamlet.',reward:90,marks:14,icon:'☾'},
 {id:'q17',title:'Records of the Veilscar',type:'Restricted archive mission',realm:'umbra',rank:40,desc:'Locate the entrance to the catacombs and catalogue the outer archive seals. Do not disturb the inner vault.',objective:'Discover The Veilscar Catacombs.',reward:115,marks:18,icon:'⌑'},
 {id:'q18',title:'The Northern Watch',type:'Frontier patrol',realm:'frost',rank:40,desc:'Inspect Frostwolf Outpost and report on the condition of the northern watch line.',objective:'Discover Frostwolf Outpost.',reward:105,marks:16,icon:'❄'},
 {id:'q19',title:'Beneath the Shiverdeep',type:'Legendary expedition',realm:'frost',rank:50,desc:'A deep crystal cavern has begun to sing beneath the glacier. Complete a careful survey of its entrance.',objective:'Discover The Shiverdeep Caverns.',reward:150,marks:22,icon:'❄'}
];
const SPELLS = [
 {id:'spark',name:'Arc Spark',element:'Lightning',cost:12,power:27,desc:'A focused bolt of lightning strikes one foe.',symbol:'ϟ'},
 {id:'flame',name:'Cinder Lance',element:'Fire',cost:15,power:34,desc:'A lance of bright flame scorches the target.',symbol:'♨'},
 {id:'stone',name:'Stoneguard',element:'Earth',cost:10,power:0,desc:'Raise a protective ward that reduces the next hit.',symbol:'⬡',guard:true},
 {id:'frost',name:'Frost Shard',element:'Ice',cost:13,power:30,desc:'A razor-sharp shard of ice flies at the enemy.',symbol:'❄'},
 {id:'tide',name:'Tidal Mend',element:'Water',cost:18,power:0,desc:'Restore a portion of your health with healing water.',symbol:'≈',heal:true},
 {id:'gust',name:'Gale Burst',element:'Air',cost:9,power:22,desc:'A compressed gust hits quickly and costs little mana.',symbol:'〰'}
];
const DEFAULT_STATE = {character:{name:'',race:'',species:'',branch:'',commander:null,commanderLetter:null,specialty:'Elemental Magic',rank:50,merit:0,missions:0,successfulMissions:0,characterCreated:false,branchChosen:false,vanguardExamPassed:false,vanguardLocked:false,appearance:{}},discovered:['aether'],completed:[],accepted:['q1','q2'],inventory:[{name:'Terrafort Fieldblade',type:'Weapon',rarity:'Uncommon',icon:'⚔',desc:'A standard-issue Legion blade.'},{name:"Warden's Travel Mantle",type:'Armor',rarity:'Uncommon',icon:'◈',desc:'A weather-resistant mantle.'},{name:'Minor Mana Tonic',type:'Consumable',rarity:'Common',icon:'⚗',desc:'Restores mana after a difficult encounter.'}],stats:{battles:0,wins:0,explored:1},activity:['Your service record was opened at Grand Military Command.','The Seven Realms map has been added to your field journal.'],mana:100,health:100};
let state=loadState(); let selectedRealm='aether'; let questFilter='all'; let battle=null;
window.gcV2GetLegacyCharacter=()=>structuredClone(state.character);
window.gcV2UpdateLegacyCharacter=function(character){
 if(!character)return;
 const isCreature=character.kind==='Magical Creature',entry=CREATURE_SPECIES.find(x=>x.variant===character.variant||x.name===character.variant);
 state.character.name=character.name||state.character.name;
 state.character.kind=isCreature?'Creature':'Human';
 state.character.variant=character.variant||'Hybrid';
 state.character.humanVariant=isCreature?'':character.variant;
 state.character.race=isCreature?(entry?.id==='dragon'?'Dragon':entry?.name||character.variant):'Human';
 state.character.species=isCreature?(entry?.id||String(character.variant||'dragon').toLowerCase().replace(/[^a-z0-9]+/g,'-')):'human';
 state.character.specialty=character.specialty||state.character.specialty;
 state.character.banner={...(character.banner||{})};
 state.character.appearance={banner:{...(character.banner||{})}};
 saveState();renderAll();
};
function loadState(){try{const saved=JSON.parse(localStorage.getItem('grandConcordanceSave'));return saved?{...structuredClone(DEFAULT_STATE),...saved,character:{...DEFAULT_STATE.character,...saved.character},stats:{...DEFAULT_STATE.stats,...saved.stats},discovered:Array.isArray(saved.discovered)?saved.discovered:[...DEFAULT_STATE.discovered],completed:Array.isArray(saved.completed)?saved.completed:[],accepted:Array.isArray(saved.accepted)?saved.accepted:[...DEFAULT_STATE.accepted],inventory:Array.isArray(saved.inventory)?saved.inventory:[...DEFAULT_STATE.inventory],activity:Array.isArray(saved.activity)?saved.activity:[...DEFAULT_STATE.activity]}:structuredClone(DEFAULT_STATE)}catch(e){return structuredClone(DEFAULT_STATE)}}
let cloudReady=false,cloudSaveTimer=null,cloudSaveBusy=false,cloudSaveAgain=false;
let gcBranchSelectionLoading=false,gcBranchSelectionOpen=false;
const GC_API=location.hostname==='gc-rpg-dev.grandconcordance.workers.dev'?'https://gc-rpg-dev.grandconcordance.workers.dev':'https://gc-rpg.grandconcordance.workers.dev';
function cloudToken(){return localStorage.getItem('gcSessionToken')||''}
function setSaveStatus(message){const el=document.getElementById('saveStatus');if(el)el.textContent=message}
async function cloudRequest(path,options={}){const token=cloudToken();if(!token)throw new Error('Sign in required');const response=await fetch(GC_API+path,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Cloud save request failed');return data}
let v3MovementTelemetryBusy=false,v3MovementTelemetryQueued=null;
window.gcV3TrackMovement=function(payload){
 if(!payload?.attemptId)return;
 if(v3MovementTelemetryBusy){v3MovementTelemetryQueued=payload;return;}
 v3MovementTelemetryBusy=true;
 cloudRequest('/api/v3/mission/movement',{method:'POST',body:JSON.stringify(payload)}).catch(()=>{}).finally(()=>{
  v3MovementTelemetryBusy=false;
  if(v3MovementTelemetryQueued){const next=v3MovementTelemetryQueued;v3MovementTelemetryQueued=null;window.gcV3TrackMovement(next);}
 });
};

let v3CombatTelemetryQueue=Promise.resolve();
window.gcV3TrackCombatAction=function(payload){
 if(!payload?.attemptId||!payload?.action)return;
 const eventId=globalThis.crypto?.randomUUID?.()||('combat-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12));
 v3CombatTelemetryQueue=v3CombatTelemetryQueue.then(()=>cloudRequest('/api/v3/mission/combat',{method:'POST',body:JSON.stringify({...payload,eventId})})).catch(()=>null);
};

window.gcAcademyAnswerNotice='';
async function renderAcademy(){
 const root=document.getElementById('academyContent');if(!root)return;
 root.innerHTML='<div class="notice">Loading your Academy record…</div>';
 try{
  const payload=await cloudRequest('/api/v3/academy');const academy=payload.academy;
  const curriculum=(academy.curriculum||[]).map((quest,index)=>{const done=academy.completed.includes(quest.id);const active=academy.activeQuest?.id===quest.id;const grade=quest.grade?'<span class="academy-grade grade-'+quest.grade.toLowerCase()+'">'+quest.grade+' · '+quest.score+'%</span>':'';return '<div class="academy-lesson '+(done?'is-complete':active?'is-active':'is-locked')+'"><span class="academy-lesson-number">'+String(index+1).padStart(2,'0')+'</span><div><strong>'+escapeHtml(quest.title)+'</strong><small>'+escapeHtml(quest.topic)+' · '+quest.steps+' field decisions</small><p>'+escapeHtml(quest.brief)+'</p>'+grade+'</div><span class="academy-lesson-status">'+(done?'Completed':active?'In progress':'Locked')+'</span></div>'}).join('');
  const reportCards=(academy.reportCards||[]).map(card=>'<div class="academy-report-card"><div><strong>'+escapeHtml(card.title)+'</strong><small>'+escapeHtml(card.topic)+'</small></div><span class="academy-grade grade-'+String(card.grade||'F').toLowerCase()+'">'+escapeHtml(card.grade)+' · '+Number(card.score||0)+'%</span></div>').join('');
  let ceremony='';
  if(academy.exam.unlocked&&academy.principalAward)ceremony='<div class="panel academy-principal-ceremony"><div class="eyebrow gold">THE PRINCIPAL’S OFFICE</div><h3>Academy Completion Award</h3><p>'+escapeHtml(academy.principalAward.description||'The Academy Principal recognizes your completion of all ten classes.')+'</p><strong>'+escapeHtml(academy.principalAward.title||'Academy Completion Crest')+'</strong><small>Your ten report cards are recorded below. The command evaluation follows your final practical examination.</small></div>';
  let challenge='';
  if(academy.activeQuest){
   const q=academy.activeQuest,step=q.question,proof=q.practicalTask,proofBlocked=!!proof&&q.step===q.totalSteps-1&&!proof.ready;
   const proofHtml=proof?'<div class="academy-practical '+(proof.ready?'is-ready':'is-pending')+'"><strong>Practical field requirement</strong><p>'+escapeHtml(proof.label)+'</p><small>'+(proof.ready?'Verified':'Not yet verified')+' · '+proof.progress+' / '+proof.required+'</small></div>':'';
   challenge='<div class="panel academy-challenge"><div class="eyebrow">LESSON '+(academy.completedCount+1)+' OF 10 · DECISION '+(q.step+1)+' OF '+q.totalSteps+'</div><h3>'+escapeHtml(q.title)+'</h3><p class="muted">'+escapeHtml(q.brief)+'</p>'+proofHtml+'<h4>'+escapeHtml(step.prompt)+'</h4><div class="academy-options">'+step.options.map((option,index)=>'<button type="button" class="academy-option" data-academy-answer data-mode="quest" data-quest="'+escapeHtml(q.id)+'" data-step="'+q.step+'" data-answer="'+index+'" '+(proofBlocked?'disabled':'')+'><span>'+String.fromCharCode(65+index)+'</span>'+escapeHtml(option)+'</button>').join('')+'</div></div>';
  }else if(academy.exam.unlocked&&!academy.exam.passed){
   const exam=academy.exam,question=exam.question;
   challenge='<div class="panel academy-challenge academy-exam"><div class="eyebrow">FINAL PRACTICAL EXAMINATION · QUESTION '+(exam.step+1)+' OF '+exam.total+'</div><h3>Command Readiness Assessment</h3><p class="muted">Answer at least '+exam.passMark+' of '+exam.total+' scenarios correctly. Attempts: '+exam.attempts+'.</p><h4>'+escapeHtml(question.prompt)+'</h4><div class="academy-options">'+question.options.map((option,index)=>'<button type="button" class="academy-option" data-academy-answer data-mode="exam" data-step="'+exam.step+'" data-answer="'+index+'"><span>'+String.fromCharCode(65+index)+'</span>'+escapeHtml(option)+'</button>').join('')+'</div></div>';
  }else if(academy.complete){
   const evaluation=academy.commanderEvaluation||{};
   challenge='<div class="panel academy-graduation"><div class="eyebrow gold">ACADEMY CERTIFIED</div><h3>Congratulations, Commander.</h3><p>You have completed all ten Academy classes and passed the final practical examination. Your 1,700 Academy experience has been awarded to your world and branch progression.</p><strong>Grand Concordance Academy · Graduate</strong><div class="academy-commander-evaluation"><div class="eyebrow">COMMANDER’S PERFORMANCE EVALUATION</div><strong>Average grade: '+escapeHtml(evaluation.grade||'—')+' · '+Number(evaluation.averageScore||0)+'%</strong><p>'+escapeHtml(evaluation.summary||'Your commander will review your academy record.')+'</p><small>Commander relationship: '+Number(evaluation.relationship??50)+' / 100</small></div></div>';
  }
  root.innerHTML='<div class="academy-progress panel"><div class="academy-progress-top"><div><div class="eyebrow">YOUR COMMAND TRAINING</div><h3>'+academy.completedCount+' / 10 lessons completed</h3></div><span class="pill">'+escapeHtml(academy.branch)+'</span></div><div class="progress-track"><span style="width:'+(academy.completedCount*10)+'%"></span></div><p class="muted">'+(academy.exam.passed?'Final practical examination passed.':academy.exam.unlocked?'All lessons complete. Visit the Principal’s Office and complete your final examination.':'Complete each lesson in order to unlock the final examination.')+'</p></div>'+ceremony+challenge+'<div class="academy-feedback" role="status" aria-live="polite">'+escapeHtml(window.gcAcademyAnswerNotice||'')+'</div><div class="panel academy-curriculum"><div class="panel-heading"><div><div class="eyebrow">TEN REQUIRED LESSONS</div><h3>Academy curriculum</h3></div><span class="pill">'+academy.completedCount+' complete</span></div>'+curriculum+'</div><div class="panel academy-report-inventory"><div class="eyebrow">PLAYER INVENTORY · ACADEMY RECORDS</div><h3>Class report cards</h3><p class="muted">Each completed classroom adds a permanent report card to your records.</p>'+(reportCards||'<p class="muted">Complete your first class to receive a report card.</p>')+'</div>';
  window.gcAcademyAnswerNotice='';
 }catch(error){root.innerHTML='<div class="notice" role="alert">'+escapeHtml(error.message||'Could not load the Academy.')+'</div>';}
}

async function renderCampaigns(){
 const root=document.getElementById('campaignContent');if(!root)return;
 root.innerHTML='<div class="notice">Loading campaign orders…</div>';
 try{
  const payload=await cloudRequest('/api/v3/campaigns');const campaign=payload.campaign;
  const chapters=campaign.chapters.map((chapter,index)=>'<article class="campaign-chapter panel '+(chapter.completed?'is-complete':chapter.unlocked?'is-open':'is-locked')+'"><div class="campaign-chapter-top"><div><div class="eyebrow">CHAPTER '+String(index+1).padStart(2,'0')+' · '+escapeHtml(chapter.realmName)+'</div><h3>'+escapeHtml(chapter.title)+'</h3></div><span class="pill">'+(chapter.completed?'Chapter cleared':chapter.unlocked?'Available':'Locked')+'</span></div><p>'+escapeHtml(chapter.brief)+'</p><div class="campaign-operation"><strong>'+escapeHtml(chapter.branchRole)+' · '+escapeHtml(chapter.branch)+'</strong><p>'+escapeHtml(chapter.branchOperation)+'</p></div><div class="campaign-objectives"><strong>Chapter objectives</strong><ol>'+chapter.objectives.map(item=>'<li>'+escapeHtml(item)+'</li>').join('')+'</ol></div><div class="campaign-difficulty"><strong>'+escapeHtml(chapter.difficultyTitle||chapter.difficulty+' campaign arc')+'</strong><p>'+escapeHtml(chapter.difficultyScenario||chapter.difficultyBriefing)+'</p><small>'+escapeHtml(chapter.enemyProgression||chapter.difficultyBriefing)+'</small><ol>'+(chapter.difficultyObjectives||[]).map(item=>'<li>'+escapeHtml(item)+'</li>').join('')+'</ol></div><div class="campaign-progress-row"><span>Verified realm missions</span><strong>'+chapter.completedMissions+' / '+chapter.totalMissions+'</strong></div><div class="progress-track"><span style="width:'+(chapter.totalMissions?Math.min(100,chapter.completedMissions/chapter.totalMissions*100):0)+'%"></span></div><p class="muted">'+(chapter.completed?'All realm operations recorded.':chapter.unlocked?'Next operation: '+escapeHtml(chapter.nextMissionId||'Awaiting orders')+' · Requires Rank '+chapter.nextMissionRank:escapeHtml(chapter.unlockReason||'Campaign chapter locked.'))+'</p></article>').join('');
  root.innerHTML='<div class="campaign-summary panel"><div><div class="eyebrow">'+escapeHtml(campaign.campaign.toUpperCase())+' CAMPAIGN · '+escapeHtml(campaign.branch.toUpperCase())+'</div><h3>'+campaign.completedChapters+' / '+campaign.totalChapters+' realm chapters cleared</h3><p class="muted">World Rank '+campaign.worldRank+' · '+escapeHtml(campaign.rankTier)+' operations · Branch Rank '+campaign.branchProgress.rank+'</p></div><div class="campaign-xp"><strong>'+campaign.worldXp.toLocaleString()+'</strong><span>World experience</span><small>'+campaign.branchProgress.xp.toLocaleString()+' branch XP</small></div></div><div class="campaign-chapter-list">'+chapters+'</div>';
 }catch(error){root.innerHTML='<div class="notice" role="alert">'+escapeHtml(error.message||'Could not load campaign chapters.')+'</div>';}
}
async function submitAcademyAnswer(button){
 const mode=button.dataset.mode,questId=button.dataset.quest||'',stepIndex=Number(button.dataset.step),answerIndex=Number(button.dataset.answer);
 document.querySelectorAll('[data-academy-answer]').forEach(item=>item.disabled=true);
 try{
  const requestId=(crypto.randomUUID?crypto.randomUUID().replace(/-/g,''):('academy'+Date.now()+Math.random().toString(36).slice(2))).slice(0,80);
  const result=await cloudRequest('/api/v3/academy/answer',{method:'POST',body:JSON.stringify({requestId,mode,questId,stepIndex,answerIndex})});
  window.gcAcademyAnswerNotice=(result.correct?'Correct. ':'Not quite. ')+(result.explanation||'')+(result.message?' '+result.message:'');
  await renderAcademy();
 }catch(error){window.gcAcademyAnswerNotice=error.message||'Your answer could not be saved.';await renderAcademy();}
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-academy-answer]');if(button)submitAcademyAnswer(button);});

function queueCloudSave(){if(!cloudReady||!cloudToken())return;clearTimeout(cloudSaveTimer);cloudSaveTimer=setTimeout(uploadCloudSave,900)}
async function uploadCloudSave(){if(!cloudReady||!cloudToken())return false;if(cloudSaveBusy){cloudSaveAgain=true;return false}cloudSaveBusy=true;let saved=false;try{await cloudRequest('/api/save',{method:'PUT',body:JSON.stringify({save:state})});setSaveStatus('● Saved online');saved=true}catch(error){setSaveStatus('⚠ Online save pending');console.warn('Grand Concordance cloud save:',error.message)}finally{cloudSaveBusy=false;if(cloudSaveAgain){cloudSaveAgain=false;queueCloudSave()}}return saved}
window.gcV2FlushSave=async function(){saveState();if(!cloudReady||!cloudToken())return false;clearTimeout(cloudSaveTimer);while(cloudSaveBusy)await new Promise(resolve=>setTimeout(resolve,50));clearTimeout(cloudSaveTimer);cloudSaveAgain=false;return await uploadCloudSave()};
async function syncCloudSave(){if(!cloudToken())return;setSaveStatus('↻ Syncing online…');try{const data=await cloudRequest('/api/save');if(data.save&&typeof data.save==='object'){const remote=data.save;state={...structuredClone(DEFAULT_STATE),...remote,character:{...DEFAULT_STATE.character,...remote.character},stats:{...DEFAULT_STATE.stats,...remote.stats},discovered:Array.isArray(remote.discovered)?remote.discovered:[...DEFAULT_STATE.discovered],completed:Array.isArray(remote.completed)?remote.completed:[],accepted:Array.isArray(remote.accepted)?remote.accepted:[...DEFAULT_STATE.accepted],inventory:Array.isArray(remote.inventory)?remote.inventory:[...DEFAULT_STATE.inventory],activity:Array.isArray(remote.activity)?remote.activity:[...DEFAULT_STATE.activity]};cloudReady=true;const survivalChanged=gcApplyDailySurvivalTick();localStorage.setItem('grandConcordanceSave',JSON.stringify(state));window.dispatchEvent(new CustomEvent('gc-v2-save-loaded'));renderAll();if(survivalChanged){clearTimeout(cloudSaveTimer);await uploadCloudSave()}setSaveStatus('● Loaded online save')}else{state=structuredClone(DEFAULT_STATE);cloudReady=true;gcApplyDailySurvivalTick();localStorage.setItem('grandConcordanceSave',JSON.stringify(state));window.dispatchEvent(new CustomEvent('gc-v2-save-loaded'));await uploadCloudSave();return}}catch(error){cloudReady=false;gcApplyDailySurvivalTick();setSaveStatus('⚠ Offline — local save active');console.warn('Grand Concordance cloud sync:',error.message)}finally{initializeExpansion()}}
window.addEventListener('gc-authenticated',syncCloudSave);
function saveState(){localStorage.setItem('grandConcordanceSave',JSON.stringify(state));const el=document.getElementById('saveStatus');if(el)el.textContent=cloudReady?'● Saved locally · syncing…':'● Saved locally';queueCloudSave();}
window.gcV2GetLegacyInventory=()=>structuredClone(state.inventory||[]);
window.gcV2RestoreLegacyInventory=function(items){
 if(!Array.isArray(items)||!items.length)return;
 const current=Array.isArray(state.inventory)?state.inventory:[],keys=new Set(current.map(item=>[item?.name,item?.type,item?.rarity].join('|')));
 for(const item of items){const key=[item?.name,item?.type,item?.rarity].join('|');if(!keys.has(key)){current.push(structuredClone(item));keys.add(key)}}
 state.inventory=current;saveState();
};
window.gcV2ConsumeLegacyItem=function(name){
 const index=(state.inventory||[]).findIndex(item=>item&&item.name===name&&String(item.type||'').toLowerCase()==='consumable');
 if(index<0)return {ok:false,reason:'That legacy consumable is no longer in your inventory.'};
 const item=state.inventory[index],description=String(item.desc||item.description||'').toLowerCase(),label=String(item.name||'').toLowerCase();
 const amount=Math.max(10,Math.min(50,Number(item.heal||item.value)||25));
 if(/mana|focus|arcane|ether/.test(label+' '+description))state.mana=Math.min(100,Number(state.mana||0)+amount);
 else if(/vital|health|healing|life|tonic|potion/.test(label+' '+description))state.health=Math.min(100,Number(state.health||0)+amount);
 else {state.health=Math.min(100,Number(state.health||0)+Math.round(amount*.6));state.mana=Math.min(100,Number(state.mana||0)+Math.round(amount*.4));}
 const quantity=Math.max(1,Number(item.quantity)||1);
 if(quantity>1)item.quantity=quantity-1;else state.inventory.splice(index,1);
 saveState();renderAll();
 return {ok:true,remaining:quantity-1};
};
window.gcV2GetCommander=function(){return state.character.commander};
window.gcV2Save=function(version2){state.version2=version2;if(version2?.character){state.character.version2Identity={name:version2.character.name,branch:state.character.branch,kind:version2.character.kind,variant:version2.character.variant,specialty:version2.character.specialty,banner:version2.character.banner};if(version2.corps?.officialPassed&&state.character.branch==='Concordant Vanguard Corps'){state.character.branchId='vanguard';state.character.branchChosen=true}}saveState()};
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function logActivity(msg){state.activity.unshift(msg);state.activity=state.activity.slice(0,8);saveState();renderDashboard()}
function realmById(id){return REALMS.find(r=>r.id===id)}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='campaigns')renderCampaigns();if(name==='academy')renderAcademy();if(name==='career'){renderCareer();renderV3Career();}if(name==='world')renderWorld();if(name==='quests')renderQuests();if(name==='combat')renderCombat();if(name==='inventory')renderInventory();if(name==='magic')renderMagic();if(name==='profile')renderProfile();if(name==='study')renderStudy();if(name==='crafting')renderCrafting();if(name==='guilds')renderGuilds();if(name==='gathering')renderGathering();if(name==='skills')renderSkills();if(name==='character-growth')renderCharacterGrowth();if(name==='events')renderEvents();if(name==='competition')renderCompetition();if(name==='battle-reports')renderBattleReports();if(name==='housing')renderHousing();if(name==='transport')renderTransport();}
function renderDashboard(){const c=state.character;document.getElementById('sideName').textContent=c.name;document.getElementById('sideRank').textContent=`Rank ${c.rank} · ${c.branch}`;document.getElementById('avatarInitial').textContent=(c.name[0]||'C').toUpperCase();document.getElementById('dashboardStats').innerHTML=[['Military rank',c.rank,'of 50'],['Merit Marks',c.merit,'earned'],['Successful missions',c.successfulMissions,'completed'],['Realms discovered',new Set(state.discovered.map(id=>realmById(String(id).split(':')[0])?.id).filter(Boolean)).size,'of 7 realms']].map(s=>`<div class="stat-card"><span>${s[0]}</span><strong>${s[1]}</strong><small>${s[2]}</small></div>`).join('');const active=QUESTS.filter(q=>state.accepted.includes(q.id)&&!state.completed.includes(q.id));document.getElementById('dashboardQuests').innerHTML=active.length?active.slice(0,3).map(q=>`<div class="quest-row"><div class="quest-symbol">${q.icon}</div><div><strong>${q.title}</strong><p>${q.type} · ${realmById(q.realm).name}</p></div><div class="quest-meta">+${q.marks} marks</div></div>`).join(''):'<p class="muted">No active assignments. Visit Missions & Quests to accept an order.</p>';document.getElementById('activityFeed').innerHTML=state.activity.slice(0,5).map(a=>`<div class="activity-item"><i>✦</i><span>${escapeHtml(a)}</span></div>`).join('');}
function renderWorld(){document.querySelectorAll('.map-node').forEach(n=>{const r=realmById(n.dataset.realm),open=rankAllowed(state.character.rank,r.rank);n.classList.toggle('selected',n.dataset.realm===selectedRealm);n.classList.toggle('realm-locked',!open);n.style.opacity=open?1:.58;n.title=open?'Accessible':'Requires Rank '+(51-r.rank)+' or better'});renderRealmDetail(selectedRealm);renderStoryline()}
function renderRealmDetail(id){const r=realmById(id);if(!r)return;const unlocked=rankAllowed(state.character.rank,r.rank);const el=document.getElementById('realmDetail');el.innerHTML=`<div class="realm-symbol">${r.symbol}</div><div class="eyebrow">${r.direction.toUpperCase()}</div><h3>${r.name}</h3><p class="muted">${r.desc}</p><div class="realm-facts"><div class="realm-fact"><span>Capital</span><strong>${r.capital}</strong></div><div class="realm-fact"><span>Minimum rank</span><strong>Rank ${51-r.rank}</strong></div><div class="realm-fact"><span>Terrain</span><strong>${r.theme}</strong></div><div class="realm-fact"><span>Access</span><strong class="${unlocked?'':'locked-label'}">${unlocked?'Accessible':'Restricted'}</strong></div></div>${!unlocked?'<p class="realm-lock-note">This realm remains sealed until you reach Rank '+(51-r.rank)+' or better.</p>':''}<div class="eyebrow">KNOWN DESTINATIONS · ${r.places.filter((p,i)=>state.discovered.includes(r.id+':'+i)||(r.id==='aether'&&i===0&&state.discovered.includes('aether'))).length}/${r.places.length} SURVEYED</div>${r.places.map((p,i)=>{const can=unlocked&&rankAllowed(state.character.rank,p[2]);const found=state.discovered.includes(r.id+':'+i)||(r.id==='aether'&&i===0&&state.discovered.includes('aether'));return `<div class="destination"><div><strong>${p[0]}</strong><small>${p[1]} · Rank ${Math.max(51-r.rank,51-p[2])}${found?' · Discovered':''}</small></div>${found?'<span class="locked-label" style="color:var(--green)">Discovered</span>':can?`<button class="button" onclick="discoverPlace('${r.id}',${i})">Explore</button>`:'<span class="locked-label">'+(!unlocked?'Realm locked · Rank '+(51-r.rank):'Requires Rank '+(51-p[2]))+'</span>'}</div>`}).join('')}`}
function discoverPlace(realmId,index){const r=realmById(realmId),p=r.places[index],key=realmId+':'+index;if(!rankAllowed(state.character.rank,r.rank)){toast('This realm is sealed until you reach Rank '+(51-r.rank)+' or better.');return}if(!rankAllowed(state.character.rank,p[2])){toast('Your current military rank is too low.');return}if(state.discovered.includes(key)||(realmId==='aether'&&index===0&&state.discovered.includes('aether'))){toast('This location is already in your journal.');return}state.discovered.push(key);state.stats.explored++;state.inventory.push({name:'Field Survey: '+p[0],type:'Collectible',rarity:'Common',icon:'▤',desc:'A record of your exploration of '+p[0]+'.'});state.activity.unshift('Discovered '+p[0]+' in '+r.name+'.');saveState();renderWorld();renderDashboard();renderInventory();renderQuests();toast('Location discovered: '+p[0]);}
function acceptQuest(id){if(!state.accepted.includes(id))state.accepted.push(id);saveState();renderQuests();renderDashboard();toast('Assignment accepted.')}
function completeQuest(id){const q=QUESTS.find(x=>x.id===id);if(!q||state.completed.includes(id))return;const target=realmById(q.realm);if(!rankAllowed(state.character.rank,target.rank)){toast('This assignment is sealed until you reach Rank '+(51-target.rank)+' or better.');showView('world');selectedRealm=q.realm;renderWorld();return}const placeIndex=target.places.findIndex(p=>p[0]===q.objective.replace('Discover ','').replace('.',''));if(placeIndex>=0&&!state.discovered.includes(q.realm+':'+placeIndex)){toast('Complete the objective by exploring the required location first.');showView('world');selectedRealm=q.realm;renderWorld();return}if(q.id==='q1'&&state.stats.battles<1){toast('Complete one training battle first.');showView('combat');return}state.completed.push(id);state.character.merit+=q.marks;state.character.successfulMissions++;state.character.missions++;state.activity.unshift('Completed assignment: '+q.title+'. Earned '+q.marks+' Merit Marks.');saveState();renderQuests();renderDashboard();toast('Mission completed! +'+q.marks+' Merit Marks')}
function renderQuests(){const list=document.getElementById('questList');let qs=QUESTS.filter(q=>questFilter==='all'||(questFilter==='available'&&!state.accepted.includes(q.id)&&!state.completed.includes(q.id))||(questFilter==='complete'&&state.completed.includes(q.id)));list.innerHTML=qs.map(q=>{const done=state.completed.includes(q.id),accepted=state.accepted.includes(q.id),realm=realmById(q.realm),locked=!rankAllowed(state.character.rank,q.rank)||!rankAllowed(state.character.rank,realm.rank);return `<div class="quest-card"><div class="quest-card-icon">${q.icon}</div><div class="quest-card-body"><h3>${q.title} ${done?'<span class="pill">Completed</span>':''}</h3><p>${q.desc}</p><div class="quest-card-foot"><span>${q.type}</span><span>${realm.name}</span><span>Requires Rank ${Math.max(51-q.rank,51-realm.rank)} or better</span><span>Reward: ${q.reward} XP · ${q.marks} Merit</span></div></div><div class="quest-card-action">${done?'<span class="locked-label" style="color:var(--green)">Complete</span>':locked?'<span class="locked-label">Rank restricted</span>':accepted?`<button class="button button-gold" onclick="completeQuest('${q.id}')">Turn in</button>`:`<button class="button" onclick="acceptQuest('${q.id}')">Accept</button>`}</div></div>`}).join('')||'<div class="panel muted">No assignments in this category.</div>'}
function renderCareer(){const c=state.character;document.getElementById('careerRank').textContent=`Rank ${c.rank} — ${RANK_NAMES[50-c.rank]}`;document.getElementById('careerBranch').textContent=`${c.branch} · ${c.race} · ${c.specialty}`;document.getElementById('meritCount').textContent=c.merit;document.getElementById('careerStats').innerHTML=[['Successful missions',c.successfulMissions,'service record'],['Total assignments',c.missions,'accepted and completed'],['Current rank',c.rank,'Rank 50 is entry rank'],['Branch',c.branch,'service assignment']].map(s=>`<div class="stat-card"><span>${s[0]}</span><strong>${s[1]}</strong><small>${s[2]}</small></div>`).join('');document.getElementById('rankLadder').innerHTML=RANK_NAMES.map((n,i)=>`<div class="rank-cell ${50-i===c.rank?'current':''}">${50-i}<small>${n}</small></div>`).join('')}
async function renderV3Career(){
 const root=document.getElementById('v3ProgressionPanel');if(!root)return;
 try{
  const data=await cloudRequest('/api/v3/progression');const p=data.progression,world=p.world,specialist=p.specialist;
  const ladder=Array.from({length:100},(_,index)=>{const rank=index+1;return '<span class="v3-rank-cell '+(rank===world.rank?'current':rank<world.rank?'earned':'')+'" title="World Rank '+rank+'">'+rank+'</span>'}).join('');
  let endgameHtml='';
  if(world.rank>=61){
   try{
    const endgame=await cloudRequest('/api/v3/endgame/contracts');
    endgameHtml='<div class="v3-endgame-contracts"><div class="eyebrow">ENDGAME OPERATIONS · WORLD RANK 61+</div><p class="muted">Repeatable daily and weekly field contracts award World XP and branch XP. Each claim requires verified mission attempts.</p>'+(endgame.endgame.contracts||[]).map(contract=>'<div class="v3-rank-reward"><div><strong>'+escapeHtml(contract.title)+' · +'+contract.xp.toLocaleString()+' XP</strong><small>'+escapeHtml(contract.description)+' · '+contract.progress+'/'+contract.required+' · '+escapeHtml(contract.periodKey)+'</small></div>'+(contract.claimed?'<span class="pill">Claimed</span>':contract.ready?'<button class="button button-gold" type="button" data-v3-endgame-contract="'+escapeHtml(contract.id)+'" data-attempt-ids="'+escapeHtml(JSON.stringify(contract.attemptIds))+'">Claim XP</button>':'<span class="pill">In progress</span>')+'</div>').join('')+'</div>';
   }catch(error){endgameHtml='<div class="v3-endgame-contracts"><div class="eyebrow">ENDGAME OPERATIONS</div><p class="muted">'+escapeHtml(error.message||'Endgame contracts are temporarily unavailable.')+'</p></div>';}
  }
  const branchProfile=p.branchProgress||{};
  const branchAchievementsHtml=(branchProfile.achievements||[]).map(item=>'<div class="v3-rank-reward"><div><strong>'+escapeHtml(item.title)+'</strong><small>'+escapeHtml(item.description)+' · '+item.progress+'/'+item.target+'</small></div><span class="pill">'+(item.earned?'Earned':'In progress')+'</span></div>').join('');
  const branchProfileHtml='<section class="v3-commander-profile"><div class="eyebrow">COMMANDER PROFILE · '+escapeHtml(branchProfile.name||'Military Branch')+'</div><h4>'+escapeHtml(branchProfile.title||'Branch Recruit')+'</h4><p class="muted">Branch Rank '+branchProfile.rank+' · '+branchProfile.xp.toLocaleString()+' XP'+(branchProfile.nextTitle?' · Next: '+escapeHtml(branchProfile.nextTitle)+' at Rank '+branchProfile.nextRank:' · Maximum branch rank reached')+'</p><div class="progress-track"><span style="width:'+branchProfile.progressPercent+'%"></span></div><div class="eyebrow">BRANCH ACHIEVEMENTS</div>'+branchAchievementsHtml+'</section>';
  const specialistText=specialist.status==='offered'?'A specialist commission is available for '+escapeHtml(specialist.branch)+'. It expires at the end of the offer window and will lock until account reset if declined or expired.':specialist.status==='accepted'?'Specialist commission accepted: '+escapeHtml(specialist.branch)+'.':specialist.status==='locked'?'The specialist offer is locked until account reset.':'No specialist commission is currently available.';
  const specialistLore=specialist.lore||null;
  const specialistLoreHtml=specialistLore?'<section class="v3-specialist-lore"><div class="eyebrow">'+escapeHtml(specialistLore.alignment.toUpperCase())+' SPECIALIST COMMISSION</div><h4>'+escapeHtml(specialist.branch)+' · '+escapeHtml(specialistLore.title)+'</h4><p><strong>Headquarters:</strong> '+escapeHtml(specialistLore.headquarters)+'</p><p><strong>Insignia:</strong> '+escapeHtml(specialistLore.symbol)+'</p><blockquote>'+escapeHtml(specialistLore.motto)+'</blockquote><p>'+escapeHtml(specialistLore.history)+'</p><p><strong>Doctrine:</strong> '+(specialistLore.doctrine||[]).map(escapeHtml).join(' · ')+'</p><p class="muted">'+escapeHtml(specialistLore.identity)+'</p></section>':'';
  const rankRewards=(p.rankRewards||[]).map(reward=>'<div class="v3-rank-reward"><div><strong>Rank '+reward.rank+' · '+escapeHtml(reward.title)+'</strong><small>+'+reward.wood+' wood · +'+reward.stone+' stone · +'+reward.essence+' essence</small></div>'+(reward.claimed?'<span class="pill">Claimed</span>':reward.claimable?'<button class="button button-gold" type="button" data-v3-rank-reward="'+reward.rank+'">Claim</button>':'<span class="pill">Locked</span>')+'</div>').join('');
  const specialistExamHtml=specialist.status==='offered'?'<div class="v3-specialist-exam"><div class="eyebrow">RANK 47 · '+escapeHtml(String(specialist.branch||'SPECIALIST').toUpperCase())+' QUALIFICATION</div><h4>'+escapeHtml(specialist.branch||'Specialist')+' Examination</h4><p>Five advanced command scenarios. Four correct answers are required to accept the commission.</p>'+specialist.questions.map((question,index)=>'<label class="v3-branch-exam-question"><strong>'+String(index+1)+'. '+escapeHtml(question.prompt)+'</strong><select data-specialist-exam-answer="'+escapeHtml(question.id)+'"><option value="">Choose an answer</option>'+question.options.map((option,optionIndex)=>'<option value="'+optionIndex+'">'+escapeHtml(option)+'</option>').join('')+'</select></label>').join('')+'<button class="button button-gold" type="button" data-v3-specialist-accept>Submit specialist examination</button></div>':'';
  const branchExam=p.branchExam||{};
  const examHistoryHtml=(p.branchExamAttempts||[]).length?'<div class="v3-exam-history"><div class="eyebrow">BRANCH EXAMINATION RECORD</div>'+(p.branchExamAttempts||[]).map(attempt=>'<div class="v3-rank-reward"><div><strong>Rank '+attempt.targetRank+' examination</strong><small>'+new Date(attempt.attemptedAt).toLocaleString()+' · '+attempt.score+'/'+attempt.total+'</small></div><span class="pill">'+(attempt.passed?'Passed':'Not passed')+'</span></div>').join('')+'</div>':'<div class="v3-exam-history"><div class="eyebrow">BRANCH EXAMINATION RECORD</div><p class="muted">No branch examination attempts recorded yet.</p></div>';
  const branchExamHtml=branchExam.eligible?'<div class="v3-branch-exam"><div class="eyebrow">BRANCH PROMOTION · RANK '+branchExam.nextRank+'</div><h4>Branch qualification examination</h4><p>Answer all five faction-specific questions. Four correct answers are required to certify your next branch rank.</p>'+branchExam.questions.map((question,index)=>'<label class="v3-branch-exam-question"><strong>'+String(index+1)+'. '+escapeHtml(question.prompt)+'</strong><select data-branch-exam-answer="'+escapeHtml(question.id)+'"><option value="">Choose an answer</option>'+question.options.map((option,optionIndex)=>'<option value="'+optionIndex+'">'+escapeHtml(option)+'</option>').join('')+'</select></label>').join('')+'<button class="button button-gold" type="button" data-v3-branch-exam-submit data-target-rank="'+branchExam.nextRank+'">Submit branch examination</button></div>': '<div class="v3-branch-exam"><strong>Next branch promotion · Rank '+(branchExam.nextRank||'—')+'</strong><p>'+(branchExam.available?'Earn '+(branchExam.requiredXp||0).toLocaleString()+' branch XP to unlock your examination. Current branch XP: '+(branchExam.branchXp||0).toLocaleString()+'.':'No approved promotion examination is configured for this branch yet.')+'</p></div>';
  root.innerHTML='<div class="v3-career-heading"><div><div class="eyebrow">WORLD RANK · '+escapeHtml(world.tier.toUpperCase())+' TIER</div><h3>Rank '+world.rank+' / 100</h3><p class="muted">'+world.xp.toLocaleString()+' total XP · '+world.xpToNextRank.toLocaleString()+' XP to next rank</p></div><div class="v3-branch-rank"><strong>'+escapeHtml(p.branchProgress.title||'Recruit')+'</strong><span>Branch Rank '+p.branchProgress.rank+'</span><small>'+p.branchProgress.xp.toLocaleString()+' branch XP</small></div></div><div class="progress-track"><span style="width:'+world.progressPercent+'%"></span></div><div class="v3-rank-ladder">'+ladder+'</div><div class="v3-rank-rewards"><div class="eyebrow">WORLD RANK MILESTONE REWARDS</div>'+rankRewards+'</div>'+branchProfileHtml+branchExamHtml+examHistoryHtml+'<div class="v3-specialist-offer"><div><strong>Rank 47 Specialist Commission</strong><p>'+specialistText+'</p></div></div>'+specialistLoreHtml+specialistExamHtml+endgameHtml;
 }catch(error){root.innerHTML='<div class="eyebrow">VERSION 3 WORLD COMMISSION</div><p class="muted">'+escapeHtml(error.message||'Your 100-rank record is unavailable until campaign identity is selected.')+'</p>';}
}

function renderMagic(){document.getElementById('manaValue').textContent=state.mana+' / 100';document.getElementById('manaBar').style.width=state.mana+'%';document.getElementById('spellGrid').innerHTML=SPELLS.map(s=>`<div class="spell-card"><div class="spell-symbol">${s.symbol}</div><h3>${s.name}</h3><p>${s.desc}</p><small>${s.element} · ${s.cost} mana ${s.power?'· '+s.power+' power':''}</small></div>`).join('')}






async function renderHousing(){
 const status=document.getElementById('housingStatus'),summary=document.getElementById('housingSummary'),owned=document.getElementById('housingOwned'),available=document.getElementById('housingAvailable'),settlementRoot=document.getElementById('housingSettlement'),modulesRoot=document.getElementById('housingModules'),decorationForm=document.getElementById('housingDecorationForm'),decorationsRoot=document.getElementById('housingDecorations'),servicesRoot=document.getElementById('housingServices');
 if(!status||!summary||!owned||!available)return;
 status.textContent='Loading homesteads, command post and settlement records…';
 try{
  const [data,settlement,toolsState]=await Promise.all([cloudRequest('/api/v3/housing/state'),cloudRequest('/api/v3/housing/settlement/state'),cloudRequest('/api/v3/gathering/state')]);
  summary.innerHTML=[['Current realm',escapeHtml(data.currentRealm),'homestead territory'],['World rank',data.worldRank,'plot eligibility'],['Owned plots',(data.ownedPlots||[]).length,'personal homesteads'],['Available plots',(data.availablePlots||[]).length,'in this realm']].map(item=>'<div class="stat-card"><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div>').join('');
  owned.innerHTML=(data.ownedPlots||[]).map(plot=>{
   const ready=(Number(plot.stored_yield)||0)+(Number(plot.projectedYield)||0)>=1,houseCost=plot.houseUpgradeCost,farmCost=plot.farmUpgradeCost,resources=data.resources||{};
   const canHouse=!!houseCost&&Number(data.worldRank)>=Number(houseCost.requiredRank)&&['wood','stone','essence'].every(key=>Number(resources[key]||0)>=Number(houseCost[key]||0));
   const canFarm=!!farmCost&&Number(data.worldRank)>=Number(farmCost.requiredRank)&&['wood','stone','essence'].every(key=>Number(resources[key]||0)>=Number(farmCost[key]||0));
   const costText=cost=>cost?'Wood '+cost.wood+' · Stone '+cost.stone+' · Essence '+cost.essence:'Maximum level';
   return '<div class="item-row housing-plot-row"><div class="item-icon">⌂</div><div style="flex:1"><strong>'+escapeHtml(plot.id.replaceAll('-',' '))+'</strong><small>House level '+Number(plot.house_level||1)+' · Farm level '+Number(plot.level||1)+' · Stored '+Number(plot.stored_yield||0)+' · Projected '+Number(plot.projectedYield||0)+' · Realm '+escapeHtml(plot.realm_id)+'</small><small>House upgrade: '+escapeHtml(costText(houseCost))+' · Farm upgrade: '+escapeHtml(costText(farmCost))+'</small></div><div class="housing-actions"><button class="button button-quiet" data-upgrade-house="'+escapeHtml(plot.id)+'" '+(canHouse?'':'disabled')+'>Upgrade house</button><button class="button button-quiet" data-upgrade-farm="'+escapeHtml(plot.id)+'" '+(canFarm?'':'disabled')+'>Upgrade farm</button><button class="button '+(ready?'button-gold':'button-quiet')+'" data-collect-farm="'+escapeHtml(plot.id)+'" '+(ready?'':'disabled')+'>Collect</button></div></div>';
  }).join('')||'<p class="muted">You do not own a homestead yet.</p>';
  available.innerHTML=(data.availablePlots||[]).map(plot=>'<div class="item-row"><div class="item-icon">⌂</div><div style="flex:1"><strong>'+escapeHtml(plot.name||plot.id.replaceAll('-',' '))+'</strong><small>'+escapeHtml(plot.realm)+' · Required rank '+Number(plot.requiredRank||1)+' · '+escapeHtml(plot.description||'Homestead plot')+'</small></div><button class="button '+(plot.ok?'button-gold':'button-quiet')+'" data-claim-plot="'+escapeHtml(plot.id)+'" '+(plot.ok?'':'disabled')+'>'+(plot.ok?'Claim plot':escapeHtml(plot.error||'Locked'))+'</button></div>').join('')||'<p class="muted">No additional plots are listed in this realm.</p>';
  const plotOptions=(settlement.ownedPlots||[]).map(plot=>{const id=plot.plot_id.split(':')[0];return '<option value="'+escapeHtml(id)+'">'+escapeHtml(id.replaceAll('-',' '))+' · '+escapeHtml(plot.realm_id)+'</option>'}).join('');
  const commandPost=settlement.commandPost,blueprint=settlement.commandPostBlueprint;
  if(settlementRoot)settlementRoot.innerHTML=commandPost?'<div class="gc-command-post-card gc-command-post-'+escapeHtml(blueprint?.theme||'default')+'"><div class="gc-command-post-emblem">'+(blueprint?.emblem||'⚑')+'</div><div class="gc-command-post-copy"><div class="eyebrow">'+escapeHtml(commandPost.campaign)+' BRANCH HEADQUARTERS</div><strong>'+escapeHtml(blueprint?.name||commandPost.blueprint_id)+'</strong><small>'+escapeHtml(commandPost.branch)+' · Level '+commandPost.level+'</small><p class="muted">'+escapeHtml(blueprint?.doctrine||'Branch command headquarters')+'</p></div>'+(Number(commandPost.level)<5?'<button class="button button-gold" data-upgrade-command-post>Upgrade · '+(50*Number(commandPost.level))+' wood / '+(40*Number(commandPost.level))+' stone / '+(20*Number(commandPost.level))+' essence</button>':'<span class="pill">Maximum level</span>')+'</div>':'<p class="muted">'+(blueprint?escapeHtml(blueprint.name)+' — '+escapeHtml(blueprint.doctrine):'Choose a campaign and branch to receive a command-post charter.')+'</p>'+(plotOptions&&!commandPost?'<form id="housing-command-post-form" class="gc-inline-form"><label class="gc-field">Build on your plot<select name="plotId">'+plotOptions+'</select></label><button class="button button-gold" type="submit">Establish branch command post · 100 wood / 100 stone / 40 essence</button></form>':'') ;
  if(modulesRoot)modulesRoot.innerHTML=(settlement.ownedPlots||[]).map(plot=>{
   const plotId=plot.plot_id.split(':')[0],existing=new Map((settlement.modules||[]).filter(item=>item.plot_id===plot.plot_id).map(item=>[item.module_id,Number(item.level)||1]));
   return '<h4>'+escapeHtml(plotId.replaceAll('-',' '))+'</h4>'+(settlement.moduleCatalogue||[]).map(module=>{const level=existing.get(module.id)||0,atMax=level>=3;return '<div class="item-row"><div class="item-icon">▦</div><div style="flex:1"><strong>'+escapeHtml(module.name)+' · '+(level?'Level '+level:'Not built')+'</strong><small>'+escapeHtml(module.description)+' · Base cost '+module.wood+' wood / '+module.stone+' stone / '+module.essence+' essence</small></div><button class="button '+(atMax?'button-quiet':'button-gold')+'" data-build-module="'+escapeHtml(module.id)+'" data-plot-id="'+escapeHtml(plotId)+'" '+(atMax?'disabled':'')+'>'+(level?'Upgrade':'Build')+'</button></div>'}).join('');
  }).join('')||'<p class="muted">Claim a homestead plot before constructing settlement modules.</p>';
  const decorationOptions=(settlement.decorationCatalogue||[]).map(item=>'<option value="'+escapeHtml(item.id)+'">'+escapeHtml(item.name)+' · '+item.wood+' wood / '+item.stone+' stone / '+item.essence+' essence</option>').join('');
  if(decorationForm)decorationForm.innerHTML=plotOptions?'<form id="housing-decoration-form" class="gc-inline-form"><label class="gc-field">Homestead<select name="plotId">'+plotOptions+'</select></label><label class="gc-field">Decoration<select name="decorationId">'+decorationOptions+'</select></label><label class="gc-field">X position<input name="x" type="number" min="0" max="100" value="50" required></label><label class="gc-field">Y position<input name="y" type="number" min="0" max="100" value="50" required></label><label class="gc-field">Rotation<input name="rotation" type="number" min="0" max="359" value="0" required></label><button class="button button-gold" type="submit">Place decoration</button></form>':'<p class="muted">Claim a homestead before placing decorations.</p>';
  if(decorationsRoot)decorationsRoot.innerHTML=(settlement.decorations||[]).map(item=>'<div class="item-row"><div class="item-icon">✧</div><div style="flex:1"><strong>'+escapeHtml(item.decoration_id.replaceAll('-',' '))+'</strong><small>Plot '+escapeHtml(item.plot_id.split(':')[0])+' · Position '+item.x+', '+item.y+' · Rotation '+item.rotation+'°</small></div><button class="button button-quiet" data-remove-decoration="'+escapeHtml(item.id)+'">Remove</button></div>').join('')||'<p class="muted">No decorations placed yet. Each homestead supports up to 20 placements.</p>';
  const decorationPreview=document.getElementById('housingDecorationPreview'),decorationGlyph={'branch-banner':'⚑','realm-lantern':'✦','stone-fountain':'⛲','training-dummy':'⚔','herb-planter':'♧','trophy-pedestal':'♜'};
  if(decorationPreview)decorationPreview.innerHTML=(settlement.ownedPlots||[]).map(plot=>{
   const markers=(settlement.decorations||[]).filter(item=>item.plot_id===plot.plot_id).map(item=>'<span class="gc-settlement-decoration-marker" style="left:'+item.x+'%;top:'+item.y+'%;transform:translate(-50%,-50%) rotate('+item.rotation+'deg)" title="'+escapeHtml(item.decoration_id)+'" aria-label="'+escapeHtml(item.decoration_id)+'">'+(decorationGlyph[item.decoration_id]||'✧')+'</span>').join('');
   return '<div class="gc-settlement-preview-plot"><strong>'+escapeHtml(plot.plot_id.split(':')[0].replaceAll('-',' '))+'</strong><div class="gc-settlement-preview-canvas">'+(markers||'<span class="gc-settlement-preview-empty">No decorations placed on this plot yet.</span>')+'</div></div>';
  }).join('')||'<span class="gc-settlement-preview-empty">Claim a homestead to see its decoration layout.</span>';
  if(servicesRoot)servicesRoot.innerHTML=(settlement.services||[]).map(service=>{
   const modulePlot=(settlement.modules||[]).find(item=>item.module_id===service.module)?.plot_id?.split(':')[0],isUnlocked=!!service.unlocked;
   const professions=['Blacksmith','Enchanter','Alchemist','Artificer','Leatherworker','Herbalist','Shipwright','Architect'];
   const professionSelect=service.id==='training-hall'?'<select data-service-profession="'+service.id+'">'+professions.map(name=>'<option>'+name+'</option>').join('')+'</select>':'';
   const toolSelect=service.id==='infirmary'?'<select data-service-tool="'+service.id+'">'+(toolsState.tools||[]).map(tool=>'<option value="'+escapeHtml(tool.id)+'">'+escapeHtml(tool.tool_type)+' · '+escapeHtml(tool.id)+'</option>').join('')+'</select>':'';
   return '<div class="item-row"><div class="item-icon">✦</div><div style="flex:1"><strong>'+escapeHtml(service.name)+'</strong><small>'+escapeHtml(service.description)+' · Required module: '+escapeHtml(service.module)+'</small><small>Unlock: '+service.wood+' wood / '+service.stone+' stone / '+service.essence+' essence · Rank '+service.rank+'</small></div>'+(isUnlocked?professionSelect+toolSelect+'<button class="button button-gold" data-claim-service="'+escapeHtml(service.id)+'">Use daily service</button>':modulePlot?'<button class="button button-gold" data-unlock-service="'+escapeHtml(service.id)+'" data-plot-id="'+escapeHtml(modulePlot)+'">Unlock service</button>':'<button class="button button-quiet" disabled>Build '+escapeHtml(service.module)+' first</button>')+'</div>';
  }).join('');
  status.textContent='Your homestead, branch command post, construction modules, decoration placements and settlement services are saved to your account. Daily services have one claim per UTC day.';
  owned.querySelectorAll('[data-upgrade-house],[data-upgrade-farm]').forEach(button=>button.addEventListener('click',async()=>{const operation=button.hasAttribute('data-upgrade-house')?'upgrade':'farm/upgrade',plotId=button.getAttribute(operation==='upgrade'?'data-upgrade-house':'data-upgrade-farm');button.disabled=true;button.textContent='Upgrading…';try{const requestId='home_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await cloudRequest('/api/v3/housing/'+operation,{method:'POST',body:JSON.stringify({plotId,requestId})});toast((operation==='upgrade'?'House':'Farm')+' upgraded to level '+result.level+'.');await renderHousing()}catch(error){status.textContent=error.message||'Housing upgrade failed.';button.disabled=false;button.textContent=operation==='upgrade'?'Upgrade house':'Upgrade farm'}}));
  owned.querySelectorAll('[data-collect-farm]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;button.textContent='Collecting…';try{const result=await cloudRequest('/api/v3/housing/farm/collect',{method:'POST',body:JSON.stringify({plotId:button.dataset.collectFarm})});toast('Collected '+result.totalCollected+' farm produce.');await renderHousing()}catch(error){status.textContent=error.message||'Farm collection failed.';button.disabled=false;button.textContent='Try again'}}));
  available.querySelectorAll('[data-claim-plot]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;button.textContent='Claiming…';try{await cloudRequest('/api/v3/housing/claim',{method:'POST',body:JSON.stringify({plotId:button.dataset.claimPlot})});toast('Homestead claimed.');await renderHousing()}catch(error){status.textContent=error.message||'Plot claim failed.';button.disabled=false;button.textContent='Try again'}}));
  const makeId=prefix=>prefix+'_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));
  settlementRoot?.querySelector('#housing-command-post-form')?.addEventListener('submit',async event=>{event.preventDefault();const submit=event.currentTarget.querySelector('button');submit.disabled=true;try{const result=await cloudRequest('/api/v3/housing/command-post/build',{method:'POST',body:JSON.stringify({plotId:event.currentTarget.elements.plotId.value,requestId:makeId('commandpost')})});toast('Established '+result.name+'.');await renderHousing()}catch(error){status.textContent=error.message;submit.disabled=false}});
  settlementRoot?.querySelector('[data-upgrade-command-post]')?.addEventListener('click',async buttonEvent=>{const button=buttonEvent.currentTarget;button.disabled=true;try{const result=await cloudRequest('/api/v3/housing/command-post/upgrade',{method:'POST',body:JSON.stringify({requestId:makeId('commandpostupgrade')})});toast('Command post upgraded to level '+result.level+'.');await renderHousing()}catch(error){status.textContent=error.message;button.disabled=false}});
  modulesRoot?.querySelectorAll('[data-build-module]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const result=await cloudRequest('/api/v3/housing/module/build',{method:'POST',body:JSON.stringify({plotId:button.dataset.plotId,moduleId:button.dataset.buildModule,requestId:makeId('module')})});toast('Settlement module '+result.moduleId+' reached level '+result.level+'.');await renderHousing()}catch(error){status.textContent=error.message;button.disabled=false}}));
  decorationForm?.querySelector('#housing-decoration-form')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget,submit=form.querySelector('button');submit.disabled=true;try{await cloudRequest('/api/v3/housing/decorations/place',{method:'POST',body:JSON.stringify({plotId:form.elements.plotId.value,decorationId:form.elements.decorationId.value,x:Number(form.elements.x.value),y:Number(form.elements.y.value),rotation:Number(form.elements.rotation.value),requestId:makeId('decor')})});toast('Decoration placed in your homestead.');await renderHousing()}catch(error){status.textContent=error.message;submit.disabled=false}});
  decorationsRoot?.querySelectorAll('[data-remove-decoration]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/housing/decorations/remove',{method:'POST',body:JSON.stringify({decorationId:button.dataset.removeDecoration})});toast('Decoration removed.');await renderHousing()}catch(error){status.textContent=error.message;button.disabled=false}}));
  servicesRoot?.querySelectorAll('[data-unlock-service]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/housing/settlement/service/unlock',{method:'POST',body:JSON.stringify({serviceId:button.dataset.unlockService,plotId:button.dataset.plotId})});toast('Settlement service unlocked.');await renderHousing()}catch(error){status.textContent=error.message;button.disabled=false}}));
  servicesRoot?.querySelectorAll('[data-claim-service]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const serviceId=button.dataset.claimService,body={serviceId},profession=servicesRoot.querySelector('[data-service-profession="'+serviceId+'"]'),tool=servicesRoot.querySelector('[data-service-tool="'+serviceId+'"]');if(profession)body.profession=profession.value;if(tool)body.toolId=tool.value;const result=await cloudRequest('/api/v3/housing/settlement/service/claim',{method:'POST',body:JSON.stringify(body)});toast(result.xpAwarded?'Training service awarded '+result.xpAwarded+' profession XP.':result.repaired?'Gathering tool repaired.':'Daily settlement supplies collected.');await renderHousing()}catch(error){status.textContent=error.message;button.disabled=false}}));
 }catch(error){status.textContent=error.message||'Could not load housing records.';summary.innerHTML='';owned.innerHTML='';available.innerHTML='';}
}
async function renderTransport(){
 const status=document.getElementById('transportStatus'),summary=document.getElementById('transportSummary'),vehicles=document.getElementById('transportVehicles'),travel=document.getElementById('transportTravel');
 if(!status||!summary||!vehicles||!travel)return;
 status.textContent='Loading branch transport blueprints…';
 try{
  const data=await cloudRequest('/api/v3/transport/state');
  const ownedCount=(data.owned||[]).length;
  summary.innerHTML=[['Military branch',escapeHtml(data.branch||'unselected'),'vehicle restrictions'],['Current realm',escapeHtml(data.currentRealm||'aether'),'departure location'],['World rank',data.worldRank,'acquisition eligibility'],['Owned vehicles',ownedCount,'in your hangar']].map(item=>'<div class="stat-card"><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div>').join('');
  vehicles.innerHTML=(data.vehicles||[]).map(vehicle=>{
   const cost=vehicle.cost||{},costText='Wood '+Number(cost.wood||0)+' · Stone '+Number(cost.stone||0)+' · Essence '+Number(cost.essence||0);
   const canClaim=!vehicle.owned&&Number(data.worldRank)>=Number(vehicle.requiredRank);
   return '<div class="item-row"><div class="item-icon">➤</div><div style="flex:1"><strong>'+escapeHtml(vehicle.name||vehicle.id.replaceAll('-',' '))+'</strong><small>'+escapeHtml(vehicle.type)+' · Required rank '+Number(vehicle.requiredRank)+' · '+costText+'</small></div><button class="button '+(canClaim?'button-gold':'button-quiet')+'" data-claim-vehicle="'+escapeHtml(vehicle.id)+'" '+(canClaim?'':'disabled')+'>'+(vehicle.owned?'Owned':canClaim?'Acquire':'Rank locked')+'</button></div>';
  }).join('')||'<p class="muted">No vehicle blueprints are currently available to this branch.</p>';
  const mountCollection=data.mounts?.collection||[],eligibleMounts=data.mounts?.eligible||[];
  vehicles.innerHTML+='<section class="transport-owned-management"><h3>Mount collection · cosmetic companions</h3><p class="muted">Mounts change appearance only. They provide no travel-speed, combat or progression bonuses.</p>'+(mountCollection.map(mount=>'<div class="item-row"><div class="item-icon">✧</div><div><strong>'+escapeHtml(mount.boss_name)+' mount</strong><small>'+escapeHtml(mount.realm_id)+' · Earned from '+escapeHtml(mount.event_id)+'</small></div><span class="pill">Collected</span></div>').join('')||'<p class="muted">No seasonal mounts collected yet.</p>')+eligibleMounts.map(mount=>'<div class="item-row"><div class="item-icon">✧</div><div><strong>'+escapeHtml(mount.boss_name)+' mount</strong><small>'+escapeHtml(mount.realm_id)+' · Guardian contribution '+Number(mount.damage)+'</small></div><button class="button button-gold" data-claim-mount="'+escapeHtml(mount.event_id)+'">Claim mount</button></div>').join('')+'</section>';
  vehicles.querySelectorAll('[data-claim-mount]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/transport/mounts/claim',{method:'POST',body:JSON.stringify({eventId:button.dataset.claimMount})});toast('Seasonal guardian mount added to your collection.');await renderTransport();}catch(error){status.textContent=error.message||'Mount reward claim failed.';button.disabled=false;}}));
  const ownedManagement=(data.owned||[]).map(vehicle=>{
   let state={};try{state=JSON.parse(vehicle.vehicle_state_json||'{}')}catch{}
   const durability=Math.max(0,Math.min(100,Number(state.durability??100)));
   const crew=(data.crew||[]).filter(item=>item.vehicle_id===vehicle.id);
   return '<div class="item-row transport-owned-row"><div class="item-icon">⚙</div><div style="flex:1"><strong>'+escapeHtml(vehicle.blueprint_id.replaceAll('-',' '))+'</strong><small>Durability '+durability+'/100 · Crew '+crew.length+'/2</small><small>'+crew.map(item=>'Slot '+item.character_slot+' · '+escapeHtml(item.role)).join(' · ')+'</small></div>'+(durability<100&&state.status!=='traveling'?'<button class="button button-quiet" data-repair-vehicle="'+escapeHtml(vehicle.id)+'">Repair · 10 wood / 5 stone / 2 essence</button>':'')+'<select data-crew-slot="'+escapeHtml(vehicle.id)+'"><option value="2">Companion slot 2</option><option value="3">Companion slot 3</option></select><select data-crew-role="'+escapeHtml(vehicle.id)+'"><option value="navigator">Navigator</option><option value="engineer">Engineer</option><option value="scout">Scout</option></select><button class="button button-quiet" data-assign-crew="'+escapeHtml(vehicle.id)+'">Assign crew</button>'+crew.map(item=>'<button class="button button-quiet" data-remove-crew="'+escapeHtml(vehicle.id)+'" data-remove-crew-slot="'+item.character_slot+'">Remove slot '+item.character_slot+'</button>').join('')+'</div>';
  }).join('');
  if(ownedManagement)vehicles.innerHTML+='<div class="transport-owned-management"><h3>Your hangar · maintenance and crew</h3>'+ownedManagement+'</div>';
  if(data.activeTravel){
   const trip=data.activeTravel;
   travel.innerHTML='<div class="item-row"><div class="item-icon">➤</div><div style="flex:1"><strong>Journey in progress: '+escapeHtml(trip.from_realm)+' → '+escapeHtml(trip.to_realm)+'</strong><small>Arrival ETA: '+new Date(Number(trip.arrives_at)).toLocaleTimeString()+' · Vehicle durability is committed at departure.</small></div><button class="button button-quiet" id="refreshTravelStatus">Refresh status</button></div>';
   travel.querySelector('#refreshTravelStatus')?.addEventListener('click',renderTransport);
  }else{
   travel.innerHTML=(data.routes||[]).map(route=>'<div class="item-row"><div class="item-icon">➤</div><div style="flex:1"><strong>'+escapeHtml(route.from)+' → '+escapeHtml(route.to)+'</strong><small>'+escapeHtml(route.vehicleTypes.join(' / '))+' · Estimated journey '+Math.round(Number(route.durationMs)/1000)+' seconds</small></div><button class="button '+(route.available?'button-gold':'button-quiet')+'" data-start-travel="'+escapeHtml(route.id)+'" data-travel-vehicle="'+escapeHtml(route.vehicleId||'')+'" '+(route.available?'':'disabled')+'>'+(route.available?'Depart':'Compatible vehicle required')+'</button></div>').join('')||'<p class="muted">No connected routes depart from this realm.</p>';
   travel.querySelectorAll('[data-start-travel]').forEach(button=>button.addEventListener('click',async()=>{
    button.disabled=true;button.textContent='Preparing…';
    try{const requestId='travel_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await cloudRequest('/api/v3/transport/travel',{method:'POST',body:JSON.stringify({routeId:button.dataset.startTravel,vehicleId:button.dataset.travelVehicle,requestId})});toast('Journey started. '+(result.event?.title||'Route event recorded')+'.');status.textContent='Traveling to '+result.toRealm+'. '+(result.event?.description||'');await renderTransport();}
    catch(error){status.textContent=error.message||'Could not start the journey.';button.disabled=false;button.textContent='Try again';}
   }));
  }
  const history=(data.travelHistory||[]).slice(0,5);
  if(history.length)travel.innerHTML+='<div class="transport-history"><strong>Recent journeys</strong>'+history.map(item=>'<p>'+escapeHtml(item.from_realm)+' → '+escapeHtml(item.to_realm)+' · '+escapeHtml(item.status)+'</p>').join('')+'</div>';
  status.textContent=data.activeTravel?'Your vehicle is traveling. Refresh the status after the arrival time to complete the journey.':'Vehicle ownership and realm travel are available. Choose a route compatible with one of your stored vehicles.';
  vehicles.querySelectorAll('[data-repair-vehicle]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Repairing…';
   try{const requestId='repair_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));await cloudRequest('/api/v3/transport/repair',{method:'POST',body:JSON.stringify({vehicleId:button.dataset.repairVehicle,requestId})});toast('Vehicle repaired to full durability.');await renderTransport();}
   catch(error){status.textContent=error.message||'Vehicle repair failed.';button.disabled=false;button.textContent='Try repair again';}
  }));
  vehicles.querySelectorAll('[data-assign-crew]').forEach(button=>button.addEventListener('click',async()=>{
   const vehicleId=button.dataset.assignCrew,slot=vehicles.querySelector('[data-crew-slot="'+vehicleId+'"]')?.value,role=vehicles.querySelector('[data-crew-role="'+vehicleId+'"]')?.value;
   button.disabled=true;
   try{await cloudRequest('/api/v3/transport/crew/assign',{method:'POST',body:JSON.stringify({vehicleId,characterSlot:Number(slot),role})});toast('Companion crew assignment saved.');await renderTransport();}
   catch(error){status.textContent=error.message||'Crew assignment failed.';button.disabled=false;}
  }));
  vehicles.querySelectorAll('[data-remove-crew]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;
   try{await cloudRequest('/api/v3/transport/crew/remove',{method:'POST',body:JSON.stringify({vehicleId:button.dataset.removeCrew,characterSlot:Number(button.dataset.removeCrewSlot)})});toast('Crew member released from vehicle.');await renderTransport();}
   catch(error){status.textContent=error.message||'Could not remove crew.';button.disabled=false;}
  }));
  vehicles.querySelectorAll('[data-claim-vehicle]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Acquiring…';
   try{await cloudRequest('/api/v3/transport/claim',{method:'POST',body:JSON.stringify({blueprintId:button.dataset.claimVehicle})});toast('Vehicle added to your hangar.');await renderTransport();}
   catch(error){status.textContent=error.message||'Vehicle acquisition failed.';button.disabled=false;button.textContent='Try again';}
  }));
 }catch(error){status.textContent=error.message||'Could not load transport options.';summary.innerHTML='';vehicles.innerHTML='';}
}
async function renderBattleReports(){
 const status=document.getElementById('battleReportsStatus'),list=document.getElementById('battleReportsList');
 if(!status||!list)return;
 status.textContent='Loading your battle reports…';
 try{
  const data=await cloudRequest('/api/v3/battle-reports?limit=20');
  const reports=data.reports||[];
  status.textContent=reports.length+' recorded after-action report'+(reports.length===1?'':'s')+'. Detailed action-by-action combat telemetry is still being integrated.';
  list.innerHTML=reports.map(entry=>{
   const report=entry.report||{},performance=report.performance||{},rewards=Object.entries(report.rewards||{}).map(([key,value])=>escapeHtml(key.replaceAll('-',' '))+': '+Number(value)).join(' · ');
   const objectives=(report.objectives||[]).map(item=>'<li>'+escapeHtml(item)+'</li>').join('');
   const companions=(report.companionsEncountered||[]).map(escapeHtml).join(' · ');
   const discoveries=(report.discoveries||[]).map(escapeHtml).join(' · ');
   const injuries=(report.injuries||[]).map(escapeHtml).join(' · ');
   const notes=(report.notes||[]).map(escapeHtml).join(' · ');
   return '<article class="panel battle-report-card"><div class="panel-heading"><div><div class="eyebrow">'+escapeHtml(report.campaign||'CAMPAIGN')+' · '+escapeHtml(report.realm||'REALM')+'</div><h3>'+escapeHtml(report.missionName||report.missionId||'Field operation')+'</h3></div><span class="pill">'+escapeHtml(report.outcome||'Recorded')+'</span></div><p class="muted">'+new Date(Number(entry.createdAt)||Date.now()).toLocaleString()+' · '+Math.max(0,Number(report.durationSeconds)||0)+' seconds</p><div class="stat-grid"><div class="stat-card"><span>Performance</span><strong>'+escapeHtml(performance.rating||'unrated')+'</strong><small>'+(Number(performance.turns)||0)+' turns</small></div><div class="stat-card"><span>Damage dealt</span><strong>'+(Number(performance.damageDealt)||0)+'</strong><small>recorded</small></div><div class="stat-card"><span>Damage taken</span><strong>'+(Number(performance.damageTaken)||0)+'</strong><small>recorded</small></div><div class="stat-card"><span>Healing</span><strong>'+(Number(performance.healing)||0)+'</strong><small>recorded</small></div></div>'+(objectives?'<h4>Objectives</h4><ul>'+objectives+'</ul>':'')+(rewards?'<p><strong>Rewards:</strong> '+rewards+'</p>':'')+(companions?'<p><strong>Companions:</strong> '+companions+'</p>':'')+(discoveries?'<p><strong>Discoveries:</strong> '+discoveries+'</p>':'')+(injuries?'<p><strong>Injuries:</strong> '+injuries+'</p>':'')+(notes?'<p class="muted"><strong>Field notes:</strong> '+notes+'</p>':'')+'</article>';
  }).join('')||'<div class="panel"><p class="muted">No battle reports have been recorded yet. Complete an authenticated field mission to create your first report.</p></div>';
 }catch(error){status.textContent=error.message||'Could not load battle reports.';list.innerHTML='';}
}


async function renderCompetition(){
 const status=document.getElementById('competitionStatus'),summary=document.getElementById('competitionSummary'),territoriesEl=document.getElementById('competitionTerritories'),history=document.getElementById('competitionHistory'),territorySelect=document.getElementById('competitionTerritory'),queueButton=document.getElementById('competitionQueue'),cancelButton=document.getElementById('competitionCancel'),matchTitle=document.getElementById('competitionMatchTitle'),matchPanel=document.getElementById('competitionMatchPanel');
 if(!status||!summary||!territoriesEl||!history)return;
 status.textContent='Loading competitive record…';
 try{
  const [data,territoryData,tournamentData,guildLeague]=await Promise.all([cloudRequest('/api/v3/competition/state'),cloudRequest('/api/v3/competition/territories'),cloudRequest('/api/v3/competition/tournaments'),cloudRequest('/api/v3/competition/guild-league')]);
  const record=data.profile?.record||{};
  summary.innerHTML=[['Arena rating',data.profile?.rating||1000,'fair matchmaking band'],['Victories',record.wins||0,'completed duels'],['Defeats',record.losses||0,'completed duels'],['Prestige',record.prestige||0,'cosmetic progression only']].map(x=>'<div class="stat-card"><span>'+x[0]+'</span><strong>'+Number(x[1])+'</strong><small>'+x[2]+'</small></div>').join('');
  const territories=territoryData.territories||[];
  territorySelect.innerHTML=territories.filter(x=>Number(x.marked)===1).map(x=>'<option value="'+escapeHtml(x.zone_id)+'">'+escapeHtml(x.title)+' · '+escapeHtml(x.realm_id)+'</option>').join('');
  territoriesEl.innerHTML=territories.map(x=>'<div class="item-row"><div class="item-icon">⚑</div><div><strong>'+escapeHtml(x.title)+'</strong><small>'+escapeHtml(x.realm_id)+' · Light '+Number(x.light_score)+' / Dark '+Number(x.dark_score)+'</small></div><span class="pill">'+(Number(x.marked)?'Marked':'Protected')+'</span></div>').join('');
  const queue=data.queue;
  cancelButton.disabled=!queue;
  queueButton.disabled=!!queue;
  status.textContent=queue?'Queued for '+queue.mode.replaceAll('-',' ')+'. Refresh to check for a match.':'You are not in a matchmaking queue. PvP remains opt-in.';
  const active=(data.matches||[]).find(x=>x.status==='active');
  if(active){
   const match=await cloudRequest('/api/v3/competition/match/state?matchId='+encodeURIComponent(active.id));
   matchTitle.textContent=active.mode==='arena'?'Grand Concordance Arena':'Faction territory duel';
   const own=match.players.find(p=>p.team===match.myTeam),opponent=match.players.find(p=>p.team!==match.myTeam);
   const ownHp=match.myTeam===1?match.round.player_one_hp:match.round.player_two_hp,oppHp=match.myTeam===1?match.round.player_two_hp:match.round.player_one_hp;
   const myActionPending=!!match.waiting;
   matchPanel.innerHTML='<p class="muted">Round '+Number(match.round.round_number)+' · '+escapeHtml(own?.username||'You')+' vs '+escapeHtml(opponent?.username||'Opponent')+'</p><div class="gc-v2-stats"><div><strong>'+Number(ownHp)+'/100</strong><span>Your vitality</span></div><div><strong>'+Number(oppHp)+'/100</strong><span>Opponent vitality</span></div></div><p class="muted">Choose one action each round. Attack deals damage; guard reduces incoming damage; evade reduces it further. Both actions resolve together.</p><div class="gc-v2-actions">'+['attack','guard','evade'].map(a=>'<button class="button '+(a==='attack'?'button-gold':'')+'" data-pvp-action="'+a+'" data-pvp-match="'+escapeHtml(active.id)+'">'+a[0].toUpperCase()+a.slice(1)+'</button>').join('')+'</div><button class="button button-quiet" id="competitionReconnect">Reconnect / refresh match</button><p class="muted">Only prestige and cosmetic titles are awarded. No Gold, resources or paid currency are granted.</p>';
   matchPanel.querySelectorAll('[data-pvp-action]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const requestId='pvp_'+crypto.randomUUID().replaceAll('-','');const result=await cloudRequest('/api/v3/competition/match/action',{method:'POST',body:JSON.stringify({matchId:button.dataset.pvpMatch,action:button.dataset.pvpAction,requestId})});status.textContent=result.waiting?'Action submitted. Waiting for the opponent.':result.completed?'Match completed. Your record has been updated.':'Round resolved.';await renderCompetition();}catch(error){status.textContent=error.message||'Action failed.';button.disabled=false;}}));
   document.getElementById('competitionReconnect')?.addEventListener('click',async()=>{try{await cloudRequest('/api/v3/competition/match/reconnect',{method:'POST',body:JSON.stringify({matchId:active.id})});await renderCompetition();}catch(error){status.textContent=error.message||'Reconnect failed.';}});
  }else{
   matchTitle.textContent='No active match';
   matchPanel.innerHTML='<p class="muted">No active match. Enter the optional queue or refresh to check whether an opponent has arrived.</p>';
  }
  history.innerHTML=(data.matches||[]).map(m=>'<div class="activity-item"><i>⚔</i><span>'+escapeHtml(m.mode)+' · '+escapeHtml(m.status)+' · '+new Date(Number(m.created_at)||Date.now()).toLocaleString()+'</span></div>').join('')||'<p class="muted">No completed or active matches yet.</p>';
  const currentCup=(tournamentData.tournaments||[]).find(x=>x.id===tournamentData.currentTournamentId),cupEntries=tournamentData.entries||[],cupBracket=tournamentData.bracket||[],registered=cupEntries.some(x=>x.user_id===data.profile?.userId);
  const tournamentStatus=document.getElementById('competitionTournamentStatus'),tournamentPanel=document.getElementById('competitionTournaments'),tournamentJoin=document.getElementById('competitionTournamentJoin');
  if(tournamentStatus&&tournamentPanel&&tournamentJoin){
   tournamentStatus.textContent=currentCup?currentCup.title+' · '+Number(currentCup.entry_count)+'/8 entries · '+(registered?'You are registered':currentCup.status):'No tournament is currently open.';
   tournamentJoin.disabled=!currentCup||currentCup.status!=='open'||Number(currentCup.entry_count)>=8||registered;
   tournamentPanel.innerHTML='<h4>Current entrants</h4>'+(cupEntries.map(x=>'<div class="activity-item"><i>✦</i><span>Seed '+Number(x.seed)+' · '+escapeHtml(x.username)+' · '+escapeHtml(x.status)+'</span></div>').join('')||'<p class="muted">No players have registered yet.</p>')+'<h4>Knockout bracket</h4>'+(cupBracket.map(x=>'<div class="activity-item"><i>⚔</i><span>Round '+Number(x.round_number)+' · '+escapeHtml(x.player_one)+' vs '+escapeHtml(x.player_two)+' · '+escapeHtml(x.status)+(x.winner_user_id?' · winner decided':'')+'</span></div>').join('')||'<p class="muted">The bracket appears when all eight places are filled.</p>');
   tournamentJoin.onclick=async()=>{if(!document.getElementById('competitionTournamentOptIn').checked){tournamentStatus.textContent='Tick the tournament opt-in box before registering.';return;}tournamentJoin.disabled=true;try{const result=await cloudRequest('/api/v3/competition/tournaments/join',{method:'POST',body:JSON.stringify({optIn:true})});tournamentStatus.textContent=result.status==='active'?'Eight entrants reached. The knockout bracket has started.':'Registered: '+result.entryCount+'/8 places filled.';await renderCompetition();}catch(error){tournamentStatus.textContent=error.message||'Tournament registration failed.';tournamentJoin.disabled=false;}};
  }
  const guildLeaguePanel=document.getElementById('competitionGuildLeague');
  if(guildLeaguePanel){const season=guildLeague.season||{},rows=guildLeague.standings||[];guildLeaguePanel.innerHTML='<div class="eyebrow">WEEKLY GUILD TERRITORY LEAGUE</div><h3>'+escapeHtml(guildLeague.format||'Guild League')+'</h3><p class="muted">One point per verified territory-war victory earned while a player belongs to a guild. Season ends '+(season.endsAt?new Date(Number(season.endsAt)).toLocaleString():'at the weekly reset')+'.</p>'+(rows.map(row=>'<div class="item-row"><div class="item-icon">#'+Number(row.position)+'</div><div style="flex:1"><strong>'+escapeHtml(row.name)+'</strong><small>'+Number(row.points)+' league points · '+Number(row.victories)+' victories · '+Number(row.participants)+' contributors</small></div>'+(guildLeague.myGuild?.guildId===row.guildId?'<span class="pill">Your guild</span>':'')+'</div>').join('')||'<p class="muted">No guild territory victories have been recorded this week. Win optional territory duels while in a guild to enter the standings.</p>');}
  queueButton.onclick=async()=>{if(!document.getElementById('competitionOptIn').checked){status.textContent='Tick the opt-in box before entering PvP.';return;}queueButton.disabled=true;try{const result=await cloudRequest('/api/v3/competition/queue',{method:'POST',body:JSON.stringify({mode:document.getElementById('competitionMode').value,zoneId:territorySelect.value||'arena-crown',optIn:true})});status.textContent=result.status==='matched'?'Opponent found. Your match is ready.':'You are queued. Refresh to check for a match.';await renderCompetition();}catch(error){status.textContent=error.message||'Could not enter matchmaking.';queueButton.disabled=false;}};
  cancelButton.onclick=async()=>{cancelButton.disabled=true;try{await cloudRequest('/api/v3/competition/cancel',{method:'POST',body:'{}'});await renderCompetition();}catch(error){status.textContent=error.message||'Could not leave queue.';cancelButton.disabled=false;}};
  document.getElementById('competitionRefresh').onclick=renderCompetition;
 }catch(error){status.textContent=error.message||'Could not load competitive services.';summary.innerHTML='';territoriesEl.innerHTML='';history.innerHTML='';}
}
async function renderEvents(){
 const status=document.getElementById('eventsStatus'),summary=document.getElementById('eventsSummary'),list=document.getElementById('eventsList');
 if(!status||!summary||!list)return;
 status.textContent='Loading named seasonal events…';
 try{
  const [data,reports]=await Promise.all([cloudRequest('/api/v3/events'),cloudRequest('/api/v3/battle-reports?limit=30')]);
  summary.innerHTML=[['Current realm',escapeHtml(data.currentRealm||'unknown'),'event objective location'],['Current season',escapeHtml(data.season||'unknown'),'UTC season'],['Named events',(data.events||[]).length,'calendar entries']].map(item=>'<div class="stat-card"><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div>').join('');
  list.innerHTML=(data.events||[]).map(event=>{
   const victory=(reports.reports||[]).map(item=>item.report||{}).some(report=>report.outcome==='victory'&&report.missionId===event.missionId&&report.realm===event.realm);
   const canClaim=event.status==='active'&&event.eligibleRealm&&victory&&!event.claimed;
   const state=event.claimed?'Reward claimed':event.status==='upcoming'?'Upcoming':event.status==='ended'?'Concluded':!event.eligibleRealm?'Travel to '+event.realm:!victory?'Complete '+event.missionId:'Ready to claim';
   const reward=event.reward||{},invasion=event.invasion||{},contributed=(invasion.contributedPhases||[]).includes(Number(invasion.phase)),canDefend=event.status==='active'&&invasion.status==='active'&&event.eligibleRealm&&victory&&!contributed;
   const spectacle=event.spectacle||null,spectaclePercent=spectacle?Math.max(0,Math.min(100,Math.round(Number(spectacle.health||0)/Math.max(1,Number(spectacle.maxHealth||1))*100))):0,canContribute=Boolean(spectacle&&event.status==='active'&&event.eligibleRealm&&victory&&spectacle.status==='active'&&!Number(spectacle.contributedDamage||0));
   const spectaclePanel=spectacle?'<h4>Realm guardian spectacle</h4><div class="event-spectacle"><div class="panel-heading"><strong>'+escapeHtml(spectacle.bossName)+'</strong><span class="pill">'+escapeHtml(spectacle.status)+'</span></div><p class="muted">Shared guardian health · Phase '+Number(spectacle.phase||1)+'/3 · '+Number(spectacle.health||0)+' / '+Number(spectacle.maxHealth||0)+' health</p><div class="progress-track"><span style="width:'+spectaclePercent+'%"></span></div><p class="muted">Your contribution: '+Number(spectacle.contributedDamage||0)+' damage'+(spectacle.cosmeticUnlocked?' · Guardian sigil unlocked':'')+'</p><button class="button '+(canContribute?'button-gold':'button-quiet')+'" data-event-spectacle="'+escapeHtml(event.id)+'" '+(canContribute?'':'disabled')+'>'+(Number(spectacle.contributedDamage||0)>0?'Contribution recorded':spectacle.status==='defeated'?'Guardian defeated':canContribute?'Contribute to guardian':'Complete the guardian mission in this realm')+'</button></div>':'';
   const invasionState=invasion.status==='repelled'?'Invasion repelled':invasion.status==='overrun'?'Realm overrun':invasion.status==='ended'?'Invasion ended':invasion.status==='scheduled'?'Invasion scheduled':contributed?'Phase contribution recorded':'Defend the realm';
   const activities=(event.activities||[]).map(activity=>{const canClaim=event.status==='active'&&event.eligibleRealm&&victory&&!activity.claimed;return '<div class="item-row"><div class="item-icon">✧</div><div style="flex:1"><strong>'+escapeHtml(activity.title)+'</strong><small>'+escapeHtml(activity.description)+' · '+Number(activity.tokens)+' seasonal tokens · '+Number(activity.gold)+' gold</small></div><button class="button '+(canClaim?'button-gold':'button-quiet')+'" data-event-activity="'+escapeHtml(event.id)+'" data-activity-id="'+escapeHtml(activity.id)+'" '+(canClaim?'':'disabled')+'>'+(activity.claimed?'Claimed':canClaim?'Complete activity':event.status!=='active'?'Event inactive':!event.eligibleRealm?'Travel to event realm':!victory?'Guardian mission required':'Unavailable')+'</button></div>'}).join('');
   return '<article class="panel seasonal-event-card"><div class="panel-heading"><div><div class="eyebrow">'+escapeHtml(event.realm)+' · '+escapeHtml(event.status)+'</div><h3>'+escapeHtml(event.title)+'</h3></div><span class="pill">'+escapeHtml(state)+'</span></div><p class="muted">'+new Date(Number(event.startsAt)).toLocaleDateString()+' – '+new Date(Number(event.endsAt)).toLocaleDateString()+' (UTC window)</p><p><strong>Guardian objective:</strong> defeat the guardian in '+escapeHtml(event.missionId)+'.</p>'+spectaclePanel+'<p><strong>Realm invasion:</strong> '+escapeHtml(invasion.title||'Invasion briefing unavailable')+' · '+escapeHtml(invasionState)+' · Phase '+Number(invasion.phase||1)+'/3 · '+Number(invasion.phaseProgress||0)+' / '+Number(invasion.phaseGoal||10000)+' defence progress.</p><p><strong>Reward:</strong> '+Number(reward.quantity||0)+' seasonal tokens · '+Number(reward.gold||0)+' gold</p><h4>Realm support activities</h4><div class="event-activities">'+(activities||'<p class="muted">No support activities are available.</p>')+'</div><button class="button '+(canClaim?'button-gold':'button-quiet')+'" data-claim-event="'+escapeHtml(event.id)+'" '+(canClaim?'':'disabled')+'>'+(event.claimed?'Claimed':canClaim?'Claim reward':escapeHtml(state))+'</button> <button class="button '+(canDefend?'button-gold':'button-quiet')+'" data-invasion="'+escapeHtml(event.id)+'" '+(canDefend?'':'disabled')+'>'+(invasion.status==='repelled'?'Realm secured':contributed?'Phase defended':canDefend?'Join realm defence':escapeHtml(invasionState))+'</button></article>';
  }).join('')||'<div class="panel"><p class="muted">No named events are scheduled in the current calendar window.</p></div>';
  status.textContent='Event rewards require a verified guardian victory and mission claim in the event realm. Each named event reward can be claimed once.';
  list.querySelectorAll('[data-invasion]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Joining defence…';
   try{const requestId='invasion_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await cloudRequest('/api/v3/events/invasions/contribute',{method:'POST',body:JSON.stringify({eventId:button.dataset.invasion,requestId})});toast(result.status==='repelled'?'The invasion has been repelled!':'Realm defence contribution recorded.');await renderEvents();}
   catch(error){status.textContent=error.message||'Invasion contribution failed.';button.disabled=false;button.textContent='Try again';}
  }));
  list.querySelectorAll('[data-event-spectacle]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Contributing…';
   try{const requestId='spectacle_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await cloudRequest('/api/v3/events/spectacle/contribute',{method:'POST',body:JSON.stringify({eventId:button.dataset.eventSpectacle,requestId})});toast(result.status==='defeated'?'The realm guardian has been defeated!':'Contributed '+result.damage+' damage to the shared guardian.');await renderEvents();}
   catch(error){status.textContent=error.message||'Guardian contribution failed.';button.disabled=false;button.textContent='Try again';}
  }));
  list.querySelectorAll('[data-event-activity]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Claiming…';
   try{const requestId='activity_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await cloudRequest('/api/v3/events/activity/claim',{method:'POST',body:JSON.stringify({eventId:button.dataset.eventActivity,activityId:button.dataset.activityId,requestId})});toast('Completed '+result.activityTitle+': '+result.reward.tokens+' seasonal tokens and '+result.reward.gold+' gold.');await renderEvents();}
   catch(error){status.textContent=error.message||'Event activity claim failed.';button.disabled=false;button.textContent='Try again';}
  }));
  list.querySelectorAll('[data-claim-event]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Claiming…';
   try{const requestId='event_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await cloudRequest('/api/v3/events/claim',{method:'POST',body:JSON.stringify({eventId:button.dataset.claimEvent,requestId})});toast('Claimed '+result.reward.quantity+' seasonal tokens and '+result.reward.gold+' gold.');await renderEvents();}
   catch(error){status.textContent=error.message||'Event reward claim failed.';button.disabled=false;button.textContent='Try again';}
  }));
 }catch(error){status.textContent=error.message||'Could not load seasonal events.';summary.innerHTML='';list.innerHTML='';}
}
async function renderCharacterGrowth(){
 const status=document.getElementById('characterGrowthStatus'),overview=document.getElementById('characterGrowthOverview'),appearance=document.getElementById('characterGrowthAppearance'),materials=document.getElementById('characterGrowthMaterials'),stages=document.getElementById('characterGrowthStages'),slotSelect=document.getElementById('growthCharacterSlot'),storyEl=document.getElementById('characterPersonalCampaign'),relationshipsEl=document.getElementById('characterRelationships'),equipmentEl=document.getElementById('characterGrowthEquipment');
 if(!status||!overview||!materials||!stages||!slotSelect)return;
 const slot=Number(slotSelect.value)||1;
 status.textContent='Loading character identity, growth and equipment…';
 try{
  const [data,reports,world,equipment,relationshipData]=await Promise.all([
   cloudRequest('/api/v3/characters/progression?slot='+slot),
   cloudRequest('/api/v3/battle-reports?limit=30'),
   cloudRequest('/api/v3/housing/state'),
   cloudRequest('/api/v3/equipment?slot='+slot),
   cloudRequest('/api/v3/characters/relationships')
  ]);
  const progress=data.progress||{},items=data.materials||{},allReports=(reports.reports||[]).map(item=>item.report||{}),latestRealm=world.currentRealm||'aether';
  const victories=allReports.filter(report=>report.outcome==='victory'&&report.missionId);
  const latestRealmVictory=victories.find(report=>report.realm===latestRealm);
  const latestMission=latestRealmVictory?.missionId||'';
  const rarity=Math.max(1,Math.min(7,Number(progress.rarity)||1)),stars='★'.repeat(rarity)+'☆'.repeat(7-rarity);
  const roleLabel=progress.role==='main'?'Main character':'Companion';
  overview.innerHTML='<div class="character-growth-header"><div><div class="eyebrow">'+escapeHtml(roleLabel)+' · '+escapeHtml(progress.lineage||'unknown lineage')+'</div><h3>'+escapeHtml(progress.lineage||'Character')+'</h3><p class="rarity-stars">'+stars+'</p></div><span class="pill">'+(progress.awakened?'Awakened':'Evolution '+Number(progress.evolutionStage||0)+'/3')+'</span></div><p>Up to three roster characters can be designated as main characters. Each main character receives an individual campaign; companions can evolve and bond but cannot awaken.</p><div class="character-growth-actions"><button class="button button-quiet" id="toggleCharacterRole">'+(progress.role==='main'?'Designate as companion':'Designate as main character')+'</button></div>';
  overview.querySelector('#toggleCharacterRole')?.addEventListener('click',async event=>{
   const button=event.currentTarget;button.disabled=true;
   try{await cloudRequest('/api/v3/characters/role',{method:'POST',body:JSON.stringify({slot,role:progress.role==='main'?'companion':'main'})});toast(progress.role==='main'?'Character is now a companion.':'Character is now a main character.');await renderCharacterGrowth();}
   catch(error){status.textContent=error.message||'Character role could not be changed.';button.disabled=false;}
  });
  const form=data.appearance||{};
  if(appearance)appearance.innerHTML='<div class="evolution-form-preview family-'+escapeHtml(form.speciesFamily||'humanoid')+' stage-'+Number(form.evolutionStage||0)+(form.awakened?' awakened':'')+'" role="img" aria-label="'+escapeHtml(form.form||'Base lineage form')+'"><div class="evolution-form-glyph">✧</div><div><div class="eyebrow">'+escapeHtml(form.speciesFamily||'lineage')+' · '+(form.awakened?'AWAKENED':('EVOLUTION '+Number(form.evolutionStage||0)+'/3'))+'</div><strong>'+escapeHtml(form.form||'Base lineage form')+'</strong><p>'+escapeHtml(form.detail||'The character retains its original lineage silhouette.')+'</p></div></div><p class="muted">This is the in-game evolution-form preview. Final rigged 3D meshes and turntable showcases are tracked separately in the visual-production phase.</p>';
  materials.innerHTML=Object.entries(items).map(([id,quantity])=>'<div class="item-row"><div class="item-icon">◇</div><div><strong>'+escapeHtml(id.replaceAll('-',' '))+'</strong><small>Quantity '+Number(quantity)+'</small></div></div>').join('')||'<p class="muted">No evolution materials have been collected yet.</p>';
  const next=data.nextEvolution,required=next?.requiredMaterials||{},hasRequired=Object.entries(required).every(([id,quantity])=>(Number(items[id])||0)>=Number(quantity));
  const claimButton=latestMission?'<button class="button button-quiet" id="claimEvolutionMaterials">Claim materials from latest victory</button>':'';
  const evolveButton=next&&hasRequired&&latestMission?'<button class="button button-gold" id="evolveCharacter">Complete '+escapeHtml(next.label)+'</button>':'';
  const awakeningMaterial=data.awakening?.requiredMaterial||'',awakenButton=data.awakening?.eligible&&latestRealm==='frost'&&(Number(items[awakeningMaterial])||0)>0?'<button class="button button-gold" id="awakenCharacter">Awaken main character</button>':'';
  stages.innerHTML='<div class="evolution-stage-list">'+[1,2,3].map(stage=>'<div class="evolution-stage '+(Number(progress.evolutionStage)>=stage?'complete':'')+'"><span>'+stage+'</span><strong>'+['First Evolution','Second Evolution','Final Evolution'][stage-1]+'</strong><small>'+(Number(progress.evolutionStage)>=stage?'Completed':'Not yet completed')+'</small></div>').join('')+'</div>'+(next?'<p><strong>Next:</strong> '+escapeHtml(next.label)+' · Requires evolution-seal '+required['evolution-seal']+' and realm-essence '+required['realm-essence']+'.</p>':'<p class="muted">All three evolution stages are complete.</p>')+(latestMission?'<p class="muted">Latest verified victory: '+escapeHtml(latestMission)+'. The server checks the actual mission claim and guardian battle report.</p>':'<p class="muted">Complete a realm guardian mission to earn evolution materials.</p>')+(progress.role==='main'&&progress.evolutionStage===3&&progress.rarity===7?'<p class="muted">Awakening requires your lineage-specific material: '+escapeHtml(awakeningMaterial||'pending')+'. Complete the Frost final guardian while in Frost.</p>':'')+'<div class="character-growth-actions">'+claimButton+evolveButton+awakenButton+'</div>'+(progress.role!=='main'?'<p class="muted">Companions can complete all three evolutions but cannot awaken.</p>':'');
  stages.querySelector('#claimEvolutionMaterials')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;button.textContent='Claiming…';try{await cloudRequest('/api/v3/characters/materials/claim?slot='+slot,{method:'POST',body:JSON.stringify({missionId:latestMission})});toast('Evolution materials claimed.');await renderCharacterGrowth();}catch(error){status.textContent=error.message||'Material claim failed.';button.disabled=false;button.textContent='Try again';}});
  stages.querySelector('#evolveCharacter')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;button.textContent='Evolving…';try{const result=await cloudRequest('/api/v3/characters/evolve?slot='+slot,{method:'POST',body:JSON.stringify({missionId:latestMission})});toast('Character reached evolution stage '+result.evolvedTo+'.');await renderCharacterGrowth();}catch(error){status.textContent=error.message||'Evolution failed.';button.disabled=false;button.textContent='Try again';}});
  stages.querySelector('#awakenCharacter')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;button.textContent='Awakening…';try{await cloudRequest('/api/v3/characters/awaken?slot='+slot,{method:'POST',body:JSON.stringify({missionId:'frost-03'})});toast('Your main character has awakened.');await renderCharacterGrowth();}catch(error){status.textContent=error.message||'Awakening failed.';button.disabled=false;button.textContent='Try again';}});
  if(storyEl){
   if(progress.role==='main'){
    const story=await cloudRequest('/api/v3/characters/story?slot='+slot),used=story.usedMissionIds||[],availableVictory=victories.find(report=>!used.includes(report.missionId));
    storyEl.innerHTML='<p class="muted">'+escapeHtml(story.story.campaign.toUpperCase())+' personal campaign · '+escapeHtml(story.story.characterName)+' · Each chapter requires a different verified mission victory and a personal decision.</p>'+story.story.chapters.map(chapter=>'<article class="personal-story-chapter"><div class="eyebrow">CHAPTER '+chapter.order+' · '+escapeHtml(chapter.status.toUpperCase())+'</div><h4>'+escapeHtml(chapter.title)+'</h4><p>'+escapeHtml(chapter.description)+'</p>'+(chapter.status==='available'?'<label class="gc-field"><span>Personal decision</span><select id="personalStoryChoice">'+chapter.choices.map(choice=>'<option value="'+escapeHtml(choice.id)+'">'+escapeHtml(choice.label)+'</option>').join('')+'</select></label>'+(availableVictory?'<button class="button button-gold" id="advancePersonalStory" data-chapter="'+escapeHtml(chapter.id)+'" data-mission="'+escapeHtml(availableVictory.missionId)+'">Complete chapter with '+escapeHtml(availableVictory.missionId)+'</button>':'<p class="muted">Complete another verified mission victory to unlock this chapter.</p>'):'')+'</article>').join('')+'<p class="muted">Completed decisions: '+((story.completedChoices||[]).map(choice=>escapeHtml(choice.choiceId)).join(' · ')||'None yet')+'</p>';
    storyEl.querySelector('#advancePersonalStory')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;try{await cloudRequest('/api/v3/characters/story/advance?slot='+slot,{method:'POST',body:JSON.stringify({chapterId:button.dataset.chapter,missionId:button.dataset.mission,choiceId:storyEl.querySelector('#personalStoryChoice')?.value})});toast('Personal campaign chapter completed.');await renderCharacterGrowth();}catch(error){status.textContent=error.message||'Personal campaign could not advance.';button.disabled=false;}});
   }else storyEl.innerHTML='<p class="muted">Designate this character as a main character to unlock an individual Light or Dark personal campaign.</p>';
  }
  if(relationshipsEl){
   const roster=relationshipData.roster||[],pairs=relationshipData.relationships||[];
   if(roster.length<2)relationshipsEl.innerHTML='<p class="muted">Create another character to begin developing bonds.</p>';
   else{
    const first=roster[0],second=roster[1];
    const pairKey=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
    const participants=report=>Array.isArray(report.participants)?report.participants.map(value=>String(typeof value==='string'?value:value?.name||'').trim().toLowerCase()):[];
    const renderPair=()=>{
     const slotA=Number(relationshipsEl.querySelector('#bondCharacterA')?.value)||first.slot,slotB=Number(relationshipsEl.querySelector('#bondCharacterB')?.value)||second.slot;
     const a=roster.find(item=>item.slot===slotA)||first,b=roster.find(item=>item.slot===slotB)||second;
     if(a.slot===b.slot){relationshipsEl.querySelector('#bondStatus').textContent='Choose two different characters.';relationshipsEl.querySelector('#strengthenCharacterBond')?.remove();return;}
     const pair=pairs.find(item=>pairKey(item.characterA.slot,item.characterB.slot)===pairKey(a.slot,b.slot));
     const shared=victories.find(report=>participants(report).includes(String(a.name).toLowerCase())&&participants(report).includes(String(b.name).toLowerCase()));
     const details=relationshipsEl.querySelector('#bondDetails');
     details.innerHTML='<p><strong>'+escapeHtml(a.name)+'</strong> & <strong>'+escapeHtml(b.name)+'</strong></p><div class="bond-track"><i style="width:'+Number(pair?.bond||0)+'%"></i></div><p class="muted">Bond '+Number(pair?.bond||0)+'/100 · Each shared verified victory increases the bond by five, once per mission.</p>'+(shared?'<button class="button button-quiet" id="strengthenCharacterBond" data-mission="'+escapeHtml(shared.missionId)+'">Strengthen bond from '+escapeHtml(shared.missionId)+'</button>':'<p class="muted">A shared victory with both characters recorded in the battle report is required.</p>');
     details.querySelector('#strengthenCharacterBond')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;try{await cloudRequest('/api/v3/characters/relationships',{method:'POST',body:JSON.stringify({slotA:a.slot,slotB:b.slot,missionId:button.dataset.mission})});toast('Character bond strengthened.');await renderCharacterGrowth();}catch(error){status.textContent=error.message||'Bond could not be strengthened.';button.disabled=false;}});
     relationshipsEl.querySelector('#bondStatus').textContent='Select any two characters in your roster to review their shared history.';
    };
    relationshipsEl.innerHTML='<div class="equipment-loadout-grid"><label class="gc-field"><span>Character A</span><select id="bondCharacterA">'+roster.map(item=>'<option value="'+item.slot+'">'+escapeHtml(item.name)+'</option>').join('')+'</select></label><label class="gc-field"><span>Character B</span><select id="bondCharacterB">'+roster.map(item=>'<option value="'+item.slot+'" '+(item.slot===second.slot?'selected':'')+'>'+escapeHtml(item.name)+'</option>').join('')+'</select></label></div><div id="bondDetails"></div><p class="muted" id="bondStatus">Bonds are account-persistent and cannot be farmed with the same mission.</p><div class="relationship-history">'+pairs.map(item=>'<p>'+escapeHtml(item.characterA.name)+' & '+escapeHtml(item.characterB.name)+' · Bond '+Number(item.bond)+'/100</p>').join('')+'</div>';
    relationshipsEl.querySelector('#bondCharacterA')?.addEventListener('change',renderPair);
    relationshipsEl.querySelector('#bondCharacterB')?.addEventListener('change',renderPair);
    renderPair();
   }
  }
  if(equipmentEl){
   const loadout=(equipment.loadouts||[]).find(item=>item.key==='field')?.selected||{},inventory=equipment.inventory||[],catalogue=equipment.compatibleCatalogue||[];
   const gearSlots=['weapon','armor','tool'];
   equipmentEl.innerHTML='<p class="muted">'+escapeHtml(equipment.lineageId||equipment.speciesFamily||'Character')+' · Only equipment authored for this lineage and anatomy is available.</p><div class="equipment-loadout-grid">'+gearSlots.map(gearSlot=>'<label class="gc-field"><span>'+gearSlot.toUpperCase()+'</span><select data-equipment-slot="'+gearSlot+'"><option value="">Unequipped</option>'+inventory.filter(item=>item.slot===gearSlot).map(item=>'<option value="'+escapeHtml(item.id)+'" '+(loadout[gearSlot]===item.id?'selected':'')+'>'+escapeHtml(item.name)+'</option>').join('')+'</select></label>').join('')+'</div><button class="button button-quiet" id="saveCharacterLoadout">Save character loadout</button><div class="lineage-equipment-list">'+catalogue.slice(0,12).map(item=>'<p><strong>'+escapeHtml(item.name)+'</strong> · '+escapeHtml(item.slot)+' · '+escapeHtml(item.attachment)+'</p>').join('')+'</div>';
   equipmentEl.querySelector('#saveCharacterLoadout')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;const selected={};gearSlots.forEach(gearSlot=>selected[gearSlot]=equipmentEl.querySelector('[data-equipment-slot="'+gearSlot+'"]')?.value||null);try{await cloudRequest('/api/v3/equipment',{method:'PUT',body:JSON.stringify({slot,loadoutKey:'field',selected})});toast('Lineage-compatible loadout saved.');await renderCharacterGrowth();}catch(error){status.textContent=error.message||'Equipment loadout could not be saved.';button.disabled=false;}});
  }
  slotSelect.onchange=renderCharacterGrowth;
  status.textContent='Current realm: '+latestRealm+'. Role, personal stories, bonds, evolution, awakening and equipment are validated by the account service.';
 }catch(error){status.textContent=error.message||'Could not load this character slot.';overview.innerHTML='';if(appearance)appearance.innerHTML='';materials.innerHTML='';stages.innerHTML='';if(storyEl)storyEl.innerHTML='';if(relationshipsEl)relationshipsEl.innerHTML='';if(equipmentEl)equipmentEl.innerHTML='';}
}
async function renderSkills(){
 const status=document.getElementById('skillsStatus'),walletEl=document.getElementById('skillsWallet'),identity=document.getElementById('skillsIdentity'),personal=document.getElementById('personalSkillList'),world=document.getElementById('worldSkillList'),slotSelect=document.getElementById('skillsCharacterSlot');
 if(!status||!walletEl||!identity||!personal||!world)return;
 const slot=Number(slotSelect?.value)||1;
 status.textContent='Loading skill trees and character typing…';
 try{
  const data=await cloudRequest('/api/v3/skills?slot='+slot);
  walletEl.innerHTML=[['Personal skill points',data.wallet.personalPoints,'character development'],['World skill points',data.wallet.worldPoints,'Concordance development']].map(item=>'<div class="stat-card"><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div>').join('');
  const typingList=data.typing?.types||[];
  const typing=typingList.map(type=>escapeHtml(type)).join(' · ');
  identity.innerHTML='<p><strong>Lineage:</strong> '+escapeHtml(data.lineageId||'unknown')+' · <strong>Species family:</strong> '+escapeHtml(data.speciesFamily||'unknown')+'</p><p><strong>Primary discipline:</strong> '+escapeHtml(data.typing?.primaryType||'unassigned')+(data.typing?.secondaryType?' · Secondary: '+escapeHtml(data.typing.secondaryType):'')+'</p><p><strong>Available techniques:</strong> '+(data.baseMoves||[]).map(escapeHtml).join(' · ')+'</p><p class="muted">Your matchup disciplines: '+typing+'. Advantages and vulnerabilities are calculated by the server during combat.</p>';
  const personalUnlocked=new Set((data.personalUnlocks||[]).map(item=>item.skill_id));
  const worldUnlocked=new Set((data.worldUnlocks||[]).map(item=>item.skill_id));
  const baseMoves=new Set(data.baseMoves||[]);
  const renderMove=(move,isWorld)=>{
   const unlocked=(isWorld?worldUnlocked:personalUnlocked).has(move.id);
   const requirements=(move.requires||[]),requirementsMet=requirements.every(id=>baseMoves.has(id)||personalUnlocked.has(id));
   const points=isWorld?data.wallet.worldPoints:data.wallet.personalPoints;
   const canUnlock=!unlocked&&requirementsMet&&points>=move.cost;
   const label=unlocked?'Unlocked':canUnlock?'Unlock · '+move.cost+' points':requirementsMet?'Need '+move.cost+' points':'Requires '+requirements.join(', ');
   return '<div class="item-row skill-row"><div class="item-icon">✧</div><div style="flex:1"><strong>'+escapeHtml(move.id.replaceAll('-',' '))+'</strong><small>'+escapeHtml(move.tree)+' · Cost '+move.cost+' · '+escapeHtml(move.description)+'</small>'+(requirements.length?'<small>Prerequisites: '+requirements.map(escapeHtml).join(', ')+'</small>':'')+'</div><button class="button '+(canUnlock?'button-gold':'button-quiet')+'" data-unlock-skill="'+escapeHtml(move.id)+'" data-world-skill="'+(isWorld?'1':'0')+'" '+(canUnlock?'':'disabled')+'>'+label+'</button></div>';
  };
  personal.innerHTML=(data.catalogue||[]).filter(move=>!move.world&&(!move.lineage||move.lineage===data.lineageId)).map(move=>renderMove(move,false)).join('')||'<p class="muted">No personal skills are published.</p>';
  world.innerHTML=(data.catalogue||[]).filter(move=>move.world).map(move=>renderMove(move,true)).join('')||'<p class="muted">No world skills are published.</p>';
  status.textContent='Skill points are awarded by verified milestones. Repeating battles does not grant repeatable skill points.';
  document.querySelectorAll('[data-unlock-skill]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Unlocking…';
   try{
    const result=await cloudRequest('/api/v3/skills/unlock',{method:'POST',body:JSON.stringify({skillId:button.dataset.unlockSkill,slot})});
    toast('Skill unlocked: '+result.unlocked.replaceAll('-',' '));await renderSkills();
   }catch(error){status.textContent=error.message||'Skill unlock failed.';button.disabled=false;button.textContent='Try again';}
  }));
  if(slotSelect)slotSelect.onchange=renderSkills;
 }catch(error){status.textContent=error.message||'Could not load skill trees.';walletEl.innerHTML='';identity.innerHTML='';personal.innerHTML='';world.innerHTML='';}
}
async function renderGathering(){
 const status=document.getElementById('gatheringStatus'),summary=document.getElementById('gatheringSummary'),tools=document.getElementById('gatheringTools'),nodes=document.getElementById('gatheringNodes'),materials=document.getElementById('gatheringMaterials');
 if(!status||!summary||!tools||!nodes||!materials)return;
 status.textContent='Loading tools and resource sites…';
 try{
  const data=await cloudRequest('/api/v3/gathering/state');
  const toolCount=(data.tools||[]).length,materialTotal=(data.materials||[]).reduce((sum,item)=>sum+(Number(item.quantity)||0),0);
  summary.innerHTML=[['Current realm',escapeHtml(data.realmId||'unknown'),'server-recorded location'],['Gathering tools',toolCount,'owned tools'],['Resource sites',(data.nodes||[]).length,'in this realm'],['Stored materials',materialTotal,'units recovered']].map(item=>'<div class="stat-card"><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div>').join('');
  const materialCounts=new Map((data.materials||[]).map(item=>[item.material_id+':'+item.grade,Number(item.quantity)||0]));
  tools.innerHTML=(data.tools||[]).map(tool=>{
   const upgradeCost=tool.upgradeCost||[],repairCost=tool.repairCost||[];
   const upgradeReady=upgradeCost.length>0&&upgradeCost.every(item=>(materialCounts.get(item.material+':'+item.grade)||0)>=item.quantity);
   const repairReady=Number(tool.durability)<Number(tool.max_durability)&&repairCost.length>0&&repairCost.every(item=>(materialCounts.get(item.material+':'+item.grade)||0)>=item.quantity);
   const costText=items=>items.map(item=>item.material+' '+item.grade+' × '+item.quantity).join(', ');
   return '<div class="item-row gathering-tool-row"><div class="item-icon">⚒</div><div style="flex:1"><strong>'+escapeHtml(tool.tool_type.replaceAll('-',' '))+' · '+Number(tool.rarity)+' star</strong><small>Durability '+Number(tool.durability)+' / '+Number(tool.max_durability)+' · Upgrade: '+(upgradeCost.length?escapeHtml(costText(upgradeCost)):'Maximum rarity')+' · Repair: '+escapeHtml(costText(repairCost))+'</small></div><div class="gathering-tool-actions"><button class="button button-quiet" data-upgrade-tool="'+escapeHtml(tool.id)+'" '+(upgradeReady?'':'disabled')+'>Upgrade</button><button class="button button-quiet" data-repair-tool="'+escapeHtml(tool.id)+'" '+(repairReady?'':'disabled')+'>Repair</button></div></div>';
  }).join('')||'<p class="muted">No gathering tools are registered to this account yet.</p>';
  nodes.innerHTML=(data.nodes||[]).map(node=>{
   const tool=(data.tools||[]).find(item=>item.tool_type===node.tool&&Number(item.rarity)>=Number(node.minimumRarity)&&Number(item.durability)>0);
   return '<div class="item-row gathering-node-row"><div class="item-icon">⛏</div><div style="flex:1"><strong>'+escapeHtml(node.name)+'</strong><small>'+escapeHtml(node.material)+' · '+escapeHtml(node.grade)+' · Requires '+escapeHtml(node.requiredTool)+' ('+Number(node.minimumRarity)+' star) · Yield '+Number(node.amount)+'</small></div><button class="button '+(tool?'button-gold':'button-quiet')+'" data-harvest-node="'+escapeHtml(node.id)+'" data-tool-id="'+escapeHtml(tool?.id||'')+'" '+(tool?'':'disabled')+'>'+(tool?'Harvest':'Tool required')+'</button></div>';
  }).join('')||'<p class="muted">No resource sites are mapped in this realm yet.</p>';
  materials.innerHTML=(data.materials||[]).map(item=>'<div class="item-row"><div class="item-icon">◇</div><div><strong>'+escapeHtml(item.material_id.replaceAll('-',' '))+'</strong><small>'+escapeHtml(item.grade)+' · Quantity '+Number(item.quantity)+'</small></div></div>').join('')||'<p class="muted">Your material stores are empty.</p>';
  status.textContent='You are in '+data.realmId+'. Harvests require the correct owned tool, sufficient rarity and durability, and a resource site in your current realm.';
  tools.querySelectorAll('[data-upgrade-tool],[data-repair-tool]').forEach(button=>button.addEventListener('click',async()=>{
   const operation=button.hasAttribute('data-upgrade-tool')?'upgrade':'repair';
   const toolId=button.getAttribute(operation==='upgrade'?'data-upgrade-tool':'data-repair-tool');
   button.disabled=true;button.textContent=operation==='upgrade'?'Upgrading…':'Repairing…';
   try{
    const requestId='tool_'+operation+'_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));
    const result=await cloudRequest('/api/v3/gathering/tools/'+operation,{method:'POST',body:JSON.stringify({toolId,requestId})});
    toast(operation==='upgrade'?'Tool upgraded to '+result.rarity+' star rarity.':'Tool durability restored.');await renderGathering();
   }catch(error){status.textContent=error.message||'Tool operation failed.';button.disabled=false;button.textContent=operation==='upgrade'?'Upgrade':'Repair';}
  }));
  nodes.querySelectorAll('[data-harvest-node]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Harvesting…';status.textContent='Verifying tool and resource availability…';
   try{
    const requestId='harvest_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));
    const result=await cloudRequest('/api/v3/gathering/harvest',{method:'POST',body:JSON.stringify({nodeId:button.dataset.harvestNode,toolId:button.dataset.toolId,requestId})});
    toast('Recovered '+result.quantity+' '+result.grade+' '+result.material);await renderGathering();
   }catch(error){status.textContent=error.message||'Harvest failed. Refresh and try again.';button.disabled=false;button.textContent='Try again';}
  }));
 }catch(error){status.textContent=error.message||'Could not load gathering records.';summary.innerHTML='';tools.innerHTML='';nodes.innerHTML='';materials.innerHTML='';}
}
async function renderGuilds(){
 const status=document.getElementById('guildStatus'),membership=document.getElementById('guildMembership'),directory=document.getElementById('guildDirectory'),treasuryEl=document.getElementById('guildTreasury');
 if(!status||!membership||!directory||!treasuryEl)return;
 status.textContent='Loading guild records…';
 try{
  const results=await Promise.all([cloudRequest('/api/v3/guilds'),cloudRequest('/api/v3/guilds/mine'),cloudRequest('/api/me'),cloudRequest('/api/v3/guilds/invitations')]);
  const list=results[0],mine=results[1],me=results[2].user,inbox=results[3];
  const treasury=mine.guild?await cloudRequest('/api/v3/guilds/treasury'):null;
  status.textContent='Guild service connected. Membership and duty actions are saved to your account.';
  if(mine.guild){
   const guild=mine.guild;
   const members=(mine.members||[]).map(member=>'<div class="item-row"><div class="item-icon">♜</div><div><strong>'+escapeHtml(member.username)+'</strong><small>'+escapeHtml(member.enlisted_rank||'Entry Men')+(member.officer_rank?' · '+escapeHtml(member.officer_rank):'')+' · Active '+(member.last_active_at?new Date(Number(member.last_active_at)).toLocaleDateString():'Not recorded')+'</small></div></div>').join('');
   const leadershipHistory=(mine.leadershipHistory||[]).map(record=>'<p class="muted">'+escapeHtml(record.previous_warden_user_id)+' → '+escapeHtml(record.new_warden_user_id)+' · '+escapeHtml(record.reason)+' · '+new Date(Number(record.created_at)).toLocaleDateString()+'</p>').join('');
   const activeEffects=(mine.activeDutyEffects||[]).map(effect=>{const label=effect.effect_type==='workshop_xp_bonus'?'Guild workshop experience':'Guild experience';return '<div class="item-row"><div class="item-icon">✧</div><div><strong>+'+Number(effect.effect_value)+'% '+label+'</strong><small>From '+escapeHtml(effect.duty_id)+' · expires '+new Date(Number(effect.expires_at)).toLocaleString()+'</small></div></div>'}).join('');
   const duties=(mine.duties||[]).map(duty=>{
    const own=duty.assigned_to===me.id,canComplete=own&&['assigned','in-progress'].includes(duty.status);
    return '<div class="item-row"><div class="item-icon">✦</div><div style="flex:1"><strong>'+escapeHtml(duty.duty)+'</strong><small>Assigned to '+(own?'you':'another member')+' · '+escapeHtml(duty.status)+' · Due '+(duty.due_at?new Date(Number(duty.due_at)).toLocaleDateString():'No deadline')+'</small></div>'+(canComplete?'<button class="button button-gold" data-complete-duty="'+escapeHtml(duty.id)+'">Complete</button>':'')+'</div>';
   }).join('');
   membership.innerHTML='<div class="panel guild-overview"><div class="panel-heading"><div><div class="eyebrow">YOUR GUILD</div><h3>'+escapeHtml(guild.name)+'</h3></div><span class="pill">Level '+guild.level+'</span></div><div class="stat-grid"><div class="stat-card"><span>Members</span><strong>'+guild.memberCount+'</strong><small>current roster</small></div><div class="stat-card"><span>Guild experience</span><strong>'+guild.experience+'</strong><small>toward level '+Math.min(20,guild.level+1)+'</small></div><div class="stat-card"><span>Treasury</span><strong>'+guild.goldBalance+'</strong><small>gold balance</small></div></div><p class="muted">Your ranks: '+escapeHtml(guild.myRanks.enlisted)+' · '+escapeHtml(guild.myRanks.officer||'Member')+'</p><h3>Active guild effects</h3>'+(activeEffects||'<p class="muted">No temporary guild effects are active.</p>')+'<div class="guild-columns"><div><h3>Members</h3>'+ (members||'<p class="muted">No members yet.</p>')+'</div><div><h3>Shared duties</h3>'+ (duties||'<p class="muted">No duties have been assigned.</p>')+'</div></div><h3>Leadership history</h3>'+(leadershipHistory||'<p class="muted">No leadership transfers recorded.</p>')+'<button class="button button-quiet" id="guildLeaveButton">Leave guild</button></div>';
   treasuryEl.innerHTML='<div class="panel"><div class="panel-heading"><div><div class="eyebrow">SHARED FINANCES</div><h3>Guild treasury</h3></div><span class="pill">'+Number(treasury.guild.goldBalance)+' gold</span></div><p class="muted">Your personal wallet: '+Number(treasury.playerGold)+' gold. Deposits are available to all members; withdrawals require officer approval.</p><form id="guildDepositForm" class="guild-treasury-form"><label class="gc-field">Deposit gold<input type="number" name="amount" min="1" max="1000000" step="1" required></label><button class="button button-gold" type="submit">Deposit</button></form>'+(treasury.canManage?'<form id="guildWithdrawForm" class="guild-treasury-form"><label class="gc-field">Request withdrawal<input type="number" name="amount" min="1" max="1000000" step="1" required></label><button class="button button-quiet" type="submit">Request withdrawal</button></form>':'')+'<h3>Withdrawal requests</h3>'+((treasury.requests||[]).map(request=>'<div class="item-row"><div class="item-icon">◎</div><div style="flex:1"><strong>'+Number(request.amount)+' gold · '+escapeHtml(request.status)+'</strong><small>Approvals '+Number(request.approval_count)+' / '+Number(request.required_approvals)+' · Requested '+new Date(Number(request.created_at)).toLocaleString()+'</small></div>'+(treasury.canManage&&request.status==='pending'&&request.requested_by!==me.id?'<button class="button button-quiet" data-approve-withdrawal="'+escapeHtml(request.id)+'">Approve</button>':'')+'</div>').join('')||'<p class="muted">No withdrawal requests.</p>')+'<h3>Recent ledger</h3>'+((treasury.ledger||[]).map(item=>'<p class="muted">'+escapeHtml(item.action)+' · '+Number(item.amount)+' gold · '+new Date(Number(item.created_at)).toLocaleString()+'</p>').join('')||'<p class="muted">No treasury transactions recorded.</p>')+'</div>';
   const [workshop,chat,alliances]=await Promise.all([cloudRequest('/api/v3/guilds/workshop'),cloudRequest('/api/v3/guilds/messages'),cloudRequest('/api/v3/guilds/alliance')]);
   treasuryEl.innerHTML+='<div class="panel guild-community-panel"><div class="eyebrow">GUILD WORKSHOP</div><h3>Shared workshop · Level '+Number(workshop.workshop.level)+'</h3><p class="muted">Workshop experience: '+Number(workshop.workshop.experience)+' · Contributions upgrade shared guild facilities.</p><form id="guildWorkshopForm" class="guild-treasury-form"><label class="gc-field">Contribute gold<input name="goldAmount" type="number" min="1" max="100000" required></label><button class="button button-gold" type="submit">Contribute</button></form><div class="eyebrow">GUILD ALLIANCES</div><p class="muted">'+(alliances.alliances||[]).map(item=>'<span>'+escapeHtml(item.other_guild_name)+' · '+escapeHtml(item.status)+(item.status==='pending'&&item.proposed_by!==me.id&&guild.myRanks.officer==='Guild Warden'?'<button class="button button-quiet" data-alliance-respond="'+escapeHtml(item.id)+'" data-alliance-decision="accept">Accept</button><button class="button button-quiet" data-alliance-respond="'+escapeHtml(item.id)+'" data-alliance-decision="decline">Decline</button>':'')+'</span>').join(' · ')+'</p><form id="guildAllianceForm" class="guild-treasury-form"><label class="gc-field">Propose alliance · Guild ID<input name="guildId" required></label><button class="button button-quiet" type="submit">Propose alliance</button></form><div class="eyebrow">GUILD CHAT</div><div class="guild-chat-log">'+(chat.messages||[]).slice(-20).map(item=>'<p><strong>'+escapeHtml(item.sender_name)+'</strong> '+escapeHtml(item.body)+'</p>').join('')+'</div><form id="guildChatForm" class="guild-treasury-form"><label class="gc-field">Message<input name="message" maxlength="500" required></label><button class="button button-gold" type="submit">Send</button></form></div>';
   const enlistedRanks=["Entry Men","Guardsmen","Senior Guardsmen","Sentinel","Senior Sentinel","Master Sentinel","Guild's Chief Sentinel"];
   const officerRanks=["","Commander Junior Grade","Commander","Commander Senior Grade","Chief Commander","Assistant Company Commander","Company Commander","Guild High Commander","Guild Nobel","Guild Archon","Guild Warden"];
   const memberOptions=(mine.members||[]).map(member=>'<option value="'+escapeHtml(member.user_id)+'">'+escapeHtml(member.username)+' · '+escapeHtml(member.enlisted_rank||'Entry Men')+(member.officer_rank?' / '+escapeHtml(member.officer_rank):'')+'</option>').join('');
   const enlistedOptions=enlistedRanks.map(rank=>'<option value="'+escapeHtml(rank)+'">'+escapeHtml(rank)+'</option>').join('');
   const officerOptions=officerRanks.map(rank=>'<option value="'+escapeHtml(rank)+'">'+(rank?escapeHtml(rank):'No officer appointment')+'</option>').join('');
   const canLead=["Guild High Commander","Guild Nobel","Guild Archon","Guild Warden"].includes(guild.myRanks.officer);
   if(canLead){
    membership.innerHTML+='<div class="panel guild-command-panel"><div class="eyebrow">GUILD COMMAND</div><h3>Appointments & leadership</h3><p class="muted">The four senior leadership positions oversee appointments and guild responsibilities. Position limits scale with guild level and membership. The Guild Warden remains the founder unless leadership is formally transferred.</p><form id="guildRankForm" class="guild-treasury-form"><label class="gc-field">Member<select name="userId" required>'+memberOptions+'</select></label><label class="gc-field">Enlisted rank<select name="enlistedRank" required>'+enlistedOptions+'</select></label><label class="gc-field">Officer appointment<select name="officerRank">'+officerOptions+'</select></label><button class="button button-gold" type="submit">Save appointment</button></form></div>';
   }
   if(guild.myRanks.officer){
    membership.innerHTML+='<div class="panel guild-command-panel"><div class="eyebrow">COMMAND RESPONSIBILITIES</div><h3>Delegate a guild duty</h3><p class="muted">Assign a member a defined responsibility. Members can receive up to three new duties per day.</p><form id="guildDutyForm" class="guild-treasury-form"><label class="gc-field">Member<select name="userId" required>'+memberOptions+'</select></label><label class="gc-field">Responsibility<select name="duty" required><option value="recruitment">Recruitment</option><option value="training">Training</option><option value="mission-scheduling">Mission scheduling</option><option value="supplies">Supplies</option><option value="treasury">Treasury</option><option value="crafting">Crafting</option><option value="defence">Defence</option><option value="events">Events</option><option value="diplomacy">Diplomacy</option></select></label><label class="gc-field">Deadline (optional)<input name="dueAt" type="date"></label><button class="button button-quiet" type="submit">Assign responsibility</button></form></div>';
   }
   if(guild.myRanks.officer==="Guild Warden"){
    membership.innerHTML+='<div class="panel guild-command-panel"><div class="eyebrow">SUCCESSION</div><h3>Transfer Guild Warden</h3><p class="muted">Transfer founder leadership to another existing guild member. Your former Warden appointment will be reassigned to a senior leadership position.</p><form id="guildTransferForm" class="guild-treasury-form"><label class="gc-field">New Guild Warden<select name="userId" required><option value="">Choose a member</option>'+memberOptions.replace('<option value="'+escapeHtml(me.id)+'"','<option value="'+escapeHtml(me.id)+'" disabled')+'</select></label><button class="button button-quiet" type="submit">Transfer leadership</button></form></div>';
   }
   if(guild.myRanks.officer)treasuryEl.innerHTML+='<form id="guildInviteForm" class="guild-treasury-form"><label class="gc-field">Invite player by username<input name="username" maxlength="32" required></label><button class="button button-quiet" type="submit">Send invitation</button></form>';
   membership.querySelector('#guildRankForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const form=new FormData(event.currentTarget);const officerRank=String(form.get('officerRank')||'')||null;await cloudRequest('/api/v3/guilds/member/rank',{method:'POST',body:JSON.stringify({userId:String(form.get('userId')),enlistedRank:String(form.get('enlistedRank')),officerRank})});toast('Guild appointment updated.');await renderGuilds();}catch(error){status.textContent=error.message||'Could not update the guild appointment.';button.disabled=false;}});
   membership.querySelector('#guildDutyForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const form=new FormData(event.currentTarget);const rawDate=String(form.get('dueAt')||'');const dueAt=rawDate?new Date(rawDate+'T23:59:59').getTime():null;await cloudRequest('/api/v3/guilds/duties',{method:'POST',body:JSON.stringify({userId:String(form.get('userId')),duty:String(form.get('duty')),dueAt})});toast('Guild responsibility assigned.');await renderGuilds();}catch(error){status.textContent=error.message||'Could not assign the guild responsibility.';button.disabled=false;}});
   membership.querySelector('#guildTransferForm')?.addEventListener('submit',async event=>{event.preventDefault();const form=new FormData(event.currentTarget),userId=String(form.get('userId')||'');if(!userId||!confirm('Transfer Guild Warden leadership to this member? This action changes the guild founder and cannot be automatically undone.'))return;const button=event.currentTarget.querySelector('button');button.disabled=true;try{await cloudRequest('/api/v3/guilds/leadership/transfer',{method:'POST',body:JSON.stringify({userId})});toast('Guild leadership transferred.');await renderGuilds();}catch(error){status.textContent=error.message||'Could not transfer guild leadership.';button.disabled=false;}});
   treasuryEl.querySelector('#guildInviteForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const username=String(new FormData(event.currentTarget).get('username')||'').trim();await cloudRequest('/api/v3/guilds/invite',{method:'POST',body:JSON.stringify({username})});toast('Guild invitation sent.');await renderGuilds();}catch(error){status.textContent=error.message||'Guild invitation failed.';button.disabled=false;}});
   treasuryEl.querySelector('#guildWorkshopForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const requestId='guildwork_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const goldAmount=Number(new FormData(event.currentTarget).get('goldAmount'));await cloudRequest('/api/v3/guilds/workshop/contribute',{method:'POST',body:JSON.stringify({goldAmount,requestId})});toast('Guild workshop contribution saved.');await renderGuilds();}catch(error){status.textContent=error.message||'Workshop contribution failed.';button.disabled=false;}});
   treasuryEl.querySelector('#guildAllianceForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const guildId=String(new FormData(event.currentTarget).get('guildId')||'').trim();await cloudRequest('/api/v3/guilds/alliance/propose',{method:'POST',body:JSON.stringify({guildId})});toast('Alliance proposal sent.');await renderGuilds();}catch(error){status.textContent=error.message||'Alliance proposal failed.';button.disabled=false;}});
   treasuryEl.querySelectorAll('[data-alliance-respond]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/guilds/alliance/respond',{method:'POST',body:JSON.stringify({allianceId:button.dataset.allianceRespond,decision:button.dataset.allianceDecision})});toast('Guild alliance updated.');await renderGuilds();}catch(error){status.textContent=error.message||'Alliance response failed.';button.disabled=false;}}));
   treasuryEl.querySelector('#guildChatForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const message=String(new FormData(event.currentTarget).get('message')||'');await cloudRequest('/api/v3/guilds/messages/send',{method:'POST',body:JSON.stringify({message})});await renderGuilds();}catch(error){status.textContent=error.message||'Guild message failed.';button.disabled=false;}});
   treasuryEl.querySelector('#guildDepositForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const amount=Number(new FormData(event.currentTarget).get('amount')),requestId='treasury_'+crypto.randomUUID();await cloudRequest('/api/v3/guilds/treasury/deposit',{method:'POST',body:JSON.stringify({amount,requestId})});toast('Guild treasury deposit recorded.');await renderGuilds();}catch(error){status.textContent=error.message||'Deposit failed.';button.disabled=false;}});
   treasuryEl.querySelector('#guildWithdrawForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const amount=Number(new FormData(event.currentTarget).get('amount')),requestId='guildwithdraw_'+crypto.randomUUID();await cloudRequest('/api/v3/guilds/treasury/withdraw-request',{method:'POST',body:JSON.stringify({amount,requestId})});toast('Withdrawal request submitted for approval.');await renderGuilds();}catch(error){status.textContent=error.message||'Withdrawal request failed.';button.disabled=false;}});
   treasuryEl.querySelectorAll('[data-approve-withdrawal]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/guilds/treasury/approve',{method:'POST',body:JSON.stringify({requestId:button.dataset.approveWithdrawal})});toast('Withdrawal approval recorded.');await renderGuilds();}catch(error){status.textContent=error.message||'Approval failed.';button.disabled=false;}}));
   membership.querySelectorAll('[data-complete-duty]').forEach(button=>button.addEventListener('click',async()=>{
    button.disabled=true;button.textContent='Saving…';
    try{await cloudRequest('/api/v3/guilds/duties/complete',{method:'POST',body:JSON.stringify({dutyId:button.dataset.completeDuty})});toast('Guild duty completed.');await renderGuilds();}
    catch(error){status.textContent=error.message||'Could not complete duty.';button.disabled=false;button.textContent='Complete';}
   }));
   const leave=membership.querySelector('#guildLeaveButton');
   leave?.addEventListener('click',async()=>{leave.disabled=true;try{await cloudRequest('/api/v3/guilds/leave',{method:'POST',body:'{}'});await renderGuilds();}catch(error){status.textContent=error.message||'Could not leave guild.';leave.disabled=false;}});
  }else{
   treasuryEl.innerHTML='';
   const guildCost=Number(list.guildCreationCost)||1000;
   membership.innerHTML='<div class="panel"><div class="eyebrow">START YOUR COMMUNITY</div><h3>Found a new guild</h3><p class="muted">Founding a guild costs '+guildCost.toLocaleString()+' personal Gold. You become its first Guild Warden and Chief Sentinel.</p><form id="guildCreateForm" class="guild-create-form"><label class="gc-field">Guild name<input name="name" minlength="3" maxlength="24" required placeholder="Enter a guild name"></label><button class="button button-gold" type="submit">Create guild · '+guildCost.toLocaleString()+' Gold</button></form></div>';
   membership.querySelector('#guildCreateForm')?.addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;button.textContent='Creating…';
    try{await cloudRequest('/api/v3/guilds/create',{method:'POST',body:JSON.stringify({name:new FormData(event.currentTarget).get('name')})});toast('Guild founded.');await renderGuilds();}
    catch(error){status.textContent=error.message||'Could not create guild.';button.disabled=false;button.textContent='Create guild';}
   });
  }
  directory.innerHTML=(list.guilds||[]).map(guild=>'<div class="item-row"><div class="item-icon">♜</div><div style="flex:1"><strong>'+escapeHtml(guild.name)+'</strong><small>Level '+guild.level+' · '+guild.member_count+' members</small></div>'+(!mine.guild?'<button class="button button-quiet" data-join-guild="'+escapeHtml(guild.id)+'">Join</button>':'')+'</div>').join('')||'<p class="muted">No guilds have been founded yet. Start the first one.</p>';
  if((inbox.invitations||[]).length){directory.innerHTML='<div class="panel"><div class="eyebrow">GUILD INVITATIONS</div>'+(inbox.invitations||[]).map(invite=>'<div class="item-row"><div style="flex:1"><strong>'+escapeHtml(invite.name)+'</strong><small>Invited by '+escapeHtml(invite.inviter_name)+'</small></div><button class="button button-gold" data-accept-guild-invite="'+escapeHtml(invite.id)+'">Accept</button><button class="button button-quiet" data-decline-guild-invite="'+escapeHtml(invite.id)+'">Decline</button></div>').join('')+'</div>'+directory.innerHTML;}
  directory.querySelectorAll('[data-accept-guild-invite],[data-decline-guild-invite]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const accept=button.hasAttribute('data-accept-guild-invite'),invitationId=accept?button.dataset.acceptGuildInvite:button.dataset.declineGuildInvite;await cloudRequest('/api/v3/guilds/invitations/respond',{method:'POST',body:JSON.stringify({invitationId,decision:accept?'accept':'decline'})});toast(accept?'Guild invitation accepted.':'Guild invitation declined.');await renderGuilds();}catch(error){status.textContent=error.message||'Invitation could not be updated.';button.disabled=false;}}));
  directory.querySelectorAll('[data-join-guild]').forEach(button=>button.addEventListener('click',async()=>{
   button.disabled=true;button.textContent='Joining…';
   try{await cloudRequest('/api/v3/guilds/join',{method:'POST',body:JSON.stringify({guildId:button.dataset.joinGuild})});toast('You joined the guild.');await renderGuilds();}
   catch(error){status.textContent=error.message||'Could not join guild.';button.disabled=false;button.textContent='Join';}
  }));
 }catch(error){status.textContent=error.message||'Could not load guild information. Sign in and try again.';membership.innerHTML='';directory.innerHTML='';}
}
async function renderCrafting(){
 const status=document.getElementById('craftingStatus'),summary=document.getElementById('craftingSummary'),professions=document.getElementById('craftingProfessions'),recipes=document.getElementById('craftingRecipes'),inventory=document.getElementById('craftingInventory'),stationsRoot=document.getElementById('craftingStations'),refiningRoot=document.getElementById('craftingRefining'),marketForm=document.getElementById('craftingMarketForm'),marketRoot=document.getElementById('craftingMarket');
 if(!status||!summary||!professions||!recipes||!inventory)return;
 status.textContent='Loading professions, stations and exchange records…';
 try{
  const [data,stationData,marketData]=await Promise.all([cloudRequest('/api/v3/crafting/state?slot=1'),cloudRequest('/api/v3/crafting/stations'),cloudRequest('/api/v3/crafting/market')]);
  const materialCounts=new Map((data.materials||[]).map(item=>[item.material_id+':'+item.grade,Number(item.quantity)||0]));
  const totalMaterials=(data.materials||[]).reduce((sum,item)=>sum+(Number(item.quantity)||0),0);
  summary.innerHTML=[['Professions',(data.professions||[]).length,'available disciplines'],['Gathered materials',totalMaterials,'units in stores'],['Crafted goods',(data.craftedItems||[]).reduce((sum,item)=>sum+(Number(item.quantity)||0),0),'items in inventory'],['Current workshop realm',escapeHtml(data.realmId||'unknown'),'travel determines recipes']].map(item=>'<div class="stat-card"><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div>').join('');
  professions.innerHTML=(data.professions||[]).map(item=>'<div class="study-module"><div class="eyebrow">PROFESSION</div><h3>'+escapeHtml(item.name)+'</h3><p>Rank '+(Number(item.rank)||1)+' · '+(Number(item.xp)||0)+' profession XP</p><div class="progress-track"><span style="width:'+Math.max(0,Math.min(100,(Number(item.xp)||0)%100))+'%"></span></div></div>').join('');
  const requirementHtml=inputs=>Object.entries(inputs||{}).map(([key,quantity])=>'<span class="pill">'+escapeHtml(key)+' '+(materialCounts.get(key)||0)+'/'+quantity+'</span>').join(' ');
  recipes.innerHTML=(data.recipes||[]).map(recipe=>{
   const requirements=Object.entries(recipe.inputs||{}),materialsReady=requirements.every(([key,quantity])=>(materialCounts.get(key)||0)>=quantity),canCraft=!!recipe.available&&materialsReady;
   const output=recipe.kind==='equipment'?'Lineage-compatible '+escapeHtml(recipe.outputSlot)+' equipment':escapeHtml(recipe.output?.id||'crafted item')+' × '+(Number(recipe.output?.quantity)||1);
   return '<div class="item-row"><div class="item-icon">⚒</div><div style="flex:1"><strong>'+escapeHtml(recipe.id.replaceAll('-',' '))+'</strong><small>'+escapeHtml(recipe.profession)+' · Rank '+(Number(recipe.requiredRank)||1)+' · '+escapeHtml(recipe.station||'station')+' · '+output+'</small><div class="crafting-requirements">'+requirementHtml(recipe.inputs)+'</div></div><button class="button '+(canCraft?'button-gold':'button-quiet')+'" data-craft-recipe="'+escapeHtml(recipe.id)+'" '+(canCraft?'':'disabled')+'>'+(recipe.available?(materialsReady?'Craft':'Missing materials'):'Visit station / meet requirements')+'</button></div>';
  }).join('')||'<p class="muted">No recipes are currently published.</p>';
  inventory.innerHTML=(data.craftedItems||[]).map(item=>'<div class="item-row"><div class="item-icon">◇</div><div><strong>'+escapeHtml(item.item_id.replaceAll('-',' '))+'</strong><small>Crafted goods · Quantity '+(Number(item.quantity)||0)+'</small></div></div>').join('')||'<p class="muted">You have not crafted any general goods yet.</p>';
  if(stationsRoot)stationsRoot.innerHTML=(stationData.stations||[]).map(station=>'<div class="item-row"><div class="item-icon">⚒</div><div style="flex:1"><strong>'+escapeHtml(station.name)+'</strong><small>'+escapeHtml(station.profession)+' · '+escapeHtml(station.realm)+' realm · '+(station.visited?'Station access recorded':'Visit required')+'</small></div><button class="button '+(station.visited?'button-quiet':'button-gold')+'" data-visit-station="'+escapeHtml(station.id)+'" '+(!station.available||station.visited?'disabled':'')+'>'+(station.visited?'Visited':station.available?'Visit station':'Travel to realm')+'</button></div>').join('');
  if(refiningRoot)refiningRoot.innerHTML=(stationData.refiningRecipes||[]).map(recipe=>{
   const ready=Object.entries(recipe.inputs||{}).every(([key,q])=>(materialCounts.get(key)||0)>=q),visited=(stationData.stations||[]).some(s=>s.id===recipe.station&&s.visited),available=stationData.currentRealm===recipe.realm&&visited&&ready;
   return '<div class="item-row"><div class="item-icon">♨</div><div style="flex:1"><strong>'+escapeHtml(recipe.id.replaceAll('-',' '))+'</strong><small>'+escapeHtml(recipe.profession)+' · '+escapeHtml(recipe.stationName)+' · '+escapeHtml(recipe.realm)+' · '+escapeHtml(recipe.output.id)+':'+escapeHtml(recipe.output.grade)+' × '+recipe.output.quantity+'</small><div class="crafting-requirements">'+requirementHtml(recipe.inputs)+'</div></div><button class="button '+(available?'button-gold':'button-quiet')+'" data-refine-recipe="'+escapeHtml(recipe.id)+'" '+(available?'':'disabled')+'>Refine</button></div>';
  }).join('')||'<p class="muted">No refining recipes are available.</p>';
  const materialOptions=(data.materials||[]).filter(item=>Number(item.quantity)>0).map(item=>'<option value="'+escapeHtml(item.material_id)+'|'+escapeHtml(item.grade)+'">'+escapeHtml(item.material_id)+' · '+escapeHtml(item.grade)+' ('+item.quantity+')</option>').join('');
  if(marketForm)marketForm.innerHTML='<form id="crafting-market-list-form" class="gc-inline-form"><label class="gc-field">Material<select name="material" required>'+materialOptions+'</select></label><label class="gc-field">Quantity<input name="quantity" type="number" min="1" max="100" value="1" required></label><label class="gc-field">Wood price<input name="wood" type="number" min="0" max="10000" value="0"></label><label class="gc-field">Stone price<input name="stone" type="number" min="0" max="10000" value="0"></label><label class="gc-field">Essence price<input name="essence" type="number" min="0" max="10000" value="1"></label><button class="button button-gold" type="submit" '+(materialOptions?'':'disabled')+'>List material</button></form>';
  const priceText=item=>'Wood '+item.price_wood+' · Stone '+item.price_stone+' · Essence '+item.price_essence;
  if(marketRoot)marketRoot.innerHTML='<h4>Open player listings</h4>'+((marketData.listings||[]).map(item=>'<div class="item-row"><div class="item-icon">⇄</div><div style="flex:1"><strong>'+escapeHtml(item.material_id)+' · '+escapeHtml(item.grade)+' × '+item.quantity+'</strong><small>'+priceText(item)+'</small></div><button class="button button-gold" data-market-buy="'+escapeHtml(item.id)+'">Buy</button></div>').join('')||'<p class="muted">No other commanders have listed materials.</p>')+'<h4>Your escrowed listings</h4>'+((marketData.myListings||[]).map(item=>'<div class="item-row"><div class="item-icon">◇</div><div style="flex:1"><strong>'+escapeHtml(item.material_id)+' · '+escapeHtml(item.grade)+' × '+item.quantity+'</strong><small>'+escapeHtml(item.status)+' · '+priceText(item)+'</small></div>'+(item.status==='open'?'<button class="button button-quiet" data-market-cancel="'+escapeHtml(item.id)+'">Cancel & return</button>':'')+'</div>').join('')||'<p class="muted">You have no market listings.</p>');
  status.textContent='Crafting is station-locked. Refined goods and player listings use server-verified materials, escrow and replay protection.';
  recipes.querySelectorAll('[data-craft-recipe]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;button.textContent='Crafting…';try{const requestId='craft_'+crypto.randomUUID().replaceAll('-','');const result=await cloudRequest('/api/v3/crafting/craft',{method:'POST',body:JSON.stringify({slot:1,recipeId:button.dataset.craftRecipe,requestId})});toast('Crafted '+(result.output?.name||result.output?.id||result.recipeId));await renderCrafting()}catch(error){status.textContent=error.message||'Crafting failed.';button.disabled=false;button.textContent='Try again'}}));
  stationsRoot?.querySelectorAll('[data-visit-station]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/crafting/station/visit',{method:'POST',body:JSON.stringify({stationId:button.dataset.visitStation})});toast('Station access recorded.');await renderCrafting()}catch(error){status.textContent=error.message;button.disabled=false}}));
  refiningRoot?.querySelectorAll('[data-refine-recipe]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const result=await cloudRequest('/api/v3/crafting/refine',{method:'POST',body:JSON.stringify({recipeId:button.dataset.refineRecipe,requestId:'refine_'+crypto.randomUUID().replaceAll('-','')})});toast('Refined '+result.output.id+' × '+result.output.quantity);await renderCrafting()}catch(error){status.textContent=error.message;button.disabled=false}}));
  marketForm?.querySelector('#crafting-market-list-form')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget,[materialId,grade]=String(form.elements.material.value).split('|'),requestId='marketlist_'+crypto.randomUUID();const submit=form.querySelector('button');submit.disabled=true;try{await cloudRequest('/api/v3/crafting/market/list',{method:'POST',body:JSON.stringify({materialId,grade,quantity:Number(form.elements.quantity.value),requestId,price:{wood:Number(form.elements.wood.value),stone:Number(form.elements.stone.value),essence:Number(form.elements.essence.value)}})});toast('Material placed in protected escrow.');await renderCrafting()}catch(error){status.textContent=error.message;submit.disabled=false}});
  marketRoot?.querySelectorAll('[data-market-buy]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/crafting/market/buy',{method:'POST',body:JSON.stringify({listingId:button.dataset.marketBuy,requestId:'buy_'+crypto.randomUUID().replaceAll('-','')})});toast('Market purchase completed.');await renderCrafting()}catch(error){status.textContent=error.message;button.disabled=false}}));
  marketRoot?.querySelectorAll('[data-market-cancel]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await cloudRequest('/api/v3/crafting/market/cancel',{method:'POST',body:JSON.stringify({listingId:button.dataset.marketCancel})});toast('Listing cancelled and materials returned.');await renderCrafting()}catch(error){status.textContent=error.message;button.disabled=false}}));
 }catch(error){status.textContent=error.message||'Could not load crafting data.';summary.innerHTML='';professions.innerHTML='';recipes.innerHTML='';inventory.innerHTML='';}
}
function renderInventory(){document.getElementById('inventoryStats').innerHTML=[['Items carried',state.inventory.length,'all categories'],['Equipment','2','currently equipped'],['Collectibles',state.inventory.filter(i=>i.type==='Collectible').length,'field records'],['Consumables',state.inventory.filter(i=>i.type==='Consumable').length,'usable supplies']].map(s=>`<div class="stat-card"><span>${s[0]}</span><strong>${s[1]}</strong><small>${s[2]}</small></div>`).join('');document.getElementById('inventoryList').innerHTML=state.inventory.map(i=>`<div class="item-row"><div class="item-icon">${i.icon}</div><div><strong>${i.name}</strong><small>${i.rarity} · ${i.type} — ${i.desc}</small></div></div>`).join('')||'<p class="muted">Your inventory is empty.</p>'}
function renderCombat(){const area=document.getElementById('combatArea');if(!battle){area.innerHTML=`<div class="combat-intro"><div class="arena-symbol">⚔</div><div class="eyebrow">TRAINING ENCOUNTER</div><h3>Enter the practice arena</h3><p>Face a Concordance training construct. Use a basic strike or cast an elemental spell. Victory records a training battle and restores your mana afterward.</p><button class="button button-gold" onclick="startBattle()">Begin training bout</button></div>`;return}area.innerHTML=`<div class="battle-header"><div class="fighter"><h3>✦ ${escapeHtml(state.character.name)}</h3><div class="hp-label"><span>Health</span><span>${battle.playerHp} / 100</span></div><div class="hp-track"><span style="width:${battle.playerHp}%"></span></div><div class="hp-label" style="margin-top:8px"><span>Mana</span><span>${state.mana} / 100</span></div><div class="progress-track"><span style="width:${state.mana}%"></span></div></div><div class="fighter"><h3>⚙ Training Construct</h3><div class="hp-label"><span>Health</span><span>${battle.enemyHp} / 90</span></div><div class="hp-track"><span style="width:${Math.max(0,battle.enemyHp)/90*100}%"></span></div><p class="muted" style="font-size:9px;margin-top:9px">A durable practice automaton.</p></div></div><div class="battle-log" id="battleLog">${battle.log.map(x=>'› '+escapeHtml(x)).join('<br>')}</div>${battle.over?`<div class="combat-intro" style="padding:10px"><h3>${battle.playerHp>0?'Victory!':'Defeat'}</h3><p>${battle.playerHp>0?'The construct has been defeated. Your training has been recorded.':'You were defeated. Rest and try again.'}</p><button class="button button-gold" onclick="endBattle()">Return to arena</button></div>`:`<div class="battle-actions"><button class="button button-gold" onclick="playerAction('strike')">⚔ Basic strike</button>${SPELLS.map(s=>`<button class="button" onclick="playerAction('${s.id}')">${s.symbol} ${s.name} · ${s.cost}</button>`).join('')}</div>`}`}
function startBattle(){battle={playerHp:100,enemyHp:90,guard:false,over:false,log:['The training construct activates. Your move, Commander.']};state.health=100;renderCombat()}
function playerAction(action){if(!battle||battle.over)return;let msg='';if(action==='strike'){const dmg=18+Math.floor(Math.random()*9);battle.enemyHp=Math.max(0,battle.enemyHp-dmg);msg=`You strike the construct for ${dmg} damage.`}else{const s=SPELLS.find(x=>x.id===action);if(!s)return;if(state.mana<s.cost){toast('Not enough mana.');return}state.mana-=s.cost;if(s.heal){const heal=28;battle.playerHp=Math.min(100,battle.playerHp+heal);msg=`${s.name} restores ${heal} health.`}else if(s.guard){battle.guard=true;msg='Stoneguard surrounds you with an earthen ward.'}else{battle.enemyHp=Math.max(0,battle.enemyHp-s.power);msg=`${s.name} hits for ${s.power} damage.`}}battle.log.push(msg);if(battle.enemyHp<=0){battle.over=true;battle.log.push('The construct powers down. Victory!');state.stats.battles++;state.stats.wins++;state.activity.unshift('Won a training bout in the Combat Arena.');state.mana=100;saveState();renderDashboard();renderCareer();renderCombat();return}const enemyDmg=10+Math.floor(Math.random()*8);if(battle.guard){battle.guard=false;battle.log.push('Your Stoneguard absorbs the construct\'s attack.');}else{battle.playerHp=Math.max(0,battle.playerHp-enemyDmg);battle.log.push(`The construct counters for ${enemyDmg} damage.`)}if(battle.playerHp<=0){battle.over=true;battle.log.push('You have been forced to withdraw.')}state.health=battle.playerHp;saveState();renderCombat()}
function endBattle(){battle=null;state.mana=100;saveState();renderCombat();renderMagic()}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.getElementById('mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)showView(b.dataset.view)});
document.addEventListener('click',async e=>{const endgameButton=e.target.closest('[data-v3-endgame-contract]');if(endgameButton){endgameButton.disabled=true;try{const attemptIds=JSON.parse(endgameButton.dataset.attemptIds||'[]');const result=await cloudRequest('/api/v3/endgame/contracts/claim',{method:'POST',body:JSON.stringify({contractId:endgameButton.dataset.v3EndgameContract,attemptIds})});toast('Endgame contract claimed: +'+result.xpAwarded+' XP.');await renderV3Career()}catch(error){toast(error.message||'Endgame contract could not be claimed.');await renderV3Career()}return;}const examButton=e.target.closest('[data-v3-branch-exam-submit]');if(examButton){const answers={};document.querySelectorAll('[data-branch-exam-answer]').forEach(select=>{answers[select.dataset.branchExamAnswer]=select.value===''?-1:Number(select.value)});if(Object.values(answers).some(value=>value<0)){toast('Answer all five branch examination questions first.');return;}examButton.disabled=true;try{const result=await cloudRequest('/api/v3/progression/branch-exam',{method:'POST',body:JSON.stringify({targetRank:Number(examButton.dataset.targetRank),answers})});toast(result.passed?'Branch promotion approved.':'Branch examination score: '+result.score+'/'+result.total+'. Review and retry.');await renderV3Career()}catch(error){toast(error.message||'Branch examination could not be submitted.');await renderV3Career()}return;}const rewardButton=e.target.closest('[data-v3-rank-reward]');if(rewardButton){rewardButton.disabled=true;try{const result=await cloudRequest('/api/v3/progression/rewards/claim',{method:'POST',body:JSON.stringify({rank:Number(rewardButton.dataset.v3RankReward)})});toast('Rank '+result.reward.rank+' milestone rewards claimed.');await renderV3Career()}catch(error){toast(error.message||'Could not claim this rank reward.');await renderV3Career()}return;}if(!e.target.closest('[data-v3-specialist-accept]'))return;const button=e.target.closest('[data-v3-specialist-accept]');const answers={};document.querySelectorAll('[data-specialist-exam-answer]').forEach(select=>{answers[select.dataset.specialistExamAnswer]=select.value===''?-1:Number(select.value)});if(Object.values(answers).length!==5||Object.values(answers).some(value=>value<0)){toast('Answer all five specialist examination questions first.');return;}button.disabled=true;try{const result=await cloudRequest('/api/v3/progression/specialist/accept',{method:'POST',body:JSON.stringify({answers})});toast(result.passed?'Specialist commission accepted: '+result.branch:'Specialist examination score: '+result.score+'/'+result.total+'. Review and retry.');await renderV3Career()}catch(error){toast(error.message||'Could not submit the specialist examination.');await renderV3Career()}});document.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go)showView(go.dataset.go)});document.getElementById('worldMap').addEventListener('click',e=>{const n=e.target.closest('[data-realm]');if(n){selectedRealm=n.dataset.realm;renderWorld()}});document.querySelectorAll('[data-quest-filter]').forEach(b=>b.addEventListener('click',()=>{questFilter=b.dataset.questFilter;document.querySelectorAll('[data-quest-filter]').forEach(x=>x.classList.toggle('active',x===b));renderQuests()}));document.getElementById('saveButton').addEventListener('click',()=>{saveState();toast('Game saved on this computer.')});document.getElementById('resetButton').addEventListener('click',()=>showView('profile'));document.getElementById('profileButton').addEventListener('click',()=>showView('profile'));
/* GRAND CONCORDANCE EXPANSION */
function rankAllowed(currentRank, legacyRequirement){return Number(currentRank)<=51-Number(legacyRequirement)}
const COMMANDER_ROSTERS={
  dreadmarch:[
  {name:'Commander Veyra Duskborne',title:'The Ashen Standard',personality:'Patient, severe, and strategic. Believes conquest must be planned and every cost understood.',reaction:'Veyra expects you to study the ground before committing your forces.'},
  {name:'Commander Malrec Thorn',title:'The Iron Vow',personality:'Disciplined and uncompromising, but protective of soldiers under his command.',reaction:'Malrec values loyalty proven through action rather than grand declarations.'},
  {name:'Commander Sable Vey',title:'The Quiet Usurper',personality:'Observant, calculating, and politically perceptive. Prefers leverage to needless destruction.',reaction:'Sable asks what a victory will change after the battlefield is silent.'},
  {name:'Commander Kael Morvane',title:'The Cinder Marshal',personality:'Bold and relentless, with a strong belief in decisive operations.',reaction:'Kael challenges you to turn ambition into a clear and achievable plan.'}
 ],
 abyssal:[
  {name:'Commander Nerissa Deepveil',title:'The Drowned Crown',personality:'Composed, mysterious, and fiercely protective of her maritime forces.',reaction:'Nerissa reminds you that the tide rewards patience and punishes arrogance.'},
  {name:'Commander Tharos Blacktide',title:'The Trench Warden',personality:'Stoic and methodical. Specializes in endurance and underwater operations.',reaction:'Tharos praises careful preparation and the safe return of every crew.'},
  {name:'Commander Ilyra Voss',title:'The Siren Strategist',personality:'Persuasive, inventive, and skilled at reading rival intentions.',reaction:'Ilyra asks you to understand an opponent before deciding how to overcome them.'},
  {name:'Commander Oren Saltgrave',title:'The Leviathan Hand',personality:'Gruff, dependable, and experienced in dangerous deep-water campaigns.',reaction:'Oren values courage that is matched by sound judgement.'}
 ],
 ebonwing:[
  {name:'Commander Avarra Nightfeather',title:'The Eclipse Talon',personality:'Watchful, swift, and independent. Believes information wins battles before armies meet.',reaction:'Avarra expects you to observe the whole field, not only the nearest threat.'},
  {name:'Commander Riven Stormcloak',title:'The Tempest Fang',personality:'Energetic and daring, but careful about protecting aerial crews.',reaction:'Riven praises bold manoeuvres only when the risks are understood.'},
  {name:'Commander Maelis Crownhollow',title:'The Black Horizon',personality:'Scholarly and disciplined, with a talent for long-range planning.',reaction:'Maelis asks you to consider what the enemy cannot see.'},
  {name:'Commander Zareth Vane',title:'The Winged Reaver',personality:'Direct, proud, and fiercely competitive, yet loyal to the Host.',reaction:'Zareth challenges you to earn trust through consistency.'}
 ],
 terrafort:[
  {name:'Commander Aurelia Stoneward',title:'The Unyielding Shield',personality:'Steadfast, patient, and protective. Values preparation and keeping every soldier safe.',reaction:'Aurelia praises careful planning and reminds you that a victory is meaningless if the people you protect are forgotten.'},
  {name:'Commander Garrick Ironvale',title:'The Veteran Strategist',personality:'Practical, disciplined, and direct. Believes clear orders and dependable teamwork win campaigns.',reaction:'Garrick responds well to concise reports and expects you to learn from every field decision.'},
  {name:'Commander Mira Thorncrest',title:'The Bold Pathfinder',personality:'Courageous, energetic, and inventive. Encourages initiative while insisting on responsibility.',reaction:'Mira celebrates resourcefulness but challenges you to explain the risks behind a bold choice.'},
  {name:'Commander Dorian Ashfeld',title:'The Quiet Sentinel',personality:'Reserved, observant, and deeply loyal. Notices details others overlook.',reaction:'Dorian offers understated approval when you verify details and protect your unit.'}
 ],
 naval:[
  {name:'Commander Selene Tidewatch',title:'The Harbor Guardian',personality:'Calm, compassionate, and vigilant. Prioritizes rescue, navigation, and the safety of crews.',reaction:'Selene values thoughtful navigation and expects every sailor to return whenever possible.'},
  {name:'Commander Cassian Deepcurrent',title:'The Master Navigator',personality:'Analytical, curious, and exacting. Trusts evidence, charts, and careful preparation.',reaction:'Cassian appreciates accurate observations and asks you to check assumptions before acting.'},
  {name:'Commander Neris Waveborne',title:'The Storm Captain',personality:'Fearless, spirited, and adaptable. Thrives under pressure but respects sound judgment.',reaction:'Neris admires composure in a storm and reminds you that courage must serve the crew.'},
  {name:'Commander Bram Saltforge',title:'The Fleet Quartermaster',personality:'Warm, resourceful, and dependable. Believes logistics and morale sustain every fleet.',reaction:'Bram notices when you help others and praises preparation as much as battlefield success.'}
 ],
 aerial:[
  {name:'Commander Vaela Skyrend',title:'The Cloud Sentinel',personality:'Perceptive, composed, and watchful. Values reconnaissance and precise communication.',reaction:'Vaela rewards clear observations and insists that reports distinguish facts from guesses.'},
  {name:'Commander Orion Windcrest',title:'The Highwing Tactician',personality:'Ambitious, disciplined, and strategic. Sees the whole field before committing forces.',reaction:'Orion challenges you to consider altitude, timing, and the safety of allied units.'},
  {name:'Commander Zephyr Talon',title:'The Fearless Flightleader',personality:'Playful, daring, and loyal. Encourages confidence without reckless risk.',reaction:'Zephyr celebrates clever maneuvers but will call out unnecessary danger.'},
  {name:'Commander Elira Dawnfeather',title:'The Dawnwatch Mentor',personality:'Gentle, insightful, and encouraging. Believes every recruit can become an excellent leader.',reaction:'Elira offers patient guidance and notices steady improvement over flashy victories.'}
 ],
 vanguard:[
  {name:'High Commander Thalen Voss',title:'The Concordant Marshal',personality:'Measured, diplomatic, and principled. Coordinates all domains and protects the Concordance charter.',reaction:'Thalen values cooperation across branches and expects decisions to serve all seven realms.'},
  {name:'Commander Ilyra Starfall',title:'The Joint-Operations Savant',personality:'Brilliant, curious, and exacting. Relies on verified intelligence and adaptable plans.',reaction:'Ilyra asks probing questions and praises evidence-based decisions.'},
  {name:'Commander Riven Crosswind',title:'The Rapid Deployment Chief',personality:'Decisive, energetic, and courageous. Excels at bringing land, sea, and air teams together.',reaction:'Riven admires initiative when it is coordinated and never abandons allied teams.'},
  {name:'Commander Maelis Dawnshield',title:'The Peacekeeper',personality:'Compassionate, resolute, and fair. Places civilian protection and lasting peace above glory.',reaction:'Maelis recognizes restraint and diplomacy as strengths equal to victory.'}
 ]
};
function assignBranchCommander(){
 const c=state.character;if(!c.branchChosen||c.commander)return;
 const roster=COMMANDER_ROSTERS[c.branchId]||[];if(!roster.length)return;
 const selected=roster[Math.floor(Math.random()*4)];
 c.commander={...selected,branchId:c.branchId,assignedAtRank:c.rank,active:true};
 const letterBodies={
  terrafort:'The roads, strongholds, and people of the Seven Realms depend on steady defenders. Train with care, stand beside your unit, and protect those who cannot protect themselves.',
  naval:'The waters bind our realms together. Guard every harbor, keep the sea lanes safe, and remember that the lives of your crew matter more than any victory.',
  aerial:'The skies offer both warning and opportunity. Watch the horizons, share what you see, and use your wings and judgment to keep every realm secure.',
  vanguard:'You have joined an elite force entrusted with cooperation across land, sea, and sky. Uphold the Corps charter, verify every report, and place the peace of all seven realms above glory.',
  dreadmarch:'The Dreadmarch Covenant advances through discipline, resolve, and carefully chosen campaigns. Understand the cost of every order and never mistake fear for loyalty.',
  abyssal:'The Abyssal Dominion commands the hidden waters and the powers beneath them. Respect the deep, protect your crews, and learn what waits beyond the light.',
  ebonwing:'The Ebonwing Host watches from the high dark and strikes where its purpose is clearest. Gather intelligence, master the skies, and never waste the lives entrusted to you.'
 };
 c.commanderLetter={branch:c.branch,name:c.name,commander:selected.name,signature:selected.name+' · '+selected.title,body:'Welcome to '+c.branch+'. '+(letterBodies[c.branchId]||'Serve with discipline, courage, and sound judgment.')};
 state.activity.unshift(selected.name+' was assigned as your branch commander.');
 saveState();
}
function showCommanderWelcome(onContinue){
 const c=state.character,commander=c.commander,letter=c.commanderLetter;if(!commander)return onContinue?.();
 const branchKey=String(c.branchId||'').toLowerCase()||({ 'Terrafort Legion':'terrafort','Naval Defence':'naval','Aerial Defence':'aerial','Concordant Vanguard Corps':'vanguard' }[String(c.branch||'')]||'terrafort');
 const portraitFiles={terrafort:'commander-terrafort.svg',naval:'commander-naval.svg',aerial:'commander-aerial.svg',vanguard:'commander-vanguard.svg',dreadmarch:'commander-dreadmarch.svg',abyssal:'commander-abyssal.svg',ebonwing:'commander-ebonwing.svg'};
 const seals={terrafort:'❧',naval:'≋',aerial:'ϟ',vanguard:'✦',dreadmarch:'♨',abyssal:'◈',ebonwing:'❖'};
 const portrait=portraitFiles[branchKey]||portraitFiles.terrafort,seal=seals[branchKey]||'✦';
 const body='<div class="gc-commander-intro"><div class="gc-commander-portrait-frame"><img class="gc-commander-portrait" src="assets/sprites/'+portrait+'" alt="'+escapeHtml(commander.name)+' portrait" loading="eager" decoding="async"></div><div class="eyebrow">YOUR ASSIGNED COMMANDER</div><h3>'+escapeHtml(commander.name)+'</h3><p class="gc-commander-title">'+escapeHtml(commander.title)+'</p><p>'+escapeHtml(commander.personality)+'</p><blockquote>'+escapeHtml(commander.reaction)+'</blockquote></div><div class="gc-branch-letter-scroll" role="group" aria-label="Illustrated official branch welcome letter"><div class="gc-scroll-roll gc-scroll-roll-top"></div><div class="gc-branch-letter"><div class="gc-scroll-letterhead"><span class="gc-scroll-seal">'+seal+'</span><div><div class="eyebrow">OFFICIAL BRANCH LETTER</div><small>'+escapeHtml(c.branch||'Grand Concordance Command')+'</small></div></div><h3>To '+escapeHtml(letter.name)+',</h3><p>'+escapeHtml(letter.body)+'</p><p>Serve with honor, and remember that strength is measured by what you protect.</p><strong>'+escapeHtml(letter.signature)+'</strong></div><div class="gc-scroll-roll gc-scroll-roll-bottom"></div></div><div class="gc-exp-actions"><button class="button button-gold" id="gc-commander-continue">Continue</button></div>';
 const overlay=expansionOverlay('gc-commander-welcome','A Commander’s Welcome',body);
 overlay.querySelector('#gc-commander-continue').onclick=()=>{overlay.remove();onContinue?.()};
}
function showCoMainIntroduction(onContinue){
 cloudRequest('/api/v3/onboarding/profile').then(result=>{
  const profile=result.profile||{},support=profile.coMainCharacter;
  if(!support){onContinue?.();return}
  state.coMainCharacter=support;
  const faction=profile.selectedCampaign||state.character.campaign||'light';
  const dark=faction==='dark';
  const title=dark?'A Shadowed Alliance':'A Light-Bound Alliance';
  const description=dark
   ?'A capable ally steps forward from the Dark faction. Their methods are shaped by shadow, hard choices and a different vision for the Seven Realms. They are not your replacement; your story remains your own.'
   :'A capable ally steps forward to stand beside you. Their ideals, abilities and perspective will challenge and strengthen your journey through the Seven Realms.';
  const gender=support.gender==='female'?'Female':'Male';
  const html='<div class="gc-comain-intro"><div class="gc-comain-emblem">'+(dark?'☾':'✦')+'</div><div class="eyebrow">'+(dark?'DARK FACTION · STORY ALLY':'LIGHT FACTION · STORY ALLY')+'</div><h3>'+escapeHtml(support.archetypeLabel)+'</h3><p>'+escapeHtml(description)+'</p><div class="gc-comain-stats"><span>'+gender+'</span><span>6-Star Support</span><span>'+escapeHtml(support.role)+'</span></div><blockquote>This ally can assist in eligible story missions. They cannot enter final boss encounters and need 24 hours to recover after deployment.</blockquote><div class="gc-exp-actions"><button class="button button-gold" id="gc-comain-continue">Continue</button></div></div>';
  const overlay=expansionOverlay('gc-comain-introduction',title,html);
  overlay.querySelector('#gc-comain-continue').onclick=()=>{overlay.remove();onContinue?.()};
 }).catch(()=>onContinue?.());
}
function releaseCommanderAtRank15(oldRank,newRank){
 const c=state.character;if(c.commander&&c.commander.active&&oldRank>15&&newRank<=15){
  c.commander.active=false;c.commander.releasedAtRank=15;
  state.activity.unshift(c.commander.name+' completed your mentorship as you reached Rank 15. You now begin your own command path.');
  return true;
 }return false;
}

const VANGUARD_QUESTIONS=[
 {q:'Which principle governs a joint-operation force?',a:['One domain acts alone','Coordination across all domains','Ignore civilian safety'],correct:1},
 {q:'A field commander receives conflicting reports. What comes first?',a:['Verify intelligence','Attack immediately','Discard all reports'],correct:0},
 {q:'A rapid deployment is ordered near civilians. What is the priority?',a:['Avoid all communication','Protect civilians and coordinate units','Abandon the mission'],correct:1},
 {q:'What best describes the Vanguard Corps?',a:['A local garrison only','A merchant guild','An elite land, sea, and air force'],correct:2},
 {q:'When a mission changes unexpectedly, what should a Vanguard officer do?',a:['Adapt within orders and report changes','Ignore command','Continue without assessing risk'],correct:0}
];

const STUDY_MODULES=[
 {id:'joint-command',title:'Joint Command Principles',symbol:'⚔',summary:'Understand how land, sea, and air forces operate as one coordinated service.',points:['Coordinate units across all operational domains rather than acting in isolation.','Establish a clear command structure and shared objectives before deployment.','Communicate changes in plans so every allied unit can respond safely.']},
 {id:'intelligence',title:'Intelligence & Verification',symbol:'⌕',summary:'Learn how responsible commanders assess reports before making decisions.',points:['Verify intelligence using reliable sources whenever time permits.','Compare conflicting reports and identify gaps or uncertainty.','Share confirmed information with the appropriate command staff.']},
 {id:'civilian-protection',title:'Civilian Protection',symbol:'✧',summary:'Civilian safety remains a central responsibility during every operation.',points:['Identify civilian areas and foreseeable risks before action.','Coordinate units to reduce harm and protect evacuation routes.','Pause and reassess when new information changes the risk to civilians.']},
 {id:'vanguard-charter',title:'The Vanguard Corps Charter',symbol:'✦',summary:'Study the purpose and responsibilities of the Concordant Vanguard Corps.',points:['The Corps is an elite joint force serving across land, sea, and air.','Its role is rapid deployment and special operations in support of the Seven Realms.','Vanguard officers remain accountable to lawful orders and the Concordance.']},
 {id:'field-adaptation',title:'Field Adaptation & Reporting',symbol:'◈',summary:'Prepare to respond thoughtfully when a mission changes unexpectedly.',points:['Reassess objectives, resources, and risks when conditions change.','Adapt within the authority of your orders and established safety rules.','Report significant changes and outcomes through the chain of command.']}
];
function renderStudy(){
 const list=document.getElementById('studyModuleList');if(!list)return;
 const reviewed=Array.isArray(state.studyReviewed)?state.studyReviewed:[];
 list.innerHTML=STUDY_MODULES.map((m,i)=>'<article class="study-module panel"><div class="study-module-top"><span class="study-module-symbol">'+m.symbol+'</span><span class="pill">'+(reviewed.includes(m.id)?'Reviewed':'Lesson '+(i+1))+'</span></div><h3>'+m.title+'</h3><p class="muted">'+m.summary+'</p><ul>'+m.points.map(x=>'<li>'+x+'</li>').join('')+'</ul><button class="button '+(reviewed.includes(m.id)?'':'button-gold')+'" data-study-reviewed="'+m.id+'">'+(reviewed.includes(m.id)?'Mark for review again':'Mark lesson reviewed')+'</button></article>').join('');
 list.querySelectorAll('[data-study-reviewed]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.studyReviewed;state.studyReviewed=Array.isArray(state.studyReviewed)?state.studyReviewed:[];if(state.studyReviewed.includes(id))state.studyReviewed=state.studyReviewed.filter(x=>x!==id);else state.studyReviewed.push(id);saveState();renderStudy()}));
 const count=document.getElementById('studyProgressCount'),bar=document.getElementById('studyProgressBar'),summary=document.getElementById('studyPracticeSummary');
 if(count)count.textContent=reviewed.length+' / '+STUDY_MODULES.length+' lessons reviewed';
 if(bar)bar.style.width=(reviewed.length/STUDY_MODULES.length*100)+'%';
 if(summary){const attempts=Number(state.studyPracticeAttempts)||0,best=Number.isInteger(state.studyPracticeBest)?state.studyPracticeBest:null;summary.textContent='Practice attempts: '+attempts+' · Best score: '+(best===null?'Not attempted':best+'/5')+' · Lesson reviews do not automatically pass the official examination.'}
}
function startVanguardPractice(index=0,score=0){
 const q=VANGUARD_QUESTIONS[index];if(!q)return;
 const choices=q.a.map((a,i)=>'<label class="gc-answer"><input type="radio" name="study-practice-answer" value="'+i+'"> '+a+'</label>').join('');
 const overlay=expansionOverlay('gc-study-practice','Vanguard Practice Examination','<p class="muted">Practice question '+(index+1)+' of '+VANGUARD_QUESTIONS.length+'. This practice does not affect your official examination result.</p><h3>'+q.q+'</h3><div class="gc-answer-list">'+choices+'</div><button class="button button-gold" id="gc-study-submit">Submit answer</button><p class="gc-exp-note" id="gc-study-status"></p>');
 overlay.querySelector('#gc-study-submit').addEventListener('click',()=>{const selected=overlay.querySelector('input[name="study-practice-answer"]:checked');if(!selected){overlay.querySelector('#gc-study-status').textContent='Choose an answer first.';return}const next=score+(Number(selected.value)===q.correct?1:0);overlay.remove();if(index+1<VANGUARD_QUESTIONS.length){startVanguardPractice(index+1,next);return}state.studyPracticeAttempts=(Number(state.studyPracticeAttempts)||0)+1;state.studyPracticeBest=Math.max(Number(state.studyPracticeBest)||0,next);saveState();const result=expansionOverlay('gc-study-practice-result','Practice Complete','<p>You scored <strong>'+next+'/5</strong>.</p><p class="muted">'+(next>=4?'Excellent preparation. You reached the official passing threshold in practice.':'Review the lessons and try again. The official examination requires 4/5.')+'</p><div class="gc-exp-actions"><button class="button button-gold" id="gc-study-again">Try again</button><button class="button" id="gc-study-close">Return to Study</button></div>');result.querySelector('#gc-study-again').onclick=()=>{result.remove();startVanguardPractice()};result.querySelector('#gc-study-close').onclick=()=>{result.remove();renderStudy()};renderStudy()});
}
function expansionOverlay(id,title,body){let old=document.getElementById(id);if(old)old.remove();const el=document.createElement('div');el.id=id;el.className='gc-exp-overlay';el.innerHTML='<div class="gc-exp-card"><div class="eyebrow">GRAND CONCORDANCE COMMAND</div><h2>'+title+'</h2>'+body+'</div>';document.body.appendChild(el);return el}
const HUMAN_VARIANTS=['Hybrid','Mage','Knight','Ranger','Scholar'];
const CREATURE_SPECIES=[
 {id:'dragon',name:'Aetherwing Dragon',variant:'Aetherwing Dragon',desc:'A majestic sky-borne dragon with luminous scales and powerful wings.'},
 {id:'ember-dragon',name:'Ember Dragon',variant:'Ember Dragon',desc:'A fire-aligned dragon whose scales glow with contained heat.'},
 {id:'frost-dragon',name:'Frost Dragon',variant:'Frost Dragon',desc:'An ancient ice dragon adapted to frozen peaks and blizzards.'},
 {id:'verdant-dragon',name:'Verdant Dragon',variant:'Verdant Dragon',desc:'A guardian dragon bound to forests, roots, and living magic.'},
 {id:'storm-dragon',name:'Storm Dragon',variant:'Storm Dragon',desc:'A thunderous dragon that rides violent winds and lightning.'},
 {id:'phoenix',name:'Celestial Phoenix',variant:'Celestial Phoenix',desc:'A radiant bird of renewal, celestial flame, and rebirth.'},
 {id:'moon-phoenix',name:'Moon Phoenix',variant:'Moon Phoenix',desc:'A silver-feathered phoenix attuned to moonlight and dreams.'},
 {id:'griffon',name:'Griffin',variant:'Griffin',desc:'A noble magical guardian with eagle wings and a powerful leonine body.'},
 {id:'hippogriff',name:'Hippogriff',variant:'Hippogriff',desc:'A swift sky guardian known for loyalty and precise aerial movement.'},
 {id:'kitsune',name:'Kitsune',variant:'Kitsune',desc:'A fox spirit with illusion craft, clever instincts, and ancient wisdom.'},
 {id:'fox',name:'Celestial Fox',variant:'Celestial Fox',desc:'A star-touched fox spirit with luminous markings and uncanny senses.'},
 {id:'wolf',name:'Shadow Wolf',variant:'Shadow Wolf',desc:'A magical wolf that moves through dim light and tracks arcane traces.'},
 {id:'dire-wolf',name:'Dire Wolf',variant:'Dire Wolf',desc:'An enchanted great wolf with exceptional endurance and pack instincts.'},
 {id:'moon-stag',name:'Moon Stag',variant:'Moon Stag',desc:'A luminous forest guardian whose antlers gather moonlight.'},
 {id:'crystal-elk',name:'Crystal Elk',variant:'Crystal Elk',desc:'A rare spirit elk with mineral antlers and protective resonance.'},
 {id:'thunder-roc',name:'Thunder Roc',variant:'Thunder Roc',desc:'A colossal storm bird capable of riding the highest winds.'},
 {id:'basilisk',name:'Basilisk',variant:'Basilisk',desc:'An ancient scaled mystic whose gaze carries powerful arcane force.'},
 {id:'wyvern',name:'Wyvern',variant:'Wyvern',desc:'A swift two-legged draconic creature with a long tail and broad wings.'},
 {id:'drake',name:'Drake',variant:'Drake',desc:'A compact, heavily scaled dragonkin built for rugged terrain.'},
 {id:'serpent-wyrm',name:'Serpent Wyrm',variant:'Serpent Wyrm',desc:'A long-bodied wyrm that coils through ruins and deep caverns.'},
 {id:'leviathan',name:'Leviathan',variant:'Leviathan',desc:'A legendary deep-water giant with immense strength and tidal magic.'},
 {id:'siren',name:'Siren',variant:'Siren',desc:'An enchanted ocean being whose voice carries restorative and illusion magic.'},
 {id:'naga',name:'Naga',variant:'Naga',desc:'A wise serpentine guardian skilled in ancient rites and water magic.'},
 {id:'faerie',name:'Faerie',variant:'Faerie',desc:'A small but potent magical being attuned to glamour and wild places.'},
 {id:'dryad',name:'Dryad',variant:'Dryad',desc:'A woodland spirit connected to living trees and natural restoration.'},
 {id:'golem',name:'Golem',variant:'Golem',desc:'An awakened stone guardian shaped by runes and elemental force.'},
 {id:'stoneborn-giant',name:'Stoneborn Giant',variant:'Stoneborn Giant',desc:'An ancient giant formed from mountain stone and deep-earth magic.'},
 {id:'unicorn',name:'Unicorn',variant:'Unicorn',desc:'A sacred creature with restorative magic and a radiant horn.'},
 {id:'pegasus',name:'Pegasus',variant:'Pegasus',desc:'A winged celestial steed with graceful flight and swift movement.'},
 {id:'manticore',name:'Manticore',variant:'Manticore',desc:'A formidable magical beast with a lionlike body and a barbed tail.'}
];
const CHARACTER_SPECIALTIES=[
 ['Elemental Magic','Enhances elemental ability damage and control.'],
 ['Weapon Mastery','Improves weapon handling and close-combat effectiveness.'],
 ['Defensive Arts','Improves armour efficiency and damage reduction.'],
 ['Healing Arts','Improves healing and recovery between encounters.'],
 ['Scouting & Tactics','Improves reconnaissance and tactical decision-making.'],
 ['Tactician','Improves tactical choices and squad coordination.'],
 ['Scout','Improves exploration, hidden-route discovery, and scouting rewards.'],
 ['Gatherer','Improves resource yields and gathering efficiency.'],
 ['Arcanist','Improves magical research and arcane crafting.'],
 ['Guardian','Improves defensive performance and protection.']
];
const BANNER_COLORS=[['Red','#b53c42'],['Blue','#3475bd'],['Green','#39865d'],['Yellow','#c39a36'],['Purple','#7754a5'],['Gray','#aeb9c7'],['Black','#303641'],['White','#e6dfc9'],['Pink','#c36e8d'],['Teal','#328f91']];
const BANNER_INSIGNIA=['Dragon','Star','Crown','Oak','Phoenix'];
const BANNER_PATTERNS=['Chevron','Split field','Crossed lines','Radiant rays','Waves'];
const BANNER_SHAPES=['Standard','Pennant','Shield','Rounded','Swallowtail'];
const LINEAGE_STAT_PROFILES={
 human:{
  Hybrid:[100,100,100,100,100],Mage:[90,100,90,100,120],Knight:[120,100,120,85,85],Ranger:[95,100,90,120,95],Scholar:[90,90,95,95,125]
 },
 creature:{
  dragon:[110,115,110,95,105],'ember-dragon':[100,125,95,95,105],'frost-dragon':[115,105,125,80,100],'verdant-dragon':[115,95,110,95,115],'storm-dragon':[95,115,90,125,105],
  phoenix:[100,115,95,115,120],'moon-phoenix':[95,105,100,110,125],griffon:[110,110,105,105,95],hippogriff:[95,105,90,125,100],kitsune:[90,100,90,115,125],fox:[90,95,90,125,110],
  wolf:[110,110,105,115,85],'dire-wolf':[120,110,115,100,80],'moon-stag':[105,95,110,105,120],'crystal-elk':[115,90,125,90,110],'thunder-roc':[105,120,95,125,100],
  basilisk:[115,115,125,85,100],wyvern:[95,120,95,125,95],drake:[125,105,125,80,85],'serpent-wyrm':[105,110,100,95,120],leviathan:[130,120,120,70,110],
  siren:[95,95,90,110,125],naga:[105,100,105,95,120],faerie:[80,95,85,125,125],dryad:[105,90,110,90,125],golem:[130,105,130,65,90],
  'stoneborn-giant':[130,115,125,65,85],unicorn:[100,100,95,110,125],pegasus:[95,100,90,130,105],manticore:[115,125,110,100,90]
 }
};
const LINEAGE_STAT_LABELS=['Vitality','Power','Defence','Speed','Resource Efficiency'];
function gcBalanceLineageProfile(profile,budget=525){
 const source=Array.isArray(profile)?profile.map(value=>Math.max(0,Number(value)||0)):[];
 const total=source.reduce((sum,value)=>sum+value,0);
 if(!total)return [105,105,105,105,105];
 const exact=source.map(value=>value*budget/total);
 const balanced=exact.map(Math.floor);
 let remaining=budget-balanced.reduce((sum,value)=>sum+value,0);
 const order=exact.map((value,index)=>({index,remainder:value-balanced[index]})).sort((a,b)=>b.remainder-a.remainder);
 for(let index=0;index<remaining;index++)balanced[order[index%order.length].index]++;
 return balanced;
}
async function beginCharacterCreation(){
 const view=document.getElementById('view-character-creation');
 if(!view){toast('Character creation screen is unavailable.');return}
 document.body.classList.add('gc-character-creation-active');
 window.showView('character-creation');
 let savedProfile={};
 try{savedProfile=(await cloudRequest('/api/v3/onboarding/profile')).profile||{}}
 catch(error){toast(error.message||'Your saved character setup could not be loaded. Please retry.');return}
 const archetypes=[
  {id:'human-berserker',label:'Human Berserker',lineage:'Human',role:'Vanguard',variant:'Knight',stats:[125,125,110,80,85],desc:'A relentless close-combat fighter who breaks enemy formations.'},
  {id:'human-bowman',label:'Human Bowman',lineage:'Human',role:'Marksman',variant:'Ranger',stats:[95,105,95,130,100],desc:'A precise ranged specialist who controls the field from a distance.'},
  {id:'human-sorcerer',label:'Human Sorcerer',lineage:'Human',role:'Arcanist',variant:'Mage',stats:[90,130,90,90,125],desc:'A versatile spellcaster who channels elemental forces.'},
  {id:'elven-ranger',label:'Elven Ranger',lineage:'Elf',role:'Pathfinder',variant:'Ranger',stats:[100,110,95,125,95],desc:'An agile woodland scout skilled in ranged combat and exploration.'},
  {id:'elven-mage',label:'Elven Mage',lineage:'Elf',role:'Spellweaver',variant:'Mage',stats:[90,115,95,100,125],desc:'An elven scholar who shapes precise and powerful magic.'},
  {id:'elven-healer',label:'Elven Healer',lineage:'Elf',role:'Restorer',variant:'Scholar',stats:[105,95,105,95,125],desc:'A life-attuned protector who restores allies and counters harmful effects.'}
 ];
 const colors=[['Red','#b53c42'],['Blue','#3475bd'],['Green','#39865d'],['Gold','#c39a36'],['Purple','#7754a5'],['Silver','#aeb9c7'],['Black','#303641'],['Ivory','#e6dfc9'],['Rose','#c36e8d'],['Teal','#328f91']];
 const patterns=['None','Stripe','Rune','Leaf','Chevron'];
 const shapes=['Shield','Classic','Cut'];
 const optionList=(items,value)=>items.map(item=>'<option value="'+item[1]+'" '+(item[1]===value?'selected':'')+'>'+item[0]+'</option>').join('');
 let step=['main-character','account-banner','starter-companion'].includes(savedProfile.stage)?savedProfile.stage:'main-character';
 const profile={...savedProfile};
 const character=profile.mainCharacter||{};
 const banner=profile.accountBanner||{};
 const companion=profile.starterCompanion||{};
 if(character.name&&banner.shape&&companion.name&&!state.character.characterCreated){
  const restored=archetypes.find(x=>x.id===character.archetype)||archetypes[0];
  state.character={...state.character,name:character.name,race:character.lineage,species:character.lineage.toLowerCase(),kind:'Human',variant:restored.variant,humanVariant:restored.variant,archetype:character.archetype,gender:character.gender,primaryColor:character.primaryColor,pattern:character.pattern,banner:{...banner},starterCompanion:{...companion},branch:'',branchId:'',specialty:restored.role,rank:50,merit:0,missions:0,successfulMissions:0,characterCreated:true,branchChosen:false,appearance:{primaryColor:character.primaryColor,pattern:character.pattern,banner:{...banner}}};
  state.starterCompanion={...companion};saveState();document.body.classList.remove('gc-character-creation-active');beginBranchSelection();return;
 }
 const render=()=>{
  if(step!=='main-character')window.gc3dDisposeOnboardingPreview?.();
  const headings={
   'main-character':['01 · YOUR MAIN CHARACTER','Create Your Character','Choose the hero whose story you will lead through the Seven Realms.'],
   'account-banner':['02 · YOUR ACCOUNT BANNER','Design Your Banner','Create the insignia that represents your account.'],
   'starter-companion':['03 · YOUR FIRST COMPANION','Choose Your Companion','Create a loyal companion who will grow alongside your main character.']
  };
  const heading=headings[step];
  let form='';
  if(step==='main-character'){
   const selected=character.archetype||'human-berserker';
   const selectedArchetype=archetypes.find(x=>x.id===selected)||archetypes[0];
   form='<section class="gc-character-create-panel"><div class="eyebrow">CHARACTER IDENTITY</div><label class="gc-field">Character name<input name="name" minlength="2" maxlength="24" required value="'+escapeHtml(character.name||'')+'" placeholder="Enter your character name"></label><label class="gc-field">Archetype<select name="archetype">'+archetypes.map(x=>'<option value="'+x.id+'" '+(x.id===selected?'selected':'')+'>'+x.label+'</option>').join('')+'</select></label><label class="gc-field">Character presentation<select name="gender"><option value="male" '+((character.gender||'male')==='male'?'selected':'')+'>Male</option><option value="female" '+(character.gender==='female'?'selected':'')+'>Female</option></select></label><label class="gc-field">Primary colour<select name="primaryColor">'+optionList(colors,character.primaryColor||'#3475bd')+'</select></label><label class="gc-field">Optional pattern<select name="pattern">'+patterns.map(x=>'<option value="'+x.toLowerCase()+'" '+((character.pattern||'none')===x.toLowerCase()?'selected':'')+'>'+x+'</option>').join('')+'</select></label><div class="gc-character-preview-card"><canvas id="gc-onboarding-3d-canvas" class="gc-onboarding-3d-canvas" aria-label="Rotating 3D character preview"></canvas><div class="gc-character-preview-art" id="gc-starter-preview" role="img" aria-label="'+selectedArchetype.label+' preview" hidden></div><div class="gc-character-preview-copy"><strong id="gc-starter-preview-name">'+selectedArchetype.label+'</strong><p id="gc-starter-preview-description">'+selectedArchetype.desc+'</p><small id="gc-starter-preview-meta">'+selectedArchetype.lineage+' · '+selectedArchetype.role+'</small></div></div><div id="gc-starter-stats" class="gc-starter-stats" aria-label="Starting character attributes"></div><p class="gc-exp-note">Six starter archetypes are available. Other magical creature lineages remain part of the wider world and collection systems; they are not removed.</p></section>';
  }else if(step==='account-banner'){
   form='<section class="gc-character-create-panel"><div class="eyebrow">ACCOUNT INSIGNIA</div><div class="gc-banner-preview" id="gc-onboarding-banner-preview" data-pattern="Chevron" data-shape="'+(banner.shape||'shield')+'" style="--banner:'+(banner.color||'#3475bd')+'"><span>✦</span></div><label class="gc-field">Banner shape<select name="shape">'+shapes.map(x=>'<option value="'+x.toLowerCase()+'" '+((banner.shape||'shield')===x.toLowerCase()?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label class="gc-field">Main colour<select name="color">'+optionList(colors,banner.color||'#3475bd')+'</select></label><label class="gc-field">Trim colour<select name="trimColor">'+optionList(colors,banner.trimColor||'#e6dfc9')+'</select></label><p class="gc-exp-note">Your banner automatically displays your account identity, faction and World Rank. Editing unlocks again at World Rank 10.</p></section>';
  }else{
   form='<section class="gc-character-create-panel"><div class="eyebrow">COMPANION IDENTITY</div><label class="gc-field">Companion type<select name="type"><option value="dog" '+((companion.type||'dog')==='dog'?'selected':'')+'>Dog</option><option value="cat" '+(companion.type==='cat'?'selected':'')+'>Cat</option><option value="bird" '+(companion.type==='bird'?'selected':'')+'>Bird</option></select></label><label class="gc-field">Bird variant<select name="variant"><option value="classic" '+((companion.variant||'classic')==='classic'?'selected':'')+'>Classic bird</option><option value="raven" '+(companion.variant==='raven'?'selected':'')+'>Raven</option></select></label><label class="gc-field">Companion name<input name="name" minlength="1" maxlength="20" required value="'+escapeHtml(companion.name||'')+'" placeholder="Name your companion"></label><label class="gc-field">Specialty<select name="specialty"><option '+((companion.specialty||'Power')==='Power'?'selected':'')+'>Power</option><option '+(companion.specialty==='Defence'?'selected':'')+'>Defence</option><option '+(companion.specialty==='Health'?'selected':'')+'>Health</option></select></label><label class="gc-field">Primary colour<select name="primaryColor">'+optionList(colors,companion.primaryColor||'#39865d')+'</select></label><label class="gc-field">Optional pattern<select name="pattern">'+patterns.map(x=>'<option value="'+x.toLowerCase()+'" '+((companion.pattern||'none')===x.toLowerCase()?'selected':'')+'>'+x+'</option>').join('')+'</select></label><div class="gc-character-preview-card"><div class="gc-character-preview-art" role="img" aria-label="Starter companion preview">'+(companion.type==='cat'?'🐈':companion.type==='bird'?'🪶':'🐕')+'</div><div class="gc-character-preview-copy"><strong>First Companion</strong><p>Permanent account companion · 7-star potential</p><small>+5% '+escapeHtml(companion.specialty||'Power')+' specialty</small></div></div><p class="gc-exp-note">Companion editing and switching unlock at World Rank 20. The wider banner collection and companion systems remain available later.</p></section>';
  }
  view.innerHTML='<div class="gc-character-standalone-shell"><div class="gc-character-standalone-heading"><div class="eyebrow">THE GRAND CONCORDANCE · FIRST JOURNEY</div><h1>'+heading[1]+'</h1><p>'+heading[2]+'</p><div class="gc-onboarding-stepper" aria-label="Character setup progress"><span class="'+(step==='main-character'?'is-active':'is-complete')+'">Character</span><span class="'+(step==='account-banner'?'is-active':step==='starter-companion'?'is-complete':'')+'">Banner</span><span class="'+(step==='starter-companion'?'is-active':'')+'">Companion</span></div></div><form id="gc-opening-step-form" class="gc-character-standalone-form">'+form+'<div class="gc-character-standalone-actions"><button class="button button-gold" type="submit">'+(step==='starter-companion'?'Complete setup and choose your faction':'Save and continue')+'</button></div></form></div>';
  if(step==='main-character'){
   const formEl=view.querySelector('#gc-opening-step-form');
   const updatePreview=()=>{
    const archetype=archetypes.find(x=>x.id===formEl.elements.archetype.value)||archetypes[0];
    const art=view.querySelector('#gc-starter-preview'),name=view.querySelector('#gc-starter-preview-name'),description=view.querySelector('#gc-starter-preview-description'),meta=view.querySelector('#gc-starter-preview-meta');
    name.textContent=archetype.label;description.textContent=archetype.desc;meta.textContent=archetype.lineage+' · '+archetype.role;
    const index=HUMAN_VARIANTS.indexOf(archetype.variant),column=Math.max(0,index)%7,row=Math.floor(Math.max(0,index)/7);
    art.style.backgroundPosition=(column/6*100)+'% '+(row/4*100)+'%';
    const rawProfile=archetype.stats,profile=gcBalanceLineageProfile(rawProfile);
    const statRoot=view.querySelector('#gc-starter-stats');
    if(statRoot)statRoot.innerHTML=LINEAGE_STAT_LABELS.map((label,index)=>'<div class="gc-starter-stat"><span>'+label+'</span><b>'+profile[index]+'</b></div>').join('')+'<div class="gc-starter-stat-total"><span>Balanced starting stat budget</span><b>'+profile.reduce((sum,value)=>sum+value,0)+'</b></div>';
    art.style.filter='drop-shadow(0 8px 12px #0008) saturate(1.15)';
    art.dataset.gender=formEl.elements.gender.value;
    art.style.setProperty('--character-accent',formEl.elements.primaryColor.value);
    art.style.outline='2px solid '+formEl.elements.primaryColor.value;
    art.style.outlineOffset='4px';
    art.setAttribute('aria-label',archetype.label+' '+formEl.elements.gender.value+' preview');
    const canvas=view.querySelector('#gc-onboarding-3d-canvas');
    if(canvas&&window.gc3dCreateCharacterPreview){
     window.gc3dCreateCharacterPreview(canvas,{archetype:archetype.id,gender:formEl.elements.gender.value,primaryColor:formEl.elements.primaryColor.value}).then(ok=>{canvas.hidden=!ok;art.hidden=!!ok});
    }else if(canvas){canvas.hidden=true;art.hidden=false}
   };
   ['archetype','gender','primaryColor'].forEach(name=>formEl.elements[name].addEventListener('change',updatePreview));
   updatePreview();
  }
  if(step==='account-banner'){
   const formEl=view.querySelector('#gc-opening-step-form'),preview=view.querySelector('#gc-onboarding-banner-preview');
   const update=()=>{preview.style.setProperty('--banner',formEl.elements.color.value);preview.dataset.shape=formEl.elements.shape.value;preview.style.setProperty('--banner-trim',formEl.elements.trimColor.value)};
   ['shape','color','trimColor'].forEach(name=>formEl.elements[name].addEventListener('change',update));update();
  }
  if(step==='starter-companion'){
   const formEl=view.querySelector('#gc-opening-step-form'),type=formEl.elements.type,variant=formEl.elements.variant;
   const sync=()=>{variant.disabled=type.value!=='bird';if(type.value!=='bird')variant.value='classic';};
   type.addEventListener('change',sync);sync();
  }
  view.querySelector('#gc-opening-step-form').addEventListener('submit',async event=>{
   event.preventDefault();
   const formEl=event.currentTarget,button=formEl.querySelector('button[type="submit"]');
   button.disabled=true;button.textContent='Saving…';
   try{
    let data,request;
    if(step==='main-character'){
     data={name:String(formEl.elements.name.value||'').trim(),archetype:formEl.elements.archetype.value,gender:formEl.elements.gender.value,primaryColor:formEl.elements.primaryColor.value,pattern:formEl.elements.pattern.value};
    }else if(step==='account-banner'){
     data={shape:formEl.elements.shape.value,color:formEl.elements.color.value,trimColor:formEl.elements.trimColor.value};
    }else{
     data={type:formEl.elements.type.value,variant:formEl.elements.variant.value,name:String(formEl.elements.name.value||'').trim(),specialty:formEl.elements.specialty.value,primaryColor:formEl.elements.primaryColor.value,pattern:formEl.elements.pattern.value};
    }
    request=await cloudRequest('/api/v3/onboarding/profile',{method:'POST',body:JSON.stringify({step,data})});
    Object.assign(profile,request.profile||{});
    if(step==='main-character'){
     const saved=profile.mainCharacter;
     const archetype=archetypes.find(x=>x.id===saved.archetype)||archetypes[0];
     const lineage=saved.lineage||archetype.lineage;
     state.character={...state.character,name:saved.name,race:lineage,species:lineage.toLowerCase(),kind:'Human',variant:archetype.variant,humanVariant:archetype.variant,archetype:saved.archetype,gender:saved.gender,primaryColor:saved.primaryColor,pattern:saved.pattern,branch:'',branchId:'',specialty:archetype.role,rank:50,merit:0,missions:0,successfulMissions:0,characterCreated:false,branchChosen:false,vanguardExamPassed:false,vanguardLocked:false,appearance:{...(state.character.appearance||{}),primaryColor:saved.primaryColor,pattern:saved.pattern}};
     state.discovered=['aether'];state.completed=[];state.accepted=['q1'];state.inventory=[];state.stats={battles:0,wins:0,explored:1};state.activity=['Character '+saved.name+' was created and registered with Grand Military Command.'];
     step='account-banner';
    }else if(step==='account-banner'){
     state.character.banner={shape:profile.accountBanner.shape,color:profile.accountBanner.color,trimColor:profile.accountBanner.trimColor};
     state.character.appearance={...(state.character.appearance||{}),banner:state.character.banner};
     step='starter-companion';
    }else{
     state.starterCompanion=profile.starterCompanion;
     state.character.starterCompanion=profile.starterCompanion;
     state.character.characterCreated=true;
     document.body.classList.remove('gc-character-creation-active');
     saveState();renderAll();beginBranchSelection();return;
    }
    saveState();renderAll();render();
   }catch(error){
    toast(error.message||'Your setup could not be saved. Please try again.');
    button.disabled=false;button.textContent=step==='starter-companion'?'Complete setup and choose your faction':'Save and continue';
   }
  });
 };
 if(step==='faction-selection'||step==='branch-selection'||step==='academy'||step==='complete'){
  if(state.character.characterCreated){document.body.classList.remove('gc-character-creation-active');beginBranchSelection();return}
  step='main-character';
 }
 render();
}
function updateVanguardLockout(){const c=state.character;if(!c.vanguardExamPassed&&Number(c.rank)<=47)c.vanguardLocked=true}
async function persistV3OnboardingStage(stage){
 if(!state.v3Identity?.selected){
  const current=await cloudRequest('/api/v3/identity');
  state.v3Identity=current.identity;
  if(!current.identity?.selected)return null;
 }
 if(state.v3Identity.stage===stage)return state.v3Identity;
 const result=await cloudRequest('/api/v3/identity/stage',{method:'POST',body:JSON.stringify({stage})});
 state.v3Identity=result.identity;
 return result.identity;
}
async function resumeV3Onboarding(identity){
 const branchIds={'Terrafort Legion':'terrafort','Naval Defence':'naval','Aerial Defence':'aerial','Dreadmarch Covenant':'dreadmarch','Abyssal Dominion':'abyssal','Ebonwing Host':'ebonwing'};
 state.v3Identity=identity;
 state.character.campaign=identity.campaign;
 state.character.branch=identity.branch;
 state.character.branchId=branchIds[identity.branch]||'';
 state.character.branchChosen=true;
 if(!state.character.commander)assignBranchCommander();
 saveState();gcApplyV2BackdropTheme(new Date());gcSyncBranchMusic();renderAll();
 let openingProfile=null;
 try{openingProfile=(await cloudRequest('/api/v3/onboarding/profile')).profile||null}catch{}
 if(openingProfile?.coMainCharacter){
  state.coMainCharacter=openingProfile.coMainCharacter;
  if(state.character.commander&&openingProfile.commanderPersonality){
   const personality=openingProfile.commanderPersonality;
   const descriptions={
    supportive:'Supportive — encourages growth, offers practical guidance and helps the unit recover from setbacks.',
    strict:'Strict — expects discipline, preparation and accountability in every operation.',
    'excellence-focused':'Excellence-focused — sets demanding standards and rewards careful mastery and outstanding performance.'
   };
   state.character.commander.personalityType=personality;
   state.character.commander.personality=descriptions[personality]||state.character.commander.personality;
   state.character.commander.relationship=50;
  }
  saveState();
 }
 let stage=identity.stage;
 if(stage==='commander-introduction'){
  if(openingProfile?.coMainCharacter){
   showCoMainIntroduction(async()=>{try{const next=await persistV3OnboardingStage('welcome-letter');showCommanderWelcome(()=>beginTutorialChoice())}catch(error){toast(error.message||'Your introduction could not be saved.')}});
   return;
  }
  stage=(await persistV3OnboardingStage('welcome-letter')).stage;
 }
 if(stage==='welcome-letter')showCommanderWelcome(()=>beginTutorialChoice());
 else if(stage==='commander-tour')showTutorial(0);
 else if(stage==='academy')window.gcV2RequireAcademy?.(state.character.branch,state.character.commander);
}
async function beginBranchSelection(){
 if(gcBranchSelectionLoading||gcBranchSelectionOpen)return;
 gcBranchSelectionLoading=true;
 let current;
 try{
  current=await cloudRequest('/api/v3/identity');
 }catch(error){
  gcBranchSelectionLoading=false;
  toast(error.message||'Your account identity could not be loaded. Please retry.');
  return;
 }
 if(current.identity?.selected){
  gcBranchSelectionLoading=false;
  await resumeV3Onboarding(current.identity);
  return;
 }
 gcBranchSelectionLoading=false;
 updateVanguardLockout();
 const campaigns={
  light:{label:'Light Campaign',purpose:'Protect the Seven Realms',symbol:'☀',branches:[
   {id:'terrafort',name:'Terrafort Legion',domain:'Land defence',desc:'Defend settlements, armies, roads, and fortified borders.'},
   {id:'naval',name:'Naval Defence',domain:'Sea and underwater defence',desc:'Guard ocean kingdoms, sea lanes, harbours, and submerged frontiers.'},
   {id:'aerial',name:'Aerial Defence',domain:'Air and sky defence',desc:'Protect the skies, mountain routes, and aerial settlements.'}
  ]},
  dark:{label:'Dark Campaign',purpose:'Conquer the Seven Realms',symbol:'☾',branches:[
   {id:'dreadmarch',name:'Dreadmarch Covenant',domain:'Land conquest',desc:'A disciplined war covenant built around siegecraft, occupation, and control of the great roads.'},
   {id:'abyssal',name:'Abyssal Dominion',domain:'Sea and deep-water conquest',desc:'A maritime power that commands trench-forts, leviathan routes, and the kingdoms beneath the waves.'},
   {id:'ebonwing',name:'Ebonwing Host',domain:'Aerial supremacy',desc:'A shadowed sky-host that uses reconnaissance, storm routes, and swift aerial campaigns.'}
  ]}
 };
 const completeSelection=async(campaign,branch)=>{
  try{
   let saved;
   try{
    saved=await cloudRequest('/api/v3/identity/selection',{method:'POST',body:JSON.stringify({campaign,branch:branch.name})});
   }catch(selectionError){
    const current=await cloudRequest('/api/v3/identity');
    if(!current.identity?.selected||current.identity.campaign!==campaign||current.identity.branch!==branch.name)throw selectionError;
    saved=current;
   }
   state.character.campaign=campaign;state.character.branch=branch.name;state.character.branchId=branch.id;state.character.branchChosen=true;state.v3Identity=saved.identity;
   if(!state.activity.some(item=>item.includes('enlisted in the '+branch.name)))state.activity.unshift('Joined the '+campaign.toUpperCase()+' campaign and enlisted in the '+branch.name+'.');
   assignBranchCommander();
   const identity=saved.identity;
   state.v3Identity=identity;
   saveState();overlay.remove();gcBranchSelectionOpen=false;gcApplyV2BackdropTheme(new Date());gcSyncBranchMusic();renderAll();
   await resumeV3Onboarding(identity);
  }catch(error){
   toast(error.message||'Your campaign selection could not be saved. Please try again.');
  }
 };
 const overlay=expansionOverlay('gc-branch-choice','Choose Your Campaign','<p class="muted">Your campaign shapes the story, allies, commanders, military identity, and the future of the Seven Realms. This decision is recorded to your account.</p><div class="gc-branch-grid gc-campaign-grid">'+Object.entries(campaigns).map(([id,c])=>'<button class="gc-branch-card gc-campaign-card" data-campaign="'+id+'"><span>'+c.symbol+'</span><strong>'+c.label+'</strong><small>'+c.purpose+'</small><p>'+(id==='light'?'Stand with the defenders and protect the people and realms.':'Join the conquering powers and reshape the realms under your command.')+'</p></button>').join('')+'</div><p class="gc-exp-note">Each campaign has three distinct starting branches. The specialist fourth branch is a later mid-game unlock.</p>');
 gcBranchSelectionOpen=true;
 gcBranchSelectionLoading=false;
 overlay.querySelectorAll('[data-campaign]').forEach(button=>button.addEventListener('click',()=>{
  const campaign=button.dataset.campaign,definition=campaigns[campaign];
  const content=overlay.querySelector('.gc-exp-card');
  content.innerHTML='<div class="eyebrow">GRAND CONCORDANCE COMMAND</div><h2>'+definition.label+' · Choose Your Branch</h2><p class="muted">'+definition.purpose+'. Choose one starting branch; the other branches remain part of your campaign world.</p><div class="gc-branch-grid">'+definition.branches.map(branch=>'<button class="gc-branch-card" data-selected-branch="'+branch.id+'"><span>'+(branch.id==='terrafort'?'⚔':branch.id==='naval'?'⚓':branch.id==='aerial'?'翼':branch.id==='dreadmarch'?'♜':branch.id==='abyssal'?'≈':'☾')+'</span><strong>'+branch.name+'</strong><small>'+branch.domain+'</small><p>'+branch.desc+'</p></button>').join('')+'</div><button class="button" id="gc-campaign-back" type="button">Back to campaign choice</button>';
  content.querySelector('#gc-campaign-back').onclick=()=>{overlay.remove();gcBranchSelectionOpen=false;beginBranchSelection()};
  content.querySelectorAll('[data-selected-branch]').forEach(card=>card.addEventListener('click',()=>{const branch=definition.branches.find(x=>x.id===card.dataset.selectedBranch);if(branch)completeSelection(campaign,branch)}));
 }));
}
function runVanguardExam(index,score){
 updateVanguardLockout();if(state.character.vanguardLocked&&!state.character.vanguardExamPassed){toast('The Vanguard Corps examination is locked after reaching Rank 47.');return}
 const q=VANGUARD_QUESTIONS[index];
 const choices=q.a.map((a,i)=>'<label class="gc-answer"><input type="radio" name="vanguard-answer" value="'+i+'"> '+a+'</label>').join('');
 const overlay=expansionOverlay('gc-vanguard-exam','Vanguard Corps Entrance Examination','<p class="muted">Question '+(index+1)+' of '+VANGUARD_QUESTIONS.length+'. You must score at least 4 out of 5.</p><h3>'+q.q+'</h3><div class="gc-answer-list">'+choices+'</div><button class="button button-gold" id="gc-exam-submit">Submit answer</button><p class="gc-exp-note" id="gc-exam-status"></p>');
 overlay.querySelector('#gc-exam-submit').addEventListener('click',()=>{const selected=overlay.querySelector('input[name="vanguard-answer"]:checked');if(!selected){overlay.querySelector('#gc-exam-status').textContent='Choose an answer first.';return}const nextScore=score+(Number(selected.value)===q.correct?1:0);overlay.remove();if(index+1<VANGUARD_QUESTIONS.length){runVanguardExam(index+1,nextScore);return}if(nextScore>=4){state.character.branch='Concordant Vanguard Corps';state.character.branchId='vanguard';state.character.branchChosen=true;state.character.vanguardExamPassed=true;state.character.vanguardLocked=false;state.character.merit+=10;state.activity.unshift('Passed the Concordant Vanguard Corps entrance examination and enlisted.');saveState();renderAll();if(state.presentation?.sound)gcStartAmbientAudio();toast('Vanguard examination passed! +10 Merit Marks');assignBranchCommander();showCommanderWelcome(beginTutorialChoice)}else{const retry=expansionOverlay('gc-vanguard-result','Examination Not Passed','<p>You scored '+nextScore+'/5. The Vanguard Corps requires 4/5. You may try again or select another branch.</p><div class="gc-exp-actions"><button class="button button-gold" id="gc-retry">Retry examination</button><button class="button" id="gc-other">Choose another branch</button></div>');retry.querySelector('#gc-retry').onclick=()=>{retry.remove();runVanguardExam(0,0)};retry.querySelector('#gc-other').onclick=()=>{retry.remove();beginBranchSelection()}}});
}
function beginTutorialChoice(){
 const overlay=expansionOverlay('gc-tutorial-choice','Would you like a commander tour?','<p class="muted">Take an optional guided tour of the command hall, realm map, service record, missions, and field systems. You can skip it and begin the Academy.</p><div class="gc-exp-actions"><button class="button button-gold" id="gc-tutorial-yes">Begin guided tour</button><button class="button" id="gc-tutorial-no">Skip tour</button></div>');
 overlay.querySelector('#gc-tutorial-yes').onclick=async()=>{try{await persistV3OnboardingStage('commander-tour');state.tutorialCompleted=false;saveState();overlay.remove();showTutorial(0)}catch(error){toast(error.message)}};
 overlay.querySelector('#gc-tutorial-no').onclick=async()=>{try{await persistV3OnboardingStage('academy');state.tutorialCompleted=true;saveState();overlay.remove();window.gcV2RequireAcademy?.(state.character.branch,state.character.commander);toast('Tour skipped. Your Academy awaits, Commander.')}catch(error){toast(error.message)}};
}
const TUTORIAL_STEPS=[
 ['Command Hall','Your Command Hall shows your rank, Merit Marks, active assignments, and recent field reports.','dashboard'],
 ['Seven Realms','Select a realm on the map, review its destinations, and explore locations that your rank permits.','world'],
 ['Military Career','Your service record tracks your branch, rank, training, merit, and promotion eligibility.','career'],
 ['Missions & Quests','Accept assignments, complete their objectives, and turn them in for Merit Marks.','quests'],
 ['Combat & Magic','Train in the Combat Arena and use elemental spells by spending mana.','combat'],
 ['Inventory','Review the equipment, supplies, and collectibles earned during your service.','inventory']
];
function closeCommanderTour(){
 document.querySelectorAll('.gc-tour-highlight').forEach(element=>element.classList.remove('gc-tour-highlight'));
 document.getElementById('gc-tour-guide')?.remove();
}
async function finishCommanderTour(){
 try{
  await persistV3OnboardingStage('academy');
  state.tutorialCompleted=true;saveState();closeCommanderTour();
  window.gcV2RequireAcademy?.(state.character.branch,state.character.commander);
  toast('Commander tour completed. Your Academy awaits.');
 }catch(error){toast(error.message)}
}
function showTutorial(step){
 const entry=TUTORIAL_STEPS[step];if(!entry)return finishCommanderTour();
 closeCommanderTour();
 window.showView(entry[2]);
 const target=document.getElementById('view-'+entry[2]);
 target?.classList.add('gc-tour-highlight');
 target?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 const guide=document.createElement('aside');guide.id='gc-tour-guide';guide.className='gc-tour-guide';
 guide.setAttribute('aria-live','polite');guide.setAttribute('aria-label','Optional commander tour');
 guide.innerHTML='<div class="eyebrow">OPTIONAL COMMANDER TOUR · '+(step+1)+' / '+TUTORIAL_STEPS.length+'</div><h3>'+entry[0]+'</h3><p>'+entry[1]+'</p><div class="gc-tour-actions"><button class="button" id="gc-tour-skip" type="button">Skip tour</button><button class="button button-gold" id="gc-tour-next" type="button">'+(step===TUTORIAL_STEPS.length-1?'Finish tour':'Next screen')+'</button></div>';
 document.body.appendChild(guide);
 guide.querySelector('#gc-tour-skip').onclick=finishCommanderTour;
 guide.querySelector('#gc-tour-next').onclick=()=>{if(step+1<TUTORIAL_STEPS.length)showTutorial(step+1);else finishCommanderTour()};
}
function promotionCost(){return 20+(50-state.character.rank)*15}
const PROMOTION_QUESTIONS=[
 {q:'What is the purpose of Merit Marks?',a:['To record earned service and advancement','To replace all training','To purchase ranks directly'],c:0},
 {q:'What should a commander do before entering a restricted realm?',a:['Ignore its restrictions','Meet its rank and mission requirements','Enter without preparation'],c:1},
 {q:'What is the best response to an unexpected attack?',a:['Assess, coordinate, and protect civilians','Abandon all posts','Act without communicating'],c:0},
 {q:'Why is training required for promotion?',a:['To demonstrate readiness and discipline','It is only ceremonial','It replaces field service'],c:0},
 {q:'What supports a promotion recommendation?',a:['Merit, training, missions, and conduct','Only a character name','Random chance alone'],c:0}
];
function startPromotionTrial(){
 const c=state.character, cost=promotionCost(), trainingNeeded=1+Math.floor((50-c.rank)/5), missionsNeeded=1+Math.floor((50-c.rank)/8);
 if(c.rank<=1){toast('You already hold the highest rank.');return}
 if(c.merit<cost){toast('You need '+cost+' Merit Marks for this promotion.');return}
 if(state.stats.battles<trainingNeeded){toast('Complete '+trainingNeeded+' training bouts before applying.');return}
 if(c.successfulMissions<missionsNeeded){toast('Complete '+missionsNeeded+' missions before applying.');return}
 runPromotionTrial(0,0);
}
function runPromotionTrial(index,score){
 const q=PROMOTION_QUESTIONS[index],choices=q.a.map((a,i)=>'<label class="gc-answer"><input type="radio" name="promotion-answer" value="'+i+'"> '+a+'</label>').join('');
 const overlay=expansionOverlay('gc-promotion-exam','Ascension Trial','<p class="muted">Promotion assessment · Question '+(index+1)+' of 5. Pass mark: 80%.</p><h3>'+q.q+'</h3><div class="gc-answer-list">'+choices+'</div><button class="button button-gold" id="gc-promotion-submit">Submit answer</button>');
 overlay.querySelector('#gc-promotion-submit').onclick=()=>{const selected=overlay.querySelector('input[name="promotion-answer"]:checked');if(!selected){toast('Choose an answer first.');return}const result=score+(Number(selected.value)===q.c?1:0);overlay.remove();if(index<4){runPromotionTrial(index+1,result);return}if(result>=4){const c=state.character,old=c.rank;c.merit-=promotionCost();c.rank--;c.promotions=(c.promotions||0)+1;const commanderReleased=releaseCommanderAtRank15(old,c.rank);updateVanguardLockout();if(c.vanguardLocked)state.activity.unshift('The Concordant Vanguard Corps entrance window closed when Rank 47 was reached.');state.activity.unshift('Passed the Ascension Trial and advanced from Rank '+old+' to Rank '+c.rank+'.');saveState();renderAll();if(commanderReleased)toast('Rank 15 reached. Your commander has stepped aside as you begin your own command path.');else toast('Promotion approved! You are now Rank '+c.rank+'.')}else{toast('Ascension Trial not passed ('+result+'/5). Train and try again.')}};
}
function ensureWorldEvent(){
 if(!state.worldEvent||Date.now()-(state.worldEvent.createdAt||0)>30*60*1000){
  const events=[
   {type:'Emergency',title:'Border Outpost Under Attack',desc:'A remote outpost has reported an incoming assault. Organize a rapid response and secure the area.',reward:12,icon:'⚔'},
   {type:'Rescue',title:'Civilians Require Evacuation',desc:'A sudden hazard threatens a settlement. Coordinate an evacuation and protect the residents.',reward:10,icon:'✦'},
   {type:'Naval Alert',title:'Trade Convoy Missing',desc:'A maritime convoy has missed its scheduled arrival. Investigate the route and report its location.',reward:11,icon:'⚓'},
   {type:'Aerial Alert',title:'Unidentified Dragon Sighting',desc:'Scouts have spotted an unknown dragon near an aerial trade route. Investigate without provoking it.',reward:13,icon:'翼'},
   {type:'Quest',title:'Missing Patrol',desc:'A patrol has failed to report from the frontier. Search the last known route and bring the team home.',reward:9,icon:'⌖'},
   {type:'Dungeon',title:'Ancient Seal Disturbance',desc:'A sealed dungeon has begun to resonate. Secure the entrance and record the disturbance.',reward:15,icon:'⌑'}
  ];
  state.worldEvent={...events[Math.floor(Math.random()*events.length)],createdAt:Date.now(),completed:false,id:'event-'+Date.now()};
  saveState();
 }
}
function completeWorldEvent(){
 ensureWorldEvent();if(state.worldEvent.completed){toast('This event is already complete.');return}
 state.worldEvent.completed=true;state.character.merit+=state.worldEvent.reward;state.character.successfulMissions++;state.character.missions++;state.activity.unshift('Resolved world event: '+state.worldEvent.title+'. Earned '+state.worldEvent.reward+' Merit Marks.');saveState();renderAll();toast('World event resolved! +'+state.worldEvent.reward+' Merit Marks');
}
function addExpansionPanels(){
 const dashboard=document.getElementById('view-dashboard');
  if(dashboard&&!document.getElementById('gc-commander-panel'))dashboard.insertAdjacentHTML('beforeend','<div class="panel gc-commander-panel" id="gc-commander-panel"><div class="eyebrow">COMMANDER & BRANCH CORRESPONDENCE</div><div id="gc-commander-content"></div></div>');
 if(dashboard&&!document.getElementById('gc-world-event'))dashboard.insertAdjacentHTML('beforeend','<div class="panel gc-event-panel" id="gc-world-event"><div class="panel-heading"><div><div class="eyebrow">LIVE WORLD EVENT</div><h3>Regional Dispatch</h3></div><span class="pill">Randomized</span></div><div id="gc-event-content"></div></div>');
 const career=document.getElementById('view-career');
 if(career&&!document.getElementById('gc-promotion-panel'))career.insertAdjacentHTML('beforeend','<div class="panel gc-promotion-panel" id="gc-promotion-panel"><div class="eyebrow">ASCENSION LEDGER</div><h3>Merit-based advancement</h3><p class="muted">Rank 50 is the entry rank. Promotions move toward Rank 1 and require Merit Marks, completed missions, training, and an Ascension Trial score of at least 80%.</p><div id="gc-promotion-details"></div><button class="button button-gold" id="gc-promotion-start">Apply for promotion</button></div>');
 const nav=document.getElementById('mainNav');
 if(nav&&!nav.querySelector('[data-view="command"]'))nav.insertAdjacentHTML('beforeend','<button class="nav-item" data-view="command"><span>✦</span> Command & Staff</button>');
 const main=document.querySelector('.main-content');
 if(main&&!document.getElementById('view-command'))main.insertAdjacentHTML('beforeend','<section class="view" id="view-command"><div class="page-heading"><div class="eyebrow">COMMAND AUTHORITY</div><h2>Command & Staff</h2><p class="muted">Your verified account role and service permissions.</p></div><div class="panel" id="gc-staff-panel"><p class="muted">Checking your command permissions…</p></div></section>');
}
async function renderProfile(){
 const c=state.character||{},stats=state.stats||{};
 const name=String(c.name||'Commander'),rank=Number(c.rank)||50,branch=String(c.branch||'Branch pending'),race=String(c.race||'Unselected');
 const initial=(name.trim()[0]||'C').toUpperCase();
 ['topProfileInitial','profileAvatar'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=initial});
 const nameEl=document.getElementById('profileName');if(nameEl)nameEl.textContent=name;
 const identity=document.getElementById('profileIdentityLine');if(identity)identity.textContent='Rank '+rank+' · '+branch+' · '+race;
 const achievements=Object.entries(state.achievements||{}).filter(([index,a])=>a&&((Number(a.level)||0)>0||(Number(a.prestige)||0)>0)).map(([index,a])=>({name:GC_ACHIEVEMENT_NAMES[Number(index)]||'Achievement',level:Number(a.level)||0,prestige:Number(a.prestige)||0}));
 const discovered=[...new Set((state.discovered||[]).map(x=>String(x).split(':')[0]))];
 const statEl=document.getElementById('profileStats');
 if(statEl)statEl.innerHTML=[['Power','Not rated','power rating system planned'],['World rank','Not ranked','world leaderboard planned'],['Branch rank','Not ranked','branch leaderboard planned'],['Achievements',achievements.length,'earned so far'],['Victories',Number(stats.wins)||0,'combat victories'],['Battles',Number(stats.battles)||0,'bouts completed'],['Missions',Number(c.successfulMissions)||0,'successfully completed'],['Realms explored',discovered.length,'of 7 realms']].map(x=>'<div class="stat-card"><span>'+escapeHtml(x[0])+'</span><strong>'+escapeHtml(String(x[1]))+'</strong><small>'+escapeHtml(x[2])+'</small></div>').join('');
 let account=null;
 try{account=await cloudRequest('/api/profile')}catch(error){console.warn('Grand Concordance profile:',error.message)}
 const role=account?.user?.role||'player';
 const roleEl=document.getElementById('profileRole');if(roleEl)roleEl.textContent=String(role).toUpperCase();
 const accountDetails=document.getElementById('profileAccountDetails');
 if(accountDetails){
  if(account?.user){
   const u=account.user,save=account.save||{};
   const created=u.createdAt?new Date(u.createdAt).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}):'Unavailable';
   const saved=save.updatedAt?new Date(save.updatedAt).toLocaleString():'No online save yet';
   accountDetails.innerHTML=[['Username',u.username],['Email address',u.email],['Account created',created],['Account role',String(u.role||'player').toUpperCase()],['Online save',save.exists?'Saved online':'Not saved yet'],['Last online save',saved]].map(x=>'<div class="profile-record-row"><span>'+escapeHtml(x[0])+'</span><strong>'+escapeHtml(String(x[1]??''))+'</strong></div>').join('');
  }else accountDetails.innerHTML='<div class="profile-empty-note">Account details could not be loaded. Check your connection and reopen this profile.</div>';
 }
 const progress=document.getElementById('profileProgress');
 if(progress)progress.innerHTML=[['Current world rank','Rank '+rank],['Military branch',branch],['Character type',race],['Merit Marks',String(Number(c.merit)||0)],['Missions completed',String(Number(c.successfulMissions)||0)],['Locations discovered',String((state.discovered||[]).length)],['Commander',c.commander?.name||'Not assigned yet'],['Clan',state.clan||'No clan']].map(x=>'<div class="profile-record-row"><span>'+escapeHtml(x[0])+'</span><strong>'+escapeHtml(x[1])+'</strong></div>').join('');
 const achievementsEl=document.getElementById('profileAchievements');
 if(achievementsEl)achievementsEl.innerHTML=achievements.length?achievements.slice(0,20).map(a=>'<div class="profile-record-row"><span>'+escapeHtml(a.name)+'</span><strong>Level '+a.level+'/5 · Prestige '+a.prestige+'/3</strong></div>').join(''):'<div class="profile-empty-note">Your achievement collection will appear here as achievements are earned. The expanded achievement and prestige system is scheduled for a later Version 1 development stage.</div>';
}

function setupProfileActions(){
 const reset=document.getElementById('profileResetButton'),del=document.getElementById('profileDeleteButton');
 const verify=document.getElementById('profileDeleteVerify'),status=document.getElementById('profileDeleteStatus');
 const confirmDelete=document.getElementById('profileConfirmDeleteButton'),password=document.getElementById('profileDeletePassword');
 if(reset)reset.onclick=async()=>{
  if(!confirm("Reset this account's game progress? Your login will remain, but your current character and progress will be cleared."))return;
  reset.disabled=true;
  try{
    gcStopAmbientAudio();
   clearTimeout(cloudSaveTimer);cloudSaveAgain=false;
   while(cloudSaveBusy)await new Promise(resolve=>setTimeout(resolve,50));
   clearTimeout(cloudSaveTimer);cloudSaveAgain=false;
   await cloudRequest('/api/account/reset',{method:'POST',body:'{}'});
   gcStopAmbientAudio();
   cloudReady=true;
   localStorage.removeItem('grandConcordanceSave');
   state=structuredClone(DEFAULT_STATE);
   state.character.characterCreated=false;
   state.character.branchChosen=false;
   state.characterCreationRequired=true;
   state.activity.unshift('Account progress was reset. Character setup restarted.');
    state.presentation={sound:false,effects:true,reducedMotion:false};
   gcApplyV2BackdropTheme(new Date());
   battle=null;
   saveState();
   renderAll();
   showView('dashboard');
   beginCharacterCreation();
   toast('Account progress reset. Begin your character setup.');
  }catch(e){toast(e.message||'Account reset could not be completed.')}finally{reset.disabled=false}
 };
 if(del)del.onclick=()=>{verify.hidden=false;status.textContent='';password.value='';verify.scrollIntoView({behavior:'smooth',block:'center'})};
 if(confirmDelete)confirmDelete.onclick=async()=>{
  const value=password.value;
  if(!value){status.textContent='Enter your current account password.';password.focus();return}
  if(!confirm('Permanently delete your Grand Concordance account and all saved progress? This cannot be undone.'))return;
  confirmDelete.disabled=true;status.textContent='Checking your password and deleting your account…';
  try{
   await cloudRequest('/api/account/delete',{method:'POST',body:JSON.stringify({password:value})});
   localStorage.removeItem('gcSessionToken');localStorage.removeItem('grandConcordanceSave');status.textContent='Account deleted. Returning to sign-in…';window.location.reload();
  }catch(e){status.textContent=e.message||'Account deletion could not be completed.';confirmDelete.disabled=false}
 };
}
function renderExpansion(){
  const commanderContent=document.getElementById('gc-commander-content');if(commanderContent){const c=state.character,cmd=c.commander;if(!c.branchChosen){commanderContent.innerHTML='<p class="muted">Your commander will be assigned after you enlist in a branch.</p>'}else if(cmd&&cmd.active){commanderContent.innerHTML='<div class="gc-commander-card"><div class="gc-commander-emblem">✦</div><div><h3>'+escapeHtml(cmd.name)+'</h3><p class="gc-commander-title">'+escapeHtml(cmd.title)+'</p><p>'+escapeHtml(cmd.personality)+'</p><blockquote>'+escapeHtml(cmd.reaction)+'</blockquote><small>Assigned at Rank '+cmd.assignedAtRank+' · One of four equally likely commanders</small></div></div>'+(c.commanderLetter?'<div class="gc-branch-letter"><strong>Letter from your commander</strong><p>'+escapeHtml(c.commanderLetter.body)+'</p><strong>'+escapeHtml(c.commanderLetter.signature)+'</strong></div>':'')}else if(cmd){commanderContent.innerHTML='<p><strong>'+escapeHtml(cmd.name)+'</strong> has concluded your mentorship at Rank 15.</p><p class="muted">You now advance as a commander in your own right.</p>'}else{commanderContent.innerHTML='<p class="muted">Your branch commander will be assigned when enlistment is complete.</p>'}}
 ensureWorldEvent();addExpansionPanels();
 const event=document.getElementById('gc-event-content');
 if(event&&state.worldEvent){const e=state.worldEvent;event.innerHTML='<div class="gc-event-row"><span class="gc-event-symbol">'+e.icon+'</span><div><div class="eyebrow">'+e.type+'</div><h3>'+escapeHtml(e.title)+'</h3><p class="muted">'+escapeHtml(e.desc)+'</p><small>Reward: '+e.reward+' Merit Marks</small></div></div><button class="button '+(e.completed?'':'button-gold')+'" id="gc-event-complete" '+(e.completed?'disabled':'')+'>'+(e.completed?'Event completed':'Resolve event')+'</button>';document.getElementById('gc-event-complete').onclick=completeWorldEvent}
 const c=state.character,details=document.getElementById('gc-promotion-details');
 if(details){const cost=promotionCost(),training=1+Math.floor((50-c.rank)/5),missions=1+Math.floor((50-c.rank)/8);details.innerHTML='<div class="gc-requirements"><span>Merit required: <b>'+cost+'</b> / '+c.merit+'</span><span>Training bouts: <b>'+training+'</b> / '+state.stats.battles+'</span><span>Completed missions: <b>'+missions+'</b> / '+c.successfulMissions+'</span><span>Current rank: <b>'+c.rank+'</b> · Next rank: <b>'+(c.rank>1?c.rank-1:'Highest')+'</b></span></div>';const btn=document.getElementById('gc-promotion-start');if(btn){btn.disabled=c.rank<=1;btn.onclick=startPromotionTrial}}
 const staff=document.getElementById('gc-staff-panel');
 if(staff&&!staff.dataset.loaded){staff.dataset.loaded='1';loadStaffPanel()}
}
function updatePresenceActivity(){state.lastActiveAt=Date.now()}
let afkTimer=null;
function startAfkMonitor(){
 ['mousemove','mousedown','keydown','touchstart','click','scroll'].forEach(evt=>window.addEventListener(evt,updatePresenceActivity,{passive:true}));
 state.lastActiveAt=Date.now();
 clearInterval(afkTimer);afkTimer=setInterval(async()=>{const idle=Date.now()-(state.lastActiveAt||Date.now());if(idle<120000)cloudRequest('/api/presence',{method:'POST',body:'{}'}).catch(()=>{});if(idle<30*60*1000)return;clearInterval(afkTimer);try{await cloudRequest('/api/logout',{method:'POST'})}catch(e){}localStorage.removeItem('gcSessionToken');alert('You were signed out after 30 minutes of inactivity. Please sign in again.');window.location.reload()},60000);
}
function validateExpansionState(){
 const c=state.character||{};c.rank=Math.max(1,Math.min(50,Number(c.rank)||50));c.merit=Math.max(0,Math.min(1000000,Number(c.merit)||0));c.promotions=Math.max(0,Number(c.promotions)||0);state.character=c;
 state.stats=state.stats||{};state.stats.battles=Math.max(0,Number(state.stats.battles)||0);state.stats.wins=Math.max(0,Number(state.stats.wins)||0);state.studyReviewed=Array.isArray(state.studyReviewed)?state.studyReviewed:[];state.studyPracticeAttempts=Math.max(0,Number(state.studyPracticeAttempts)||0);if(!Number.isInteger(state.studyPracticeBest))state.studyPracticeBest=null;if(!state.character.commander)state.character.commander=null;
}
function initializeExpansion(){
 validateExpansionState();updateVanguardLockout();gcApplyV2BackdropTheme(new Date());gcSyncBranchMusic();if(state.character.branchChosen&&!state.character.commander){assignBranchCommander()}startAfkMonitor();addExpansionPanels();renderExpansion();setupProfileActions();
 if(!state.character.characterCreated&&!state.character.name&&!state.character.race){beginCharacterCreation();return}
 if(!state.character.branchChosen){beginBranchSelection();return}
 cloudRequest('/api/v3/identity').then(async data=>{
  const identity=data.identity;
  if(identity?.selected){
   state.v3Identity=identity;
   if(identity.stage==='academy'){
    state.tutorialCompleted=true;saveState();
    window.gcV2RequireAcademy?.(state.character.branch,state.character.commander);
   }else await resumeV3Onboarding(identity);
  }else if(state.tutorialCompleted===undefined)beginTutorialChoice();
 }).catch(()=>{if(state.tutorialCompleted===undefined)beginTutorialChoice()});
}
const oldRenderAll=renderAll;
renderAll=function(){oldRenderAll();renderExpansion()};

function characterEmblemFor(character){
 const human={Hybrid:'✦',Mage:'✧',Knight:'⚔',Ranger:'➶',Scholar:'❖'};
 const creature={dragon:'♜','ember-dragon':'♨','frost-dragon':'❄','verdant-dragon':'❧','storm-dragon':'⚡',phoenix:'✺','moon-phoenix':'☾',griffon:'⚜',hippogriff:'ϟ',kitsune:'✧',fox:'✧',wolf:'☾','dire-wolf':'⚔','moon-stag':'❧','crystal-elk':'◈','thunder-roc':'⚡',basilisk:'◉',wyvern:'♢',drake:'♜','serpent-wyrm':'∿',leviathan:'≋',siren:'♫',naga:'≈',faerie:'✧',dryad:'❀',golem:'⬡','stoneborn-giant':'⛰',unicorn:'♡',pegasus:'翼',manticore:'✹'};
 return character?.kind==='Creature'?(creature[character.species]||'✧'):(human[character?.humanVariant||character?.variant]||'✦');
}
function updatePlayerBanner(){
 const chip=document.getElementById('playerBannerChip');
 if(!chip)return;
 const banner=state.character.banner||state.character.appearance?.banner;
 if(!state.character.name||!banner){chip.hidden=true;return}
 const colors={Red:'#b53c42',Blue:'#3475bd',Green:'#39865d',Yellow:'#c39a36',Purple:'#7754a5',Gray:'#aeb9c7',Black:'#303641',White:'#e6dfc9',Pink:'#c36e8d',Teal:'#328f91'};
 const marks={Dragon:'♜',Star:'✦',Crown:'♛',Oak:'❧',Phoenix:'✺'};
 if(state.character.characterCreated&&!state.character.characterEmblemUnlocked){
  state.character.characterEmblemUnlocked=true;
  state.character.characterEmblem=characterEmblemFor(state.character);
  state.character.activeEmblem='banner';
  saveState();
 }
 const characterEmblem=state.character.characterEmblem||characterEmblemFor(state.character);
 const usingCharacter=state.character.activeEmblem==='character';
 chip.style.setProperty('--banner',colors[banner.color]||'#3475bd');
 chip.querySelector('span').textContent=usingCharacter?characterEmblem:(marks[banner.insignia]||'✦');
 chip.querySelector('small').textContent=(usingCharacter?'Character emblem · ':'Banner emblem · ')+(banner.color||'Blue')+' · '+(banner.pattern||'Chevron');
 chip.title=state.character.characterEmblemUnlocked?'Select to switch between your banner and character emblem':'Personal banner';
 chip.setAttribute('role',state.character.characterEmblemUnlocked?'button':'img');
 chip.tabIndex=state.character.characterEmblemUnlocked?0:-1;
 chip.onclick=()=>{if(!state.character.characterEmblemUnlocked)return;state.character.activeEmblem=usingCharacter?'banner':'character';saveState();updatePlayerBanner()};
 chip.onkeydown=event=>{if((event.key==='Enter'||event.key===' ')&&state.character.characterEmblemUnlocked){event.preventDefault();chip.click()}};
 chip.hidden=false;
}
function renderAll(){updatePlayerBanner();renderDashboard();renderWorld();renderCareer();renderQuests();renderMagic();renderCombat();renderInventory()}renderAll();


/* VERSION 1 STAGES 6–8: campaign, achievements/events, equipment/economy */
const GC_STORY_TIERS=[
 {id:'wayfarer',name:'Wayfarer Chronicle',difficulty:'Easy',rank:50,desc:'A guided campaign focused on exploration and the story.'},
 {id:'warden',name:'Warden Chronicle',difficulty:'Medium',rank:50,desc:'Stronger foes, tighter resource planning, and more demanding objectives.'},
 {id:'eclipse',name:'Eclipse Chronicle',difficulty:'Hard',rank:50,desc:'Advanced enemy tactics plus hunger, feeding, and health-care requirements.'}
];
const GC_SECRET_MISSIONS=[
 {id:'secret_roots',title:'The Rootbound Door',realm:'verdant',item:'Verdant Sigil',need:'Discover Moonpetal Hollow and recover its hidden sigil.',reward:90,marks:14},
 {id:'secret_ember',title:'The Ashen Vault',realm:'pyra',item:'Cinder Key',need:'Search the Heartforge for the key buried beneath cooled glass.',reward:120,marks:18},
 {id:'secret_tide',title:'The Drowned Name',realm:'tide',item:'Tideglass Lens',need:'Recover the lens hidden in the Drowned Reliquary.',reward:150,marks:22},
 {id:'secret_storm',title:'The Sky-Sealed Path',realm:'sky',item:'Storm Feather',need:'Find the feather within the Tempest Bastion.',reward:175,marks:25},
 {id:'secret_veil',title:'The Unwritten Archive',realm:'umbra',item:'Veil Fragment',need:'Recover a fragment from the Hollow Observatory.',reward:210,marks:30},
 {id:'secret_frost',title:'The Heart Beneath Ice',realm:'frost',item:'Glacier Heart',need:'Find the heart inside the Titanwake Vault.',reward:250,marks:35}
];
const GC_ACHIEVEMENT_NAMES=[
'First Steps','Realm Wanderer','Capital Visitor','Sevenfold Explorer','Hidden Path Finder','Secret Keeper','Dungeon Delver','Mission Recruit','Mission Veteran','Mission Master',
'Battle Initiate','Arena Regular','Battle Victor','Flawless Tactician','Spell Apprentice','Elemental Adept','Mana Keeper','Healing Hand','Guardian Stance','Weapon Specialist',
'Armor Collector','Full Regalia','Rare Collector','Relic Hunter','Pet Companion','Pet Collector','Quartermaster','Generous Buyer','Market Regular','Treasure Saver',
'Coin Gatherer','Rare Currency Holder','Clan Founder','Clan Patron','Clan Recruiter','Lone Commander','Branch Loyalist','Vanguard Candidate','Vanguard Graduate','Study Scholar',
'Lesson Learner','Exam Ready','Perfect Practice','Story Seeker','Chapter Keeper','Chronicle Complete','Wayfarer Champion','Warden Champion','Eclipse Champion','Peace Bringer',
'World Event Visitor','Event Participant','Event Champion','Seasonal Collector','New Year Celebrant','Valentine Envoy','Spring Reveler','Prank Survivor','Founder Honorer','Father Day Guardian',
'Independence Defender','No Fighting Advocate','Labor Day Supporter','Harvest Gatherer','Halloween Explorer','Winter Celebrant','Daily Adventurer','Persistent Player','Dedicated Soldier','Rank Climber',
'Merit Earner','Promotion Seeker','Commander Mentor','Field Reporter','Archive Reader','Nature Friend','Forge Friend','Ocean Friend','Sky Friend','Shadow Friend',
'Frost Friend','Dragon Ally','Griffon Ally','Wolf Ally','Phoenix Ally','Fox Ally','Feline Ally','Human Champion','Crafted Warrior','Tactical Mind',
'Survival Expert','Well Fed','Healthy Veteran','Rare Trader','Pet Keeper','Clan Commander','Concordance Hero','Legend of Aethra','Seven Realms Guardian','Eternal Concordant'
];
const GC_GEAR=[
 {id:'sword_human',name:'Concordant Longsword',slot:'Weapon',species:['Human'],cost:120,rare:0,icon:'⚔',rarity:'Uncommon',desc:'A balanced service sword for human soldiers.'},
 {id:'bow_human',name:'Ranger Recurve',slot:'Weapon',species:['Human'],cost:150,rare:0,icon:'➶',rarity:'Rare',desc:'A light bow built for precise field work.'},
 {id:'dragon_claws',name:'Drakefire Talons',slot:'Weapon',species:['Dragon'],cost:180,rare:1,icon:'♨',rarity:'Rare',desc:'Heat-tempered talon guards for dragon combat.'},
 {id:'dragon_scale',name:'Starforged Dragon Scale',slot:'Chest Armor',species:['Dragon'],cost:220,rare:2,icon:'✧',rarity:'Epic',desc:'Protective scales shaped for dragon anatomy.'},
 {id:'griffon_harness',name:'Aerie War Harness',slot:'Chest Armor',species:['Griffon'],cost:210,rare:1,icon:'翼',rarity:'Rare',desc:'A reinforced harness that leaves wings free.'},
 {id:'griffon_talons',name:'Skyhunter Talon Guards',slot:'Weapon',species:['Griffon'],cost:170,rare:1,icon:'♜',rarity:'Rare',desc:'Claw guards for aerial strikes.'},
 {id:'wolf_mail',name:'Moonfang Mail',slot:'Chest Armor',species:['Wolf'],cost:190,rare:1,icon:'☾',rarity:'Rare',desc:'Flexible protection for a wolf warrior.'},
 {id:'wolf_fangs',name:'Runed Fang Guards',slot:'Weapon',species:['Wolf'],cost:160,rare:0,icon:'牙',rarity:'Uncommon',desc:'Reinforced guards for natural weapons.'},
 {id:'phoenix_mantle',name:'Ashwing Mantle',slot:'Chest Armor',species:['Phoenix'],cost:230,rare:2,icon:'🔥',rarity:'Epic',desc:'A fire-resistant mantle woven for phoenix wings.'},
 {id:'phoenix_feathers',name:'Emberfeather Blades',slot:'Weapon',species:['Phoenix'],cost:200,rare:1,icon:'✦',rarity:'Rare',desc:'Lightweight flame-edged feathers.'},
 {id:'fox_leathers',name:'Whisperstep Leathers',slot:'Chest Armor',species:['Fox'],cost:140,rare:0,icon:'❧',rarity:'Uncommon',desc:'Quiet, flexible field armor.'},
 {id:'fox_blades',name:'Twin Trail Knives',slot:'Weapon',species:['Fox'],cost:155,rare:0,icon:'⚔',rarity:'Uncommon',desc:'A matched pair of quick blades.'},
 {id:'feline_armor',name:'Nightpelt Guard',slot:'Chest Armor',species:['Feline'],cost:175,rare:1,icon:'☾',rarity:'Rare',desc:'Light armor for feline movement.'},
 {id:'feline_claws',name:'Crescent Claw Covers',slot:'Weapon',species:['Feline'],cost:165,rare:1,icon:'✧',rarity:'Rare',desc:'Balanced claw covers for close combat.'},
 {id:'universal_helm',name:'Concordant Field Helm',slot:'Head Armor',species:['Human','Dragon','Griffon','Wolf','Phoenix','Fox','Feline'],cost:90,rare:0,icon:'⛨',rarity:'Common',desc:'A fitted protective helm.'},
 {id:'universal_greaves',name:'Concordant Greaves',slot:'Leg Armor',species:['Human','Dragon','Griffon','Wolf','Phoenix','Fox','Feline'],cost:95,rare:0,icon:'◈',rarity:'Common',desc:'Reinforced lower-body protection.'},
 {id:'universal_boots',name:'Fieldstride Boots',slot:'Feet Armor',species:['Human','Dragon','Griffon','Wolf','Phoenix','Fox','Feline'],cost:85,rare:0,icon:'⌁',rarity:'Common',desc:'Durable travel footwear.'}
];
const GC_PETS=[
 {id:'pet_wisp',name:'Concordant Wisp',cost:180,icon:'✧',desc:'A small guiding light that follows your travels.'},
 {id:'pet_fox',name:'Silvertrail Fox',cost:260,icon:'❧',desc:'A clever companion from Verdant Reach.'},
 {id:'pet_drake',name:'Emberling Drake',cost:380,icon:'♨',desc:'A young drake with a warm, bright spirit.'},
 {id:'pet_owl',name:'Moonwatch Owl',cost:320,icon:'☾',desc:'A quiet night companion.'}
];
const GC_EVENT_DEFS=[
 ['newyear','New Year’s Concordance','✦',0,1,'A fresh year begins with renewed vows.'],
 ['valentine','Hearts of the Concordance','♡',1,14,'Send messages of friendship and alliance.'],
 ['easter','Springtide Renewal','❀',-1,0,'A spring celebration of renewal and hidden eggs.'],
 ['april','April Fools’ Dispatch','☻',3,1,'A week of harmless tricks and clever challenges.'],
 ['founder','Founder’s Day','✧',4,17,'Honor the founder of the Concordance, Odin Subia.'],
 ['fathers','Guardians’ Day','🛡',5,21,'Honor fathers and the guardians who protect their families.'],
 ['independence','Independence Celebration','⚑',6,4,'Celebrate courage, freedom, and unity.'],
 ['peace','No Fighting Day','☮',7,1,'Set aside battles and complete peaceful tasks.'],
 ['labor','Workers’ Concordance','⚒',8,-1,'Recognize the work that keeps the realms strong.'],
 ['halloween','Veil of Shadows','☾',9,31,'Explore eerie paths and uncover seasonal secrets.'],
 ['thanksgiving','Harvest of Thanks','❖',10,-1,'Share gratitude with allies across the realms.'],
 ['christmas','Winter Concordance','❄',11,25,'Share warmth and generosity in the winter season.']
];
function gcDateForEvent(def,year){
 const [id,name,icon,month,day]=def;
 if(id==='easter'){const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mm=Math.floor((h+l-7*m+114)/31)-1,dd=((h+l-7*m+114)%31)+1;return new Date(year,mm,dd)}
 if(id==='labor'){let x=new Date(year,8,1);while(x.getDay()!==1)x.setDate(x.getDate()+1);return x}
 if(id==='thanksgiving'){let x=new Date(year,10,1),count=0;while(true){if(x.getDay()===4&&++count===4)return x;x.setDate(x.getDate()+1)}}
 if(id==='fathers'||id==='mothers'){let x=new Date(year,5,1),count=0;while(true){if(x.getDay()===0&&++count===3)return x;x.setDate(x.getDate()+1)}}
 if(day===-1)return new Date(year,month+1,0);
 return new Date(year,month,day);
}
function gcActiveEvent(now){
 for(const def of GC_EVENT_DEFS){for(const y of [now.getFullYear()-1,now.getFullYear(),now.getFullYear()+1]){const target=gcDateForEvent(def,y),start=new Date(target);start.setDate(start.getDate()-7);const end=new Date(start);end.setDate(end.getDate()+28);if(now>=start&&now<end)return {def,target,start,end,year:y}}}
 return null;
}
function gcEnsureState(){
 state.storyTier=state.storyTier||'wayfarer';state.storyTierProgress=state.storyTierProgress||{};state.secretItems=Array.isArray(state.secretItems)?state.secretItems:[];state.secretCompleted=Array.isArray(state.secretCompleted)?state.secretCompleted:[];
 state.hunger=Number.isFinite(state.hunger)?state.hunger:100;state.equipped=state.equipped||{};state.coins=Number(state.coins)||0;state.rareCoins=Number(state.rareCoins)||0;state.pets=Array.isArray(state.pets)?state.pets:[];state.achievements=state.achievements||{};state.eventRecords=state.eventRecords||{};state.clan=state.clan||null;
 state.achievementCounters=state.achievementCounters||{};
}
function gcUnlockedTier(id){
 const i=GC_STORY_TIERS.findIndex(x=>x.id===id);if(i<=0)return true;
 const previous=GC_STORY_TIERS[i-1].id;return !!(state.storyTierProgress[previous]&&state.storyTierProgress[previous].completed);
}
function gcCapitalCount(){return STORY_CHAPTERS.filter(ch=>chapterCapitalDiscovered(ch)).length}
function gcRenderCampaign(){
 const root=document.getElementById('gc-campaign-panel');if(!root)return;
 const count=gcCapitalCount(),active=GC_STORY_TIERS.find(x=>x.id===state.storyTier)||GC_STORY_TIERS[0],hard=active.id==='eclipse';
 const tiers=GC_STORY_TIERS.map(t=>{const unlocked=gcUnlockedTier(t.id),done=!!(state.storyTierProgress[t.id]&&state.storyTierProgress[t.id].completed),selected=t.id===state.storyTier;return '<div class="gc-tier '+(selected?'selected':'')+'"><div><strong>'+t.name+'</strong><small>'+t.difficulty+' · '+(done?'Completed':unlocked?'Unlocked':'Complete the previous tier’s seven realms')+'</small><p>'+t.desc+'</p></div><button class="button" '+(!unlocked||selected?'disabled':'')+' onclick="gcSelectTier(\''+t.id+'\')">'+(selected?'Selected':done?'Replay':'Select')+'</button></div>'}).join('');
 root.innerHTML='<div class="gc-panel-heading"><div><div class="eyebrow">THE SEVEN-REALM CAMPAIGN</div><h3>Story difficulty</h3><p>Complete all seven capital records in one tier to unlock the next tier.</p></div><span class="pill">'+count+'/7 capitals</span></div>'+tiers+'<div class="gc-campaign-note"><strong>Current rules: '+active.difficulty+'</strong><p>'+(hard?'Hard mode enables hunger and feeding, health care, and more tactical enemy behavior.':'Hunger and feeding are disabled. Health care is simplified to ordinary combat recovery.')+'</p></div>';
}
function gcSelectTier(id){if(!gcUnlockedTier(id)){toast('Complete the previous story tier’s seven realms first.');return}state.storyTier=id;state.storyTierProgress[id]=state.storyTierProgress[id]||{capitals:[]};saveState();gcRenderCampaign();gcRenderSurvival();toast('Story difficulty set to '+GC_STORY_TIERS.find(x=>x.id===id).difficulty+'.')}
function gcRenderSecrets(){
 const root=document.getElementById('gc-secret-missions');if(!root)return;
 root.innerHTML=GC_SECRET_MISSIONS.map(m=>{const item=state.secretItems.includes(m.item),done=state.secretCompleted.includes(m.id),realm=realmById(m.realm),unlocked=item&&rankAllowed(state.character.rank,realm.rank);return '<article class="gc-secret-card"><div><div class="eyebrow">'+realm.name+' · SECRET ASSIGNMENT</div><h4>'+m.title+'</h4><p>'+m.need+'</p><small>'+(done?'Completed':item?'Secret item recovered · ready to claim': 'Locked · discover its hidden item')+'</small></div><button class="button '+(unlocked&&!done?'button-gold':'')+'" '+(!unlocked||done?'disabled':'')+' onclick="gcCompleteSecret(\''+m.id+'\')">'+(done?'Complete':unlocked?'Complete':'Locked')+'</button></article>'}).join('');
}
function gcCompleteSecret(id){const m=GC_SECRET_MISSIONS.find(x=>x.id===id);if(!m||state.secretCompleted.includes(id)||!state.secretItems.includes(m.item))return;const r=realmById(m.realm);if(!rankAllowed(state.character.rank,r.rank)){toast('Your rank does not yet permit this secret expedition.');return}state.secretCompleted.push(id);state.character.merit+=m.marks;state.character.successfulMissions++;state.character.missions++;state.coins+=m.reward;state.activity.unshift('Completed secret mission: '+m.title+'.');saveState();gcRenderSecrets();gcRenderAchievements();renderDashboard();toast('Secret mission complete! +'+m.marks+' Merit and '+m.reward+' coins.')}
function gcRenderSurvival(){
 const root=document.getElementById('gc-survival-panel');if(!root)return;const hard=state.storyTier==='eclipse';
 root.innerHTML=hard?'<div class="eyebrow">ECLIPSE CHRONICLE SURVIVAL</div><h3>Hunger & field care</h3><p>Keep your character fed and healthy during hard-mode expeditions. Feeding supplies are available from the quartermaster.</p><div class="gc-meter"><span>Hunger</span><strong>'+Math.max(0,Math.round(state.hunger))+'/100</strong></div><div class="gc-meter"><span>Health</span><strong>'+Math.max(0,Math.round(state.health||100))+'/100</strong></div><button class="button button-gold" onclick="gcFeed()">Feed character · 25 coins</button><button class="button" onclick="gcTreat()">Use field medical kit · 35 coins</button>':'<div class="eyebrow">FIELD CONDITION</div><h3>Standard campaign care</h3><p>Hunger and feeding are disabled in this difficulty. Health is restored through ordinary recovery and combat items.</p>';
}
function gcFeed(){if(state.storyTier!=='eclipse')return;if(state.coins<25){toast('You need 25 coins for a field ration.');return}state.coins-=25;state.hunger=Math.min(100,state.hunger+45);state.achievementCounters=state.achievementCounters||{};state.achievementCounters.feeds=(state.achievementCounters.feeds||0)+1;saveState();gcRenderSurvival();gcRenderEconomy();gcRenderAchievements();toast('You have eaten a field ration.')}
function gcTreat(){if(state.storyTier!=='eclipse')return;if(state.coins<35){toast('You need 35 coins for medical supplies.');return}state.coins-=35;state.health=Math.min(100,(Number(state.health)||100)+35);state.achievementCounters=state.achievementCounters||{};state.achievementCounters.treatments=(state.achievementCounters.treatments||0)+1;saveState();gcRenderSurvival();gcRenderEconomy();gcRenderAchievements();toast('Health restored.')}
function gcAchievementNames(){return GC_ACHIEVEMENT_NAMES}
function gcCounterFor(index){
 const c=state.character,s=state.stats,disc=state.discovered.length,done=state.completed.length+(state.secretCompleted||[]).length,vals=[disc,disc,Math.min(7,gcCapitalCount()),disc,state.secretItems.length,state.secretCompleted.length,state.secretCompleted.length,done,done,done,s.battles,s.battles,s.wins,s.wins,s.battles,s.battles,s.wins,s.wins,s.wins,s.wins,state.inventory.filter(x=>/Armor|Weapon/.test(x.type||x.slot||'')).length,Object.keys(state.equipped||{}).length,state.inventory.filter(x=>x.rarity==='Rare'||x.rarity==='Epic').length,state.secretItems.length,state.pets.length,state.pets.length,state.inventory.length,state.coins,state.coins,state.coins,state.coins,state.rareCoins,!!state.clan?1:0,!!state.clan?1:0,!!state.clan?1:0,1,c.branch?1:0,c.vanguardExamPassed?1:0,c.vanguardExamPassed?1:0,state.studyReviewed?.length||0,state.studyReviewed?.length||0,state.studyPracticeBest||0,gcCapitalCount(),gcCapitalCount(),gcCapitalCount(),state.storyTierProgress.wayfarer?.completed?1:0,state.storyTierProgress.warden?.completed?1:0,state.storyTierProgress.eclipse?.completed?1:0,state.storyTierProgress.eclipse?.completed?1:0,state.eventRecords?Object.keys(state.eventRecords).length:0,state.eventRecords?Object.keys(state.eventRecords).length:0,state.eventRecords?Object.keys(state.eventRecords).length:0,state.inventory.filter(x=>x.eventItem).length,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1];
 return Number(vals[index]||0);
}
function gcRenderAchievements(){
 const root=document.getElementById('gc-achievement-grid');if(!root)return;
 root.innerHTML=GC_ACHIEVEMENT_NAMES.map((name,i)=>{const a=state.achievements[i]||{level:0,prestige:0};const level=Math.max(0,Math.min(5,a.level||0)),prestige=Math.max(0,Math.min(3,a.prestige||0)),count=gcCounterFor(i),threshold=[1,5,10,25,50][level]||50,complete=level===5;return '<article class="gc-achievement"><div class="gc-achievement-top"><strong>'+String(i+1).padStart(3,'0')+'. '+name+'</strong><span class="pill">Prestige '+prestige+'/3</span></div><p>Level '+level+'/5 · '+(complete?'All levels complete':count+'/'+threshold)+'</p><div class="gc-progress"><span style="width:'+Math.min(100,count/threshold*100)+'%"></span></div><button class="button" '+(complete&&prestige>=3?'disabled':'')+' onclick="gcClaimAchievement('+i+')">'+(complete?(prestige<3?'Prestige reset':'Max prestige'):'Claim next level')+'</button></article>'}).join('');
}
function gcClaimAchievement(i){
 const count=gcCounterFor(i),a=state.achievements[i]||{level:0,prestige:0};if(a.level<5){const threshold=[1,5,10,25,50][a.level];if(count<threshold){toast('This achievement needs '+threshold+' progress.');return}a.level++;state.coins+=a.level*15;state.character.merit+=a.level;toast('Achievement level '+a.level+' earned!')}else if(a.prestige<3){a.prestige++;a.level=1;toast('Achievement prestige '+a.prestige+' unlocked. Progress returned to level 1.')}else{toast('This achievement has reached maximum prestige.');return}state.achievements[i]=a;saveState();gcRenderAchievements();gcRenderEconomy();renderProfile();
}
function gcEventKey(active){return active.def[0]+'-'+active.year}
function gcRenderEvents(){
 const root=document.getElementById('gc-event-calendar');if(!root)return;const now=new Date(),active=gcActiveEvent(now);
 if(!active){const next=GC_EVENT_DEFS.map(def=>{const target=gcDateForEvent(def,now.getFullYear());let start=new Date(target);start.setDate(start.getDate()-7);if(start<now){const t=gcDateForEvent(def,now.getFullYear()+1);start=new Date(t);start.setDate(start.getDate()-7)}return {def,start}}).sort((a,b)=>a.start-b.start)[0];root.innerHTML='<div class="eyebrow">ANNUAL EVENT CALENDAR</div><h3>No event is active today</h3><p>Next event: '+next.def[1]+' begins '+next.start.toLocaleDateString()+'. Seasonal presentation is active between events.</p>';return}
 const key=gcEventKey(active);state.eventRecords[key]=state.eventRecords[key]||{difficulty:null,claimed:false};const rec=state.eventRecords[key],def=active.def;
 const items=['Festival Crest','Event Cloak','Commemorative Token','Seasonal Companion Treat','Limited Banner'];
 root.innerHTML='<div class="gc-event-banner"><span>'+def[2]+'</span><div><div class="eyebrow">ACTIVE ANNUAL EVENT · '+def[1]+'</div><h3>'+def[1]+'</h3><p>'+def[5]+'</p><small>'+active.start.toLocaleDateString()+' – '+active.end.toLocaleDateString()+'</small></div></div>'+(rec.difficulty?'<p>Event mission difficulty: <strong>'+rec.difficulty+'</strong> · locked for this recurrence.</p>':'<label class="gc-field">Choose event mission difficulty<select id="gc-event-difficulty"><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option></select></label><button class="button button-gold" onclick="gcChooseEventDifficulty()">Confirm event difficulty</button>')+'<div class="gc-event-items"><strong>Five event-only rewards</strong>'+items.map((x,i)=>'<span>'+['✦','◈','❖','♡','⚑'][i]+' '+x+'</span>').join('')+'</div><button class="button button-gold" '+(!rec.difficulty||rec.claimed?'disabled':'')+' onclick="gcCompleteEvent()">'+(rec.claimed?'Event mission completed':'Complete event mission')+'</button>';
 saveState();
}
function gcChooseEventDifficulty(){const a=gcActiveEvent(new Date());if(!a)return;const v=document.getElementById('gc-event-difficulty')?.value;if(!v)return;const key=gcEventKey(a);state.eventRecords[key]=state.eventRecords[key]||{};state.eventRecords[key].difficulty=v;saveState();gcRenderEvents();toast('Event difficulty saved for this recurrence.')}
function gcCompleteEvent(){const a=gcActiveEvent(new Date());if(!a)return;const key=gcEventKey(a),rec=state.eventRecords[key];if(!rec?.difficulty||rec.claimed)return;const multiplier={Easy:1,Medium:2,Hard:3}[rec.difficulty];rec.claimed=true;state.coins+=75*multiplier;state.rareCoins+=rec.difficulty==='Hard'?2:rec.difficulty==='Medium'?1:0;for(const name of ['Festival Crest','Event Cloak','Commemorative Token','Seasonal Companion Treat','Limited Banner'])state.inventory.push({name:name+' · '+a.def[1],type:'Event Item',rarity:'Rare',icon:a.def[2],desc:'Limited event reward.',eventItem:true});state.activity.unshift('Completed annual event: '+a.def[1]+'.');saveState();gcRenderEvents();gcRenderAchievements();gcRenderEconomy();renderInventory();toast('Event rewards claimed!')}
function gcRenderEconomy(){
 const root=document.getElementById('gc-shop-content');if(!root)return;const rawSpecies=state.character.species||state.character.race||'Human',species=String(rawSpecies).charAt(0).toUpperCase()+String(rawSpecies).slice(1).toLowerCase();
 const gear=GC_GEAR.filter(x=>x.species.includes(species));const owned=new Set(state.inventory.map(x=>x.gearId));
 root.innerHTML='<div class="gc-wallet"><strong>Coins: '+state.coins+'</strong><strong>Rare Concordance Seals: '+state.rareCoins+'</strong></div><h3>Species-compatible armor & weapons · '+species+'</h3><div class="gc-shop-grid">'+gear.map(x=>'<article class="gc-shop-item"><span>'+x.icon+'</span><div><strong>'+x.name+'</strong><small>'+x.slot+' · '+x.rarity+'</small><p>'+x.desc+'</p><small>'+x.cost+' coins'+(x.rare?' + '+x.rare+' rare seals':'')+'</small></div><button class="button" '+(owned.has(x.id)?'disabled':'')+' onclick="gcBuyGear(\''+x.id+'\')">'+(owned.has(x.id)?'Owned':'Buy')+'</button></article>').join('')+'</div><h3>Companion pets</h3><div class="gc-shop-grid">'+GC_PETS.map(x=>'<article class="gc-shop-item"><span>'+x.icon+'</span><div><strong>'+x.name+'</strong><p>'+x.desc+'</p><small>'+x.cost+' coins</small></div><button class="button" '+(state.pets.includes(x.id)?'disabled':'')+' onclick="gcBuyPet(\''+x.id+'\')">'+(state.pets.includes(x.id)?'Owned':'Adopt')+'</button></article>').join('')+'</div><h3>Equipment slots</h3><div class="gc-equipped">'+['Head Armor','Chest Armor','Leg Armor','Feet Armor','Weapon'].map(slot=>'<div><span>'+slot+'</span><strong>'+(state.equipped[slot]||'Not equipped')+'</strong></div>').join('')+'</div><p class="muted">Equip owned items from your inventory. Rare seals are earned through harder event missions and secret expeditions.</p><div class="gc-clan-panel"><h3>Clan administration</h3><p>Clan creation unlocks at Rank 30 (or better) and costs 500 coins.</p>'+(state.clan?'<strong>Clan: '+state.clan+'</strong>':'<button class="button button-gold" '+(Number(state.character.rank)>30||state.coins<500?'disabled':'')+' onclick="gcCreateClan()">Create a clan · 500 coins</button>')+'</div>';
}
function gcBuyGear(id){const item=GC_GEAR.find(x=>x.id===id);if(!item)return;if(!item.species.includes(String(state.character.species||state.character.race||'Human').charAt(0).toUpperCase()+String(state.character.species||state.character.race||'Human').slice(1).toLowerCase())){toast('This equipment is not compatible with your species.');return}if(state.inventory.some(x=>x.gearId===id))return;if(state.coins<item.cost||state.rareCoins<item.rare){toast('You do not have enough currency.');return}state.coins-=item.cost;state.rareCoins-=item.rare;state.inventory.push({name:item.name,type:item.slot,slot:item.slot,rarity:item.rarity,icon:item.icon,desc:item.desc,gearId:item.id});saveState();gcRenderEconomy();renderInventory();toast('Purchased '+item.name+'.')}
function gcBuyPet(id){const p=GC_PETS.find(x=>x.id===id);if(!p||state.pets.includes(id))return;if(state.coins<p.cost){toast('You need more coins.');return}state.coins-=p.cost;state.pets.push(id);state.inventory.push({name:p.name,type:'Pet',rarity:'Rare',icon:p.icon,desc:p.desc,petId:id});saveState();gcRenderEconomy();renderInventory();gcRenderAchievements();toast(p.name+' joined your companions.')}
function gcEquip(index){const item=state.inventory[index];if(!item||!item.slot)return;const rawSpecies=state.character.species||state.character.race||'Human',species=String(rawSpecies).charAt(0).toUpperCase()+String(rawSpecies).slice(1).toLowerCase(),catalog=GC_GEAR.find(x=>x.id===item.gearId);if(catalog&&!catalog.species.includes(species)){toast('This item is not compatible with your character.');return}state.equipped[item.slot]=item.name;saveState();renderInventory();gcRenderEconomy();toast(item.name+' equipped.')}
function gcCreateClan(){if(state.clan)return;if(Number(state.character.rank)>30||state.coins<500){toast('Clan creation requires Rank 30 and 500 coins.');return}const name=prompt('Choose a name for your clan (3–24 characters):');if(!name||name.trim().length<3||name.trim().length>24){toast('Enter a clan name between 3 and 24 characters.');return}state.coins-=500;state.clan=name.trim();saveState();gcRenderEconomy();toast('Clan '+state.clan+' founded.')}
function gcRenderAchievementsPage(){gcRenderAchievements();gcRenderEvents();gcRenderEconomy();gcRenderCampaign();gcRenderSecrets();gcRenderSurvival()}
function gcRenderPanels(){
 gcEnsureState();
 gcRenderCampaign();gcRenderSecrets();gcRenderSurvival();gcRenderAchievements();gcRenderEvents();gcRenderEconomy();
}
function gcAddPanels(){
 const nav=document.getElementById('mainNav');if(nav&&!nav.querySelector('[data-view="achievements"]'))nav.insertAdjacentHTML('beforeend','<button class="nav-item" data-view="achievements"><span>✧</span> Achievements & Events</button>');
 const main=document.querySelector('.main-content');if(main&&!document.getElementById('view-achievements'))main.insertAdjacentHTML('beforeend','<section class="view" id="view-achievements"><div class="page-heading"><div class="eyebrow">HONORS & THE ANNUAL CALENDAR</div><h2>Achievements & Events</h2><p class="muted">One hundred achievement categories, five levels each, and up to three prestige ranks.</p></div><div class="panel" id="gc-event-calendar"></div><div class="panel gc-achievements-panel"><div class="panel-heading"><div><div class="eyebrow">ONE HUNDRED HONORS</div><h3>Achievement ledger</h3></div><span class="pill">100 categories</span></div><div id="gc-achievement-grid" class="gc-achievement-grid"></div></div></section>');
 const quests=document.getElementById('view-quests');if(quests&&!document.getElementById('gc-campaign-panel'))quests.insertAdjacentHTML('afterbegin','<div class="panel gc-campaign-panel" id="gc-campaign-panel"></div><div class="panel gc-secret-panel"><div class="eyebrow">HIDDEN ROUTES & RELICS</div><h3>Secret missions and dungeons</h3><p class="muted">Discover hidden items in the realms to reveal secret expeditions.</p><div id="gc-secret-missions"></div></div>');
 const survival=document.getElementById('view-quests');if(survival&&!document.getElementById('gc-survival-panel'))survival.insertAdjacentHTML('beforeend','<div class="panel" id="gc-survival-panel"></div>');
 const inv=document.getElementById('view-inventory');if(inv&&!document.getElementById('gc-shop-panel'))inv.insertAdjacentHTML('beforeend','<div class="panel gc-shop-panel" id="gc-shop-panel"><div class="eyebrow">QUARTERMASTER & COMPANION MARKET</div><h2>Shop and economy</h2><div id="gc-shop-content"></div></div>');
}
function gcSelectQuestDifficulty(){const el=document.getElementById('gc-story-difficulty');if(!el)return;gcSelectTier(el.value)}
function gcRenderQuestList(){
 const list=document.getElementById('questList');if(!list)return;
 const qs=QUESTS.filter(q=>questFilter==='all'||(questFilter==='available'&&!state.accepted.includes(q.id)&&!state.completed.includes(q.id))||(questFilter==='complete'&&state.completed.includes(q.id)));
 list.innerHTML=qs.map(q=>{const done=state.completed.includes(q.id),accepted=state.accepted.includes(q.id),realm=realmById(q.realm),locked=!rankAllowed(state.character.rank,q.rank)||!rankAllowed(state.character.rank,realm.rank);return '<div class="quest-card"><div class="quest-card-icon">'+q.icon+'</div><div class="quest-card-body"><h3>'+q.title+(done?' <span class="pill">Completed</span>':'')+'</h3><p>'+q.desc+'</p><div class="quest-card-foot"><span>'+q.type+'</span><span>'+realm.name+'</span><span>Requires Rank '+Math.max(51-q.rank,51-realm.rank)+' or better</span><span>Reward: '+q.reward+' XP · '+q.marks+' Merit</span></div></div><div class="quest-card-action">'+(done?'<span class="locked-label" style="color:var(--green)">Complete</span>':locked?'<span class="locked-label">Rank restricted</span>':accepted?'<button class="button button-gold" onclick="completeQuest(\''+q.id+'\')">Turn in</button>':'<button class="button" onclick="acceptQuest(\''+q.id+'\')">Accept</button>')+'</div></div>'}).join('')||'<div class="panel muted">No assignments in this category.</div>';
}
function gcRenderInventory(){
 const stats=document.getElementById('inventoryStats'),list=document.getElementById('inventoryList');if(!stats||!list)return;
 stats.innerHTML=[['Items carried',state.inventory.length,'all categories'],['Equipment',state.inventory.filter(x=>x.slot||x.type==='Weapon'||String(x.type).includes('Armor')).length,'owned gear'],['Collectibles',state.inventory.filter(i=>i.type==='Collectible').length,'field records'],['Consumables',state.inventory.filter(i=>i.type==='Consumable').length,'usable supplies']].map(s=>'<div class="stat-card"><span>'+s[0]+'</span><strong>'+s[1]+'</strong><small>'+s[2]+'</small></div>').join('');
 list.innerHTML=state.inventory.map((i,index)=>'<div class="item-row"><div class="item-icon">'+(i.icon||'◇')+'</div><div><strong>'+i.name+'</strong><small>'+i.rarity+' · '+i.type+' — '+i.desc+'</small></div>'+(i.slot?'<button class="button" onclick="gcEquip('+index+')">'+(state.equipped[i.slot]===i.name?'Equipped':'Equip')+'</button>':'')+'</div>').join('')||'<p class="muted">Your inventory is empty.</p>';
}
function gcOriginalDiscover(realmId,index){
 const before=state.secretItems.length;gcOriginalDiscoverPlace(realmId,index);
}
const gcOriginalDiscoverPlace=discoverPlace;
discoverPlace=function(realmId,index){
 const realm=realmById(realmId),place=realm&&realm.places[index];if(!realm||!place)return;
 const key=realmId+':'+index;if(!rankAllowed(state.character.rank,realm.rank)||!rankAllowed(state.character.rank,place[2])){gcOriginalDiscoverPlace(realmId,index);return}
 if(state.discovered.includes(key)||(realmId==='aether'&&index===0&&state.discovered.includes('aether')))return;
 gcOriginalDiscoverPlace(realmId,index);
 const secret=GC_SECRET_MISSIONS.find(x=>x.realm===realmId&&!state.secretItems.includes(x.item));
 if(secret&&((realmId==='verdant'&&index===3)||(realmId==='pyra'&&index===2)||(realmId==='tide'&&index===2)||(realmId==='sky'&&index===2)||(realmId==='umbra'&&index===2)||(realmId==='frost'&&index===2))){
  state.secretItems.push(secret.item);state.inventory.push({name:secret.item,type:'Secret Relic',rarity:'Epic',icon:'✧',desc:'A hidden relic that reveals a secret mission.'});state.activity.unshift('Hidden item discovered: '+secret.item+'. A secret mission has appeared.');saveState();toast('Hidden item found: '+secret.item+' · Secret mission unlocked!');
 }
 if(state.storyTierProgress[state.storyTier])state.storyTierProgress[state.storyTier].capitals=STORY_CHAPTERS.filter(ch=>chapterCapitalDiscovered(ch)).map(ch=>ch.realm);
 gcRenderPanels();gcRenderQuestList();gcRenderInventory();
};
const gcOriginalCompleteQuest=completeQuest;
completeQuest=function(id){
 const before=state.completed.length;gcOriginalCompleteQuest(id);
 if(state.completed.length>before){state.coins+=QUESTS.find(x=>x.id===id)?.reward||0;state.achievementCounters.missions=(state.achievementCounters.missions||0)+1;saveState();gcRenderPanels();gcRenderEconomy()}
};
const gcOriginalRenderAll=renderAll;
renderAll=function(){gcOriginalRenderAll();gcRenderPanels();gcRenderQuestList();gcRenderInventory()};
const gcOriginalShowView=showView;
showView=function(name){gcOriginalShowView(name);if(name==='achievements')gcRenderAchievementsPage();if(name==='quests'){gcRenderPanels();gcRenderQuestList()}if(name==='inventory'){gcRenderEconomy();gcRenderInventory()}};
function gcInit(){
 gcEnsureState();gcAddPanels();
 const oldDifficulty=state.storyTier;if(!GC_STORY_TIERS.some(x=>x.id===oldDifficulty))state.storyTier='wayfarer';
 gcRenderPanels();gcRenderQuestList();gcRenderInventory();
 if(!cloudToken())gcApplyDailySurvivalTick();
}
gcInit();


/* Integration refinements for the combined stages */
gcRenderCampaign=function(){
 const root=document.getElementById('gc-campaign-panel');if(!root)return;
 const active=GC_STORY_TIERS.find(x=>x.id===state.storyTier)||GC_STORY_TIERS[0];
 state.storyTierProgress[active.id]=state.storyTierProgress[active.id]||{chapters:[],completed:false};
 const progress=state.storyTierProgress[active.id],chapters=Array.isArray(progress.chapters)?progress.chapters:[];
 const tiers=GC_STORY_TIERS.map(t=>{const unlocked=gcUnlockedTier(t.id),done=!!(state.storyTierProgress[t.id]&&state.storyTierProgress[t.id].completed),selected=t.id===active.id;return '<div class="gc-tier '+(selected?'selected':'')+'"><div><strong>'+t.name+'</strong><small>'+t.difficulty+' · '+(done?'Completed':unlocked?'Unlocked':'Complete the previous tier’s seven chapters')+'</small><p>'+t.desc+'</p></div><button class="button" '+(!unlocked||selected?'disabled':'')+' onclick="gcSelectTier(\''+t.id+'\')">'+(selected?'Selected':done?'Replay':'Select')+'</button></div>'}).join('');
 const chapterRows=STORY_CHAPTERS.map((ch,i)=>{const realm=realmById(ch.realm),done=chapters.includes(ch.realm),previous=i===0||chapters.includes(STORY_CHAPTERS[i-1].realm),discovered=chapterCapitalDiscovered(ch),rankOk=rankAllowed(state.character.rank,realm.rank),available=discovered&&rankOk&&previous&&!done;return '<div class="gc-story-tier-chapter"><div><strong>'+ch.chapter+' · '+ch.title+'</strong><small>'+realm.capital+' · '+(done?'Chapter completed':!discovered?'Discover the capital first':!rankOk?'Requires Rank '+ch.rank+' or better':!previous?'Complete the previous chapter':'Ready to complete')+'</small></div><button class="button" '+(!available?'disabled':'')+' onclick="gcCompleteTierChapter(\''+ch.realm+'\')">'+(done?'Complete':'Record chapter')+'</button></div>'}).join('');
 root.innerHTML='<div class="gc-panel-heading"><div><div class="eyebrow">THE SEVEN-REALM CAMPAIGN</div><h3>Story difficulty</h3><p>Complete all seven chapter objectives in one tier to unlock the next tier.</p></div><span class="pill">'+chapters.length+'/7 chapters</span></div>'+tiers+'<div class="gc-campaign-note"><strong>Current rules: '+active.difficulty+'</strong><p>'+(active.id==='eclipse'?'Hard mode enables hunger and feeding, health care, and more tactical enemy behavior.':'Hunger and feeding are disabled. Health care uses standard recovery.')+'</p></div><div class="gc-tier-chapters"><h4>'+active.name+' · Chapter objectives</h4>'+chapterRows+'</div>';
};
function gcCompleteTierChapter(realmId){
 const ch=STORY_CHAPTERS.find(x=>x.realm===realmId);if(!ch)return;
 const progress=state.storyTierProgress[state.storyTier]||(state.storyTierProgress[state.storyTier]={chapters:[],completed:false});
 const chapters=progress.chapters||(progress.chapters=[]),i=STORY_CHAPTERS.findIndex(x=>x.realm===realmId);
 if(!chapterCapitalDiscovered(ch)||!rankAllowed(state.character.rank,realmById(realmId).rank)||(i>0&&!chapters.includes(STORY_CHAPTERS[i-1].realm))||chapters.includes(realmId)){toast('This chapter objective is not ready.');return}
 chapters.push(realmId);if(chapters.length===7){progress.completed=true;state.coins+=300;state.rareCoins+=1;state.activity.unshift('Completed the '+state.storyTier+' seven-realm chronicle.');toast('Seven-chapter chronicle complete! The next difficulty tier is unlocked.')}else toast(ch.chapter+' recorded.');
 saveState();gcRenderCampaign();gcRenderAchievements();gcRenderEconomy();
}
gcSelectTier=function(id){if(!gcUnlockedTier(id)){toast('Complete all seven chapters of the previous story tier first.');return}state.storyTier=id;state.storyTierProgress[id]=state.storyTierProgress[id]||{chapters:[],completed:false};saveState();gcRenderCampaign();gcRenderSurvival();toast('Story difficulty set to '+GC_STORY_TIERS.find(x=>x.id===id).difficulty+'.')};
GC_EVENT_DEFS.splice(5,0,['mothers','Mothers’ Day','♡',5,21,'Honor mothers and the people who nurture and protect their families.']);
const gcOldDateForEvent=gcDateForEvent;
gcDateForEvent=function(def,year){
 if(def[0]==='mothers'){let x=new Date(year,5,1),count=0;while(true){if(x.getDay()===0&&++count===3)return x;x.setDate(x.getDate()+1)}}
 return gcOldDateForEvent(def,year);
};
const gcOldRenderEvents=gcRenderEvents;
gcRenderEvents=function(){
 gcOldRenderEvents();
 const now=new Date(),active=gcActiveEvent(now),month=now.getMonth();
 const season=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][month];
 document.body.dataset.gcSeason=season;
 document.body.classList.toggle('gc-event-active',!!active);
 document.body.dataset.gcEvent=active?active.def[0]:'';
};
const gcOldRenderEconomy=gcRenderEconomy;
gcRenderEconomy=function(){
 gcOldRenderEconomy();
 const root=document.getElementById('gc-shop-content');if(!root||root.querySelector('#gc-trade-seal'))return;
 const trade=document.createElement('div');trade.className='gc-trade-panel';trade.innerHTML='<p>Exchange rare Concordance Seals for standard currency.</p><button class="button" id="gc-trade-seal" '+(state.rareCoins<1?'disabled':'')+'>Trade 1 rare seal for 100 coins</button>';
 root.appendChild(trade);trade.querySelector('button').onclick=()=>{if(state.rareCoins<1)return;state.rareCoins--;state.coins+=100;state.achievementCounters=state.achievementCounters||{};state.achievementCounters.rareTrades=(state.achievementCounters.rareTrades||0)+1;saveState();gcRenderEconomy();gcRenderAchievements();toast('Traded 1 rare seal for 100 coins.')};
};
gcEnsureState();state.storyTierProgress[state.storyTier]=state.storyTierProgress[state.storyTier]||{chapters:[],completed:false};
gcRenderPanels();


/* Achievement/profile and overlapping annual-event integration */



gcEnsureState=function(){
 state.storyTier=state.storyTier||'wayfarer';state.storyTierProgress=state.storyTierProgress||{};state.secretItems=Array.isArray(state.secretItems)?state.secretItems:[];state.secretCompleted=Array.isArray(state.secretCompleted)?state.secretCompleted:[];
 state.hunger=Number.isFinite(state.hunger)?state.hunger:100;state.equipped=state.equipped||{};state.coins=Number(state.coins)||0;state.rareCoins=Number(state.rareCoins)||0;state.pets=Array.isArray(state.pets)?state.pets:[];state.achievements=state.achievements||{};state.eventRecords=state.eventRecords||{};state.clan=state.clan||null;
 state.achievementCounters=state.achievementCounters||{};state.storyTierProgress[state.storyTier]=state.storyTierProgress[state.storyTier]||{chapters:[],completed:false};
};
function gcActiveEvents(now){
 const found=[];
 for(const def of GC_EVENT_DEFS){for(const y of [now.getFullYear()-1,now.getFullYear(),now.getFullYear()+1]){
  const target=gcDateForEvent(def,y),start=new Date(target);start.setDate(start.getDate()-7);const end=new Date(start);end.setDate(end.getDate()+28);
  if(now>=start&&now<end)found.push({def,target,start,end,year:y});
 }}
 return found.sort((a,b)=>a.start-b.start);
}
gcRenderEvents=function(){
 const root=document.getElementById('gc-event-calendar');if(!root)return;const now=new Date(),active=gcActiveEvents(now);
 if(!active.length){
  const next=GC_EVENT_DEFS.map(def=>{const target=gcDateForEvent(def,now.getFullYear());let start=new Date(target);start.setDate(start.getDate()-7);if(start<now){const t=gcDateForEvent(def,now.getFullYear()+1);start=new Date(t);start.setDate(start.getDate()-7)}return {def,start}}).sort((a,b)=>a.start-b.start)[0];
  root.innerHTML='<div class="eyebrow">ANNUAL EVENT CALENDAR</div><h3>No event is active today</h3><p>Next event: '+next.def[1]+' begins '+next.start.toLocaleDateString()+'. Seasonal presentation remains active between events.</p>';
 }else{
  root.innerHTML='<div class="eyebrow">ANNUAL EVENT CALENDAR</div><h3>'+active.length+' active celebration'+(active.length===1?'':'s')+'</h3>'+active.map(a=>{
   const key=gcEventKey(a);state.eventRecords[key]=state.eventRecords[key]||{difficulty:null,claimed:false};const rec=state.eventRecords[key],def=a.def;
   const items=['Festival Crest','Event Cloak','Commemorative Token','Seasonal Companion Treat','Limited Banner'];
   return '<article class="gc-calendar-event"><div class="gc-event-banner"><span>'+def[2]+'</span><div><div class="eyebrow">ACTIVE ANNUAL EVENT · '+def[1]+'</div><h3>'+def[1]+'</h3><p>'+def[5]+'</p><small>'+a.start.toLocaleDateString()+' – '+a.end.toLocaleDateString()+'</small></div></div>'+(rec.difficulty?'<p>Event mission difficulty: <strong>'+rec.difficulty+'</strong> · locked for this recurrence.</p>':'<label class="gc-field">Choose event mission difficulty<select id="gc-event-difficulty-'+key+'"><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option></select></label><button class="button button-gold" onclick="gcChooseEventDifficulty(\''+key+'\')">Confirm event difficulty</button>')+'<div class="gc-event-items"><strong>Five event-only rewards</strong>'+items.map((x,i)=>'<span>'+['✦','◈','❖','♡','⚑'][i]+' '+x+'</span>').join('')+'</div><button class="button button-gold" '+(!rec.difficulty||rec.claimed?'disabled':'')+' onclick="gcCompleteEvent(\''+key+'\')">'+(rec.claimed?'Event mission completed':'Complete event mission')+'</button></article>';
  }).join('');
 }
 const season=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][now.getMonth()];
 const monthKey=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 if(state.seasonalThemeMonth!==monthKey){state.seasonalTheme=season;state.seasonalThemeMonth=monthKey}
 document.body.dataset.gcSeason=state.seasonalTheme;
 document.body.classList.toggle('gc-event-active',active.length>0);
 document.body.dataset.gcEvent=active.map(x=>x.def[0]).join(',');
 saveState();
};
gcChooseEventDifficulty=function(key){
 const rec=state.eventRecords[key];if(!rec||rec.difficulty)return;
 const select=document.getElementById('gc-event-difficulty-'+key),v=select?.value;if(!v)return;
 rec.difficulty=v;saveState();gcRenderEvents();toast('Event difficulty saved for this recurrence.');
};
gcCompleteEvent=function(key){
 const rec=state.eventRecords[key];if(!rec?.difficulty||rec.claimed)return;
 const active=gcActiveEvents(new Date()).find(x=>gcEventKey(x)===key);if(!active)return;
 const multiplier={Easy:1,Medium:2,Hard:3}[rec.difficulty];rec.claimed=true;state.coins+=75*multiplier;state.rareCoins+=rec.difficulty==='Hard'?2:rec.difficulty==='Medium'?1:0;
 for(const name of ['Festival Crest','Event Cloak','Commemorative Token','Seasonal Companion Treat','Limited Banner'])state.inventory.push({name:name+' · '+active.def[1],type:'Event Item',rarity:'Rare',icon:active.def[2],desc:'Limited event reward.',eventItem:true});
 state.activity.unshift('Completed annual event: '+active.def[1]+'.');saveState();gcRenderEvents();gcRenderAchievements();gcRenderEconomy();renderInventory();toast('Event rewards claimed!');
};
gcEnsureState();

gcRenderPanels();


/* Stage 6/8 refinements: tactical hard-mode encounters and rare-seal discounts */
const gcBasePlayerAction=playerAction;
playerAction=function(action){
 const previousLog=battle&&battle.log?battle.log.length:0;
 gcBasePlayerAction(action);
 if(state.storyTier==='eclipse'&&battle&&!battle.over&&battle.log.length>previousLog){
  battle.turn=(battle.turn||0)+1;
  if(battle.turn%3===0){
   const tacticalDamage=18;battle.playerHp=Math.max(0,battle.playerHp-tacticalDamage);
   battle.log.push('The construct executes a coordinated feint for '+tacticalDamage+' additional damage.');state.achievementCounters=state.achievementCounters||{};state.achievementCounters.hardFeints=(state.achievementCounters.hardFeints||0)+1;
   state.health=battle.playerHp;
   if(battle.playerHp<=0){battle.over=true;battle.log.push('You are forced to withdraw from the tactical encounter.')}
   saveState();renderCombat();
  }
 }
};
const gcBaseRenderEconomy=gcRenderEconomy;
gcRenderEconomy=function(){
 gcBaseRenderEconomy();
 const root=document.getElementById('gc-shop-content');if(!root)return;
 root.querySelectorAll('[data-gear-discount]').forEach(x=>x.remove());
 root.querySelectorAll('.gc-shop-item').forEach(card=>{
  const button=card.querySelector('button[onclick^="gcBuyGear"]');if(!button||button.disabled||state.rareCoins<1)return;
  const match=button.getAttribute('onclick').match(/gcBuyGear\('([^']+)'\)/);if(!match)return;
  const id=match[1],item=GC_GEAR.find(x=>x.id===id);if(!item)return;
  const discount=document.createElement('button');discount.className='button';discount.dataset.gearDiscount='1';discount.textContent='Use 1 rare seal · 25% off';discount.onclick=()=>gcBuyGearDiscount(id);
  card.appendChild(discount);
 });
};
function gcBuyGearDiscount(id){
 const item=GC_GEAR.find(x=>x.id===id);if(!item||state.inventory.some(x=>x.gearId===id))return;
 const rawSpecies=state.character.species||state.character.race||'Human',species=String(rawSpecies).charAt(0).toUpperCase()+String(rawSpecies).slice(1).toLowerCase();
 if(!item.species.includes(species)){toast('This equipment is not compatible with your species.');return}
 const discounted=Math.ceil(item.cost*.75);
 if(state.rareCoins<item.rare+1||state.coins<discounted){toast('You need '+discounted+' coins and '+(item.rare+1)+' rare seals for the discounted purchase.');return}
 state.coins-=discounted;state.rareCoins-=item.rare+1;state.achievementCounters=state.achievementCounters||{};state.achievementCounters.rareTrades=(state.achievementCounters.rareTrades||0)+1;
 state.inventory.push({name:item.name,type:item.slot,slot:item.slot,rarity:item.rarity,icon:item.icon,desc:item.desc,gearId:item.id});
 saveState();gcRenderEconomy();renderInventory();toast('Purchased '+item.name+' with a rare-seal discount.');
}


/* VERSION 1 STAGES 9–10: secure moderation, presentation, and endgame */
const GC_ENDGAME_DISPATCHES=[
 {id:'peacekeepers',title:'The Peacekeeper Patrol',icon:'✧',desc:'Escort envoys through a newly reopened trade corridor.',relic:'Concordant Peace Sigil'},
 {id:'relicwatch',title:'The Relic Watch',icon:'◇',desc:'Secure an unstable relic before its power disturbs the realms.',relic:'Eternal Watchstone'},
 {id:'lastembers',title:'The Last Embers',icon:'♨',desc:'Resolve a final enemy remnant without breaking the new peace.',relic:'Ember of Reconciliation'}
];
function gcLocalDay(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function gcRenderEndgame(){
 const root=document.getElementById('gc-endgame-panel');if(!root)return;
 state.endgameRecords=state.endgameRecords||{};
 const unlocked=!!(state.storyTierProgress&&state.storyTierProgress.eclipse&&state.storyTierProgress.eclipse.completed);
 if(!unlocked){root.innerHTML='<div class="eyebrow">AFTER THE FINAL CHRONICLE</div><h3>The Concordance Endgame</h3><p class="muted">Complete all seven chapters of the Eclipse Chronicle to unlock repeatable Peacekeeper Dispatches and legendary relics.</p><span class="pill">Locked · Final story tier required</span>';return}
 const today=gcLocalDay();
 const cards=GC_ENDGAME_DISPATCHES.map(m=>{
  const records=Array.isArray(state.endgameRecords[m.id])?state.endgameRecords[m.id]:[];
  const done=records.includes(today),owns=(state.endgameRelics||[]).includes(m.relic);
  return '<article class="gc-endgame-card"><span>'+m.icon+'</span><div><strong>'+m.title+'</strong><p>'+m.desc+'</p><small>'+(done?'Completed today':owns?'Relic secured · daily dispatch available':'Legendary relic: '+m.relic)+'</small></div><button type="button" class="button '+(!done?'button-gold':'')+'" data-endgame-id="'+m.id+'" '+(done?'disabled':'')+'>'+(done?'Complete':'Resolve dispatch')+'</button></article>';
 }).join('');
 root.innerHTML='<div class="eyebrow">THE WAR IS OVER · THE WORK CONTINUES</div><h3>Peacekeeper Dispatches</h3><p class="muted">The seven realms are at peace, but protecting that peace is an ongoing duty. Each dispatch can be completed once per day and awards coins, Merit Marks, and a unique legendary relic the first time.</p><div class="gc-endgame-grid">'+cards+'</div><div class="gc-wallet"><strong>Dispatches completed: '+(Number(state.endgameDispatchCount)||0)+'</strong><strong>Rare seals: '+state.rareCoins+'</strong></div>';
 root.querySelectorAll('[data-endgame-id]').forEach(button=>button.addEventListener('click',()=>gcCompleteEndgameDispatch(button.dataset.endgameId)));
}
function gcCompleteEndgameDispatch(id){
 const mission=GC_ENDGAME_DISPATCHES.find(x=>x.id===id),unlocked=!!(state.storyTierProgress&&state.storyTierProgress.eclipse&&state.storyTierProgress.eclipse.completed);
 if(!mission||!unlocked){toast('Complete the Eclipse Chronicle before taking endgame dispatches.');return}
 state.endgameRecords=state.endgameRecords||{};
 const today=gcLocalDay(),records=Array.isArray(state.endgameRecords[id])?state.endgameRecords[id]:[];
 if(records.includes(today)){toast('This dispatch has already been completed today.');return}
 records.push(today);state.endgameRecords[id]=records.slice(-90);
 state.endgameDispatchCount=(Number(state.endgameDispatchCount)||0)+1;
 state.character.merit=(Number(state.character.merit)||0)+25;state.coins=(Number(state.coins)||0)+180;
 state.endgameRelics=Array.isArray(state.endgameRelics)?state.endgameRelics:[];
 if(!state.endgameRelics.includes(mission.relic)){
  state.endgameRelics.push(mission.relic);
  state.inventory.push({name:mission.relic,type:'Collectible',rarity:'Legendary',icon:mission.icon,desc:'A legendary symbol of the peace secured across the Seven Realms.'});
 }
 if(state.endgameDispatchCount%3===0)state.rareCoins=(Number(state.rareCoins)||0)+1;
 state.activity.unshift('Completed endgame dispatch: '+mission.title+'.');
 saveState();gcRenderEndgame();gcRenderEconomy();renderInventory();renderDashboard();
 toast('Dispatch resolved! +180 coins, +25 Merit'+(state.endgameDispatchCount%3===0?' and 1 rare seal.':'.'));
}
const gcBaseAddPanelsV10=gcAddPanels;
gcAddPanels=function(){
 gcBaseAddPanelsV10();
 const quests=document.getElementById('view-quests');
 if(quests&&!document.getElementById('gc-endgame-panel'))quests.insertAdjacentHTML('beforeend','<section class="panel gc-endgame-panel" id="gc-endgame-panel"></section>');
};
const gcBaseEnsureStateV10=gcEnsureState;
gcEnsureState=function(){
 gcBaseEnsureStateV10();
 state.presentation=state.presentation||{sound:false,effects:true,reducedMotion:false};
 if(typeof state.presentation.sound!=='boolean')state.presentation.sound=false;
 if(typeof state.presentation.effects!=='boolean')state.presentation.effects=true;
 if(typeof state.presentation.reducedMotion!=='boolean')state.presentation.reducedMotion=false;
 state.endgameRecords=state.endgameRecords||{};
 state.endgameRelics=Array.isArray(state.endgameRelics)?state.endgameRelics:[];
 state.endgameDispatchCount=Math.max(0,Number(state.endgameDispatchCount)||0);
};
let gcAudioContext=null,gcAmbientOscillators=[],gcAmbientGain=null,gcRetiringAudio=[],gcUiSoundListenerInstalled=false;
let gcBackdropRefreshTimer=null,gcBackdropVisibilityListenerInstalled=false;
let gcMusicTimer=null,gcMusicTrackKey=null,gcMusicStep=0,gcMusicPhrase=[],gcMusicBar=0,gcMusicChordIndex=-1;
const GC_BRANCH_MUSIC={
 terrafort:{root:196,scale:[0,2,4,7,9,12,14,16,19,21],progression:[[0,4,7],[5,9,12],[3,7,10],[4,7,11],[0,4,7],[2,5,9],[3,7,10],[4,7,11]],tempo:690,melodyRange:12,lead:.12,pad:.026,style:'woodland'},
 naval:{root:146.83,scale:[0,2,3,7,9,12,14,15,19,21],progression:[[0,3,7],[5,9,12],[3,7,10],[0,5,9],[8,12,15],[5,9,12],[3,7,10],[0,5,9]],tempo:760,melodyRange:12,lead:.105,pad:.024,style:'ocean'},
 aerial:{root:220,scale:[0,2,4,7,9,12,14,16,19,21],progression:[[0,4,7],[2,5,9],[5,9,12],[4,7,11],[0,4,7],[3,7,10],[2,5,9],[4,7,11]],tempo:610,melodyRange:19,lead:.105,pad:.022,style:'sky'},
 vanguard:{root:164.81,scale:[0,2,4,7,9,12,14,16,19,21],progression:[[0,4,7],[3,7,10],[5,9,12],[4,7,11],[2,5,9],[3,7,10],[0,4,7],[4,7,11]],tempo:640,melodyRange:12,lead:.13,pad:.03,style:'heroic'},
 dreadmarch:{root:110,scale:[0,2,3,5,7,8,10,12,14,15],progression:[[0,3,7],[8,12,15],[5,8,12],[3,7,10],[0,3,7],[10,14,17],[5,8,12],[3,7,10]],tempo:720,melodyRange:12,lead:.12,pad:.032,style:'martial'},
 abyssal:{root:130.81,scale:[0,2,3,5,7,9,10,12,14,15],progression:[[0,3,7],[5,9,12],[10,14,17],[3,7,10],[0,3,7],[8,12,15],[10,14,17],[3,7,10]],tempo:790,melodyRange:12,lead:.105,pad:.03,style:'abyssal'},
 ebonwing:{root:207.65,scale:[0,2,4,6,7,9,11,12,14,16],progression:[[0,4,7],[6,9,12],[2,6,9],[4,7,11],[0,4,7],[5,9,12],[2,6,9],[4,7,11]],tempo:570,melodyRange:19,lead:.11,pad:.026,style:'nocturne'}
};
function gcCurrentMusicBranch(){return state.character?.branchId||null}
function gcTrackFrequency(track,semitones){return track.root*Math.pow(2,semitones/12)}
function gcTrackNote(frequency,duration=1,volume=.08,kind='violin'){
 if(!gcAudioContext||!gcAmbientGain||!Number.isFinite(frequency))return;
 const ctx=gcAudioContext,now=ctx.currentTime,osc=ctx.createOscillator(),osc2=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 const vibrato=ctx.createOscillator(),vibratoGain=ctx.createGain();
 const settings={violin:{wave:'sawtooth',cutoff:3900,detune:5,attack:.12,release:.34},viola:{wave:'sawtooth',cutoff:2400,detune:3,attack:.2,release:.42},cello:{wave:'sawtooth',cutoff:1050,detune:2,attack:.25,release:.48},harp:{wave:'triangle',cutoff:5200,detune:1,attack:.008,release:.55}};
 const p=settings[kind]||settings.violin;
 osc.type=p.wave;osc.frequency.setValueAtTime(frequency,now);osc.detune.setValueAtTime(-p.detune,now);
 osc2.type=kind==='harp'?'sine':p.wave;osc2.frequency.setValueAtTime(frequency,now);osc2.detune.setValueAtTime(p.detune,now);
 filter.type='lowpass';filter.frequency.setValueAtTime(p.cutoff,now);filter.Q.value=.65;
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+p.attack);
 gain.gain.setValueAtTime(Math.max(.0002,volume),now+Math.max(p.attack,duration*.72));
 gain.gain.exponentialRampToValueAtTime(.0001,now+duration+p.release);
 vibrato.frequency.value=4.2+Math.random()*1.2;vibratoGain.gain.value=kind==='harp'?0:4.5;
 vibrato.connect(vibratoGain);vibratoGain.connect(osc.detune);vibratoGain.connect(osc2.detune);
 osc.connect(filter);osc2.connect(filter);filter.connect(gain);gain.connect(gcAmbientGain);
 osc.start(now);osc2.start(now);vibrato.start(now);
 osc.stop(now+duration+p.release+.03);osc2.stop(now+duration+p.release+.03);vibrato.stop(now+duration+p.release+.03);
 gcAmbientOscillators.push(osc,osc2,vibrato);
 osc.onended=()=>{gcAmbientOscillators=gcAmbientOscillators.filter(node=>node!==osc&&node!==osc2&&node!==vibrato)};
}
window.gcPlayFieldSfx=function(kind='attack'){
 if(!state.presentation?.sound||!state.presentation?.effects||!gcAudioContext||!gcAmbientGain)return;
 const cues={
  attack:[[523.25,.14,.035,'harp'],[783.99,.22,.025,'violin']],
  guard:[[220,.2,.04,'cello'],[329.63,.18,.025,'viola']],
  dodge:[[659.25,.12,.03,'harp'],[987.77,.16,.022,'violin']],
  hit:[[164.81,.24,.04,'cello'],[246.94,.16,.025,'viola']],
  telegraph:[[146.83,.34,.035,'cello'],[220,.28,.025,'viola'],[329.63,.2,.02,'violin']],
  revive:[[392,.18,.025,'harp'],[523.25,.22,.03,'viola'],[783.99,.3,.025,'violin']],
  sigil:[[659.25,.13,.025,'harp'],[987.77,.2,.02,'violin'],[1318.51,.26,.016,'harp']],
  cache:[[196,.2,.03,'cello'],[392,.22,.025,'harp'],[587.33,.25,.02,'viola']],
  success:[[523.25,.2,.025,'harp'],[659.25,.24,.025,'viola'],[783.99,.36,.03,'violin']],
  guardianImpact:[[110,.3,.05,'cello'],[164.81,.26,.04,'cello'],[246.94,.2,.025,'viola']],
  patrolMelee:[[196,.12,.035,'cello'],[293.66,.14,.025,'viola']],
  patrolHeavy:[[82.41,.32,.055,'cello'],[123.47,.25,.04,'cello'],[185,.18,.025,'viola']],
  patrolArcane:[[493.88,.14,.025,'viola'],[739.99,.2,.02,'violin'],[987.77,.24,.018,'harp']],
  patrolPounce:[[392,.1,.03,'cello'],[587.33,.12,.025,'viola'],[880,.16,.02,'violin']],
  patrolFeint:[[329.63,.12,.02,'viola'],[440,.16,.02,'violin']],
  patrolCharge:[[98,.22,.045,'cello'],[146.83,.2,.035,'cello'],[220,.16,.025,'viola']]
 };
 (cues[kind]||cues.attack).forEach(([frequency,duration,volume,instrument],index)=>{
  setTimeout(()=>gcTrackNote(frequency,duration,volume,instrument),index*65);
 });
};
function gcBuildMusicPhrase(track){
 const phrase=[],count=64,scale=track.scale;
 let previous=3+Math.floor(Math.random()*3);
 const contours=[
  [0,2,1,3,2,4,3,1,2,4,5,4,3,2,1,0],
  [2,1,3,4,2,5,4,3,1,2,4,6,5,3,2,1],
  [0,1,3,2,4,5,3,2,4,6,5,4,2,3,1,0],
  [3,2,1,4,5,3,2,4,6,5,3,4,2,1,3,0],
  [1,3,4,2,5,3,6,4,2,5,4,6,3,2,1,0],
  [4,2,5,3,1,4,6,5,3,1,2,4,5,3,2,0]
 ];
 const contourOrder=contours.map((_,i)=>i).sort(()=>Math.random()-.5);
 for(let i=0;i<count;i++){
  const section=Math.floor(i/16),local=i%16;
  const contour=contours[contourOrder[section%contourOrder.length]];
  if(local%8===6&&Math.random()<.42){phrase.push(null);continue}
  const development=section===1?1:section===2?-1:section===3?2:0;
  let degree=contour[local]+development+(Math.random()<.24?Math.floor(Math.random()*3)-1:0);
  degree=Math.max(0,Math.min(scale.length-1,degree));
  if(Math.random()<.17)degree=Math.max(0,Math.min(scale.length-1,previous+(Math.random()<.5?-1:1)));
  previous=degree;
  const octave=Math.random()<.14?24:Math.random()<.2?0:12;
  phrase.push(scale[degree]+octave);
 }
 return phrase;
}
function gcPlayChord(track,chordIndex){
 const chord=track.progression[chordIndex%track.progression.length];
 chord.forEach((interval,index)=>{
  const note=track.root*Math.pow(2/(2),0)*Math.pow(2,interval/12);
  gcTrackNote(note,5.4,track.pad*(index===0?1:.72),'viola');
  if(index===0)gcTrackNote(note/2,4.8,track.pad*.9,'cello');
 });
}
function gcCurrentMusicProfile(now=new Date()){
 const branchId=gcCurrentMusicBranch(),base=GC_BRANCH_MUSIC[branchId];
 if(!base)return null;
 const month=now.getUTCMonth(),day=now.getUTCDate();
 const season=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][month];
 const seasonal=day>=16;
 const moods={
  spring:{semitones:2,tempo:.96,lead:1.02,pad:1.12,range:1.08},
  summer:{semitones:5,tempo:.91,lead:1.12,pad:.9,range:1.12},
  autumn:{semitones:-2,tempo:1.1,lead:.92,pad:1.22,range:.88},
  winter:{semitones:-5,tempo:1.06,lead:.88,pad:1.3,range:.9}
 };
 const mood=seasonal?moods[season]:{semitones:0,tempo:1,lead:1,pad:1,range:1};
 const track={...base,root:base.root*Math.pow(2,mood.semitones/12),tempo:Math.max(420,Math.round(base.tempo*mood.tempo)),lead:base.lead*mood.lead,pad:base.pad*mood.pad,melodyRange:Math.max(8,Math.round(base.melodyRange*mood.range))};
 return {key:branchId+(seasonal?':'+season:''),branchId,season,seasonal,track};
}
function gcPrepareAudioContext(){
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass){toast('This browser does not support optional game audio.');return false}
 try{
  if(!gcAudioContext)gcAudioContext=new AudioContextClass();
  if(gcAudioContext.state==='suspended')gcAudioContext.resume().catch(()=>{});
  return true;
 }catch(error){return false}
}
function gcStartAmbientAudio(){
 if(!state.presentation?.sound||!state.character?.branchChosen||!gcCurrentMusicBranch())return;
 if(!gcPrepareAudioContext()){state.presentation.sound=false;gcUpdatePresentationControls();return}
 const profile=gcCurrentMusicProfile();
 if(!profile)return;
 const musicKey=profile.key,track=profile.track;
 if(gcMusicTrackKey===musicKey&&gcMusicTimer)return;
 if(gcMusicTimer){clearTimeout(gcMusicTimer);gcMusicTimer=null}
 const now=gcAudioContext.currentTime;
 const retiringGain=gcAmbientGain,retiringOscillators=gcAmbientOscillators;
 gcAmbientOscillators=[];
 if(retiringGain){
  try{
   retiringGain.gain.cancelScheduledValues(now);
   retiringGain.gain.setValueAtTime(Math.max(.0001,retiringGain.gain.value||.0001),now);
   retiringGain.gain.linearRampToValueAtTime(.0001,now+2.8);
   const retiring={gain:retiringGain,oscillators:retiringOscillators,timer:null};
   retiring.timer=setTimeout(()=>{
    retiring.oscillators.forEach(osc=>{try{osc.stop()}catch(e){}});
    try{retiring.gain.disconnect()}catch(e){}
    gcRetiringAudio=gcRetiringAudio.filter(item=>item!==retiring);
   },2900);
   gcRetiringAudio.push(retiring);
  }catch(e){}
 }
 gcMusicTrackKey=musicKey;gcMusicStep=0;gcMusicBar=0;gcMusicChordIndex=-1;gcMusicPhrase=gcBuildMusicPhrase(track);
 gcAmbientGain=gcAudioContext.createGain();gcAmbientGain.gain.setValueAtTime(.0001,now);gcAmbientGain.gain.linearRampToValueAtTime(.78,now+2.8);gcAmbientGain.connect(gcAudioContext.destination);
 const playNext=()=>{
  if(!state.presentation?.sound||!state.character?.branchChosen){gcStopAmbientAudio();return}
  const currentProfile=gcCurrentMusicProfile();
  if(!currentProfile){gcStopAmbientAudio();return}
  if(currentProfile.key!==musicKey||gcMusicTrackKey!==musicKey){gcStartAmbientAudio();return}
  const step=gcMusicStep%64,bar=Math.floor(step/8),chordIndex=(gcMusicBar+bar)%track.progression.length;
  if(step%8===0&&chordIndex!==gcMusicChordIndex){gcMusicChordIndex=chordIndex;gcPlayChord(track,chordIndex)}
  const melody=gcMusicPhrase[step];
  if(melody!==null&&melody!==undefined){
   const freq=gcTrackFrequency(track,melody);
   gcTrackNote(freq,step%8===0?1.12:.72,track.lead,'violin');
   if(step%4===2)gcTrackNote(freq/2,1.25,track.lead*.34,'cello');
  }
  if(step%4===0){
   const chord=track.progression[chordIndex],tone=chord[(step/4|0)%chord.length];
   gcTrackNote(gcTrackFrequency(track,tone+24),.72,.026,'harp');
  }
  if(step%8===4&&Math.random()<.75){
   const chord=track.progression[chordIndex],tone=chord[Math.floor(Math.random()*chord.length)];
   gcTrackNote(gcTrackFrequency(track,tone-12),1.8,.045,'cello');
  }
  if(step%8===3||step%8===7){
   const chord=track.progression[chordIndex],tone=chord[(bar+step)%chord.length];
   gcTrackNote(gcTrackFrequency(track,tone+7),1.35,track.lead*.22,'viola');
  }
  gcMusicStep++;
  if(gcMusicStep%64===0){gcMusicBar++;gcMusicPhrase=gcBuildMusicPhrase(track)}
  const swing=(gcMusicStep%2===0?1.045:.955);
  gcMusicTimer=setTimeout(playNext,track.tempo*swing);
 };
 playNext();
}
function gcStopAmbientAudio(){
 if(gcMusicTimer){clearTimeout(gcMusicTimer);gcMusicTimer=null}
 if(gcAudioContext){
  const now=gcAudioContext.currentTime;
  try{
   if(gcAmbientGain){gcAmbientGain.gain.cancelScheduledValues(now);gcAmbientGain.gain.setTargetAtTime(.0001,now,.035)}
   gcAmbientOscillators.forEach(osc=>{try{osc.stop(now+.14)}catch(e){}});
   gcRetiringAudio.forEach(item=>{
    clearTimeout(item.timer);
    try{item.gain.gain.cancelScheduledValues(now);item.gain.gain.setTargetAtTime(.0001,now,.035)}catch(e){}
    item.oscillators.forEach(osc=>{try{osc.stop(now+.14)}catch(e){}});
    try{item.gain.disconnect()}catch(e){}
   });
  }catch(e){}
 }
 gcRetiringAudio=[];gcAmbientOscillators=[];gcAmbientGain=null;gcMusicTrackKey=null;gcMusicPhrase=[];gcMusicStep=0;gcMusicBar=0;gcMusicChordIndex=-1;
}
function gcSyncBranchMusic(){
 if(!state.presentation?.sound||!state.character?.branchChosen||!gcCurrentMusicBranch()){gcStopAmbientAudio();return}
 const profile=gcCurrentMusicProfile();
 if(profile&&gcMusicTrackKey!==profile.key)gcStartAmbientAudio();
}
function gcPlayUiSound(){
 if(!state.presentation?.sound||!state.character?.branchChosen||!gcAudioContext)return;
 try{
  const osc=gcAudioContext.createOscillator(),gain=gcAudioContext.createGain(),now=gcAudioContext.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(587.33,now);osc.frequency.exponentialRampToValueAtTime(783.99,now+.09);
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.025,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.19);
  osc.connect(gain);gain.connect(gcAudioContext.destination);osc.start(now);osc.stop(now+.2);
 }catch(e){}
}
function gcToggleAudio(){
 gcEnsureState();
 if(state.presentation.sound&&state.character?.branchChosen&&(!gcAudioContext||gcAudioContext.state==='suspended')){
  gcPrepareAudioContext();
  if(state.character?.branchChosen)gcStartAmbientAudio();
 }else{
  state.presentation.sound=!state.presentation.sound;
  if(state.presentation.sound){
   if(gcPrepareAudioContext()&&state.character?.branchChosen)gcStartAmbientAudio();
   else if(!gcAudioContext&&state.character?.branchChosen)state.presentation.sound=false;
  }else gcStopAmbientAudio();
 }
 saveState();gcUpdatePresentationControls();
}
function gcToggleEffects(){
 gcEnsureState();state.presentation.effects=!state.presentation.effects;
 saveState();gcUpdatePresentationControls();
}
function gcToggleReducedMotion(){
 gcEnsureState();state.presentation.reducedMotion=!state.presentation.reducedMotion;
 saveState();gcUpdatePresentationControls();
}
function gcUpdatePresentationControls(){
 gcSyncBranchMusic();
 const audio=document.getElementById('gc-audio-toggle'),effects=document.getElementById('gc-effects-toggle'),motion=document.getElementById('gc-motion-toggle');
 if(audio){const audioLabel=!state.presentation.sound?'Off':!state.character?.branchChosen?'On · after branch':!gcAudioContext||gcAudioContext.state==='suspended'?'On · tap to resume':'On';audio.textContent='Sound: '+audioLabel;audio.setAttribute('aria-pressed',String(!!state.presentation.sound))}
 if(effects){effects.textContent='Effects: '+(state.presentation.effects?'On':'Off');effects.setAttribute('aria-pressed',String(!!state.presentation.effects))}
 if(motion){motion.textContent='Reduced motion: '+(state.presentation.reducedMotion?'On':'Off');motion.setAttribute('aria-pressed',String(!!state.presentation.reducedMotion))}
 document.body.classList.toggle('gc-effects-off',!state.presentation.effects);
 document.body.classList.toggle('gc-reduced-motion',!!state.presentation.reducedMotion);
 const note=document.getElementById('gc-settings-audio-note');
 if(note)note.textContent=!state.character?.branchChosen?'Sound preference saved. Music will remain silent until you choose a campaign and branch.':state.presentation.sound?'Sound is enabled. Your current branch identity determines the music.':'Sound is off. No music or interface sounds will play.';
}
function gcInstallPresentationControls(){
 gcEnsureState();
 const settings=document.getElementById('gc-presentation-settings');
 if(settings){
  const audio=settings.querySelector('#gc-audio-toggle'),effects=settings.querySelector('#gc-effects-toggle'),motion=settings.querySelector('#gc-motion-toggle');
  if(audio&&!audio.dataset.bound){audio.dataset.bound='true';audio.addEventListener('click',gcToggleAudio)}
  if(effects&&!effects.dataset.bound){effects.dataset.bound='true';effects.addEventListener('click',gcToggleEffects)}
  if(motion&&!motion.dataset.bound){motion.dataset.bound='true';motion.addEventListener('click',gcToggleReducedMotion)}
 }
 gcUpdatePresentationControls();
 if(!gcUiSoundListenerInstalled){
  gcUiSoundListenerInstalled=true;
  document.addEventListener('click',event=>{
   if(event.target.closest('#gc-audio-toggle,#gc-effects-toggle,#gc-motion-toggle'))return;
   if(event.target.closest('button,.nav-item,[data-go]'))gcPlayUiSound();
  },true);
 }
}
const gcBaseRenderExpansionV10=renderExpansion;
renderExpansion=function(){
 gcBaseRenderExpansionV10();
 gcRenderEndgame();
 gcSyncBranchMusic();
 gcInstallPresentationControls();
};
async function loadStaffPanel(){
 const panel=document.getElementById('gc-staff-panel');if(!panel)return;
 try{
  const data=await cloudRequest('/api/me'),role=data.user.role||'player',staffRole=data.user.staffRole||'',badge=data.user.staffOnLeave?'PLAYER':staffRole?staffRole.toUpperCase():role.toUpperCase();
  panel.innerHTML='<div class="gc-role-line"><strong>'+escapeHtml(data.user.username)+'</strong><span class="gc-role-badge">'+escapeHtml(badge)+'</span></div><p class="muted">'+(data.user.staffOnLeave?'Your staff badge is temporarily hidden while your investigation leave is active.':staffRole?'Staff rank is active and verified by the account service.':role==='admin'?'Administrator permissions are verified by the account service.':role==='moderator'?'Moderator permissions are limited to kick, ban, timeban, and timeout.':'Standard player account. Staff actions are available only to authorized accounts.')+'</p>';
  if(role!=='admin'&&role!=='moderator')return;
  const result=await cloudRequest('/api/admin/users'),rows=result.users||[];
  panel.insertAdjacentHTML('beforeend','<div class="gc-staff-list"><h3>Player directory</h3><p class="muted">Moderator actions are limited to standard player accounts. Temporary restrictions are enforced by the account service.</p><div class="gc-staff-table">'+rows.map(u=>{
   const own=u.username.toLowerCase()===String(data.user.username).toLowerCase(),staff=u.role!=='player',canAct=!own&&u.role!=='admin'&&(role==='admin'||!staff);
   const restriction=u.banned?'BANNED':u.restriction?u.restriction.toUpperCase()+' until '+new Date(u.restrictionExpiresAt).toLocaleString():'';
   const roleAction=role==='admin'&&!own&&!u.role.includes('admin')?'<button class="button gc-role-action" data-user="'+escapeHtml(u.username)+'" data-role="'+(u.role==='moderator'?'player':'moderator')+'">'+(u.role==='moderator'?'Remove moderator':'Make moderator')+'</button>':'';
   const controls=canAct?'<button class="button gc-kick" data-user="'+escapeHtml(u.username)+'">Kick</button>'+(u.banned?(role==='admin'?'<button class="button gc-unban" data-user="'+escapeHtml(u.username)+'">Unban</button>':''):'<button class="button gc-ban" data-user="'+escapeHtml(u.username)+'">Ban</button><button class="button gc-timeban" data-user="'+escapeHtml(u.username)+'">Timeban</button><button class="button gc-timeout" data-user="'+escapeHtml(u.username)+'">Timeout</button>')+(u.restriction&&role==='admin'?'<button class="button gc-unban" data-user="'+escapeHtml(u.username)+'">Lift restriction</button>':''):'';
   return '<div class="gc-staff-row"><div><strong>'+escapeHtml(u.username)+'</strong><small>'+escapeHtml(u.role.toUpperCase())+' · '+(u.active?'Active':'Inactive')+(restriction?' · '+escapeHtml(restriction):'')+'</small></div><div class="gc-staff-actions">'+roleAction+controls+'</div></div>';
  }).join('')+'</div></div>');
  panel.querySelectorAll('.gc-role-action').forEach(btn=>btn.onclick=async()=>{try{await cloudRequest('/api/admin/role',{method:'POST',body:JSON.stringify({username:btn.dataset.user,role:btn.dataset.role})});toast('Player role updated.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-kick').forEach(btn=>btn.onclick=async()=>{if(!confirm('Disconnect '+btn.dataset.user+' from the game?'))return;try{await cloudRequest('/api/admin/kick',{method:'POST',body:JSON.stringify({username:btn.dataset.user})});toast('Player disconnected.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-ban').forEach(btn=>btn.onclick=async()=>{const reason=prompt('Reason for permanent ban:','Violation of game rules');if(reason===null)return;try{await cloudRequest('/api/admin/ban',{method:'POST',body:JSON.stringify({username:btn.dataset.user,reason})});toast('Player permanently banned.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-timeban').forEach(btn=>btn.onclick=async()=>{const days=Number(prompt('Timeban duration in days (1–365):','1'));if(!Number.isInteger(days)||days<1||days>365)return;const reason=prompt('Reason for timeban:','Violation of game rules');if(reason===null)return;try{await cloudRequest('/api/admin/timeban',{method:'POST',body:JSON.stringify({username:btn.dataset.user,days,reason})});toast('Timeban applied.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-timeout').forEach(btn=>btn.onclick=async()=>{const minutes=Number(prompt('Timeout duration in minutes (1–1440):','10'));if(!Number.isInteger(minutes)||minutes<1||minutes>1440)return;const reason=prompt('Reason for timeout:','Violation of game rules');if(reason===null)return;try{await cloudRequest('/api/admin/timeout',{method:'POST',body:JSON.stringify({username:btn.dataset.user,minutes,reason})});toast('Timeout applied.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-unban').forEach(btn=>btn.onclick=async()=>{if(!confirm('Remove the permanent ban or temporary restriction for '+btn.dataset.user+'?'))return;try{await cloudRequest('/api/admin/unban',{method:'POST',body:JSON.stringify({username:btn.dataset.user})});toast('Account restriction lifted.');loadStaffPanel()}catch(e){toast(e.message)}});
 }catch(e){panel.textContent=e.message||'Sign in again to verify your account permissions.'}
}
if(typeof gcAddPanels==='function')gcAddPanels();
if(typeof gcEnsureState==='function')gcEnsureState();
if(typeof gcRenderEndgame==='function')gcRenderEndgame();
if(typeof gcInstallPresentationControls==='function')gcInstallPresentationControls();

const gcBaseRenderProfileV10=renderProfile;
renderProfile=async function(){
 await gcBaseRenderProfileV10();
 const roleEl=document.getElementById('profileRole');
 if(roleEl){
  const role=String(roleEl.textContent||'PLAYER').toLowerCase();
  roleEl.classList.toggle('gc-role-admin',role==='admin');
  roleEl.classList.toggle('gc-role-moderator',role==='moderator');
  roleEl.classList.toggle('gc-role-player',role==='player');
 }
};

const gcBaseCompleteTierChapterV10=gcCompleteTierChapter;
gcCompleteTierChapter=function(realmId){
 gcBaseCompleteTierChapterV10(realmId);
 gcRenderEndgame();
};


/* Version 1 audit hardening: event objectives, complete annual calendar, and truthful achievement progress */
function gcEventRequirements(difficulty){
 return ({Easy:{victories:1},Medium:{victories:3},Hard:{victories:5}})[difficulty]||null;
}
function gcEventProgress(record){
 const req=gcEventRequirements(record?.difficulty);if(!req)return {ready:false,req:null,victories:0};
 const base=record.baseline||{victories:0};
 const victories=Math.max(0,(Number(state.stats?.wins)||0)-(Number(base.victories)||0));
 return {ready:victories>=req.victories,req,victories};
}
gcChooseEventDifficulty=function(key){
 const active=gcActiveEvents(new Date()).find(x=>gcEventKey(x)===key);if(!active)return;
 state.eventRecords=state.eventRecords||{};const rec=state.eventRecords[key]||{claimed:false};if(rec.difficulty)return;
 const select=document.getElementById('gc-event-difficulty-'+key),value=select?.value;if(!gcEventRequirements(value))return;
 rec.difficulty=value;rec.baseline={victories:Number(state.stats?.wins)||0};rec.claimed=false;
 state.eventRecords[key]=rec;saveState();gcRenderEvents();toast('Event difficulty locked. Complete its objectives to earn the rewards.');
};
gcCompleteEvent=function(key){
 const active=gcActiveEvents(new Date()).find(x=>gcEventKey(x)===key);if(!active)return;
 const rec=state.eventRecords?.[key];if(!rec?.difficulty||rec.claimed)return;
 const progress=gcEventProgress(rec);if(!progress.ready){toast('Complete the event mission objectives before claiming its rewards.');return}
 const multiplier={Easy:1,Medium:2,Hard:3}[rec.difficulty];rec.claimed=true;
 state.coins+=75*multiplier;state.rareCoins+=rec.difficulty==='Hard'?2:rec.difficulty==='Medium'?1:0;
 for(const name of ['Festival Crest','Event Cloak','Commemorative Token','Seasonal Companion Treat','Limited Banner'])state.inventory.push({name:name+' · '+active.def[1],type:'Event Item',rarity:'Rare',icon:active.def[2],desc:'Limited event reward.',eventItem:true});
 state.activity.unshift('Completed annual event: '+active.def[1]+'.');saveState();gcRenderEvents();gcRenderAchievements();gcRenderEconomy();renderInventory();toast('Event rewards claimed!');
};
gcRenderEvents=function(){
 const root=document.getElementById('gc-event-calendar');if(!root)return;
 gcEnsureState();const now=new Date(),active=gcActiveEvents(now);
 if(!active.length){
  const next=GC_EVENT_DEFS.map(def=>{const target=gcDateForEvent(def,now.getFullYear());let start=new Date(target);start.setDate(start.getDate()-7);if(start<now){const t=gcDateForEvent(def,now.getFullYear()+1);start=new Date(t);start.setDate(start.getDate()-7)}return {def,start}}).sort((a,b)=>a.start-b.start)[0];
  root.innerHTML='<div class="eyebrow">ANNUAL EVENT CALENDAR</div><h3>No event is active today</h3><p>Next event: '+next.def[1]+' begins '+next.start.toLocaleDateString()+'. Seasonal presentation remains active between events.</p>';
 }else{
  root.innerHTML='<div class="eyebrow">ANNUAL EVENT CALENDAR</div><h3>'+active.length+' active celebration'+(active.length===1?'':'s')+'</h3>'+active.map(a=>{
   const key=gcEventKey(a);state.eventRecords[key]=state.eventRecords[key]||{difficulty:null,claimed:false};const rec=state.eventRecords[key];
   if(rec.difficulty&&(!rec.baseline||!Number.isFinite(Number(rec.baseline.victories))))rec.baseline={victories:Number(state.stats?.wins)||0};
   const progress=gcEventProgress(rec),req=progress.req,items=['Festival Crest','Event Cloak','Commemorative Token','Seasonal Companion Treat','Limited Banner'];
   const objective=rec.difficulty?'<p class="gc-event-progress">Event mission victories: '+progress.victories+'/'+req.victories+'</p>':'<p>Choose a difficulty to begin this event’s mission.</p>';
   const choose=rec.difficulty?'<p>Mission difficulty: <strong>'+rec.difficulty+'</strong> · locked for this recurrence.</p>':'<label class="gc-field">Choose event mission difficulty<select id="gc-event-difficulty-'+key+'"><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option></select></label><button class="button button-gold" onclick="gcChooseEventDifficulty(\''+key+'\')">Confirm event difficulty</button>';
   return '<article class="gc-calendar-event"><div class="gc-event-banner"><span>'+a.def[2]+'</span><div><div class="eyebrow">ACTIVE ANNUAL EVENT · '+a.def[1]+'</div><h3>'+a.def[1]+'</h3><p>'+a.def[5]+'</p><small>'+a.start.toLocaleDateString()+' – '+a.end.toLocaleDateString()+'</small></div></div>'+choose+objective+'<div class="gc-event-items"><strong>Five event-only rewards</strong>'+items.map((x,i)=>'<span>'+['✦','◈','❖','♡','⚑'][i]+' '+x+'</span>').join('')+'</div><button class="button button-gold" '+(!rec.difficulty||!progress.ready||rec.claimed?'disabled':'')+' onclick="gcCompleteEvent(\''+key+'\')">'+(rec.claimed?'Event mission completed':progress.ready?'Claim event rewards':'Objectives incomplete')+'</button></article>';
  }).join('');
 }
 gcApplyV2BackdropTheme(now);
 document.body.classList.toggle('gc-event-active',active.length>0);document.body.dataset.gcEvent=active.map(x=>x.def[0]).join(',');
 saveState();
};
function gcEnsureAmbientBackdrop(){
 if(!document.body||document.getElementById('gc-ambient-backdrop'))return;
 const backdrop=document.createElement('div');
 backdrop.id='gc-ambient-backdrop';
 backdrop.setAttribute('aria-hidden','true');
 backdrop.innerHTML='<div class="gc-ambient-horizon"></div><div class="gc-ambient-light"></div><div class="gc-ambient-particles"></div><div class="gc-ambient-landmarks"></div>';
 document.body.insertBefore(backdrop,document.body.firstChild);
}
function gcApplyV2BackdropTheme(now=new Date()){
 gcEnsureAmbientBackdrop();
 const branchMap={terrafort:'terrafort',naval:'naval',aerial:'aerial',vanguard:'vanguard',dreadmarch:'dreadmarch',abyssal:'abyssal',ebonwing:'ebonwing'};
 const branch=branchMap[String(state.character?.branchId||'').toLowerCase()]||branchMap[({ 'Terrafort Legion':'terrafort','Naval Defence':'naval','Aerial Defence':'aerial','Concordant Vanguard Corps':'vanguard' })[String(state.character?.branch||'')]||''];
 const utcMonth=now.getUTCMonth(),utcDay=now.getUTCDate();
 const season=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][utcMonth];
 const seasonal=utcDay>=16;
 for(const id of Object.values(branchMap))document.body.classList.remove('gc-v2-branch-'+id);
 document.body.classList.toggle('gc-v2-seasonal',seasonal);
 if(branch)document.body.classList.add('gc-v2-branch-'+branch);
 document.body.dataset.gcBranch=branch||'unselected';
 document.body.dataset.gcSeason=season;
 document.body.dataset.gcBackdrop=!branch?(seasonal?'seasonal':'unselected'):seasonal?'seasonal':branch;
 if(gcBackdropRefreshTimer)clearTimeout(gcBackdropRefreshTimer);
 const nextUtcMidnight=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1,0,0,5);
 gcBackdropRefreshTimer=setTimeout(()=>{gcApplyV2BackdropTheme(new Date());gcUpdatePresentationControls()},Math.max(1000,nextUtcMidnight-now.getTime()));
 if(!gcBackdropVisibilityListenerInstalled){
  gcBackdropVisibilityListenerInstalled=true;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){gcApplyV2BackdropTheme(new Date());gcUpdatePresentationControls()}});
 }
 return {branch:branch||null,season,backdrop:document.body.dataset.gcBackdrop,seasonal};
}
function gcTrackDailyLogin(){
 gcEnsureState();const today=gcLocalDay();if(state.lastLoginDay===today)return;
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const ykey=yesterday.getFullYear()+'-'+String(yesterday.getMonth()+1).padStart(2,'0')+'-'+String(yesterday.getDate()).padStart(2,'0');
 state.loginDays=(Number(state.loginDays)||0)+1;state.loginStreak=state.lastLoginDay===ykey?(Number(state.loginStreak)||0)+1:1;state.lastLoginDay=today;saveState();
}
const gcCounterForOriginalAudit=gcCounterFor;
gcCounterFor=function(index){
 if(index<35||(index>=36&&index<=49))return gcCounterForOriginalAudit(index);
 const c=state.character||{},stats=state.stats||{},counters=state.achievementCounters||{},records=state.eventRecords||{},species=String(c.species||c.race||'').toLowerCase();
 const eventCount=id=>Object.entries(records).filter(([key,value])=>key.startsWith(id+'-')&&value?.claimed).length;
 const realmCount=id=>state.discovered.filter(x=>String(x).split(':')[0]===id).length;
 const completedTiers=Object.values(state.storyTierProgress||{}).filter(x=>x&&x.completed).length;
 const gearCount=state.inventory.filter(x=>x.gearId).length;
 const values={
 35:(c.commander&&!c.commander.active)?Math.max(1,16-(Number(c.rank)||50)):0,
 50:Number(state.worldEventsCompleted)||(state.worldEvent?.completed?1:0),
 51:Object.values(records).filter(x=>x&&x.difficulty).length,
 52:Object.values(records).filter(x=>x&&x.claimed).length,
 53:state.inventory.filter(x=>x.eventItem).length,
 54:eventCount('newyear'),
 55:eventCount('valentine'),
 56:eventCount('easter'),
 57:eventCount('april'),
 58:eventCount('founder'),
 59:eventCount('fathers')+eventCount('mothers'),
 60:eventCount('independence'),
 61:eventCount('peace'),
 62:eventCount('labor'),
 63:eventCount('thanksgiving'),
 64:eventCount('halloween'),
 65:eventCount('christmas'),
 66:Number(state.loginDays)||0,
 67:Number(state.loginStreak)||0,
 68:Number(stats.battles)||0,
 69:Math.max(0,50-(Number(c.rank)||50)),
 70:Number(c.merit)||0,
 71:Math.max(0,50-(Number(c.rank)||50)),
 72:c.commander?1:0,
 73:state.discovered.length,
 74:Array.isArray(state.studyReviewed)?state.studyReviewed.length:0,
 75:realmCount('verdant'),
 76:realmCount('pyra'),
 77:realmCount('tide'),
 78:realmCount('sky'),
 79:realmCount('umbra'),
 80:realmCount('frost'),
 81:species==='dragon'?Number(stats.battles)||0:0,
 82:species==='griffon'?Number(stats.battles)||0:0,
 83:species==='wolf'?Number(stats.battles)||0:0,
 84:species==='phoenix'?Number(stats.battles)||0:0,
 85:species==='fox'?Number(stats.battles)||0:0,
 86:species==='feline'?Number(stats.battles)||0:0,
 87:species==='human'?Number(stats.wins)||0:0,
 88:gearCount,
 89:Number(stats.wins)||0,
 90:Number(counters.hardFeints)||0,
 91:Number(counters.feeds)||0,
 92:Number(counters.treatments)||0,
 93:Number(counters.rareTrades)||0,
 94:Array.isArray(state.pets)?state.pets.length:0,
 95:state.clan?1:0,
 96:completedTiers*7,
 97:realmCount('aether'),
 98:gcCapitalCount(),
 99:state.storyTierProgress?.eclipse?.completed?1:0
 };
 return Number(values[index]||0);
};
gcTrackDailyLogin();
gcRenderEvents();
gcRenderAchievements();


/* Enforce quest rank and acceptance rules at the action boundary, not only in rendered buttons. */
const gcAuditAcceptQuestOriginal=acceptQuest;
acceptQuest=function(id){
 const q=QUESTS.find(x=>x.id===id),realm=q&&realmById(q.realm);if(!q||!realm)return;
 if(!rankAllowed(state.character.rank,q.rank)||!rankAllowed(state.character.rank,realm.rank)){toast('Your current rank does not meet this assignment’s requirements.');return}
 gcAuditAcceptQuestOriginal(id);
};
const gcAuditCompleteQuestOriginal=completeQuest;
completeQuest=function(id){
 const q=QUESTS.find(x=>x.id===id),realm=q&&realmById(q.realm);if(!q||!realm||state.completed.includes(id))return;
 if(!state.accepted.includes(id)){toast('Accept this assignment before turning it in.');return}
 if(!rankAllowed(state.character.rank,q.rank)||!rankAllowed(state.character.rank,realm.rank)){toast('Your current rank does not meet this assignment’s requirements.');return}
 gcAuditCompleteQuestOriginal(id);
};
const gcPendingEventsAtLogin=gcActiveEvents(new Date()).filter(x=>!state.eventRecords?.[gcEventKey(x)]?.difficulty);
if(gcPendingEventsAtLogin.length&&state.lastEventPromptDay!==gcLocalDay()){
 state.lastEventPromptDay=gcLocalDay();saveState();
 toast('An annual event is active. Visit Achievements & Events to choose its mission difficulty.');
}

const gcOriginalCompleteWorldEventAudit=completeWorldEvent;
completeWorldEvent=function(){
 const wasComplete=!!state.worldEvent?.completed;
 gcOriginalCompleteWorldEventAudit();
 if(!wasComplete&&state.worldEvent?.completed){
  state.worldEventsCompleted=(Number(state.worldEventsCompleted)||0)+1;
  saveState();gcRenderAchievements();
 }
};

function gcApplyDailySurvivalTick(){
 gcEnsureState();const today=new Date().toDateString();let changed=false;
 if(!state.gcSurvivalLastDay){state.gcSurvivalLastDay=today;changed=true}
 else if(state.gcSurvivalLastDay!==today){
  if(state.storyTier==='eclipse'){state.hunger=Math.max(0,(Number(state.hunger)||0)-12);if(state.hunger===0)state.health=Math.max(1,(Number(state.health)||100)-10)}
  state.gcSurvivalLastDay=today;changed=true;
 }
 if(changed){saveState();gcRenderSurvival()}
 return changed;
}

/* VERSION 1 FINAL SCOPE: Glaciera finale, rankings, cosmetics, and world-event alliances */
const GC_FINAL_ENEMIES=[
 {name:'Umbral Vanguard',type:'Shadow Legion',hp:85,attack:7,desc:'A disciplined remnant of the enemy host.'},
 {name:'Titanwake Behemoth',type:'Ancient Beast',hp:95,attack:8,desc:'A colossal creature driven into the final conflict.'},
 {name:'Tempest Ravager',type:'Storm Drake',hp:90,attack:9,desc:'Aerial firepower descends upon the allied lines.'},
 {name:'Ironbound Colossus',type:'Siege Construct',hp:110,attack:10,desc:'A living fortress built to break the seven realms.'},
 {name:'The Eclipse Sovereign',type:'Final Warlord',hp:140,attack:12,desc:'The commander behind the fractured Concordance.'}
];
const GC_PROFILE_AVATARS=['✦','⚔','🐉','🦅','🐺','🔥','❖','♜'];
const GC_PROFILE_BORDERS=['standard','gold','azure','verdant','crimson','violet'];
function gcCalculatePower(){
 const c=state.character||{},s=state.stats||{},ach=Object.values(state.achievements||{}).filter(a=>Number(a?.level)>0||Number(a?.prestige)>0).length;
 return Math.max(0,Math.round((Number(c.rank)||0)*1000+(Number(s.wins)||0)*25+(Number(c.successfulMissions)||0)*40+(state.discovered||[]).length*100+ach*20+(state.secretCompleted||[]).length*75+(Number(state.endgameDispatchCount)||0)*50));
}
function gcEnsureFinalScopeState(){
 state.profileCosmetics=state.profileCosmetics||{avatar:'initial',border:'standard',image:null};
 if(typeof state.profileCosmetics.image!=='string'||state.profileCosmetics.image.length>170000||!/^data:image\/(png|jpeg|webp);base64,/.test(state.profileCosmetics.image))state.profileCosmetics.image=null;
 if(!GC_PROFILE_AVATARS.includes(state.profileCosmetics.avatar))state.profileCosmetics.avatar='initial';
 if(!GC_PROFILE_BORDERS.includes(state.profileCosmetics.border))state.profileCosmetics.border='standard';
 state.clanProfile=state.clanProfile||{tag:'',motto:'',color:'#c9a45c'};
 state.finalBattleWon=Boolean(state.finalBattleWon);
 state.finalBattle=state.finalBattle&&typeof state.finalBattle==='object'&&Number.isInteger(Number(state.finalBattle.wave))&&Number(state.finalBattle.wave)>=0&&Number(state.finalBattle.wave)<GC_FINAL_ENEMIES.length?state.finalBattle:null;
}
function gcFinalBattleReady(){
 const p=state.storyTierProgress?.eclipse,chapters=Array.isArray(p?.chapters)?p.chapters:[];
 return state.storyTier==='eclipse'&&chapterCapitalDiscovered(STORY_CHAPTERS[6])&&STORY_CHAPTERS.slice(0,6).every(ch=>chapters.includes(ch.realm))&&rankAllowed(state.character.rank,realmById('frost').rank);
}
function gcRenderFinalBattle(){
 const root=document.getElementById('gc-final-battle-panel');if(!root)return;
 const p=state.storyTierProgress?.eclipse||{},won=Boolean(p.finalBattleWon||state.finalBattleWon),battleState=state.finalBattle;
 if(won){root.innerHTML='<div class="eyebrow">GLACIERA · THE SEVEN REALMS UNITED</div><h3>The Eclipse Sovereign has fallen</h3><p>The final enemy host has been defeated. Peace is secured across the Seven Realms, and Peacekeeper Dispatches may now be undertaken.</p><span class="pill">Final battle won</span>';return}
 if(!gcFinalBattleReady()){root.innerHTML='<div class="eyebrow">GLACIERA · FINAL CONFRONTATION</div><h3>The Last Concordance</h3><p>Discover Glaciera and complete the first six Eclipse Chronicle chapters to assemble the allied forces for the final battle.</p><span class="pill">Final battle not yet available</span>';return}
 if(!battleState){root.innerHTML='<div class="eyebrow">GLACIERA · THE SEVEN REALMS UNITED</div><h3>The Final Battle</h3><p>Face five enemy forces in sequence: the Shadow Legion, an ancient beast, a storm drake, a siege construct, and the Eclipse Sovereign. Victory is required to complete the Eclipse Chronicle and unlock endgame dispatches.</p><button class="button button-gold" onclick="gcStartFinalBattle()">Begin the final battle</button>';return}
 const enemy=GC_FINAL_ENEMIES[battleState.wave],hp=Math.max(0,Number(battleState.playerHp)||0),ehp=Math.max(0,Number(battleState.enemyHp)||0);
 root.innerHTML='<div class="eyebrow">FINAL BATTLE · WAVE '+(battleState.wave+1)+' OF '+GC_FINAL_ENEMIES.length+'</div><h3>'+escapeHtml(enemy.name)+'</h3><p>'+escapeHtml(enemy.desc)+'</p><div class="gc-final-health"><span>Your health: '+hp+'/100</span><span>Enemy health: '+ehp+'/'+enemy.hp+'</span></div><div class="gc-final-actions"><button class="button button-gold" onclick="gcFinalBattleAction(\'strike\')">Strike</button><button class="button" onclick="gcFinalBattleAction(\'guard\')">Defend</button><button class="button" onclick="gcFinalBattleAction(\'heal\')">Use healing art</button><button class="button" onclick="gcFinalBattleAction(\'spell\')">Arcane strike</button></div><div class="gc-final-log">'+(battleState.log||[]).slice(-6).map(x=>'<p>'+escapeHtml(x)+'</p>').join('')+'</div><button class="button" onclick="gcAbandonFinalBattle()">Withdraw from battle</button>';
}
function gcStartFinalBattle(){
 gcEnsureFinalScopeState();if(!gcFinalBattleReady()||state.finalBattleWon||state.storyTierProgress?.eclipse?.finalBattleWon){toast('The final battle is not ready yet.');return}
 state.finalBattle={wave:0,playerHp:100,enemyHp:GC_FINAL_ENEMIES[0].hp,guard:false,log:['The allied forces of all seven realms advance together. The first enemy formation approaches.']};
 saveState();gcRenderFinalBattle();
}
function gcAbandonFinalBattle(){state.finalBattle=null;saveState();gcRenderFinalBattle();toast('You withdrew from the final battle. Your progress is safe.')}
function gcFinalBattleAction(action){
 const b=state.finalBattle;if(!b)return;
 const enemy=GC_FINAL_ENEMIES[b.wave];let damage=0,message='';
 if(action==='strike'){damage=26+Math.floor(Math.random()*11);message='You strike '+enemy.name+' for '+damage+' damage.'}
 else if(action==='guard'){b.guard=true;message='You take a defensive stance and brace for the counterattack.'}
 else if(action==='heal'){const healed=Math.min(35,100-b.playerHp);b.playerHp+=healed;message='Your healing art restores '+healed+' health.'}
 else if(action==='spell'){damage=35+Math.floor(Math.random()*12);message='Your arcane assault deals '+damage+' damage.'}
 else return;
 b.enemyHp=Math.max(0,b.enemyHp-damage);b.log.push(message);
 if(b.enemyHp<=0){
  b.log.push(enemy.name+' has been defeated.');
  if(b.wave===GC_FINAL_ENEMIES.length-1){
   state.finalBattle=null;state.finalBattleWon=true;
   state.storyTierProgress=state.storyTierProgress||{};
   const p=state.storyTierProgress.eclipse||(state.storyTierProgress.eclipse={chapters:[],completed:false});
   p.finalBattleWon=true;
   if(!Array.isArray(p.chapters))p.chapters=[];
   if(!p.chapters.includes('frost'))p.chapters.push('frost');
   p.completed=p.chapters.length>=7;
   state.coins=(Number(state.coins)||0)+500;state.rareCoins=(Number(state.rareCoins)||0)+3;
   state.stats=state.stats||{};state.stats.battles=(Number(state.stats.battles)||0)+1;state.stats.wins=(Number(state.stats.wins)||0)+1;
   state.activity.unshift('Won the final battle at Glaciera and ended the war across the Seven Realms.');
   saveState();gcRenderCampaign();gcRenderEndgame();gcRenderAchievements();gcRenderEconomy();renderDashboard();
   toast('Victory! The Seven Realms are at peace. +500 coins and 3 rare seals.');
   return;
  }
  b.wave++;b.enemyHp=GC_FINAL_ENEMIES[b.wave].hp;
  const recovery=Math.min(15,100-b.playerHp);b.playerHp+=recovery;
  b.log.push('Allied medics restore '+recovery+' health as the next enemy force enters: '+GC_FINAL_ENEMIES[b.wave].name+'.');
  state.health=b.playerHp;saveState();gcRenderFinalBattle();return;
 }
 if(!b.guard){
  const incoming=enemy.attack+Math.floor(Math.random()*4);b.playerHp=Math.max(0,b.playerHp-incoming);b.log.push(enemy.name+' counters for '+incoming+' damage.');
 }else{b.guard=false;b.log.push('Your defence absorbs the enemy counterattack.')}
 if(b.playerHp<=0){state.finalBattle=null;state.health=100;saveState();gcRenderFinalBattle();toast('Your forces withdrew. Regroup and try the final battle again.');return}
 state.health=b.playerHp;saveState();gcRenderFinalBattle();
}
const gcPreviousCompleteTierChapterFinal=gcCompleteTierChapter;
gcCompleteTierChapter=function(realmId){
 if(realmId==='frost'&&state.storyTier==='eclipse'&&!state.storyTierProgress?.eclipse?.finalBattleWon){toast('Defeat all five enemy forces in the Glaciera final battle before recording the final chapter.');return}
 return gcPreviousCompleteTierChapterFinal(realmId);
};
const gcPreviousRenderCampaignFinal=gcRenderCampaign;
gcRenderCampaign=function(){
 gcPreviousRenderCampaignFinal();
 const root=document.getElementById('gc-campaign-panel');if(!root)return;
 let panel=document.getElementById('gc-final-battle-panel');
 if(!panel){panel=document.createElement('section');panel.id='gc-final-battle-panel';panel.className='gc-final-battle panel';root.appendChild(panel)}
 if(state.storyTier==='eclipse'){
  const finalRow=root.querySelector('.gc-tier-chapters .gc-story-tier-chapter:last-child button');
  if(state.storyTier==='eclipse'&&finalRow&&!state.storyTierProgress?.eclipse?.finalBattleWon){finalRow.textContent='Final battle required';finalRow.disabled=true}
 }
 gcRenderFinalBattle();
};
const gcPreviousCompleteEndgameDispatchFinal=gcCompleteEndgameDispatch;
gcCompleteEndgameDispatch=function(id){
 const p=state.storyTierProgress?.eclipse||{};
 if(!p.completed||!p.finalBattleWon){toast('Defeat all five enemy forces at Glaciera before taking Peacekeeper Dispatches.');return}
 return gcPreviousCompleteEndgameDispatchFinal(id);
};
const gcPreviousRenderEndgameFinal=gcRenderEndgame;
gcRenderEndgame=function(){
 gcEnsureFinalScopeState();
 const p=state.storyTierProgress?.eclipse||{};
 if(!p.completed||!p.finalBattleWon){
  const root=document.getElementById('gc-endgame-panel');if(root)root.innerHTML='<div class="eyebrow">AFTER THE FINAL CHRONICLE</div><h3>The Concordance Endgame</h3><p class="muted">Defeat all five enemy forces at Glaciera and complete the Eclipse Chronicle to unlock Peacekeeper Dispatches.</p><span class="pill">Locked · Final battle victory required</span>';
  return;
 }
 gcPreviousRenderEndgameFinal();
};
const gcPreviousEnsureFinal=gcEnsureState;
gcEnsureState=function(){gcPreviousEnsureFinal();gcEnsureFinalScopeState()};
function gcSetProfileAvatar(value){
 if(value!=='initial'&&!GC_PROFILE_AVATARS.includes(value))return;
 state.profileCosmetics.avatar=value;state.profileCosmetics.image=null;saveState();renderProfile();
}
function gcSetProfileBorder(value){
 if(!GC_PROFILE_BORDERS.includes(value))return;
 state.profileCosmetics.border=value;saveState();renderProfile();
}
function gcRenderLeaderboardPanel(data){
 const root=document.getElementById('gc-leaderboard-panel');if(!root)return;
 if(!data){root.innerHTML='<div class="eyebrow">CONCORDANCE RANKINGS</div><h3>Leaderboards unavailable</h3><p class="muted">Sign in and connect to the account service to view online rankings.</p>';return}
 const world=data.worldLeaders||[],branch=data.branchLeaders||[];
 const rows=(items,field)=>items.map(p=>'<div class="gc-leader-row"><span>#'+p[field]+' · '+escapeHtml(p.username)+'</span><strong>'+Number(p.power||0).toLocaleString()+'</strong></div>').join('')||'<p class="muted">No ranked players yet.</p>';
 root.innerHTML='<div class="eyebrow">CONCORDANCE RANKINGS</div><h3>Player leaderboards</h3><p class="muted">Power combines military rank, victories, missions, exploration, achievements, secrets, and endgame service.</p><div class="gc-leaderboard-columns"><section><h4>World ranking</h4>'+rows(world,'worldRank')+'</section><section><h4>' +escapeHtml(state.character.branch||'Branch')+' ranking</h4>'+rows(branch,'branchRank')+'</section></div><small class="muted">'+Number(data.totalPlayers||0)+' ranked accounts · only accounts with online saves are included</small>';
}
function gcRenderProfileCosmetics(){
 const avatar=document.getElementById('profileAvatar'),top=document.getElementById('topProfileInitial');
 const symbol=state.profileCosmetics.avatar==='initial'?(String(state.character.name||'C').trim()[0]||'C').toUpperCase():state.profileCosmetics.avatar;
 if(avatar){avatar.replaceChildren();if(state.profileCosmetics.image){const img=document.createElement('img');img.src=state.profileCosmetics.image;img.alt='Commander profile picture';avatar.appendChild(img)}else avatar.textContent=symbol;avatar.dataset.border=state.profileCosmetics.border}if(top)top.textContent=symbol;
 const root=document.getElementById('gc-profile-customization');if(!root)return;
 root.innerHTML='<div class="eyebrow">PROFILE CUSTOMIZATION</div><h3>Commander insignia</h3><p class="muted">Choose an avatar symbol or upload a small profile picture, then select a profile frame. Images are saved with your character (PNG, JPEG, or WebP; 100 KB maximum).</p><div class="gc-cosmetic-options"><label>Avatar<select id="gc-avatar-choice"><option value="initial">Character initial</option>'+GC_PROFILE_AVATARS.map(x=>'<option value="'+x+'">'+x+'</option>').join('')+'</select></label><label>Profile border<select id="gc-border-choice">'+GC_PROFILE_BORDERS.map(x=>'<option value="'+x+'">'+x.charAt(0).toUpperCase()+x.slice(1)+'</option>').join('')+'</select></label><label>Upload profile picture<input id="gc-avatar-upload" type="file" accept="image/png,image/jpeg,image/webp"></label></div>';
 const a=root.querySelector('#gc-avatar-choice'),b=root.querySelector('#gc-border-choice'),upload=root.querySelector('#gc-avatar-upload');if(a){a.value=state.profileCosmetics.avatar;a.onchange=()=>gcSetProfileAvatar(a.value)}if(b){b.value=state.profileCosmetics.border;b.onchange=()=>gcSetProfileBorder(b.value)}
 if(upload)upload.onchange=()=>{const file=upload.files&&upload.files[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>100*1024){toast('Choose a PNG, JPEG, or WebP image no larger than 100 KB.');upload.value='';return}const reader=new FileReader();reader.onload=()=>{const data=String(reader.result||'');if(!/^data:image\/(png|jpeg|webp);base64,/.test(data)||data.length>140000){toast('That profile picture could not be saved.');return}state.profileCosmetics.image=data;saveState();gcRenderProfileCosmetics();toast('Profile picture updated.')};reader.onerror=()=>toast('The profile picture could not be read.');reader.readAsDataURL(file)};
}
function gcCustomizeClan(){
 if(!state.clan){toast('Create a clan first.');return}
 const motto=prompt('Set your clan motto (up to 80 characters):',state.clanProfile.motto||'');
 if(motto===null)return;
 const tag=prompt('Set a short clan tag (2–6 characters):',state.clanProfile.tag||'');
 if(tag===null)return;
 const color=prompt('Set your clan accent color as a hex code:',state.clanProfile.color||'#c9a45c');
 if(color===null)return;
 if(motto.length>80||!/^[A-Za-z0-9]{2,6}$/.test(tag.trim())||!/^#[0-9a-fA-F]{6}$/.test(color.trim())){toast('Please use a motto up to 80 characters, a 2–6 character tag, and a valid hex color.');return}
 state.clanProfile={motto,tag:tag.trim().toUpperCase(),color:color.trim()};saveState();gcRenderEconomy();renderProfile();toast('Clan identity updated.');
}
const gcPreviousRenderEconomyFinal=gcRenderEconomy;
gcRenderEconomy=function(){
 gcPreviousRenderEconomyFinal();
 const root=document.getElementById('gc-shop-content');if(!root)return;
 let panel=root.querySelector('#gc-clan-customization');if(!panel){panel=document.createElement('div');panel.id='gc-clan-customization';panel.className='gc-clan-panel';root.appendChild(panel)}
 panel.innerHTML=state.clan?'<h3>Clan identity</h3><p><strong style="color:'+escapeHtml(state.clanProfile.color)+'">'+escapeHtml(state.clanProfile.tag||'CLAN')+'</strong> · '+escapeHtml(state.clan)+'</p><p class="muted">'+escapeHtml(state.clanProfile.motto||'No clan motto set.')+'</p><button class="button" onclick="gcCustomizeClan()">Customize clan identity</button>':'<p class="muted">Create a clan to unlock its tag, motto, and accent color customization.</p>';
};
const gcPreviousRenderProfileFinal=renderProfile;
renderProfile=async function(){
 gcEnsureFinalScopeState();
 await gcPreviousRenderProfileFinal();
 gcRenderProfileCosmetics();
 const c=state.character||{},stats=state.stats||{},power=gcCalculatePower();
 const statEl=document.getElementById('profileStats');
 if(statEl){
  const cards=statEl.querySelectorAll('.stat-card');
  if(cards[0]){cards[0].querySelector('strong').textContent=power.toLocaleString();cards[0].querySelector('small').textContent='calculated service power'}
  if(cards[1])cards[1].querySelector('strong').textContent='Loading…';
  if(cards[2])cards[2].querySelector('strong').textContent='Loading…';
 }
 try{
  const data=await cloudRequest('/api/leaderboards');
  gcRenderLeaderboardPanel(data);
  const mine=(data.players||[]).find(x=>x.isCurrentUser);
  if(statEl&&mine){const cards=statEl.querySelectorAll('.stat-card');if(cards[1]){cards[1].querySelector('strong').textContent='#'+mine.worldRank;cards[1].querySelector('small').textContent='global player ranking'}if(cards[2]){cards[2].querySelector('strong').textContent=mine.branchRank?'#'+mine.branchRank:'Unranked';cards[2].querySelector('small').textContent='within '+(c.branch||'your branch')}}
 }catch(error){gcRenderLeaderboardPanel(null);if(statEl){const cards=statEl.querySelectorAll('.stat-card');if(cards[1]){cards[1].querySelector('strong').textContent='Offline';cards[1].querySelector('small').textContent='online leaderboard unavailable'}if(cards[2]){cards[2].querySelector('strong').textContent='Offline';cards[2].querySelector('small').textContent='online leaderboard unavailable'}}}
};
function gcRenderWorldAlliance(){
 const root=document.getElementById('gc-event-calendar');if(!root)return;
 let panel=document.getElementById('gc-world-alliance-panel');if(!panel){panel=document.createElement('section');panel.id='gc-world-alliance-panel';panel.className='gc-world-alliance panel';root.appendChild(panel)}
 const active=typeof gcActiveEvents==='function'?gcActiveEvents(new Date()):[];
 if(!cloudToken()){panel.innerHTML='<div class="eyebrow">WORLD EVENT ALLIANCES</div><h3>Join forces across servers</h3><p class="muted">Sign in to join shared event servers. Each server supports up to ten players.</p>';return}
 panel.innerHTML='<div class="eyebrow">WORLD EVENT ALLIANCES</div><h3>Cross-server event teams</h3><p class="muted">Players from different servers can join the same event team. Each team has a strict ten-player limit.</p>'+(active.length?active.map(x=>'<button class="button button-gold" data-world-event="'+escapeHtml(x.def[0]+'-'+x.year)+'">Join '+escapeHtml(x.def[1])+' alliance</button>').join(''):'<p class="muted">No annual event is active right now. Alliance rooms open when an event begins.</p>')+'<div id="gc-world-alliance-status">Checking your event teams…</div>';
 panel.querySelectorAll('[data-world-event]').forEach(button=>button.onclick=async()=>{button.disabled=true;try{const result=await cloudRequest('/api/world-events/join',{method:'POST',body:JSON.stringify({eventId:button.dataset.worldEvent})});gcRenderWorldAlliance();toast('Joined event team · '+result.playerCount+'/10 players.')}catch(error){toast(error.message||'Could not join the event team.')}finally{button.disabled=false}});
 cloudRequest('/api/world-events').then(data=>{
  const status=document.getElementById('gc-world-alliance-status');if(!status)return;
  const rooms=data.rooms||[];
  status.innerHTML=rooms.length?rooms.map(r=>'<div class="gc-world-room"><strong>'+escapeHtml(r.eventId)+'</strong><span>'+r.playerCount+'/10 players</span><small>'+r.players.map(escapeHtml).join(', ')+'</small><button class="button" data-leave-room="'+escapeHtml(r.eventId)+'">Leave team</button></div>').join(''):'<p class="muted">You have not joined an event team.</p>';
  status.querySelectorAll('[data-leave-room]').forEach(b=>b.onclick=async()=>{try{await cloudRequest('/api/world-events/leave',{method:'POST',body:JSON.stringify({eventId:b.dataset.leaveRoom})});gcRenderWorldAlliance()}catch(error){toast(error.message)}});
 }).catch(()=>{const status=document.getElementById('gc-world-alliance-status');if(status)status.textContent='World event teams require the latest account-service deployment.'});
}
const gcPreviousRenderEventsFinal=gcRenderEvents;
gcRenderEvents=function(){gcPreviousRenderEventsFinal();gcRenderWorldAlliance()};
const gcPreviousShowViewFinal=showView;
showView=function(name){gcPreviousShowViewFinal(name);if(name==='achievements')gcRenderWorldAlliance()};
const gcPreviousAddPanelsFinal=gcAddPanels;
gcAddPanels=function(){
 gcPreviousAddPanelsFinal();
 const profile=document.getElementById('view-profile');
 if(profile&&!document.getElementById('gc-profile-customization')){const panel=document.createElement('div');panel.id='gc-profile-customization';panel.className='panel gc-profile-customization';const hero=profile.querySelector('.profile-hero-panel');if(hero)hero.insertAdjacentElement('afterend',panel);else profile.prepend(panel)}
 if(profile&&!document.getElementById('gc-leaderboard-panel')){const panel=document.createElement('div');panel.id='gc-leaderboard-panel';panel.className='panel gc-leaderboard-panel';const stats=profile.querySelector('#profileStats');if(stats)stats.insertAdjacentElement('afterend',panel);else profile.appendChild(panel)}
};
gcEnsureFinalScopeState();
gcAddPanels();
gcRenderCampaign();gcRenderEndgame();gcRenderEconomy();gcRenderProfileCosmetics();


async function renderCollection(){
 const status=document.getElementById('collectionStatus'),wallet=document.getElementById('collectionWallet'),banners=document.getElementById('collectionBanners'),owned=document.getElementById('collectionOwned');
 if(!status||!wallet||!banners||!owned)return;
 if(!cloudToken()){status.textContent='Sign in to access your campaign-exclusive collection.';return}
 status.textContent='Loading your collection and published banner rotations…';
 try{
  const data=await cloudRequest('/api/v3/banners'),money=data.wallet||{};
  wallet.innerHTML=[['Campaign',escapeHtml(data.campaign||'Not selected'),'exclusive reward eligibility'],['World rank',Number(data.worldRank||0),'banner access from Rank 5'],['Classic Gems',Number(money.classic_gems||0),'Classic banner currency'],['Supreme Gems',Number(money.supreme_gems||0),'Supreme banner currency'],['Master Gems',Number(money.master_gems||0),'Master banner currency'],['Diamonds',Number(money.diamonds||0),'exchange currency']].map(x=>'<div class="stat-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><small>'+x[2]+'</small></div>').join('');
  const pity=(data.pity||[]).map(x=>x.tier+' '+x.category+': '+Number(x.pull_count||0)+' pulls').join(' · ');
  banners.innerHTML=(data.banners||[]).map(b=>{const odds=Object.entries(b.publishedOdds||{}).map(([stars,chance])=>'<span class="pill">'+escapeHtml(stars)+'★ · '+(Number(chance)/100).toFixed(2)+'%</span>').join(' '),eligible=b.campaign==='shared'||b.campaign===data.campaign,cost=b.tier==='Classic'?5:b.tier==='Supreme'?15:30,currency=b.tier==='Classic'?'classic_gems':b.tier==='Supreme'?'supreme_gems':'master_gems',rankLocked=Number(data.worldRank||0)<5,canAfford=Number(money[currency]||0)>=cost;return '<article class="item-row gc-banner-rotation"><div class="gc-banner-3d-stage gc-banner-3d-'+escapeHtml(String(b.tier||'Classic').toLowerCase())+' gc-banner-side-'+escapeHtml(String(b.campaign||'shared').toLowerCase())+'" aria-hidden="true"><div class="gc-banner-3d-rotor"><span class="gc-banner-3d-orbit gc-banner-3d-orbit-a"></span><span class="gc-banner-3d-orbit gc-banner-3d-orbit-b"></span><span class="gc-banner-3d-core">✦</span><span class="gc-banner-3d-sigil">'+escapeHtml(String(b.tier||'').toUpperCase())+'</span></div></div><div class="item-icon">✧</div><div style="flex:1"><strong>'+escapeHtml(b.title)+'</strong><small>'+escapeHtml(b.tier)+' · '+escapeHtml(b.category)+' · '+escapeHtml(b.campaign)+' campaign · '+new Date(b.startsAt).toLocaleDateString()+' – '+new Date(b.endsAt).toLocaleDateString()+'</small><div>'+odds+'</div><small>Published odds · '+(b.available?'Currently active':'Not active yet')+'</small></div><div class="housing-actions">'+(b.available&&eligible&&!rankLocked&&canAfford?'<button class="button button-gold" data-banner-roll="'+escapeHtml(b.banner_id)+'" data-tier="'+escapeHtml(b.tier)+'" data-category="'+escapeHtml(b.category)+'">Recruit · '+cost+' gems</button>':'<span class="locked-label">'+(!eligible?'Other campaign only':!b.available?'Rotation inactive':rankLocked?'Unlocks at World Rank 5':'Need '+cost+' '+b.tier+' gems')+'</span>')+'</div></article>'}).join('')||'<p class="muted">No published banner rotations are available.</p>';
  owned.innerHTML=(data.collection||[]).map(item=>'<div class="item-row"><div class="item-icon">'+Number(item.stars||1)+'★</div><div style="flex:1"><strong>'+escapeHtml(item.item_id)+'</strong><small>'+escapeHtml(item.category)+' · '+Number(item.stars||1)+' stars · Owned '+Number(item.quantity||1)+'</small></div></div>').join('')||'<p class="muted">Your collection is empty. Complete the required rank and use an active banner to begin collecting.</p>';
  const companionPanel=document.getElementById('collectionCompanions');
  if(companionPanel){const companions=await cloudRequest('/api/v3/companions/collection');companionPanel.innerHTML='<p class="muted">Your main character remains in slot 1. Companions use support slots 2 and 3 and progress separately.</p>' + (companions.companions||[]).map(c=>{const active=Number(c.active_slot)||0,name=escapeHtml(c.character?.name||c.character?.title||c.companion_id),stage=Number(c.evolution_stage)||0,missions=(c.trainingMissions||[]).slice(0,2),cost=[50,125,250][stage]||0;return '<article class="item-row"><div class="item-icon">'+Number(c.stars||1)+'★</div><div style="flex:1"><strong>'+name+'</strong><small>'+escapeHtml(c.campaign||'shared')+' · Level '+Number(c.level||1)+' · '+Number(c.xp||0)+' XP · Evolution '+stage+'/3 · Copies '+Number(c.quantity||1)+' · '+(Number(c.awakened)?'Awakened':'Not awakened')+' · '+(active?'Assigned to support slot '+active:'Not deployed')+'</small><div class="housing-actions">'+[2,3].map(slot=>'<button class="button" data-companion-assign="'+escapeHtml(c.companion_id)+'" data-companion-slot="'+slot+'" '+(active===slot?'disabled':'')+'>Assign slot '+slot+'</button>').join('')+(missions.map(mission=>'<button class="button" data-companion-train="'+escapeHtml(c.companion_id)+'" data-training-mission="'+escapeHtml(mission)+'">Train · '+escapeHtml(mission)+' (+75 XP)</button>').join(''))+(Number(c.stars)>=3&&stage<3?'<button class="button button-gold" data-companion-evolve="'+escapeHtml(c.companion_id)+'" data-companion-stage="'+stage+'">Evolve · '+cost+' Essence</button>':'')+(Number(c.stars)>=3&&stage===3&&Number(c.quantity)>=2&&!Number(c.awakened)?'<button class="button button-gold" data-companion-awaken="'+escapeHtml(c.companion_id)+'">Awaken · consume duplicate</button>':'')+'</div></div></article>'}).join('')||'<p class="muted">Companions recruited from banners will appear here. Your main character is never replaced.</p>';
   companionPanel.querySelectorAll('[data-companion-assign]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const result=await cloudRequest('/api/v3/companions/assign',{method:'POST',body:JSON.stringify({companionId:button.dataset.companionAssign,slot:Number(button.dataset.companionSlot)})});toast('Companion assigned to support slot '+result.slot+'.');await renderCollection()}catch(error){status.textContent=error.message||'Companion assignment failed.';button.disabled=false}}));
   companionPanel.querySelectorAll('[data-companion-train]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const result=await cloudRequest('/api/v3/companions/train',{method:'POST',body:JSON.stringify({companionId:button.dataset.companionTrain,missionId:button.dataset.trainingMission})});toast('Companion gained '+result.xpAwarded+' XP'+(result.leveledUp?' and reached Level '+result.level:'')+'.');await renderCollection()}catch(error){status.textContent=error.message||'Companion training failed.';button.disabled=false}}));
   companionPanel.querySelectorAll('[data-companion-evolve]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const result=await cloudRequest('/api/v3/companions/evolve',{method:'POST',body:JSON.stringify({companionId:button.dataset.companionEvolve,expectedStage:Number(button.dataset.companionStage)})});toast('Companion evolved to stage '+result.evolutionStage+'.');await renderCollection()}catch(error){status.textContent=error.message||'Companion evolution failed.';button.disabled=false}}));
   companionPanel.querySelectorAll('[data-companion-awaken]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const result=await cloudRequest('/api/v3/companions/awaken',{method:'POST',body:JSON.stringify({companionId:button.dataset.companionAwaken})});toast('Companion awakened. One duplicate copy was consumed.');await renderCollection()}catch(error){status.textContent=error.message||'Companion awakening failed.';button.disabled=false}}));}
  status.textContent='Campaign: '+(data.campaign||'not selected')+'. '+(data.banners||[]).length+' published rotations. '+(pity?'Pity: '+pity:'Pity counters begin with your first roll.');
  banners.querySelectorAll('[data-banner-roll]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const requestId='banner_'+crypto.randomUUID().replaceAll('-','');const result=await cloudRequest('/api/v3/banners/roll',{method:'POST',body:JSON.stringify({bannerId:button.dataset.bannerRoll,tier:button.dataset.tier,category:button.dataset.category,requestId})});toast('Recruited '+result.reward.id+' · '+result.reward.stars+' stars.');await renderCollection()}catch(error){status.textContent=error.message||'The banner roll could not be completed.';button.disabled=false}}));
 }catch(error){status.textContent=error.message||'Collection service is unavailable.';banners.innerHTML='<p class="muted">Refresh after the account service is available.</p>'}
}
const gcPreviousShowViewCollection=showView;
showView=function(name){gcPreviousShowViewCollection(name);if(name==='collection')renderCollection()};


/* Phase 12: connect the Seven Realms screen to persistent, server-owned world state. */
async function gcRenderPersistentWorldBoard(){
 const root=document.getElementById('gc-persistent-world-board');
 if(!root)return;
 if(!cloudToken()){
  root.innerHTML='<div class="eyebrow">LIVE SHARED WORLD · SEVEN REALMS</div><h3>Concordance World State</h3><p class="muted">Sign in to load shared realm conditions, faction influence and settlement status.</p>';
  return;
 }
 root.innerHTML='<div class="eyebrow">LIVE SHARED WORLD · SEVEN REALMS</div><h3>Concordance World State</h3><p class="muted">Synchronizing the persistent realm simulation…</p>';
 try{
  const data=await cloudRequest('/api/v3/world-state');
  const realms=data.realms||[];
  const current=String(data.currentRealm||'aether');
  const controlLabel=value=>({light:'Light influence',dark:'Dark influence',contested:'Contested',neutral:'Neutral'})[value]||'Neutral';
  const metricNames=[['stability','Stability'],['militaryReadiness','Defence'],['economy','Economy'],['supplies','Supplies'],['morale','Morale'],['threat','Threat'],['environment','Environment']];
  const cards=realms.map(item=>{
   const meta=realmById(item.realmId)||{name:item.realmId,capital:'Unknown'};
   const metrics=item.metrics||item.state||{};
   const settlement=item.settlement||{};
   const metricsHtml=metricNames.map(([key,label])=>'<div class="gc-world-metric"><small>'+label+'</small><strong>'+Math.max(0,Math.min(100,Number(metrics[key])||0))+'/100</strong></div>').join('');
   const influence=item.influence||{};
   return '<article class="gc-world-realm-card '+(item.realmId===current?'is-current':'')+'"><div class="gc-world-realm-heading"><div><h4>'+escapeHtml(meta.name)+'</h4><small>Capital · '+escapeHtml(meta.capital)+'</small></div><span class="gc-world-control '+escapeHtml(item.control||'neutral')+'">'+escapeHtml(controlLabel(item.control))+'</span></div><div class="gc-world-metrics">'+metricsHtml+'</div><div class="gc-world-settlement"><strong>'+escapeHtml(settlement.name||meta.capital)+'</strong><br><span class="muted">Settlement · Stability '+Number(settlement.stability??0)+' · Supplies '+Number(settlement.supplies??0)+' · Defence '+Number(settlement.defence??0)+' · Environment '+Number(settlement.environment??0)+'</span><br><span class="muted">Campaign influence · Light '+Number(influence.light||0)+' / Dark '+Number(influence.dark||0)+'</span></div></article>';
  }).join('');
  const resources=data.resources||{};
  const mission=data.eligibleMissionId;
  const campaign=String(data.campaign||'').toLowerCase();
  let actions='';
  if(mission){
   actions+='<button class="button button-gold" type="button" data-gc-world-contribute>Contribute completed mission</button>';
   if(campaign==='light'||campaign==='dark'){
    const ops=[['supply','Deliver supplies · 2 wood / 1 stone'],['defence','Reinforce defences · 2 stone / 1 essence'],['restoration','Restore the realm · 2 wood / 2 essence'],['reconnaissance','Reconnaissance · 1 essence']];
    actions+=ops.map(([id,label])=>'<button class="button" type="button" data-gc-world-operation="'+id+'">'+label+'</button>').join('');
   }
  }else{
   actions='<span class="muted">Complete and claim a mission in your current realm to contribute to its shared recovery.</span>';
  }
  root.innerHTML='<div class="eyebrow">LIVE SHARED WORLD · SEVEN REALMS</div><h3>Concordance World State</h3><p class="muted">Your current location is <strong>'+escapeHtml((realmById(current)||{name:current}).name)+'</strong>. Offline simulation is bounded; changes from verified missions and operations persist for every player. Your resources: '+Number(resources.wood||0)+' wood · '+Number(resources.stone||0)+' stone · '+Number(resources.essence||0)+' essence.</p><div class="gc-world-state-grid">'+cards+'</div><div class="gc-world-actions">'+actions+'</div><small class="muted">World snapshots are versioned and conflict-checked so simultaneous visits cannot overwrite newer realm conditions.</small>';
  const contribute=root.querySelector('[data-gc-world-contribute]');
  if(contribute)contribute.onclick=async()=>{
   contribute.disabled=true;
   try{await cloudRequest('/api/v3/world-state/contribute',{method:'POST',body:JSON.stringify({missionId:mission})});toast('Your completed mission strengthened the shared realm.');await gcRenderPersistentWorldBoard()}
   catch(error){toast(error.message||'The mission contribution could not be recorded.');contribute.disabled=false}
  };
  root.querySelectorAll('[data-gc-world-operation]').forEach(button=>button.onclick=async()=>{
   button.disabled=true;
   try{await cloudRequest('/api/v3/world-state/operation',{method:'POST',body:JSON.stringify({missionId:mission,operationType:button.dataset.gcWorldOperation})});toast('Your realm operation has been recorded for all players.');await gcRenderPersistentWorldBoard()}
   catch(error){toast(error.message||'The realm operation could not be completed.');button.disabled=false}
  });
 }catch(error){
  root.innerHTML='<div class="eyebrow">LIVE SHARED WORLD · SEVEN REALMS</div><h3>World state unavailable</h3><p class="muted">'+escapeHtml(error.message||'The persistent world service could not be reached. Try opening the realm screen again.')+'</p><button class="button" type="button" id="gc-world-retry">Retry world state</button>';
  const retry=root.querySelector('#gc-world-retry');if(retry)retry.onclick=gcRenderPersistentWorldBoard;
 }
}
const gcPreviousShowViewPhase12=showView;
showView=function(name){gcPreviousShowViewPhase12(name);if(name==='world')gcRenderPersistentWorldBoard()};
