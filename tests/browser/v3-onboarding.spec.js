import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { V3_STARTER_ARCHETYPES } from '../../worker/src/v3-onboarding.js';

const world3dSource = readFileSync(new URL('../../world3d.js', import.meta.url), 'utf8');

async function signInWithMockAccount(page, identityState = {selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null}, {bannerResponse=null,openingProfileSeed=null} = {}) {
  const user = {id:'v3-browser-test-user',username:'V3BrowserTest',email:'v3-browser-test@example.test',role:'player',staffRole:'',staffOnLeave:false};
  let identity = {...identityState};
  let openingProfile = openingProfileSeed ? structuredClone(openingProfileSeed) : null;
  const calls = {selection:[],stages:[],openingSteps:[]};
  await page.addInitScript(() => {
    localStorage.setItem('gcSessionToken','mock-v3-session-token');
    localStorage.removeItem('grandConcordanceSave');
  });
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      'access-control-allow-origin':'http://127.0.0.1:4173',
      'access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers':'authorization,content-type,x-staff-access-code'
    };
    if (request.method()==='OPTIONS') return route.fulfill({status:204,headers});
    let body={};try{body=request.postDataJSON()||{}}catch{}
    let data={ok:true};
    if(url.pathname==='/api/me') data={ok:true,user};
    else if(url.pathname==='/api/profile') data={ok:true,user,profile:{},stats:{}};
    else if(url.pathname==='/api/save'&&request.method()==='GET') data={ok:true,save:null};
    else if(url.pathname==='/api/save') data={ok:true};
    else if(url.pathname==='/api/v3/onboarding/profile'&&request.method()==='GET') data={profile:openingProfile,archetypes:V3_STARTER_ARCHETYPES};
    else if(url.pathname==='/api/v3/onboarding/profile'&&request.method()==='POST'){
      calls.openingSteps.push(body.step);
      const fields={'main-character':['mainCharacter','account-banner'],'account-banner':['accountBanner','starter-companion'],'starter-companion':['starterCompanion','faction-selection']};
      const [field,stage]=fields[body.step]||[];
      openingProfile={...(openingProfile||{}),[field]:body.data,stage,nextStage:stage};
      return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,savedStep:body.step,profile:openingProfile})});
    } else if(url.pathname==='/api/v3/identity') data={identity,campaigns:{light:['Terrafort Legion','Naval Defence','Aerial Defence'],dark:['Dreadmarch Covenant','Abyssal Dominion','Ebonwing Host']}};
    else if(url.pathname==='/api/v3/banners'&&bannerResponse) data=bannerResponse;
    else if(url.pathname==='/api/v3/identity/selection'){
      calls.selection.push(body);
      const main=openingProfile?.mainCharacter;
      if(main&&openingProfile?.starterCompanion){
        const eligible=V3_STARTER_ARCHETYPES.filter(item=>item.id!==main.archetype);
        const support=eligible[0];
        openingProfile.coMainCharacter={archetype:support.id,archetypeLabel:support.label,lineage:support.lineage,kind:support.kind,role:support.role,gender:main.gender==='male'?'female':'male',stars:6,isStorySupport:true,finalBossEligible:false,cooldownHours:24};
        openingProfile.commanderPersonality='supportive';
        openingProfile.selectedCampaign=body.campaign;
        openingProfile.stage='branch-selection';
      }
      identity={selected:true,campaign:body.campaign,branch:body.branch,stage:'commander-introduction',selectedAt:Date.now()};
      return route.fulfill({status:201,headers,contentType:'application/json',body:JSON.stringify({ok:true,identity})});
    } else if(url.pathname==='/api/v3/identity/stage'){
      calls.stages.push(body.stage);
      identity={...identity,stage:body.stage};
      return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,identity})});
    }
    return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto('/');
  await expect(page.locator('.app-shell')).toBeVisible();
  if(!identity.selected) await expect(page.locator('#view-character-creation')).toBeVisible();
  return {user,calls,getIdentity:()=>identity,getOpeningProfile:()=>openingProfile};
}

