import { test, expect } from '@playwright/test';
import { V3_STARTER_ARCHETYPES } from '../../worker/src/v3-onboarding.js';

const fixedTime = new Date(2026, 5, 21, 12, 0, 0).getTime();
const apiOrigin = 'https://gc-rpg.grandconcordance.workers.dev';

async function mockAccountService(page, username, role = 'player', staffUsers = []) {
  let cloudSave = null;
  let v3Identity = {selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null};
  let openingProfile = null;
  await page.addInitScript(() => {
    window.__GC_V2_TEST_MODE__ = true;
    if (!sessionStorage.getItem('__gcTestSessionBootstrapped')) {
      localStorage.setItem('gcSessionToken','mock-session-token');
      localStorage.removeItem('grandConcordanceSave');
      sessionStorage.setItem('__gcTestSessionBootstrapped','true');
    }
  });
  const worldRooms = [];
  let activeExamType = null;
  const examProgress = {practiceAttempts:0,practicePassed:false,officialAttempts:0,officialPassed:false,lockedOut:false,academyAttempts:0,academyGraduated:false,commanderApproval:100};
  const email = username + '@example.test';
  const user = { id: 'test-' + username, username, email, role, createdAt: '2026-01-01T00:00:00.000Z' };
  await page.addInitScript((stamp) => {
    const NativeDate = Date;
    class FixedDate extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [stamp])); }
      static now() { return stamp; }
    }
    FixedDate.parse = NativeDate.parse;
    FixedDate.UTC = NativeDate.UTC;
    window.Date = FixedDate;
  }, fixedTime);
  await page.route(apiOrigin + '/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      'access-control-allow-origin': 'http://127.0.0.1:4173',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-max-age': '86400'
    };
    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers });
      return;
    }
    let body = {};
    try { body = request.postDataJSON() || {}; } catch {}
    let data = { ok: true };
    if (url.pathname === '/api/register' || url.pathname === '/api/login') {
      data = { ok: true, token: 'mock-session-token', user };
    } else if (url.pathname === '/api/me') {
      data = { ok: true, user };
    } else if (url.pathname === '/api/v3/onboarding/profile' && request.method() === 'GET') {
      data = { profile:openingProfile, archetypes:V3_STARTER_ARCHETYPES };
    } else if (url.pathname === '/api/v3/onboarding/profile' && request.method() === 'POST') {
      const fields = {'main-character':['mainCharacter','account-banner'],'account-banner':['accountBanner','starter-companion'],'starter-companion':['starterCompanion','faction-selection']};
      const [field,stage] = fields[body.step] || [];
      openingProfile = {...(openingProfile||{}),[field]:body.data,stage,nextStage:stage};
      data = {ok:true,profile:openingProfile};
    } else if (url.pathname === '/api/v3/identity') {
      data = { ok: true, identity:v3Identity };
    } else if (url.pathname === '/api/v3/identity/selection') {
      if(openingProfile?.mainCharacter&&openingProfile?.starterCompanion){
        const main=openingProfile.mainCharacter;
        openingProfile.coMainCharacter={archetype:'hybrid',archetypeLabel:'Human Hybrid',kind:'Human',lineage:'Human',variant:'Hybrid',role:'Concordant',gender:main.gender==='male'?'female':'male',stars:6,isStorySupport:true,finalBossEligible:false,cooldownHours:24};
        openingProfile.commanderPersonality='supportive';openingProfile.selectedCampaign=body.campaign;openingProfile.stage='branch-selection';
      }
      v3Identity = {selected:true,campaign:body.campaign,branch:body.branch,stage:'commander-introduction',selectedAt:Date.now()};
      data = { ok:true,identity:v3Identity };
    } else if (url.pathname === '/api/v3/identity/stage') {
      v3Identity = {...v3Identity,stage:body.stage};
      data = { ok:true,identity:v3Identity };
    } else if (url.pathname === '/api/save') {
      if (request.method() === 'GET') data = { ok: true, save: cloudSave };
      else { cloudSave = body.save || null; data = { ok: true }; }
    } else if (url.pathname === '/api/leaderboards') {
      data = { ok: true, totalPlayers: 1, players: [{ id: user.id, username, branch: 'Terrafort Legion', rank: 50, power: 52000, worldRank: 1, branchRank: 1, isCurrentUser: true }], worldLeaders: [{ username, power: 52000, worldRank: 1 }], branchLeaders: [{ username, power: 52000, branchRank: 1 }] };
    } else if (url.pathname === '/api/world-events') {
      data = { ok: true, rooms: worldRooms };
    } else if (url.pathname === '/api/world-events/join') {
      const room = { eventId: body.eventId, roomId: 'mock-room-' + body.eventId, playerCount: 1, players: [username] };
      if (!worldRooms.some(x => x.eventId === body.eventId)) worldRooms.push(room);
      data = { ok: true, roomId: room.roomId, playerCount: 1, capacity: 10 };
    } else if (url.pathname === '/api/world-events/leave') {
      const index = worldRooms.findIndex(x => x.eventId === body.eventId);
      if (index >= 0) worldRooms.splice(index, 1);
      data = { ok: true, left: true };
    } else if (url.pathname === '/api/v2/exam/status') {
      data = { ok: true, progress: examProgress };
    } else if (url.pathname === '/api/v2/exam/start') {
      activeExamType = body.type;
      const count = body.type === 'official' ? 20 : 10;
      data = { ok: true, attemptId: 'mock-v2-exam-attempt-000000000000000000000000000000000000', questions: Array.from({length:count},(_,i)=>({id:'mock-q'+i,q:'Test question '+(i+1),a:['Correct answer','Incorrect answer A','Incorrect answer B']})), testAnswers: Array(count).fill(0), progress: examProgress };
    } else if (url.pathname === '/api/v2/exam/submit') {
      const entries = Object.entries(body.answers || {});
      const count = entries.length;
      const correct = entries.filter(([,answer]) => Number(answer) === 0).length;
      const score = count ? Math.round(correct / count * 100) : 0;
      const passed = score >= (activeExamType === 'official' ? 90 : activeExamType === 'academy' ? 80 : 70);
      if (activeExamType === 'practice') { examProgress.practiceAttempts++; if (passed) examProgress.practicePassed = true; }
      if (activeExamType === 'official') { examProgress.officialAttempts++; if (passed) examProgress.officialPassed = true; else if (examProgress.officialAttempts >= 2) examProgress.lockedOut = true; }
      if (activeExamType === 'academy') { examProgress.academyAttempts++; if (passed) { examProgress.academyGraduated = true; examProgress.commanderApproval = 100; } else examProgress.commanderApproval = Math.max(0, examProgress.commanderApproval - 10); }
      data = { ok: true, score, correct, total: count, passed, review: [], progress: examProgress };
      activeExamType = null;
    } else if (url.pathname === '/api/profile') {
      data = { ok: true, user, save: { exists: !!cloudSave, updatedAt: cloudSave ? '2026-06-21T12:00:00.000Z' : null } };
    } else if (url.pathname === '/api/account/reset') {
      cloudSave = null;
      v3Identity = {selected:false,campaign:null,branch:null,stage:'campaign-selection',selectedAt:null};
      openingProfile = null;
      data = { ok: true };
    } else if (url.pathname === '/api/account/delete') {
      data = { ok: true, deleted: true };
    } else if (url.pathname === '/api/admin/users') {
      data = { ok: true, users: staffUsers };
    }
    await route.fulfill({ status: 200, contentType: 'application/json', headers, body: JSON.stringify(data) });
  });
  // Browser gameplay regressions start from a mocked authenticated session.
  // Registration and identity security are covered by the dedicated V3 Worker/D1 integration suite.
  await page.goto('/');
  await expect(page.locator('#view-character-creation')).toHaveClass(/active/);
  await expect(page.locator('#gc-opening-step-form')).toBeVisible();
}

