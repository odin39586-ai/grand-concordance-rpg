import { V2_JOB_MOVESETS, V2_CHARACTER_JOBS, v2JobMoves, normalizeV2CharacterSave } from '../worker/src/v2-character-jobs.js';
import assert from 'node:assert/strict';
import { V2_EXAM_BANK, V2_ACADEMY_BANKS } from '../worker/src/v2-exams.js';
import { V2_WORLD_RANKS, V2_REALM_GATES, V2_RANK_PROMOTION_REWARDS, getV2RealmUnlocks, getV2RankProgress, xpRequiredForWorldRank } from '../worker/src/v2-ranks.js';
import { V2_SEASON_SHOP, V2_CRAFT_RECIPES } from '../worker/src/v2-world.js';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const source = readFileSync('world3d.js', 'utf8');
const source2d = readFileSync('world2d.js', 'utf8');
const styles = readFileSync('styles.css', 'utf8');
const worldContent = readFileSync('version2-content.js', 'utf8');

for (const id of ['field2d', 'gc2d-canvas', 'gc2d-health-bar', 'gc2d-objective', 'gc2d-sigil-count', 'gc2d-dialogue', 'gc2d-completion', 'gc2d-realm-select', 'gc2d-mission-select', 'gc2d-mission-journal', 'gc2d-mission-steps', 'gc2d-step-label', 'gc2d-server-sync']) {
  assert.ok(html.includes(id), `Missing Version 2 2D UI element: ${id}`);
}
assert.ok(html.includes('world2d.js'), '2D adventure script is not included');
assert.equal(html.includes('https://cdn.babylonjs.com/babylon.js'), false, 'The 2D game entry must not load the 3D engine');
assert.ok(html.includes('world3d.js') && html.includes('id="view-field3d"'), 'The optional 3D showcase must remain in its own separate view, outside the 2D gameplay canvas');
assert.ok(source.includes('const PREVIEW_ONLY=true') && source.includes('if(PREVIEW_ONLY)'), 'The 3D showcase must run as a non-gameplay preview and must not replace the 2D game loop');
assert.ok(source2d.includes('requestAnimationFrame(frame)') && source2d.includes('getContext(\'2d\')'), '2D canvas game loop is missing');
assert.ok(source2d.includes('function attack()') && source2d.includes('attackMove=move'), '2D real-time combat and authored guardian attack implementation is missing');
assert.ok(source2d.includes('data-move') && source2d.includes('gc2d-touch-attack'), 'Touch controls are missing');
assert.ok(source2d.includes('function setRealm') && source2d.includes('palettes'), 'Seven-realm palette switching is missing');
assert.ok(['terra','naval','aerial','sky'].every(id=>source2d.includes("branch.includes('"+id+"')")) && source2d.includes("return 'vanguard'"), 'Distinct branch combat identities are missing');
assert.ok(source2d.includes('abilityPower') && source2d.includes('damageReduction') && source2d.includes('healthRegen'), 'Character specialty combat effects are missing');
assert.ok(source2d.includes('function populateMissions') && source2d.includes('missionsForRealm'), 'Authored realm mission selection is missing');
assert.ok(source2d.includes('function completeMission') && source2d.includes('state.missionStep===4'), 'Playable mission objective progression is missing');
assert.ok(source2d.includes("$('gc2d-mission-steps').innerHTML") && source2d.includes("mission.objectives"), 'Live authored quest journal is missing');
assert.ok(styles.includes('.gc2d-mission-journal') && styles.includes('.gc2d-mission-journal li.current'), 'Quest journal progress styling is missing');
assert.ok(source2d.includes('gcV2GetCoopPlayers') && source2d.includes('lastCoopSent>100'), '2D live co-op presence sync is missing');
assert.ok(source2d.includes('viewportWidth*2.2') && source2d.includes('ctx.translate(-state.cameraX,-state.cameraY)'), 'Scrollable camera-following realm maps are missing');
assert.ok(source2d.includes('function realmHazards') && ['ward','grove','lava','current','gust','rift','ice'].every(k=>source2d.includes("kind:'"+k+"'")), 'Unique realm traversal hazards are missing');
assert.ok(source2d.includes('function drawRealmLandmark') && source2d.includes('activeRealm().boss'), 'Realm-specific map landmarks or boss identity are missing');
assert.ok(source2d.includes('const stride=moving?') && source2d.includes('state.moving=!!(dx||dy)'), 'Animated player movement is missing');
assert.ok(source2d.includes("pose==='run'") && source2d.includes("pose==='attack'") && source2d.includes("pose==='dodge'") && source2d.includes("pose==='hit'"), 'Player idle/run/attack/dodge/hit animation states are missing');
assert.ok(source2d.includes("state.missionId.endsWith('-03')") && source2d.includes('e.enraged'), 'Third-mission boss phase system is missing');
assert.ok(source2d.includes('function drawBiomeProp') && ['pyra','tide','sky','umbra','frost','aether'].every(id => source2d.includes("state.realm==='"+id+"'")), 'Distinct realm environmental silhouettes are missing');
assert.ok(styles.includes('.gc2d-stage') && styles.includes('.gc2d-mobile-controls'), '2D field and mobile control styles are missing');
assert.ok(source.includes('BABYLON.ArcRotateCamera'), 'Third-person camera is missing');
assert.match(source, /lastHeal\s*=\s*0/, 'Healing specialty timer must be initialized before the render loop');
assert.ok(source.includes('performance.now()-lastHeal>5000'), 'Healing specialty regeneration timer is missing');
assert.ok(source.includes('enemyWindupUntil') && source.includes('enemyAttackReadyAt'), 'Sentinel attack wind-up and cooldown state are missing');
assert.ok(source.includes('sentinel-attack-warning') && source.includes('evade now'), 'Sentinel attacks must telegraph an opportunity to evade');
assert.ok(source.includes('evaded the sentinel'), 'Successful evasion feedback is missing');
assert.ok(source.includes("keys.has('KeyW')") && source.includes("keys.has('KeyA')"), 'WASD movement is missing');
assert.ok(source.includes("e.code==='KeyE'") && source.includes("e.code==='KeyQ'"), 'Interaction or ability control is missing');
assert.ok(source.includes('createHumanoid') && source.includes('ScoutElowen'), 'Character and NPC prototype are missing');
assert.ok(source.includes('supplyCache') && source.includes('frontierSentinel'), 'Chest or enemy prototype is missing');
assert.ok(source.includes('gc3dPrototypeProgress'), 'Prototype save key is missing');
assert.ok(source.includes('gc3d-completion') && source.includes('gcV2CompleteFieldMission'), '3D mission completion report is missing');
assert.ok(styles.includes('.gc3d-stage') && styles.includes('#gc3d-canvas'), '3D stage styling is missing');