test('new account gate presents the animated blue fantasy preview before sign-in', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#gc-auth')).toBeVisible();
  await expect(page.locator('.app-shell')).toBeHidden();
  for(const layer of ['.gc-auth-dragon','.gc-auth-airship','.gc-auth-warship','.gc-auth-soldiers','.gc-auth-spell']) {
    await expect(page.locator(layer)).toHaveCount(1);
  }
  await expect(page.locator('#gc-username')).toBeVisible();
  await expect(page.locator('#gc-email')).toBeVisible();
});

test('Settings keeps sound off before branch selection and saves reduced-motion preference', async ({page}) => {
  await signInWithMockAccount(page);
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('settings')});
  await expect(page.locator('#view-settings')).toBeVisible();
  await page.locator('#gc-motion-toggle').click();
  await expect(page.locator('body')).toHaveClass(/gc-reduced-motion/);
  await page.locator('#gc-motion-toggle').click();
  await expect(page.locator('body')).not.toHaveClass(/gc-reduced-motion/);
  await page.locator('#gc-audio-toggle').click();
  await expect(page.locator('#gc-audio-toggle')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#gc-settings-audio-note')).toContainText('remain silent until you choose');
  await page.locator('#gc-motion-toggle').click();
  await expect(page.locator('#gc-motion-toggle')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('body')).toHaveClass(/gc-reduced-motion/);
});

test('six-archetype creation, account banner, starter companion and Dark faction reach Academy handoff', async ({page}) => {
  const mock=await signInWithMockAccount(page);
  await expect(page.locator('#view-character-creation')).toBeVisible();
  await expect(page.locator('#gc-onboarding-3d-canvas')).toBeVisible();
  await page.locator('input[name="name"]').fill('Aster V3');
  await page.locator('select[name="archetype"]').selectOption('elven-ranger');
  await page.locator('select[name="gender"]').selectOption('female');
  await page.locator('select[name="primaryColor"]').selectOption('#39865d');
  await page.locator('select[name="pattern"]').selectOption('leaf');
  await expect(page.locator('#gc-starter-stats')).toContainText('Vitality');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Design Your Banner'})).toBeVisible();
  await page.locator('select[name="shape"]').selectOption('cut');
  await page.locator('select[name="color"]').selectOption('#7754a5');
  await page.locator('select[name="trimColor"]').selectOption('#e6dfc9');
  await expect(page.locator('#gc-onboarding-banner-preview')).toHaveAttribute('data-shape','cut');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Choose Your Companion'})).toBeVisible();
  await page.locator('select[name="type"]').selectOption('bird');
  await page.locator('select[name="variant"]').selectOption('raven');
  await page.locator('input[name="name"]').fill('Nightwing');
  await page.locator('select[name="specialty"]').selectOption('Health');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.locator('#gc-branch-choice')).toBeVisible();
  await page.locator('[data-campaign="dark"]').click();
  await page.locator('[data-selected-branch="dreadmarch"]').click();
  await expect(page.locator('#gc-comain-introduction')).toBeVisible();
  expect(mock.getOpeningProfile().coMainCharacter.gender).toBe('male');
  expect(mock.getOpeningProfile().coMainCharacter.stars).toBe(6);
  await page.locator('#gc-comain-continue').click();
  await expect(page.locator('#gc-commander-welcome')).toBeVisible();
  await expect(page.locator('.gc-commander-portrait')).toHaveAttribute('src','assets/sprites/commander-dreadmarch.svg');
  await expect(page.locator('.gc-branch-letter-scroll')).toBeVisible();
  await expect.poll(()=>mock.calls.selection.length).toBe(1);
  expect(mock.calls.selection[0]).toEqual({campaign:'dark',branch:'Dreadmarch Covenant'});
  expect(mock.calls.openingSteps).toEqual(['main-character','account-banner','starter-companion']);
  await page.locator('#gc-commander-continue').click();
  await expect(page.locator('#gc-tutorial-choice')).toBeVisible();
  await page.locator('#gc-tutorial-yes').click();
  await expect(page.locator('#gc-tour-guide')).toBeVisible();
  await page.evaluate(()=>{window.__v3AcademyCalls=0;window.gcV2RequireAcademy=()=>{window.__v3AcademyCalls++}});
  await page.locator('#gc-tour-skip').click();
  await expect.poll(()=>mock.getIdentity().stage).toBe('academy');
  await expect.poll(()=>mock.calls.stages).toEqual(['welcome-letter','commander-tour','academy']);
  await expect.poll(()=>page.evaluate(()=>window.__v3AcademyCalls)).toBe(1);
});

