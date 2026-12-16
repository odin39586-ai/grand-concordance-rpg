import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('all seven realms and twenty-one authored field missions are present', async () => {
  const content = await read('version2-content.js');
  const ids = [...content.matchAll(/id:'(aether|verdant|pyra|tide|sky|umbra|frost)-0[1-3]'/g)].map(match => match[1] + '-' + content.slice(match.index, match.index + 60).match(/0[1-3]/)[0]);
  assert.equal(ids.length, 21);
  assert.equal(new Set(ids).size, 21);
  for (const realm of ['aether','verdant','pyra','tide','sky','umbra','frost']) {
    assert.ok(ids.some(id => id.startsWith(realm + '-')));
  }
});

test('field missions expose 21 unique puzzle grammars and realm relay prerequisites', async () => {
  const field = await read('world2d.js');
  assert.ok(field.includes('const MISSION_SCRIPTS'));
  assert.ok(field.includes("kind:'sequence'") && field.includes("kind:'timing'") && field.includes("kind:'unity'"));
  assert.ok(field.includes('state.beacons.every(item=>item.active)'));
  assert.ok(field.includes('script.order[trial.progress]'));
  assert.ok(field.includes('Complete the mission-specific field script'));
});


test('all 21 missions have individually tuned encounter pressure and field recovery rules', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  const block = field.slice(field.indexOf('const MISSION_FIELD_RULES'), field.indexOf('function missionFieldRules'));
  const ids = [...block.matchAll(/'((?:aether|verdant|pyra|tide|sky|umbra|frost)-0[1-3])':/g)].map(match => match[1]);
  assert.equal(ids.length, 21);
  assert.equal(new Set(ids).size, 21);
  assert.match(field, /state\.fieldRules\.patrols/);
  assert.match(field, /state\.fieldRules\.vitality/);
  assert.match(field, /state\.fieldRules\?\.cacheHeal/);
  assert.match(field, /state\.fieldRules\?\.traceReach/);
  assert.match(room, /missionFieldRules\(missionId\)/);
  assert.match(room, /while \(missionIndex !== 2 && enemyPoints\.length < fieldRules\.patrols\)/);
  assert.match(room, /targets\.enemies\.slice\(\)/);
});

test('co-op room validates movement and shared guardian strike distance', async () => {
  const room = await read('worker/src/world-room.js');
  const field = await read('world2d.js');
  assert.match(room, /message\.dx/);
  assert.match(room, /const speed = \(sprint \? 0\.127 : 0\.0876\) \* v2JobProfile\(player\.job\)\.move/);
  assert.match(room, /movement_authority/);
  assert.match(room, /Math\.max\(0\.01, Math\.min\(0\.99/);
  assert.match(room, /X-Player-Branch/);
  assert.match(room, /boss_strike_rejected/);
  assert.match(room, /enemy_strike/);
  assert.match(room, /world\.enemies\.every\(enemy\s*=>\s*enemy\.defeated\)/);
  assert.match(room, /world\.mission\.id !== missionId \|\| world\.mission\.completed/);
  assert.match(field, /const sharedDamage=e\.boss/);
  assert.match(field, /Waiting for the party contact to synchronize before combat/);
  assert.match(field, /markEnemiesDefeated\(\);/);
});

test('season campaign tracks unique field reports and a one-time seasonal reward', async () => {
  const progression = await read('version2.js');
  assert.match(progression, /gcV2RecordSeasonalMission/);
  assert.match(progression, /seasonMissionIds/);
  assert.match(progression, /seasonRewardKeys/);
  assert.match(progression, /banner-flourish/);
});

test('legacy inventory data is preserved during Version 2 save loading', async () => {
  const progression = await read('version2.js');
  assert.match(progression, /legacyItems:Array\.isArray/);
  assert.match(progression, /main\.inventory/);
});

test('all active game and Worker JavaScript files pass Node syntax checks', async () => {
  const files = [
    'auth.js','game.js','world2d.js','version2.js','version2-content.js',
    'worker/src/index.js','worker/src/world-room.js','worker/src/v2-world.js'
  ];
  for (const file of files) execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
});

test('four branch-specific commander SVGs are present and wired into the field renderer', async () => {
  const field = await read('world2d.js');
  for (const branch of ['terrafort','naval','aerial','vanguard']) {
    const svg = await read('assets/sprites/commander-' + branch + '.svg');
    assert.match(svg, /<svg[^>]+viewBox="0 0 128 160"/);
    assert.match(field, new RegExp(branch + ":'assets/sprites/commander-" + branch + "\\.svg'"));
  }
});

test('all 21 mission layouts and guardian coordinates match between solo and co-op', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /\(\(\(realmIndex\*3\+index\)%7\)-3\)\*\.012/);
  assert.match(room, /\(\(\(realmIndex \* 3 \+ missionIndex\) % 7\) - 3\) \* 0\.012/);
  assert.ok(field.includes("y:state.height*.56"));
  assert.ok(room.includes("y: 0.56"));
});


test('co-op reconnect retries are bounded and explicit leave cancels recovery', async () => {
  const progression = await read('version2.js');
  assert.match(progression, /worldRoomReconnectAttempts<5/);
  assert.match(progression, /Math\.min\(15000,1000\*\(2\*\*worldRoomReconnectAttempts\)\)/);
  assert.match(progression, /gcV2JoinWorldRoom\(targetRoomId,true\)/);
  assert.match(progression, /clearTimeout\(worldRoomReconnectTimer\)/);
  assert.match(progression, /worldRoomReconnectAttempts=5/);
});

