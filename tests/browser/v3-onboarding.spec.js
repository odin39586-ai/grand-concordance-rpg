import { test, expect } from '@playwright/test';

async function signInWithMockAccount(page, identityState = {selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null}) {
  const user = {id:'v3-browser-test-user',username:'V3BrowserTest',email:'v3-browser-test@example.test',role:'player',staffRole:'',staffOnLeave:false};
  let identity = {...identityState};
  const calls = {selection:[],stages:[]};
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
    else if(url.pathname==='/api/v3/identity') data={identity,campaigns:{light:['Terrafort Legion','Naval Defence','Aerial Defence'],dark:['Dreadmarch Covenant','Abyssal Dominion','Ebonwing Host']}};
    else if(url.pathname==='/api/v3/identity/selection'){
      calls.selection.push(body);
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
  return {user,calls,getIdentity:()=>identity};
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

test('character creation, Dark branch selection and optional tour reach the mandatory Academy handoff', async ({page}) => {
  const mock=await signInWithMockAccount(page);
  await expect(page.locator('#view-character-creation')).toBeVisible();
  await page.locator('#gc-character-kind').selectOption('Creature');
  await page.locator('#gc-creature-species').selectOption('leviathan');
  await expect(page.locator('.gc-lineage-stat-total b')).toHaveText('525');
  await page.locator('#gc-character-kind').selectOption('Human');
  await page.locator('#gc-human-variant').selectOption('Knight');
  await expect(page.locator('.gc-lineage-stat-total b')).toHaveText('525');
  await page.locator('input[name="name"]').fill('Aster V3');
  await page.locator('#gc-banner-pattern').selectOption('Radiant rays');
  await page.locator('#gc-banner-shape').selectOption('Swallowtail');
  await expect(page.locator('#gc-banner-preview')).toHaveAttribute('data-pattern','Radiant rays');
  await expect(page.locator('#gc-banner-preview')).toHaveAttribute('data-shape','Swallowtail');
  await page.locator('#gc-character-form button[type="submit"]').click();
  await expect(page.locator('#gc-branch-choice')).toBeVisible();
  await page.locator('[data-campaign="dark"]').click();
  await page.locator('[data-selected-branch="dreadmarch"]').click();
  await expect(page.locator('#gc-ambient-backdrop')).toHaveCount(1);
  await expect(page.locator('#gc-commander-welcome')).toBeVisible();
  await expect(page.locator('.gc-commander-portrait')).toHaveAttribute('src','assets/sprites/commander-dreadmarch.svg');
  await expect(page.locator('.gc-branch-letter-scroll')).toBeVisible();
  await expect.poll(()=>mock.calls.selection.length).toBe(1);
  expect(mock.calls.selection[0]).toEqual({campaign:'dark',branch:'Dreadmarch Covenant'});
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


test('character workshop remains usable on a narrow mobile viewport with reduced-motion support', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await signInWithMockAccount(page);
  await expect(page.locator('#view-character-creation')).toBeVisible();
  await expect(page.locator('#gc-character-form')).toBeVisible();
  await expect(page.locator('#gc-human-variant')).toBeVisible();
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
  expect(overflow).toBe(false);
  await page.locator('#gc-human-variant').selectOption('Mage');
  const previewAnimation=await page.locator('.gc-character-preview-art').evaluate(el=>getComputedStyle(el).animationName);
  expect(previewAnimation).toBe('gcV3CharacterIdle');
  await page.evaluate(()=>document.body.classList.add('gc-reduced-motion'));
  const reducedAnimation=await page.locator('.gc-character-preview-art').evaluate(el=>getComputedStyle(el).animationDuration);
  expect(['0.01ms','1e-05s','0s']).toContain(reducedAnimation);
});


test('all 35 human and magical-creature lineages render animated, balanced creation previews', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await signInWithMockAccount(page);
  const human=page.locator('#gc-human-variant');
  const species=page.locator('#gc-creature-species');
  const preview=page.locator('#gc-character-preview-art');
  const total=page.locator('.gc-lineage-stat-total b');

  const humanOptions=await human.locator('option').evaluateAll(options=>options.map(option=>option.value));
  expect(humanOptions).toHaveLength(5);
  for(const variant of humanOptions){
    await human.selectOption(variant);
    await expect(page.locator('#gc-character-preview-name')).toHaveText(variant);
    await expect(total).toHaveText('525');
    const animation=await preview.evaluate(element=>getComputedStyle(element).animationName);
    expect(animation).toBe('gcV3CharacterIdle');
  }

  await page.locator('#gc-character-kind').selectOption('Creature');
  const creatureOptions=await species.locator('option').evaluateAll(options=>options.map(option=>option.value));
  expect(creatureOptions).toHaveLength(30);
  for(const lineage of creatureOptions){
    await species.selectOption(lineage);
    await expect(total).toHaveText('525');
    const animation=await preview.evaluate(element=>getComputedStyle(element).animationName);
    expect(animation).toBe('gcV3CharacterIdle');
    await expect(page.locator('#gc-character-preview-caption')).not.toBeEmpty();
  }
});

test('collection screen shows server-published odds and campaign rules, then refreshes after a roll', async ({page}) => {
  await signInWithMockAccount(page, {
    selected:true,campaign:'light',branch:'Terrafort Legion',stage:'academy',selectedAt:Date.now()
  });
  await page.unroute('https://gc-rpg.grandconcordance.workers.dev/**');
  const now=Date.now();
  const calls={rolls:[],gets:0};
  let rolled=false;
  const wallet={classic_gems:5,supreme_gems:15,master_gems:30,diamonds:0};
  await page.route('https://gc-rpg.grandconcordance.workers.dev/api/v3/banners**',async route=>{
    const request=route.request();
    const headers={
      'access-control-allow-origin':'http://127.0.0.1:4173',
      'access-control-allow-methods':'GET,POST,OPTIONS',
      'access-control-allow-headers':'authorization,content-type'
    };
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
    if(request.method()==='POST'){
      const body=request.postDataJSON();
      calls.rolls.push(body);
      rolled=true;
      return route.fulfill({status:201,headers,contentType:'application/json',body:JSON.stringify({
        ok:true,reward:{id:'light-companion-001',stars:3,campaign:'light'},
        pityTriggered:false,pityCount:1,wallet:{...wallet,classic_gems:0}
      })});
    }
    calls.gets++;
    return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({
      ok:true,campaign:'light',worldRank:8,wallet,
      pity:[],
      banners:[{
        banner_id:'light-classic-001',tier:'Classic',category:'Characters',campaign:'light',
        title:'Light Companions',startsAt:now-60000,endsAt:now+86400000,
        publishedOdds:{'1':5000,'2':3000,'3':2000},available:true
      },{
        banner_id:'dark-classic-001',tier:'Classic',category:'Characters',campaign:'dark',
        title:'Dark Companions',startsAt:now-60000,endsAt:now+86400000,
        publishedOdds:{'1':5000,'2':3000,'3':2000},available:true
      }],
      collection:rolled?[{item_id:'light-companion-001',category:'Characters',stars:3,quantity:1}]:[]
    })});
  });
  await page.evaluate(()=>{document.body.classList.remove('gc-character-creation-active');window.showView('collection')});
  await expect(page.locator('#view-collection')).toBeVisible();
  await expect(page.locator('#collectionStatus')).toContainText('Campaign: light');
  await expect(page.locator('#collectionBanners')).toContainText('Light Companions');
  await expect(page.locator('#collectionBanners')).toContainText('50.00%');
  await expect(page.locator('#collectionBanners')).toContainText('30.00%');
  await expect(page.locator('#collectionBanners')).toContainText('Dark Companions');
  await expect(page.locator('#collectionBanners')).toContainText('Other campaign only');
  await expect(page.locator('#collectionBanners [data-banner-roll="dark-classic-001"]')).toHaveCount(0);
  await expect(page.locator('#collectionBanners [data-banner-roll="light-classic-001"]')).toBeVisible();
  const rollButton=page.locator('#collectionBanners [data-banner-roll="light-classic-001"]');
  await expect(rollButton).toBeEnabled();
  await rollButton.click();
  await expect(rollButton).toBeDisabled();
  await expect.poll(()=>calls.rolls.length).toBe(1);
  expect(calls.rolls[0]).toMatchObject({
    bannerId:'light-classic-001',tier:'Classic',category:'Characters'
  });
  expect(calls.rolls[0].requestId).toMatch(/^banner_[A-Za-z0-9]{32}$/);
  await expect(page.locator('#collectionOwned')).toContainText('light-companion-001');
  expect(calls.gets).toBeGreaterThanOrEqual(2);
});