test('reserved founder username uses the configured account email without verification delivery', async ({page}) => {
  const user={id:'v3-founder-test',username:'OJ_Founder',email:'odin39586@gmail.com',role:'admin'};
  let registration=null;
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**',async route=>{
    const request=route.request(),url=new URL(request.url());
    const headers={'access-control-allow-origin':'http://127.0.0.1:4173','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
    let data={ok:true};
    if(url.pathname==='/api/register'){
      registration=request.postDataJSON();
      data={ok:true,token:'mock-founder-token',user};
    }else if(url.pathname==='/api/me')data={ok:true,user};
    else if(url.pathname==='/api/save')data={ok:true,save:null};
    else if(url.pathname==='/api/profile')data={ok:true,user,profile:{},stats:{}};
    else if(url.pathname==='/api/v3/identity')data={identity:{selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null}};
    return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto('/');
  await expect(page.locator('#gc-auth')).toBeVisible();
  await page.locator('#gc-username').fill('OJ_Founder');
  await expect(page.locator('#gc-founder-verification')).toHaveCount(0);
  await expect(page.locator('#gc-founder-code-wrap')).toBeVisible();
  await page.locator('#gc-email').fill('odin39586@gmail.com');
  await page.locator('#gc-password').fill('LongEnoughPassword!42');
  await page.locator('#gc-founder-code').fill('founder-bootstrap-test-code');
  await page.locator('#gc-submit').click();
  await expect.poll(()=>registration).not.toBeNull();
  expect(Object.keys(registration).sort()).toEqual(['email','founderBootstrapCode','password','username']);
  expect(registration).toMatchObject({username:'OJ_Founder',email:'odin39586@gmail.com',founderBootstrapCode:'founder-bootstrap-test-code'});
});

test('seasonal character-creation ambience is visible before branch choice while audio stays silent', async ({page}) => {
  await page.addInitScript(() => {
    const NativeDate = Date;
    class SeasonalDate extends NativeDate {
      constructor(...args) { if (args.length) super(...args); else super('2026-12-20T12:00:00.000Z'); }
      static now() { return new NativeDate('2026-12-20T12:00:00.000Z').valueOf(); }
    }
    window.Date = SeasonalDate;
    window.__gcAudioOscillators = 0;
    const prototype = window.AudioContext?.prototype;
    if (prototype) {
      const original = prototype.createOscillator;
      prototype.createOscillator = function(...args) {
        window.__gcAudioOscillators++;
        return original.apply(this,args);
      };
    }
  });
  await signInWithMockAccount(page);
  await expect(page.locator('body')).toHaveAttribute('data-gc-season','winter');
  await expect(page.locator('body')).toHaveAttribute('data-gc-backdrop','seasonal');
  await expect(page.locator('body')).toHaveClass(/gc-v2-seasonal/);
  await page.evaluate(() => window.showView('settings'));
  await page.locator('#gc-audio-toggle').click();
  expect(await page.evaluate(() => window.__gcAudioOscillators)).toBe(0);
  await page.evaluate(() => window.showView('character-creation'));
  await expect(page.locator('#view-character-creation')).toBeVisible();
  expect(await page.evaluate(() => window.__gcAudioOscillators)).toBe(0);
});


test('38-lineage character workshop remains usable on a narrow mobile viewport with reduced-motion support', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await signInWithMockAccount(page);
  await expect(page.locator('#view-character-creation')).toBeVisible();
  await expect(page.locator('#gc-opening-step-form')).toBeVisible();
  await expect(page.locator('select[name="archetype"] option')).toHaveCount(38);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
  expect(overflow).toBe(false);
  await page.locator('select[name="archetype"]').selectOption('elven-mage');
  await page.locator('select[name="gender"]').selectOption('female');
  await expect(page.locator('#gc-starter-preview')).toHaveCount(1);
  await expect(page.locator('#gc-onboarding-3d-canvas')).toHaveCount(1);
  await expect(page.locator('#gc-starter-stats .gc-starter-stat-total b')).toHaveText('525');
  await page.evaluate(()=>document.body.classList.add('gc-reduced-motion'));
  const reducedAnimation=await page.locator('.gc-character-create-panel').evaluate(el=>getComputedStyle(el).animationDuration);
  expect(['0.01ms','1e-05s','0s']).toContain(reducedAnimation);
});