test('co-op party rewards require verified room membership and a completed shared mission', async () => {
  const worker = await read('worker/src/index.js');
  const room = await read('worker/src/world-room.js');
  const client = await read('world2d.js');
  assert.match(room, /requestUrl\.pathname === "\/internal\/state"/);
  assert.match(worker, /world_event_members WHERE room_id=\? AND user_id=\?/);
  assert.match(worker, /sharedWorld\?\.mission\?\.completed!==true/);
  assert.match(worker, /sharedWorld\.mission\.participants\.includes\(user\.id\)/);
  assert.match(room, /mission\.participants\.push\(player\.playerId\)/);
  assert.match(worker, /partyBonus=\{xp:Math\.ceil\(mission\.xp\*\.1\),wood:1,essence:1\}/);
  assert.match(client, /gcV2CompleteAuthoredMission\(activeMission\(\)\.id,state\.serverAttemptId,window\.gcV2GetActiveWorldRoomId/);
});


test('co-op room gates mission progress on proximity and server-confirmed relays', async () => {
  const room = await read('worker/src/world-room.js');
  const field = await read('world2d.js');
  assert.match(room, /missionTargets\(missionId\)/);
  assert.match(room, /near\(targets\.scout,.09\)/);
  assert.match(room, /near\(targets\.sigils\[expectedSigil\]\)/);
  assert.match(room, /near\(targets\.cache,.09\)/);
  assert.match(room, /mission\.relays\?\.every\(Boolean\)/);
  assert.match(room, /targets\.relays\[index\]/);
  assert.match(field, /relayIndex:state\.beacons\.indexOf\(beacon\)/);
  assert.match(field, /if\(!inCoop\)beacon\.active=true/);
});


test('mission reward claim retries return committed state without paying twice', async () => {
  const worker = await read('worker/src/index.js');
  assert.match(worker, /alreadyClaimed:true,missionId,battleReportId:.*skillPointsAwarded:false.*resources,progress/);
  assert.match(worker, /alreadyClaimed:false,missionId,reward,partyBonus,eventReward:.*seasonal,resources,progress,companionProgress,battleReportId:.*skillPointsAwarded/);
});


test('seven realm guardians have distinct authored vitality and combat profiles shared by solo and co-op', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  for (const realm of ['aether','verdant','pyra','tide','sky','umbra','frost']) {
    assert.match(field, new RegExp(realm + ':\\{hp:'));
    assert.match(room, new RegExp(realm + ':\\d+'));
  }
  assert.match(field, /bossStats\.enragedDamage/);
  assert.match(field, /bossStats\.enragedSpeed/);
  assert.ok(field.includes('enragedWindup:base.enragedWindup*mission.windup'));
});


test('each realm has its own relay puzzle coordinates in both solo and co-op', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  const relaySets = ['.28,.32','.2,.42','.35,.24','.22,.6','.32,.18','.18,.32','.38,.46'];
  for (const coordinate of relaySets) {
    assert.ok(field.includes('['+coordinate+']'));
    assert.ok(room.includes('['+coordinate+']'));
  }
});


test('seasonal campaign progress and cosmetic claims are verified and persisted by the account server', async () => {
  const worker = await read('worker/src/index.js');
  const progression = await read('version2.js');
  const field = await read('world2d.js');
  assert.match(worker, /api\/v2\/world\/season/);
  assert.match(worker, /SELECT DISTINCT mission_id FROM v2_mission_attempts/);
  assert.match(worker, /milestoneRewards=\[/);
  assert.match(worker, /threshold:1,id:\"supply-cache\"/);
  assert.match(worker, /threshold:2,id:\"codex-sigil\"/);
  assert.match(worker, /threshold:3,id:\"banner-flourish\"/);
  assert.match(worker, /storageCapacity/);
  assert.match(progression, /seasonRewards/);
  assert.match(progression, /seasonal-codex-sigil/);
  assert.match(worker, /INSERT OR IGNORE INTO v2_mission_claims/);
  assert.match(progression, /v2Request\('\/api\/v2\/world\/season'/);
  assert.match(progression, /applyServerSeasonStatus/);
  assert.match(field, /await window\.gcV2RecordSeasonalMission/);
});


test('co-op local movement prediction matches server-normalized speed on small and large viewports', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /state\.width\*\.0876/);
  assert.match(field, /state\.height\*\.14016/);
  assert.match(room, /const speed = \(sprint \? 0\.127 : 0\.0876\) \* v2JobProfile\(player\.job\)\.move/);
  assert.match(room, /dy \* speed \* 1\.6/);
  assert.match(room, /near\(targets\.scout,.09\)/);
  assert.match(room, /targets\.relays\[index\]\[0\].* > \.09/);
});


test('validated co-op combat and mission events bypass generic message throttling but retain event cooldowns', async () => {
  const room = await read('worker/src/world-room.js');
  const field = await read('world2d.js');
  assert.match(room, /validatedFastEvents = \["mission_objective","enemy_strike","boss_strike","ability","tactical_action"\]/);
  assert.match(room, /lastEnemyStrikeAt \|\| 0\) < 420/);
  assert.match(room, /lastBossStrikeAt \|\| 0\) < 500/);
  assert.match(field, /if\(roomSocket\?\.readyState!==1\)sendCoopAction\('attack'/);
  assert.doesNotMatch(field, /sendCoopAction\('interact',beacon\.label\)/);
});


test('co-op client hit selection respects the server normalized strike radius on every viewport', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /Math\.hypot\(dx\/state\.width,dy\/state\.height\)>\(e\.boss \? 0\.07 : 0\.075\)\*jobProfile\.range/);
  assert.match(room, /Math\.hypot\(player\.x-enemy\.x,player\.y-enemy\.y\) > 0\.075 \* v2JobProfile\(player\.job\)\.range \* \(1\+Math\.min\(\.2,Number\(player\.companionBonuses\?\.range\)\|\|0\)\)/);
  assert.match(room, /if \(distance > 0\.07 \* v2JobProfile\(player\.job\)\.range \* \(1\+Math\.min\(\.2,Number\(player\.companionBonuses\?\.range\)\|\|0\)\)\)/);
});


