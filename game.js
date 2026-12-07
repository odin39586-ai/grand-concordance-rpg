const REALMS = [
 {id:'aether',name:'Aetherion Crown',capital:'Solspire',direction:'Central Continent',theme:'Royal plains and ancient roads',rank:1,desc:'The political heart of the Concordance. The High Council and Grand Military Command oversee the fragile peace from Solspire.',symbol:'✧',color:'gold',places:[['Solspire','Capital city and seat of the High Council',1],['Crownwatch Fields','Open training grounds outside the capital',1],['The Concordant Archive','A library of treaties and old magic',10],['Dawnmeadow Crossing','A busy trade crossroads where envoys meet',1],['The Sunken Tribunal','A sealed council chamber beneath the old city',30]]},
 {id:'verdant',name:'Verdant Reach',capital:'Sylvaris',direction:'Eastern Realm',theme:'Enchanted forests and hidden villages',rank:1,desc:'A vast green realm where ancient trees shelter nature mages, forgotten shrines, and villages concealed beneath living canopies.',symbol:'❧',color:'green',places:[['Sylvaris','Capital woven among colossal trees',1],['Whisperleaf Trail','A woodland path filled with strange signals',1],['The Forgotten Watchtower','An abandoned tower where an eerie light has returned',10],['Moonpetal Hollow','A hidden glade filled with luminous flowers',10],['Elderbough Sanctuary','A sacred grove guarded by ancient woodland spirits',30]]},
 {id:'pyra',name:'Pyraxis Dominion',capital:'Cindervault',direction:'Southeastern Realm',theme:'Volcanoes, ashlands, and forge-cities',rank:10,desc:'A rugged dominion shaped by fire. Its master smiths forge enchanted arms beneath volcanic peaks, guarded by disciplined fire legions.',symbol:'♨',color:'red',places:[['Cindervault','Fortress-capital built around a great forge',10],['Emberglass Pass','A dangerous volcanic mountain route',20],['The Heartforge Caldera','An ancient chamber of living flame',40],['Ashenfall Village','A settlement of glassworkers beside the lava fields',10],['The Cinder Wastes','A scorched battlefield where fire elementals roam',30]]},
 {id:'tide',name:'Tidemarch Expanse',capital:'Nerathis',direction:'Southwestern Realm',theme:'Coasts, waterways, and drowned ruins',rank:10,desc:'A realm of ocean kingdoms and winding waterways. Water mages chart the tides while explorers seek the ruins beneath the waves.',symbol:'≈',color:'blue',places:[['Nerathis','Harbor capital of the ocean kingdoms',10],['Saltwind Coast','A rugged shore patrolled by sea beasts',10],['The Drowned Reliquary','A submerged ruin sealed by old magic',30],['Pearlcurrent Village','A stilt-town of navigators and tidecallers',10],['The Leviathan Trench','A deep-sea ravine marked by ancient wards',40]]},
 {id:'sky',name:'Skyrend Heights',capital:'Aurelion',direction:'Northeastern Realm',theme:'High mountains, storms, and sky-citadels',rank:20,desc:'Towering mountains and stormlands rise above the clouds. Floating cities and aerial fortresses watch over the high passes.',symbol:'⚡',color:'blue',places:[['Aurelion','Capital city among the high peaks',20],['Thunderstep Ridge','A storm-lashed mountain crossing',20],['The Tempest Bastion','An aerial fortress hidden in the clouds',40],['Cloudrest Monastery','A quiet sanctuary above the storm line',20],['The Shattered Spires','A dangerous chain of peaks struck by wild lightning',30]]},
 {id:'umbra',name:'Umbral Veil',capital:'Noctharrow',direction:'Northwestern Realm',theme:'Shadowed valleys and forbidden ruins',rank:30,desc:'A mysterious borderland of long twilight. Its scholars guard forbidden knowledge and study the boundary between light and shadow.',symbol:'☾',color:'purple',places:[['Noctharrow','Shadowbound capital of scholars and wardens',30],['Gloamwood','A forest where paths shift after dusk',30],['The Hollow Observatory','A sealed observatory beneath a darkened sky',50],['Duskmire Hamlet','A village where lanterns burn without flame',30],['The Veilscar Catacombs','A buried complex of forbidden records',40]]},
 {id:'frost',name:'Frostbound Marches',capital:'Glaciera',direction:'Northern Realm',theme:'Frozen wilderness and ancient giant halls',rank:40,desc:'The far north is a frozen wilderness of glaciers, ancient giants, and steadfast military orders guarding the old ice roads.',symbol:'❄',color:'ice',places:[['Glaciera','Northern capital carved into blue ice',40],['Whitefang Expanse','A blizzard-swept hunting ground',40],['The Titanwake Vault','A legendary chamber beneath the oldest glacier',50],['Frostwolf Outpost','A northern watch post facing the endless blizzard',40],['The Shiverdeep Caverns','A crystal cavern beneath the ancient ice',50]]}
];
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
const DEFAULT_STATE = {character:{name:'Terrafort Cadet',race:'Human',branch:'Terrafort Legion',specialty:'Elemental Magic',rank:50,merit:0,missions:0,successfulMissions:0},discovered:['aether'],completed:[],accepted:['q1','q2'],inventory:[{name:'Terrafort Fieldblade',type:'Weapon',rarity:'Uncommon',icon:'⚔',desc:'A standard-issue Legion blade.'},{name:"Warden's Travel Mantle",type:'Armor',rarity:'Uncommon',icon:'◈',desc:'A weather-resistant mantle.'},{name:'Minor Mana Tonic',type:'Consumable',rarity:'Common',icon:'⚗',desc:'Restores mana after a difficult encounter.'}],stats:{battles:0,wins:0,explored:1},activity:['Your service record was opened at Grand Military Command.','The Seven Realms map has been added to your field journal.'],mana:100,health:100};
let state=loadState(); let selectedRealm='aether'; let questFilter='all'; let battle=null;
function loadState(){try{const saved=JSON.parse(localStorage.getItem('grandConcordanceSave'));return saved?{...structuredClone(DEFAULT_STATE),...saved,character:{...DEFAULT_STATE.character,...saved.character},stats:{...DEFAULT_STATE.stats,...saved.stats},discovered:Array.isArray(saved.discovered)?saved.discovered:[...DEFAULT_STATE.discovered],completed:Array.isArray(saved.completed)?saved.completed:[],accepted:Array.isArray(saved.accepted)?saved.accepted:[...DEFAULT_STATE.accepted],inventory:Array.isArray(saved.inventory)?saved.inventory:[...DEFAULT_STATE.inventory],activity:Array.isArray(saved.activity)?saved.activity:[...DEFAULT_STATE.activity]}:structuredClone(DEFAULT_STATE)}catch(e){return structuredClone(DEFAULT_STATE)}}
let cloudReady=false,cloudSaveTimer=null,cloudSaveBusy=false,cloudSaveAgain=false;
const GC_API='https://gc-rpg.grandconcordance.workers.dev';
function cloudToken(){return localStorage.getItem('gcSessionToken')||''}
function setSaveStatus(message){const el=document.getElementById('saveStatus');if(el)el.textContent=message}
async function cloudRequest(path,options={}){const token=cloudToken();if(!token)throw new Error('Sign in required');const response=await fetch(GC_API+path,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Cloud save request failed');return data}
function queueCloudSave(){if(!cloudReady||!cloudToken())return;clearTimeout(cloudSaveTimer);cloudSaveTimer=setTimeout(uploadCloudSave,900)}
async function uploadCloudSave(){if(!cloudReady||!cloudToken())return;if(cloudSaveBusy){cloudSaveAgain=true;return}cloudSaveBusy=true;try{await cloudRequest('/api/save',{method:'PUT',body:JSON.stringify({save:state})});setSaveStatus('● Saved online')}catch(error){setSaveStatus('⚠ Online save pending');console.warn('Grand Concordance cloud save:',error.message)}finally{cloudSaveBusy=false;if(cloudSaveAgain){cloudSaveAgain=false;queueCloudSave()}}}
async function syncCloudSave(){if(!cloudToken())return;setSaveStatus('↻ Syncing online…');try{const data=await cloudRequest('/api/save');if(data.save&&typeof data.save==='object'){const remote=data.save;state={...structuredClone(DEFAULT_STATE),...remote,character:{...DEFAULT_STATE.character,...remote.character},stats:{...DEFAULT_STATE.stats,...remote.stats},discovered:Array.isArray(remote.discovered)?remote.discovered:[...DEFAULT_STATE.discovered],completed:Array.isArray(remote.completed)?remote.completed:[],accepted:Array.isArray(remote.accepted)?remote.accepted:[...DEFAULT_STATE.accepted],inventory:Array.isArray(remote.inventory)?remote.inventory:[...DEFAULT_STATE.inventory],activity:Array.isArray(remote.activity)?remote.activity:[...DEFAULT_STATE.activity]};localStorage.setItem('grandConcordanceSave',JSON.stringify(state));renderAll();setSaveStatus('● Loaded online save')}else{state=structuredClone(DEFAULT_STATE);localStorage.setItem('grandConcordanceSave',JSON.stringify(state));cloudReady=true;await uploadCloudSave();return}cloudReady=true}catch(error){cloudReady=false;setSaveStatus('⚠ Offline — local save active');console.warn('Grand Concordance cloud sync:',error.message)}finally{initializeExpansion()}}
window.addEventListener('gc-authenticated',syncCloudSave);
function saveState(){localStorage.setItem('grandConcordanceSave',JSON.stringify(state));const el=document.getElementById('saveStatus');if(el)el.textContent=cloudReady?'● Saved locally · syncing…':'● Saved locally';queueCloudSave();}
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function logActivity(msg){state.activity.unshift(msg);state.activity=state.activity.slice(0,8);saveState();renderDashboard()}
function realmById(id){return REALMS.find(r=>r.id===id)}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='world')renderRealmDetail(selectedRealm);if(name==='quests')renderQuests();if(name==='combat')renderCombat();if(name==='inventory')renderInventory();if(name==='magic')renderMagic();if(name==='profile')renderProfile();}
function renderDashboard(){const c=state.character;document.getElementById('sideName').textContent=c.name;document.getElementById('sideRank').textContent=`Rank ${c.rank} · ${c.branch}`;document.getElementById('avatarInitial').textContent=(c.name[0]||'C').toUpperCase();document.getElementById('dashboardStats').innerHTML=[['Military rank',c.rank,'of 50'],['Merit Marks',c.merit,'earned'],['Successful missions',c.successfulMissions,'completed'],['Realms discovered',new Set(state.discovered.map(id=>realmById(id)?.id)).size,'of 7 realms']].map(s=>`<div class="stat-card"><span>${s[0]}</span><strong>${s[1]}</strong><small>${s[2]}</small></div>`).join('');const active=QUESTS.filter(q=>state.accepted.includes(q.id)&&!state.completed.includes(q.id));document.getElementById('dashboardQuests').innerHTML=active.length?active.slice(0,3).map(q=>`<div class="quest-row"><div class="quest-symbol">${q.icon}</div><div><strong>${q.title}</strong><p>${q.type} · ${realmById(q.realm).name}</p></div><div class="quest-meta">+${q.marks} marks</div></div>`).join(''):'<p class="muted">No active assignments. Visit Missions & Quests to accept an order.</p>';document.getElementById('activityFeed').innerHTML=state.activity.slice(0,5).map(a=>`<div class="activity-item"><i>✦</i><span>${escapeHtml(a)}</span></div>`).join('');}
function renderWorld(){document.querySelectorAll('.map-node').forEach(n=>{const r=realmById(n.dataset.realm);n.classList.toggle('selected',n.dataset.realm===selectedRealm);n.style.opacity=rankAllowed(state.character.rank,r.rank)?1:.58;n.title=rankAllowed(state.character.rank,r.rank)?'Accessible':'Requires rank '+(51-r.rank)});renderRealmDetail(selectedRealm)}
function renderRealmDetail(id){const r=realmById(id);if(!r)return;const unlocked=rankAllowed(state.character.rank,r.rank);const el=document.getElementById('realmDetail');el.innerHTML=`<div class="realm-symbol">${r.symbol}</div><div class="eyebrow">${r.direction.toUpperCase()}</div><h3>${r.name}</h3><p class="muted">${r.desc}</p><div class="realm-facts"><div class="realm-fact"><span>Capital</span><strong>${r.capital}</strong></div><div class="realm-fact"><span>Minimum rank</span><strong>Rank ${51-r.rank}</strong></div><div class="realm-fact"><span>Terrain</span><strong>${r.theme}</strong></div><div class="realm-fact"><span>Access</span><strong class="${unlocked?'':'locked-label'}">${unlocked?'Accessible':'Restricted'}</strong></div></div><div class="eyebrow">KNOWN DESTINATIONS · ${r.places.filter((p,i)=>state.discovered.includes(r.id+':'+i)).length}/${r.places.length} SURVEYED</div>${r.places.map((p,i)=>{const can=rankAllowed(state.character.rank,p[2]);const found=state.discovered.includes(r.id+':'+i);return `<div class="destination"><div><strong>${p[0]}</strong><small>${p[1]} · Rank ${51-p[2]}${found?' · Discovered':''}</small></div>${found?'<span class="locked-label" style="color:var(--green)">Discovered</span>':can?`<button class="button" onclick="discoverPlace('${r.id}',${i})">Explore</button>`:'<span class="locked-label">Requires rank '+p[2]+'</span>'}</div>`}).join('')}`}
function discoverPlace(realmId,index){const r=realmById(realmId),p=r.places[index],key=realmId+':'+index;if(!rankAllowed(state.character.rank,p[2])){toast('Your current military rank is too low.');return}if(state.discovered.includes(key)){toast('This location is already in your journal.');return}state.discovered.push(key);state.stats.explored++;state.inventory.push({name:'Field Survey: '+p[0],type:'Collectible',rarity:'Common',icon:'▤',desc:'A record of your exploration of '+p[0]+'.'});state.activity.unshift('Discovered '+p[0]+' in '+r.name+'.');saveState();renderWorld();renderDashboard();renderInventory();renderQuests();toast('Location discovered: '+p[0]);}
function acceptQuest(id){if(!state.accepted.includes(id))state.accepted.push(id);saveState();renderQuests();renderDashboard();toast('Assignment accepted.')}
function completeQuest(id){const q=QUESTS.find(x=>x.id===id);if(!q||state.completed.includes(id))return;const target=realmById(q.realm);const placeIndex=target.places.findIndex(p=>p[0]===q.objective.replace('Discover ','').replace('.',''));if(placeIndex>=0&&!state.discovered.includes(q.realm+':'+placeIndex)){toast('Complete the objective by exploring the required location first.');showView('world');selectedRealm=q.realm;renderWorld();return}if(q.id==='q1'&&state.stats.battles<1){toast('Complete one training battle first.');showView('combat');return}state.completed.push(id);state.character.merit+=q.marks;state.character.successfulMissions++;state.character.missions++;state.activity.unshift('Completed assignment: '+q.title+'. Earned '+q.marks+' Merit Marks.');saveState();renderQuests();renderDashboard();toast('Mission completed! +'+q.marks+' Merit Marks')}
function renderQuests(){const list=document.getElementById('questList');let qs=QUESTS.filter(q=>questFilter==='all'||(questFilter==='available'&&!state.accepted.includes(q.id)&&!state.completed.includes(q.id))||(questFilter==='complete'&&state.completed.includes(q.id)));list.innerHTML=qs.map(q=>{const done=state.completed.includes(q.id),accepted=state.accepted.includes(q.id),realm=realmById(q.realm),locked=!rankAllowed(state.character.rank,q.rank);return `<div class="quest-card"><div class="quest-card-icon">${q.icon}</div><div class="quest-card-body"><h3>${q.title} ${done?'<span class="pill">Completed</span>':''}</h3><p>${q.desc}</p><div class="quest-card-foot"><span>${q.type}</span><span>${realm.name}</span><span>Requires Rank ${51-q.rank} or better</span><span>Reward: ${q.reward} XP · ${q.marks} Merit</span></div></div><div class="quest-card-action">${done?'<span class="locked-label" style="color:var(--green)">Complete</span>':locked?'<span class="locked-label">Rank restricted</span>':accepted?`<button class="button button-gold" onclick="completeQuest('${q.id}')">Turn in</button>`:`<button class="button" onclick="acceptQuest('${q.id}')">Accept</button>`}</div></div>`}).join('')||'<div class="panel muted">No assignments in this category.</div>'}
function renderCareer(){const c=state.character;document.getElementById('careerRank').textContent=`Rank ${c.rank} — ${RANK_NAMES[50-c.rank]}`;document.getElementById('careerBranch').textContent=`${c.branch} · ${c.race} · ${c.specialty}`;document.getElementById('meritCount').textContent=c.merit;document.getElementById('careerStats').innerHTML=[['Successful missions',c.successfulMissions,'service record'],['Total assignments',c.missions,'accepted and completed'],['Current rank',c.rank,'Rank 50 is entry rank'],['Branch',c.branch,'service assignment']].map(s=>`<div class="stat-card"><span>${s[0]}</span><strong>${s[1]}</strong><small>${s[2]}</small></div>`).join('');document.getElementById('rankLadder').innerHTML=RANK_NAMES.map((n,i)=>`<div class="rank-cell ${50-i===c.rank?'current':''}">${50-i}<small>${n}</small></div>`).join('')}
function renderMagic(){document.getElementById('manaValue').textContent=state.mana+' / 100';document.getElementById('manaBar').style.width=state.mana+'%';document.getElementById('spellGrid').innerHTML=SPELLS.map(s=>`<div class="spell-card"><div class="spell-symbol">${s.symbol}</div><h3>${s.name}</h3><p>${s.desc}</p><small>${s.element} · ${s.cost} mana ${s.power?'· '+s.power+' power':''}</small></div>`).join('')}
function renderInventory(){document.getElementById('inventoryStats').innerHTML=[['Items carried',state.inventory.length,'all categories'],['Equipment','2','currently equipped'],['Collectibles',state.inventory.filter(i=>i.type==='Collectible').length,'field records'],['Consumables',state.inventory.filter(i=>i.type==='Consumable').length,'usable supplies']].map(s=>`<div class="stat-card"><span>${s[0]}</span><strong>${s[1]}</strong><small>${s[2]}</small></div>`).join('');document.getElementById('inventoryList').innerHTML=state.inventory.map(i=>`<div class="item-row"><div class="item-icon">${i.icon}</div><div><strong>${i.name}</strong><small>${i.rarity} · ${i.type} — ${i.desc}</small></div></div>`).join('')||'<p class="muted">Your inventory is empty.</p>'}
function renderCombat(){const area=document.getElementById('combatArea');if(!battle){area.innerHTML=`<div class="combat-intro"><div class="arena-symbol">⚔</div><div class="eyebrow">TRAINING ENCOUNTER</div><h3>Enter the practice arena</h3><p>Face a Concordance training construct. Use a basic strike or cast an elemental spell. Victory records a training battle and restores your mana afterward.</p><button class="button button-gold" onclick="startBattle()">Begin training bout</button></div>`;return}area.innerHTML=`<div class="battle-header"><div class="fighter"><h3>✦ ${escapeHtml(state.character.name)}</h3><div class="hp-label"><span>Health</span><span>${battle.playerHp} / 100</span></div><div class="hp-track"><span style="width:${battle.playerHp}%"></span></div><div class="hp-label" style="margin-top:8px"><span>Mana</span><span>${state.mana} / 100</span></div><div class="progress-track"><span style="width:${state.mana}%"></span></div></div><div class="fighter"><h3>⚙ Training Construct</h3><div class="hp-label"><span>Health</span><span>${battle.enemyHp} / 90</span></div><div class="hp-track"><span style="width:${Math.max(0,battle.enemyHp)/90*100}%"></span></div><p class="muted" style="font-size:9px;margin-top:9px">A durable practice automaton.</p></div></div><div class="battle-log" id="battleLog">${battle.log.map(x=>'› '+escapeHtml(x)).join('<br>')}</div>${battle.over?`<div class="combat-intro" style="padding:10px"><h3>${battle.playerHp>0?'Victory!':'Defeat'}</h3><p>${battle.playerHp>0?'The construct has been defeated. Your training has been recorded.':'You were defeated. Rest and try again.'}</p><button class="button button-gold" onclick="endBattle()">Return to arena</button></div>`:`<div class="battle-actions"><button class="button button-gold" onclick="playerAction('strike')">⚔ Basic strike</button>${SPELLS.map(s=>`<button class="button" onclick="playerAction('${s.id}')">${s.symbol} ${s.name} · ${s.cost}</button>`).join('')}</div>`}`}
function startBattle(){battle={playerHp:100,enemyHp:90,guard:false,over:false,log:['The training construct activates. Your move, Commander.']};state.health=100;renderCombat()}
function playerAction(action){if(!battle||battle.over)return;let msg='';if(action==='strike'){const dmg=18+Math.floor(Math.random()*9);battle.enemyHp=Math.max(0,battle.enemyHp-dmg);msg=`You strike the construct for ${dmg} damage.`}else{const s=SPELLS.find(x=>x.id===action);if(!s)return;if(state.mana<s.cost){toast('Not enough mana.');return}state.mana-=s.cost;if(s.heal){const heal=28;battle.playerHp=Math.min(100,battle.playerHp+heal);msg=`${s.name} restores ${heal} health.`}else if(s.guard){battle.guard=true;msg='Stoneguard surrounds you with an earthen ward.'}else{battle.enemyHp=Math.max(0,battle.enemyHp-s.power);msg=`${s.name} hits for ${s.power} damage.`}}battle.log.push(msg);if(battle.enemyHp<=0){battle.over=true;battle.log.push('The construct powers down. Victory!');state.stats.battles++;state.stats.wins++;state.activity.unshift('Won a training bout in the Combat Arena.');state.mana=100;saveState();renderDashboard();renderCareer();renderCombat();return}const enemyDmg=10+Math.floor(Math.random()*8);if(battle.guard){battle.guard=false;battle.log.push('Your Stoneguard absorbs the construct\'s attack.');}else{battle.playerHp=Math.max(0,battle.playerHp-enemyDmg);battle.log.push(`The construct counters for ${enemyDmg} damage.`)}if(battle.playerHp<=0){battle.over=true;battle.log.push('You have been forced to withdraw.')}state.health=battle.playerHp;saveState();renderCombat()}
function endBattle(){battle=null;state.mana=100;saveState();renderCombat();renderMagic()}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.getElementById('mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)showView(b.dataset.view)});document.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go)showView(go.dataset.go)});document.getElementById('worldMap').addEventListener('click',e=>{const n=e.target.closest('[data-realm]');if(n){selectedRealm=n.dataset.realm;renderWorld()}});document.querySelectorAll('[data-quest-filter]').forEach(b=>b.addEventListener('click',()=>{questFilter=b.dataset.questFilter;document.querySelectorAll('[data-quest-filter]').forEach(x=>x.classList.toggle('active',x===b));renderQuests()}));document.getElementById('saveButton').addEventListener('click',()=>{saveState();toast('Game saved on this computer.')});document.getElementById('resetButton').addEventListener('click',()=>showView('profile'));document.getElementById('profileButton').addEventListener('click',()=>showView('profile'));
/* GRAND CONCORDANCE EXPANSION */
function rankAllowed(currentRank, legacyRequirement){return Number(currentRank)<=51-Number(legacyRequirement)}
const BRANCH_OPTIONS=[
 {id:'terrafort',name:'Terrafort Legion',domain:'Land warfare',desc:'Defend territories, armies, fortresses, and cities across the Seven Realms.',symbol:'⚔'},
 {id:'naval',name:'Naval Defence',domain:'Sea and coastal operations',desc:'Protect oceans, waterways, maritime trade, and underwater frontiers.',symbol:'⚓'},
 {id:'aerial',name:'Aerial Defence',domain:'Air and dragon operations',desc:'Guard the skies through aerial patrols, airships, dragon riders, and reconnaissance.',symbol:'翼'},
 {id:'vanguard',name:'Concordant Vanguard Corps',domain:'Elite joint operations',desc:'An elite independent force for rapid deployment and special operations across land, sea, and air. Entry requires passing a special examination.',symbol:'✦',exam:true}
];
const VANGUARD_QUESTIONS=[
 {q:'Which principle governs a joint-operation force?',a:['One domain acts alone','Coordination across all domains','Ignore civilian safety'],correct:1},
 {q:'A field commander receives conflicting reports. What comes first?',a:['Verify intelligence','Attack immediately','Discard all reports'],correct:0},
 {q:'A rapid deployment is ordered near civilians. What is the priority?',a:['Avoid all communication','Protect civilians and coordinate units','Abandon the mission'],correct:1},
 {q:'What best describes the Vanguard Corps?',a:['A local garrison only','A merchant guild','An elite land, sea, and air force'],correct:2},
 {q:'When a mission changes unexpectedly, what should a Vanguard officer do?',a:['Adapt within orders and report changes','Ignore command','Continue without assessing risk'],correct:0}
];
function expansionOverlay(id,title,body){let old=document.getElementById(id);if(old)old.remove();const el=document.createElement('div');el.id=id;el.className='gc-exp-overlay';el.innerHTML='<div class="gc-exp-card"><div class="eyebrow">GRAND CONCORDANCE COMMAND</div><h2>'+title+'</h2>'+body+'</div>';document.body.appendChild(el);return el}
function beginBranchSelection(){
 const overlay=expansionOverlay('gc-branch-choice','Choose your military branch','<p class="muted">Your branch determines your service path. Rank 50 is the entry rank for all new commanders.</p><div class="gc-branch-grid">'+BRANCH_OPTIONS.map(b=>'<button class="gc-branch-card" data-branch="'+b.id+'"><span>'+b.symbol+'</span><strong>'+b.name+'</strong><small>'+b.domain+'</small><p>'+b.desc+'</p>'+(b.exam?'<em>Special entrance examination required</em>':'')+'</button>').join('')+'</div><p class="gc-exp-note">Your choice is saved to your online account.</p>');
 overlay.querySelectorAll('[data-branch]').forEach(btn=>btn.addEventListener('click',()=>{const branch=BRANCH_OPTIONS.find(x=>x.id===btn.dataset.branch);if(branch.exam){runVanguardExam(0,0);overlay.remove()}else{state.character.branch=branch.name;state.character.branchId=branch.id;state.character.branchChosen=true;state.activity.unshift('Enlisted in the '+branch.name+'.');saveState();overlay.remove();renderAll();beginTutorialChoice()}}));
}
function runVanguardExam(index,score){
 const q=VANGUARD_QUESTIONS[index];
 const choices=q.a.map((a,i)=>'<label class="gc-answer"><input type="radio" name="vanguard-answer" value="'+i+'"> '+a+'</label>').join('');
 const overlay=expansionOverlay('gc-vanguard-exam','Vanguard Corps Entrance Examination','<p class="muted">Question '+(index+1)+' of '+VANGUARD_QUESTIONS.length+'. You must score at least 4 out of 5.</p><h3>'+q.q+'</h3><div class="gc-answer-list">'+choices+'</div><button class="button button-gold" id="gc-exam-submit">Submit answer</button><p class="gc-exp-note" id="gc-exam-status"></p>');
 overlay.querySelector('#gc-exam-submit').addEventListener('click',()=>{const selected=overlay.querySelector('input[name="vanguard-answer"]:checked');if(!selected){overlay.querySelector('#gc-exam-status').textContent='Choose an answer first.';return}const nextScore=score+(Number(selected.value)===q.correct?1:0);overlay.remove();if(index+1<VANGUARD_QUESTIONS.length){runVanguardExam(index+1,nextScore);return}if(nextScore>=4){state.character.branch='Concordant Vanguard Corps';state.character.branchId='vanguard';state.character.branchChosen=true;state.character.vanguardExamPassed=true;state.character.merit+=10;state.activity.unshift('Passed the Concordant Vanguard Corps entrance examination and enlisted.');saveState();renderAll();toast('Vanguard examination passed! +10 Merit Marks');beginTutorialChoice()}else{const retry=expansionOverlay('gc-vanguard-result','Examination Not Passed','<p>You scored '+nextScore+'/5. The Vanguard Corps requires 4/5. You may try again or select another branch.</p><div class="gc-exp-actions"><button class="button button-gold" id="gc-retry">Retry examination</button><button class="button" id="gc-other">Choose another branch</button></div>');retry.querySelector('#gc-retry').onclick=()=>{retry.remove();runVanguardExam(0,0)};retry.querySelector('#gc-other').onclick=()=>{retry.remove();beginBranchSelection()}}});
}
function beginTutorialChoice(){
 const overlay=expansionOverlay('gc-tutorial-choice','Would you like a tutorial?','<p class="muted">Learn navigation, character management, command, combat, magic, missions, Merit Marks, promotions, and inventory.</p><div class="gc-exp-actions"><button class="button button-gold" id="gc-tutorial-yes">Yes, show me</button><button class="button" id="gc-tutorial-no">No, let me begin</button></div>');
 overlay.querySelector('#gc-tutorial-yes').onclick=()=>{state.tutorialCompleted=false;saveState();overlay.remove();showTutorial(0)};
 overlay.querySelector('#gc-tutorial-no').onclick=()=>{state.tutorialCompleted=true;saveState();overlay.remove();toast('Tutorial skipped. Welcome, Commander.')};
}
const TUTORIAL_STEPS=[
 ['Command Hall','Your Command Hall shows your rank, Merit Marks, active assignments, and recent field reports.'],
 ['Seven Realms','Select a realm on the map, review its destinations, and explore locations that your rank permits.'],
 ['Military Career','Your service record tracks your branch, rank, training, merit, and promotion eligibility.'],
 ['Missions & Quests','Accept assignments, complete their objectives, and turn them in for Merit Marks.'],
 ['Combat & Magic','Train in the Combat Arena and use elemental spells by spending mana.'],
 ['Inventory','Review the equipment, supplies, and collectibles earned during your service.']
];
function showTutorial(step){
 const s=TUTORIAL_STEPS[step];const overlay=expansionOverlay('gc-tutorial','Commander Tutorial','<p class="muted">Step '+(step+1)+' of '+TUTORIAL_STEPS.length+'</p><h3>'+s[0]+'</h3><p>'+s[1]+'</p><div class="gc-exp-actions"><button class="button" id="gc-tutorial-skip">Skip</button><button class="button button-gold" id="gc-tutorial-next">'+(step===TUTORIAL_STEPS.length-1?'Finish':'Next')+'</button></div>');
 overlay.querySelector('#gc-tutorial-skip').onclick=()=>{state.tutorialCompleted=true;saveState();overlay.remove()};
 overlay.querySelector('#gc-tutorial-next').onclick=()=>{overlay.remove();if(step+1<TUTORIAL_STEPS.length)showTutorial(step+1);else{state.tutorialCompleted=true;saveState();toast('Tutorial completed.')}}; 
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
 overlay.querySelector('#gc-promotion-submit').onclick=()=>{const selected=overlay.querySelector('input[name="promotion-answer"]:checked');if(!selected){toast('Choose an answer first.');return}const result=score+(Number(selected.value)===q.c?1:0);overlay.remove();if(index<4){runPromotionTrial(index+1,result);return}if(result>=4){const c=state.character,old=c.rank;c.merit-=promotionCost();c.rank--;c.promotions=(c.promotions||0)+1;state.activity.unshift('Passed the Ascension Trial and advanced from Rank '+old+' to Rank '+c.rank+'.');saveState();renderAll();toast('Promotion approved! You are now Rank '+c.rank+'.')}else{toast('Ascension Trial not passed ('+result+'/5). Train and try again.')}};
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
 const achievements=Array.isArray(state.achievements)?state.achievements:[];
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
 if(progress)progress.innerHTML=[['Current world rank','Rank '+rank],['Military branch',branch],['Character type',race],['Merit Marks',String(Number(c.merit)||0)],['Missions completed',String(Number(c.successfulMissions)||0)],['Locations discovered',String((state.discovered||[]).length)],['Commander','Not assigned yet'],['Clan','No clan']].map(x=>'<div class="profile-record-row"><span>'+escapeHtml(x[0])+'</span><strong>'+escapeHtml(x[1])+'</strong></div>').join('');
 const achievementsEl=document.getElementById('profileAchievements');
 if(achievementsEl)achievementsEl.innerHTML=achievements.length?achievements.slice(0,20).map(a=>'<div class="profile-record-row"><span>Achievement</span><strong>'+escapeHtml(typeof a==='string'?a:(a.name||a.title||'Earned'))+'</strong></div>').join(''):'<div class="profile-empty-note">Your achievement collection will appear here as achievements are earned. The expanded achievement and prestige system is scheduled for a later Version 1 development stage.</div>';
}

function setupProfileActions(){
 const reset=document.getElementById('profileResetButton'),del=document.getElementById('profileDeleteButton');
 const verify=document.getElementById('profileDeleteVerify'),status=document.getElementById('profileDeleteStatus');
 const send=document.getElementById('profileSendCodeButton'),confirmDelete=document.getElementById('profileConfirmDeleteButton'),code=document.getElementById('profileDeleteCode');
 if(reset)reset.onclick=async()=>{
  if(!confirm('Reset this account\'s game progress? Your login will remain, but your current character and progress will be cleared.'))return;
  reset.disabled=true;
  try{
   clearTimeout(cloudSaveTimer);cloudSaveAgain=false;
   while(cloudSaveBusy)await new Promise(resolve=>setTimeout(resolve,50));
   clearTimeout(cloudSaveTimer);cloudSaveAgain=false;
   await cloudRequest('/api/account/reset',{method:'POST',body:'{}'});
   cloudReady=true;
   localStorage.removeItem('grandConcordanceSave');
   state=structuredClone(DEFAULT_STATE);
   state.character.branchChosen=false;
   state.characterCreationRequired=true;
   state.activity.unshift('Account progress was reset. Character setup restarted.');
   battle=null;
   saveState();
   renderAll();
   showView('dashboard');
   beginBranchSelection();
   toast('Account progress reset. Begin your character setup.');
  }catch(e){toast(e.message||'Account reset could not be completed.')}finally{reset.disabled=false}
 };
 if(del)del.onclick=()=>{verify.hidden=false;status.textContent='';code.value='';verify.scrollIntoView({behavior:'smooth',block:'center'})};
 if(send)send.onclick=async()=>{
  send.disabled=true;status.textContent='Sending verification email…';
  try{const result=await cloudRequest('/api/account/delete/request',{method:'POST',body:'{}'});status.textContent=result.message||'Verification email sent.';code.focus()}
  catch(e){status.textContent=e.message||'Could not send verification email.'}
  finally{send.disabled=false}
 };
 if(confirmDelete)confirmDelete.onclick=async()=>{
  const value=code.value.trim();
  if(!/^\d{8}$/.test(value)){status.textContent='Enter the eight-digit code from your email.';return}
  if(!confirm('Permanently delete your Grand Concordance account and all saved progress? This cannot be undone.'))return;
  confirmDelete.disabled=true;status.textContent='Verifying code and deleting account…';
  try{
   await cloudRequest('/api/account/delete/verify',{method:'POST',body:JSON.stringify({code:value})});
   localStorage.removeItem('gcSessionToken');localStorage.removeItem('grandConcordanceSave');status.textContent='Account deleted. Returning to sign-in…';window.location.reload();
  }catch(e){status.textContent=e.message||'Account deletion could not be completed.';confirmDelete.disabled=false}
 };
}
function renderExpansion(){
 ensureWorldEvent();addExpansionPanels();
 const event=document.getElementById('gc-event-content');
 if(event&&state.worldEvent){const e=state.worldEvent;event.innerHTML='<div class="gc-event-row"><span class="gc-event-symbol">'+e.icon+'</span><div><div class="eyebrow">'+e.type+'</div><h3>'+escapeHtml(e.title)+'</h3><p class="muted">'+escapeHtml(e.desc)+'</p><small>Reward: '+e.reward+' Merit Marks</small></div></div><button class="button '+(e.completed?'':'button-gold')+'" id="gc-event-complete" '+(e.completed?'disabled':'')+'>'+(e.completed?'Event completed':'Resolve event')+'</button>';document.getElementById('gc-event-complete').onclick=completeWorldEvent}
 const c=state.character,details=document.getElementById('gc-promotion-details');
 if(details){const cost=promotionCost(),training=1+Math.floor((50-c.rank)/5),missions=1+Math.floor((50-c.rank)/8);details.innerHTML='<div class="gc-requirements"><span>Merit required: <b>'+cost+'</b> / '+c.merit+'</span><span>Training bouts: <b>'+training+'</b> / '+state.stats.battles+'</span><span>Completed missions: <b>'+missions+'</b> / '+c.successfulMissions+'</span><span>Current rank: <b>'+c.rank+'</b> · Next rank: <b>'+(c.rank>1?c.rank-1:'Highest')+'</b></span></div>';const btn=document.getElementById('gc-promotion-start');if(btn){btn.disabled=c.rank<=1;btn.onclick=startPromotionTrial}}
 const staff=document.getElementById('gc-staff-panel');
 if(staff&&!staff.dataset.loaded){staff.dataset.loaded='1';loadStaffPanel()}
}
async function loadStaffPanel(){
 const panel=document.getElementById('gc-staff-panel');if(!panel)return;
 try{
  const data=await cloudRequest('/api/me');const role=data.user.role||'player';
  panel.innerHTML='<div class="gc-role-line"><strong>'+escapeHtml(data.user.username)+'</strong><span class="gc-role-badge">'+escapeHtml(role.toUpperCase())+'</span></div><p class="muted">'+(role==='admin'?'Administrator access verified by the account service.':role==='moderator'?'Moderator permissions are active.':'Standard player account. Staff controls are restricted to authorized accounts.')+'</p>';
  if(role!=='admin'&&role!=='moderator')return;
  const result=await cloudRequest('/api/admin/users');const rows=result.users||[];
  panel.insertAdjacentHTML('beforeend','<div class="gc-staff-list"><h3>Player directory</h3><p class="muted">Inactive accounts are marked after 30 minutes without activity.</p><div class="gc-staff-table">'+rows.map(u=>'<div class="gc-staff-row"><div><strong>'+escapeHtml(u.username)+'</strong><small>'+escapeHtml(u.role.toUpperCase())+' · '+(u.active?'Active':'Inactive')+(u.banned?' · BANNED':'')+'</small></div><div class="gc-staff-actions">'+(role==='admin'&&u.role!=='admin'?'<button class="button gc-role-action" data-user="'+escapeHtml(u.username)+'" data-role="'+(u.role==='moderator'?'player':'moderator')+'">'+(u.role==='moderator'?'Remove moderator':'Make moderator')+'</button>':'')+(u.role==='player'?(u.banned?'<button class="button gc-unban" data-user="'+escapeHtml(u.username)+'">Unban</button>':'<button class="button gc-ban" data-user="'+escapeHtml(u.username)+'">Ban</button>'):'')+'</div></div>').join('')+'</div></div>');
  panel.querySelectorAll('.gc-role-action').forEach(btn=>btn.onclick=async()=>{try{await cloudRequest('/api/admin/role',{method:'POST',body:JSON.stringify({username:btn.dataset.user,role:btn.dataset.role})});toast('Player role updated.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-ban').forEach(btn=>btn.onclick=async()=>{const reason=prompt('Reason for this moderation action:','Violation of game rules');if(reason===null)return;try{await cloudRequest('/api/admin/ban',{method:'POST',body:JSON.stringify({username:btn.dataset.user,reason})});toast('Player account banned.');loadStaffPanel()}catch(e){toast(e.message)}});
  panel.querySelectorAll('.gc-unban').forEach(btn=>btn.onclick=async()=>{try{await cloudRequest('/api/admin/unban',{method:'POST',body:JSON.stringify({username:btn.dataset.user})});toast('Player account unbanned.');loadStaffPanel()}catch(e){toast(e.message)}});
 }catch(e){panel.textContent=e.message||'Sign in again to verify your account permissions.'}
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
 state.stats=state.stats||{};state.stats.battles=Math.max(0,Number(state.stats.battles)||0);state.stats.wins=Math.max(0,Number(state.stats.wins)||0);
}
function initializeExpansion(){
 validateExpansionState();startAfkMonitor();renderExpansion();setupProfileActions();
 if(!state.character.branchChosen){beginBranchSelection();return}
 if(state.tutorialCompleted===undefined)beginTutorialChoice();
}
const oldRenderAll=renderAll;
renderAll=function(){oldRenderAll();renderExpansion()};

function renderAll(){renderDashboard();renderWorld();renderCareer();renderQuests();renderMagic();renderCombat();renderInventory()}renderAll();