test('opening setup resumes a saved character before the banner and companion steps', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await signInWithMockAccount(page,undefined,{openingProfileSeed:{
    mainCharacter:{name:'Aster',archetype:'aetherwing-dragon',gender:'female',primaryColor:'#3475bd',pattern:'none'},
    stage:'account-banner'
  }});
  await expect(page.getByRole('heading',{name:'Design Your Banner'})).toBeVisible();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')||'{}').character);
  expect(saved.name).toBe('Aster');
  expect(saved.kind).toBe('Creature');
  expect(saved.species).toBe('dragon');
});

test('character creator offers five humans, three elves and all thirty magical creature lineages', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await signInWithMockAccount(page);
  const selector=page.locator('select[name="archetype"]');
  const total=page.locator('#gc-starter-stats .gc-starter-stat-total b');
  const options=await selector.locator('option').evaluateAll(items=>items.map(item=>item.value));
  expect(options).toEqual(V3_STARTER_ARCHETYPES.map(item=>item.id));
  await expect(selector.locator('optgroup[label="Human archetypes"] option')).toHaveCount(5);
  await expect(selector.locator('optgroup[label="Elven archetypes"] option')).toHaveCount(3);
  await expect(selector.locator('optgroup[label="Magical creature lineages"] option')).toHaveCount(30);
  const sample=['hybrid','mage','knight','ranger','scholar','elven-ranger','elven-mage','elven-healer','aetherwing-dragon','celestial-phoenix','kitsune','basilisk','leviathan','faerie','golem','pegasus'];
  for(const archetype of sample){
    await selector.selectOption(archetype);
    await expect(total).toHaveText('525');
    await expect(page.locator('#gc-starter-preview-name')).not.toBeEmpty();
  }
  expect(world3dSource).toContain('createDragonAvatar');
  expect(world3dSource).toContain('createWingedAvatar');
  expect(world3dSource).toContain('createBeastAvatar');
  expect(world3dSource).toContain('createSerpentAvatar');
  expect(world3dSource).toContain('createAquaticAvatar');
  expect(world3dSource).toContain('createSpiritAvatar');
  expect(world3dSource).toContain('createGolemAvatar');
  await expect(page.locator('#gc-character-kind')).toHaveCount(0);
  await expect(page.locator('#gc-creature-species')).toHaveCount(0);
});