console.log('Version 2 prototype static audit passed.');

const v2 = readFileSync('version2.js', 'utf8');
assert.ok(v2.includes("['banners','Banners & Collection']") && v2.includes('function renderBanners') && v2.includes('/api/v3/banners/exchange'), 'Player-facing banner hall, collection and Diamond exchange are missing');
const phaseUiSource = readFileSync('game.js', 'utf8');
assert.ok(phaseUiSource.includes('/api/v3/transport/repair') && phaseUiSource.includes('/api/v3/transport/crew/assign') && phaseUiSource.includes('/api/v3/transport/crew/remove'), 'Vehicle maintenance and companion crew controls are missing');
assert.ok(phaseUiSource.includes('/api/v3/guilds/invitations/respond') && phaseUiSource.includes('/api/v3/guilds/workshop/contribute') && phaseUiSource.includes('/api/v3/guilds/messages/send') && phaseUiSource.includes('/api/v3/guilds/alliance/propose'), 'Guild invitations, workshops, chat and alliances are not exposed in the player UI');
assert.ok(v2.includes('/api/v3/companions/assign') && v2.includes('MAIN CHARACTER PRESERVED'), 'Summoned characters must join companion slots without replacing the player-created main character');
const companionApiSource = readFileSync('worker/src/v3-companions-api.js', 'utf8');
assert.ok(companionApiSource.includes('mainCharacterPreserved:true') && companionApiSource.includes('![2,3].includes(slot)'), 'Companion assignment must explicitly preserve the main-character slot');
assert.ok(v2.includes('totalMissions') && v2.includes('realm.missions') && v2.includes('data-field-mission'), 'The mission board must derive and expose the full authored campaign count');
assert.ok(v2.includes('BASE_FACILITIES') && v2.includes('Command Hall') && v2.includes('Realm Gate'), 'Military base facility progression is missing');
assert.ok(v2.includes('window.gcV2GetBaseBonuses'), 'Military base passive gameplay bonuses are missing');
assert.ok(v2.includes('SERVER_RECIPES') && v2.includes('gcV2CraftAuthoredItem'), 'Server-owned equipment crafting UI is missing');
for (const recipeId of ['verdant-boughguard','pyraxis-heartforge-glaive','tidemarch-pearlward','skyrend-cloudstep-boots','umbral-nightglass-dagger','frostbound-titanplate']) assert.ok(v2.includes(recipeId), 'Missing expanded crafting recipe '+recipeId);
for (const recipeId of ['verdant-boughguard','pyraxis-heartforge-glaive','tidemarch-pearlward','skyrend-cloudstep-boots','umbral-nightglass-dagger','frostbound-titanplate']) assert.ok(V2_CRAFT_RECIPES[recipeId], 'Server is missing crafting recipe '+recipeId);
assert.ok(Object.keys(V2_CRAFT_RECIPES).length>=16, 'Server crafting catalog must contain at least sixteen authored recipes');
assert.ok(v2.includes('Whisperbough Wardenplate') && v2.includes('Titanwake Plate'), 'Expanded realm-forged crafting rewards are missing');
assert.ok(v2.includes('Tidemarch Expanse') && v2.includes('Skyrend Heights') && v2.includes('Frostbound Marches'), 'The seven realm names do not match the current world bible');
for (const feature of ['CREATURES=', 'SPECIALTIES=', 'BANNER_COLORS=', 'RARITIES=', 'ACADEMY_LESSONS=', 'function generateGear', 'function renderMissions', 'function renderWorld', 'function renderEvents', 'function renderAchievements', 'window.gcV2Show']) {
  assert.ok(v2.includes(feature), `Missing Version 2 system: ${feature}`);
}
const worker = readFileSync('worker/src/index.js', 'utf8');
const worldWorker = readFileSync('worker/src/v2-world.js', 'utf8');
const worldRoom = readFileSync('worker/src/world-room.js', 'utf8');
const worldEvents = readFileSync('worker/src/v2-world-events.js', 'utf8');
const achievements = readFileSync('worker/src/v2-achievements.js', 'utf8');
const wrangler = readFileSync('worker/wrangler.toml', 'utf8');
const schema = readFileSync('worker/schema.sql', 'utf8');
assert.ok(worker.includes('/api/v2/world/room/ticket') && worker.includes('/api/v2/world/room/connect') && worker.includes('v2_room_tickets') && worker.includes('allowedOrigins.includes(origin)'), 'Authenticated co-op room ticket endpoints or origin validation are missing');
assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS v2_room_tickets'), 'Single-use co-op ticket schema is missing');
assert.ok(v2.includes('gcV2JoinWorldRoom') && v2.includes('gcV2GetCoopPlayers') && v2.includes('gcV2LeaveWorldRoom'), 'Client co-op connection and roster bridge is missing');
assert.ok(worldRoom.includes('acceptWebSocket') && worldRoom.includes('player_state') && worldRoom.includes('player_action') && worldRoom.includes('getWebSockets'), 'Durable Object real-time co-op room is incomplete');
assert.ok(worldRoom.includes('initializeV2SharedWorldEvent') && worldRoom.includes('advanceV2SharedWorldEvent') && worldRoom.includes('shared_world_event_state'), 'Durable Object shared monthly event phase orchestration is missing');
assert.ok(worldEvents.includes('V2_WORLD_EVENT_PHASES') && worldEvents.includes('recordV2WorldEventContribution') && worldEvents.includes('getV2WorldEventContribution'), 'Shared event timed phases or contribution ledger is missing');
assert.ok(worker.includes('getV2WorldEventContribution') && worker.includes('world-event:') && worker.includes('eventRewardStatementIndex') && worker.includes('INSERT OR IGNORE INTO v2_mission_claims'), 'Shared event reward must be contribution-gated and idempotent per account');
assert.ok(source2d.includes('shared_world_event_state') && source2d.includes('Monthly event:'), '2D field must display synchronized shared event phase and contributor state');