async function createCharacterAndBranch(page, { name, kind = 'Human', species = 'dragon', branch = 'terrafort' }) {
  await expect(page.locator('#view-character-creation')).toHaveClass(/active/);
  await expect(page.locator('#gc-opening-step-form')).toBeVisible();
  await expect(page.locator('select[name="archetype"] option')).toHaveCount(38);
  await page.locator('#gc-opening-step-form input[name="name"]').fill(name);
  await page.locator('select[name="archetype"]').selectOption(kind === 'Creature' ? 'aetherwing-dragon' : 'knight');
  await page.locator('select[name="gender"]').selectOption('male');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Design Your Banner'})).toBeVisible();
  await page.locator('select[name="shape"]').selectOption('shield');
  await page.locator('select[name="color"]').selectOption('#3475bd');
  await page.locator('select[name="trimColor"]').selectOption('#e6dfc9');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.getByRole('heading',{name:'Choose Your Companion'})).toBeVisible();
  await page.locator('select[name="type"]').selectOption('dog');
  await page.locator('input[name="name"]').fill(name+'Companion');
  await page.locator('select[name="specialty"]').selectOption('Power');
  await page.locator('#gc-opening-step-form button[type="submit"]').click();
  await expect(page.locator('#gc-branch-choice')).toBeVisible();
  await page.locator('[data-campaign="light"]').click();
  await page.locator('[data-selected-branch="' + branch + '"]').click();
  const supportIntro=page.locator('#gc-comain-introduction');
  const commanderWelcome=page.locator('#gc-commander-welcome');
  await expect.poll(async()=>await supportIntro.count()+await commanderWelcome.count()).toBeGreaterThan(0);
  if(await supportIntro.isVisible())await supportIntro.locator('#gc-comain-continue').click();
}

