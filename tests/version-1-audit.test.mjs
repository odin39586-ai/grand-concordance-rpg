import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const game = read('game.js');
const worker = read('worker/src/index.js');
const schema = read('worker/schema.sql');
const html = read('index.html');
const css = read('styles.css');
const wrangler = read('worker/wrangler.toml');
const checklist = read('VERSION_1_TEST_CHECKLIST.md');

function literalArray(name) {
  const marker = 'const ' + name + '=';
  const start = game.indexOf(marker);
  assert.notEqual(start, -1, 'Missing ' + name);
  const open = game.indexOf('[', start);
  let depth = 0, quote = null;
  for (let i = open; i < game.length; i++) {
    const ch = game[i];
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === '[') depth++;
    if (ch === ']' && --depth === 0) return vm.runInNewContext('(' + game.slice(open, i + 1) + ')');
  }
  throw new Error('Unclosed array literal: ' + name);
}
function functionSource(name) {
  const start = game.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'Missing function ' + name);
  const open = game.indexOf('{', start);
  let depth = 0, quote = null;
  for (let i = open; i < game.length; i++) {
    const ch = game[i];
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}' && --depth === 0) return game.slice(start, i + 1);
  }
  throw new Error('Unclosed function: ' + name);
}
function assignmentFunctionSource(marker) {
  const start = game.lastIndexOf(marker);
  assert.notEqual(start, -1, 'Missing assignment ' + marker);
  const open = game.indexOf('{', start);
  let depth = 0, quote = null;
  for (let i = open; i < game.length; i++) {
    const ch = game[i];
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}' && --depth === 0) return game.slice(start, i + 1);
  }
  throw new Error('Unclosed assignment function: ' + marker);
}

const baseEvents = literalArray('GC_EVENT_DEFS');
const motherSpliceStart = game.indexOf("GC_EVENT_DEFS.splice(5,0,['mothers'");
assert.notEqual(motherSpliceStart, -1, 'Mother’s Day event splice is missing');
const motherArrayStart = game.indexOf("['mothers'", motherSpliceStart);
const motherArrayEnd = game.indexOf('])', motherArrayStart) + 1;
const motherDefinition = vm.runInNewContext('(' + game.slice(motherArrayStart, motherArrayEnd) + ')');
const events = baseEvents.slice();
events.splice(5, 0, motherDefinition);
const achievements = literalArray('GC_ACHIEVEMENT_NAMES');
const tiers = literalArray('GC_STORY_TIERS');
const chapters = literalArray('STORY_CHAPTERS');
const gear = literalArray('GC_GEAR');
for (const species of ['Human','Dragon','Griffon','Wolf','Phoenix','Fox','Feline']) {
  assert.ok(gear.some(item => item.species.includes(species)), 'Missing equipment for ' + species);
}
assert.ok(game.includes('String(rawSpecies).charAt(0).toUpperCase()+String(rawSpecies).slice(1).toLowerCase()'), 'Shop must normalize lowercase species IDs before matching equipment');
assert.ok(game.includes("String(state.character.species||state.character.race||'Human').charAt(0).toUpperCase()"), 'Gear purchases must normalize species IDs');
assert.ok(game.includes('GC_ACHIEVEMENT_NAMES[Number(index)]'), 'Profile must show actual earned achievement names');
assert.ok(game.includes("['Commander',c.commander?.name||'Not assigned yet']"), 'Profile must show the assigned commander');
assert.ok(game.includes("['Clan',state.clan||'No clan']"), 'Profile must show the current clan');
assert.equal(events.length, 13, 'Runtime annual calendar must contain exactly 13 events');
assert.equal(events.filter(x => x[0] === 'mothers').length, 1, 'Mother’s Day must appear exactly once');
assert.equal(achievements.length, 100, 'Achievement ledger must contain 100 categories');
assert.equal(tiers.length, 3, 'Campaign must have three difficulty tiers');

const context = vm.createContext({ Date, Math, Object, Number, String });
vm.runInContext(functionSource('gcDateForEvent'), context);
context.gcOldDateForEvent = context.gcDateForEvent;
vm.runInContext(assignmentFunctionSource('gcDateForEvent=function(def,year)'), context);
context.GC_EVENT_DEFS = events;
vm.runInContext(functionSource('gcActiveEvents'), context);
const fathers = context.gcDateForEvent(events.find(x => x[0] === 'fathers'), 2026);
const mothers = context.gcDateForEvent(events.find(x => x[0] === 'mothers'), 2026);
assert.equal(fathers.getTime(), mothers.getTime(), 'Mother’s Day must share the requested Father’s Day date');
const overlap = context.gcActiveEvents(new Date(2026, 5, 21));
assert.ok(overlap.some(x => x.def[0] === 'fathers') && overlap.some(x => x.def[0] === 'mothers'), 'Overlapping June events must both be active');
assert.equal(overlap.filter(x => x.def[0] === 'mothers').length, 1, 'Overlapping events must not duplicate Mother’s Day');

