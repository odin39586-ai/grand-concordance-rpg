import { test, expect } from '@playwright/test';

test('Version 2 third-person field screen is reachable after signing in and entering the game', async ({ page }) => {
  const username = 'version2-field-smoke';
  const user = { id: 'test-version2-field-smoke', username, email: username + '@example.test', role: 'player', createdAt: '2026-01-01T00:00:00.000Z' };
  let cloudSave = null;
  let activeExamType = null;
  const examProgress = {practiceAttempts:0,practicePassed:false,officialAttempts:0,officialPassed:false,lockedOut:false,academyAttempts:0,academyGraduated:false,commanderApproval:100};
  await page.route('https://gc-rpg.grandconcordance.workers.dev/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      'access-control-allow-origin': 'http://127.0.0.1:4173',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers': 'authorization,content-type'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    let body = {};
    try { body = request.postDataJSON() || {}; } catch {}
    let data = { ok: true };
    if (url.pathname === '/api/register' || url.pathname === '/api/login') data = { ok: true, token: 'mock-version2-token', user };
    else if (url.pathname === '/api/me') data = { ok: true, user };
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
    else if (url.pathname === '/api/leaderboards') data = { ok: true, totalPlayers: 1, players: [], worldLeaders: [], branchLeaders: [] };
    else if (url.pathname === '/api/world-events') data = { ok: true, rooms: [] };
    else if (url.pathname === '/api/profile') data = { ok: true, user, save: { exists: !!cloudSave, updatedAt: null } };
    return route.fulfill({ status: 200, contentType: 'application/json', headers, body: JSON.stringify(data) });
  });

  page.on('pageerror', error => console.log('BROWSER PAGE ERROR:', JSON.stringify({ name: error.name, message: error.message, stack: error.stack, own: Object.getOwnPropertyNames(error) })));
  page.on('console', message => { if (message.type() === 'error') console.log('BROWSER CONSOLE ERROR:', message.text(), JSON.stringify(message.location())); });
  await page.addInitScript(() => { window.__GC_V2_TEST_MODE__ = true; window.addEventListener('error', e => console.log('WINDOW ERROR:', e.message, e.filename, e.lineno, e.colno, e.error?.stack)); });
  await page.goto('/');
  await expect(page.locator('#gc-auth')).toBeVisible();
  await page.locator('#gc-username').fill(username);
  await page.locator('#gc-email').fill(username + '@example.test');
  await page.locator('#gc-password').fill('TestPassword123!');
  await page.locator('#gc-submit').click();
  await expect(page.locator('#gc-character-form')).toBeVisible();
  await page.locator('#gc-character-form input[name="name"]').fill('Aster');
  await page.locator('#gc-character-kind').selectOption('Creature');
  await page.locator('#gc-creature-species').selectOption('dragon');
  await page.getByRole('button', { name: 'Save character and continue' }).click();
  await expect(page.locator('#gc-branch-choice')).toBeVisible();
  await page.locator('[data-branch="terrafort"]').click();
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

  const entry = page.locator('#mainNav [data-view="field3d"]');
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(page.locator('#view-field3d')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'The Verdant Frontier' })).toBeVisible();
  await expect(page.locator('#gc3d-canvas')).toBeVisible();
  await expect(page.locator('#gc3d-objective')).toBeVisible();
  await expect(page.locator('.gc3d-controls')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.gcV2ModuleLoaded === true), { timeout: 10000 }).toBe(true);
  await expect.poll(() => page.evaluate(() => window.gc3dPlayer?.metadata?.avatarType), { timeout: 10000 }).toBe('dragon');
  await expect(page.locator('#mainNav [data-view="v2systems"]')).toBeVisible();
  await page.locator('#mainNav [data-view="v2systems"]').click();
  await expect(page.locator('#view-v2systems')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'The Concordance Expansion' })).toBeVisible();
  await page.locator('[data-v2-tab="character"]').click();
  await page.locator('#v2-name').fill('Aster Vale');
  await page.locator('#v2-banner-color').selectOption('Emerald');
  await page.locator('#v2-banner-insignia').selectOption('Phoenix');
  await page.locator('#v2-save-character').click();
  const savedV2 = await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).version2);
  expect(savedV2.character.name).toBe('Aster Vale');
  expect(savedV2.character.banner.color).toBe('Emerald');
  await expect(page.locator('#playerBannerChip')).toContainText('Emerald');
  expect(savedV2.character.banner.insignia).toBe('Phoenix');
  const specialtyEffects = await page.evaluate(() => window.gcV2GetSpecialtyEffects());
  expect(specialtyEffects.abilityDamage).toBeCloseTo(0.12);
  await expect.poll(() => page.evaluate(() => window.gc3dPlayerVisual?.banner?.color)).toBe('Emerald');
  await page.locator('[data-v2-tab="equipment"]').click();
  await expect(page.locator('.gc-v2-gear-icon').first()).toBeVisible();
  await expect(page.locator('.gc-v2-gear-detail h3').first()).not.toContainText('human-');
  await page.locator('[data-v2-tab="corps"]').click();
  await expect(page.getByRole('heading', { name: 'Qualification pathway' })).toBeVisible();
  await expect(page.locator('#v2-official')).toBeDisabled();
  await page.locator('#mainNav [data-view="field3d"]').click();
  await expect(page.locator('#view-field3d')).toHaveClass(/active/);
  await expect(page.locator('#gc3d-loading')).toBeHidden({ timeout: 20000 });
  await expect(page.locator('#gc3d-error')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.gc3dPrototypeReady === true), { timeout: 20000 }).toBe(true);
  await page.evaluate(() => {
    window.gc3dPlayer.position.set(4,0,7);
  });
  await expect(page.locator('#gc3d-interaction')).toBeVisible();
  await page.locator('#gc3d-interaction').click();
  await expect(page.locator('#gc3d-dialogue')).toBeVisible();
  await expect(page.locator('#gc3d-dialogue-title')).toHaveText('Scout Elowen');
  await page.locator('#gc3d-dialogue-close').click();
  await page.evaluate(() => {
    window.gc3dPlayer.position.set(8,0,20);
  });
  await expect(page.locator('#gc3d-interaction')).toBeVisible();
  await page.locator('#gc3d-interaction').click();
  await expect(page.locator('#gc3d-dialogue')).toBeVisible();
  await expect(page.locator('#gc3d-dialogue-title')).toHaveText('Supply cache secured');
  const savedField = await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.progression.fieldTrial);
  expect(savedField).toMatchObject({npcMet:true,chestOpened:true,enemyDefeated:false});
  await page.locator('#gc3d-dialogue-close').click();

  await page.evaluate(() => {
    const enemy = window.gc3dEnemy.position;
    window.gc3dPlayer.position.set(enemy.x,0,enemy.z);
  });
  await expect(page.locator('#gc3d-interaction')).toBeVisible();
  for (let hit = 0; hit < 3; hit++) {
    await page.locator('#gc3d-interaction').click();
    if (hit < 2) await page.waitForTimeout(1900);
  }
  await expect(page.locator('#gc3d-completion')).toBeVisible();
  await expect(page.locator('#gc3d-completion-title')).toHaveText('Mission complete');
  await expect(page.locator('#gc3d-completion-rewards')).toContainText('+3 Wood');
  await expect(page.locator('#gc3d-completion-rewards')).toContainText('+2 Stone');
  await expect(page.locator('#gc3d-completion-rewards')).toContainText('+1 Essence');
  const completionSave = await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).version2.progression);
  expect(completionSave.completedMissions).toContain('field-trial-verdant-frontier');
  expect(completionSave.materials).toMatchObject({wood:3,stone:2,essence:1});
  await page.locator('#gc3d-completion-close').click();
  await page.locator('#mainNav [data-view="v2systems"]').click();
  await page.locator('[data-v2-tab="equipment"]').click();
  await expect(page.locator('.gc-v2-upgrade-action button').first()).toBeEnabled();
  const upgradeId = await page.locator('.gc-v2-upgrade-action button').first().getAttribute('data-upgrade');
  await page.locator('.gc-v2-upgrade-action button').first().click();
  const upgradedSave = await page.evaluate(() => JSON.parse(localStorage.getItem('grandConcordanceSave')).version2);
  expect(upgradedSave.equipment.upgrades[upgradeId]).toBe(1);
  expect(upgradedSave.progression.materials).toMatchObject({wood:1,stone:1,essence:1});
});
