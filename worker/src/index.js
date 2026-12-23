import { V2_EXAM_BANK, V2_ACADEMY_BANKS } from './v2-exams.js';
import { getV2RankProgress, getV2RealmUnlocks, V2_REALM_GATES, V2_RANK_PROMOTION_REWARDS } from './v2-ranks.js';
import { V2_WORLD_MISSIONS, V2_CRAFT_RECIPES, V2_CONSUMABLE_RECIPES, V2_SEASON_SHOP } from './v2-world.js';
import { validateV2TrialProof } from './v2-trials.js';
import { normalizeV2CharacterJob } from './v2-character-jobs.js';
import { getV2CharacterUnlockStatus, isV2CharacterAppearanceValid, normalizeV2CharacterIdentity, normalizeV2CharacterLoadouts, normalizeV2CharacterSnapshot } from './v2-character-roster.js';
import { buildV2MapState } from './v2-map.js';
import { normalizeV2CompanionProgress } from './v2-companions.js';
import { V2_COMPANION_GEAR, V2_COMPANION_TRAINING, normalizeCompanionGear, getV2CompanionFacilityProfile } from './v2-companion-systems.js';
import { getV2BaseDecoration } from './v2-base-decorations.js';
import { getV2OutpostStorageCapacity, getV2OutpostUpgradeCost, getV2OutpostHourlyProduction, V2_OUTPOST_MAX_LEVEL } from './v2-base-progression.js';
import { getV2SeasonalModifier, applyV2SeasonalBonus, getV2RecurringOperationPeriods, getV2SeasonalFestival, getV2HolidayEvents } from './v2-seasonal.js';
import { WorldRoom } from './world-room.js';
import { canJoinV2MonthlyWorldEvent } from './v2-world-events.js';
import { buildV2AchievementSummary } from './v2-achievements.js';
import { handleV3Gathering } from './v3-gathering.js';
import { handleV3Progression } from './v3-progression-api.js';
import { handleV3Academy } from './v3-academy-api.js';
import { handleV3Campaigns } from './v3-campaigns-api.js';
import { handleV3Endgame } from './v3-endgame-api.js';
import { handleV3MissionTelemetry } from './v3-mission-telemetry-api.js';
import { getV3EndgameDungeon } from './v3-endgame-dungeons.js';
import { handleV3Skills } from './v3-skills-api.js';
import { handleV3Equipment } from './v3-equipment-api.js';
import { handleV3Exploration } from './v3-exploration-api.js';
import { handleV3Guilds } from './v3-guilds-api.js';
import { handleV3Transport } from './v3-transport-api.js';
import { handleV3GuildTreasury } from './v3-guild-treasury-api.js';
import { handleV3Housing } from './v3-housing-api.js';
import { handleV3Settlement } from './v3-settlement-api.js';
import { handleV3CharacterProgression } from './v3-character-progression-api.js';
import { handleV3CharacterCampaigns } from './v3-character-campaigns-api.js';
import { handleV3Crafting } from './v3-crafting-api.js';
import { handleV3CraftingEconomy } from './v3-crafting-economy-api.js';
import { handleV3WorldState } from './v3-world-state-api.js';
import { handleV3Events } from './v3-events-api.js';
import { handleV3Competition } from './v3-competition-api.js';
import { handleV3Banners } from './v3-banners-api.js';
import { handleV3Companions } from './v3-companions-api.js';
import { buildV3AcademyAwardStatements, buildV3FirstQuestAwardStatements } from './v3-skill-awards.js';
import { buildV3BattleSummary } from './v3-skills.js';
import { getV3SpeciesFamily } from './v3-equipment.js';
import { getV3SpeciesTyping } from './v3-affinities.js';
import { validateV3Username, validateV3CampaignSelection, buildV3IdentityState, validateV3OnboardingTransition } from './v3-identity.js';
import { handleV3OnboardingProfile } from './v3-onboarding-api.js';
import { createV3CoMainCharacter, chooseV3CommanderPersonality, getV3StarterCompanionBonus } from './v3-onboarding.js';
import { routeStaff, isFounderIdentity, staffBadgeStatus } from './staff-system.js';
export { WorldRoom };
const corsHeaders = (origin, env) => {
  const allowed = (env.ALLOWED_ORIGIN || "https://gc-rpg.grandconcordance.workers.dev").split(",").map(x => x.trim());
  return { "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0], "Access-Control-Allow-Methods":"GET,POST,PUT,OPTIONS", "Access-Control-Allow-Headers":"Content-Type,Authorization,X-Staff-Access-Code", "Vary":"Origin" };
};
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const randomToken = () => b64(crypto.getRandomValues(new Uint8Array(32)));
async function hashToken(token) { return b64(await crypto.subtle.digest("SHA-256",enc.encode(token))); }
async function hashDeletionCode(userId, code) {
  const material = await crypto.subtle.importKey("raw",enc.encode(code),"PBKDF2",false,["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode("grand-concordance-delete:"+userId),iterations:100000,hash:"SHA-256"},material,256);
  return b64(bits);
}
function constantTimeEqual(a,b) {
  if (typeof a!=="string" || typeof b!=="string" || a.length!==b.length) return false;
  let diff=0;
  for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
async function passwordHash(password, salt) {
  const material = await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(atob(salt.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)),iterations:100000,hash:"SHA-256"},material,256);
  return b64(bits);
}
function v2Progress(row) {
  return {
    practiceAttempts: Number(row?.practice_attempts || 0),
    practicePassed: Boolean(row?.practice_passed),
    officialAttempts: Number(row?.official_attempts || 0),
    officialPassed: Boolean(row?.official_passed),
    lockedOut: Boolean(row?.locked_out),
    academyAttempts: Number(row?.academy_attempts || 0),
    academyGraduated: Boolean(row?.academy_graduated),
    commanderApproval: Number.isInteger(Number(row?.commander_approval)) ? Number(row.commander_approval) : 100
  };
}
function shuffleV2(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const random = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    const j = Math.floor(random * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
async function getV2Progress(env, userId) {
  const row = await env.DB.prepare("SELECT * FROM v2_exam_progress WHERE user_id=?").bind(userId).first();
  return v2Progress(row);
}
async function getV2WorldRank(env,userId) {
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_progress(user_id,xp,completed_count,updated_at) VALUES(?,0,0,?)").bind(userId,Date.now()).run();
  const row=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(userId).first();
  return getV2RankProgress(row?.xp||0);
}

async function getV2CharacterRoster(env,user){
  const now=Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO v2_character_accounts(user_id,active_slot,updated_at) VALUES(?,1,?)").bind(user.id,now).run();
  const saveRow=await env.DB.prepare("SELECT save_json FROM player_saves WHERE user_id=?").bind(user.id).first();
  let save={};
  try{save=JSON.parse(saveRow?.save_json||"{}")}catch{}
  const v2=save?.version2||{};
  const openingRow=await env.DB.prepare("SELECT profile_json FROM v3_onboarding_profiles WHERE user_id=?").bind(user.id).first();
  let openingProfile={};try{openingProfile=JSON.parse(openingRow?.profile_json||"{}")}catch{}
  const openingCharacter=openingProfile.mainCharacter&&typeof openingProfile.mainCharacter==="object"?openingProfile.mainCharacter:null;
  const selectedIdentity=await env.DB.prepare("SELECT branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
  const starterVariants={"human-berserker":"Knight","human-bowman":"Ranger","human-sorcerer":"Mage","elven-ranger":"Ranger","elven-mage":"Mage","elven-healer":"Scholar"};
  const openingSource=openingCharacter?{
    name:openingCharacter.name,kind:"Human",variant:starterVariants[openingCharacter.archetype]||"Hybrid",
    archetype:openingCharacter.archetype,gender:openingCharacter.gender,primaryColor:openingCharacter.primaryColor,
    pattern:openingCharacter.pattern,branch:selectedIdentity?.branch||"Unassigned",specialty:openingCharacter.role||"Tactician"
  }:null;
  const mainIdentity=normalizeV2CharacterIdentity(openingSource||v2.character||save.character||{name:user.username,branch:"Unassigned"},1);
  const mainEquipment=normalizeV2CharacterSnapshot(v2.equipment||{selected:{Armor:null,Weapon:null,Tool:null},unlocked:[],upgrades:{},legacyItems:[]})||{};
  const mainLoadouts=normalizeV2CharacterLoadouts(v2.loadouts||[{name:"Field Loadout",items:{Armor:null,Weapon:null,Tool:null}}],30000)||[];
  await env.DB.prepare("INSERT OR IGNORE INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,1,?,?,?,?)").bind(user.id,JSON.stringify(mainIdentity),JSON.stringify(mainEquipment),JSON.stringify(mainLoadouts),now).run();
  if(openingSource){
    await env.DB.prepare("UPDATE v2_character_roster SET character_json=?,updated_at=? WHERE user_id=? AND slot=1 AND json_extract(character_json,'$.archetype') IS NULL")
      .bind(JSON.stringify(mainIdentity),now,user.id).run();
  }
  if(selectedIdentity?.branch){
    await env.DB.prepare("UPDATE v2_character_roster SET character_json=json_set(character_json,'$.branch',?),updated_at=? WHERE user_id=? AND slot=1")
      .bind(selectedIdentity.branch,now,user.id).run();
  }
  const rankState=await getV2WorldRank(env,user.id);
  const claims=await env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=?").bind(user.id).all();
  const unlocks=getV2CharacterUnlockStatus(rankState.rank,(claims.results||[]).map(row=>row.mission_id));
  const legacyCompanions=Array.isArray(v2?.progression?.companions)?v2.progression.companions:[];
  const legacySaves=v2?.progression?.characterSaves||{};
  if(unlocks.secondUnlocked){
    const legacy=legacyCompanions.find(item=>Number(item.slot)===2);
    if(legacy){
      const identity=normalizeV2CharacterIdentity(legacy,2),snap=legacySaves["2"]||{};
      await env.DB.prepare("INSERT OR IGNORE INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,?,?,?,?,?)").bind(user.id,2,JSON.stringify(identity),JSON.stringify(normalizeV2CharacterSnapshot(snap.equipment||legacy.equipment||{})||{}),JSON.stringify(normalizeV2CharacterLoadouts(snap.loadouts||[])||[]),now).run();
    }
  }
  const slotTwo=await env.DB.prepare("SELECT slot FROM v2_character_roster WHERE user_id=? AND slot=2").bind(user.id).first();
  if(unlocks.thirdUnlocked&&slotTwo){
    const legacy=legacyCompanions.find(item=>Number(item.slot)===3);
    if(legacy){
      const identity=normalizeV2CharacterIdentity(legacy,3),snap=legacySaves["3"]||{};
      await env.DB.prepare("INSERT OR IGNORE INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,?,?,?,?,?)").bind(user.id,3,JSON.stringify(identity),JSON.stringify(normalizeV2CharacterSnapshot(snap.equipment||legacy.equipment||{})||{}),JSON.stringify(normalizeV2CharacterLoadouts(snap.loadouts||[])||[]),now).run();
    }
  }
  let rows=await env.DB.prepare("SELECT r.slot,r.character_json,r.equipment_json,r.loadouts_json,r.updated_at,p.xp,p.gear_json FROM v2_character_roster r LEFT JOIN v2_companion_progress p ON p.user_id=r.user_id AND p.slot=r.slot WHERE r.user_id=? ORDER BY r.slot").bind(user.id).all();
  for(const row of rows.results||[]){
    if(Number(row.slot)>1)await env.DB.prepare("INSERT OR IGNORE INTO v2_companion_progress(user_id,slot,xp,gear_json,updated_at) VALUES(?,?,0,'{}',?)").bind(user.id,row.slot,now).run();
  }
  const refreshed=await env.DB.prepare("SELECT r.slot,r.character_json,r.equipment_json,r.loadouts_json,r.updated_at,p.xp,p.gear_json FROM v2_character_roster r LEFT JOIN v2_companion_progress p ON p.user_id=r.user_id AND p.slot=r.slot WHERE r.user_id=? ORDER BY r.slot").bind(user.id).all();
  const account=await env.DB.prepare("SELECT active_slot FROM v2_character_accounts WHERE user_id=?").bind(user.id).first();
  const available=new Set((refreshed.results||[]).map(row=>Number(row.slot)));
  let activeSlot=Number(account?.active_slot)||1;
  if(!available.has(activeSlot)){activeSlot=1;await env.DB.prepare("UPDATE v2_character_accounts SET active_slot=1,updated_at=? WHERE user_id=?").bind(now,user.id).run();}
  const roster=(refreshed.results||[]).map(row=>{
    let character={},equipment={},loadouts=[],gear={};
    try{character=JSON.parse(row.character_json||"{}")}catch{}
    try{equipment=JSON.parse(row.equipment_json||"{}")}catch{}
    try{loadouts=JSON.parse(row.loadouts_json||"[]")}catch{}
    try{gear=JSON.parse(row.gear_json||"{}")}catch{}
    const xp=Math.max(0,Number(row.xp)||0),level=Number(row.slot)===1?1:Math.min(100,1+Math.floor(xp/100));
    return {...character,slot:Number(row.slot),xp,level,equipment,loadouts,gear,updatedAt:Number(row.updated_at)||0};
  });
  return {roster,activeSlot,unlocks};
}

async function ensureExpansionTables(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS user_roles (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, role TEXT NOT NULL CHECK(role IN ('moderator','player')), granted_by TEXT, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_bans (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, reason TEXT NOT NULL, banned_by TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS email_bans (email TEXT PRIMARY KEY, reason TEXT NOT NULL, banned_by TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_ip_addresses (ip_address TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, last_seen INTEGER NOT NULL, PRIMARY KEY(ip_address,user_id))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS account_ip_addresses_user_idx ON account_ip_addresses(user_id,last_seen DESC)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS ip_bans (ip_address TEXT PRIMARY KEY, reason TEXT NOT NULL, banned_by TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS player_presence (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, last_seen INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_restrictions (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, restriction_type TEXT NOT NULL CHECK(restriction_type IN ('timeban','timeout')), reason TEXT NOT NULL, expires_at INTEGER NOT NULL, created_by TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_deletion_requests (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_deletion_attempts (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, attempts INTEGER NOT NULL DEFAULT 0, window_started INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_exam_progress (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, practice_attempts INTEGER NOT NULL DEFAULT 0 CHECK(practice_attempts BETWEEN 0 AND 3), practice_passed INTEGER NOT NULL DEFAULT 0, official_attempts INTEGER NOT NULL DEFAULT 0 CHECK(official_attempts BETWEEN 0 AND 2), official_passed INTEGER NOT NULL DEFAULT 0, locked_out INTEGER NOT NULL DEFAULT 0, academy_attempts INTEGER NOT NULL DEFAULT 0, academy_graduated INTEGER NOT NULL DEFAULT 0, commander_approval INTEGER NOT NULL DEFAULT 100 CHECK(commander_approval BETWEEN 0 AND 100), updated_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_exam_attempts (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, exam_type TEXT NOT NULL CHECK(exam_type IN ('practice','official','academy')), questions_json TEXT NOT NULL, answer_key_json TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, submitted_at INTEGER, score INTEGER, passed INTEGER)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS v2_exam_attempts_user_idx ON v2_exam_attempts(user_id,exam_type,expires_at)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_world_progress (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, xp INTEGER NOT NULL DEFAULT 0, completed_count INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_rank_rewards (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, rank INTEGER NOT NULL CHECK(rank BETWEEN 1 AND 60), reward_id TEXT NOT NULL, reward_json TEXT NOT NULL, awarded_at INTEGER NOT NULL, PRIMARY KEY(user_id,rank), UNIQUE(user_id,reward_id))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_companion_progress (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, slot INTEGER NOT NULL CHECK(slot BETWEEN 2 AND 3), xp INTEGER NOT NULL DEFAULT 0 CHECK(xp>=0), gear_json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL, PRIMARY KEY(user_id,slot))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_character_roster (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3), character_json TEXT NOT NULL, equipment_json TEXT NOT NULL DEFAULT '{}', loadouts_json TEXT NOT NULL DEFAULT '[]', updated_at INTEGER NOT NULL, PRIMARY KEY(user_id,slot))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_character_accounts (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, active_slot INTEGER NOT NULL DEFAULT 1 CHECK(active_slot BETWEEN 1 AND 3), updated_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_world_resources (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, wood INTEGER NOT NULL DEFAULT 0, stone INTEGER NOT NULL DEFAULT 0, essence INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_mission_claims (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, mission_id TEXT NOT NULL, claimed_at INTEGER NOT NULL, PRIMARY KEY(user_id,mission_id))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_season_shop_purchases (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, season_key TEXT NOT NULL, item_id TEXT NOT NULL, purchased_at INTEGER NOT NULL, PRIMARY KEY(user_id,season_key,item_id))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS staff_player_reports (id TEXT PRIMARY KEY, reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, reported_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, category TEXT NOT NULL, details TEXT NOT NULL, evidence_ref TEXT, status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_review','resolved','dismissed')), assigned_to TEXT REFERENCES users(id), resolution TEXT, resolved_by TEXT REFERENCES users(id), created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS staff_player_reports_status_idx ON staff_player_reports(status,created_at DESC)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS staff_player_reports_target_idx ON staff_player_reports(reported_user_id,created_at DESC)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_owned_equipment (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, recipe_id TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS v2_owned_equipment_user_idx ON v2_owned_equipment(user_id,created_at)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_inventory_items (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, item_id TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity>=0), updated_at INTEGER NOT NULL, PRIMARY KEY(user_id,item_id))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_base_outposts (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, tier TEXT NOT NULL CHECK(tier IN ('Easy','Medium','Hard')), realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')), level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 12), created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY(user_id,tier))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS v2_base_outposts_realm_idx ON v2_base_outposts(realm_id)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_mission_attempts (id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,mission_id TEXT NOT NULL,stage INTEGER NOT NULL DEFAULT 0 CHECK(stage BETWEEN 0 AND 5),collect_count INTEGER NOT NULL DEFAULT 0 CHECK(collect_count BETWEEN 0 AND 3),started_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,completed_at INTEGER)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS v2_mission_attempts_user_idx ON v2_mission_attempts(user_id,mission_id,completed_at)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_room_tickets (ticket_id TEXT PRIMARY KEY,room_id TEXT NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL,consumed_at INTEGER)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS v2_room_tickets_expiry_idx ON v2_room_tickets(expires_at)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS world_event_rooms (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS world_event_members (room_id TEXT NOT NULL REFERENCES world_event_rooms(id) ON DELETE CASCADE, event_id TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, joined_at INTEGER NOT NULL, PRIMARY KEY(room_id,user_id), UNIQUE(event_id,user_id))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS world_event_rooms_event_idx ON world_event_rooms(event_id,created_at)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS world_event_members_user_idx ON world_event_members(user_id)").run();
  await env.DB.prepare("CREATE TRIGGER IF NOT EXISTS world_event_room_capacity BEFORE INSERT ON world_event_members BEGIN SELECT CASE WHEN (SELECT COUNT(*) FROM world_event_members WHERE room_id=NEW.room_id)>=10 THEN RAISE(ABORT,'Event server is full') END; END").run();
}
async function accountRole(user, env) {
  return isFounderIdentity(user,env.ADMIN_EMAIL) ? "admin" : "player";
}
async function staffUser(request, env) {
  const user = await sessionUser(request, env);
  if (!user) return null;
  return isFounderIdentity(user,env.ADMIN_EMAIL) ? {...user, role:"admin"} : null;
}
function safeSecretMatch(provided,expected) {
  if(typeof provided!=="string"||typeof expected!=="string"||!expected.length||provided.length!==expected.length)return false;
  let mismatch=0;
  for(let i=0;i<expected.length;i++)mismatch|=provided.charCodeAt(i)^expected.charCodeAt(i);
  return mismatch===0;
}
async function clientIpAddress(request) {
  const value=String(request.headers.get("CF-Connecting-IP") || request.cf?.connectingIp || "").trim().toLowerCase();
  return value && value.length<=45 ? value : null;
}
function validIpAddress(value) {
  const ip=String(value||"").trim().toLowerCase();
  const octet="(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)";
  const ipv4=new RegExp("^(?:"+octet+"\\.){3}"+octet+"$");
  if(ipv4.test(ip))return ip;
  if(!ip.includes(":")||!/^[0-9a-f:]+$/i.test(ip))return null;
  try { new URL("http://["+ip+"]/"); return ip; } catch { return null; }
}
async function recordClientIp(env,userId,ip) {
  if(!ip)return;
  await env.DB.prepare("INSERT INTO account_ip_addresses(ip_address,user_id,last_seen) VALUES(?,?,?) ON CONFLICT(ip_address,user_id) DO UPDATE SET last_seen=excluded.last_seen").bind(ip,userId,Date.now()).run();
  await env.DB.prepare("DELETE FROM account_ip_addresses WHERE user_id=? AND ip_address NOT IN (SELECT ip_address FROM account_ip_addresses WHERE user_id=? ORDER BY last_seen DESC LIMIT 30)").bind(userId,userId).run();
}
async function sessionUser(request, env) {
  const token=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token)return null;
  const now=Date.now();
  const row=await env.DB.prepare("SELECT users.id,users.username,users.email,users.created_at FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>? AND NOT EXISTS (SELECT 1 FROM account_bans WHERE account_bans.user_id=users.id) AND NOT EXISTS (SELECT 1 FROM email_bans WHERE email_bans.email=lower(users.email)) AND NOT EXISTS (SELECT 1 FROM account_restrictions ar WHERE ar.user_id=users.id AND ar.expires_at>?)").bind(await hashToken(token),now,now).first();
  if(!row)return null;
  const ip=await clientIpAddress(request);
  if(ip){
    const blocked=await env.DB.prepare("SELECT 1 AS blocked FROM ip_bans WHERE ip_address=?").bind(ip).first();
    if(blocked&&!isFounderIdentity(row,env.ADMIN_EMAIL))return null;
    await recordClientIp(env,row.id,ip);
  }
  return row;
}

export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  const headers = corsHeaders(origin,env);
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  const url = new URL(request.url);
  try {
   if (url.pathname.startsWith('/api/')) await ensureExpansionTables(env);
   const staffResponse=await routeStaff(request,env,url);
   if(staffResponse){
    const staffHeaders=new Headers(staffResponse.headers);
    for(const [key,value] of Object.entries(headers))staffHeaders.set(key,value);
    return new Response(staffResponse.body,{status:staffResponse.status,headers:staffHeaders});
   }
   if (url.pathname === "/api/v3/academy" || url.pathname === "/api/v3/academy/answer") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const academyResponse = await handleV3Academy(request,env,url,user,headers);
    if (academyResponse) return academyResponse;
   }
   if (url.pathname === "/api/v3/onboarding/profile") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const onboardingResponse = await handleV3OnboardingProfile(request,env,url,user,headers);
    if (onboardingResponse) return onboardingResponse;
   }
   if (url.pathname === "/api/v3/mission/movement" || url.pathname === "/api/v3/mission/combat") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const telemetryResponse=await handleV3MissionTelemetry(request,env,url,user,headers);
    if(telemetryResponse)return telemetryResponse;
   }
   if (url.pathname === "/api/v3/endgame/contracts" || url.pathname === "/api/v3/endgame/contracts/claim") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const endgameResponse=await handleV3Endgame(request,env,url,user,headers);
    if(endgameResponse)return endgameResponse;
   }
   if (url.pathname === "/api/v3/campaigns") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const campaignsResponse = await handleV3Campaigns(request,env,url,user,headers);
    if (campaignsResponse) return campaignsResponse;
   }
   if (url.pathname.startsWith("/api/v3/banners")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const bannerResponse = await handleV3Banners(request,env,url,user,headers);
    if (bannerResponse) return bannerResponse;
   }
   if (url.pathname.startsWith("/api/v3/companions")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const companionResponse = await handleV3Companions(request,env,url,user,headers);
    if (companionResponse) return companionResponse;
   }
   if (url.pathname.startsWith("/api/v3/progression")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const progressionResponse = await handleV3Progression(request,env,url,user,headers);
    if (progressionResponse) return progressionResponse;
   }
   if (url.pathname.startsWith("/api/v3/gathering/")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const gatheringResponse = await handleV3Gathering(request,env,url,user,headers);
    if (gatheringResponse) return gatheringResponse;
   }
   if (url.pathname.startsWith("/api/v3/competition/")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const competitionResponse = await handleV3Competition(request,env,url,user,headers);
    if (competitionResponse) return competitionResponse;
   }
   if (url.pathname === "/api/v3/events" || url.pathname.startsWith("/api/v3/events/")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const eventsResponse = await handleV3Events(request,env,url,user,headers);
    if (eventsResponse) return eventsResponse;
   }
   if (url.pathname.startsWith("/api/v3/housing/")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const settlementResponse = await handleV3Settlement(request,env,url,user,headers);
    if (settlementResponse) return settlementResponse;
    const housingResponse = await handleV3Housing(request,env,url,user,headers);
    if (housingResponse) return housingResponse;
   }
   if (url.pathname.startsWith("/api/v3/guilds")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const guildResponse = await handleV3Guilds(request,env,url,user,headers);
    if (guildResponse) return guildResponse;
    const treasuryResponse = await handleV3GuildTreasury(request,env,url,user,headers);
    if (treasuryResponse) return treasuryResponse;
   }
   if (url.pathname === "/api/v3/transport/state" || url.pathname === "/api/v3/transport/claim" || url.pathname === "/api/v3/transport/travel" || url.pathname === "/api/v3/transport/repair" || url.pathname.startsWith("/api/v3/transport/crew/")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const transportResponse = await handleV3Transport(request,env,url,user,headers);
    if (transportResponse) return transportResponse;
   }
   if (url.pathname === "/api/v3/world-state" || url.pathname === "/api/v3/world-state/contribute" || url.pathname === "/api/v3/world-state/operation") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const worldStateResponse = await handleV3WorldState(request,env,url,user,headers);
    if (worldStateResponse) return worldStateResponse;
   }
   if (url.pathname === "/api/v3/crafting/state" || url.pathname === "/api/v3/crafting/craft" || url.pathname === "/api/v3/crafting/inventory" || url.pathname.startsWith("/api/v3/crafting/station/") || url.pathname === "/api/v3/crafting/stations" || url.pathname.startsWith("/api/v3/crafting/refine") || url.pathname.startsWith("/api/v3/crafting/market")) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const economyResponse = await handleV3CraftingEconomy(request,env,url,user,headers);
    if (economyResponse) return economyResponse;
    const craftingResponse = await handleV3Crafting(request,env,url,user,headers);
    if (craftingResponse) return craftingResponse;
   }
   if (url.pathname === "/api/v3/characters/progression" || url.pathname === "/api/v3/characters/materials/claim" || url.pathname === "/api/v3/characters/evolve" || url.pathname === "/api/v3/characters/awaken" || url.pathname === "/api/v3/characters/role" || url.pathname === "/api/v3/characters/story" || url.pathname === "/api/v3/characters/story/advance" || url.pathname === "/api/v3/characters/relationships") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const characterProgressionResponse = await handleV3CharacterProgression(request,env,url,user,headers);
    if (characterProgressionResponse) return characterProgressionResponse;
    const characterCampaignsResponse = await handleV3CharacterCampaigns(request,env,url,user,headers);
    if (characterCampaignsResponse) return characterCampaignsResponse;
   }
   if (["/api/v3/exploration","/api/v3/exploration/field","/api/v3/exploration/puzzle","/api/v3/exploration/camp"].includes(url.pathname)) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const explorationResponse = await handleV3Exploration(request,env,url,user,headers);
    if (explorationResponse) return explorationResponse;
   }
   if (url.pathname === "/api/v3/equipment") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const equipmentResponse = await handleV3Equipment(request,env,url,user,headers);
    if (equipmentResponse) return equipmentResponse;
   }
   if (url.pathname.startsWith("/api/v3/skills") || url.pathname === "/api/v3/battle-reports") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const skillsResponse = await handleV3Skills(request,env,url,user,headers);
    if (skillsResponse) return skillsResponse;
   }
   if(url.pathname==="/api/report"&&request.method==="POST"){
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in before submitting a player report."},401,headers);
    const body=await request.json().catch(()=>({}));
    const username=String(body.username||"").trim(),category=String(body.category||""),details=String(body.details||"").trim(),evidenceRef=String(body.evidenceRef||"").trim().slice(0,500);
    if(!["harassment","cheating","exploiting","abuse","other"].includes(category))return json({error:"Choose a valid report category."},400,headers);
    if(details.length<20||details.length>2000)return json({error:"Report details must be 20–2000 characters."},400,headers);
    const target=await env.DB.prepare("SELECT id FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if(!target)return json({error:"The reported account could not be found."},404,headers);
    if(target.id===user.id)return json({error:"You cannot report your own account."},400,headers);
    const recent=await env.DB.prepare("SELECT COUNT(*) AS count FROM staff_player_reports WHERE reporter_id=? AND created_at>?").bind(user.id,Date.now()-60*60*1000).first();
    if(Number(recent?.count||0)>=5)return json({error:"You have reached the report limit. Try again later."},429,headers);
    const now=Date.now(),id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO staff_player_reports(id,reporter_id,reported_user_id,category,details,evidence_ref,status,created_at,updated_at) VALUES(?,?,?,?,?,?,'open',?,?)").bind(id,user.id,target.id,category,details,evidenceRef||null,now,now).run();
    return json({ok:true,reportId:id},201,headers);
   }
   if (url.pathname === "/api/health" && request.method === "GET") return json({ok:true,service:"Grand Concordance account service"},200,headers);
   if (url.pathname === "/api/ready" && request.method === "GET") {
    try {
      await env.DB.prepare("SELECT 1 AS ready").first();
      const requiredTables = ["users","v3_player_identity","v3_banner_definitions","v3_guilds","v3_mount_collection","v3_event_spectacles","v3_pvp_tournaments","v3_guild_leadership_history"];
      const tableRows = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('users','v3_player_identity','v3_banner_definitions','v3_guilds','v3_mount_collection','v3_event_spectacles','v3_pvp_tournaments','v3_guild_leadership_history')").all();
      const available = new Set((tableRows.results || []).map(row => row.name));
      const schemaReady = requiredTables.every(name => available.has(name));
      if (!schemaReady) return json({ok:false,ready:false,checks:{database:"available",schema:"incomplete"}},503,headers);
      return json({ok:true,ready:true,checks:{database:"available",schema:"ready"}},200,headers);
    } catch {
      return json({ok:false,ready:false,checks:{database:"unavailable",schema:"unknown"}},503,headers);
    }
   }
   if (url.pathname === "/api/ready" && request.method === "GET") {
    try {
      await env.DB.prepare("SELECT 1 AS ready").first();
      const requiredTables = ["users","v3_player_identity","v3_banner_definitions","v3_guilds","v3_mount_collection","v3_event_spectacles","v3_pvp_tournaments","v3_guild_leadership_history"];
      const tableRows = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('users','v3_player_identity','v3_banner_definitions','v3_guilds','v3_mount_collection','v3_event_spectacles','v3_pvp_tournaments','v3_guild_leadership_history')").all();
      const available = new Set((tableRows.results || []).map(row => row.name));
      const schemaReady = requiredTables.every(name => available.has(name));
      if (!schemaReady) return json({ok:false,ready:false,checks:{database:"available",schema:"incomplete"}},503,headers);
      return json({ok:true,ready:true,checks:{database:"available",schema:"ready"}},200,headers);
    } catch {
      return json({ok:false,ready:false,checks:{database:"unavailable",schema:"unknown"}},503,headers);
    }
   }
   if (url.pathname === "/api/register" && request.method === "POST") {
    const body = await request.json();
    const username = String(body.username||"").trim();
    const email = String(body.email||"").trim().toLowerCase();
    const password = String(body.password||"");
    const founderEmail=String(env.ADMIN_EMAIL||"").trim().toLowerCase();
    const usernameCheck = validateV3Username(username, { email, founderEmail });
    if (!usernameCheck.valid) return json({error:usernameCheck.error},400,headers);
    if(founderEmail&&email===founderEmail&&username!=="OJ_Founder")return json({error:"The configured Founder email is reserved for the exact OJ_Founder username."},403,headers);
    if(username==="OJ_Founder"){
      if(email!==founderEmail)return json({error:"The Founder username is reserved for the configured Founder email."},403,headers);
      const founderBootstrapSecret=String(env.FOUNDER_BOOTSTRAP_SECRET||"");
      if(founderBootstrapSecret.length<32||!safeSecretMatch(body.founderBootstrapCode,founderBootstrapSecret))return json({error:"The one-time Founder setup code is missing, too weakly configured, or incorrect."},403,headers);
      const founderExists=await env.DB.prepare("SELECT id FROM users WHERE email=? OR username=? COLLATE NOCASE").bind(founderEmail,"OJ_Founder").first();
      if(founderExists)return json({error:"The Founder account has already been created. Sign in instead."},409,headers);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return json({error:"Enter a valid email address."},400,headers);
    if (password.length<10 || password.length>128) return json({error:"Password must be 10–128 characters."},400,headers);
    const emailBan = await env.DB.prepare("SELECT reason FROM email_bans WHERE email=?").bind(email).first();
    if (emailBan) return json({error:"This email address is not permitted to register. Reason: "+emailBan.reason},403,headers);
    const registrationIp=await clientIpAddress(request);
    const ipBan=registrationIp?await env.DB.prepare("SELECT reason FROM ip_bans WHERE ip_address=?").bind(registrationIp).first():null;
    const founderRegistration=username==="OJ_Founder"&&email===String(env.ADMIN_EMAIL||"").trim().toLowerCase();
    if(ipBan&&!founderRegistration)return json({error:"This network address is not permitted to access the game. Reason: "+ipBan.reason},403,headers);
    const salt = randomToken();
    const digest = await passwordHash(password,salt);
    const id = crypto.randomUUID();
    const registeredAt=Date.now();
    try {
      await env.DB.prepare("INSERT INTO users (id,username,email,password_hash,password_salt,created_at) VALUES (?,?,?,?,?,?)").bind(id,username,email,digest,salt,registeredAt).run();
    } catch (e) { return json({error:"That username or email is already registered."},409,headers); }
    // Every new account receives a one-time starter Gold grant. Account resets do not re-run registration.
    await env.DB.prepare("INSERT OR IGNORE INTO v3_player_wallets(user_id,gold,updated_at) VALUES(?,1000,?)").bind(id,registeredAt).run();
    await recordClientIp(env,id,registrationIp);
    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").bind(await hashToken(token),id,Date.now()+604800000).run();
    return json({token,user:{id,username,email}},201,headers);
   }
   if (url.pathname === "/api/login" && request.method === "POST") {
    const body = await request.json().catch(()=>({}));
    const identifier = String(body.identity||body.email||body.username||body.accountId||"").normalize("NFKC").trim();
    const normalized = identifier.toLowerCase();
    const password = String(body.password||"");
    if(identifier.length<3||identifier.length>254||password.length>128)return json({error:"Account identifier or password is incorrect."},401,headers);
    const now=Date.now();
    const loginIp=await clientIpAddress(request);
    const ipHash=loginIp?await hashToken("login-ip:"+loginIp):null;
    const emailBan=identifier.includes("@")?await env.DB.prepare("SELECT reason FROM email_bans WHERE email=?").bind(normalized).first():null;
    if(emailBan)return json({error:"This email address is not permitted to access the game. Reason: "+emailBan.reason},403,headers);
    const user=await env.DB.prepare("SELECT id,username,email,password_hash,password_salt FROM users WHERE email=? OR username=? COLLATE NOCASE OR id=? LIMIT 1").bind(normalized,identifier,identifier).first();
    const identityHash=await hashToken(user?"login-user:"+user.id:"login-identity:"+normalized);
    const attempt=await env.DB.prepare("SELECT attempts,window_started,locked_until FROM v3_login_attempts WHERE identity_hash=?").bind(identityHash).first();
    if(Number(attempt?.locked_until||0)>now)return json({error:"This account is temporarily locked after repeated unsuccessful sign-in attempts. You can request a staff-reviewed unlock.",unlockRequestAvailable:true,retryAfterSeconds:Math.ceil((Number(attempt.locked_until)-now)/1000)},429,headers);
    const submittedHash=await passwordHash(password,user?.password_salt||"invalid-grand-concordance-login-salt");
    if(!user||!constantTimeEqual(submittedHash,user.password_hash)){
      await env.DB.prepare("INSERT OR IGNORE INTO v3_login_attempts(identity_hash,attempts,window_started,locked_until,last_ip_hash,updated_at) VALUES(?,0,?,0,?,?)").bind(identityHash,now,ipHash,now).run();
      await env.DB.prepare("UPDATE v3_login_attempts SET attempts=CASE WHEN ?-window_started>=900000 THEN 1 ELSE attempts+1 END,window_started=CASE WHEN ?-window_started>=900000 THEN ? ELSE window_started END,locked_until=CASE WHEN (CASE WHEN ?-window_started>=900000 THEN 1 ELSE attempts+1 END)>=5 THEN ?+900000 ELSE 0 END,last_ip_hash=?,updated_at=? WHERE identity_hash=?").bind(now,now,now,now,now,ipHash,now,identityHash).run();
      const latest=await env.DB.prepare("SELECT attempts,locked_until FROM v3_login_attempts WHERE identity_hash=?").bind(identityHash).first();
      const locked=Number(latest?.locked_until||0)>now;
      return json({error:locked?"This account is temporarily locked after five unsuccessful sign-in attempts. You can request a staff-reviewed unlock.":"Account identifier or password is incorrect.",unlockRequestAvailable:locked},locked?429:401,headers);
    }
    const ipBan=loginIp?await env.DB.prepare("SELECT reason FROM ip_bans WHERE ip_address=?").bind(loginIp).first():null;
    if(ipBan&&!isFounderIdentity(user,env.ADMIN_EMAIL))return json({error:"This network address is not permitted to access the game. Reason: "+ipBan.reason},403,headers);
    const permanentBan=await env.DB.prepare("SELECT reason FROM account_bans WHERE user_id=?").bind(user.id).first();
    if(permanentBan)return json({error:"This account is banned. Reason: "+permanentBan.reason},403,headers);
    const restriction=await env.DB.prepare("SELECT restriction_type,reason,expires_at FROM account_restrictions WHERE user_id=? AND expires_at>?").bind(user.id,now).first();
    if(restriction)return json({error:"This account is under a "+restriction.restriction_type+" until "+new Date(restriction.expires_at).toISOString()+". Reason: "+restriction.reason},403,headers);
    await env.DB.prepare("DELETE FROM v3_login_attempts WHERE identity_hash=?").bind(identityHash).run();
    await recordClientIp(env,user.id,loginIp);
    const token=randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").bind(await hashToken(token),user.id,now+604800000).run();
    return json({token,user:{id:user.id,username:user.username,email:user.email}},200,headers);
   }
   if(url.pathname==="/api/account/unlock-request"&&request.method==="POST"){
    const body=await request.json().catch(()=>({}));
    const identifier=String(body.identifier||"").normalize("NFKC").trim();
    const reason=String(body.reason||"").trim();
    if(identifier.length<3||identifier.length>254||reason.length<10||reason.length>1000)return json({error:"Enter your account email, username or account ID and a reason between 10 and 1,000 characters."},400,headers);
    const normalized=identifier.toLowerCase();
    const account=await env.DB.prepare("SELECT id FROM users WHERE email=? OR username=? COLLATE NOCASE OR id=? LIMIT 1").bind(normalized,identifier,identifier).first();
    const identityHash=await hashToken(account?"login-user:"+account.id:"login-identity:"+normalized);
    const now=Date.now();
    const recent=await env.DB.prepare("SELECT request_id FROM v3_account_unlock_requests WHERE identity_hash=? AND created_at>? ORDER BY created_at DESC LIMIT 1").bind(identityHash,now-600000).first();
    if(!recent){
      await env.DB.prepare("INSERT INTO v3_account_unlock_requests(request_id,identity_hash,identifier,reason,status,created_at,updated_at) VALUES(?,?,?,?,'open',?,?)").bind(crypto.randomUUID(),identityHash,identifier,reason,now,now).run();
    }
    return json({ok:true,message:"If your account can be located, your unlock request has been submitted for staff review. Do not include your password or authentication codes."},202,headers);
   }
   if(url.pathname==="/api/staff/account-unlock-requests"&&request.method==="GET"){
    const staffUser=await sessionUser(request,env);
    if(!staffUser)return json({error:"Please sign in again."},401,headers);
    const badge=await staffBadgeStatus(staffUser,env);
    if(!badge.role||badge.role==="none")return json({error:"Staff access is required."},403,headers);
    const rows=await env.DB.prepare("SELECT request_id,identifier,reason,status,created_at,updated_at FROM v3_account_unlock_requests WHERE status='open' ORDER BY created_at ASC LIMIT 100").all();
    return json({requests:rows.results||[]},200,headers);
   }
   if(url.pathname==="/api/staff/account-unlock-requests/review"&&request.method==="POST"){
    const staffUser=await sessionUser(request,env);
    if(!staffUser)return json({error:"Please sign in again."},401,headers);
    const badge=await staffBadgeStatus(staffUser,env);
    if(!badge.role||badge.role==="none")return json({error:"Staff access is required."},403,headers);
    const body=await request.json().catch(()=>({}));
    const requestId=String(body.requestId||"");
    const decision=String(body.decision||"");
    const note=String(body.note||"").trim().slice(0,500);
    if(!/^[0-9a-f-]{36}$/i.test(requestId)||!["approve","reject"].includes(decision))return json({error:"Choose a valid unlock request and review decision."},400,headers);
    const item=await env.DB.prepare("SELECT identity_hash,status FROM v3_account_unlock_requests WHERE request_id=?").bind(requestId).first();
    if(!item||item.status!=="open")return json({error:"That unlock request is no longer awaiting review."},409,headers);
    const now=Date.now();
    const status=decision==="approve"?"approved":"rejected";
    if(decision==="approve")await env.DB.prepare("DELETE FROM v3_login_attempts WHERE identity_hash=?").bind(item.identity_hash).run();
    const updated=await env.DB.prepare("UPDATE v3_account_unlock_requests SET status=?,updated_at=?,reviewed_by=?,review_note=? WHERE request_id=? AND status='open'").bind(status,now,staffUser.id,note,requestId).run();
    if(!updated?.meta?.changes)return json({error:"That unlock request changed during review. Refresh and try again."},409,headers);
    return json({ok:true,status},200,headers);
   }
   if (url.pathname === "/api/me" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if(!user)return json({error:"Your session has expired or the account is restricted. Please sign in again."},401,headers);
    const staffBadge=await staffBadgeStatus(user,env);
    return json({user:{...user,role:await accountRole(user,env),staffRole:staffBadge.role,staffOnLeave:staffBadge.onLeave,staffLeaveEndsAt:staffBadge.leaveEndsAt}},200,headers);
   }
   if (url.pathname === "/api/v3/identity" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const row = await env.DB.prepare("SELECT campaign,branch,onboarding_stage,selected_at FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
    return json({identity:buildV3IdentityState(row),campaigns:{light:["Terrafort Legion","Naval Defence","Aerial Defence"],dark:["Dreadmarch Covenant","Abyssal Dominion","Ebonwing Host"]}},200,headers);
   }
   if (url.pathname === "/api/v3/identity/selection" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json().catch(()=>({}));
    const selection = validateV3CampaignSelection(body.campaign,body.branch);
    if (!selection.valid) return json({error:selection.error},400,headers);
    const existing = await env.DB.prepare("SELECT campaign,branch,onboarding_stage,selected_at FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
    if (existing) return json({error:"Your campaign and branch have already been selected. Use account reset to begin again.",identity:buildV3IdentityState(existing)},409,headers);
    const now = Date.now();
    try {
      await env.DB.prepare("INSERT INTO v3_player_identity(user_id,campaign,branch,onboarding_stage,selected_at,updated_at) VALUES(?,?,?,'commander-introduction',?,?)").bind(user.id,selection.campaign,selection.branch,now,now).run();
    } catch (error) {
      const current = await env.DB.prepare("SELECT campaign,branch,onboarding_stage,selected_at FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
      if (current) return json({error:"Your campaign and branch have already been selected. Use account reset to begin again.",identity:buildV3IdentityState(current)},409,headers);
      throw error;
    }
    const onboardingRow = await env.DB.prepare("SELECT profile_json FROM v3_onboarding_profiles WHERE user_id=?").bind(user.id).first();
    if (onboardingRow?.profile_json) {
      let openingProfile = {};
      try { openingProfile = JSON.parse(onboardingRow.profile_json) || {}; } catch {}
      if (openingProfile.mainCharacter && openingProfile.starterCompanion) {
        const secureSample = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
        const coMain = createV3CoMainCharacter(openingProfile.mainCharacter, secureSample);
        if (coMain.valid) {
          openingProfile.coMainCharacter = coMain.character;
          openingProfile.commanderPersonality = chooseV3CommanderPersonality(secureSample);
          openingProfile.supportLastUsedAt = null;
          openingProfile.selectedCampaign = selection.campaign;
          await env.DB.prepare("UPDATE v3_onboarding_profiles SET profile_json=?,stage='branch-selection',updated_at=? WHERE user_id=?")
            .bind(JSON.stringify(openingProfile),now,user.id).run();
        }
      }
    }
    return json({ok:true,identity:buildV3IdentityState({campaign:selection.campaign,branch:selection.branch,onboarding_stage:"commander-introduction",selected_at:now})},201,headers);
   }
   if (url.pathname === "/api/v3/identity/stage" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json().catch(()=>({}));
    const current = await env.DB.prepare("SELECT campaign,branch,onboarding_stage,selected_at FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
    if (!current) return json({error:"Choose a campaign and branch before continuing onboarding."},409,headers);
    const transition = validateV3OnboardingTransition(current.onboarding_stage,body.stage);
    if (!transition.valid) return json({error:transition.error,identity:buildV3IdentityState(current)},409,headers);
    const now = Date.now();
    const update = await env.DB.prepare("UPDATE v3_player_identity SET onboarding_stage=?,updated_at=? WHERE user_id=? AND onboarding_stage=?").bind(transition.stage,now,user.id,current.onboarding_stage).run();
    const latest = await env.DB.prepare("SELECT campaign,branch,onboarding_stage,selected_at FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
    if (!update.meta?.changes) return json({error:"Your onboarding state changed in another session. Refresh and continue.",identity:buildV3IdentityState(latest)},409,headers);
    return json({ok:true,identity:buildV3IdentityState(latest)},200,headers);
   }
   if (url.pathname === "/api/profile" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const saved = await env.DB.prepare("SELECT save_json,updated_at FROM player_saves WHERE user_id=?").bind(user.id).first();
    let save = {};
    if (saved?.save_json) {
      try { save = JSON.parse(saved.save_json); } catch (e) { console.error("Invalid saved profile data for account",user.id); }
    }
    const character = save.character || {};
    const stats = save.stats || {};
    const achievements = Array.isArray(save.achievements) ? save.achievements.length : 0;
    const staffBadge = await staffBadgeStatus(user,env);
    return json({
      user:{username:user.username,email:user.email,createdAt:user.created_at,role:await accountRole(user,env),staffRole:staffBadge.role,staffOnLeave:staffBadge.onLeave},
      profile:{
        characterName:character.name || user.username,
        rank:Number(character.rank)||null,
        branch:character.branch||"Not selected",
        race:character.race||"Not selected",
        merit:Number(character.merit)||0,
        successfulMissions:Number(character.successfulMissions)||0,
        battles:Number(stats.battles)||0,
        wins:Number(stats.wins)||0,
        discoveredLocations:Array.isArray(save.discovered)?save.discovered.length:0,
        achievements
      },
      save:{exists:Boolean(saved),updatedAt:saved?.updated_at||null}
    },200,headers);
   }
   if (url.pathname === "/api/account/reset" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const loginIdentityHash = await hashToken("login-user:" + user.id);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM player_saves WHERE user_id=?").bind(user.id),
      env.DB.prepare("DELETE FROM v3_player_identity WHERE user_id=?").bind(user.id),
      env.DB.prepare("DELETE FROM v3_onboarding_profiles WHERE user_id=?").bind(user.id),
      env.DB.prepare("DELETE FROM v3_login_attempts WHERE identity_hash=?").bind(loginIdentityHash),
      env.DB.prepare("DELETE FROM account_deletion_requests WHERE user_id=?").bind(user.id)
    ]);
    return json({ok:true,characterCreationRequired:true,resetAt:Date.now()},200,headers);
   }
   if (url.pathname === "/api/account/delete" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json();
    const password = String(body.password || "");
    if (!password || password.length > 128) return json({error:"Enter your current account password."},400,headers);
    const now = Date.now();
    const attempt = await env.DB.prepare("SELECT attempts,window_started FROM account_deletion_attempts WHERE user_id=?").bind(user.id).first();
    if (attempt && now - attempt.window_started < 15*60*1000 && attempt.attempts >= 5) {
      return json({error:"Too many incorrect password attempts. Please wait 15 minutes before trying again."},429,headers);
    }
    const credentials = await env.DB.prepare("SELECT password_hash,password_salt FROM users WHERE id=?").bind(user.id).first();
    if (!credentials) return json({error:"Account not found."},404,headers);
    const submitted = await passwordHash(password,credentials.password_salt);
    if (!constantTimeEqual(submitted,credentials.password_hash)) {
      await env.DB.prepare("INSERT INTO account_deletion_attempts (user_id,attempts,window_started) VALUES (?,1,?) ON CONFLICT(user_id) DO UPDATE SET attempts=CASE WHEN ?-window_started>=900000 THEN 1 ELSE attempts+1 END,window_started=CASE WHEN ?-window_started>=900000 THEN ? ELSE window_started END").bind(user.id,now,now,now,now).run();
      return json({error:"The password is incorrect. Your account has not been deleted."},401,headers);
    }
    await env.DB.prepare("DELETE FROM v3_guild_duties WHERE assigned_to=? OR assigned_by=?").bind(user.id,user.id).run();
    await env.DB.prepare("DELETE FROM v3_guilds WHERE founder_user_id=?").bind(user.id).run();
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(user.id).run();
    return json({ok:true,deleted:true},200,headers);
   }
   if (url.pathname === "/api/leaderboards" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const rows = await env.DB.prepare("SELECT users.id,users.username,player_saves.save_json FROM users JOIN player_saves ON player_saves.user_id=users.id").all();
    const players=(rows.results||[]).map(row=>{
      let save={};try{save=JSON.parse(row.save_json)||{}}catch(e){}
      const c=save.character||{},s=save.stats||{},ach=Object.values(save.achievements||{}).filter(a=>Number(a?.level)>0||Number(a?.prestige)>0).length;
      if(!c.characterCreated||!String(c.name||"").trim())return null;
      const power=Math.max(0,Math.round((Number(c.rank)||0)*1000+(Number(s.wins)||0)*25+(Number(c.successfulMissions)||0)*40+(Array.isArray(save.discovered)?save.discovered.length:0)*100+ach*20+(Array.isArray(save.secretCompleted)?save.secretCompleted.length:0)*75+(Number(save.endgameDispatchCount)||0)*50));
      return {id:row.id,username:row.username,branch:String(c.branch||"Unassigned"),rank:Number(c.rank)||0,power};
    }).filter(Boolean).sort((a,b)=>b.power-a.power||b.rank-a.rank||a.username.localeCompare(b.username));
    const current=players.find(x=>x.id===user.id);
    const branchPlayers=current?players.filter(x=>x.branch===current.branch):[];
    const worldRank=current?players.findIndex(x=>x.id===user.id)+1:null;
    const branchRank=current?branchPlayers.findIndex(x=>x.id===user.id)+1:null;
    const visible=players.slice(0,100).map((p,i)=>{const {id,...publicPlayer}=p;return {...publicPlayer,worldRank:i+1,branchRank:players.filter(x=>x.branch===p.branch).findIndex(x=>x.id===p.id)+1,isCurrentUser:p.id===user.id}});
    if(current&&worldRank>100){const {id,...publicPlayer}=current;visible.push({...publicPlayer,worldRank,branchRank,isCurrentUser:true})}
    const worldLeaders=visible.slice(0,20);
    const branchLeaders=branchPlayers.slice(0,20).map((p,i)=>{const {id,...publicPlayer}=p;return {...publicPlayer,branchRank:i+1,worldRank:players.findIndex(x=>x.id===p.id)+1,isCurrentUser:p.id===user.id}});
    return json({players:visible,worldLeaders,branchLeaders,totalPlayers:players.length,currentUser:current?{worldRank,branchRank,power:current.power}:null},200,headers);
   }
   if (url.pathname === "/api/world-events" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const rows=await env.DB.prepare("SELECT world_event_rooms.id,world_event_rooms.event_id,world_event_rooms.created_at,COUNT(world_event_members.user_id) AS player_count FROM world_event_members JOIN world_event_rooms ON world_event_rooms.id=world_event_members.room_id WHERE world_event_members.user_id=? GROUP BY world_event_rooms.id").bind(user.id).all();
    const rooms=[];
    for(const room of rows.results||[]){
      const members=await env.DB.prepare("SELECT users.username FROM world_event_members JOIN users ON users.id=world_event_members.user_id WHERE world_event_members.room_id=? ORDER BY world_event_members.joined_at").bind(room.id).all();
      rooms.push({eventId:room.event_id,roomId:room.id,playerCount:room.player_count,players:(members.results||[]).map(x=>x.username)});
    }
    return json({rooms},200,headers);
   }
   if (url.pathname === "/api/world-events/join" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body=await request.json(),eventId=String(body.eventId||"");
    const [eventSlug,eventYear]=eventId.split("-");
    const yearNumber=Number(eventYear),currentYear=new Date().getUTCFullYear();
    if(!/^[a-z][a-z0-9_]{0,30}$/i.test(eventSlug||"")||!/^\d{4}$/.test(eventYear||"")||yearNumber<currentYear-1||yearNumber>currentYear+1)return json({error:"Invalid event identifier."},400,headers);
    const monthlyEvent=getV2SeasonalModifier(new Date());
    const rankState=await getV2WorldRank(env,user.id);
    if(!canJoinV2MonthlyWorldEvent(eventId,rankState.rank,monthlyEvent))return json({error:"The current monthly co-op event requires world rank 15 and an active event window."},403,headers);
    const existing=await env.DB.prepare("SELECT room_id FROM world_event_members WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
    if(existing){
      const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM world_event_members WHERE room_id=?").bind(existing.room_id).first();
      return json({ok:true,roomId:existing.room_id,playerCount:count?.n||1},200,headers);
    }
    const candidates=await env.DB.prepare("SELECT id FROM world_event_rooms WHERE event_id=? ORDER BY created_at ASC LIMIT 100").bind(eventId).all();
    let roomId=null;
    for(const room of candidates.results||[]){
      try{
        const result=await env.DB.prepare("INSERT INTO world_event_members (room_id,event_id,user_id,joined_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM world_event_members WHERE room_id=?)<10").bind(room.id,eventId,user.id,Date.now(),room.id).run();
        if(Number(result.meta?.changes)>0){roomId=room.id;break}
      }catch(e){if(!String(e?.message||"").includes("full"))throw e}
    }
    if(!roomId){
      roomId=crypto.randomUUID();
      await env.DB.batch([
        env.DB.prepare("INSERT INTO world_event_rooms (id,event_id,created_at) VALUES (?,?,?)").bind(roomId,eventId,Date.now()),
        env.DB.prepare("INSERT INTO world_event_members (room_id,event_id,user_id,joined_at) VALUES (?,?,?,?)").bind(roomId,eventId,user.id,Date.now())
      ]);
    }
    const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM world_event_members WHERE room_id=?").bind(roomId).first();
    return json({ok:true,roomId,playerCount:count?.n||1,capacity:10},200,headers);
   }
   if (url.pathname === "/api/world-events/leave" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body=await request.json(),eventId=String(body.eventId||"");
    if(!/^[A-Za-z0-9_-]{1,48}$/.test(eventId))return json({error:"Invalid event identifier."},400,headers);
    const room=await env.DB.prepare("SELECT room_id FROM world_event_members WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
    if(room){
      await env.DB.prepare("DELETE FROM world_event_members WHERE event_id=? AND user_id=?").bind(eventId,user.id).run();
      await env.DB.prepare("DELETE FROM world_event_rooms WHERE id=? AND NOT EXISTS (SELECT 1 FROM world_event_members WHERE room_id=?)").bind(room.room_id,room.room_id).run();
    }
    return json({ok:true,left:Boolean(room)},200,headers);
   }
   if (url.pathname === "/api/presence" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const now = Date.now();
    await env.DB.prepare("INSERT INTO player_presence (user_id,last_seen) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET last_seen=excluded.last_seen").bind(user.id,now).run();
    return json({ok:true,lastSeen:now},200,headers);
   }
   if (url.pathname === "/api/admin/users" && request.method === "GET") {
    const actor = await staffUser(request,env);
    if (!actor) return json({error:"Staff permission required."},403,headers);
    const rows = await env.DB.prepare("SELECT users.username, users.email, users.created_at, COALESCE(user_roles.role,'player') AS stored_role, player_presence.last_seen, account_bans.reason AS ban_reason, account_restrictions.restriction_type, account_restrictions.reason AS restriction_reason, account_restrictions.expires_at FROM users LEFT JOIN user_roles ON user_roles.user_id=users.id LEFT JOIN player_presence ON player_presence.user_id=users.id LEFT JOIN account_bans ON account_bans.user_id=users.id LEFT JOIN account_restrictions ON account_restrictions.user_id=users.id ORDER BY users.created_at DESC LIMIT 200").all();
    const now=Date.now();
    const users = (rows.results || []).map(row => ({username:row.username,createdAt:row.created_at,role:(row.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase() && env.ADMIN_EMAIL ? "admin" : row.stored_role,lastSeen:row.last_seen||null,banned:Boolean(row.ban_reason),banReason:row.ban_reason||null,restriction:row.expires_at>now?row.restriction_type:null,restrictionReason:row.expires_at>now?row.restriction_reason:null,restrictionExpiresAt:row.expires_at>now?row.expires_at:null,active:Boolean(row.last_seen && now-row.last_seen<1800000)}));
    return json({users},200,headers);
   }
   if (url.pathname === "/api/admin/role" && request.method === "POST") {
    const actor = await sessionUser(request,env);
    if (!actor || await accountRole(actor,env) !== "admin") return json({error:"Only the administrator can assign moderator roles."},403,headers);
    const body = await request.json();
    const username = String(body.username||"").trim();
    const role = String(body.role||"");
    if (!username || !["moderator","player"].includes(role)) return json({error:"Provide a username and role of moderator or player."},400,headers);
    const target = await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if (!target) return json({error:"Player not found."},404,headers);
    if ((target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase()) return json({error:"The administrator role cannot be changed."},403,headers);
    if (role === "moderator") await env.DB.prepare("INSERT INTO user_roles (user_id,role,granted_by,created_at) VALUES (?,'moderator',?,?) ON CONFLICT(user_id) DO UPDATE SET role='moderator',granted_by=excluded.granted_by,created_at=excluded.created_at").bind(target.id,actor.id,Date.now()).run();
    else await env.DB.prepare("DELETE FROM user_roles WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username,role},200,headers);
   }
    if (url.pathname === "/api/admin/ip-bans" && request.method === "GET") {
     const actor=await staffUser(request,env);
     if(!actor||!isFounderIdentity(actor,env.ADMIN_EMAIL))return json({error:"Founder permission required."},403,headers);
     const rows=await env.DB.prepare("SELECT ip_address,reason,created_at FROM ip_bans ORDER BY created_at DESC LIMIT 500").all();
     return json({bans:rows.results||[]},200,headers);
    }
    if (url.pathname === "/api/admin/ip-history" && request.method === "GET") {
     const actor=await staffUser(request,env);
     if(!actor||!isFounderIdentity(actor,env.ADMIN_EMAIL))return json({error:"Founder permission required."},403,headers);
     const username=String(url.searchParams.get("username")||"").trim();
     const target=await env.DB.prepare("SELECT id FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
     if(!target)return json({error:"Player not found."},404,headers);
     const rows=await env.DB.prepare("SELECT ip_address,last_seen FROM account_ip_addresses WHERE user_id=? ORDER BY last_seen DESC LIMIT 30").bind(target.id).all();
     return json({username,addresses:rows.results||[]},200,headers);
    }
    if (url.pathname === "/api/admin/ip-ban" && request.method === "POST") {
     const actor=await staffUser(request,env);
     if(!actor||!isFounderIdentity(actor,env.ADMIN_EMAIL))return json({error:"Founder permission required."},403,headers);
     const body=await request.json().catch(()=>({}));
     const ip=validIpAddress(body.ipAddress);
     const reason=String(body.reason||"Violation of game rules").trim().slice(0,500);
     if(!ip)return json({error:"Enter a valid IPv4 or IPv6 address."},400,headers);
     await env.DB.prepare("INSERT INTO ip_bans(ip_address,reason,banned_by,created_at) VALUES(?,?,?,?) ON CONFLICT(ip_address) DO UPDATE SET reason=excluded.reason,banned_by=excluded.banned_by,created_at=excluded.created_at").bind(ip,reason,actor.id,Date.now()).run();
     const affected=await env.DB.prepare("SELECT COUNT(DISTINCT user_id) AS count FROM account_ip_addresses WHERE ip_address=?").bind(ip).first();
     return json({ok:true,ipAddress:ip,accountsSeen:Number(affected?.count)||0},200,headers);
    }
    if (url.pathname === "/api/admin/ip-unban" && request.method === "POST") {
     const actor=await staffUser(request,env);
     if(!actor||!isFounderIdentity(actor,env.ADMIN_EMAIL))return json({error:"Founder permission required."},403,headers);
     const body=await request.json().catch(()=>({}));
     const ip=validIpAddress(body.ipAddress);
     if(!ip)return json({error:"Enter a valid IPv4 or IPv6 address."},400,headers);
     await env.DB.prepare("DELETE FROM ip_bans WHERE ip_address=?").bind(ip).run();
     return json({ok:true,ipAddress:ip},200,headers);
    }
   if (url.pathname === "/api/admin/email-bans" && request.method === "GET") {
    const actor = await staffUser(request,env);
    if (!actor || !isFounderIdentity(actor,env.ADMIN_EMAIL)) return json({error:"Founder permission required."},403,headers);
    const rows = await env.DB.prepare("SELECT email,reason,created_at FROM email_bans ORDER BY created_at DESC LIMIT 500").all();
    return json({bans:rows.results||[]},200,headers);
   }
   if (url.pathname === "/api/admin/email-ban" && request.method === "POST") {
    const actor = await staffUser(request,env);
    if (!actor || !isFounderIdentity(actor,env.ADMIN_EMAIL)) return json({error:"Founder permission required."},403,headers);
    const body = await request.json().catch(()=>({}));
    const email = String(body.email||"").trim().toLowerCase();
    const reason = String(body.reason||"Violation of game rules").trim().slice(0,500);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return json({error:"Enter a valid email address."},400,headers);
    if (email === String(env.ADMIN_EMAIL||"").trim().toLowerCase()) return json({error:"The founder email address cannot be banned."},403,headers);
    await env.DB.prepare("INSERT INTO email_bans(email,reason,banned_by,created_at) VALUES(?,?,?,?) ON CONFLICT(email) DO UPDATE SET reason=excluded.reason,banned_by=excluded.banned_by,created_at=excluded.created_at").bind(email,reason,actor.id,Date.now()).run();
    const affected = await env.DB.prepare("SELECT id FROM users WHERE lower(email)=?").bind(email).all();
    for (const row of affected.results||[]) await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(row.id).run();
    return json({ok:true,email,accountsAffected:(affected.results||[]).length},200,headers);
   }
   if (url.pathname === "/api/admin/email-unban" && request.method === "POST") {
    const actor = await staffUser(request,env);
    if (!actor || !isFounderIdentity(actor,env.ADMIN_EMAIL)) return json({error:"Founder permission required."},403,headers);
    const body = await request.json().catch(()=>({}));
    const email = String(body.email||"").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return json({error:"Enter a valid email address."},400,headers);
    await env.DB.prepare("DELETE FROM email_bans WHERE email=?").bind(email).run();
    return json({ok:true,email},200,headers);
   }
   if (url.pathname === "/api/admin/ban" && request.method === "POST") {
    const actor = await staffUser(request,env);
    if (!actor) return json({error:"Staff permission required."},403,headers);
    const body = await request.json();
    const username = String(body.username||"").trim();
    const reason = String(body.reason||"Violation of game rules").trim().slice(0,500);
    const target = await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if (!target) return json({error:"Player not found."},404,headers);
    const targetRole = await accountRole(target,env);
    if (target.id===actor.id || (target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase() || (actor.role === "moderator" && targetRole !== "player")) return json({error:"You cannot moderate this account."},403,headers);
    await env.DB.prepare("INSERT INTO account_bans (user_id,reason,banned_by,created_at) VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET reason=excluded.reason,banned_by=excluded.banned_by,created_at=excluded.created_at").bind(target.id,reason,actor.id,Date.now()).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username},200,headers);
   }
   if (url.pathname === "/api/admin/kick" && request.method === "POST") {
    const actor = await staffUser(request,env);
    if (!actor) return json({error:"Staff permission required."},403,headers);
    const body=await request.json(),username=String(body.username||"").trim();
    const target=await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if(!target)return json({error:"Player not found."},404,headers);
    const targetRole=await accountRole(target,env);
    if(target.id===actor.id||(target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase()||(actor.role==="moderator"&&targetRole!=="player"))return json({error:"You cannot moderate this account."},403,headers);
    await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    await env.DB.prepare("DELETE FROM player_presence WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username,action:"kick"},200,headers);
   }
   if ((url.pathname === "/api/admin/timeban" || url.pathname === "/api/admin/timeout") && request.method === "POST") {
    const actor=await staffUser(request,env);
    if(!actor)return json({error:"Staff permission required."},403,headers);
    const body=await request.json(),username=String(body.username||"").trim();
    const reason=String(body.reason||"Violation of game rules").trim().slice(0,500);
    const target=await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if(!target)return json({error:"Player not found."},404,headers);
    const targetRole=await accountRole(target,env);
    if(target.id===actor.id||(target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase()||(actor.role==="moderator"&&targetRole!=="player"))return json({error:"You cannot moderate this account."},403,headers);
    const isTimeban=url.pathname.endsWith("/timeban");
    const duration=isTimeban?Number(body.days):Number(body.minutes);
    const max=isTimeban?365:1440;
    if(!Number.isInteger(duration)||duration<1||duration>max)return json({error:isTimeban?"Timeban duration must be 1–365 days.":"Timeout duration must be 1–1440 minutes."},400,headers);
    const now=Date.now(),expires=now+duration*(isTimeban?86400000:60000),type=isTimeban?"timeban":"timeout";
    await env.DB.prepare("INSERT INTO account_restrictions (user_id,restriction_type,reason,expires_at,created_by,created_at) VALUES (?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET restriction_type=excluded.restriction_type,reason=excluded.reason,expires_at=excluded.expires_at,created_by=excluded.created_by,created_at=excluded.created_at").bind(target.id,type,reason,expires,actor.id,now).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username,action:type,expiresAt:expires},200,headers);
   }
   if (url.pathname === "/api/admin/unban" && request.method === "POST") {
    const actor = await sessionUser(request,env);
    if (!actor || await accountRole(actor,env)!=="admin") return json({error:"Only the administrator can remove account restrictions."},403,headers);
    const body = await request.json();
    const username = String(body.username||"").trim();
    const target = await env.DB.prepare("SELECT id FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if (!target) return json({error:"Player not found."},404,headers);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM account_bans WHERE user_id=?").bind(target.id),
      env.DB.prepare("DELETE FROM account_restrictions WHERE user_id=?").bind(target.id)
    ]);
    return json({ok:true,username},200,headers);
   }
   if (url.pathname === "/api/v2/exam/status" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const progress = await getV2Progress(env,user.id);
    return json({ok:true,progress},200,headers);
   }
   if (url.pathname === "/api/v2/exam/start" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json();
    const type = String(body?.type||"");
    if (!["practice","official","academy"].includes(type)) return json({error:"Unknown examination type."},400,headers);
    await env.DB.prepare("INSERT OR IGNORE INTO v2_exam_progress (user_id,updated_at) VALUES (?,?)").bind(user.id,Date.now()).run();
    const progress = await getV2Progress(env,user.id);
    if (type==="practice" && progress.practiceAttempts>=3) return json({error:"All three practice attempts have been used."},409,headers);
    if (type==="official" && (!progress.practicePassed || progress.officialPassed || progress.lockedOut || progress.officialAttempts>=2)) return json({error:"The official examination is not available."},403,headers);
    if (type==="academy") {
      const lessons = Array.isArray(body.completedLessons) ? [...new Set(body.completedLessons.map(Number))] : [];
      if (lessons.length!==10 || lessons.some(x=>!Number.isInteger(x)||x<0||x>9) || progress.academyGraduated) return json({error:"Complete all ten academy lessons before starting graduation."},403,headers);
    }
    const now=Date.now();
    await env.DB.prepare("DELETE FROM v2_exam_attempts WHERE user_id=? AND submitted_at IS NULL AND expires_at<=?").bind(user.id,now).run();
    const active=await env.DB.prepare("SELECT id,questions_json,expires_at FROM v2_exam_attempts WHERE user_id=? AND exam_type=? AND submitted_at IS NULL AND expires_at>? ORDER BY created_at DESC LIMIT 1").bind(user.id,type,now).first();
    if (active) return json({ok:true,attemptId:active.id,questions:JSON.parse(active.questions_json),expiresAt:active.expires_at,progress},200,headers);
    const count=type==="official"?20:10;
    const bank=type==="academy"?(V2_ACADEMY_BANKS[String(body.branch||"")]||V2_EXAM_BANK):V2_EXAM_BANK;
    const selected=shuffleV2(bank).slice(0,count);
    const questions=selected.map(q=>({id:q.id,q:q.q,a:q.a}));
    const answerKey=Object.fromEntries(selected.map(q=>[q.id,{correct:q.correct,why:q.why,question:q.q,answers:q.a}]));
    const attemptId=randomToken(),expiresAt=now+30*60*1000;
    await env.DB.prepare("INSERT INTO v2_exam_attempts (id,user_id,exam_type,questions_json,answer_key_json,created_at,expires_at) VALUES (?,?,?,?,?,?,?)").bind(attemptId,user.id,type,JSON.stringify(questions),JSON.stringify(answerKey),now,expiresAt).run();
    return json({ok:true,attemptId,questions,expiresAt,progress},200,headers);
   }
   if (url.pathname === "/api/v2/exam/submit" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json();
    const attemptId=String(body?.attemptId||"");
    const answers=body?.answers;
    if (attemptId.length<30 || attemptId.length>80 || !answers || typeof answers!=="object" || Array.isArray(answers)) return json({error:"Invalid examination submission."},400,headers);
    const attempt=await env.DB.prepare("SELECT * FROM v2_exam_attempts WHERE id=? AND user_id=?").bind(attemptId,user.id).first();
    if (!attempt) return json({error:"Examination attempt not found."},404,headers);
    if (attempt.submitted_at) return json({error:"This examination has already been submitted."},409,headers);
    if (attempt.expires_at<=Date.now()) return json({error:"This examination has expired. Start a new attempt."},410,headers);
    const questions=JSON.parse(attempt.questions_json),key=JSON.parse(attempt.answer_key_json);
    const ids=questions.map(q=>q.id);
    if (Object.keys(answers).length!==ids.length || ids.some(id=>!Object.prototype.hasOwnProperty.call(answers,id) || !Number.isInteger(Number(answers[id])) || Number(answers[id])<0 || Number(answers[id])>2)) return json({error:"Answer every question before submitting."},400,headers);
    let score=0;
    const review=[];
    for (const q of questions) {
      const correct=key[q.id],chosen=Number(answers[q.id]),right=chosen===correct.correct;
      if(right)score++;
      else review.push({question:correct.question,answers:correct.answers,correctIndex:correct.correct,chosenIndex:chosen,explanation:correct.why});
    }
    const percent=Math.round(score/questions.length*100);
    const passed=percent>=(attempt.exam_type==="official"?90:attempt.exam_type==="academy"?80:70);
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v2_exam_progress (user_id,updated_at) VALUES (?,?)").bind(user.id,now).run();
    const progressUpdate = attempt.exam_type==="practice"
      ? env.DB.prepare("UPDATE v2_exam_progress SET practice_attempts=practice_attempts+1,practice_passed=CASE WHEN ?=1 THEN 1 ELSE practice_passed END,updated_at=? WHERE user_id=? AND practice_attempts<3 AND EXISTS (SELECT 1 FROM v2_exam_attempts WHERE id=? AND submitted_at=?)").bind(passed?1:0,now,user.id,attemptId,now)
      : attempt.exam_type==="official"
        ? env.DB.prepare("UPDATE v2_exam_progress SET official_attempts=official_attempts+1,official_passed=CASE WHEN ?=1 THEN 1 ELSE official_passed END,locked_out=CASE WHEN ?=0 AND official_attempts+1>=2 THEN 1 ELSE locked_out END,updated_at=? WHERE user_id=? AND practice_passed=1 AND official_passed=0 AND locked_out=0 AND official_attempts<2 AND EXISTS (SELECT 1 FROM v2_exam_attempts WHERE id=? AND submitted_at=?)").bind(passed?1:0,passed?1:0,now,user.id,attemptId,now)
        : env.DB.prepare("UPDATE v2_exam_progress SET academy_attempts=academy_attempts+1,academy_graduated=CASE WHEN ?=1 THEN 1 ELSE academy_graduated END,commander_approval=CASE WHEN ?=1 THEN 100 ELSE MAX(0,commander_approval-10) END,updated_at=? WHERE user_id=? AND academy_graduated=0 AND EXISTS (SELECT 1 FROM v2_exam_attempts WHERE id=? AND submitted_at=?)").bind(passed?1:0,passed?1:0,now,user.id,attemptId,now);
    const academyAwardStatements=passed&&attempt.exam_type==="academy"
      ? buildV3AcademyAwardStatements(env.DB,{userId:user.id,attemptId,submittedAt:now,now})
      : [];
    const batch=await env.DB.batch([
      env.DB.prepare("UPDATE v2_exam_attempts SET submitted_at=?,score=?,passed=? WHERE id=? AND user_id=? AND submitted_at IS NULL AND expires_at>?").bind(now,percent,passed?1:0,attemptId,user.id,now),
      progressUpdate,
      ...academyAwardStatements
    ]);
    if (!batch[0]?.meta?.changes || !batch[1]?.meta?.changes) return json({error:"This attempt could not be recorded. Refresh the examination status and try again."},409,headers);
    const updated=await getV2Progress(env,user.id);
    const skillPointsAwarded=academyAwardStatements.length===3&&Boolean(batch[3]?.meta?.changes);
    const skillWallet=academyAwardStatements.length===3
      ? await env.DB.prepare("SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?").bind(user.id).first()
      : null;
    return json({ok:true,score:percent,correct:score,total:questions.length,passed,review,progress:updated,
      skillPointsAwarded,skillWallet:skillWallet?{personalPoints:Number(skillWallet.personal_points)||0,worldPoints:Number(skillWallet.world_points)||0}:null},200,headers);
   }

   if(url.pathname==="/api/v2/characters"&&request.method==="GET"){
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const state=await getV2CharacterRoster(env,user);
    return json({ok:true,...state},200,headers);
   }
   if(url.pathname==="/api/v2/characters/unlock"&&request.method==="POST"){
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({})),slot=Number(body?.slot);
    if(!Number.isInteger(slot)||![2,3].includes(slot))return json({error:"Choose the second or third character slot."},400,headers);
    const state=await getV2CharacterRoster(env,user);
    if(state.roster.some(item=>item.slot===slot))return json({error:"That character slot is already unlocked."},409,headers);
    if(slot===2&&!state.unlocks.secondUnlocked)return json({error:"Complete all 20 missions in each of the seven realms before unlocking your second character."},403,headers);
    if(slot===3&&(!state.unlocks.thirdUnlocked||!state.roster.some(item=>item.slot===2)))return json({error:"Reach world rank 60 and unlock your second character before unlocking the third."},403,headers);
    const name=String(body?.name||"").trim();
    if(!name||name.length>24)return json({error:"Character names must be between 1 and 24 characters."},400,headers);
    if(!isV2CharacterAppearanceValid(body?.kind,body?.variant))return json({error:"Choose a valid human or magical-creature appearance."},400,headers);
    const primary=state.roster.find(item=>item.slot===1);
    const identity=normalizeV2CharacterIdentity({...body,branch:primary?.branch||"Unassigned"},slot);
    const now=Date.now(),equipment={selected:{Armor:null,Weapon:null,Tool:null},unlocked:[],upgrades:{},legacyItems:[]},loadouts=[{name:"Field Loadout",items:{Armor:null,Weapon:null,Tool:null}}];
    const inserted=await env.DB.prepare("INSERT OR IGNORE INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,?,?,?,?,?)").bind(user.id,slot,JSON.stringify(identity),JSON.stringify(equipment),JSON.stringify(loadouts),now).run();
    if(!inserted?.meta?.changes)return json({error:"That character slot could not be unlocked. Refresh your roster and try again."},409,headers);
    await env.DB.prepare("INSERT OR IGNORE INTO v2_companion_progress(user_id,slot,xp,gear_json,updated_at) VALUES(?,?,0,'{}',?)").bind(user.id,slot,now).run();
    const updated=await getV2CharacterRoster(env,user);
    return json({ok:true,...updated},201,headers);
   }

   if(url.pathname==="/api/v2/characters/save"&&request.method==="PUT"){
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    if(Number(body?.slot)!==1)return json({error:"Only your primary character identity can be edited here."},403,headers);
    const state=await getV2CharacterRoster(env,user),primary=state.roster.find(item=>item.slot===1);
    const identity=normalizeV2CharacterIdentity(body?.identity||{},1,primary||{});
    if(!identity.name)return json({error:"Enter a character name first."},400,headers);
    const now=Date.now();
    await env.DB.prepare("UPDATE v2_character_roster SET character_json=?,updated_at=? WHERE user_id=? AND slot=1").bind(JSON.stringify(identity),now,user.id).run();
    return json({ok:true,...await getV2CharacterRoster(env,user)},200,headers);
   }

   if(url.pathname==="/api/v2/characters/active"&&request.method==="PUT"){
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({})),slot=Number(body?.slot);
    if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
    const state=await getV2CharacterRoster(env,user),target=state.roster.find(item=>item.slot===slot);
    if(!target)return json({error:"That character has not been unlocked on this account."},403,headers);
    const current=state.roster.find(item=>item.slot===state.activeSlot)||state.roster.find(item=>item.slot===1);
    const snapshot=body?.currentSnapshot&&typeof body.currentSnapshot==="object"?body.currentSnapshot:{};
    const equipment=normalizeV2CharacterSnapshot(snapshot.equipment||current?.equipment||{})||current?.equipment||{};
    const loadouts=normalizeV2CharacterLoadouts(snapshot.loadouts||current?.loadouts||[],30000)||current?.loadouts||[];
    const identity=normalizeV2CharacterIdentity(snapshot.identity||current||{},state.activeSlot,current||{});
    const now=Date.now();
    await env.DB.batch([
      env.DB.prepare("UPDATE v2_character_roster SET character_json=?,equipment_json=?,loadouts_json=?,updated_at=? WHERE user_id=? AND slot=?").bind(JSON.stringify(identity),JSON.stringify(equipment),JSON.stringify(loadouts),now,user.id,state.activeSlot),
      env.DB.prepare("UPDATE v2_character_accounts SET active_slot=?,updated_at=? WHERE user_id=?").bind(slot,now,user.id)
    ]);
    const updated=await getV2CharacterRoster(env,user);
    return json({ok:true,...updated},200,headers);
   }

   if (url.pathname === "/api/v2/world/state" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const now=Date.now();
    const currentMapRealm=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(user.id).first();
    if(!currentMapRealm){
      await env.DB.prepare("INSERT OR IGNORE INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) VALUES(?,'aether',?,?,1,1)").bind(user.id,now,now).run();
    }
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources (user_id,wood,stone,essence,updated_at) VALUES (?,0,0,0,?)").bind(user.id,now).run();
    let bases=await env.DB.prepare("SELECT tier,realm_id,level,created_at,updated_at FROM v2_base_outposts WHERE user_id=? ORDER BY tier").bind(user.id).all();
    const storageCapacity=getV2OutpostStorageCapacity(bases.results||[]);
    const production={wood:0,stone:0,essence:0};
    for(const base of (bases.results||[])){
      const level=Number(base.level)||1,elapsedHours=Math.floor(Math.max(0,now-Number(base.updated_at||now))/3600000);
      if(level<6||elapsedHours<1)continue;
      const hourly=getV2OutpostHourlyProduction(level),wood=elapsedHours*hourly.wood,stone=elapsedHours*hourly.stone,essence=elapsedHours*hourly.essence;
      const tick=elapsedHours*3600000;
      const result=await env.DB.batch([
        env.DB.prepare("UPDATE v2_world_resources SET wood=MIN(?,wood+?),stone=MIN(?,stone+?),essence=MIN(?,essence+?),updated_at=? WHERE user_id=? AND EXISTS (SELECT 1 FROM v2_base_outposts WHERE user_id=? AND tier=? AND updated_at=? AND level>=6)").bind(storageCapacity,wood,storageCapacity,stone,storageCapacity,essence,now,user.id,user.id,base.tier,base.updated_at),
        env.DB.prepare("UPDATE v2_base_outposts SET updated_at=updated_at+? WHERE user_id=? AND tier=? AND updated_at=? AND level>=6 AND changes()=1").bind(tick,user.id,base.tier,base.updated_at)
      ]);
      if(result[0]?.meta?.changes){production.wood+=wood;production.stone+=stone;production.essence+=essence;}
    }
    const rankState=await getV2WorldRank(env,user.id);
    const existingRankRewards=await env.DB.prepare("SELECT rank FROM v2_rank_rewards WHERE user_id=?").bind(user.id).all();
    const awardedRanks=new Set((existingRankRewards.results||[]).map(row=>Number(row.rank)));
    const rankRewards=V2_RANK_PROMOTION_REWARDS.filter(reward=>reward.rank<=rankState.rank&&!awardedRanks.has(reward.rank));
    const rewardStatements=[];
    for(const reward of rankRewards){
      rewardStatements.push(
        env.DB.prepare("INSERT OR IGNORE INTO v2_rank_rewards(user_id,rank,reward_id,reward_json,awarded_at) VALUES(?,?,?,?,?)").bind(user.id,reward.rank,reward.id,JSON.stringify(reward),now),
        env.DB.prepare("UPDATE v2_world_resources SET wood=MIN(?,wood+?),stone=MIN(?,stone+?),essence=MIN(?,essence+?),updated_at=? WHERE user_id=? AND changes()=1").bind(storageCapacity,reward.wood,storageCapacity,reward.stone,storageCapacity,reward.essence,now,user.id)
      );
    }
    if(rewardStatements.length)await env.DB.batch(rewardStatements);
    const [progress,resources,claims,equipment,refreshedBases,items,decorations,companionRows,rosterRows,rankRewardRows,mapRows] = await Promise.all([
      env.DB.prepare("SELECT xp,completed_count,updated_at FROM v2_world_progress WHERE user_id=?").bind(user.id).first(),
      env.DB.prepare("SELECT wood,stone,essence,updated_at FROM v2_world_resources WHERE user_id=?").bind(user.id).first(),
      env.DB.prepare("SELECT mission_id,claimed_at FROM v2_mission_claims WHERE user_id=? ORDER BY claimed_at").bind(user.id).all(),
      env.DB.prepare("SELECT id,recipe_id,created_at FROM v2_owned_equipment WHERE user_id=? ORDER BY created_at").bind(user.id).all(),
      env.DB.prepare("SELECT tier,realm_id,level,created_at,updated_at FROM v2_base_outposts WHERE user_id=? ORDER BY tier").bind(user.id).all(),
      env.DB.prepare("SELECT item_id,quantity,updated_at FROM v2_inventory_items WHERE user_id=? AND quantity>0 ORDER BY item_id").bind(user.id).all(),
      env.DB.prepare("SELECT tier,decoration_id,placed_at FROM v2_base_decorations WHERE user_id=? ORDER BY tier,placed_at").bind(user.id).all(),
      env.DB.prepare("SELECT slot,xp,gear_json,updated_at FROM v2_companion_progress WHERE user_id=? ORDER BY slot").bind(user.id).all(),
      env.DB.prepare("SELECT slot FROM v2_character_roster WHERE user_id=? ORDER BY slot").bind(user.id).all(),
      env.DB.prepare("SELECT rank,reward_id,reward_json,awarded_at FROM v2_rank_rewards WHERE user_id=? ORDER BY rank").bind(user.id).all(),
      env.DB.prepare("SELECT realm_id,first_discovered_at,last_visited_at,visit_count,is_current FROM v2_realm_exploration WHERE user_id=? ORDER BY first_discovered_at").bind(user.id).all()
    ]);
    const rankProgress=getV2RankProgress(progress?.xp||0);
    const realmProgression=getV2RealmUnlocks(rankProgress.rank);
    const achievementSummary=buildV2AchievementSummary({missions:(claims.results||[]).length,realms:(mapRows.results||[]).length,rank:rankProgress.rank,bases:(refreshedBases.results||[]).length,companions:(rosterRows.results||[]).length,equipment:(equipment.results||[]).length});
    const promotionRewards=(rankRewardRows.results||[]).map(row=>{let reward={};try{reward=JSON.parse(row.reward_json)}catch{}return {...reward,rank:row.rank,id:row.reward_id,awardedAt:row.awarded_at,claimed:true};});
    return json({ok:true,progress:{...(progress||{xp:0,completed_count:0}),...rankProgress},realmProgression,achievementSummary,map:buildV2MapState(rankProgress.rank,mapRows.results||[],refreshedBases.results||[]),promotionRewards,resources:resources||{wood:0,stone:0,essence:0},claims:claims.results||[],equipment:equipment.results||[],bases:refreshedBases.results||[],items:items.results||[],decorations:decorations.results||[],companions:(companionRows.results||[]).map(normalizeV2CompanionProgress),baseProduction:production,storageCapacity},200,headers);
   }

   if (url.pathname === "/api/v2/world/map/travel" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const realmId=String(body?.realmId||"");
    const realm=V2_REALM_GATES.find(item=>item.id===realmId);
    if(!realm)return json({error:"Choose a valid realm destination."},400,headers);
    const rank=(await getV2WorldRank(env,user.id)).rank;
    if(rank<realm.minRank)return json({error:"This realm requires world rank "+realm.minRank+". Your current rank is "+rank+"."},403,headers);
    const now=Date.now();
    await env.DB.batch([
      env.DB.prepare("UPDATE v2_realm_exploration SET is_current=0 WHERE user_id=? AND is_current=1").bind(user.id),
      env.DB.prepare("INSERT INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) VALUES(?,?,?,?,1,1) ON CONFLICT(user_id,realm_id) DO UPDATE SET last_visited_at=excluded.last_visited_at,visit_count=v2_realm_exploration.visit_count+1,is_current=1").bind(user.id,realmId,now,now)
    ]);
    const [rows,bases]=await Promise.all([
      env.DB.prepare("SELECT realm_id,first_discovered_at,last_visited_at,visit_count,is_current FROM v2_realm_exploration WHERE user_id=? ORDER BY first_discovered_at").bind(user.id).all(),
      env.DB.prepare("SELECT tier,realm_id,level,created_at,updated_at FROM v2_base_outposts WHERE user_id=? ORDER BY tier").bind(user.id).all()
    ]);
    return json({ok:true,map:buildV2MapState(rank,rows.results||[],bases.results||[])},200,headers);
   }
   if (["/api/v2/world/companion/gear/buy","/api/v2/world/companion/gear/equip","/api/v2/world/companion/train"].includes(url.pathname) && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const slot=Number(body?.slot);
    if(!Number.isInteger(slot)||slot<2||slot>3)return json({error:"Choose a valid companion slot."},400,headers);
    await getV2CharacterRoster(env,user);
    const rank=(await getV2WorldRank(env,user.id)).rank;
    const owned=await env.DB.prepare("SELECT slot FROM v2_character_roster WHERE user_id=? AND slot=?").bind(user.id,slot).first();
    if(!owned)return json({error:"That companion is not unlocked on this account."},403,headers);
    const base=await env.DB.prepare("SELECT MAX(level) AS level FROM v2_base_outposts WHERE user_id=?").bind(user.id).first();
    const facility=getV2CompanionFacilityProfile(base?.level);
    if(!facility.unlocked)return json({error:"Upgrade one of your outposts to level 4 and build the Infirmary & Barracks before managing companion gear or training."},403,headers);
    await env.DB.prepare("INSERT OR IGNORE INTO v2_companion_progress(user_id,slot,xp,gear_json,updated_at) VALUES(?,?,0,'{}',?)").bind(user.id,slot,Date.now()).run();
    const row=await env.DB.prepare("SELECT slot,xp,gear_json,updated_at FROM v2_companion_progress WHERE user_id=? AND slot=?").bind(user.id,slot).first();
    const current=normalizeCompanionGear(JSON.parse(String(row?.gear_json||"{}")));
    if(url.pathname.endsWith("/gear/buy")){
      const item=V2_COMPANION_GEAR[String(body?.gearId||"")];
      if(!item)return json({error:"Choose a valid companion equipment item."},400,headers);
      if(rank<item.minRank)return json({error:"Your world rank is too low for this companion equipment."},403,headers);
      if(current.owned.includes(item.id))return json({ok:true,alreadyOwned:true,gear:current,companion:normalizeV2CompanionProgress(row)},200,headers);
      const now=Date.now();
      const results=await env.DB.batch([
        env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?").bind(item.wood,item.stone,item.essence,now,user.id,item.wood,item.stone,item.essence),
        env.DB.prepare("UPDATE v2_companion_progress SET gear_json=?,updated_at=? WHERE user_id=? AND slot=? AND changes()=1").bind(JSON.stringify({...current,owned:[...current.owned,item.id]}),now,user.id,slot)
      ]);
      if(!results[0]?.meta?.changes)return json({error:"You do not have enough account materials for this item."},409,headers);
      if(!results[1]?.meta?.changes)return json({error:"Companion equipment could not be saved. Refresh your account state."},409,headers);
    }else if(url.pathname.endsWith("/gear/equip")){
      if(body?.action==="unequip"){
        const gearSlot=String(body?.gearSlot||"");
        if(!["weapon","armor","charm"].includes(gearSlot))return json({error:"Choose a valid equipment slot to clear."},400,headers);
        const next={...current,equipped:{...current.equipped}};delete next.equipped[gearSlot];
        await env.DB.prepare("UPDATE v2_companion_progress SET gear_json=?,updated_at=? WHERE user_id=? AND slot=?").bind(JSON.stringify(next),Date.now(),user.id,slot).run();
      }else{
        const item=V2_COMPANION_GEAR[String(body?.gearId||"")];
        if(!item)return json({error:"Choose a valid companion equipment item."},400,headers);
        if(!current.owned.includes(item.id))return json({error:"Craft this item before equipping it."},403,headers);
        const next={...current,equipped:{...current.equipped,[item.slot]:item.id}};
        await env.DB.prepare("UPDATE v2_companion_progress SET gear_json=?,updated_at=? WHERE user_id=? AND slot=?").bind(JSON.stringify(next),Date.now(),user.id,slot).run();
      }
    }else{
      const now=Date.now(),last=Number(current.lastTrainingAt)||0;
      if(Number(row?.xp||0)>=9999)return json({error:"This companion has reached the training XP limit."},409,headers);
      if(now-last<facility.training.cooldownMs)return json({error:"This companion needs a rest before another training session."},429,headers);
      const cost={...V2_COMPANION_TRAINING,xp:facility.training.xp};
      const next={...current,lastTrainingAt:now};
      const results=await env.DB.batch([
        env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence),
        env.DB.prepare("UPDATE v2_companion_progress SET xp=MIN(9999,xp+?),gear_json=?,updated_at=? WHERE user_id=? AND slot=? AND changes()=1").bind(cost.xp,JSON.stringify(next),now,user.id,slot)
      ]);
      if(!results[0]?.meta?.changes)return json({error:"Not enough account materials for companion training."},409,headers);
      if(!results[1]?.meta?.changes)return json({error:"Training could not be recorded. Refresh your account state."},409,headers);
    }
    const updated=await env.DB.prepare("SELECT slot,xp,gear_json,updated_at FROM v2_companion_progress WHERE user_id=? AND slot=?").bind(user.id,slot).first();
    const assignedCompanion=await env.DB.prepare("SELECT companion_id FROM v3_companion_collection WHERE user_id=? AND active_slot=?").bind(user.id,slot).first();
    if(assignedCompanion)await env.DB.prepare("UPDATE v3_companion_collection SET xp=?,level=MIN(100,1+CAST(?/100 AS INTEGER)),gear_json=?,updated_at=? WHERE user_id=? AND companion_id=?").bind(Number(updated?.xp)||0,Number(updated?.xp)||0,String(updated?.gear_json||"{}"),Date.now(),user.id,assignedCompanion.companion_id).run();
    const gear=normalizeCompanionGear(JSON.parse(String(updated?.gear_json||"{}")));
    return json({ok:true,companion:normalizeV2CompanionProgress(updated),gear,training:{...V2_COMPANION_TRAINING,...facility.training},facility},200,headers);
   }
   if (url.pathname === "/api/v2/world/room/ticket" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const roomId=String(body?.roomId||"");
    if(!/^[0-9a-f-]{36}$/i.test(roomId))return json({error:"Invalid co-op room."},400,headers);
    const membership=await env.DB.prepare("SELECT room_id,event_id FROM world_event_members WHERE room_id=? AND user_id=?").bind(roomId,user.id).first();
    if(!membership)return json({error:"Join the event room before connecting."},403,headers);
    const monthlyEvent=getV2SeasonalModifier(new Date());
    const rankState=await getV2WorldRank(env,user.id);
    if(!canJoinV2MonthlyWorldEvent(membership.event_id,rankState.rank,monthlyEvent))return json({error:"This event room has expired or your world rank no longer meets its access requirement."},403,headers);
    const now=Date.now(),ticket=crypto.randomUUID(),expiresAt=now+60_000;
    await env.DB.prepare("DELETE FROM v2_room_tickets WHERE expires_at<? OR consumed_at IS NOT NULL").bind(now-60_000).run();
    await env.DB.prepare("INSERT INTO v2_room_tickets (ticket_id,room_id,user_id,expires_at) VALUES (?,?,?,?)").bind(ticket,roomId,user.id,expiresAt).run();
    return json({ok:true,ticket,expiresAt},201,headers);
   }
   if (url.pathname === "/api/v2/world/room/connect" && request.method === "GET") {
    if(request.headers.get("Upgrade")?.toLowerCase()!=="websocket")return json({error:"WebSocket upgrade required."},426,headers);
    const origin=request.headers.get("Origin")||"";
    const allowedOrigins=(env.ALLOWED_ORIGIN||"").split(",").map(value=>value.trim());
    if(!allowedOrigins.includes(origin))return json({error:"This origin is not allowed to connect to the co-op room."},403,headers);
    const ticket=String(url.searchParams.get("ticket")||"");
    if(!/^[0-9a-f-]{36}$/i.test(ticket))return json({error:"Invalid or expired co-op ticket."},401,headers);
    const now=Date.now();
    const ticketRow=await env.DB.prepare("SELECT room_id,user_id FROM v2_room_tickets WHERE ticket_id=? AND expires_at>? AND consumed_at IS NULL").bind(ticket,now).first();
    if(!ticketRow)return json({error:"Invalid or expired co-op ticket."},401,headers);
    const consumed=await env.DB.prepare("UPDATE v2_room_tickets SET consumed_at=? WHERE ticket_id=? AND consumed_at IS NULL AND expires_at>?").bind(now,ticket,now).run();
    if(!consumed?.meta?.changes)return json({error:"This co-op ticket has already been used."},409,headers);
    const user=await env.DB.prepare("SELECT username FROM users WHERE id=?").bind(ticketRow.user_id).first();
    await getV2CharacterRoster(env,{id:ticketRow.user_id,username:user?.username||"Commander"});
    const account=await env.DB.prepare("SELECT active_slot FROM v2_character_accounts WHERE user_id=?").bind(ticketRow.user_id).first();
    const activeCompanionSlot=Math.max(1,Math.min(3,Number(account?.active_slot)||1));
    const activeCharacterRow=await env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(ticketRow.user_id,activeCompanionSlot).first();
    const progressionRoleRow=await env.DB.prepare("SELECT character_role FROM v3_character_progression WHERE user_id=? AND slot=?").bind(ticketRow.user_id,activeCompanionSlot).first();
    const activeCharacterRole=progressionRoleRow?.character_role==="main"||activeCompanionSlot===1?"main":"companion";
    let activeCharacter={};
    try{activeCharacter=JSON.parse(activeCharacterRow?.character_json||"{}")}catch{}
    const branch=String(activeCharacter.branch||"").toLowerCase();
    const savedBranch=branch.includes("terra")?"terrafort":branch.includes("naval")?"naval":branch.includes("aerial")?"aerial":branch.includes("vanguard")?"vanguard":"vanguard";
    const savedJob=normalizeV2CharacterJob(activeCharacter.job||"commander");
    const activeCharacterId=ticketRow.user_id+":slot:"+activeCompanionSlot;
    const activeCharacterName=String(activeCharacter.name||"Commander").replace(/[<>\\u0000-\\u001f]/g,"").trim().slice(0,24)||"Commander";
    const activeCharacterKind=activeCharacter.kind==="Magical Creature"?"Magical Creature":"Human";
    const activeCharacterVariant=String(activeCharacter.variant||"Hybrid").replace(/[<>\\u0000-\\u001f]/g,"").trim().slice(0,40)||"Hybrid";
    const companionRow=activeCompanionSlot>1?await env.DB.prepare("SELECT gear_json FROM v2_companion_progress WHERE user_id=? AND slot=?").bind(ticketRow.user_id,activeCompanionSlot).first():null;
    const id=env.WORLD_ROOMS.idFromName(ticketRow.room_id);
    const stub=env.WORLD_ROOMS.get(id);
    const internalHeaders=new Headers(request.headers);
    internalHeaders.delete("X-Player-Starter-Specialty");
    if(activeCharacterRole==="main"){
      const openingRow=await env.DB.prepare("SELECT profile_json FROM v3_onboarding_profiles WHERE user_id=?").bind(ticketRow.user_id).first();
      let openingProfile={};try{openingProfile=JSON.parse(openingRow?.profile_json||"{}")}catch{}
      const bonus=getV3StarterCompanionBonus(openingProfile.starterCompanion);
      if(bonus)internalHeaders.set("X-Player-Starter-Specialty",JSON.stringify(bonus));
    }
    internalHeaders.set("X-Player-Id",ticketRow.user_id);
    internalHeaders.set("X-World-Room-Id",ticketRow.room_id);
    internalHeaders.set("X-Player-Name",user?.username||"Commander");
    internalHeaders.set("X-Player-Branch",savedBranch);
    internalHeaders.set("X-Player-Job",savedJob);
    internalHeaders.set("X-Player-Character-Id",activeCharacterId);
    internalHeaders.set("X-Player-Character-Slot",String(activeCompanionSlot));
    internalHeaders.set("X-Player-Character-Name",activeCharacterName);
    internalHeaders.set("X-Player-Character-Kind",activeCharacterKind);
    internalHeaders.set("X-Player-Character-Variant",activeCharacterVariant);
    internalHeaders.set("X-Player-Character-Role",activeCharacterRole);
    const v3Identity=await env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(ticketRow.user_id).first();
    if(v3Identity){internalHeaders.set("X-Player-Campaign-Selected","1");internalHeaders.set("X-Player-Campaign",v3Identity.campaign);internalHeaders.set("X-Player-Campaign-Branch",v3Identity.branch);const typing=getV3SpeciesTyping(getV3SpeciesFamily(activeCharacter));internalHeaders.set("X-Player-Types",JSON.stringify(typing.types));}
    internalHeaders.set("X-Player-World-Rank",String(rankState.rank));
    internalHeaders.set("X-Player-Gear",String(companionRow?.gear_json||"{}").slice(0,4096));
    const internalRequest=new Request(request,{headers:internalHeaders});
    return await stub.fetch(internalRequest);
   }
   if (url.pathname === "/api/v2/world/base/claim" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json().catch(()=>({}));
    const tier=String(body?.tier||"");
    const realmId=String(body?.realmId||"");
    const tierRanks={Easy:1,Medium:21,Hard:41};
    const realmRanks=Object.fromEntries(V2_REALM_GATES.map(realm=>[realm.id,realm.minRank]));
    if (!Object.hasOwn(tierRanks,tier)||!Object.hasOwn(realmRanks,realmId)) return json({error:"Choose a valid outpost tier and realm."},400,headers);
    const rank=(await getV2WorldRank(env,user.id)).rank;
    const activeRoster=await getV2CharacterRoster(env,user),activeCompanionSlot=activeRoster.activeSlot>1?activeRoster.activeSlot:0;
    if (rank<Math.max(tierRanks[tier],realmRanks[realmId])) return json({error:"Your world rank is not high enough to establish this outpost."},403,headers);
    const existing=await env.DB.prepare("SELECT tier,realm_id,level FROM v2_base_outposts WHERE user_id=? AND tier=?").bind(user.id,tier).first();
    if(existing)return json({error:"You already established an outpost in this tier."},409,headers);
    const now=Date.now();
    const created=await env.DB.prepare("INSERT OR IGNORE INTO v2_base_outposts (user_id,tier,realm_id,level,created_at,updated_at) VALUES (?,?,?,1,?,?)").bind(user.id,tier,realmId,now,now).run();
    if(!created?.meta?.changes)return json({error:"You already established an outpost in this tier."},409,headers);
    const base=await env.DB.prepare("SELECT tier,realm_id,level,created_at,updated_at FROM v2_base_outposts WHERE user_id=? AND tier=?").bind(user.id,tier).first();
    return json({ok:true,base},201,headers);
   }
   if (url.pathname === "/api/v2/world/base/decorate" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const tier=String(body?.tier||""),decorationId=String(body?.decorationId||"");
    if(!["Easy","Medium","Hard"].includes(tier))return json({error:"Choose a valid outpost tier."},400,headers);
    const decoration=getV2BaseDecoration(decorationId);
    if(!decoration)return json({error:"That outpost decoration is not available."},400,headers);
    const base=await env.DB.prepare("SELECT level FROM v2_base_outposts WHERE user_id=? AND tier=?").bind(user.id,tier).first();
    if(!base)return json({error:"Establish an outpost before placing decorations."},409,headers);
    if(Number(base.level)<decoration.level)return json({error:"Upgrade this outpost to level "+decoration.level+" before placing that decoration."},403,headers);
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources (user_id,wood,stone,essence,updated_at) VALUES (?,0,0,0,?)").bind(user.id,now).run();
    const result=await env.DB.batch([
      env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND EXISTS (SELECT 1 FROM v2_base_outposts WHERE user_id=? AND tier=? AND level>=?) AND NOT EXISTS (SELECT 1 FROM v2_base_decorations WHERE user_id=? AND tier=? AND decoration_id=?)").bind(decoration.wood,decoration.stone,decoration.essence,now,user.id,decoration.wood,decoration.stone,decoration.essence,user.id,tier,decoration.level,user.id,tier,decorationId),
      env.DB.prepare("INSERT INTO v2_base_decorations(user_id,tier,decoration_id,placed_at) SELECT ?,?,?,? WHERE changes()=1").bind(user.id,tier,decorationId,now)
    ]);
    if(!result[0]?.meta?.changes)return json({error:"You need more materials, a higher outpost level, or this decoration is already placed."},409,headers);
    const resources=await env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first();
    return json({ok:true,decoration:{tier,decorationId,placedAt:now},resources:resources||{wood:0,stone:0,essence:0}},201,headers);
   }
   if (url.pathname === "/api/v2/world/base/upgrade" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json().catch(()=>({}));
    const tier=String(body?.tier||"");
    if (!["Easy","Medium","Hard"].includes(tier)) return json({error:"Choose a valid outpost tier."},400,headers);
    const current=await env.DB.prepare("SELECT level FROM v2_base_outposts WHERE user_id=? AND tier=?").bind(user.id,tier).first();
    if(!current)return json({error:"Establish an outpost in this tier before upgrading it."},409,headers);
    const level=Number(current.level)||1;
    if(level>=V2_OUTPOST_MAX_LEVEL)return json({error:"This outpost has reached its maximum level of 12."},409,headers);
    const cost=getV2OutpostUpgradeCost(level),now=Date.now();
    if(!cost)return json({error:"This outpost cannot be upgraded further."},409,headers);
    const result=await env.DB.batch([
      env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence),
      env.DB.prepare("UPDATE v2_base_outposts SET level=level+1,updated_at=? WHERE user_id=? AND tier=? AND level=? AND changes()=1").bind(now,user.id,tier,level)
    ]);
    if (!result[0]?.meta?.changes||!result[1]?.meta?.changes) return json({error:"The outpost upgrade requires more server-recorded materials or the base changed. Refresh and try again."},409,headers);
    const [base,resources]=await Promise.all([
      env.DB.prepare("SELECT tier,realm_id,level,created_at,updated_at FROM v2_base_outposts WHERE user_id=? AND tier=?").bind(user.id,tier).first(),
      env.DB.prepare("SELECT wood,stone,essence,updated_at FROM v2_world_resources WHERE user_id=?").bind(user.id).first()
    ]);
    return json({ok:true,base,cost,resources:resources||{wood:0,stone:0,essence:0}},200,headers);
   }
   if (url.pathname === "/api/v2/world/mission/start" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const missionId=String(body?.missionId||"");
    const mission=V2_WORLD_MISSIONS[missionId]||getV3EndgameDungeon(missionId);
    if(!mission)return json({error:"Unknown Version 2 mission."},400,headers);
    const saveRow=await env.DB.prepare("SELECT save_json FROM player_saves WHERE user_id=?").bind(user.id).first();
    const rank=(await getV2WorldRank(env,user.id)).rank;
    const realmMinRank=V2_REALM_GATES.find(realm=>realm.id===mission.realm)?.minRank||1;
    if(rank<Math.max(mission.minRank,realmMinRank))return json({error:"Your world rank is not high enough for this mission's realm."},403,headers);
    const now=Date.now();
    await env.DB.prepare("UPDATE v2_mission_attempts SET completed_at=? WHERE user_id=? AND mission_id=? AND completed_at IS NULL").bind(now,user.id,missionId).run();
    const attemptId=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO v2_mission_attempts (id,user_id,mission_id,stage,collect_count,started_at,updated_at) VALUES (?,?,?,0,0,?,?)").bind(attemptId,user.id,missionId,now,now).run();
    return json({ok:true,attempt:{id:attemptId,stage:0,collect_count:0,started_at:now,updated_at:now},seasonal:getV2SeasonalModifier(new Date(now)),resumed:false},201,headers);
   }
   if (url.pathname === "/api/v2/world/mission/objective" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const attemptId=String(body?.attemptId||"");
    const event=String(body?.event||"");
    const expectedStage={contact:0,trial:1,collect:2,defeat:3,cache:4,report:5};
    const minimumDelay={contact:5000,trial:1000,collect:400,defeat:5000,cache:5000,report:3000};
    if(!attemptId||!Object.hasOwn(expectedStage,event))return json({error:"Invalid mission objective event."},400,headers);
    const attempt=await env.DB.prepare("SELECT id,mission_id,stage,collect_count,updated_at,completed_at FROM v2_mission_attempts WHERE id=? AND user_id=?").bind(attemptId,user.id).first();
    if(!attempt||attempt.completed_at)return json({error:"This mission attempt is not active."},404,headers);
    if(attempt.stage!==expectedStage[event])return json({error:"Mission objectives must be completed in order."},409,headers);
    if(event==="trial"&&!validateV2TrialProof(attempt.mission_id,body?.proof))return json({error:"The server did not receive the correct ordered solution for this mission trial."},403,headers);
    if(Date.now()-attempt.updated_at<minimumDelay[event])return json({error:"The next objective cannot be recorded yet."},429,headers);
    const now=Date.now(),collectCount=event==="collect"?attempt.collect_count+1:attempt.collect_count;
    const stage=event==="collect"?(collectCount>=3?3:2):attempt.stage+1;
    const completedAt=event==="report"?now:null;
    const result=await env.DB.prepare("UPDATE v2_mission_attempts SET stage=?,collect_count=?,updated_at=?,completed_at=? WHERE id=? AND user_id=? AND stage=? AND collect_count=? AND completed_at IS NULL").bind(stage,collectCount,now,completedAt,attemptId,user.id,attempt.stage,attempt.collect_count).run();
    if(!result?.meta?.changes)return json({error:"This objective was already recorded or the attempt changed."},409,headers);
    return json({ok:true,attempt:{id:attemptId,missionId:attempt.mission_id,stage,collect_count:collectCount,completed_at:completedAt}},200,headers);
   }
   if (url.pathname === "/api/v2/world/mission/recover" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const attempt = await env.DB.prepare("SELECT a.id,a.mission_id,a.completed_at FROM v2_mission_attempts a LEFT JOIN v2_mission_claims c ON c.user_id=a.user_id AND c.mission_id=a.mission_id WHERE a.user_id=? AND a.stage IN (5,6) AND a.completed_at IS NOT NULL AND c.mission_id IS NULL ORDER BY a.completed_at DESC LIMIT 1").bind(user.id).first();
    if (!attempt || !V2_WORLD_MISSIONS[attempt.mission_id]) return json({ok:true,attempt:null},200,headers);
    return json({ok:true,attempt:{id:attempt.id,missionId:attempt.mission_id,completedAt:attempt.completed_at}},200,headers);
   }
   if (url.pathname === "/api/v2/world/mission/complete" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json().catch(()=>({}));
    const missionId=String(body?.missionId||"");
    const attemptId=String(body?.attemptId||"");
    const mission=V2_WORLD_MISSIONS[missionId]||getV3EndgameDungeon(missionId);
    if (!mission) return json({error:"Unknown Version 2 mission."},400,headers);
    if(!attemptId)return json({error:"A completed server mission attempt is required before rewards can be claimed."},400,headers);
    const attempt=await env.DB.prepare("SELECT stage,completed_at,started_at,room_id FROM v2_mission_attempts WHERE id=? AND user_id=? AND mission_id=?").bind(attemptId,user.id,missionId).first();
    if(!attempt||![5,6].includes(attempt.stage)||!attempt.completed_at)return json({error:"The server has not recorded all mission objectives for this attempt."},403,headers);
    const seasonal=getV2SeasonalModifier(new Date(Number(attempt.started_at)||Date.now()));
    const rank=(await getV2WorldRank(env,user.id)).rank;
    const activeRoster=await getV2CharacterRoster(env,user),activeCompanionSlot=activeRoster.activeSlot>1?activeRoster.activeSlot:0;
    const realmMinRank=V2_REALM_GATES.find(realm=>realm.id===mission.realm)?.minRank||1;
    if (rank<Math.max(mission.minRank,realmMinRank)) return json({error:"Your commander rank is not high enough for this realm."},403,headers);
    let partyBonus=null, sharedWorldEvent=null,movementTelemetry=[],combatTelemetry=[];
    const roomId=String(body?.roomId||"");
    const boundRoomId=String(attempt.room_id||"");
    if(boundRoomId&&boundRoomId!==roomId)return json({error:"This mission attempt is bound to a different co-op room. Use its original room ID."},403,headers);
    if(roomId&&!boundRoomId)return json({error:"This mission attempt was not bound to the supplied co-op room."},403,headers);
    if(boundRoomId&&!roomId)return json({error:"This co-op mission reward requires its original room ID."},403,headers);
    if(!roomId){
      const memberships=await env.DB.prepare("SELECT room_id FROM world_event_members WHERE user_id=?").bind(user.id).all();
      for(const membershipRow of memberships.results||[]){
        const candidate=env.WORLD_ROOMS.get(env.WORLD_ROOMS.idFromName(membershipRow.room_id));
        const candidateResponse=await candidate.fetch("https://world-room.internal/internal/state");
        if(!candidateResponse.ok)continue;
        const candidateWorld=await candidateResponse.json();
        if(candidateWorld?.mission?.id===missionId&&Array.isArray(candidateWorld.mission.participants)&&candidateWorld.mission.participants.includes(user.id)){
          const reason=candidateWorld.mission.failed||candidateWorld.mission.outcome==="defeat"?"This co-op mission ended in defeat. Victory rewards cannot be claimed.":"A co-op mission reward must be claimed with the matching room ID.";
          return json({error:reason},403,headers);
        }
      }
    }
    if(roomId){
      if(!/^[0-9a-f-]{36}$/i.test(roomId))return json({error:"Invalid co-op room for party rewards."},400,headers);
      const membership=await env.DB.prepare("SELECT room_id,event_id FROM world_event_members WHERE room_id=? AND user_id=?").bind(roomId,user.id).first();
      if(!membership)return json({error:"You must be a member of this co-op room to claim its party reward."},403,headers);
      const roomStub=env.WORLD_ROOMS.get(env.WORLD_ROOMS.idFromName(roomId));
      const roomResponse=await roomStub.fetch("https://world-room.internal/internal/state");
      if(!roomResponse.ok)return json({error:"The shared party mission could not be verified."},503,headers);
      const sharedWorld=await roomResponse.json();
      if(sharedWorld?.mission?.id!==missionId||sharedWorld?.mission?.completed!==true||sharedWorld?.mission?.failed===true||sharedWorld?.mission?.outcome==="defeat")return json({error:"This party mission ended in defeat. Its failure report is available, but victory rewards cannot be claimed."},403,headers);
      movementTelemetry=Array.isArray(sharedWorld.mission.victoryReport?.movement)?sharedWorld.mission.victoryReport.movement:[];
      combatTelemetry=Array.isArray(sharedWorld.mission.victoryReport?.combatTelemetry)?sharedWorld.mission.victoryReport.combatTelemetry:Array.isArray(sharedWorld.turnBattle?.events)?sharedWorld.turnBattle.events:[];
      if(sharedWorld.mission.seasonal?.seasonKey&&sharedWorld.mission.seasonal.seasonKey!==seasonal.seasonKey)return json({error:"The party mission was started in a different seasonal campaign. Its rewards cannot be mixed with this attempt."},409,headers);
      if(!Array.isArray(sharedWorld.mission.participants)||!sharedWorld.mission.participants.includes(user.id))return json({error:"Only commanders who participated in the shared mission can claim its party reward."},403,headers);
      if(sharedWorld.worldEvent?.missionId===missionId&&sharedWorld.worldEvent.completed){
        const [eventYear,eventMonth]=String(sharedWorld.worldEvent.key||"").split("-");
        const expectedRoomEventId="concordance_m"+Number(eventMonth)+"-"+eventYear;
        const contribution=membership.event_id===expectedRoomEventId?getV2WorldEventContribution(sharedWorld.worldEvent,user.id):null;
        if(contribution)sharedWorldEvent={state:sharedWorld.worldEvent,contribution,reward:getV2WorldEventBonusReward(sharedWorld.worldEvent)};
      }
      partyBonus={xp:Math.ceil(mission.xp*.1),wood:1,essence:1};
    }
    if(!roomId){const soloMovement=await env.DB.prepare("SELECT steps,distance,sprint_seconds,moving_seconds FROM v3_mission_movement WHERE user_id=? AND attempt_id=?").bind(user.id,attemptId).first();if(soloMovement)movementTelemetry=[{playerId:user.id,steps:Number(soloMovement.steps)||0,distance:Number(soloMovement.distance)||0,sprintSeconds:Number(soloMovement.sprint_seconds)||0,movingSeconds:Number(soloMovement.moving_seconds)||0}];}
    if(!roomId){
      const soloCombat=await env.DB.prepare("SELECT action,COUNT(*) AS count FROM v3_mission_combat_actions WHERE user_id=? AND attempt_id=? GROUP BY action").bind(user.id,attemptId).all();
      const actions=Object.fromEntries((soloCombat.results||[]).map(row=>[String(row.action),Number(row.count)||0]));
      const totalActions=Object.values(actions).reduce((sum,value)=>sum+value,0);
      if(totalActions)combatTelemetry=[{source:"server-accepted-solo-actions",actions,totalActions}];
    }
    const baseReward={xp:mission.xp+(partyBonus?.xp||0),wood:mission.wood+(partyBonus?.wood||0),stone:mission.stone,essence:mission.essence+(partyBonus?.essence||0)};
    const reward=applyV2SeasonalBonus(baseReward,seasonal);
    const activeCompanionRow=activeCompanionSlot?await env.DB.prepare("SELECT gear_json FROM v2_companion_progress WHERE user_id=? AND slot=?").bind(user.id,activeCompanionSlot).first():null;
    let companionXpBonus=0;
    if(activeCompanionRow){
      const activeGear=normalizeCompanionGear(JSON.parse(String(activeCompanionRow.gear_json||"{}")));
      for(const id of Object.values(activeGear.equipped))companionXpBonus+=Number(V2_COMPANION_GEAR[id]?.bonus?.xp)||0;
      companionXpBonus=Math.min(.15,companionXpBonus);
    }
    const baseRows=await env.DB.prepare("SELECT level FROM v2_base_outposts WHERE user_id=?").bind(user.id).all();
    const storageCapacity=getV2OutpostStorageCapacity(baseRows.results||[]);
    const now=Date.now();
    const priorWorldProgress=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first();
    const identityForReport=await env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
    const [mainCharacterRow,activePartyCharacterRow]=await Promise.all([
      env.DB.prepare("SELECT r.character_json FROM v2_character_roster r LEFT JOIN v3_character_progression p ON p.user_id=r.user_id AND p.slot=r.slot WHERE r.user_id=? AND COALESCE(p.character_role,CASE WHEN r.slot=1 THEN 'main' ELSE 'companion' END)='main' ORDER BY r.slot LIMIT 1").bind(user.id).first(),
      activeCompanionSlot?env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(user.id,activeCompanionSlot).first():Promise.resolve(null)
    ]);
    const characterName=row=>{try{return String(JSON.parse(row?.character_json||"{}").name||"").trim()}catch{return ""}};
    const missionParticipants=[user.username||"Commander",characterName(mainCharacterRow),characterName(activePartyCharacterRow)].map(String).map(value=>value.trim()).filter(Boolean);
    const reportResult=buildV3BattleSummary({
      battleId:attemptId,startedAt:Number(attempt.started_at)||now,endedAt:now,outcome:"victory",
      participants:[...new Set(missionParticipants)],
      enemies:[String(mission.realm)+" patrol force","Realm guardian"],
      rewards:{experience:reward.xp,wood:reward.wood,stone:reward.stone,essence:reward.essence},
      discoveries:[String(mission.realm)+" mission record"],
      objectives:["Scout the field","Solve the realm trial","Recover three sigils","Defeat patrols and guardian","Recover the cache","File the mission report"],
      performance:{rating:"mission-cleared"},
      movement:movementTelemetry,
      combatTelemetry,
      notes:[
        "Campaign: "+String(identityForReport?.campaign||"legacy"),
        "Branch: "+String(identityForReport?.branch||"unassigned"),
        "Realm: "+String(mission.realm),
        "World XP before claim: "+String(Number(priorWorldProgress?.xp)||0),
        "World XP after claim: "+String((Number(priorWorldProgress?.xp)||0)+reward.xp),
        "Movement and solo combat action inputs are recorded by authenticated mission attempt; solo combat telemetry counts accepted actions and does not claim client-reported damage as server-verified. Tactical party combat events are recorded separately; equipment durability telemetry remains separate work."
      ]
    });
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
    if(identityForReport?.branch)await env.DB.prepare("INSERT OR IGNORE INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,0,1,?)").bind(user.id,identityForReport.branch,now).run();
    const claimStatements=[
      env.DB.prepare("INSERT OR IGNORE INTO v2_mission_claims (user_id,mission_id,claimed_at) VALUES (?,?,?)").bind(user.id,missionId,now),
      env.DB.prepare("INSERT INTO v2_world_resources (user_id,wood,stone,essence,updated_at) SELECT ?,MIN(?,?),MIN(?,?),MIN(?,?),? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET wood=MIN(?,wood+excluded.wood),stone=MIN(?,stone+excluded.stone),essence=MIN(?,essence+excluded.essence),updated_at=excluded.updated_at").bind(user.id,storageCapacity,reward.wood,storageCapacity,reward.stone,storageCapacity,reward.essence,now,storageCapacity,storageCapacity,storageCapacity),
      env.DB.prepare("INSERT INTO v2_world_progress (user_id,xp,completed_count,updated_at) SELECT ?,?,1,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,completed_count=completed_count+1,updated_at=excluded.updated_at").bind(user.id,reward.xp,now)
    ];
    if(identityForReport?.branch)claimStatements.push(env.DB.prepare("UPDATE v3_branch_progress SET xp=xp+?,updated_at=? WHERE user_id=? AND branch=? AND changes()=1").bind(reward.xp,now,user.id,identityForReport.branch));
    if(activeCompanionSlot){
      claimStatements.push(env.DB.prepare("INSERT INTO v2_companion_progress(user_id,slot,xp,updated_at) SELECT ?,?,?,? WHERE changes()=1 ON CONFLICT(user_id,slot) DO UPDATE SET xp=MIN(9999,v2_companion_progress.xp+excluded.xp),updated_at=excluded.updated_at").bind(user.id,activeCompanionSlot,Math.ceil(reward.xp*(1+companionXpBonus)),now));
    }
    let eventRewardStatementIndex=-1;
    if(sharedWorldEvent){
      const eventClaimId="world-event:"+String(sharedWorldEvent.state.rewardClaimKey||sharedWorldEvent.state.key+":"+sharedWorldEvent.state.id);
      const eventReward=sharedWorldEvent.reward;
      claimStatements.push(env.DB.prepare("INSERT OR IGNORE INTO v2_mission_claims(user_id,mission_id,claimed_at) VALUES(?,?,?)").bind(user.id,eventClaimId,now));
      eventRewardStatementIndex=claimStatements.length-1;
      claimStatements.push(env.DB.prepare("INSERT INTO v2_world_resources(user_id,wood,stone,essence,updated_at) SELECT ?,MIN(?,?),MIN(?,?),MIN(?,?),? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET wood=MIN(?,wood+excluded.wood),stone=MIN(?,stone+excluded.stone),essence=MIN(?,essence+excluded.essence),updated_at=excluded.updated_at").bind(user.id,storageCapacity,eventReward.wood,storageCapacity,eventReward.stone,storageCapacity,eventReward.essence,now,storageCapacity,storageCapacity,storageCapacity));
      claimStatements.push(env.DB.prepare("INSERT INTO v2_world_progress(user_id,xp,completed_count,updated_at) SELECT ?,?,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at").bind(user.id,eventReward.xp,now));
    }
    const firstQuestAwardStatements=buildV3FirstQuestAwardStatements(env.DB,{userId:user.id,missionId,claimedAt:now,now});
    const firstQuestAwardStart=claimStatements.length;
    claimStatements.push(...firstQuestAwardStatements);
    const battleReportId="mission-report:"+attemptId;
    const reportInsertIndex=claimStatements.length;
    if(reportResult.ok)claimStatements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_battle_reports(report_id,user_id,battle_id,outcome,duration_seconds,report_json,created_at) SELECT ?,?,?,'victory',?,?,? WHERE EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=? AND claimed_at=?)").bind(battleReportId,user.id,attemptId,reportResult.report.durationSeconds,JSON.stringify({...reportResult.report,missionId,realm:mission.realm,campaign:identityForReport?.campaign||null,branch:identityForReport?.branch||null}),now,user.id,missionId,now));
    if(identityForReport?.campaign)claimStatements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_campaign_mission_claims(user_id,campaign,mission_id,claimed_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=?)").bind(user.id,identityForReport.campaign,missionId,now,user.id,missionId));
    const results=await env.DB.batch(claimStatements);
    const battleReport=await env.DB.prepare("SELECT report_id FROM v3_battle_reports WHERE user_id=? AND battle_id=?").bind(user.id,attemptId).first();
    const skillPointsAwarded=firstQuestAwardStatements.length===3&&Boolean(results[firstQuestAwardStart+1]?.meta?.changes);
    const resources=await env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first();
    const progress=await env.DB.prepare("SELECT xp,completed_count FROM v2_world_progress WHERE user_id=?").bind(user.id).first();
    const companionRow=activeCompanionSlot?await env.DB.prepare("SELECT slot,xp,gear_json,updated_at FROM v2_companion_progress WHERE user_id=? AND slot=?").bind(user.id,activeCompanionSlot).first():null;
    const companionProgress=companionRow?normalizeV2CompanionProgress(companionRow):null;
    // A retry after a lost response must report the committed claim instead of
    // turning a successful reward into a permanent client-side error.
    const eventRewardGranted=eventRewardStatementIndex>=0&&Boolean(results[eventRewardStatementIndex]?.meta?.changes);
    if (!results[0]?.meta?.changes) return json({ok:true,alreadyClaimed:true,missionId,battleReportId:battleReport?.report_id||null,skillPointsAwarded:false,eventReward:eventRewardGranted?sharedWorldEvent.reward:null,eventRewardAlreadyClaimed:Boolean(sharedWorldEvent&&!eventRewardGranted),resources,progress,companionProgress},200,headers);
    return json({ok:true,alreadyClaimed:false,missionId,reward,partyBonus,eventReward:eventRewardGranted?sharedWorldEvent.reward:null,seasonal,resources,progress,companionProgress,battleReportId:battleReport?.report_id||null,skillPointsAwarded},200,headers);
   }
   if (url.pathname === "/api/v2/world/season" && ["GET","POST"].includes(request.method)) {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = request.method === "POST" ? await request.json().catch(()=>({})) : {};
    const missionId = String(body?.missionId || "");
    const nowDate = new Date(), month = nowDate.getUTCMonth(), year = nowDate.getUTCFullYear();
    let season, seasonStart;
    if (month === 11) { season = "winter"; seasonStart = Date.UTC(year,11,1); }
    else if (month <= 1) { season = "winter"; seasonStart = Date.UTC(year-1,11,1); }
    else if (month <= 4) { season = "spring"; seasonStart = Date.UTC(year,2,1); }
    else if (month <= 7) { season = "summer"; seasonStart = Date.UTC(year,5,1); }
    else { season = "autumn"; seasonStart = Date.UTC(year,8,1); }
    const monthlyScenario=getV2SeasonalModifier(nowDate),seasonKey=monthlyScenario.seasonKey;
    const seasonalFestival=getV2SeasonalFestival(nowDate);
    if (request.method === "POST") {
      if (!V2_WORLD_MISSIONS[missionId]) return json({error:"Unknown seasonal field mission."},400,headers);
      if (String(body?.seasonKey || "") !== seasonKey) return json({error:"The seasonal campaign has changed. Refresh the event board and try again."},409,headers);
      const completedAttempt = await env.DB.prepare("SELECT id FROM v2_mission_attempts WHERE user_id=? AND mission_id=? AND stage IN (5,6) AND completed_at>=? LIMIT 1").bind(user.id,missionId,seasonStart).first();
      if (!completedAttempt) return json({error:"A server-verified mission completion in this season is required."},403,headers);
    }
    const completedRows = await env.DB.prepare("SELECT DISTINCT mission_id FROM v2_mission_attempts WHERE user_id=? AND stage IN (5,6) AND completed_at>=? AND completed_at IS NOT NULL").bind(user.id,seasonStart).all();
    const missionIds = (completedRows.results || []).map(row=>row.mission_id).filter(id=>Object.hasOwn(V2_WORLD_MISSIONS,id)).sort();
    const milestoneRewards=[
      {threshold:1,id:"supply-cache",claimId:"seasonal:"+seasonKey+":supply-cache",name:"Seasonal Supply Cache",kind:"materials",xp:10,wood:2,stone:2,essence:1},
      {threshold:2,id:"codex-sigil",claimId:"seasonal:"+seasonKey+":codex-sigil",name:"Seasonal Codex Sigil",kind:"collectible",xp:20,wood:3,stone:3,essence:2},
      {threshold:3,id:"banner-flourish",claimId:"seasonal:"+seasonKey+":banner-flourish",name:"Seasonal Banner Flourish",kind:"cosmetic",xp:30,wood:5,stone:5,essence:3},
      {threshold:4,id:"realm-reliquary",claimId:"seasonal:"+seasonKey+":realm-reliquary",name:"Seven Realms Reliquary",kind:"collectible",xp:45,wood:6,stone:6,essence:4},
      {threshold:5,id:"concordance-aura",claimId:"seasonal:"+seasonKey+":concordance-aura",name:"Concordance Warden Aura",kind:"cosmetic",xp:60,wood:8,stone:8,essence:6}
    ];
    const baseRows=await env.DB.prepare("SELECT level FROM v2_base_outposts WHERE user_id=?").bind(user.id).all();
    const storageCapacity=getV2OutpostStorageCapacity(baseRows.results||[]);
    const monthlyEventAttempt=await env.DB.prepare("SELECT id FROM v2_mission_attempts WHERE user_id=? AND mission_id=? AND stage IN (5,6) AND completed_at>=? AND completed_at<? AND completed_at IS NOT NULL ORDER BY completed_at DESC LIMIT 1").bind(user.id,monthlyScenario.event.missionId,monthlyScenario.event.startAt,monthlyScenario.event.endAt).first();
    const monthlyClaimId="monthly-event:"+monthlyScenario.eventKey+":"+monthlyScenario.event.id;
    if(request.method==="POST"&&monthlyEventAttempt){
      const eventReward=monthlyScenario.event.reward,now=Date.now();
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO v2_mission_claims(user_id,mission_id,claimed_at) VALUES(?,?,?)").bind(user.id,monthlyClaimId,now),
        env.DB.prepare("INSERT INTO v2_world_resources(user_id,wood,stone,essence,updated_at) SELECT ?,MIN(?,?),MIN(?,?),MIN(?,?),? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET wood=MIN(?,wood+excluded.wood),stone=MIN(?,stone+excluded.stone),essence=MIN(?,essence+excluded.essence),updated_at=excluded.updated_at").bind(user.id,storageCapacity,eventReward.wood,storageCapacity,eventReward.stone,storageCapacity,eventReward.essence,now,storageCapacity,storageCapacity,storageCapacity),
        env.DB.prepare("INSERT INTO v2_world_progress(user_id,xp,completed_count,updated_at) SELECT ?,?,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at").bind(user.id,eventReward.xp,now)
      ]);
    }
    const monthlyEventClaim=await env.DB.prepare("SELECT claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,monthlyClaimId).first();
    const monthlyEventReward={...monthlyScenario.event.reward,completed:Boolean(monthlyEventAttempt),claimed:Boolean(monthlyEventClaim),claimedAt:monthlyEventClaim?.claimed_at||null};
    const festivalRows=await env.DB.prepare("SELECT DISTINCT mission_id FROM v2_mission_attempts WHERE user_id=? AND stage IN (5,6) AND completed_at>=? AND completed_at<? AND completed_at IS NOT NULL").bind(user.id,seasonalFestival.startAt,seasonalFestival.endAt).all();
    const festivalMissions=(festivalRows.results||[]).map(row=>row.mission_id).filter(id=>Object.hasOwn(V2_WORLD_MISSIONS,id));
    const festivalRealms=[...new Set(festivalMissions.map(id=>V2_WORLD_MISSIONS[id].realm))];
    const festivalClaimId="festival:"+seasonKey+":"+seasonalFestival.id;
    let festivalClaim=await env.DB.prepare("SELECT claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,festivalClaimId).first();
    const festivalCompleted=festivalMissions.length>=seasonalFestival.requirements.missions&&festivalRealms.length>=seasonalFestival.requirements.realms;
    if(request.method==="POST"&&festivalCompleted&&!festivalClaim){
      const reward=seasonalFestival.reward,now=Date.now();
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO v2_mission_claims(user_id,mission_id,claimed_at) VALUES(?,?,?)").bind(user.id,festivalClaimId,now),
        env.DB.prepare("INSERT INTO v2_world_resources(user_id,wood,stone,essence,updated_at) SELECT ?,MIN(?,?),MIN(?,?),MIN(?,?),? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET wood=MIN(?,wood+excluded.wood),stone=MIN(?,stone+excluded.stone),essence=MIN(?,essence+excluded.essence),updated_at=excluded.updated_at").bind(user.id,storageCapacity,reward.wood,storageCapacity,reward.stone,storageCapacity,reward.essence,now,storageCapacity,storageCapacity,storageCapacity),
        env.DB.prepare("INSERT INTO v2_world_progress(user_id,xp,completed_count,updated_at) SELECT ?,?,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at").bind(user.id,reward.xp,now)
      ]);
      festivalClaim=await env.DB.prepare("SELECT claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,festivalClaimId).first();
    }
    const festival={...seasonalFestival,progress:{missions:festivalMissions.length,realms:festivalRealms.length},completed:festivalCompleted,claimed:Boolean(festivalClaim),claimedAt:festivalClaim?.claimed_at||null};
    const rewards=[];
    for(const milestone of milestoneRewards){
      let claimed=await env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,milestone.claimId).first();
      if(!claimed&&request.method==="POST"&&missionIds.length>=milestone.threshold){
        const now=Date.now();
        await env.DB.batch([
          env.DB.prepare("INSERT OR IGNORE INTO v2_mission_claims (user_id,mission_id,claimed_at) VALUES (?,?,?)").bind(user.id,milestone.claimId,now),
          env.DB.prepare("INSERT INTO v2_world_resources (user_id,wood,stone,essence,updated_at) SELECT ?,MIN(?,?),MIN(?,?),MIN(?,?),? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET wood=MIN(?,wood+excluded.wood),stone=MIN(?,stone+excluded.stone),essence=MIN(?,essence+excluded.essence),updated_at=excluded.updated_at").bind(user.id,storageCapacity,milestone.wood,storageCapacity,milestone.stone,storageCapacity,milestone.essence,now,storageCapacity,storageCapacity,storageCapacity),
          env.DB.prepare("INSERT INTO v2_world_progress (user_id,xp,completed_count,updated_at) SELECT ?,?,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at").bind(user.id,milestone.xp,now)
        ]);
        claimed=await env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,milestone.claimId).first();
      }
      if(claimed)rewards.push({id:milestone.id,name:milestone.name,kind:milestone.kind,threshold:milestone.threshold,unlocked:true});
    }
    const rewardUnlocked=rewards.some(reward=>reward.id==="banner-flourish");
    return json({ok:true,seasonKey,seasonLabel:monthlyScenario.seasonLabel,eventKey:monthlyScenario.eventKey,event:{...monthlyScenario.event,requiredRank:V2_WORLD_MISSIONS[monthlyScenario.event.missionId]?.minRank||1},monthlyEventReward,festival,missionIds,progress:Math.min(5,missionIds.length),rewards,rewardUnlocked,reward:rewardUnlocked?{id:"banner-flourish",name:"Seasonal Banner Flourish",kind:"cosmetic"}:null},200,headers);
   }
   if (url.pathname === "/api/v2/world/season/shop" && ["GET","POST"].includes(request.method)) {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const nowDate=new Date(),month=nowDate.getUTCMonth(),year=nowDate.getUTCFullYear();
    let season;
    if(month===11||month<=1)season="winter";
    else if(month<=4)season="spring";
    else if(month<=7)season="summer";
    else season="autumn";
    const seasonKey=(month===11?year:month<=1?year-1:year)+"-"+season,catalog=V2_SEASON_SHOP[season]||[];
    if(request.method==="POST"){
      const body=await request.json().catch(()=>({}));
      if(String(body.seasonKey||"")!==seasonKey)return json({error:"The season changed. Refresh the seasonal shop and try again."},409,headers);
      const item=catalog.find(entry=>entry.id===String(body.itemId||""));
      if(!item)return json({error:"That item is not available in the current seasonal shop."},400,headers);
      const already=await env.DB.prepare("SELECT item_id FROM v2_season_shop_purchases WHERE user_id=? AND season_key=? AND item_id=?").bind(user.id,seasonKey,item.id).first();
      if(already)return json({error:"You already own this seasonal item."},409,headers);
      const now=Date.now();
      await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources (user_id,wood,stone,essence,updated_at) VALUES (?,0,0,0,?)").bind(user.id,now).run();
      const result=await env.DB.batch([
        env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?").bind(item.wood,item.stone,item.essence,now,user.id,item.wood,item.stone,item.essence),
        env.DB.prepare("INSERT INTO v2_season_shop_purchases(user_id,season_key,item_id,purchased_at) SELECT ?,?,?,? WHERE changes()=1").bind(user.id,seasonKey,item.id,now)
      ]);
      if(!result[0]?.meta?.changes)return json({error:"Not enough server-recorded materials for this seasonal item."},409,headers);
      const resources=await env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first();
      return json({ok:true,seasonKey,season,item:{...item,purchased:true},resources},200,headers);
    }
    const purchases=await env.DB.prepare("SELECT item_id,purchased_at FROM v2_season_shop_purchases WHERE user_id=? AND season_key=?").bind(user.id,seasonKey).all();
    const owned=new Map((purchases.results||[]).map(row=>[row.item_id,row.purchased_at]));
    return json({ok:true,seasonKey,season,items:catalog.map(item=>({...item,purchased:owned.has(item.id),purchasedAt:owned.get(item.id)||null}))},200,headers);
   }
   if (url.pathname === "/api/v2/world/holidays" && ["GET","POST"].includes(request.method)) {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=request.method==="POST"?await request.json().catch(()=>({})):{};
    const holidays=getV2HolidayEvents(new Date()),baseRows=await env.DB.prepare("SELECT level FROM v2_base_outposts WHERE user_id=?").bind(user.id).all();
    const capacity=getV2OutpostStorageCapacity(baseRows.results||[]);
    const results=[];
    for(const event of holidays){
      const rows=await env.DB.prepare("SELECT DISTINCT mission_id FROM v2_mission_attempts WHERE user_id=? AND stage IN (5,6) AND completed_at>=? AND completed_at<? AND completed_at IS NOT NULL").bind(user.id,event.startAt,event.endAt).all();
      const missions=(rows.results||[]).map(row=>row.mission_id).filter(id=>Object.hasOwn(V2_WORLD_MISSIONS,id));
      const realms=[...new Set(missions.map(id=>V2_WORLD_MISSIONS[id].realm))];
      const claimId="holiday:"+event.key+":"+event.id;
      let claim=await env.DB.prepare("SELECT claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,claimId).first();
      const completed=missions.length>=event.requirements.missions&&realms.length>=event.requirements.realms;
      if(request.method==="POST"&&String(body?.eventId||"")===event.id&&String(body?.eventKey||"")===event.key){
        if(!completed)return json({error:"Complete the verified holiday mission requirements before claiming this reward."},403,headers);
        if(!claim){
          const now=Date.now(),reward=event.reward;
          await env.DB.batch([
            env.DB.prepare("INSERT OR IGNORE INTO v2_mission_claims(user_id,mission_id,claimed_at) VALUES(?,?,?)").bind(user.id,claimId,now),
            env.DB.prepare("INSERT INTO v2_world_resources(user_id,wood,stone,essence,updated_at) SELECT ?,MIN(?,?),MIN(?,?),MIN(?,?),? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET wood=MIN(?,wood+excluded.wood),stone=MIN(?,stone+excluded.stone),essence=MIN(?,essence+excluded.essence),updated_at=excluded.updated_at").bind(user.id,capacity,reward.wood,capacity,reward.stone,capacity,reward.essence,now,capacity,capacity,capacity),
            env.DB.prepare("INSERT INTO v2_world_progress(user_id,xp,completed_count,updated_at) SELECT ?,?,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at").bind(user.id,reward.xp,now)
          ]);
          claim=await env.DB.prepare("SELECT claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(user.id,claimId).first();
        }
      }
      results.push({...event,progress:{missions:missions.length,realms:realms.length},completed,claimed:Boolean(claim),claimedAt:claim?.claimed_at||null});
    }
    if(request.method==="POST"&&!results.some(event=>event.id===String(body?.eventId||"")&&event.key===String(body?.eventKey||"")))return json({error:"Unknown holiday event."},404,headers);
    return json({ok:true,holidays:results},200,headers);
   }
   if (url.pathname === "/api/v2/world/operations" && ["GET","POST"].includes(request.method)) {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const now=new Date(),periods=getV2RecurringOperationPeriods(now),body=request.method==="POST"?await request.json().catch(()=>({})):{};
    const baseRows=await env.DB.prepare("SELECT level FROM v2_base_outposts WHERE user_id=?").bind(user.id).all();
    const storageCapacity=getV2OutpostStorageCapacity(baseRows.results||[]);
    const dailyRows=await env.DB.prepare("SELECT DISTINCT mission_id FROM v2_mission_attempts WHERE user_id=? AND stage IN (5,6) AND completed_at>=? AND completed_at<? AND completed_at IS NOT NULL").bind(user.id,periods.daily.startAt,periods.daily.endAt).all();
    const weeklyRows=await env.DB.prepare("SELECT DISTINCT mission_id FROM v2_mission_attempts WHERE user_id=? AND stage IN (5,6) AND completed_at>=? AND completed_at<? AND completed_at IS NOT NULL").bind(user.id,periods.weekly.startAt,periods.weekly.endAt).all();
    const dailyMissions=(dailyRows.results||[]).map(row=>row.mission_id).filter(id=>Object.hasOwn(V2_WORLD_MISSIONS,id));
    const weeklyMissions=(weeklyRows.results||[]).map(row=>row.mission_id).filter(id=>Object.hasOwn(V2_WORLD_MISSIONS,id));
    const weeklyRealms=[...new Set(weeklyMissions.map(id=>V2_WORLD_MISSIONS[id].realm))];
    const operationState={
      daily:{...periods.daily,progress:{missions:Math.min(1,dailyMissions.length),realms:new Set(dailyMissions.map(id=>V2_WORLD_MISSIONS[id].realm)).size},completed:dailyMissions.length>=1},
      weekly:{...periods.weekly,progress:{missions:weeklyMissions.length,realms:weeklyRealms.length},stages:(periods.weekly.stages||[]).map(stage=>({...stage,completed:weeklyMissions.length>=stage.missions&&weeklyRealms.length>=stage.realms})),completed:weeklyMissions.length>=5&&weeklyRealms.length>=3}
    };
    const claims=await env.DB.prepare("SELECT operation_key,operation_type,reward_json,claimed_at FROM v2_operation_claims WHERE user_id=? AND operation_key IN (?,?)").bind(user.id,"daily:"+periods.daily.key,"weekly:"+periods.weekly.key).all();
    const claimedByKey=new Map((claims.results||[]).map(row=>[row.operation_key,row]));
    for(const type of ["daily","weekly"]){
      const operation=operationState[type],claim=claimedByKey.get(type+":"+operation.key);
      operation.claimed=Boolean(claim);
      operation.claimedAt=claim?.claimed_at||null;
      if(claim){try{operation.claimedReward=JSON.parse(claim.reward_json)}catch{operation.claimedReward=operation.reward}}
    }
    if(request.method==="POST"){
      const type=String(body?.operation||"");
      if(!["daily","weekly"].includes(type))return json({error:"Choose a valid daily or weekly operation."},400,headers);
      const operation=operationState[type],claimKey=type+":"+operation.key;
      if(operation.claimed)return json({error:"This operation reward has already been claimed.",operations:operationState},409,headers);
      if(!operation.completed)return json({error:type==="daily"?"Complete one verified mission today before claiming this order.":"Complete five different missions across at least three realms this week before claiming this campaign reward.",operations:operationState},403,headers);
      const reward=operation.reward,nowAt=Date.now();
      await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,nowAt).run();
      const batch=await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO v2_operation_claims(user_id,operation_key,operation_type,reward_json,claimed_at) VALUES(?,?,?,?,?)").bind(user.id,claimKey,type,JSON.stringify(reward),nowAt),
        env.DB.prepare("UPDATE v2_world_resources SET wood=MIN(?,wood+?),stone=MIN(?,stone+?),essence=MIN(?,essence+?),updated_at=? WHERE user_id=? AND changes()=1").bind(storageCapacity,reward.wood,storageCapacity,reward.stone,storageCapacity,reward.essence,nowAt,user.id),
        env.DB.prepare("INSERT INTO v2_world_progress(user_id,xp,completed_count,updated_at) SELECT ?,?,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at").bind(user.id,reward.xp,nowAt)
      ]);
      if(!batch[0]?.meta?.changes){
        const latest=await env.DB.prepare("SELECT claimed_at FROM v2_operation_claims WHERE user_id=? AND operation_key=?").bind(user.id,claimKey).first();
        if(!latest)return json({error:"The operation reward could not be recorded. Please retry."},503,headers);
      }
      const claimed=await env.DB.prepare("SELECT operation_key,operation_type,reward_json,claimed_at FROM v2_operation_claims WHERE user_id=? AND operation_key=?").bind(user.id,claimKey).first();
      operation.claimed=Boolean(claimed);operation.claimedAt=claimed?.claimed_at||null;operation.claimedReward=reward;
      const resources=await env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first();
      return json({ok:true,operation: type,claimedAt:operation.claimedAt,reward,resources,operations:operationState},200,headers);
    }
    return json({ok:true,operations:operationState},200,headers);
   }
   if (url.pathname === "/api/v2/world/craft" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json().catch(()=>({}));
    const recipeId=String(body?.recipeId||"");
    const recipe=V2_CRAFT_RECIPES[recipeId];
    if (!recipe) return json({error:"Unknown equipment recipe."},400,headers);
    const baseRow=await env.DB.prepare("SELECT MAX(level) AS level FROM v2_base_outposts WHERE user_id=?").bind(user.id).first();
    const requiredBaseLevel=Number(recipe.minBaseLevel)||3;
    if((Number(baseRow?.level)||0)<requiredBaseLevel)return json({error:"Build the Forge & Workshop and meet this recipe’s required facility level "+requiredBaseLevel+" first."},409,headers);
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources (user_id,wood,stone,essence,updated_at) VALUES (?,0,0,0,?)").bind(user.id,now).run();
    const result=await env.DB.batch([
      env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?").bind(recipe.wood,recipe.stone,recipe.essence,now,user.id,recipe.wood,recipe.stone,recipe.essence),
      env.DB.prepare("INSERT INTO v2_owned_equipment (id,user_id,recipe_id,created_at) SELECT lower(hex(randomblob(16))),?,?,? WHERE changes()=1").bind(user.id,recipeId,now)
    ]);
    if (!result[0]?.meta?.changes) return json({error:"Not enough server-recorded materials for this recipe."},409,headers);
    return json({ok:true,item:{recipeId,name:recipe.name,slot:recipe.slot,power:recipe.power},cost:{wood:recipe.wood,stone:recipe.stone,essence:recipe.essence}},200,headers);
   }
   if (url.pathname === "/api/v2/world/items/craft" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const itemId=String(body?.itemId||"");
    const recipe=V2_CONSUMABLE_RECIPES[itemId];
    if(!recipe)return json({error:"Unknown consumable recipe."},400,headers);
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources (user_id,wood,stone,essence,updated_at) VALUES (?,0,0,0,?)").bind(user.id,now).run();
    const result=await env.DB.batch([
      env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=?").bind(recipe.wood,recipe.stone,recipe.essence,now,user.id,recipe.wood,recipe.stone,recipe.essence),
      env.DB.prepare("INSERT INTO v2_inventory_items (user_id,item_id,quantity,updated_at) SELECT ?,?,1,? WHERE changes()=1 ON CONFLICT(user_id,item_id) DO UPDATE SET quantity=quantity+1,updated_at=excluded.updated_at").bind(user.id,itemId,now)
    ]);
    if(!result[0]?.meta?.changes)return json({error:"Not enough server-recorded materials for this tonic."},409,headers);
    const stack=await env.DB.prepare("SELECT item_id,quantity FROM v2_inventory_items WHERE user_id=? AND item_id=?").bind(user.id,itemId).first();
    return json({ok:true,item:{id:itemId,name:recipe.name,quantity:stack?.quantity||1},cost:{wood:recipe.wood,stone:recipe.stone,essence:recipe.essence}},200,headers);
   }
   if (url.pathname === "/api/v2/world/items/use" && request.method === "POST") {
    const user=await sessionUser(request,env);
    if(!user)return json({error:"Please sign in again."},401,headers);
    const body=await request.json().catch(()=>({}));
    const itemId=String(body?.itemId||"");
    const recipe=V2_CONSUMABLE_RECIPES[itemId];
    if(!recipe)return json({error:"Unknown consumable item."},400,headers);
    const now=Date.now();
    const used=await env.DB.prepare("UPDATE v2_inventory_items SET quantity=quantity-1,updated_at=? WHERE user_id=? AND item_id=? AND quantity>0").bind(now,user.id,itemId).run();
    if(!used?.meta?.changes)return json({error:"You do not have this consumable in your account inventory."},409,headers);
    const stack=await env.DB.prepare("SELECT quantity FROM v2_inventory_items WHERE user_id=? AND item_id=?").bind(user.id,itemId).first();
    return json({ok:true,itemId,effect:recipe.effect||"heal",healing:recipe.healing||0,damageReduction:recipe.damageReduction||0,abilityDamage:recipe.abilityDamage||0,duration:recipe.duration||0,quantity:stack?.quantity||0},200,headers);
   }
   if (url.pathname === "/api/save" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const row = await env.DB.prepare("SELECT save_json, updated_at FROM player_saves WHERE user_id=?").bind(user.id).first();
    return json({save:row ? JSON.parse(row.save_json) : null,updatedAt:row ? row.updated_at : null},200,headers);
   }
   if (url.pathname === "/api/save" && request.method === "PUT") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json();
    if (!body || !body.save || typeof body.save !== "object" || Array.isArray(body.save)) return json({error:"Invalid save data."},400,headers);
    const saveJson = JSON.stringify(body.save);
    if (saveJson.length > 250000) return json({error:"Save data is too large."},413,headers);
    const character = body.save.character || {};
    if (character.rank !== undefined && (!Number.isInteger(Number(character.rank)) || Number(character.rank)<1 || Number(character.rank)>50)) return json({error:"Invalid rank value."},400,headers);
    if (character.merit !== undefined && (!Number.isFinite(Number(character.merit)) || Number(character.merit)<0 || Number(character.merit)>1000000)) return json({error:"Invalid Merit Marks value."},400,headers);
    if (Array.isArray(body.save.inventory) && body.save.inventory.length>500) return json({error:"Inventory limit exceeded."},400,headers);
    if (Array.isArray(body.save.completed) && body.save.completed.length>1000) return json({error:"Mission record limit exceeded."},400,headers);
    const now = Date.now();
    await env.DB.prepare("INSERT INTO player_saves (user_id,save_json,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET save_json=excluded.save_json, updated_at=excluded.updated_at").bind(user.id,saveJson,now).run();
    return json({ok:true,updatedAt:now},200,headers);
   }
   if (url.pathname === "/api/logout" && request.method === "POST") {
    const token = (request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await hashToken(token)).run();
    return json({ok:true},200,headers);
   }
   if (url.pathname.startsWith("/api/")) return json({error:"Not found."},404,headers);
   return env.ASSETS.fetch(request);
  } catch (error) {
   console.error("Grand Concordance API error:", error?.stack || error?.message || String(error));
   return json({error:"The account service encountered a server error."},500,headers);
  }
 }
};