async function finishWelcomeAndTutorial(page) {
  const supportIntro=page.locator('#gc-comain-introduction');
  const commanderWelcome=page.locator('#gc-commander-welcome');
  await expect.poll(async()=>await supportIntro.count()+await commanderWelcome.count()).toBeGreaterThan(0);
  if(await supportIntro.isVisible()) {
    await supportIntro.locator('#gc-comain-continue').click();
  }
  await expect(commanderWelcome).toBeVisible();
  await expect(page.locator('#gc-commander-welcome')).toContainText('OFFICIAL BRANCH LETTER');
  await page.locator('#gc-commander-continue').click();
  await expect(page.locator('#gc-tutorial-choice')).toBeVisible();
  await page.locator('#gc-tutorial-no').click();
  await expect(page.locator('#gc-tutorial-choice')).toHaveCount(0);
  // New branch selections must complete the Version 2 academy before other areas unlock.
  await expect(page.locator('#view-v2systems')).toHaveClass(/active/);
  await expect(page.locator('#v2-academy-exam')).toBeDisabled();
  for (let i = 0; i < 10; i++) await page.locator('[data-lesson="' + i + '"]').check();
  await expect(page.locator('#v2-academy-exam')).toBeEnabled();
  await page.locator('#v2-academy-exam').click();
  await expect(page.locator('#v2-academy-exam-area form')).toBeVisible();
  const answers = await page.evaluate(() => window.gcV2TestAnswers());
  for (let i = 0; i < answers.length; i++) await page.locator('input[name="q' + i + '"][value="' + answers[i] + '"]').check();
  await page.locator('#v2-academy-exam-area button[type="submit"]').click();
  await expect(page.locator('#v2-starter-equipment')).toBeVisible();
  await page.locator('#v2-starter-equipment').click();
  await expect(page.locator('[data-gear="Armor"]')).toBeVisible();
  await page.evaluate(() => showView('dashboard'));
  await expect(page.locator('#view-dashboard')).toHaveClass(/active/);
}

