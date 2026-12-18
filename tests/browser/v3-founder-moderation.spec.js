import { test, expect } from '@playwright/test';

async function openCommandRoom(page, role = 'founder') {
  const moderationState={emailBans:[],users:[],ipBans:[]};
  await page.addInitScript(() => {
    localStorage.setItem('gcSessionToken', 'mock-founder-session');
    localStorage.removeItem('grandConcordanceSave');
  });
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      'access-control-allow-origin': 'http://127.0.0.1:4173',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers': 'authorization,content-type,x-staff-access-code'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({status:204,headers});
    let body = {};
    try { body = request.postDataJSON() || {}; } catch {}
    let data = {ok:true};
    if (url.pathname === '/api/me') {
      data = {ok:true,user:{id:'staff-test-user',username:role==='founder'?'OJ_Founder':'TestModerator',email:role==='founder'?'odin39586@gmail.com':'moderator@example.test',role:'admin',staffRole:role}};
    } else if (url.pathname === '/api/profile') data = {ok:true,user:{username:'StaffTest'},profile:{},stats:{}};
    else if (url.pathname === '/api/save' && request.method() === 'GET') data = {ok:true,save:null};
    else if (url.pathname === '/api/save') data = {ok:true};
    else if (url.pathname === '/api/v3/identity') data = {identity:{selected:true,campaign:'light',branch:'Terrafort Legion',stage:'academy',selectedAt:1}};
    else if (url.pathname === '/api/staff/me') {
      data = {ok:true,user:{username:role==='founder'?'OJ_Founder':'TestModerator',role,roleLabel:role==='founder'?'Founder':'Moderator',branch:role==='founder'?'executive':'moderation'},watch:null,channels:['world','moderation','administration','executive']};
    } else if (url.pathname === '/api/staff/chat') data = {messages:[]};
    else if (url.pathname === '/api/admin/email-bans') data = {bans:moderationState.emailBans};
    else if (url.pathname === '/api/admin/users') data = {users:moderationState.users};
    else if (url.pathname === '/api/admin/ip-bans') data = {bans:moderationState.ipBans};
    else if (url.pathname === '/api/admin/ip-history') data = {username:url.searchParams.get('username'),addresses:[{ip_address:'198.51.100.77',last_seen:Date.now()}]};
    else if (url.pathname === '/api/admin/email-ban') {
      moderationState.emailBans.push({email:body.email,reason:body.reason});
      data = {ok:true,email:body.email,accountsAffected:1};
    } else if (url.pathname === '/api/admin/ban') {
      moderationState.users.push({username:body.username,banned:true,banReason:body.reason});
      data = {ok:true,username:body.username};
    } else if (url.pathname === '/api/admin/ip-ban') {
      moderationState.ipBans.push({ip_address:body.ipAddress,reason:body.reason});
      data = {ok:true,ipAddress:body.ipAddress,accountsSeen:1};
    } else if (url.pathname === '/api/admin/email-unban') {
      moderationState.emailBans=moderationState.emailBans.filter(item=>item.email!==body.email);
      data = {ok:true};
    } else if (url.pathname === '/api/admin/unban') {
      moderationState.users=moderationState.users.filter(item=>item.username!==body.username);
      data = {ok:true};
    } else if (url.pathname === '/api/admin/ip-unban') {
      moderationState.ipBans=moderationState.ipBans.filter(item=>item.ip_address!==body.ipAddress);
      data = {ok:true};
    }
    return route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto('/');
  await expect(page.locator('.app-shell')).toBeVisible();
  await page.evaluate(() => { const creation=document.querySelector('#view-character-creation'); creation?.classList.remove('active'); if(creation) creation.style.display='none'; document.body.classList.remove('gc-character-creation-active'); window.showView('dashboard'); });
  await expect(page.locator('#mainNav [data-staff-room]')).toBeVisible();
  await page.locator('#mainNav [data-staff-room]').click();
  await page.locator('#gc-staff-code-input').fill('test-staff-access');
  await page.locator('#gc-staff-enter').click();
  await expect(page.locator('.gc-staff-shell')).toBeVisible();
  await page.locator('[data-panel="management"]').click();
  await expect(page.locator('#gc-staff-content .gc-staff-grid')).toBeVisible();
}

test('Founder Command Room loads email, permanent account and IP ban controls and runs their actions', async ({page}) => {
  const requests = [];
  page.on('request', request => {
    if (request.url().includes('/api/admin/')) requests.push({url:new URL(request.url()).pathname,method:request.method(),body:request.postDataJSON()});
  });
  await openCommandRoom(page,'founder');
  for (const id of ['gc-email-ban-submit','gc-account-ban-submit','gc-ip-ban-submit','gc-ip-history-load']) {
    await expect(page.locator('#'+id)).toBeVisible();
  }
  await page.locator('#gc-email-ban-target').fill('abusive@example.test');
  await page.locator('#gc-email-ban-reason').fill('Repeated harassment');
  await page.locator('#gc-email-ban-submit').click();
  await expect(page.locator('#gc-staff-status')).toContainText('1 existing account(s) signed out');
  await expect(page.locator('#gc-email-ban-list')).toContainText('abusive@example.test');
  await page.locator('[data-email-unban="abusive@example.test"]').click();
  await expect(page.locator('#gc-email-ban-list')).toContainText('No email addresses are restricted.');

  await page.locator('#gc-account-ban-user').fill('RepeatAbuser');
  await page.locator('#gc-account-ban-reason').fill('Severe repeated abuse');
  await page.locator('#gc-account-ban-submit').click();
  await expect(page.locator('#gc-staff-status')).toContainText('Permanent account ban applied');
  await expect(page.locator('#gc-account-ban-list')).toContainText('RepeatAbuser');
  await page.locator('[data-account-unban="RepeatAbuser"]').click();
  await expect(page.locator('#gc-account-ban-list')).toContainText('No permanently banned accounts.');

  await page.locator('#gc-ip-history-user').fill('RepeatAbuser');
  await page.locator('#gc-ip-history-load').click();
  await expect(page.locator('#gc-ip-history-list')).toContainText('198.51.100.77');
  await page.locator('[data-use-ip="198.51.100.77"]').click();
  await expect(page.locator('#gc-ip-ban-target')).toHaveValue('198.51.100.77');
  await page.locator('#gc-ip-ban-reason').fill('Repeated abuse from this network');
  await page.locator('#gc-ip-ban-submit').click();
  await expect(page.locator('#gc-staff-status')).toContainText('1 account(s) have used this address');
  await expect(page.locator('#gc-ip-ban-list')).toContainText('198.51.100.77');
  await page.locator('[data-ip-unban="198.51.100.77"]').click();
  await expect(page.locator('#gc-ip-ban-list')).toContainText('No IP addresses are restricted.');
  expect(requests.map(x=>x.url)).toEqual(expect.arrayContaining(['/api/admin/email-ban','/api/admin/email-unban','/api/admin/ban','/api/admin/unban','/api/admin/ip-history','/api/admin/ip-ban','/api/admin/ip-unban']));
});

test('non-Founder staff do not receive Founder-only account, email or IP restriction controls', async ({page}) => {
  await openCommandRoom(page,'moderator');
  await expect(page.locator('#gc-email-ban-submit')).toHaveCount(0);
  await expect(page.locator('#gc-account-ban-submit')).toHaveCount(0);
  await expect(page.locator('#gc-ip-ban-submit')).toHaveCount(0);
});