test('co-op client sends one target strike per attack to match the server cooldown', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /let coopStrikeSent=false/);
  assert.match(field, /if\(roomSocket\?\.readyState===1&&coopStrikeSent\)return/);
  assert.match(field, /coopStrikeSent=true/);
  assert.match(room, /lastEnemyStrikeAt \|\| 0\) < 420/);
});


test('authenticated co-op event members can join an active shared mission', async () => {
  const room = await read('worker/src/world-room.js');
  const progression = await read('version2.js');
  const field = await read('world2d.js');
  assert.doesNotMatch(room, /This party mission is already underway/);
  assert.match(room, /world\.mission\?\.id&&!world\.mission\.completed&&!world\.mission\.participants\.includes\(playerId\)/);
  assert.match(room, /world\.mission\.participants\.push\(playerId\)/);
  assert.match(progression, /window\.gcV2Restart2DFieldMission\?\.\(\)/);
  assert.match(progression, /type:'mission_start',missionId:String\(fieldStatus\.missionId\)/);
  assert.match(field, /gcV2Restart2DFieldMission=\(\)=>\{reset\(\)/);
});


test('co-op reconnect preserves in-progress local mission state and does not retry failed handshakes', async () => {
  const progression = await read('version2.js');
  assert.match(progression, /socketOpened=false/);
  assert.match(progression, /socketOpened&&activeWorldRoomSocket===socket/);
  assert.match(progression, /!reconnecting\|\|Number\(fieldStatus\.missionStep\|\|0\)===0/);
  assert.match(progression, /const restartingForRoom=!reconnecting&&\(Number\(fieldStatus\.missionStep\|\|0\)>0\|\|fieldStatus\.complete\)/);
  assert.match(progression, /if\(restartingForRoom\)window\.gcV2Restart2DFieldMission\?\.\(\)/);
});


test('all twenty-one missions have authored field challenge identities and tactical clues', async () => {
  const field = await read('world2d.js');
  const block = field.slice(field.indexOf('const MISSION_SCRIPTS'),field.indexOf('const missionScript='));
  for (const realm of ['aether','verdant','pyra','tide','sky','umbra','frost']) for (let mission=1;mission<=3;mission++) {
    const id=realm+'-0'+mission;
    assert.ok(block.includes("'"+id+"':{name:") && block.includes("'"+id+"':{name:"));
    assert.ok(block.includes("'"+id+"':{name:") && block.includes("kind:"));
  }
});


test('realm relay challenges display realm-authored beacon names', async () => {
  const field = await read('world2d.js');
  for (const name of ['Crownwatch Beacon','Watchtower Lens','Forge Signal','Harbour Ward','Thunderstep Beacon','Lantern Signal','North Watchfire']) assert.ok(field.includes(name));
});


test('legacy weapons and armor migrate into the Version 2 equipment selector without discarding archived items', async () => {
  const progression = await read('version2.js');
  assert.match(progression, /function migrateLegacyEquipment\(\)/);
  assert.match(progression, /function syncLegacyInventoryFromSave\(\)/);
  assert.match(progression, /if\(syncLegacyInventoryFromSave\(\)\)saveLegacyMigrationWithoutRender\(\)/);
  assert.match(progression, /category=\['Weapon','Armor','Tool'\]\.includes\(legacy\?\.type\)/);
  assert.match(progression, /data\.equipment\.legacyItems\|\|\[\]/);
  assert.match(progression, /legacy\?\.type\)\?legacy\.type:null/);
  assert.match(progression, /data\.equipment\.legacyItems\|\|\[\]\)\.filter\(item=>item\.category===cat\)/);
  assert.match(progression, /const legacyArchive=\(data\.legacyItems\|\|\[\]\)/);
  assert.match(progression, /legacyMigrationVersion/);
});


test('completed but unclaimed mission rewards can be recovered safely after reconnect', async () => {
  const worker = await read('worker/src/index.js');
  const progression = await read('version2.js');
  assert.match(worker, /api\/v2\/world\/mission\/recover/);
  assert.match(worker, /LEFT JOIN v2_mission_claims c ON c\.user_id=a\.user_id AND c\.mission_id=a\.mission_id/);
  assert.ok(worker.includes('a.stage IN (5,6) AND a.completed_at IS NOT NULL AND c.mission_id IS NULL'));
  assert.match(progression, /gcV2RecoverPendingMissionReward=async function/);
  assert.match(progression, /gcV2RecoverPendingMissionReward\(\)\.then\(\(\)=>\{pendingRewardRecoveryChecked=true\}\)/);
  assert.match(progression, /gcV2LastWorldRoomId/);
  assert.match(progression, /window\.gcV2CompleteAuthoredMission\(attempt\.missionId,attempt\.id,roomId\)/);
  assert.match(progression, /gcV2LeaveWorldRoom=function\(\)/);
  assert.match(progression, /beforeunload',\(\)=>window\.gcV2LeaveWorldRoom\(\)/);
  assert.doesNotMatch(progression, /removeItem\('gcV2LastWorldRoomId'\)/);
});


test('all co-op enemy attacks wait for the shared party objective stage', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /roomSocket\?\.readyState===1&&Number\(state\.coopMission\?\.stage\|\|0\)<2/);
  assert.match(room, /world\.mission\.stage < 2/);
});