test('human account can enter the game, study, complete an event, use the shop, and view profile data', async ({ page }) => {
  await mockAccountService(page, 'human_smoke');
  await createCharacterAndBranch(page, { name: 'Aster', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);

  const character = await page.evaluate(() => ({
    name: state.character.name,
    race: state.character.race,
    branch: state.character.branch,
    commander: state.character.commander?.name,
    letter: state.character.commanderLetter?.body
  }));
  expect(character.name).toBe('Aster');
  expect(character.race).toBe('Human');
  expect(character.branch).toBe('Terrafort Legion');
  expect(character.commander).toBeTruthy();
  expect(character.letter).toContain('Terrafort Legion');

  await page.locator('#mainNav [data-view="study"]').click();
  await expect(page.locator('#studyModuleList')).toContainText('Joint Command Principles');
  await page.locator('#studyModuleList [data-study-reviewed]').first().click();
  await expect(page.locator('#studyProgressCount')).toContainText('1 / 5 lessons reviewed');

  await page.locator('#mainNav [data-view="achievements"]').click();
  await expect(page.locator('#gc-achievement-grid .gc-achievement')).toHaveCount(100);
  await expect(page.locator('#gc-event-calendar')).toContainText('2 active celebrations');

  const fathersCard = page.locator('.gc-calendar-event').filter({ has: page.locator('#gc-event-difficulty-fathers-2026') });
  await page.locator('#gc-event-difficulty-fathers-2026').selectOption('Easy');
  await fathersCard.getByRole('button', { name: 'Confirm event difficulty' }).click();
  await page.evaluate(() => {
    startBattle();
    battle.enemyHp = 1;
    playerAction('strike');
    showView('achievements');
    gcRenderEvents();
  });
  await page.locator('.gc-calendar-event').filter({ hasText: 'Guardians’ Day' }).getByRole('button', { name: 'Claim event rewards' }).click();
  expect(await page.evaluate(() => state.inventory.filter(x => x.eventItem).length)).toBe(5);

  await page.evaluate(() => { state.coins = 5000; gcRenderEconomy(); });
  await expect(page.locator('#gc-shop-content')).toContainText('Concordant Longsword');
  await expect(page.locator('#gc-shop-content')).toContainText('Fieldstride Boots');
  await page.evaluate(() => {
    gcBuyGear('sword_human');
    gcBuyPet('pet_wisp');
    state.character.rank = 30;
    state.coins = 5000;
    window.prompt = () => 'Aster Guard';
    gcCreateClan();
  });
  const purchases = await page.evaluate(() => ({
    gear: state.inventory.some(x => x.gearId === 'sword_human'),
    pet: state.pets.includes('pet_wisp'),
    clan: state.clan
  }));
  expect(purchases.gear).toBe(true);
  expect(purchases.pet).toBe(true);
  expect(purchases.clan).toBe('Aster Guard');

  await page.evaluate(async () => { await renderProfile(); });
  await expect(page.locator('#profileProgress')).toContainText('Aster Guard');
  const commander = await page.evaluate(() => state.character.commander.name);
  await expect(page.locator('#profileProgress')).toContainText(commander);

  await page.evaluate(() => {
    state.stats.wins = 1;
    gcClaimAchievement(89);
  });
  await page.evaluate(async () => { await renderProfile(); });
  await expect(page.locator('#profileAchievements')).toContainText('Tactical Mind');
  await page.locator('#mainNav [data-view="quests"]').click();
  await page.evaluate(() => {
    state.storyTierProgress.eclipse = { chapters: ['aether','verdant','pyra','tide','sky','umbra','frost'], completed: true, finalBattleWon: true };
    state.finalBattleWon = true;
    gcRenderEndgame();
  });
  await expect(page.locator('#gc-endgame-panel')).toContainText('Peacekeeper Dispatches');
  await page.locator('#gc-endgame-panel [data-endgame-id]').first().click();
  expect(await page.evaluate(() => state.endgameDispatchCount)).toBe(1);

  await page.evaluate(() => { window.confirm = () => true; showView('profile'); });
  await page.locator('#profileResetButton').click();
  await expect(page.locator('#gc-opening-step-form')).toBeVisible();
  expect(await page.evaluate(() => !!localStorage.getItem('gcSessionToken'))).toBe(true);
  expect(await page.evaluate(() => state.character.characterCreated)).toBe(false);
  await createCharacterAndBranch(page, { name: 'AsterAgain', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);
  await page.evaluate(() => showView('profile'));

  await page.locator('#profileDeleteButton').click();
  await expect(page.locator('#profileDeleteVerify')).toBeVisible();
  await page.locator('#profileDeletePassword').fill('TestPassword123!');
  await page.locator('#profileConfirmDeleteButton').click();
  await expect(page.locator('#gc-auth')).toBeVisible();
});

test('Vanguard Corps is hidden from ordinary branch selection and uses its separate qualification pathway', async ({ page }) => {
  await mockAccountService(page, 'human_vanguard_smoke');
  await createCharacterAndBranch(page,{name:'Ember',kind:'Human',branch:'terrafort'});
  await expect(page.locator('[data-branch="vanguard"]')).toHaveCount(0);
  await finishWelcomeAndTutorial(page);
  await page.locator('#mainNav [data-view="v2systems"]').click();
  await expect(page.locator('#view-v2systems')).toHaveClass(/active/);
  await page.locator('[data-v2-tab="corps"]').click();
  await expect(page.getByRole('heading', { name: 'Qualification pathway' })).toBeVisible();
  await expect(page.locator('#v2-practice')).toBeEnabled();
  await expect(page.locator('#v2-official')).toBeDisabled();
  await page.locator('#v2-practice').click();
  await expect(page.locator('#v2-exam-area form')).toBeVisible();
  const practiceAnswers = await page.evaluate(() => window.gcV2TestAnswers());
  for (let i = 0; i < practiceAnswers.length; i++) await page.locator('input[name="q' + i + '"][value="' + practiceAnswers[i] + '"]').check();
  await page.locator('#v2-exam-area form button[type="submit"]').click();
  await expect(page.locator('#v2-exam-area .gc-v2-result')).toContainText('Assessment passed');
  await expect(page.locator('#v2-official')).toBeEnabled();
  await page.locator('#v2-official').click();
  await expect(page.locator('#v2-exam-area form')).toBeVisible();
  const officialAnswers = await page.evaluate(() => window.gcV2TestAnswers());
  expect(officialAnswers).toHaveLength(20);
  for (let i = 0; i < officialAnswers.length; i++) await page.locator('input[name="q' + i + '"][value="' + officialAnswers[i] + '"]').check();
  await page.locator('#v2-exam-area form button[type="submit"]').click();
  await expect(page.locator('#v2-exam-area .gc-v2-result')).toContainText('Assessment passed');
  const character = await page.evaluate(() => ({ race: state.character.race, species: state.character.species, branch: state.character.branchId }));
  expect(character).toEqual({ race: 'Human', species: 'human', branch: 'terrafort' });
});

test('Vanguard Corps qualification disappears after two failed official attempts', async ({ page }) => {
  await mockAccountService(page, 'vanguardlockout');
  await createCharacterAndBranch(page, { name: 'Ashen', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);
  await page.locator('#mainNav [data-view="v2systems"]').click();
  await page.locator('[data-v2-tab="corps"]').click();
  await page.locator('#v2-practice').click();
  await expect(page.locator('#v2-exam-area form')).toBeVisible();
  const practiceAnswers = await page.evaluate(() => window.gcV2TestAnswers());
  for (let i = 0; i < practiceAnswers.length; i++) await page.locator('input[name="q' + i + '"][value="0"]').check();
  await page.locator('#v2-exam-area form button[type="submit"]').click();
  await expect(page.locator('#v2-official')).toBeEnabled();

  for (let attempt = 0; attempt < 2; attempt++) {
    await page.locator('#v2-official').click();
    await expect(page.locator('#v2-exam-area form')).toBeVisible();
    const answers = await page.evaluate(() => window.gcV2TestAnswers());
    expect(answers).toHaveLength(20);
    for (let i = 0; i < answers.length; i++) await page.locator('input[name="q' + i + '"][value="1"]').check();
    await page.locator('#v2-exam-area form button[type="submit"]').click();
    if (attempt === 0) {
      await expect(page.locator('#v2-exam-area .gc-v2-result')).toContainText('Assessment not passed');
      await expect(page.locator('#v2-official')).toBeEnabled();
    } else {
      await expect(page.locator('[data-v2-tab="corps"]')).toHaveCount(0);
    }
  }
  await expect(page.locator('[data-v2-tab="corps"]')).toHaveCount(0);
  const status = await page.evaluate(() => ({ attempts: state.version2.corps.officialAttempts, lockedOut: state.version2.corps.lockedOut }));
  expect(status).toEqual({ attempts: 2, lockedOut: true });
});

test('branch academy applies commander-specific feedback and restores approval after graduation', async ({ page }) => {
  await mockAccountService(page, 'academy_commander');
  await createCharacterAndBranch(page, { name: 'Aster', kind: 'Human', branch: 'terrafort' });
  await page.locator('#gc-commander-continue').click();
  await page.locator('#gc-tutorial-no').click();
  await expect(page.locator('#view-v2systems')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'Terrafort War College' })).toBeVisible();
  for (let i = 0; i < 10; i++) await page.locator('[data-lesson="' + i + '"]').check();
  await page.locator('#v2-academy-exam').click();
  await expect(page.locator('#v2-academy-exam-area form')).toBeVisible();
  const wrongAnswers = await page.evaluate(() => window.gcV2TestAnswers());
  for (let i = 0; i < wrongAnswers.length; i++) await page.locator('input[name="q' + i + '"][value="1"]').check();
  await page.locator('#v2-academy-exam-area form button[type="submit"]').click();
  await expect(page.locator('#v2-academy-exam-area .gc-v2-result')).toContainText('Assessment not passed');
  const style = await page.evaluate(() => state.version2.academy.commanderStyle);
  const feedback = {Friendly:'extra coaching',Balanced:'stronger plan',Strict:'disciplined revision',Demanding:'exceptional preparation'};
  await expect(page.locator('#v2-academy-exam-area .gc-v2-note')).toContainText(feedback[style]);
  await expect(page.locator('.gc-v2-approval')).toContainText('90%');

  await page.locator('#v2-academy-exam').click();
  await expect(page.locator('#v2-academy-exam-area form')).toBeVisible();
  const correctAnswers = await page.evaluate(() => window.gcV2TestAnswers());
  for (let i = 0; i < correctAnswers.length; i++) await page.locator('input[name="q' + i + '"][value="0"]').check();
  await page.locator('#v2-academy-exam-area form button[type="submit"]').click();
  await expect(page.locator('#v2-starter-equipment')).toBeVisible();
  await expect(page.locator('.gc-v2-approval')).toContainText('100%');
});

test('rank gates, hidden relics, hard-mode survival, and presentation controls behave correctly', async ({ page }) => {
  await mockAccountService(page, 'systems_smoke');
  await createCharacterAndBranch(page, { name: 'Sentinel', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);

  await page.evaluate(() => {
    state.character.rank = 50;
    discoverPlace('verdant', 3);
  });
  expect(await page.evaluate(() => state.discovered.includes('verdant:3'))).toBe(false);

  await page.evaluate(() => {
    state.character.rank = 41;
    discoverPlace('verdant', 3);
  });
  expect(await page.evaluate(() => state.secretItems.includes('Verdant Sigil'))).toBe(true);
  await page.locator('#mainNav [data-view="quests"]').click();
  await expect(page.locator('#gc-secret-missions')).toContainText('The Rootbound Door');
  await expect(page.locator('#gc-campaign-panel')).toContainText('Wayfarer Chronicle');

  const survival = await page.evaluate(() => {
    state.storyTier = 'wayfarer';
    state.coins = 1000;
    state.hunger = 50;
    state.health = 80;
    gcFeed();
    const easy = { coins: state.coins, hunger: state.hunger, health: state.health };
    state.storyTier = 'eclipse';
    gcFeed();
    gcTreat();
    return { easy, hard: { coins: state.coins, hunger: state.hunger, health: state.health } };
  });
  expect(survival.easy).toEqual({ coins: 1000, hunger: 50, health: 80 });
  expect(survival.hard.coins).toBe(940);
  expect(survival.hard.hunger).toBe(95);
  expect(survival.hard.health).toBe(100);

  await page.evaluate(() => showView('settings'));
  await page.locator('#gc-effects-toggle').click();
  await expect(page.locator('body')).toHaveClass(/gc-effects-off/);
  await expect(page.locator('#gc-effects-toggle')).toHaveAttribute('aria-pressed','false');
  await page.locator('#gc-effects-toggle').click();
  await expect(page.locator('body')).not.toHaveClass(/gc-effects-off/);
  await page.locator('#gc-audio-toggle').click();
  await expect(page.locator('#gc-audio-toggle')).toHaveAttribute('aria-pressed','true');
  await page.locator('#gc-audio-toggle').click();
  await expect(page.locator('#gc-audio-toggle')).toHaveAttribute('aria-pressed','false');
});


const sampleStaffUsers = [
  { id: 'player-1', username: 'PlayerOne', email: 'player@example.test', role: 'player', banned: false, restriction: null },
  { id: 'mod-1', username: 'ModOne', email: 'mod@example.test', role: 'moderator', banned: false, restriction: null },
  { id: 'admin-2', username: 'AdminTwo', email: 'admin2@example.test', role: 'admin', banned: false, restriction: null }
];

test('administrator sees staff controls but moderators cannot target staff or assign roles', async ({ page }) => {
  await mockAccountService(page, 'operations_lead', 'admin', sampleStaffUsers);
  await createCharacterAndBranch(page, { name: 'Warden', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);
  await page.evaluate(async () => { showView('command'); await loadStaffPanel(); });
  const panel = page.locator('#gc-staff-panel');
  await expect(panel).toContainText('PlayerOne');
  await expect(panel).toContainText('ModOne');
  const playerRow = panel.locator('.gc-staff-row').filter({ hasText: 'PlayerOne' });
  for (const action of ['.gc-kick', '.gc-ban', '.gc-timeban', '.gc-timeout', '.gc-role-action']) await expect(playerRow.locator(action)).toBeVisible();
  const moderatorRow = panel.locator('.gc-staff-row').filter({ hasText: 'ModOne' });
  await expect(moderatorRow.locator('.gc-kick')).toBeVisible();
  await expect(moderatorRow.locator('.gc-role-action')).toBeVisible();
  const adminRow = panel.locator('.gc-staff-row').filter({ hasText: 'AdminTwo' });
  await expect(adminRow.locator('.gc-staff-actions button')).toHaveCount(0);
});

test('moderator can act on players but has no role or other-staff controls', async ({ page }) => {
  await mockAccountService(page, 'community_guard', 'moderator', sampleStaffUsers);
  await createCharacterAndBranch(page, { name: 'SentinelTwo', kind: 'Human', branch: 'naval' });
  await finishWelcomeAndTutorial(page);
  await page.evaluate(async () => { showView('command'); await loadStaffPanel(); });
  const panel = page.locator('#gc-staff-panel');
  const playerRow = panel.locator('.gc-staff-row').filter({ hasText: 'PlayerOne' });
  for (const action of ['.gc-kick', '.gc-ban', '.gc-timeban', '.gc-timeout']) await expect(playerRow.locator(action)).toBeVisible();
  await expect(playerRow.locator('.gc-role-action')).toHaveCount(0);
  const moderatorRow = panel.locator('.gc-staff-row').filter({ hasText: 'ModOne' });
  await expect(moderatorRow.locator('.gc-staff-actions button')).toHaveCount(0);
  const adminRow = panel.locator('.gc-staff-row').filter({ hasText: 'AdminTwo' });
  await expect(adminRow.locator('.gc-staff-actions button')).toHaveCount(0);
  await expect(panel.locator('.gc-role-action')).toHaveCount(0);
});


test('Glaciera final battle gates the Eclipse ending and unlocks dispatches only after victory', async ({ page }) => {
  await mockAccountService(page, 'finalbattle_smoke');
  await createCharacterAndBranch(page, { name: 'Concordant', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);
  await page.evaluate(() => {
    state.character.rank = 10;
    state.storyTier = 'eclipse';
    state.discovered = [...new Set([...state.discovered, 'frost:0'])];
    state.storyTierProgress.eclipse = { chapters: ['aether','verdant','pyra','tide','sky','umbra'], completed: false };
    gcRenderCampaign();
    gcRenderEndgame();
  });
  await page.locator('#mainNav [data-view="quests"]').click();
  await expect(page.locator('#gc-final-battle-panel')).toContainText('Begin the final battle');
  await expect(page.locator('#gc-endgame-panel')).toContainText('Final battle victory required');
  await page.locator('#gc-final-battle-panel').getByRole('button', { name: 'Begin the final battle' }).click();
  await expect(page.locator('#gc-final-battle-panel')).toContainText('Umbral Vanguard');
  await page.evaluate(() => {
    for (let wave = 0; wave < 5; wave++) {
      state.finalBattle.playerHp = 100;
      state.finalBattle.enemyHp = 1;
      gcFinalBattleAction('strike');
    }
  });
  await expect(page.locator('#gc-final-battle-panel')).toContainText('Eclipse Sovereign has fallen');
  await expect(page.locator('#gc-endgame-panel')).toContainText('Peacekeeper Dispatches');
  const result = await page.evaluate(() => ({
    won: state.storyTierProgress.eclipse.finalBattleWon,
    completed: state.storyTierProgress.eclipse.completed,
    chapters: state.storyTierProgress.eclipse.chapters.length,
    wins: state.stats.wins
  }));
  expect(result).toEqual({ won: true, completed: true, chapters: 7, wins: 1 });
});

test('profile cosmetics, clan identity, and online world-event teams are available', async ({ page }) => {
  await mockAccountService(page, 'cosmetics_smoke');
  await createCharacterAndBranch(page, { name: 'Cinder', kind: 'Human', branch: 'terrafort' });
  await finishWelcomeAndTutorial(page);
  await page.evaluate(() => {
    state.coins = 5000;
    state.character.rank = 30;
    window.prompt = (message, current) => message.includes('clan (') ? 'Cinder Guard' : message.includes('motto') ? 'Together we stand' : message.includes('tag') ? 'CGRD' : '#336699';
    gcCreateClan();
    gcCustomizeClan();
  });
  await page.evaluate(() => showView('profile'));
  await page.locator('#gc-avatar-choice').selectOption('🐉');
  await page.locator('#gc-border-choice').selectOption('gold');
  await page.locator('#gc-avatar-upload').setInputFiles({ name: 'commander.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S3sAAAAASUVORK5CYII=', 'base64') });
  await expect(page.locator('#toast')).toContainText('Profile picture updated');
  const profile = await page.evaluate(() => ({
    avatar: state.profileCosmetics.avatar,
    border: state.profileCosmetics.border,
    clan: state.clan,
    tag: state.clanProfile.tag,
    motto: state.clanProfile.motto,
    hasImage: state.profileCosmetics.image?.startsWith('data:image/png;base64,')
  }));
  expect(profile).toEqual({ avatar: '🐉', border: 'gold', clan: 'Cinder Guard', tag: 'CGRD', motto: 'Together we stand', hasImage: true });
  await page.locator('#mainNav [data-view="achievements"]').click();
  const join = page.locator('#gc-world-alliance-panel [data-world-event]').first();
  await expect(join).toBeVisible();
  await join.click();
  await expect(page.locator('#gc-world-alliance-status')).toContainText('1/10 players');
});