assert.ok(wrangler.includes('name = "WORLD_ROOMS"') && wrangler.includes('class_name = "WorldRoom"') && wrangler.includes('new_sqlite_classes = ["WorldRoom"]'), 'Co-op Durable Object binding or migration is missing');
assert.ok(worldWorker.includes("'verdant-01':{realm:'verdant',minRank:1"), 'The starting Verdant Reach mission must be available to new commanders');
const examBank = readFileSync('worker/src/v2-exams.js', 'utf8');
const assetsIgnore = readFileSync('.assetsignore', 'utf8');
assert.ok(assetsIgnore.split('\n').includes('worker/'), 'Server-only Worker source must not be published as a static asset');
assert.ok(assetsIgnore.split('\n').includes('tests/'), 'Development tests must not be published as static assets');
assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS account_deletion_requests') && schema.includes('CREATE TABLE IF NOT EXISTS account_deletion_attempts'), 'Account deletion schema tables must remain valid');
assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS v2_exam_progress') && schema.includes('CREATE TABLE IF NOT EXISTS v2_exam_attempts'), 'Version 2 exam persistence schema is missing');
assert.ok(v2.includes('gcV2StartAuthoredMission') && v2.includes('gcV2AdvanceAuthoredMission') && v2.includes('attemptId'), 'Client mission attempt bridge is missing');
assert.ok(v2.includes("v2Request('/api/v2/exam/start'") && v2.includes("v2Request('/api/v2/exam/submit'"), 'Client must use authenticated server-side examination endpoints');
assert.ok(worker.includes('/api/v2/world/mission/start') && worker.includes('/api/v2/world/mission/objective') && worker.includes('minimumDelay') && worker.includes('![5,6].includes(attempt.stage)'), 'Ordered server-tracked mission attempts are missing');
assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS v2_mission_attempts'), 'Server mission attempt persistence schema is missing');
assert.ok(worker.includes('CREATE TABLE IF NOT EXISTS v2_mission_attempts'), 'Worker runtime must ensure mission attempt persistence exists');
assert.ok(worker.includes('/api/v2/world/base/claim') && worker.includes('/api/v2/world/base/upgrade') && worker.includes('v2_base_outposts'), 'Authenticated server-owned base transactions are missing');
const baseProgression=readFileSync('worker/src/v2-base-progression.js','utf8');
assert.ok(worker.includes('tierRanks') && worker.includes('realmRanks') && baseProgression.includes('UPGRADE_COSTS=Object.freeze') && baseProgression.includes('getV2OutpostUpgradeCost') && worker.includes('wood>=? AND stone>=? AND essence>=?'), 'Base rank gates or centralized level-scaled atomic material costs are missing');
assert.ok(schema.includes('level BETWEEN 1 AND 12'), 'Outpost schema must support all twelve facility levels');
const baseMigration=readFileSync('worker/migrations/0002_expand_base_levels.sql','utf8');
assert.ok(baseMigration.includes('CHECK(level BETWEEN 1 AND 8)') && baseMigration.includes('INSERT INTO v2_base_outposts_new'), 'Existing base records must be preserved by the level-eight D1 migration');
const advancedBaseMigration=readFileSync('worker/migrations/0010_expand_base_levels_twelve.sql','utf8');
assert.ok(advancedBaseMigration.includes('CHECK(level BETWEEN 1 AND 12)') && advancedBaseMigration.includes('MIN(level,12)') && advancedBaseMigration.includes('INSERT INTO v2_base_outposts_new'), 'Twelve-level base migration must preserve existing player outposts');
assert.ok(baseProgression.includes('V2_OUTPOST_MAX_LEVEL=12') && worker.includes('V2_OUTPOST_MAX_LEVEL') && worker.includes('requiredBaseLevel') && worker.includes('MAX(level) AS level'), 'Server must enforce level-twelve upgrades and facility-gated crafting');
assert.ok(v2.includes("level:9,name:'Artificers’ Foundry'") && v2.includes("level:12,name:'Concordance Command Nexus'") && v2.includes('Base level \'+level+\' / 12'), 'Advanced outpost facilities and twelve-level UI are missing');
for (const recipeId of ['verdant-heartwood-staff','pyraxis-embercrown','tidemarch-abyssal-mail','skyrend-tempest-lance','umbral-eclipse-mantle','frostbound-glacier-heart','concordance-sevenfold-circlet']) assert.ok(V2_CRAFT_RECIPES[recipeId] && v2.includes(recipeId), 'Missing masterwork recipe '+recipeId);
assert.deepEqual(Object.keys(V2_SEASON_SHOP).sort(), ['autumn','spring','summer','winter'], 'All four seasonal shop rotations must exist');
for (const [season,items] of Object.entries(V2_SEASON_SHOP)) {
  assert.equal(items.length,5,season+' shop must have five distinct rewards');
  assert.equal(new Set(items.map(item=>item.id)).size,5,season+' shop item IDs must be unique');
  for (const item of items) assert.ok(item.wood>=0&&item.stone>=0&&item.essence>=0&&item.name&&item.description,season+' shop item must have a valid cost and description');
}
assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS v2_season_shop_purchases'), 'Server-owned seasonal shop purchase ledger is missing');
assert.ok(worker.includes('/api/v2/world/season/shop') && worker.includes('v2_season_shop_purchases'), 'Seasonal shop purchases must be server-authoritative and one-time');
assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS v2_base_outposts'), 'Base persistence schema is missing');
assert.ok(worker.includes('CREATE TABLE IF NOT EXISTS v2_base_outposts'), 'Worker runtime must ensure the base persistence table exists');
assert.ok(worker.includes('/api/v2/exam/start') && worker.includes('/api/v2/exam/submit') && worker.includes('/api/v2/exam/status'), 'Server-side examination routes are missing');
assert.ok(worker.includes('progress.practiceAttempts>=3'), 'Vanguard practice attempt limit is missing');
assert.ok(worker.includes('progress.officialAttempts>=2'), 'Vanguard official attempt limit is missing');
assert.ok(worker.includes('attempt.exam_type==="official"?90'), 'Vanguard official pass threshold is missing');
assert.ok(worker.includes('attempt.exam_type==="academy"?80'), 'Academy pass threshold is missing');
assert.ok(worker.includes('answer_key_json') && worker.includes('V2_EXAM_BANK'), 'Exam answer keys must remain server-side');
assert.equal(v2.includes('EXAM_QUESTIONS='), false, 'Client source must not contain the exam answer bank');
assert.ok(examBank.includes('V2_EXAM_BANK') && examBank.includes('correct:'), 'Server exam question bank is missing');
assert.ok(examBank.includes('V2_ACADEMY_BANKS') && worker.includes('V2_ACADEMY_BANKS[String(body.branch'), 'Branch-specific academy exam banks are missing');
assert.equal(V2_EXAM_BANK.length, 20, 'The official Corps exam must contain 20 questions');
for (const [branch, bank] of Object.entries(V2_ACADEMY_BANKS)) {
  assert.equal(bank.length, 10, branch + ' academy must contain 10 questions');
  assert.equal(new Set(bank.map(question => question.id)).size, 10, branch + ' academy question IDs must be unique');
  for (const question of bank) {
    assert.equal(question.a.length, 3, question.id + ' must provide three answer choices');
    assert.ok(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < question.a.length, question.id + ' has an invalid answer key');
  }
}
for (const branch of ['Terrafort Legion','Naval Defence','Aerial Defence','Concordant Vanguard Corps']) assert.ok(examBank.includes('"'+branch+'"'), 'Missing academy exam bank for '+branch);
assert.ok(v2.includes('ACADEMY_CURRICULA') && v2.includes('Teaching style:'), 'Branch-specific academy curriculum and teaching style are missing');
assert.ok(v2.includes('iconSeed:index+1') && v2.includes('gc-v2-gear-icon'), 'Unique generated equipment icons and item detail cards are missing');
assert.ok(v2.includes('data-upgrade') && v2.includes('equipment.upgrades') && v2.includes('upgradeLevel<10'), 'Equipment upgrade progression is missing');
const game = readFileSync('game.js', 'utf8');
const world3d = readFileSync('world3d.js', 'utf8');
assert.ok(world3d.includes('createDragonAvatar') && world3d.includes('createWingedAvatar') && world3d.includes('createSerpentAvatar') && world3d.includes('createBeastAvatar'), 'Magical creature avatar families are missing');
assert.ok(world3d.includes('attachBanner') && world3d.includes('gc-v2-character-updated'), 'The saved player banner must be visible and update on the 3D avatar');
assert.ok(v2.includes('gcV2GetPlayerVisual') && game.includes('gcV2GetLegacyCharacter') && game.includes('gcV2UpdateLegacyCharacter'), 'The selected character must be connected to the 3D renderer and account profile');
assert.ok(v2.includes('SPECIALTY_EFFECTS') && v2.includes('resourceBonus') && v2.includes('damageReduction') && world3d.includes('gcV2GetSpecialtyEffects'), 'Specialties must provide measurable gameplay effects');
assert.ok(v2.includes('commanderResponses[data.academy.commanderStyle]'), 'Commander personality must shape academy feedback');
assert.ok(v2.includes('10_000_000_000_000'), 'Power ceiling is missing');
assert.ok(v2.includes('gcV2Save'), 'Version 2 save bridge is missing');
assert.ok(v2.includes('gc-v2-season-spring') && v2.includes('gc-v2-season-summer') && v2.includes('gc-v2-season-autumn') && v2.includes('gc-v2-season-winter'), 'Four seasonal backdrop classes are required');
assert.ok(v2.includes('refreshBackdropSchedule') && v2.includes('window.setInterval(refreshBackdropSchedule'), 'Monthly backdrop changes must be checked while the game is open');

