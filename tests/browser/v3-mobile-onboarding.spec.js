import { test, expect } from '@playwright/test';
import { V3_STARTER_ARCHETYPES } from '../../worker/src/v3-onboarding.js';

// Keep the onboarding layout, banner editor and commander welcome usable at phone width.
test('mobile 38-lineage character, banner, companion and branch onboarding fit a narrow screen', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  page.on('pageerror',error=>console.log('V3_MOBILE_PAGE_ERROR '+error.stack));
  page.on('console',message=>{if(message.type()==='error')console.log('V3_MOBILE_CONSOLE_ERROR '+message.text());});
  page.on('response',async response=>{if(response.url().includes('/api/v3/onboarding/profile'))console.log('V3_MOBILE_ONBOARDING_RESPONSE '+response.status()+' '+await response.text().catch(()=>''));});
  let identity={selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null};
  let openingProfile=null;
  await page.addInitScript(()=>{
    localStorage.setItem('gcSessionToken','v3-mobile-test-session');
    localStorage.removeItem('grandConcordanceSave');
  });
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**',async route=>{
    const request=route.request(),url=new URL(request.url());
    const headers={'access-control-allow-origin':'http://127.0.0.1:4173','access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS','access-control-allow-headers':'authorization,content-type,x-staff-access-code'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
    let body={};try{body=request.postDataJSON()||{}}catch{}
    let data={ok:true};
    if(url.pathname==='/api/me')data={ok:true,user:{id:'v3-mobile-user',username:'MobileTest',email:'mobile-test@example.test',role:'player',staffRole:''}};
    else if(url.pathname==='/api/profile')data={ok:true,profile:{},stats:{}};
    else if(url.pathname==='/api/save'&&request.method()==='GET')data={ok:true,save:null};
    else if(url.pathname==='/api/save')data={ok:true};
    else if(url.pathname==='/api/v3/onboarding/profile'&&request.method()==='GET')data={profile:openingProfile,archetypes:V3_STARTER_ARCHETYPES};
    else if(url.pathname==='/api/v3/onboarding/profile'&&request.method()==='POST'){
      const fields={'main-character':['mainCharacter','account-banner'],'account-banner':['accountBanner','starter-companion'],'starter-companion':['starterCompanion','faction-selection']};
      const [field,stage]=fields[body.step]||[];
      const archetype=V3_STARTER_ARCHETYPES.find(item=>item.id===body.data?.archetype);
      const savedData=body.step==='main-character'&&archetype?{...body.data,kind:archetype.kind,lineage:archetype.lineage,variant:archetype.variant,speciesId:archetype.speciesId||null,rigFamily:archetype.rigFamily,role:archetype.role,stats:[...archetype.stats]}:body.step==='starter-companion'?{...body.data,stars:0,potentialStars:7,specialtyBonusPercent:5}:body.data;
      openingProfile={...(openingProfile||{}),[field]:savedData,stage,nextStage:stage};
      return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,profile:openingProfile})});
    }else if(url.pathname==='/api/v3/identity')data={identity,campaigns:{light:['Terrafort Legion','Naval Defence','Aerial Defence'],dark:['Dreadmarch Covenant','Abyssal Dominion','Ebonwing Host']}};
    else if(url.pathname==='/api/v3/identity/selection'){
      identity={selected:true,campaign:body.campaign,branch:body.branch,stage:'commander-introduction',selectedAt:Date.now()};
      return route.fulfill({status:201,headers,contentType:'application/json',body:JSON.stringify({ok:true,identity})});
    }else if(url.pathname==='/api/v3/identity/stage'){
      identity={...identity,stage:body.stage};
      return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({ok:true,identity})});
    }
    return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto('/');
  await expect(page.locator('#view-character-creation')).toBeVisible();
  const entranceMotion=await page.locator('.gc-character-create-panel').first().evaluate(el=>getComputedStyle(el).animationName);
  expect(entranceMotion).toBe('gcV3PanelReveal');
  const noOverflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  expect(await noOverflow()).toBe(true);
  await expect(page.locator('#gc-onboarding-3d-canvas')).toHaveCount(1);
  await page.locator('input[name="name"]').fill('Mobile Aster');
  const roster=page.locator('select[name="archetype"]');
  await expect(roster.locator('option')).toHaveCount(38);
  await expect(roster.locator('optgroup[label="Magical creature lineages"] option')).toHaveCount(30);
  await roster.selectOption('aetherwing-dragon');
  await page.locator('select[name="gender"]').selectOption('female');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Design Your Banner'})).toBeVisible();
  const savedCharacter=await page.evaluate(()=>JSON.parse(localStorage.getItem('grandConcordanceSave')||'{}').character);
  expect(savedCharacter.kind).toBe('Creature');
  expect(savedCharacter.variant).toBe('Aetherwing Dragon');
  expect(savedCharacter.species).toBe('dragon');
  await page.locator('select[name="shape"]').selectOption('classic');
  await page.locator('select[name="color"]').selectOption('#7754a5');
  await page.locator('select[name="trimColor"]').selectOption('#e6dfc9');
  expect(await noOverflow()).toBe(true);
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Choose Your Companion'})).toBeVisible();
  await page.locator('select[name="type"]').selectOption('cat');
  await page.locator('input[name="name"]').fill('Mobile Pip');
  await page.locator('select[name="specialty"]').selectOption('Defence');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.locator('#gc-branch-choice')).toBeVisible();
  await page.locator('[data-campaign="light"]').click();
  await page.locator('[data-selected-branch="naval"]').click();
  await expect(page.locator('#gc-commander-welcome')).toBeVisible();
  await expect(page.locator('.gc-commander-portrait')).toHaveAttribute('src','assets/sprites/commander-naval.svg');
  await expect(page.locator('body')).toHaveClass(/gc-v2-branch-naval/);
  expect(await noOverflow()).toBe(true);
  await page.emulateMedia({reducedMotion:'reduce'});
  const reducedMotion=await page.locator('.gc-character-create-panel').first().evaluate(el=>getComputedStyle(el).animationName).catch(()=> 'none');
  expect(reducedMotion).toBe('none');
  await page.locator('#gc-commander-continue').focus();
  await expect(page.locator('#gc-commander-continue')).toBeFocused();
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:844});
    expect(await noOverflow()).toBe(true);
    await expect(page.locator('#gc-commander-welcome')).toBeVisible();
    await expect(page.locator('#gc-commander-continue')).toBeVisible();
  }
});