const reqContext = vm.createContext({});
vm.runInContext(functionSource('gcEventRequirements'), reqContext);
assert.deepEqual(JSON.parse(JSON.stringify(reqContext.gcEventRequirements('Easy'))), { victories: 1 });
assert.deepEqual(JSON.parse(JSON.stringify(reqContext.gcEventRequirements('Medium'))), { victories: 3 });
assert.deepEqual(JSON.parse(JSON.stringify(reqContext.gcEventRequirements('Hard'))), { victories: 5 });
const progressContext = vm.createContext({ state: { stats: { wins: 3 } }, gcEventRequirements: reqContext.gcEventRequirements });
vm.runInContext(functionSource('gcEventProgress'), progressContext);
const progress = progressContext.gcEventProgress({ difficulty: 'Medium', baseline: { victories: 0 } });
assert.equal(progress.ready, true, 'Medium event mission should complete after 3 repeatable victories');

const rankContext = vm.createContext({});
vm.runInContext(functionSource('rankAllowed'), rankContext);
assert.equal(rankContext.rankAllowed(50, 1), true);
assert.equal(rankContext.rankAllowed(50, 6), false);
assert.equal(rankContext.rankAllowed(45, 6), true);

const tierContext = vm.createContext({ GC_STORY_TIERS: tiers, state: { storyTierProgress: {} } });
vm.runInContext(functionSource('gcUnlockedTier'), tierContext);
assert.equal(tierContext.gcUnlockedTier('wayfarer'), true);
assert.equal(tierContext.gcUnlockedTier('warden'), false);
tierContext.state.storyTierProgress.wayfarer = { completed: true };
assert.equal(tierContext.gcUnlockedTier('warden'), true);
assert.equal(tierContext.gcUnlockedTier('eclipse'), false);
tierContext.state.storyTierProgress.warden = { completed: true };
assert.equal(tierContext.gcUnlockedTier('eclipse'), true);

const chapterState = { storyTier: 'wayfarer', storyTierProgress: { wayfarer: { chapters: [], completed: false } }, character: { rank: 50 }, coins: 0, rareCoins: 0, activity: [] };
const chapterContext = vm.createContext({
  STORY_CHAPTERS: chapters, state: chapterState,
  chapterCapitalDiscovered: () => true, rankAllowed: () => true, realmById: () => ({ rank: 1 }),
  toast() {}, saveState() {}, gcRenderCampaign() {}, gcRenderAchievements() {}, gcRenderEconomy() {}
});
vm.runInContext(functionSource('gcCompleteTierChapter'), chapterContext);
chapterContext.gcCompleteTierChapter(chapters[6].realm);
assert.equal(chapterState.storyTierProgress.wayfarer.chapters.length, 0, 'Later chapters cannot be recorded before earlier chapters');
for (const chapter of chapters.slice(0, 6)) chapterContext.gcCompleteTierChapter(chapter.realm);
assert.equal(chapterState.storyTierProgress.wayfarer.completed, false, 'Six chapter objectives must not unlock the next tier');
chapterContext.gcCompleteTierChapter(chapters[6].realm);
assert.equal(chapterState.storyTierProgress.wayfarer.completed, true, 'All seven chapter objectives must unlock the next tier');

const counterContext = vm.createContext({
  state: {
    character: { rank: 50, merit: 0 }, stats: { battles: 0, wins: 0 },
    achievementCounters: {}, eventRecords: {}, storyTierProgress: {},
    discovered: [], inventory: [], studyReviewed: [], pets: [], clan: null
  },
  gcCapitalCount: () => 0,
  gcCounterForOriginalAudit: () => 0
});
vm.runInContext(assignmentFunctionSource('gcCounterFor=function(index)'), counterContext);
const initialAchievementProgress = Array.from({ length: 100 }, (_, i) => counterContext.gcCounterFor(i));
assert.equal(initialAchievementProgress.filter(x => x > 0).length, 0, 'Fresh accounts must not receive free achievement progress');