assert.ok(html.includes('id="view-character-creation"') && game.includes("showView('character-creation')"), 'Character creation must use a dedicated full-screen view');
assert.ok(html.includes('id="playerBannerChip"') && game.includes('function updatePlayerBanner'), 'The personal banner must remain visible in the game header');
assert.ok(game.includes('HUMAN_VARIANTS') && game.includes('gc-banner-preview') && game.includes('BANNER_INSIGNIA') && game.includes('BANNER_PATTERNS'), 'Character creation must offer human variants and personal banner customization');
assert.ok(game.includes('name="primaryColor"') && game.includes('name="pattern"') && !game.includes('name="eyeColor"') && !game.includes('name="markings"'), 'The revised starter creator must offer only a basic primary colour and optional pattern');
const creatureOptions = game.slice(game.indexOf('const CREATURE_SPECIES='), game.indexOf('const CHARACTER_SPECIALTIES='));
assert.equal((creatureOptions.match(/\{id:/g) || []).length, 30, 'Character creation must offer 30 magical creature variants');
assert.equal((game.match(/const HUMAN_VARIANTS=\['Hybrid','Mage','Knight','Ranger','Scholar'\]/) || []).length, 1, 'Five human variants are required');
assert.ok(game.includes('const CHARACTER_SPECIALTIES=') && game.includes("['Guardian'"), 'The expanded specialty list is missing');
assert.ok(game.includes('window.gcV2FlushSave'), 'Monthly backdrop changes must flush the authenticated cloud save before reload');
assert.ok(v2.includes('gcV2SaveFieldProgress') && v2.includes('data.progression.materials.wood+=Math.ceil(3*(1+resourceBonus))'), '3D field mission cloud-save rewards are missing');
assert.ok(source.includes('gcV2SaveFieldProgress') && source.includes('gcV2GetFieldProgress'), '3D field mission must use the Version 2 cloud-save bridge');
console.log('Version 2 progression systems audit passed.');

const gameSource = readFileSync('game.js', 'utf8');
const identitySource = readFileSync('worker/src/v3-identity.js', 'utf8');
assert.match(identitySource, /light: Object\.freeze\(\{[\s\S]*?branches: Object\.freeze\(\["Terrafort Legion", "Naval Defence", "Aerial Defence"\]\)/, 'Light campaign must expose only its three ordinary branches');
assert.match(identitySource, /dark: Object\.freeze\(\{[\s\S]*?branches: Object\.freeze\(\["Dreadmarch Covenant", "Abyssal Dominion", "Ebonwing Host"\]\)/, 'Dark campaign must expose only its three ordinary branches');
assert.equal(identitySource.includes("Concordant Vanguard Corps"),false,'Vanguard Corps must remain outside ordinary campaign selection');
assert.ok(v2.includes("window.gcV2RequireAcademy"), 'Mandatory academy onboarding entry point is missing');
assert.ok(v2.includes("data.academy.required&&!data.academy.graduated"), 'Academy navigation gate is missing');
assert.ok(worker.includes('type==="official"?20:10'), 'Official exam must contain 20 questions');
assert.ok(v2.includes("data-exit-exam"), 'Examination exit control is missing');
assert.ok(v2.includes("field-trial-verdant-frontier"), 'Playable field mission progression link is missing');
console.log('Version 2 academy and branch qualification audit passed.');

assert.ok(html.includes('version2-content.js'), 'Authored realm content must load before the 2D runtime');
assert.ok(html.includes('gc2d-realm-select'), 'The 2D field must expose a seven-realm selector');
assert.ok(worldContent.includes('window.GC_V2_WORLDS'), 'Seven-realm world bible registry is missing');
for (const id of ['aether','verdant','pyra','tide','sky','umbra','frost']) assert.ok(worldContent.includes("id:'"+id+"'"), 'Missing authored realm: '+id);
assert.ok(worldContent.includes('campaignNames')&&worldContent.includes('campaignOrder'),'The extended campaign catalogue generator is missing');
assert.equal((worldContent.match(/id:'(?:aether|verdant|pyra|tide|sky|umbra|frost)-0[1-3]'/g)||[]).length,21,'The original 21 authored mission briefs must remain intact');
assert.ok(worldContent.includes('realm.missions.push')&&worldContent.includes('campaignMechanicNames'),'The 119 extended mission briefs and mechanic scripts are missing');
assert.ok(worldContent.includes('The Molten Covenant')&&worldContent.includes('The Titanwake Warden'),'Realm boss encounter briefs are incomplete');
assert.ok(source.includes('const realm=activeRealm(),palette=realm?.palette'), '3D environment must use the selected realm palette');
assert.ok(source.includes("scene?.dispose();buildScene()"), 'Changing realms must rebuild the environment');
assert.ok(styles.includes('.gc3d-realm-picker'), 'Responsive realm picker styles are missing');
console.log('Version 2 authored seven-realm content audit passed.');

assert.ok(worker.includes('/api/v2/world/mission/complete')&&worker.includes('/api/v2/world/craft'),'Server-owned Version 2 mission and crafting endpoints are missing');
assert.ok(worker.includes('sessionUser(request,env)')&&worker.includes('V2_WORLD_MISSIONS[missionId]'),'World reward endpoints must authenticate and whitelist mission identifiers');
assert.ok(worker.includes('INSERT OR IGNORE INTO v2_mission_claims'),'Mission reward claims must be idempotent');
assert.ok(worker.includes('wood>=? AND stone>=? AND essence>=?'),'Crafting must verify and deduct server-recorded materials');
assert.ok(worldWorker.includes('Object.freeze')&&worldWorker.includes('fieldblade-ii'),'Server-owned mission and recipe catalogues are missing');
assert.ok(v2.includes('gcV2CompleteAuthoredMission')&&v2.includes('gcV2CraftAuthoredItem'),'Browser-to-server Version 2 progression bridge is missing');
console.log('Version 2 server-owned progression and crafting audit passed.');

assert.equal(V2_WORLD_RANKS.length,60,'World rank registry must contain all sixty ranks');
assert.deepEqual([V2_WORLD_RANKS[0].tier,V2_WORLD_RANKS[20].tier,V2_WORLD_RANKS[40].tier],['Easy','Medium','Hard'],'World rank tiers must begin at ranks 1, 21 and 41');
assert.equal(getV2RankProgress(xpRequiredForWorldRank(21)).worldRank,21,'Rank 21 must unlock at its server XP threshold');
assert.deepEqual(V2_REALM_GATES.map(x=>x.minRank),[1,6,21,26,31,36,41],'Realm progression gates must follow the campaign rank schedule');
assert.equal(getV2RealmUnlocks(41).every(x=>x.unlocked),true,'Rank 41 must unlock all seven realms');
assert.ok(V2_RANK_PROMOTION_REWARDS.some(x=>x.rank===60),'Rank 60 must have an ascendant promotion reward');
assert.ok(worker.includes('getV2WorldRank(env,user.id)')&&worker.includes('getV2RankProgress(progress?.xp||0)'),'Mission, base and companion rank gates must use server-owned XP');
assert.equal(worker.includes('rank=Number(progression.worldRank||save?.character?.rank)'),false,'Client save rank must never authorize world progression gates');
assert.ok(v2.includes('authoritativeRank')&&v2.includes('progressPercent')&&v2.includes('xpToNextRank'),'World rank and XP progress must be synchronized from server state and shown in the UI');
assert.ok(v2.includes('realmProgression')&&v2.includes('promotionRewards'),'The mission board must show server-returned realm unlocks and earned promotion rewards');


assert.equal(Object.keys(V2_JOB_MOVESETS).length,4,'Four playable character combat paths must exist');
assert.equal(new Set(Object.values(V2_CHARACTER_JOBS).map(job=>job.animation)).size,4,'Each character job must have its own animation style');
for(const job of Object.keys(V2_JOB_MOVESETS)){
  assert.equal(V2_JOB_MOVESETS[job].moves.length,4,job+' must have four progression moves');
  assert.equal(v2JobMoves(job,20).every(move=>move.unlocked),true,job+' level 20 must unlock its complete move set');
}
assert.equal(normalizeV2CharacterSave({job:'Spellkeeper',xp:900},2).level,10,'Character-specific XP must derive a bounded level');
assert.ok(v2.includes('characterSaves')&&v2.includes('captureActiveCharacterSave')&&v2.includes('restoreCharacterSave'),'Each playable character must preserve its own equipment and loadout save');
assert.ok(v2.includes('Choose this character’s combat path'),'Additional characters must allow a distinct job selection');
assert.ok(worker.includes('buildV2AchievementSummary')&&worker.includes('achievementSummary'),'Achievements must be derived and returned by the authenticated Worker');
assert.ok(worker.includes('SELECT slot FROM v2_character_roster')&&worker.includes('companions:(rosterRows.results||[]).length'),'Companion achievements must count unlocked server-owned roster slots, not training activity');
assert.ok(achievements.includes('master-of-the-realms')&&achievements.includes('concordance-paragon')&&achievements.includes('prestigeTiers'),'The server achievement catalogue must include campaign, rank and prestige milestones');
assert.ok(v2.includes('serverWorldState?.achievementSummary')&&v2.includes('gc-v2-achievement-track'),'The achievement UI must display server-verified progress with accessible progress indicators');
assert.ok(source2d.includes("jobAnimation==='heavy'")&&source2d.includes("jobAnimation==='agile'")&&source2d.includes("jobAnimation==='arcane'"),'Each job must receive a distinct procedural animation treatment in the 2D field');