test('Character Growth presents lineage evolution, personal campaign and anatomy-compatible loadouts', async ({page}) => {
  await signInWithMockAccount(page, {selected:true,campaign:'light',branch:'Terrafort Legion',stage:'academy',selectedAt:Date.now()});
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const url=new URL(route.request().url());
    const headers={'access-control-allow-origin':'http://127.0.0.1:4173','access-control-allow-methods':'GET,POST,PUT,OPTIONS','access-control-allow-headers':'authorization,content-type'};
    const respond=data=>route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(data)});
    if(url.pathname==='/api/v3/characters/progression')return respond({ok:true,slot:1,progress:{role:'main',rarity:7,evolutionStage:1,awakened:false,lineage:'Aetherwing Dragon'},appearance:{speciesFamily:'dragon',evolutionStage:1,awakened:false,form:'Runic Scale Bloom',detail:'Crest horns and luminous runes spread across the foreclaws.'},materials:{'evolution-seal':1,'realm-essence':3},nextEvolution:{stage:2,label:'Second Evolution',requiredMaterials:{'evolution-seal':2,'realm-essence':6}},awakening:{eligible:false,requiredMaterial:'awakening-core-aetherwing-dragon',requiredFinalMission:'frost-03'}});
    if(url.pathname==='/api/v3/battle-reports')return respond({ok:true,reports:[{report:{outcome:'victory',missionId:'verdant-01',realm:'verdant',participants:['Aster V3','Mira']}}]});
    if(url.pathname==='/api/v3/housing/state')return respond({ok:true,currentRealm:'verdant'});
    if(url.pathname==='/api/v3/equipment')return respond({ok:true,lineageId:'aetherwing-dragon',speciesFamily:'dragon',compatibleCatalogue:[{id:'dragon-emberclaw-runes',name:'Emberclaw Runes',slot:'weapon',attachment:'claws'}],inventory:[{id:'dragon-emberclaw-runes',name:'Emberclaw Runes',slot:'weapon'}],loadouts:[{key:'field',selected:{weapon:'dragon-emberclaw-runes',armor:null,tool:null}}]});
    if(url.pathname==='/api/v3/characters/relationships')return respond({ok:true,roster:[{slot:1,name:'Aster V3',lineage:'Aetherwing Dragon'},{slot:2,name:'Mira',lineage:'Mage'}],relationships:[]});
    if(url.pathname==='/api/v3/characters/story')return respond({ok:true,story:{campaign:'light',characterName:'Aster V3',chapters:[{id:'origin',title:'Echoes of Origin',order:1,status:'available',description:'An ancestral sky-roost answers the dragon\'s call.',choices:[{id:'protect-roots',label:'Protect the homeland'},{id:'seek-truth',label:'Uncover the forgotten truth'}]},{id:'conviction',title:'The Chosen Conviction',order:2,status:'locked',description:'Choose your conviction.',choices:[]},{id:'legacy',title:'A Name in the Concordance',order:3,status:'locked',description:'Define your legacy.',choices:[]}]},completedChoices:[],usedMissionIds:[]});
    return route.fallback();
  });
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('character-growth')});
  await expect(page.locator('#characterGrowthAppearance')).toContainText('Runic Scale Bloom');
  await expect(page.locator('#characterPersonalCampaign')).toContainText('Echoes of Origin');
  await expect(page.locator('#characterPersonalCampaign')).toContainText('Protect the homeland');
  await expect(page.locator('#characterGrowthEquipment')).toContainText('Emberclaw Runes');
  await expect(page.locator('#characterGrowthEquipment')).not.toContainText("Warden's Longblade");
});

test('personal skill trees switch to the selected character lineage', async ({page}) => {
  await signInWithMockAccount(page);
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const url=new URL(route.request().url());
    if(url.pathname==='/api/v3/skills'){
      const slot=Number(url.searchParams.get('slot')||1),dragon=slot===1;
      const data={ok:true,slot,speciesFamily:dragon?'dragon':'humanoid',lineageId:dragon?'aetherwing-dragon':'human-mage',baseMoves:dragon?['claw-rend','starcrest-breath']:['focused-breath','aether-lattice'],typing:{primaryType:'wyrd',secondaryType:'hunt',types:['wyrd','hunt']},wallet:{personalPoints:3,worldPoints:0},personalUnlocks:[],worldUnlocks:[],catalogue:[{id:'aetherwing-celestial-tempest',tree:'lineage',cost:3,requires:['starcrest-breath'],description:'Dragon-only technique.',lineage:'aetherwing-dragon'},{id:'mage-astral-convergence',tree:'lineage',cost:3,requires:['aether-lattice'],description:'Mage-only technique.',lineage:'human-mage'}]};
      return route.fulfill({status:200,headers:{'access-control-allow-origin':'http://127.0.0.1:4173'},contentType:'application/json',body:JSON.stringify(data)});
    }
    return route.fallback();
  });
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('skills')});
  await expect(page.locator('#personalSkillList')).toContainText('aetherwing celestial tempest');
  await expect(page.locator('#personalSkillList')).not.toContainText('mage astral convergence');
  await page.locator('#skillsCharacterSlot').selectOption('2');
  await expect(page.locator('#personalSkillList')).toContainText('mage astral convergence');
  await expect(page.locator('#personalSkillList')).not.toContainText('aetherwing celestial tempest');
});