assert.ok(game.includes('if(!state.accepted.includes(id))'), 'Quest completion must require an accepted assignment');
assert.ok(game.includes('rankAllowed(state.character.rank,q.rank)'), 'Quest actions must enforce the quest rank');
const discoverStart = game.indexOf('discoverPlace=function(realmId,index)');
const discoverEnd = game.indexOf('const gcOriginalCompleteQuest', discoverStart);
assert.ok(discoverStart >= 0 && discoverEnd > discoverStart && !game.slice(discoverStart, discoverEnd).includes('completed=true'), 'Discovering capitals must not bypass explicit chapter objectives');
assert.ok(game.includes('if(chapters.length===7){progress.completed=true;'), 'A story tier must unlock only after all seven chapter objectives are recorded');
assert.ok(game.includes('gcEventProgress(rec)'), 'Event rewards must be gated by mission progress');
assert.ok(game.includes('Hard:{victories:5}'), 'Hard event missions must require five repeatable victories');
assert.ok(game.includes('rec.baseline={victories:Number(state.stats?.wins)||0}'), 'Event difficulty must establish a repeatable victory baseline');
assert.ok(game.includes('!Number.isFinite(Number(rec.baseline.victories))'), 'Older event records must migrate to the repeatable victory baseline');
assert.ok(game.includes('if(state.seasonalThemeMonth!==monthKey)'), 'Seasonal theme must refresh when the player returns in a new month');
assert.ok(!game.includes("if(state.storyTier==='eclipse'&&state.hunger<=0){state.health=Math.max(1,(Number(state.health)||100)-5)}"), 'Hard-mode hunger must not damage health on every page reload');
const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
const survivalState = { storyTier: 'eclipse', hunger: 0, health: 100, gcSurvivalLastDay: yesterday.toDateString() };
const survivalContext = vm.createContext({ state: survivalState, Date, gcEnsureState() {}, saveState() {}, gcRenderSurvival() {} });
vm.runInContext(functionSource('gcApplyDailySurvivalTick'), survivalContext);
assert.equal(survivalContext.gcApplyDailySurvivalTick(), true);
assert.equal(survivalState.health, 90, 'A missed daily survival tick should apply once after the cloud save loads');
assert.equal(survivalContext.gcApplyDailySurvivalTick(), false);
assert.equal(survivalState.health, 90, 'Reloading on the same day must not apply survival damage again');
assert.ok(game.includes('const survivalChanged=gcApplyDailySurvivalTick()'), 'Online saves must apply daily survival after loading remote progress');

for (const route of ['/api/health','/api/register','/api/login','/api/me','/api/profile','/api/leaderboards','/api/world-events','/api/world-events/join','/api/world-events/leave','/api/account/reset','/api/account/delete','/api/save','/api/admin/users','/api/admin/role','/api/admin/kick','/api/admin/ban','/api/admin/timeban','/api/admin/timeout','/api/admin/unban']) {
  assert.ok(worker.includes(route), 'Missing Worker route ' + route);
}
assert.ok(worker.includes('NOT EXISTS (SELECT 1 FROM account_bans'), 'Bans must invalidate sessions');
assert.ok(worker.includes('passwordHash(password,credentials.password_salt)'), 'Account deletion must verify the current password on the Worker');
assert.ok(worker.includes('attempts >= 5'), 'Account deletion password checks must be rate limited');
assert.ok(worker.includes('NOT EXISTS (SELECT 1 FROM account_restrictions'), 'Temporary restrictions must invalidate sessions');
assert.ok(worker.includes('actor.role === "moderator" && targetRole !== "player"'), 'Moderators must be restricted to ordinary players');
assert.ok(worker.includes('Only the administrator can assign moderator roles.'), 'Role changes must be administrator-only');
assert.ok(worker.includes('Only the administrator can remove account restrictions.'), 'Unban must be administrator-only');
for (const table of ['user_roles','account_bans','player_presence','account_restrictions','account_deletion_requests','account_deletion_attempts','world_event_rooms','world_event_members']) {
  assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS ' + table), 'Missing D1 table ' + table);
}
assert.ok(wrangler.includes('binding = "DB"') && wrangler.includes('database_id ='), 'Worker D1 binding is not configured');
assert.ok(wrangler.includes('https://odin39586-ai.github.io'), 'GitHub Pages origin is missing from Worker CORS configuration');

const finalEnemies = literalArray('GC_FINAL_ENEMIES');
assert.equal(finalEnemies.length, 5, 'Glaciera finale must include five enemy forces');
assert.ok(game.includes('p.finalBattleWon=true'), 'Final victory must be persisted in Eclipse progress');
assert.ok(game.includes('Final battle victory required'), 'Peacekeeper Dispatches must be gated by final victory');
assert.ok(game.includes('gcCalculatePower'), 'A service power rating must be calculated');
assert.ok(game.includes('gcRenderLeaderboardPanel(data)'), 'Profile must render live leaderboard standings');
assert.ok(game.includes('gcCustomizeClan'), 'Clan identity customization must be available');
assert.ok(game.includes('gcSetProfileAvatar') && game.includes('gcSetProfileBorder'), 'Profile avatar and border controls must be available');
assert.ok(game.includes('gc-avatar-upload') && game.includes('100*1024') && game.includes('FileReader'), 'Validated profile picture uploads must be available');
assert.ok(worker.includes('world_event_room_capacity') || worker.includes('Event server is full'), 'World-event room capacity must be enforced by D1');
assert.ok(worker.includes('world_event_members') && worker.includes('COUNT(*)') && worker.includes('<10'), 'World-event matchmaking must cap rooms at ten players');
assert.ok(css.includes('.gc-final-battle') && css.includes('.gc-leaderboard-panel'), 'Final battle and leaderboard styles must exist');
assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'Reduced-motion support is missing');
assert.ok(checklist.includes('Stage 10') && checklist.includes('Stage 1'), 'Full ten-stage checklist is missing');
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(x => x[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate static HTML IDs detected');

console.log('Version 1 audit tests passed: 13 events, 100 achievements, event objectives, tier gates, quest rank guards, Worker security routes, D1 schema, CORS, and reduced motion.');
