import { test, expect } from '@playwright/test';
import { V3_STARTER_ARCHETYPES } from '../../worker/src/v3-onboarding.js';

test('Version 2 2D adventure screen is reachable after signing in and entering the game', async ({ page, browser }) => {
  test.setTimeout(120000);
  const username = 'version2field_smoke';
  const user = { id: 'test-version2field_smoke', username, email: username + '@example.test', role: 'player', createdAt: '2026-01-01T00:00:00.000Z' };
  let v3Identity = {selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null};
  let openingProfile = null;
  let cloudSave = {inventory:[{name:'Terrafort Fieldblade',type:'Weapon',rarity:'Uncommon',icon:'⚔',desc:'A standard-issue Legion blade.'},{name:"Warden's Travel Mantle",type:'Armor',rarity:'Uncommon',icon:'◈',desc:'A weather-resistant mantle.'},{name:'Minor Mana Tonic',type:'Consumable',rarity:'Common',icon:'⚗',desc:'Restores mana after a difficult encounter.'}]};
  let activeExamType = null;
  let baseOutposts = [];
  let baseDecorations = [];
  let exploredRealmIds = ['aether'];
  let currentRealmId = 'aether';
  let ownedEquipment = [];
  let baseResources = {wood:12,stone:12,essence:12};
  let monthlyEventClaimCount = 0;
  let monthlyEventClaimed = false;
  let festivalClaimed = false;
  let dailyOperationClaimCount = 0;
  let weeklyOperationClaimCount = 0;
  let holidayClaimCount = 0;
  let holidayClaimed = false;
  let activeCharacterSlot=1;
  let characterRoster=[{slot:1,name:'Aster',kind:'Human',variant:'Hybrid',branch:'Terrafort Legion',specialty:'Elemental Magic',job:'commander',xp:0,level:1,equipment:{selected:{Armor:null,Weapon:null,Tool:null},unlocked:[],upgrades:{},legacyItems:[]},loadouts:[{name:'Field Loadout',items:{}}],gear:{}}];
  const rosterUnlocks={worldRank:21,completedRealms:[],secondUnlocked:false,thirdUnlocked:false};
  const operationState={
    daily:{key:'2026-12-11',title:'Frontier Dispatch',objective:'Complete any one server-verified field mission before the UTC day ends.',progress:{missions:1,realms:1},completed:true,claimed:false,reward:{xp:30,wood:1,stone:1,essence:1}},
    weekly:{key:'2026-W50',title:'Seven Realms Concordance Campaign',objective:'Complete five different field missions across at least three realms during this UTC week.',progress:{missions:5,realms:3},completed:true,claimed:false,reward:{xp:180,wood:5,stone:5,essence:5,keepsake:{id:'weekly-concordance-medallion',name:'Concordance Campaign Medallion'}}}
  };
  let seasonShopItems = [
    {id:'winter-froststar-banner',name:'Froststar Banner',kind:'banner',description:'A pale standard edged with crystalline frost.',wood:3,stone:4,essence:4,purchased:false},
    {id:'winter-snowveil-aura',name:'Snowveil Aura',kind:'aura',description:'A quiet halo of falling winter light.',wood:2,stone:5,essence:4,purchased:false},
    {id:'winter-everfrost-sigil',name:'Everfrost Sigil',kind:'relic',description:'A blue-white keepsake from the frozen marches.',wood:4,stone:3,essence:5,purchased:false}
  ];
  const examProgress = {practiceAttempts:0,practicePassed:false,officialAttempts:0,officialPassed:false,lockedOut:false,academyAttempts:0,academyGraduated:false,commanderApproval:100};
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      'access-control-allow-origin': 'http://127.0.0.1:4173',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers': 'authorization,content-type,x-staff-access-code'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    let body = {};
    try { body = request.postDataJSON() || {}; } catch {}
    let data = { ok: true };
    if (url.pathname === '/api/register' || url.pathname === '/api/login') data = { ok: true, token: 'mock-version2-token', user };
    else if (url.pathname === '/api/me') data = { ok: true, user };
    else if (url.pathname === '/api/v3/onboarding/profile' && request.method()==='GET') data={profile:openingProfile,archetypes:V3_STARTER_ARCHETYPES};
    else if (url.pathname === '/api/v3/onboarding/profile' && request.method()==='POST') {
      const fields={'main-character':['mainCharacter','account-banner'],'account-banner':['accountBanner','starter-companion'],'starter-companion':['starterCompanion','faction-selection']};
      const [field,stage]=fields[body.step]||[];
      openingProfile={...(openingProfile||{}),[field]:body.data,stage,nextStage:stage};data={ok:true,profile:openingProfile};
    }
    else if (url.pathname === '/api/v3/identity') data = {ok:true,identity:v3Identity};
    else if (url.pathname === '/api/v3/identity/selection') {
      if(openingProfile?.mainCharacter&&openingProfile?.starterCompanion){
        const main=openingProfile.mainCharacter;
        openingProfile.coMainCharacter={archetype:'hybrid',archetypeLabel:'Human Hybrid',kind:'Human',lineage:'Human',variant:'Hybrid',role:'Concordant',gender:main.gender==='male'?'female':'male',stars:6,isStorySupport:true,finalBossEligible:false,cooldownHours:24};
        openingProfile.commanderPersonality='supportive';openingProfile.selectedCampaign=body.campaign;openingProfile.stage='branch-selection';
      }
      v3Identity={selected:true,campaign:body.campaign,branch:body.branch,stage:'commander-introduction',selectedAt:Date.now()};
      data={ok:true,identity:v3Identity};
    } else if (url.pathname === '/api/v3/identity/stage') {
      v3Identity={...v3Identity,stage:body.stage};
      data={ok:true,identity:v3Identity};
    } else if (url.pathname === '/api/v3/academy') data = {academy:{
      campaign:'light',branch:'Terrafort Legion',
      curriculum:Array.from({length:10},(_,index)=>({id:index===0?'academy-lore':'academy-lesson-'+index,title:index===0?'The Concordance Chronicle':'Academy lesson '+(index+1),topic:'Command doctrine',brief:'A required field lesson.',steps:2})),
      completedCount:0,totalQuests:10,completed:[],
      activeQuest:{id:'academy-lore',title:'The Concordance Chronicle',topic:'History & lore',brief:'Study the founding pact.',step:0,totalSteps:2,question:{prompt:'What is the Concordance?',options:['A pact between realms','A single ruler','A sealed road']}},
      exam:{unlocked:false,step:0,total:5,correct:0,attempts:0,passed:false,passMark:4,question:null},complete:false
    }};
    else if (url.pathname === '/api/v3/progression') data = {progression:{campaign:'light',selectedBranch:'Terrafort Legion',world:{rank:47,xp:12000,tier:'Hard',xpToNextRank:300,progressPercent:0},branchProgress:{rank:1,xp:1000},branchExam:{available:true,eligible:true,currentRank:1,nextRank:2,branchXp:1000,requiredXp:1000,questions:Array.from({length:5},(_,index)=>({id:'tf-'+index,prompt:'Branch question '+(index+1),options:['Answer A','Answer B','Answer C']}))},rankRewards:[],specialist:{status:'offered',eligible:true,branch:'Concordant Vanguard Corps',questions:Array.from({length:5},(_,index)=>({id:'vanguard-'+index,prompt:'Specialist question '+(index+1),options:['Answer A','Answer B','Answer C']}))}}};
    else if (url.pathname === '/api/v3/progression/branch-exam') data = {ok:true,passed:true,score:5,total:5,branchRank:2};
    else if (url.pathname === '/api/v3/progression/specialist/accept') data = {ok:true,passed:true,status:'accepted',branch:'Concordant Vanguard Corps'};
    else if (url.pathname === '/api/v3/campaigns') data = {campaign:{
      campaign:'light',branch:'Terrafort Legion',worldRank:21,worldXp:3900,rankTier:'Medium',branchProgress:{xp:900,rank:2},
      completedChapters:0,totalChapters:7,
      chapters:Array.from({length:7},(_,index)=>({realm:['aether','verdant','pyra','tide','sky','umbra','frost'][index],realmName:['Aetherion Crown','Verdant Reach','Pyraxis Dominion','Tidemarch Expanse','Skyrend Heights','Umbral Veil','Frostbound Marches'][index],minRank:1,title:index===0?'The Fractured Accord':'Realm chapter '+(index+1),brief:'Protect the realm and uncover the campaign mystery.',unlocked:true,completed:false,completedMissions:0,totalMissions:20,branch:'Terrafort Legion',branchRole:'Ground command',branchOperation:'Hold defensive lines and protect civilian corridors.',objectives:['Secure the archive','Protect the witnesses','Restore the realm seal'],difficulty:'Medium',difficultyBriefing:'Enemy squads coordinate role-based attacks. Reconnaissance and target priority matter.'}))
    }};
    else if (url.pathname === '/api/save') {
      if (request.method() === 'GET') data = { ok: true, save: cloudSave };
      else { cloudSave = body.save || null; data = { ok: true }; }
    } else if (url.pathname === '/api/v2/exam/status') data = { ok: true, progress: examProgress };
    else if (url.pathname === '/api/v2/exam/start') {
      activeExamType = body.type;
      const count = body.type === 'official' ? 20 : 10;
      data = { ok: true, attemptId: 'mock-v2-exam-attempt-000000000000000000000000000000000000', questions: Array.from({length:count},(_,i)=>({id:'mock-q'+i,q:'Test question '+(i+1),a:['Correct answer','Incorrect answer A','Incorrect answer B']})), testAnswers: Array(count).fill(0), progress: examProgress };
    }
    else if (url.pathname === '/api/v2/exam/submit') {
      const count = Object.keys(body.answers || {}).length;
      if (activeExamType === 'practice') { examProgress.practiceAttempts++; examProgress.practicePassed = true; }
      if (activeExamType === 'official') { examProgress.officialAttempts++; examProgress.officialPassed = true; }
      if (activeExamType === 'academy') { examProgress.academyAttempts++; examProgress.academyGraduated = true; examProgress.commanderApproval = 100; }
      data = { ok: true, score: 100, correct: count, total: count, passed: true, review: [], progress: examProgress };
      activeExamType = null;
    }
    else if (url.pathname === '/api/v2/world/room/ticket') data = {ok:true,ticket:'mock-room-ticket-00000000000000000000000000000000'};
    else if (url.pathname === '/api/v2/world/mission/start') data = {ok:true,attempt:{id:'mock-authored-attempt-000000000000000000000000000000000000',stage:0,collect_count:0}};
    else if (url.pathname === '/api/v2/world/mission/objective') data = {ok:true,attempt:{id:body.attemptId,stage:1,collect_count:1}};
    else if (url.pathname === '/api/v2/world/mission/complete') data = {ok:true,missionId:body.missionId,reward:{xp:100,wood:2,stone:1,essence:1}};
    else if(url.pathname==='/api/v2/characters'&&request.method()==='GET')data={ok:true,roster:characterRoster,activeSlot:activeCharacterSlot,unlocks:rosterUnlocks};
    else if(url.pathname==='/api/v2/characters/unlock'&&request.method()==='POST')return route.fulfill({status:403,contentType:'application/json',headers,body:JSON.stringify({error:'Complete all 20 missions in each of the seven realms before unlocking your second character.'})});
    else if(url.pathname==='/api/v2/characters/active'&&request.method()==='PUT'){
      const current=characterRoster.find(item=>item.slot===activeCharacterSlot);
      if(current&&body.currentSnapshot){current.equipment=body.currentSnapshot.equipment||current.equipment;current.loadouts=body.currentSnapshot.loadouts||current.loadouts;}
      if(!characterRoster.some(item=>item.slot===Number(body.slot)))return route.fulfill({status:403,contentType:'application/json',headers,body:JSON.stringify({error:'That character has not been unlocked on this account.'})});
      activeCharacterSlot=Number(body.slot);data={ok:true,roster:characterRoster,activeSlot:activeCharacterSlot,unlocks:rosterUnlocks};
    }
    else if(url.pathname==='/api/v2/characters/save'&&request.method()==='PUT'){
      const primary=characterRoster.find(item=>item.slot===1);Object.assign(primary,body.identity||{});data={ok:true,roster:characterRoster,activeSlot:activeCharacterSlot,unlocks:rosterUnlocks};
    }
    else if (url.pathname === '/api/v2/world/state') data = {ok:true,progress:{xp:3900,worldRank:21,rank:21,tier:'Medium',xpToNextRank:300,progressPercent:0,completed_count:0},realmProgression:[{id:'aether',name:'Aetherion Crown',minRank:1,tier:'Easy',unlocked:true,remainingRanks:0},{id:'verdant',name:'Verdant Reach',minRank:6,tier:'Easy',unlocked:true,remainingRanks:0},{id:'pyra',name:'Pyraxis Dominion',minRank:21,tier:'Medium',unlocked:true,remainingRanks:0},{id:'tide',name:'Tidemarch Expanse',minRank:26,tier:'Medium',unlocked:false,remainingRanks:5}],map:{currentRealm:currentRealmId,rank:21,discoveredCount:exploredRealmIds.length,unlockedCount:3,routes:[['aether','verdant'],['aether','sky'],['aether','tide'],['aether','pyra'],['aether','umbra'],['aether','frost'],['verdant','pyra'],['pyra','tide'],['tide','sky'],['sky','umbra'],['umbra','frost'],['frost','verdant']],realms:[{id:'aether',name:'Aetherion Crown',minRank:1,x:50,y:16,icon:'✧',landmark:'Solspire',unlocked:true,discovered:exploredRealmIds.includes('aether'),current:currentRealmId==='aether',travelAvailable:currentRealmId!=='aether'},{id:'verdant',name:'Verdant Reach',minRank:6,x:50,y:43,icon:'❧',landmark:'Sylvaris',unlocked:true,discovered:exploredRealmIds.includes('verdant'),current:currentRealmId==='verdant',travelAvailable:currentRealmId!=='verdant'},{id:'pyra',name:'Pyraxis Dominion',minRank:21,x:76,y:58,icon:'♨',landmark:'Cindervault',unlocked:true,discovered:exploredRealmIds.includes('pyra'),current:currentRealmId==='pyra',travelAvailable:currentRealmId!=='pyra'},{id:'tide',name:'Tidemarch Expanse',minRank:26,x:76,y:29,icon:'≈',landmark:'Nerathis',unlocked:false,discovered:false,current:false,travelAvailable:false},{id:'sky',name:'Skyrend Heights',minRank:31,x:25,y:28,icon:'⚡',landmark:'Aurelion',unlocked:false,discovered:false,current:false,travelAvailable:false},{id:'umbra',name:'Umbral Veil',minRank:36,x:20,y:61,icon:'☾',landmark:'Noctharrow',unlocked:false,discovered:false,current:false,travelAvailable:false},{id:'frost',name:'Frostbound Marches',minRank:41,x:50,y:82,icon:'❄',landmark:'Glaciera',unlocked:false,discovered:false,current:false,travelAvailable:false}]},promotionRewards:[{id:'promotion-r20',rank:20,name:'Easy Tier Laurels',title:'Laurel of the First Watch',cosmetic:'easy-laurel-aura',claimed:true}],achievementSummary:{total:13,earned:2,points:20,prestige:'Initiate',nextPrestige:30,achievements:[{id:'first-expedition',title:'First Expedition',description:'Claim your first completed mission.',earned:true,progress:1,target:1,points:10},{id:'seasoned-commander',title:'Seasoned Commander',description:'Reach world rank 20.',earned:true,progress:20,target:20,points:10},{id:'master-of-the-realms',title:'Master of the Realms',description:'Complete all 140 campaign missions.',earned:false,progress:0,target:140,points:0}]},resources:baseResources,claims:[],equipment:ownedEquipment,bases:baseOutposts,decorations:baseDecorations};
    else if (url.pathname === '/api/v2/world/map/travel') { const gates={aether:1,verdant:6,pyra:21,tide:26,sky:31,umbra:36,frost:41};if((gates[body.realmId]||99)>21)return route.fulfill({status:403,contentType:'application/json',headers,body:JSON.stringify({error:'Rank restricted.'})});currentRealmId=body.realmId;if(!exploredRealmIds.includes(currentRealmId))exploredRealmIds.push(currentRealmId);data={ok:true}; }
    else if (url.pathname === '/api/v2/world/base/claim') {
      const base={tier:body.tier,realm_id:body.realmId,level:1,created_at:Date.now(),updated_at:Date.now()};
      baseOutposts.push(base);data={ok:true,base};
    }
    else if (url.pathname === '/api/v2/world/base/decorate') {
      const catalogue={
        'concordance-standard':{level:2,wood:4,stone:3,essence:1},
        'training-dummies':{level:2,wood:5,stone:3,essence:0},
        'signal-brazier':{level:2,wood:2,stone:3,essence:2},
        'herb-garden':{level:2,wood:6,stone:1,essence:1}
      };
      const item=catalogue[body.decorationId],base=baseOutposts.find(entry=>entry.tier===body.tier);
      if(!item||!base||base.level<item.level||baseDecorations.some(entry=>entry.tier===body.tier&&entry.decoration_id===body.decorationId)||Object.entries(item).some(([key,value])=>key!=='level'&&baseResources[key]<value))data={ok:false,error:'Decoration unavailable.'};
      else{
        baseResources.wood-=item.wood;baseResources.stone-=item.stone;baseResources.essence-=item.essence;
        baseDecorations.push({tier:body.tier,decoration_id:body.decorationId,placed_at:Date.now()});
        data={ok:true,decoration:baseDecorations[baseDecorations.length-1],resources:baseResources};
      }
    }
    else if (url.pathname === '/api/v2/world/base/upgrade') {
      const base=baseOutposts.find(x=>x.tier===body.tier);
      if(base&&baseResources.wood>=3&&baseResources.stone>=2){base.level++;baseResources.wood-=3;baseResources.stone-=2;data={ok:true,base,resources:baseResources};}
      else data={ok:false,error:'Not enough server materials.'};
    }
    else if (url.pathname === '/api/v2/world/season') {
      if(request.method()==='POST'){monthlyEventClaimCount++;monthlyEventClaimed=true;}
      const event={id:'starlit-concordance',missionId:'aether-02',label:'The Starlit Concordance',realm:'aether',story:'Envoys from all seven realms are gathering in Solspire. Defend the Starlit Concordance and keep the annual accord intact.',objective:'Defend Solspire during the annual gathering of the realms.',requiredRank:1,reward:{id:'starlit-concordance-banner',name:'Starlit Concordance Banner',xp:60,wood:2,stone:1,essence:2}};
      if(request.method()==='POST')festivalClaimed=true;
      data={ok:true,seasonKey:'2026-winter',seasonLabel:'Everfrost',eventKey:'2026-12',event,monthlyEventReward:{...event.reward,completed:true,claimed:monthlyEventClaimed,claimedAt:monthlyEventClaimed?Date.now():null},festival:{id:'long-night-lanterns',title:'Festival of the Long Night Lanterns',story:'Relight the ancient beacon chain.',objective:'Complete three different field missions across at least two realms.',active:false,season:'winter',progress:{missions:3,realms:2},completed:true,claimed:festivalClaimed,claimedAt:festivalClaimed?Date.now():null,reward:{id:'long-night-lantern',name:'Long Night Lantern',xp:160,wood:3,stone:4,essence:5}},missionIds:['aether-01','verdant-01','frost-01'],rewards:[]};
    }
    else if (url.pathname === '/api/v2/world/operations') {
      if(request.method()==='POST'){
        const type=body.operation;
        if(type==='daily'){dailyOperationClaimCount++;operationState.daily.claimed=true;operationState.daily.claimedAt=Date.now();}
        if(type==='weekly'){weeklyOperationClaimCount++;operationState.weekly.claimed=true;operationState.weekly.claimedAt=Date.now();operationState.weekly.claimedReward=operationState.weekly.reward;}
        data={ok:true,operation:type,claimedAt:operationState[type]?.claimedAt,reward:operationState[type]?.reward,operations:operationState};
      }else data={ok:true,operations:operationState};
    }
    else if (url.pathname === '/api/v2/world/holidays') {
      if(request.method()==='POST'){holidayClaimCount++;holidayClaimed=true;}
      const event={id:'first-watch-remembrance',title:'Remembrance of the First Watch',year:2026,key:'2026-first-watch-remembrance',month:10,day:11,days:3,startAt:Date.parse('2026-11-11T00:00:00.000Z'),endAt:Date.parse('2026-11-14T00:00:00.000Z'),active:false,story:'Restore the first wardens’ memorial watchfires.',objective:'Complete three different field missions across at least three realms during the holiday.',requirements:{missions:3,realms:3},progress:{missions:3,realms:3},completed:true,claimed:holidayClaimed,claimedAt:holidayClaimed?Date.now():null,reward:{id:'first-watch-remembrance-medal',name:'First Watch Remembrance Medal',xp:180,wood:4,stone:4,essence:4}};
      data={ok:true,holidays:[event]};
    }
    else if (url.pathname === '/api/v2/world/season/shop') {
      if(request.method()==='POST'){
        const item=seasonShopItems.find(entry=>entry.id===body.itemId);
        if(!item||item.purchased||baseResources.wood<item.wood||baseResources.stone<item.stone||baseResources.essence<item.essence)data={ok:false,error:'Seasonal purchase unavailable.'};
        else{
          baseResources.wood-=item.wood;baseResources.stone-=item.stone;baseResources.essence-=item.essence;item.purchased=true;item.purchasedAt=Date.now();
          data={ok:true,seasonKey:'2026-winter',season:'winter',item,resources:baseResources};
        }
      }else data={ok:true,seasonKey:'2026-winter',season:'winter',items:seasonShopItems};
    }
    else if (url.pathname === '/api/v2/world/craft') {
      const costs={'fieldblade-ii':{wood:2,stone:2,essence:1},'warden-mantle':{wood:3,stone:1,essence:2},'arcane-focus':{wood:1,stone:2,essence:3}};
      const cost=costs[body.recipeId];
      if(cost&&Object.entries(cost).every(([key,value])=>baseResources[key]>=value)){
        Object.entries(cost).forEach(([key,value])=>baseResources[key]-=value);
        ownedEquipment.push({id:'mock-owned-'+body.recipeId,recipe_id:body.recipeId,created_at:Date.now()});
        data={ok:true,item:{recipeId:body.recipeId}};
      }else data={ok:false,error:'Not enough server materials.'};
    }
    else if (url.pathname === '/api/leaderboards') data = { ok: true, totalPlayers: 1, players: [], worldLeaders: [], branchLeaders: [] };
    else if (url.pathname === '/api/world-events') data = { ok: true, rooms: [] };
    else if (url.pathname === '/api/profile') data = { ok: true, user, save: { exists: !!cloudSave, updatedAt: null } };
    else if (url.pathname === '/api/report') data = {ok:true,reportId:'mock-player-report-1'};
    return route.fulfill({ status: 200, contentType: 'application/json', headers, body: JSON.stringify(data) });
  });

  page.on('pageerror', error => console.log('BROWSER PAGE ERROR:', JSON.stringify({ name: error.name, message: error.message, stack: error.stack, own: Object.getOwnPropertyNames(error) })));
  page.on('console', message => { if (message.type() === 'error') console.log('BROWSER CONSOLE ERROR:', message.text(), JSON.stringify(message.location())); });
  await page.addInitScript(() => {

    window.__GC_V2_TEST_MODE__ = true;
    class MockWebSocket extends EventTarget {
      constructor(url){super();this.url=url;this.readyState=0;this.sent=[];queueMicrotask(()=>{const field=window.gcV2Get2DFieldStatus?.(),x=field?.worldSize?.width?field.player.x/field.worldSize.width:.25,y=field?.worldSize?.height?field.player.y/field.worldSize.height:.35;this.readyState=1;this.dispatchEvent(new Event('open'));this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'welcome',players:[{playerId:'ally-1',username:'Allied Commander',x,y,branch:'aerial',downed:true,hp:0,maxHp:100}]})}));});}
      send(data){this.sent.push(data)}
      close(){this.readyState=3;this.dispatchEvent(new Event('close'))}
    }
    window.WebSocket=MockWebSocket;
    window.addEventListener('error', e => console.log('WINDOW ERROR:', e.message, e.filename, e.lineno, e.colno, e.error?.stack));
  });
  await page.goto('/');
  const jobAtlasResponse=await page.request.get('/assets/sprites/job-combat-atlas.svg');
  expect(jobAtlasResponse.status()).toBe(200);
  const jobAtlasText=await jobAtlasResponse.text();
  expect(jobAtlasText).toContain('id="commander"');
  expect(jobAtlasText).toContain('id="vanguard"');
  expect(jobAtlasText).toContain('id="pathfinder"');
  expect(jobAtlasText).toContain('id="spellkeeper"');
  await expect(page.locator('#gc-auth')).toBeVisible();
  await page.locator('#gc-username').fill(username);
  await page.locator('#gc-email').fill(username + '@example.test');
  await page.locator('#gc-password').fill('TestPassword123!');
  await page.locator('#gc-submit').click();
  await expect(page.locator('#gc-opening-step-form')).toBeVisible();
  await expect(page.locator('select[name="archetype"] option')).toHaveCount(38);
  await page.locator('#gc-opening-step-form input[name="name"]').fill('Aster');
  await page.locator('select[name="archetype"]').selectOption('mage');
  await page.locator('select[name="gender"]').selectOption('male');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Design Your Banner'})).toBeVisible();
  await page.locator('select[name="shape"]').selectOption('shield');
  await page.locator('select[name="color"]').selectOption('#3475bd');
  await page.locator('select[name="trimColor"]').selectOption('#e6dfc9');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Choose Your Companion'})).toBeVisible();
  await page.locator('select[name="type"]').selectOption('dog');
  await page.locator('input[name="name"]').fill('AsterCompanion');
  await page.locator('select[name="specialty"]').selectOption('Power');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.locator('#gc-branch-choice')).toBeVisible();
  await page.locator('[data-campaign="light"]').click();
  await page.locator('[data-selected-branch="terrafort"]').click();
  await expect(page.locator('#gc-comain-introduction')).toBeVisible();
  await page.locator('#gc-comain-continue').click();
  await expect(page.locator('#gc-commander-welcome')).toBeVisible();
  await page.locator('#gc-commander-continue').click();
  await expect(page.locator('#gc-tutorial-choice')).toBeVisible();
  await page.locator('#gc-tutorial-no').click();
  await expect(page.locator('#gc-tutorial-choice')).toHaveCount(0);
  await expect(page.locator('#view-v2systems')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'Terrafort War College' })).toBeVisible();
  await expect(page.locator('.gc-v2-lesson').first()).toContainText('Shieldwall and formation');
  await expect(page.locator('.gc-v2-note').filter({hasText:'Teaching style:'})).toContainText('Field drills');
  await expect(page.locator('#v2-academy-exam')).toBeDisabled();
  for (let i = 0; i < 10; i++) await page.locator('[data-lesson="' + i + '"]').check();
  await expect(page.locator('#v2-academy-exam')).toBeEnabled();
  await page.locator('#v2-academy-exam').click();
  await expect(page.locator('#v2-academy-exam-area form')).toBeVisible();
  const academyAnswers = await page.evaluate(() => window.gcV2TestAnswers());
  for (let i = 0; i < academyAnswers.length; i++) await page.locator('input[name="q' + i + '"][value="' + academyAnswers[i] + '"]').check();
  await page.locator('#v2-academy-exam-area button[type="submit"]').click();
  await expect(page.locator('#v2-starter-equipment')).toBeVisible();
  await expect(page.locator('#playerBannerChip')).toBeVisible();
  await page.locator('#v2-starter-equipment').click();
  await expect(page.locator('[data-gear="Armor"]')).toBeVisible();
  await page.locator('[data-v2-tab="missions"]').click();
  await expect(page.getByRole('heading',{name:'Mission board'})).toBeVisible();
  await expect(page.locator('#view-v2systems')).toContainText('Pyraxis Dominion');
  await expect(page.locator('#view-v2systems')).toContainText('Tidemarch Expanse');
  await expect(page.locator('#view-v2systems')).toContainText('Rank 20: Easy Tier Laurels');

  const entry = page.locator('#mainNav [data-view="field2d"]');
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(page.locator('#view-field2d')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'The Seven Realms: Frontier Expedition' })).toBeVisible();
  await expect(page.locator('#gc2d-canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus?.().playerAppearance?.atlasLoaded)).toBe(true);
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some(entry=>entry.name.includes('character-roster.svg')))).toBe(true);
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some(entry=>entry.name.includes('guardian-verdant.svg')))).toBe(true);
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some(entry=>entry.name.includes('creature-verdant.svg')))).toBe(true);
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some(entry=>entry.name.includes('environment-verdant.svg')))).toBe(true);
  await expect(page.locator('#gc2d-objective')).toBeVisible();
  await expect(page.locator('#gc2d-mission-select option')).toHaveCount(20);
  await expect(page.locator('#gc2d-mission-journal')).toContainText('Whispers Beneath the Boughs');
  const authoredNames = new Set(), guardianNames = new Set(), guardianMoveSets = new Set();
  for (const realm of ['aether','verdant','pyra','tide','sky','umbra','frost']) {
    await page.locator('#gc2d-realm-select').selectOption(realm);
    const missionIds = await page.locator('#gc2d-mission-select option').evaluateAll(options => options.map(option => option.value));
    for (const missionId of missionIds) {
      await page.locator('#gc2d-mission-select').selectOption(missionId);
      const status = await page.evaluate(() => window.gcV2Get2DFieldStatus());
      const authored = status.missionScript;
      expect(status.trial.nodeCount).toBeGreaterThan(0);
      expect(authored.name).toBeTruthy();
      authoredNames.add(authored.name);
      expect(status.bossActive).toBe(true);
      expect(authored.boss).toBeTruthy();
      expect(authored.moves).toHaveLength(3);
      guardianNames.add(authored.boss);
      guardianMoveSets.add(authored.moves.join('|'));
    }
  }
  expect(authoredNames.size).toBe(140);
  expect(guardianNames.size).toBe(140);
  expect(guardianMoveSets.size).toBe(140);
  await page.locator('#gc2d-realm-select').selectOption('verdant');
  await expect(page.locator('#gc2d-server-sync')).toBeVisible();
  await page.locator('#gc2d-realm-select').selectOption('pyra');
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus?.().missionId)).toBe('pyra-01');
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus?.().hazards.includes('lava'))).toBe(true);
  await page.locator('#gc2d-mission-select').selectOption('pyra-03');
  await expect(page.locator('#gc2d-mission-journal')).toContainText('A Covenant in Living Fire');
  await page.locator('#gc2d-realm-select').selectOption('verdant');
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus?.().missionId)).toBe('verdant-01');
  await expect(page.locator('.gc2d-controls')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus?.().realm)).toBe('verdant');
  const initialField = await page.evaluate(() => window.gcV2Get2DFieldStatus());
  expect(initialField.worldSize.width).toBeGreaterThan(initialField.viewport.width);
  await page.keyboard.down('w');
  await page.waitForTimeout(250);
  await page.keyboard.up('w');
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus().player.y)).toBeLessThan(initialField.player.y);
  await expect(page.locator('#mainNav [data-view="v2systems"]')).toBeVisible();
  await page.locator('#mainNav [data-view="v2systems"]').click();
  await expect(page.locator('#view-v2systems')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'The Concordance Expansion' })).toBeVisible();
  await page.locator('[data-v2-tab="character"]').click();
  await page.locator('#v2-name').fill('Aster Vale');
  await page.locator('#v2-banner-color').selectOption('Green');
  await page.locator('#v2-banner-insignia').selectOption('Phoenix');
  await page.locator('#v2-save-character').click();
  const savedV2 = await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).version2);
  expect(savedV2.character.name).toBe('Aster Vale');
  expect(savedV2.character.banner.color).toBe('Green');
  await expect(page.locator('#playerBannerChip')).toContainText('Green');
  expect(savedV2.character.banner.insignia).toBe('Phoenix');
  expect(await page.evaluate(() => window.gcV2GetActiveCharacter().name)).toBe('Aster Vale');
  const specialtyEffects = await page.evaluate(() => window.gcV2GetSpecialtyEffects());
  expect(specialtyEffects.abilityDamage).toBeCloseTo(0.12);

  await page.evaluate(() => {
    const inventory=[{name:'Terrafort Fieldblade',type:'Weapon',rarity:'Uncommon',icon:'⚔',desc:'A standard-issue Legion blade.'},{name:"Warden's Travel Mantle",type:'Armor',rarity:'Uncommon',icon:'◈',desc:'A weather-resistant mantle.'},{name:'Minor Mana Tonic',type:'Consumable',rarity:'Common',icon:'⚗',desc:'Restores mana after a difficult encounter.'}];
    const saved=JSON.parse(localStorage.getItem('grandConcordanceSave')||'{}');
    saved.inventory=inventory;
    state.inventory=inventory;
    localStorage.setItem('grandConcordanceSave',JSON.stringify(saved));
  });
  await page.locator('[data-v2-tab="equipment"]').click();
  await expect(page.locator('.gc-v2-gear-icon').first()).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).inventory.map(item => item.name))).toContain('Terrafort Fieldblade');
  await expect(page.locator('[data-gear="Weapon"] option').filter({hasText:'Terrafort Fieldblade'})).toHaveCount(1);
  await expect(page.locator('.gc-v2-legacy-inventory')).toContainText('Minor Mana Tonic');
  await expect(page.locator('[data-legacy-use]')).toContainText('Use supply');
  await page.locator('[data-legacy-use]').click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).inventory.map(item=>item.name))).not.toContain('Minor Mana Tonic');
  await expect(page.locator('.gc-v2-gear-detail h3').first()).not.toContainText('human-');
  await page.locator('[data-v2-tab="corps"]').click();
  await expect(page.getByRole('heading', { name: 'Qualification pathway' })).toBeVisible();
  await expect(page.locator('#v2-official')).toBeDisabled();
  await page.locator('[data-v2-tab="world"]').click();
  await expect(page.locator('.gc-v2-map-shell')).toBeVisible();
  await expect(page.locator('.gc-v2-map-node')).toHaveCount(7);
  await expect(page.locator('[data-map-travel="verdant"]')).toBeEnabled();
  await page.locator('[data-map-travel="verdant"]').click();
  await expect(page.locator('.gc-v2-map-node.current')).toContainText('Verdant Reach');
  await expect(page.locator('[data-map-travel="verdant"]')).toBeDisabled();
  await expect(page.locator('.gc-v2-map-shell + .gc-v2-note')).toContainText('2/7 realms discovered');
  await expect(page.locator('.gc-v2-base-card')).toHaveCount(3);
  await expect.poll(() => page.evaluate(() => window.gcV2GetServerBaseState()?.bases?.length)).toBe(0);
  await page.locator('[data-base="Easy"]').selectOption('0');
  await expect.poll(() => page.evaluate(() => window.gcV2GetServerBaseState()?.bases?.length)).toBe(1);
  await expect(page.locator('.gc-v2-base-card').first()).toContainText('Command Hall');
  expect(await page.evaluate(() => window.gcV2GetBaseBonuses().facilityLevels)).toBe(1);
  await page.locator('[data-base-upgrade="Easy"]').click();
  await expect.poll(() => page.evaluate(() => window.gcV2GetServerBaseState()?.bases?.[0]?.level)).toBe(2);
  await expect(page.locator('.gc-v2-base-card').first()).toContainText('Quartermaster Stores');
  expect(await page.evaluate(() => window.gcV2GetBaseBonuses().facilityLevels)).toBe(2);
  await expect(page.locator('[data-base-decorate="concordance-standard"]')).toBeEnabled();
  await page.locator('[data-base-decorate="concordance-standard"]').click();
  await expect.poll(() => page.evaluate(() => window.gcV2GetServerWorldState().then(s=>s.decorations.length))).toBe(1);
  await expect(page.locator('.gc-v2-base-card').first()).toContainText('Concordance Standard');
  await expect(page.locator('[data-base-decorate="concordance-standard"]')).toBeDisabled();
  await page.locator('[data-v2-tab="equipment"]').click();
  await expect(page.locator('.gc-v2-server-crafting')).toBeVisible();
  await page.locator('[data-server-craft="fieldblade-ii"]').click();
  await expect.poll(() => page.evaluate(() => window.gcV2GetServerWorldState().then(s=>s.equipment.length))).toBe(1);
  await expect(page.locator('.gc-v2-server-crafting')).toContainText('Concordant Fieldblade II');
  await page.locator('[data-v2-tab="events"]').click();
  await expect(page.locator('.gc-v2-event').filter({hasText:'Festival Shop'})).toContainText('Festival Shop');
  await expect(page.locator('.gc-v2-event').filter({hasText:'Festival of the Long Night Lanterns'})).toContainText('3 / 3');
  await expect.poll(()=>festivalClaimed).toBe(true);
  await expect.poll(async()=>await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.collection.some(item=>item.key==='2026-winter-long-night-lanterns'))).toBe(true);
  await expect(page.locator('.gc-v2-event').filter({hasText:'Recurring Field Operations'})).toContainText('Frontier Dispatch');
  await expect(page.locator('[data-operation-claim="daily"]')).toBeEnabled();
  await page.locator('[data-operation-claim="daily"]').click();
  await expect(page.locator('[data-operation-claim="daily"]')).toBeDisabled();
  await expect.poll(()=>dailyOperationClaimCount).toBe(1);
  await expect(page.locator('[data-operation-claim="weekly"]')).toBeEnabled();
  await page.locator('[data-operation-claim="weekly"]').click();
  await expect(page.locator('[data-operation-claim="weekly"]')).toBeDisabled();
  await expect.poll(()=>weeklyOperationClaimCount).toBe(1);
  await expect.poll(async()=>await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.collection.some(item=>item.key==='operation-weekly-2026-W50'))).toBe(true);
  await expect.poll(()=>monthlyEventClaimCount).toBe(1);
  await expect(page.locator('.gc-v2-event').filter({hasText:'ANNUAL STORY HOLIDAYS'})).toContainText('Remembrance of the First Watch');
  await expect(page.locator('[data-holiday-claim="first-watch-remembrance"]')).toBeEnabled();
  await page.locator('[data-holiday-claim="first-watch-remembrance"]').click();
  await expect.poll(()=>holidayClaimCount).toBe(1);
  await expect(page.locator('[data-holiday-claim="first-watch-remembrance"]')).toBeDisabled();
  await expect.poll(async()=>await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.collection.some(item=>item.key==='holiday-2026-first-watch-remembrance-first-watch-remembrance'))).toBe(true);
  await expect.poll(async()=>await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.collection.some(item=>item.key==='2026-12-starlit-concordance-banner'))).toBe(true);
  const monthlyKeepsake=await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.collection.find(item=>item.key==='2026-12-starlit-concordance-banner'));
  expect(monthlyKeepsake.name).toBe('Starlit Concordance Banner');
  await expect(page.locator('[data-season-buy="winter-froststar-banner"]')).toBeEnabled();
  await page.locator('[data-season-buy="winter-froststar-banner"]').click();
  await expect(page.locator('[data-season-buy="winter-froststar-banner"]')).toBeDisabled();
  await page.locator('#mainNav [data-view="field2d"]').click();
  await expect(page.locator('#view-field2d')).toHaveClass(/active/);
  await expect.poll(()=>page.evaluate(()=>window.gcV2Get2DFieldStatus?.().playerAppearance?.jobAtlasLoaded)).toBe(true);
  await page.locator('#gc2d-realm-select').selectOption('pyra');
  await expect.poll(() => page.evaluate(() => window.gcV2Get2DFieldStatus?.().realm)).toBe('pyra');
  await page.locator('#gc2d-realm-select').selectOption('verdant');
  const coop = await page.evaluate(async () => await window.gcV2JoinWorldRoom('mock-room-00000000-0000-0000-0000-000000000000'));
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{message:{type:'shared_world_event_state',event:{missionId:'verdant-01',label:'Whisperbloom Awakening',phase:'encounter',progress:2,participants:['one','two']}}}})));
  await expect(page.locator('#gc2d-status')).toContainText('Whisperbloom Awakening');
  await expect(page.locator('#gc2d-status')).toContainText('2/5');
  await page.evaluate(()=>{
    const battle={version:1,missionId:'verdant-01',difficulty:'medium',round:1,turnIndex:0,turnOrder:['one','enemy-1'],activeActorId:'one',outcome:null,events:[],actors:[
      {id:'one',playerId:'one',name:'Aster',team:'party',hp:100,maxHp:100,cooldowns:{},statusEffects:[]},
      {id:'enemy-1',name:'Rootbound Sentinel',team:'enemy',hp:40,maxHp:40,role:'striker',cooldowns:{},statusEffects:[]}
    ]};
    const world={mission:{id:'verdant-01',stage:2,collectCount:3,completed:false,failed:false,tacticalMode:false,participants:['one'],participantCharacters:[],targets:{scout:[.5,.5]},relays:[false,false]},turnBattle:battle,enemies:[],boss:{id:'guardian',missionId:'verdant-01',hp:100,maxHp:100,defeated:false},worldEvent:null};
    window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{message:{type:'welcome',player:{playerId:'one'},world}}}));
    window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{message:{type:'shared_world_state',world}}}));
  });
  await expect(page.locator('#gc2d-tactical-enter')).toBeVisible();
  await page.locator('#gc2d-tactical-enter').click();
  await expect.poll(()=>page.evaluate(()=>window.gcV2GetWorldRoomSocket().sent.some(raw=>{try{return JSON.parse(raw).type==='tactical_mode'}catch{return false}}))).toBe(true);
  await page.evaluate(()=>{
    const battle={version:1,missionId:'verdant-01',difficulty:'medium',round:1,turnIndex:0,turnOrder:['one','enemy-1'],activeActorId:'one',outcome:null,events:[],actors:[
      {id:'one',playerId:'one',name:'Aster',team:'party',hp:100,maxHp:100,cooldowns:{},statusEffects:[]},
      {id:'enemy-1',name:'Rootbound Sentinel',team:'enemy',hp:40,maxHp:40,role:'striker',cooldowns:{},statusEffects:[]}
    ]};
    window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{message:{type:'tactical_battle_state',enabled:true,playerId:'one',battle}}}));
  });
  await expect(page.locator('#gc2d-tactical-panel')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.gcV2Get2DFieldStatus().playerId)).toBe('one');
  await page.locator('#gc2d-tactical-target').selectOption('enemy-1');
  await expect(page.locator('[data-tactical-action="attack"]')).toBeEnabled();
  await page.locator('[data-tactical-action="attack"]').click();
  await expect.poll(()=>page.evaluate(()=>window.gcV2GetWorldRoomSocket().sent.some(raw=>{try{const m=JSON.parse(raw);return m.type==='tactical_action'&&m.action==='attack'&&m.targetId==='enemy-1'}catch{return false}}))).toBe(true);
  expect(coop.playerCount).toBe(2);
  expect(await page.evaluate(() => localStorage.getItem('gcV2LastWorldRoomId'))).toBe('mock-room-00000000-0000-0000-0000-000000000000');
  expect(await page.evaluate(() => window.gcV2GetCoopPlayers()[0].username)).toBe('Allied Commander');
  await page.keyboard.press('q');
  await page.keyboard.press('r');
  await page.keyboard.press('f');
  expect(await page.evaluate(() => window.gcV2GetWorldRoomSocket().sent.map(raw=>{try{return JSON.parse(raw)}catch{return {}}}))).toEqual(expect.arrayContaining([expect.objectContaining({type:'tactical_action',action:'guard'}),expect.objectContaining({type:'tactical_action',action:'evade'})]));
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('.gc2d-mobile-controls')).toBeVisible();
  const touchSize=await page.locator('#gc2d-touch-guard').boundingBox();
  expect(touchSize.width).toBeGreaterThanOrEqual(44);
  expect(touchSize.height).toBeGreaterThanOrEqual(44);
  const fieldBox=await page.locator('#gc2d-canvas').boundingBox();
  expect(fieldBox.width).toBeLessThanOrEqual(390);
  await page.setViewportSize({width:320,height:640});
  const compactTouch=await page.locator('#gc2d-touch-guard').boundingBox();
  expect(compactTouch.width).toBeGreaterThanOrEqual(44);
  expect(compactTouch.height).toBeGreaterThanOrEqual(44);
  const overflowElements=await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}}).filter(el=>el.right>320||el.left<0||el.scrollWidth>el.clientWidth+2).slice(0,20));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),JSON.stringify(overflowElements)).toBeLessThanOrEqual(320);
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await page.locator('body').evaluate(el=>getComputedStyle(el).scrollBehavior)).not.toBe('smooth');
  await page.locator('.gc-skip-link').focus();
  await expect(page.locator('.gc-skip-link')).toBeFocused();
  await page.setViewportSize({width:1280,height:720});
  expect(await page.evaluate(() => window.gcV2GetWorldRoomSocket().sent.some(raw => { try { const m=JSON.parse(raw); return m.type==='mission_start' && m.missionId==='verdant-01'; } catch { return false; } }))).toBe(true);
  await page.keyboard.press('Space');
  await expect(page.locator('#gc2d-canvas')).toBeVisible();
  await page.locator('#mainNav [data-view="v2systems"]').click();
  await page.locator('[data-v2-tab="achievements"]').click();
  await expect(page.locator('.gc-v2-prestige-summary')).toContainText('Initiate Prestige');
  await expect(page.locator('.gc-v2-achievement').filter({hasText:'Seasoned Commander'})).toContainText('Earned');
  await expect(page.locator('.gc-v2-achievement-track[role="progressbar"]').first()).toHaveAttribute('aria-valuenow','1');
  await expect(page.locator('.gc-v2-achievement').filter({hasText:'Master of the Realms'})).toContainText('0/140');
  await page.locator('[data-v2-tab="equipment"]').click();
  await expect(page.locator('.gc-v2-server-crafting')).toBeVisible();
  await expect(page.locator('.gc-v2-upgrade-action button').first()).toBeDisabled();
  await page.locator('#resetButton').click();
  await expect(page.locator('#gc-player-report')).toBeVisible();
  await page.locator('#gc-player-report-target').fill('OtherPlayer');
  await page.locator('#gc-player-report-details').fill('This player repeatedly used abusive language during a public mission.');
  await page.locator('#gc-player-report-submit').click();
  await expect(page.locator('#gc-player-report-status')).toContainText('mock-player-report-1');

  // Section 11 backdrop cadence: branch identity in the first half, season in the second.
  const branchBackdrop=await page.evaluate(()=>gcApplyV2BackdropTheme(new Date(2026,11,15)));
  expect(branchBackdrop.backdrop).toBe('terrafort');
  await expect(page.locator('body')).toHaveClass(/gc-v2-branch-terrafort/);
  const seasonalBackdrop=await page.evaluate(()=>gcApplyV2BackdropTheme(new Date(2026,11,16)));
  expect(seasonalBackdrop.backdrop).toBe('seasonal');
  expect(seasonalBackdrop.season).toBe('winter');
  await expect(page.locator('body')).toHaveClass(/gc-v2-seasonal/);
  await expect(page.locator('body')).toHaveClass(/gc-v2-branch-terrafort/);
  await expect(page.locator('body')).toHaveAttribute('data-gc-backdrop','seasonal');
  await page.evaluate(()=>gcApplyV2BackdropTheme(new Date(2026,11,15)));

  // A second browser context represents a different device with no local save.
  await expect(page.locator('#saveStatus')).toContainText('online');
  expect(await page.evaluate(() => window.gcV2FlushSave())).toBe(true);
  const secondDevice = await browser.newContext();
  await secondDevice.addInitScript(() => {
    localStorage.removeItem('grandConcordanceSave');
    localStorage.setItem('gcSessionToken','mock-token');
  });
  await secondDevice.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const request=route.request(),url=new URL(request.url());
    if(request.method()==='OPTIONS'){
      await route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PUT,OPTIONS'}});
      return;
    }
    if(url.pathname==='/api/me')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,user})});
    if(url.pathname==='/api/save'&&request.method()==='GET')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,save:cloudSave})});
    if(url.pathname==='/api/save'&&request.method()==='PUT'){
      cloudSave=request.postDataJSON().save;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true})});
    }
    return route.fulfill({status:404,contentType:'application/json',body:JSON.stringify({error:'Not found'})});
  });
  const secondPage=await secondDevice.newPage();
  await secondPage.goto('/');
  await expect(secondPage.locator('.app-shell')).toBeVisible();
  await expect(secondPage.locator('#saveStatus')).toContainText('online');
  const recovered=await secondPage.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')));
  expect(recovered.inventory.map(item=>item.name)).toContain('Terrafort Fieldblade');
  await secondDevice.close();
  await page.locator('[data-view="academy"]').click();
  await expect(page.locator('#academyContent')).toContainText('The Concordance Chronicle');
  await expect(page.locator('.academy-option')).toHaveCount(3);
  await page.locator('[data-view="campaigns"]').click();
  await expect(page.locator('#campaignContent')).toContainText('The Fractured Accord');
  await expect(page.locator('.campaign-chapter')).toHaveCount(7);
  await page.locator('[data-view="career"]').click();
  await expect(page.locator('#v3ProgressionPanel')).toContainText('Rank 47 / 100');
  await expect(page.locator('.v3-rank-cell')).toHaveCount(100);
  await expect(page.locator('.v3-branch-exam:not(.v3-specialist-exam) .v3-branch-exam-question')).toHaveCount(5);
  for(const select of await page.locator('[data-branch-exam-answer]').all())await select.selectOption('0');
  await page.locator('[data-v3-branch-exam-submit]').click();
  await expect(page.locator('.v3-specialist-exam')).toHaveCount(1);
  for(const select of await page.locator('[data-specialist-exam-answer]').all())await select.selectOption('0');
  await page.locator('[data-v3-specialist-accept]').click();
});