test('Rank 47 Dark specialist commission displays Eclipse Directorate lore and its own exam', async ({page}) => {
  await signInWithMockAccount(page);
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/progression', async route => {
    const lore={alignment:'dark',title:'The Veilwardens',headquarters:'The Obsidian Citadel',symbol:'A black sun encircled by a thin silver eclipse ring',motto:'Where light ends, our vigilance begins.',doctrine:['shadow reconnaissance','counterintelligence','battlefield disruption','forbidden-knowledge containment','precision operations'],history:'The Eclipse Directorate was founded after an invasion exposed hidden fractures in the Concordance. Scouts and cipher-keepers discovered forgotten passages and compromised signals.',identity:'A protective intelligence and intervention force; it is not an evil faction.'};
    const data={progression:{world:{rank:47,tier:'Hard',xp:47000,xpToNextRank:1000,progressPercent:50},branchProgress:{name:'Dreadmarch Covenant',title:'Dread Major',rank:50,xp:25000,nextTitle:'Dread Colonel',nextRank:60,progressPercent:0,achievements:[]},rankRewards:[],branchExam:{eligible:false,available:true,nextRank:51,requiredXp:25500,branchXp:25000,questions:[]},branchExamAttempts:[],specialist:{status:'offered',branch:'Eclipse Directorate',lore,examRequired:true,questions:[{id:'eclipse-1',prompt:'A signal route is compromised. What comes first?',options:['Verify the source','Ignore it','Reveal the cipher']},{id:'eclipse-2',prompt:'A relic is unsafe. What is the priority?',options:['Contain and assess','Sell it','Hide the report']},{id:'eclipse-3',prompt:'An informant is uncertain. What should you do?',options:['Corroborate evidence','Assume truth','Discard all reports']},{id:'eclipse-4',prompt:'A civilian route is threatened. What is required?',options:['Protect evacuation','Use as bait','Close without notice']},{id:'eclipse-5',prompt:'A covert operation risks exposure. What should command do?',options:['Reassess and adapt','Continue blindly','Abandon oversight']}]}}};
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('career')});
  await expect(page.locator('#v3ProgressionPanel')).toContainText('Eclipse Directorate');
  await expect(page.locator('#v3ProgressionPanel')).toContainText('The Obsidian Citadel');
  await expect(page.locator('#v3ProgressionPanel')).toContainText('Where light ends, our vigilance begins.');
  await expect(page.locator('#v3ProgressionPanel')).toContainText('counterintelligence');
  await expect(page.locator('#v3ProgressionPanel')).toContainText('Eclipse Directorate Examination');
  await expect(page.locator('#v3ProgressionPanel')).toContainText('Submit specialist examination');
});


test('collection screen shows server-published odds and campaign restrictions', async ({page}) => {
  // Pass the banner response through the shared API mock so it cannot be shadowed by a later route.
  await signInWithMockAccount(page, {selected:true,campaign:'light',branch:'Terrafort Legion',stage:'academy',selectedAt:Date.now()}, {bannerResponse:{ok:true,campaign:'light',worldRank:8,wallet:{classic_gems:5,supreme_gems:15,master_gems:30,diamonds:0},pity:[],banners:[{banner_id:'light-classic-001',tier:'Classic',category:'Characters',campaign:'light',title:'Light Companions',startsAt:Date.now()-60000,endsAt:Date.now()+86400000,publishedOdds:{'1':5000,'2':3000,'3':2000},rewardPool:[{item_id:'light-ally-1',stars:1,weight:5000}],available:true},{banner_id:'dark-classic-001',tier:'Classic',category:'Characters',campaign:'dark',title:'Dark Companions',startsAt:Date.now()-60000,endsAt:Date.now()+86400000,publishedOdds:{'1':5000,'2':3000,'3':2000},rewardPool:[{item_id:'dark-ally-1',stars:1,weight:5000}],available:true}],collection:[]}});
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('collection')});
  await expect(page.locator('#view-collection')).toBeVisible();
  await expect(page.locator('#collectionStatus')).toContainText('Campaign: light');
  await expect(page.locator('#collectionBanners')).toContainText('Light Companions');
  await expect(page.locator('#collectionBanners')).toContainText('50.00%');
  await expect(page.locator('#collectionBanners')).toContainText('Other campaign only');
  await expect(page.locator('#collectionBanners [data-banner-roll="light-classic-001"]')).toBeVisible();
  await expect(page.locator('#collectionBanners [data-banner-roll="light-classic-001"]')).toBeEnabled();
  await expect(page.locator('#collectionBanners [data-banner-roll="dark-classic-001"]')).toHaveCount(0);
});