test('account signup uses an email address without verification or delivery steps', async ({page}) => {
  let registrationBody=null;
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**',async route=>{
    const request=route.request(),url=new URL(request.url());
    const headers={'access-control-allow-origin':'http://127.0.0.1:4173','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
    if(url.pathname==='/api/register'){
      registrationBody=request.postDataJSON();
      return route.fulfill({status:201,headers,contentType:'application/json',body:JSON.stringify({token:'email-only-signup-test-token',user:{id:'email-only-user',username:'EmailOnly',email:'email-only@example.test'}})});
    }
    if(url.pathname==='/api/me')return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({user:{id:'email-only-user',username:'EmailOnly',email:'email-only@example.test',role:'player',staffRole:''}})});
    if(url.pathname==='/api/profile')return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({profile:{},stats:{}})});
    if(url.pathname==='/api/save')return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({save:null})});
    if(url.pathname==='/api/v3/identity')return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify({identity:{selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null},campaigns:{light:['Terrafort Legion','Naval Defence','Aerial Defence'],dark:['Dreadmarch Covenant','Abyssal Dominion','Ebonwing Host']}})});
    return route.fulfill({status:200,headers,contentType:'application/json',body:'{}'});
  });
  await page.goto('/');
  await expect(page.locator('#gc-auth')).toBeVisible();
  await expect(page.locator('#gc-founder-verification')).toHaveCount(0);
  await expect(page.locator('#gc-founder-code-wrap')).toBeHidden();
  await expect(page.locator('#gc-email')).toBeVisible();
  await page.locator('#gc-username').fill('EmailOnly');
  await page.locator('#gc-email').fill('email-only@example.test');
  await page.locator('#gc-password').fill('LongEnoughPassword!42');
  await page.locator('#gc-submit').click();
  await expect.poll(()=>registrationBody).not.toBeNull();
  expect(Object.keys(registrationBody).sort()).toEqual(['email','password','username']);
});
