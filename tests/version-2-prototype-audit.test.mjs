import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const source = readFileSync('world3d.js', 'utf8');
const styles = readFileSync('styles.css', 'utf8');

for (const id of ['field3d', 'gc3d-canvas', 'gc3d-health-bar', 'gc3d-objective', 'gc3d-interaction', 'gc3d-dialogue', 'gc3d-error']) {
  assert.ok(html.includes(id), `Missing Version 2 UI element: ${id}`);
}
assert.ok(html.includes('https://cdn.babylonjs.com/babylon.js'), 'Babylon.js CDN loader is missing');
assert.ok(html.includes('world3d.js'), '3D prototype script is not included');
assert.ok(source.includes('BABYLON.ArcRotateCamera'), 'Third-person camera is missing');
assert.ok(source.includes("keys.has('KeyW')") && source.includes("keys.has('KeyA')"), 'WASD movement is missing');
assert.ok(source.includes("e.code==='KeyE'") && source.includes("e.code==='KeyQ'"), 'Interaction or ability control is missing');
assert.ok(source.includes('createHumanoid') && source.includes('ScoutElowen'), 'Character and NPC prototype are missing');
assert.ok(source.includes('supplyCache') && source.includes('frontierSentinel'), 'Chest or enemy prototype is missing');
assert.ok(source.includes('gc3dPrototypeProgress'), 'Prototype save key is missing');
assert.ok(styles.includes('.gc3d-stage') && styles.includes('#gc3d-canvas'), '3D stage styling is missing');

console.log('Version 2 prototype static audit passed.');

const v2 = readFileSync('version2.js', 'utf8');
for (const feature of ['CREATURES=', 'SPECIALTIES=', 'BANNER_COLORS=', 'RARITIES=', 'ACADEMY_LESSONS=', 'EXAM_QUESTIONS=', 'function generateGear', 'function renderMissions', 'function renderWorld', 'function renderEvents', 'function renderAchievements', 'window.gcV2Show']) {
  assert.ok(v2.includes(feature), `Missing Version 2 system: ${feature}`);
}
assert.ok(v2.includes('practiceAttempts>=3'), 'Vanguard practice attempt limit is missing');
assert.ok(v2.includes('officialAttempts>=2'), 'Vanguard official attempt limit is missing');
assert.ok(v2.includes('percent>=90'), 'Vanguard official pass threshold is missing');
assert.ok(v2.includes('percent>=80'), 'Academy pass threshold is missing');
assert.ok(v2.includes('10_000_000_000_000'), 'Power ceiling is missing');
assert.ok(v2.includes('gcV2Save'), 'Version 2 save bridge is missing');
console.log('Version 2 progression systems audit passed.');

const gameSource = readFileSync('game.js', 'utf8');
assert.ok(gameSource.includes("BRANCH_OPTIONS.filter(b=>!b.exam)"), 'Vanguard Corps must be hidden from ordinary branch selection');
assert.ok(v2.includes("window.gcV2RequireAcademy"), 'Mandatory academy onboarding entry point is missing');
assert.ok(v2.includes("data.academy.required&&!data.academy.graduated"), 'Academy navigation gate is missing');
assert.ok(v2.includes("type==='official'?20:10"), 'Official exam must contain 20 questions');
assert.ok(v2.includes("data-exit-exam"), 'Examination exit control is missing');
assert.ok(v2.includes("field-trial-verdant-frontier"), 'Playable field mission progression link is missing');
console.log('Version 2 academy and branch qualification audit passed.');