test('companion support slots preserve the main character', async ({page}) => {
  await signInWithMockAccount(page, {selected:true,campaign:'light',branch:'Terrafort Legion',stage:'academy',selectedAt:Date.now()});
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/banners**', async route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,campaign:'light',worldRank:8,wallet:{classic_gems:0,supreme_gems:0,master_gems:0,diamonds:0},pity:[],banners:[],collection:[]})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/companions/collection**', async route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,activeSlot:1,companions:[{companion_id:'light-ally-1',character:{name:'Aetherwing Ally'},campaign:'light',stars:4,level:3,xp:100,active_slot:null}]})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/companions/assign**', async route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,slot:2,companionId:'light-ally-1',mainCharacterPreserved:true})}));
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('collection')});
  await expect(page.locator('#collectionCompanions')).toContainText('Aetherwing Ally');
  await expect(page.locator('#view-collection')).toContainText('Your main character remains in slot 1');
  await page.locator('[data-companion-assign="light-ally-1"][data-companion-slot="2"]').click();
  await expect(page.locator('#toast')).toContainText('Companion assigned to support slot 2.');
});


test('competition screen displays weekly guild territory league standings', async ({page}) => {
  await signInWithMockAccount(page, {selected:true,campaign:'light',branch:'Terrafort Legion',stage:'academy',selectedAt:Date.now()});
  const headers={'access-control-allow-origin':'http://127.0.0.1:4173','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/competition/state', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,profile:{userId:'v3-browser-test-user',rating:1000,record:{wins:2,losses:1,prestige:0}},queue:null,matches:[]})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/competition/territories', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,territories:[]})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/competition/tournaments', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,tournaments:[],entries:[],bracket:[],currentTournamentId:null})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/competition/guild-league', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,format:'Weekly Guild Territory League',season:{id:'guild-league-test',startsAt:Date.now(),endsAt:Date.now()+604800000},standings:[{position:1,guildId:'guild-1',name:'Dawnwardens',victories:7,participants:3,points:7}],myGuild:{position:1,guildId:'guild-1',name:'Dawnwardens',points:7}})}));
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('competition')});
  await expect(page.locator('#competitionGuildLeague')).toContainText('Weekly Guild Territory League');
  await expect(page.locator('#competitionGuildLeague')).toContainText('Dawnwardens');
  await expect(page.locator('#competitionGuildLeague')).toContainText('Your guild');
});


test('companion training and evolution controls use server-verified progression', async ({page}) => {
  await signInWithMockAccount(page, {selected:true,campaign:'dark',branch:'Dreadmarch Covenant',stage:'academy',selectedAt:Date.now()});
  const headers={'access-control-allow-origin':'http://127.0.0.1:4173','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/banners**', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,campaign:'dark',worldRank:40,wallet:{classic_gems:0,supreme_gems:0,master_gems:0,diamonds:0},pity:[],banners:[],collection:[]})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/companions/collection**', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,activeSlot:1,companions:[{companion_id:'umbra-fox',character:{name:'Umbral Fox'},campaign:'dark',stars:5,level:1,xp:0,evolution_stage:0,active_slot:null,trainingMissions:['umbra-guardian']}]})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/companions/train**', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,xpAwarded:75,totalXp:75,level:1,leveledUp:false})}));
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/companions/evolve**', route => route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,evolutionStage:1,essenceSpent:50})}));
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('collection')});
  await expect(page.locator('#collectionCompanions')).toContainText('Umbral Fox');
  await page.locator('[data-companion-train="umbra-fox"][data-training-mission="umbra-guardian"]').click();
  await expect(page.locator('#toast')).toContainText('Companion gained 75 XP');
  await page.locator('[data-companion-evolve="umbra-fox"]').click();
  await expect(page.locator('#toast')).toContainText('Companion evolved to stage 1.');
});