test('mission reward recovery failure does not block normal server world-state synchronization', async () => {
  const progression = await read('version2.js');
  assert.match(progression, /pendingRewardRecoveryChecked=true;Promise\.resolve\(\)\.then\(\(\)=>window\.gcV2RecoverPendingMissionReward\(\)\)\.catch\(error=>\{pendingRewardRecoveryChecked=false/);
  assert.ok(progression.indexOf("serverWorldState=await v2Request('/api/v2/world/state')") < progression.indexOf("try{let seasonStatus=await v2Request('/api/v2/world/season')"));
});


test('co-op client world-edge clamps match the Durable Object authority bounds', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /state\.width\*\.01:22/);
  assert.match(field, /state\.width\*\.99:state\.width-22/);
  assert.match(field, /state\.height\*\.04:55/);
  assert.match(field, /state\.height\*\.99:state\.height-22/);
  assert.match(room, /Math\.max\(0\.01, Math\.min\(0\.99/);
  assert.match(room, /Math\.max\(0\.04, Math\.min\(0\.99/);
});


test('each mission slot shifts realm hazards to create a distinct traversal route', async () => {
  const field = await read('world2d.js');
  assert.match(field, /const routeOffset=\(missionIndex-1\)\*\.045/);
  assert.match(field, /h\.x\+\(i\?routeOffset:-routeOffset\)/);
  assert.match(field, /h\.y\+\(i\?-routeOffset:routeOffset\)/);
});


test('legacy equipment migration reads the live Version 1 inventory as well as its persisted save', async () => {
  const game = await read('game.js');
  const progression = await read('version2.js');
  assert.match(game, /gcV2GetLegacyInventory=\(\)=>structuredClone\(state\.inventory\|\|\[\]\)/);
  assert.match(progression, /window\.gcV2GetLegacyInventory\?\.\(\)/);
});


test('legacy migration restores archived inventory to the live Version 1 save before syncing Version 2', async () => {
  const game = await read('game.js');
  const progression = await read('version2.js');
  assert.match(game, /gcV2RestoreLegacyInventory=function\(items\)/);
  assert.match(game, /current\.push\(structuredClone\(item\)\)/);
  assert.match(progression, /gcV2RestoreLegacyInventory\?\.\(data\.legacyItems\)/);
  assert.match(progression, /gcV2RestoreLegacyInventory\?\.\(incoming\)/);
});


test('co-op shared mission state restores the local journal and objectives after a full browser reload', async () => {
  const field = await read('world2d.js');
  assert.match(field, /function restoreSharedMissionState\(mission,world\)/);
  assert.match(field, /state\.missionStep=stage/);
  assert.match(field, /state\.nextSigilIndex=collected/);
  assert.match(field, /sigil\.found=sigil\.order<=collected/);
  assert.match(field, /state\.chest\.opened=stage>=4\|\|mission\.completed===true/);
  assert.match(field, /state\.complete=mission\.completed===true/);
  assert.match(field, /restoreSharedMissionState\(mission,world\)/);
  assert.match(field, /message\?\.type==='welcome'/);
});


test('all 21 assignments tune environmental hazard damage, radius, and recovery cadence independently', async () => {
  const field = await read('world2d.js');
  const realms = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  for (const realm of realms) for (let mission = 1; mission <= 3; mission++) {
    const id = realm + '-0' + mission;
    const block = field.slice(field.indexOf('const MISSION_FIELD_RULES'),field.indexOf('function missionFieldRules'));
    const rule = block.match(new RegExp("'" + id + "':\\{[^}]+\\}"));
    assert.ok(rule, 'Missing field rules for ' + id);
    for (const property of ['hazardDamage','hazardRadius','hazardCooldown']) assert.match(rule[0], new RegExp(property + ':'));
  }
  assert.match(field, /state\.hazardCooldown=Number\(state\.fieldRules\?\.hazardCooldown\)/);
  assert.match(field, /state\.fieldRules\?\.hazardDamage/);
});


test('co-op commander positions persist across disconnects and restore on room re-entry', async () => {
  const room = await read('worker/src/world-room.js');
  assert.match(room, /const savedPosition = world\.playerPositions\?\.\[playerId\]/);
  assert.match(room, /x: Number\.isFinite\(Number\(savedPosition\?\.x\)\)/);
  assert.match(room, /async persistPlayerPosition\(player\)/);
  assert.match(room, /world\.playerPositions\[player\.playerId\]/);
  assert.match(room, /await this\.persistPlayerPosition\(player\)/);
});


test('all 21 guardian encounters have distinct per-mission combat profiles', async () => {
  const field = await read('world2d.js');
  const block = field.slice(field.indexOf('const MISSION_GUARDIAN_RULES'), field.indexOf('function missionGuardianRules'));
  const realms = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  const signatures = new Set();
  for (const realm of realms) for (let mission = 1; mission <= 3; mission++) {
    const id = realm + '-0' + mission;
    const match = block.match(new RegExp("'" + id + "':\\{([^}]+)\\}"));
    assert.ok(match, 'Missing guardian profile for ' + id);
    for (const property of ['speed','damage','windup','cooldown','strikeRange','strikeDamage']) assert.match(match[1], new RegExp(property + ':'));
    signatures.add(match[1]);
  }
  assert.equal(signatures.size, 21, 'Every mission guardian should have a unique combat profile');
  assert.match(field, /function missionGuardianRules\(\)/);
  assert.match(field, /strikeRange:mission\.strikeRange/);
  assert.ok(field.includes('Number(move[4])||realmBossStats().strikeRange'));
});


test('solo and co-op guardian strikes use the same mission-specific damage balance', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field, /missionGuardianRules\(\)\.strikeDamage/);
  const guardianBlock = field.slice(field.indexOf('const MISSION_GUARDIAN_RULES'), field.indexOf('function missionGuardianRules'));
  const serverBlock = room.slice(room.indexOf('const missionStrikeScale'), room.indexOf('const damage = Math.round', room.indexOf('const missionStrikeScale')));
  const realms = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  let checked = 0;
  for (const realm of realms) for (let mission = 1; mission <= 3; mission++) {
    const id = realm + '-0' + mission;
    const profile = guardianBlock.match(new RegExp("'" + id + "':\\{([^}]+)\\}"));
    assert.ok(profile, 'Missing solo guardian profile for ' + id);
    const scale = profile[1].match(/strikeDamage:([0-9.]+)/)?.[1];
    assert.ok(scale, 'Missing solo strike damage scale for ' + id);
    const serverScale = serverBlock.match(new RegExp('"' + id + '":([0-9.]+)'));
    assert.ok(serverScale, 'Missing co-op strike damage scale for ' + id);
    assert.equal(Number(serverScale[1]), Number(scale), 'Solo/co-op damage differs for ' + id);
    checked++;
  }
  assert.equal(checked, 21);
  assert.match(room, /companionBonuses\?\.damage/);
  assert.match(room, /companionBonuses\?\.damageReduction/);
  assert.match(room, /companionBonuses\?\.abilityDamage/);
  assert.match(room, /companionBonuses\?\.cooldown/);
  assert.match(room, /companionBonuses\?\.range/);
});


test('production Worker deployment watches the Version 2 2D runtime and artwork assets', async () => {
  const workflow = await read('.github/workflows/deploy-cloudflare-worker.yml');
  assert.match(workflow, /- "world2d\.js"/);
  assert.match(workflow, /- "assets\/\*\*"/);
  assert.match(workflow, /- "version2-content\.js"/);
  assert.match(workflow, /branches:\s*\n\s*- main/);
});


test('each of the 21 missions configures its sentinel pursuit and attack cadence', async () => {
  const field = await read('world2d.js');
  const block = field.slice(field.indexOf('const MISSION_FIELD_RULES'), field.indexOf('function missionFieldRules'));
  const realms = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  for (const realm of realms) for (let mission = 1; mission <= 3; mission++) {
    const id = realm + '-0' + mission;
    const match = block.match(new RegExp("'" + id + "':\\{([^}]+)\\}"));
    assert.ok(match, 'Missing patrol profile for ' + id);
    for (const property of ['patrolSpeed','patrolDamage','patrolWindup','patrolCooldown']) assert.match(match[1], new RegExp(property + ':'));
  }
  assert.match(field, /state\.fieldRules\?\.patrolDamage/);
  assert.match(field, /state\.fieldRules\?\.patrolSpeed/);
  assert.match(field, /state\.fieldRules\?\.patrolWindup/);
  assert.match(field, /state\.fieldRules\?\.patrolCooldown/);
});


test('all seven realms render their own sentinel and guardian visual palette', async () => {
  const field = await read('world2d.js');
  const block = field.slice(field.indexOf('const ENEMY_PALETTES'), field.indexOf('function drawEnemy'));
  for (const realm of ['aether','verdant','pyra','tide','sky','umbra','frost']) {
    const match = block.match(new RegExp(realm + ':\\{([^}]+)\\}'));
    assert.ok(match, 'Missing enemy palette for ' + realm);
    for (const key of ['armor','alternate','accent','boss']) assert.match(match[1], new RegExp(key + ':'));
  }
  assert.match(field, /ENEMY_PALETTES\[state\.realm\]/);
  assert.match(field, /style\.alternate/);
});


test('field consumable crafting and effects use the authenticated server inventory ledger', async () => {
  const worker = await read('worker/src/index.js');
  const recipes = await read('worker/src/v2-world.js');
  const schema = await read('worker/schema.sql');
  const progression = await read('version2.js');
  const field = await read('world2d.js');
  const html = await read('index.html');
  assert.match(recipes, /'field-tonic':\{name:'Field Vitality Tonic'/);
  assert.match(recipes, /'ward-draught':\{name:'Warden’s Ward Draught'.*damageReduction:\.35,duration:12/);
  assert.match(recipes, /'arcane-surge':\{name:'Sevenfold Arcane Surge'.*abilityDamage:\.3,duration:10/);
  assert.match(worker, /damageReduction:recipe\.damageReduction\|\|0,abilityDamage:recipe\.abilityDamage\|\|0,duration:recipe\.duration\|\|0/);
  assert.match(worker, /CREATE TABLE IF NOT EXISTS v2_inventory_items/);
  assert.match(worker, /\/api\/v2\/world\/items\/craft/);
  assert.match(worker, /\/api\/v2\/world\/items\/use/);
  assert.match(worker, /quantity=quantity-1[^;]+quantity>0/);
  assert.match(worker, /items:items\.results\|\|\[\]/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS v2_inventory_items/);
  assert.match(progression, /gcV2CraftConsumable/);
  assert.match(progression, /gcV2UseConsumable/);
  assert.match(progression, /data-consumable-craft/);
  assert.match(field, /e\.code==='KeyH'&&!e\.repeat\)consumeFieldTonic\(\)/);
  assert.match(field, /e\.code==='KeyJ'&&!e\.repeat\)consumeWardDraught\(\)/);
  assert.match(field, /e\.code==='KeyK'&&!e\.repeat\)consumeArcaneSurge\(\)/);
  assert.match(field, /state\.wardTimer>0\?\.35:0/);
  assert.match(field, /state\.focusTimer>0\?\.3:0/);
  assert.match(field, /Number\(result\.healing\)\|\|0/);
  assert.match(html, /gc2d-touch-tonic/);
  assert.match(html, /gc2d-touch-ward/);
  assert.match(html, /gc2d-touch-focus/);
  assert.match(field, /gc2d-touch-tonic.*consumeFieldTonic/);
  assert.match(field, /gc2d-touch-ward.*consumeWardDraught/);
  assert.match(field, /gc2d-touch-focus.*consumeArcaneSurge/);
});


test('all 21 assignments have bespoke executable mission scripts and unique puzzle grammars', async () => {
  const field = await read('world2d.js');
  const block = field.slice(field.indexOf('const MISSION_SCRIPTS'), field.indexOf('const missionScript='));
  const realms = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  const kinds = new Set(), names = new Set();
  for (const realm of realms) for (let n=1;n<=3;n++) {
    const id=realm+'-0'+n, start=block.indexOf("'"+id+"':{");
    const end=block.indexOf("\n    '",start+1);
    const entry=block.slice(start,end<0?block.length:end);
    assert.ok(start>=0&&entry.includes("boss:'")&&entry.includes("moves:[["),'Missing authored script or guardian for '+id);
    const name=entry.match(/name:'([^']+)'/)?.[1],kind=entry.match(/kind:'([^']+)'/)?.[1];
    assert.ok(name&&kind,'Missing unique script identity for '+id);
    names.add(name);kinds.add(kind);
  }
  assert.equal(names.size,21);
  assert.equal(kinds.size,21);
  assert.ok(field.includes('function interactTrial()')&&field.includes('function updateMissionTrial(dt)')&&field.includes('function drawMissionTrial()'));
  assert.ok(field.includes('Complete the mission-specific field script'));
});


test('all 140 missions spawn their own named guardian with three telegraphed attacks', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  const block = field.slice(field.indexOf('const MISSION_SCRIPTS'),field.indexOf('const missionScript='));
  const realms = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  const moveSets = new Set();
  for (const realm of realms) for (let n=1;n<=3;n++) {
    const id=realm+'-0'+n, start=block.indexOf("'"+id+"':"), end=block.indexOf("},",start);
    const entry=block.slice(start,end);
    const moves=[...entry.matchAll(/\['([^']+)','[^']+',([0-9.]+),([0-9.]+),([0-9.]+),([0-9.]+)\]/g)];
    assert.equal(moves.length,3,'Expected three unique attack beats for '+id);
    moveSets.add(moves.map(x=>x[1]).join('|'));
  }
  assert.equal(moveSets.size,21,'The original bespoke guardian attack sets must remain distinct');
  const campaign=await read('worker/src/v2-campaign.js');
  const combat=await read('worker/src/mission-combat.js');
  assert.match(field,/for\(const realm of worlds\)/);
  assert.match(field,/name:mission\.title\+' — '\+plan\.name/);
  assert.match(combat,/V2_CAMPAIGN_MISSIONS\.map\(mission=>\[mission\.id/);
  assert.match(campaign,/V2_CAMPAIGN_MISSIONS=Object\.freeze/);
  assert.match(room,/\(\?:0\[1-9\]\|1\[0-9\]\|20\)/);
  assert.match(field,/state\.enemies\.push\(\{id:state\.missionId\+'-guardian'/);
  assert.match(field,/attackMove=move/);
  assert.match(field,/e\.name\|\|activeRealm\(\)\.boss/);
  assert.match(room,/!!world\.boss\?\.defeated && world\.boss\.missionId === mission\.id/);
  assert.doesNotMatch(room,/!world\.mission\?\.id\?\.endsWith\("-03"\)/);
  assert.doesNotMatch(room,/world\.mission\.id\.endsWith\("-03"\) \? \!\!world\.boss/);
});


test('co-op parties must solve the mission-specific field trial before collecting realm traces', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  assert.match(field,/queueServerObjective\('trial',\{proof:state\.trial\.proof\.slice\(\)\}\)/);
  assert.match(field,/state\.coopMission\?\.trialSolved/);
  assert.match(field,/if\(mission\.trialSolved&&state\.trial\)state\.trial\.solved=true/);
  assert.match(room,/trialNodes:\[\[\.22,\.28\],\[\.76,\.3\],\[\.5,\.55\],\[\.24,\.7\],\[\.78,\.76\]\]/);
  assert.match(room,/event === "trial" && !mission\.trialSolved && validateV2TrialProof\(mission\.id,message\.proof\)/);
  assert.match(room,/event === "collect" && mission\.trialSolved/);
  assert.match(room,/import \{ validateV2TrialProof \} from '\.\/v2-trials\.js'/);
});

test('every co-op mission requires defeating its named shared guardian as well as its patrols', async () => {
  const room = await read('worker/src/world-room.js');
  const field = await read('world2d.js');
  assert.match(room,/trialSolved:false/);
  assert.match(room,/!!world\.boss\?\.defeated && world\.boss\.missionId === mission\.id && world\.enemies\.every/);
  assert.match(room,/if \(!world\.mission\?\.id \|\| world\.mission\.stage < 2 \|\| world\.mission\.completed \|\| player\.downed\) return/);
  assert.match(room,/if \(!world\.mission\?\.id \|\| world\.mission\.stage < 2 \|\| boss\.missionId !== world\.mission\.id \|\| boss\.defeated \|\| player\.downed\) return/);
  assert.match(field,/const guardianHp=Math\.round\(bossStats\.hp\*\(state\.missionId\.endsWith\('-01'\)\?\.72:state\.missionId\.endsWith\('-02'\)\?\.84:1\)\)/);
});


test('mission puzzle grammars use their dedicated interaction rules rather than one shared collect loop', async () => {
  const field = await read('world2d.js');
  assert.ok(field.includes("kind==='tide'?phase<(script.window||.38):trialPulseOpen()"));
  assert.ok(field.includes("kind!=='dodge'||(!state.moving&&!state.hazards.some"));
  assert.ok(field.includes("kind!=='counter'||((node.x-p.x)*p.faceX+(node.y-p.y)*p.faceY)>0"));
  assert.ok(field.includes("target.x=target.baseX+Math.sin"));
  assert.ok(field.includes('node.rotation=(node.rotation+1)%4;') && field.includes('next.rotation=(next.rotation+3)%4'));
  assert.ok(field.includes("script.pairs[a]===script.pairs[b]"));
  assert.ok(field.includes("trial.elapsed>(script.limit||18)"));
  assert.ok(field.includes("target.hold+=dt"));
  assert.ok(field.includes("node.lit"));
  assert.ok(field.includes("item.rotation===script.targets[i]"));
});

test('solo and co-op guardian strikes share identical branch base damage and mission multipliers', async () => {
  const field = await read('world2d.js');
  const room = await read('worker/src/world-room.js');
  for (const [branch,damage] of [['terrafort',38],['naval',27],['aerial',25],['vanguard',32]]) {
    assert.ok(field.includes(branch+':'+damage));
    assert.ok(room.includes(branch+': '+damage));
  }
  assert.match(field,/e\.boss\?Number\(missionGuardianRules\(\)\.strikeDamage\|\|1\):1/);
  assert.match(room,/missionStrikeScale\[world\.mission\.id\] \|\| 1/);
});


test('solo mission rewards require the new server-verified bespoke trial stage', async () => {
  const worker = await read('worker/src/index.js');
  const field = await read('world2d.js');
  assert.match(worker,/expectedStage=\{contact:0,trial:1,collect:2,defeat:3,cache:4,report:5\}/);
  assert.match(worker,/minimumDelay=\{contact:5000,trial:1000,collect:400/);
  assert.ok(worker.includes('![5,6].includes(attempt.stage)') && worker.includes('a.stage IN (5,6) AND a.completed_at IS NOT NULL'));
  assert.match(field,/queueServerObjective\('trial',\{proof:state\.trial\.proof\.slice\(\)\}\)/);
  assert.match(field,/event==='trial'\?\{proof:Array\.isArray\(details\?\.proof\)\?details\.proof:\[\]\}:\{\}/);
  assert.match(worker,/validateV2TrialProof\(attempt\.mission_id,body\?\.proof\)/);
});


test('mission guardians retain their authored vitality while patrol counts follow each field profile', async () => {
  const field = await read('world2d.js');
  assert.match(field,/const patrols=state\.enemies\.filter\(enemy=>!enemy\.boss\)/);
  assert.match(field,/while\(patrols\.length<state\.fieldRules\.patrols\)/);
  assert.match(field,/guardianHp=Math\.round\(bossStats\.hp/);
  assert.match(field,/state\.enemies\.push\(\{id:state\.missionId\+'-guardian'/);
});

test('unlocked companion jobs expose distinct signature moves and server-owned combat profiles', async () => {
  const progression = await read('version2.js');
  const worker = await read('worker/src/world-room.js');
  const index = await read('worker/src/index.js');
  for (const move of ['Measured Strike','Rallying Guard','Concordant Focus','United Front','Seismic Cleave','Bulwark Guard','Ironheart Rally','Quickshot','Farshot Volley','Fleetstep Dodge','Marked Horizon','Arcane Lance','Aether Ward','Sevenfold Nova','Concordant Constellation']) assert.ok(progression.includes(move),move);
  assert.ok(progression.includes('gcV2GetActiveCharacter'));
  assert.ok(worker.includes('v2JobProfile(player.job).damage'));
  assert.ok(worker.includes('v2JobProfile(player.job).move'));
  assert.ok(index.includes('X-Player-Job'));
});

test('outpost decorations are purchased from server resources and returned in account world state', async () => {
  const worker = await read('worker/src/index.js');
  const progression = await read('version2.js');
  const catalogue = await read('worker/src/v2-base-decorations.js');
  assert.ok(worker.includes('/api/v2/world/base/decorate'));
  assert.ok(worker.includes('getV2BaseDecoration(decorationId)'));
  assert.ok(worker.includes('INSERT INTO v2_base_decorations'));
  assert.ok(worker.includes('decorations:decorations.results||[]'));
  assert.ok(progression.includes('data-base-decorate'));
  assert.ok(progression.includes("v2Request('/api/v2/world/base/decorate'"));
  for(const id of ['concordance-standard','training-dummies','signal-brazier','herb-garden','lantern-walk','archive-shelves','watchtower-flags','companion-perch','shipwright-dock','moonwell','realm-fountain','masterwork-anvil']){
    assert.ok(catalogue.includes(id),'Missing server decoration '+id);
    assert.ok(progression.includes(id),'Missing visible decoration '+id);
  }
});

test('mission start and reward claim use the same server-derived seasonal encounter profile',async()=>{
  const worker=await read('worker/src/index.js');
  const room=await read('worker/src/world-room.js');
  const field=await read('world2d.js');
  assert.ok(worker.includes('seasonal:getV2SeasonalModifier(new Date(now))'));
  assert.ok(worker.includes('SELECT stage,completed_at,started_at,room_id FROM v2_mission_attempts'));
  assert.ok(worker.includes('applyV2SeasonalBonus(baseReward,seasonal)'));
  assert.ok(room.includes('seasonal.guardianHealth'));
  assert.ok(room.includes('fieldRules.vitality*seasonal.enemyHealth'));
  assert.ok(room.includes('mission.seasonal?.guardianDamage'));
  assert.ok(field.includes('state.seasonalModifier?.enemySpeed'));
  assert.ok(field.includes('state.seasonalModifier?.enemyDamage'));
});


test('co-op room loads only account-owned companion gear and applies bounded passive bonuses',async()=>{
 const index=await read('worker/src/index.js');
 const room=await read('worker/src/world-room.js');
 assert.match(index,/SELECT gear_json FROM v2_companion_progress WHERE user_id=\? AND slot=\?/);
 assert.match(index,/internalHeaders\.set\("X-Player-Gear"/);
 assert.match(room,/normalizeCompanionGear\(JSON\.parse\(request\.headers\.get\("X-Player-Gear"/);
 for(const bonus of ['damage','abilityDamage','damageReduction','cooldown','range','move'])assert.ok(room.includes('companionBonuses?.'+bonus),'Missing passive '+bonus);
 assert.match(room,/Math\.min\(\.2,Number\(p\.companionBonuses\?\.damageReduction\)/);
});


test('recurring operations are authenticated, server-verified and idempotently claimed',async()=>{
 const index=await read('worker/src/index.js');
 const migration=await read('worker/migrations/0009_recurring_operations.sql');
 assert.match(index,/url\.pathname === "\/api\/v2\/world\/operations"/);
 assert.match(index,/Complete one verified mission today/);
 assert.match(index,/five different missions across at least three realms this week/);
 assert.match(migration,/PRIMARY KEY\(user_id, operation_key\)/);
 assert.match(index,/v2_operation_claims/);
 assert.ok(index.includes('festivalClaimId="festival:"'));
 assert.ok(index.includes('seasonalFestival.requirements.missions'));
 assert.ok(index.includes('const festivalCompleted=festivalMissions.length>=seasonalFestival.requirements.missions'));
 assert.ok(index.includes('if(request.method===\"POST\"&&festivalCompleted&&!festivalClaim)'));
 assert.ok(index.includes('const seasonKey=(month===11?year:month<=1?year-1:year)+\"-\"+season,catalog='));
});


test('annual holiday claims are authenticated, account-owned and idempotent',async()=>{
 const index=await read('worker/src/index.js');
 const ui=await read('version2.js');
 const seasonal=await read('worker/src/v2-seasonal.js');
 assert.match(index,/url\.pathname === "\/api\/v2\/world\/holidays"/);
 assert.match(index,/holiday:\"\+event\.key/);
 assert.match(index,/Complete the verified holiday mission requirements/);
 assert.match(index,/WHERE changes\(\)=1 ON CONFLICT\(user_id\) DO UPDATE SET xp=xp\+excluded\.xp/);
 assert.match(ui,/ANNUAL STORY HOLIDAYS/);
 assert.match(ui,/data-holiday-claim/);
 assert.match(seasonal,/first-watch-remembrance/);
 assert.match(seasonal,/concordance-founding/);
 assert.match(seasonal,/long-night-eve/);
});

test('weekly campaign UI displays the server-verified three-stage progression',async()=>{
 const index=await read('worker/src/index.js');
 const ui=await read('version2.js');
 assert.match(index,/stages:\(periods\.weekly\.stages\|\|\[\]\)\.map/);
 assert.match(ui,/data-operation-claim/);
 assert.match(ui,/item\.stages\|\|\[\]/);
 assert.match(ui,/esc\(stage\.title\)/);
});


test('playable character unlocks, active slots and loadout snapshots are server-authoritative',async()=>{
 const index=await read('worker/src/index.js');
 const auth=await read('auth.js');
 const roster=await read('worker/src/v2-character-roster.js');
 const migration=await read('worker/migrations/0012_character_roster.sql');
 const ui=await read('version2.js');
 assert.ok(auth.includes("location.hostname === 'gc-rpg-dev.grandconcordance.workers.dev' ? location.origin"),'Development sign-in must use the isolated development Worker.');
 assert.ok(index.includes('/api/v2/characters/unlock'));
 assert.ok(index.includes('/api/v2/characters/active'));
 assert.ok(index.includes('/api/v2/characters/save'));
 assert.ok(index.includes('getV2CharacterUnlockStatus'));
 assert.ok(index.includes('v2_character_accounts'));
 assert.ok(index.includes('v2_character_roster'));
 assert.ok(index.includes('SELECT slot FROM v2_character_roster WHERE user_id=? AND slot=?'));
 assert.ok(index.includes('SELECT active_slot FROM v2_character_accounts'));
 assert.ok(roster.includes('missionIds.filter(id => claimed.has(id))'));
 assert.ok(roster.includes('rank >= 60 && secondUnlocked'));
 assert.match(migration,/PRIMARY KEY\(user_id,slot\)/);
 assert.match(migration,/active_slot INTEGER NOT NULL DEFAULT 1/);
 assert.ok(ui.includes("v2Request('/api/v2/characters/unlock'"));
 assert.ok(ui.includes("v2Request('/api/v2/characters/active'"));
 assert.ok(ui.includes("key.toLowerCase()===String(companion.job||'').toLowerCase()"),'Normalized server job IDs must resolve to the correct move progression.');
 assert.ok(ui.includes('queueCharacterSnapshotSave'),'Active character equipment and loadouts must be saved to the cloud after changes.');
 assert.ok(ui.includes('refreshServerCharacterRoster'));
});

test('additional playable characters use a hand-authored 4-job by 4-pose SVG animation atlas',async()=>{
 const atlas=await read('assets/sprites/job-combat-atlas.svg');
 const field=await read('world2d.js');
 assert.match(atlas,/width="512" height="512"/);
 assert.match(atlas,/id="commander"/);
 assert.match(atlas,/id="vanguard"/);
 assert.match(atlas,/id="pathfinder"/);
 assert.match(atlas,/id="spellkeeper"/);
 assert.ok(field.includes("assets/sprites/job-combat-atlas.svg"));
 assert.ok(field.includes('frame*128,row*128,128,128'));
 assert.ok(field.includes("activeCharacter.slot)>1"));
});
