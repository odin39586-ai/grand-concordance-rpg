import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";

const migration = readFileSync(new URL("../worker/migrations/0002_expand_base_levels.sql", import.meta.url), "utf8");
const staffMigration = readFileSync(new URL("../worker/migrations/0003_staff_command_room.sql", import.meta.url), "utf8");
const seasonalShopMigration = readFileSync(new URL("../worker/migrations/0004_seasonal_shop.sql", import.meta.url), "utf8");
const personnelCasesMigration = readFileSync(new URL("../worker/migrations/0005_staff_personnel_cases.sql", import.meta.url), "utf8");
const baseDecorationsMigration = readFileSync(new URL("../worker/migrations/0006_base_decorations.sql", import.meta.url), "utf8");
const staffEvidenceMigration = readFileSync(new URL("../worker/migrations/0007_staff_case_evidence.sql", import.meta.url), "utf8");
const staffInvestigationMigration = readFileSync(new URL("../worker/migrations/0008_staff_evidence_investigations.sql", import.meta.url), "utf8");
const recurringOperationsMigration = readFileSync(new URL("../worker/migrations/0009_recurring_operations.sql", import.meta.url), "utf8");
const advancedBaseMigration = readFileSync(new URL("../worker/migrations/0010_expand_base_levels_twelve.sql", import.meta.url), "utf8");
const rankRewardsMigration = readFileSync(new URL("../worker/migrations/0011_v2_rank_rewards.sql", import.meta.url), "utf8");
const characterRosterMigration = readFileSync(new URL("../worker/migrations/0012_character_roster.sql", import.meta.url), "utf8");
const realmExplorationMigration = readFileSync(new URL("../worker/migrations/0013_realm_exploration.sql", import.meta.url), "utf8");

test("outpost migration preserves existing rows and expands the level constraint to eight", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec(`CREATE TABLE v2_base_outposts (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tier TEXT NOT NULL CHECK(tier IN ('Easy','Medium','Hard')),
      realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
      level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 5),
      created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
      PRIMARY KEY(user_id,tier)
    );`);
    db.exec("INSERT INTO users(id) VALUES ('existing-player');");
    db.exec("INSERT INTO v2_base_outposts VALUES ('existing-player','Easy','verdant',5,100,100);");
    db.exec(migration);
    const preserved = db.prepare("SELECT user_id,tier,realm_id,level,created_at,updated_at FROM v2_base_outposts").get();
    assert.equal(preserved.user_id,"existing-player");
    assert.equal(preserved.tier,"Easy");
    assert.equal(preserved.realm_id,"verdant");
    assert.equal(preserved.level,5);
    assert.equal(preserved.created_at,100);
    assert.equal(preserved.updated_at,100);
    db.prepare("UPDATE v2_base_outposts SET level=8 WHERE user_id=?").run("existing-player");
    assert.equal(db.prepare("SELECT level FROM v2_base_outposts").get().level,8);
    assert.throws(() => db.prepare("UPDATE v2_base_outposts SET level=9 WHERE user_id=?").run("existing-player"));
  } finally {
    db.close();
  }
});

test("advanced outpost migration preserves level-eight charters and permits levels nine through twelve", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON;");
    db.exec(readFileSync(new URL("../worker/migrations/0001_initial_schema.sql", import.meta.url), "utf8"));
    db.exec(migration);
    db.prepare("INSERT INTO users(id,username,email,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)")
      .run("builder","Builder","builder@example.test","hash","salt",1);
    db.prepare("INSERT INTO v2_base_outposts(user_id,tier,realm_id,level,created_at,updated_at) VALUES(?,?,?,?,?,?)")
      .run("builder","Easy","verdant",8,100,200);
    db.exec(advancedBaseMigration);
    const preserved=db.prepare("SELECT realm_id,level,created_at,updated_at FROM v2_base_outposts WHERE user_id=? AND tier=?").get("builder","Easy");
    assert.deepEqual({...preserved},{realm_id:"verdant",level:8,created_at:100,updated_at:200});
    db.prepare("UPDATE v2_base_outposts SET level=12 WHERE user_id=? AND tier=?").run("builder","Easy");
    assert.equal(db.prepare("SELECT level FROM v2_base_outposts WHERE user_id=? AND tier=?").get("builder","Easy").level,12);
    assert.throws(()=>db.prepare("UPDATE v2_base_outposts SET level=13 WHERE user_id=? AND tier=?").run("builder","Easy"));
  } finally { db.close(); }
});

test("staff migration creates the required staff tables and can be reapplied safely", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec(staffMigration);
    db.exec(staffMigration);
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row=>row.name);
    for (const table of ["staff_positions","staff_access_attempts","staff_audit_logs","staff_watch","staff_suspensions","staff_chat","staff_appeals","staff_player_reports"]) {
      assert.ok(tables.includes(table), `Missing ${table}`);
    }
  } finally {
    db.close();
  }
});


test("seasonal shop migration creates a per-account, per-season purchase ledger", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec("INSERT INTO users(id) VALUES ('player-a');");
    db.exec(seasonalShopMigration);
    db.exec(seasonalShopMigration);
    db.exec("INSERT INTO v2_season_shop_purchases VALUES ('player-a','2026-winter','winter-froststar-banner',100);");
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_season_shop_purchases WHERE user_id='player-a'").get().count,1);
    assert.throws(() => db.exec("INSERT INTO v2_season_shop_purchases VALUES ('player-a','2026-winter','winter-froststar-banner',101);"));
    db.exec("DELETE FROM users WHERE id='player-a';");
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_season_shop_purchases").get().count,0);
  } finally {
    db.close();
  }
});

test("staff personnel case migration is idempotent and enforces one pending case per target", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec("INSERT INTO users(id) VALUES ('staff-a'),('staff-b'),('executive-a');");
    db.exec(personnelCasesMigration);
    db.exec(personnelCasesMigration);
    db.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,created_at) VALUES(?,?,?,?,?,?)")
      .run("case-1","staff-a","executive-a","moderation","Repeated misconduct",100);
    assert.throws(() => db.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,created_at) VALUES(?,?,?,?,?,?)")
      .run("case-2","staff-a","executive-a","moderation","Duplicate pending case",101));
    db.prepare("UPDATE staff_personnel_cases SET status='rejected' WHERE id='case-1'").run();
    db.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,created_at) VALUES(?,?,?,?,?,?)")
      .run("case-3","staff-a","executive-a","moderation","New case after closure",102);
    assert.throws(() => db.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,created_at) VALUES(?,?,?,?,?,?)")
      .run("case-4","staff-b","executive-a","invalid-branch","Invalid branch",103));
    db.prepare("DELETE FROM users WHERE id='staff-a'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM staff_personnel_cases WHERE target_user_id='staff-a'").get().count,0);
  } finally {
    db.close();
  }
});

test("base decoration migration is idempotent, tier-scoped and cascades with player deletion", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec("INSERT INTO users(id) VALUES ('player-a'),('player-b');");
    db.exec(baseDecorationsMigration);
    db.exec(baseDecorationsMigration);
    db.prepare("INSERT INTO v2_base_decorations(user_id,tier,decoration_id,placed_at) VALUES(?,?,?,?)")
      .run("player-a","Easy","concordance-standard",100);
    db.prepare("INSERT INTO v2_base_decorations(user_id,tier,decoration_id,placed_at) VALUES(?,?,?,?)")
      .run("player-a","Hard","concordance-standard",101);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_base_decorations WHERE user_id='player-a'").get().count,2);
    assert.throws(() => db.prepare("INSERT INTO v2_base_decorations(user_id,tier,decoration_id,placed_at) VALUES(?,?,?,?)")
      .run("player-a","Easy","concordance-standard",102));
    assert.throws(() => db.prepare("INSERT INTO v2_base_decorations(user_id,tier,decoration_id,placed_at) VALUES(?,?,?,?)")
      .run("player-a","Invalid","realm-fountain",103));
    db.prepare("DELETE FROM users WHERE id='player-a'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_base_decorations WHERE user_id='player-a'").get().count,0);
  } finally {
    db.close();
  }
});

test("outpost decoration purchases deduct materials once and never charge for duplicate or gated items",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec("CREATE TABLE v2_world_resources(user_id TEXT PRIMARY KEY REFERENCES users(id),wood INTEGER NOT NULL,stone INTEGER NOT NULL,essence INTEGER NOT NULL,updated_at INTEGER NOT NULL);");
    db.exec("CREATE TABLE v2_base_outposts(user_id TEXT NOT NULL REFERENCES users(id),tier TEXT NOT NULL,level INTEGER NOT NULL,PRIMARY KEY(user_id,tier));");
    db.exec("INSERT INTO users(id) VALUES('player-a');");
    db.exec("INSERT INTO v2_world_resources VALUES('player-a',10,10,10,1);");
    db.exec("INSERT INTO v2_base_outposts VALUES('player-a','Easy',2);");
    db.exec(baseDecorationsMigration);
    const update=db.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND EXISTS (SELECT 1 FROM v2_base_outposts WHERE user_id=? AND tier=? AND level>=?) AND NOT EXISTS (SELECT 1 FROM v2_base_decorations WHERE user_id=? AND tier=? AND decoration_id=?)");
    const insert=db.prepare("INSERT INTO v2_base_decorations(user_id,tier,decoration_id,placed_at) SELECT ?,?,?,? WHERE changes()=1");
    db.exec("BEGIN");
    const first=update.run(4,3,1,2,"player-a",4,3,1,"player-a","Easy",2,"player-a","Easy","concordance-standard");
    const inserted=insert.run("player-a","Easy","concordance-standard",2);
    db.exec("COMMIT");
    assert.equal(first.changes,1);
    assert.equal(inserted.changes,1);
    const afterFirst=db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get();
    assert.equal(afterFirst.wood,6);assert.equal(afterFirst.stone,7);assert.equal(afterFirst.essence,9);
    db.exec("BEGIN");
    const duplicate=update.run(4,3,1,3,"player-a",4,3,1,"player-a","Easy",2,"player-a","Easy","concordance-standard");
    const duplicateInsert=insert.run("player-a","Easy","concordance-standard",3);
    db.exec("COMMIT");
    assert.equal(duplicate.changes,0);
    assert.equal(duplicateInsert.changes,0);
    const afterDuplicate=db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get();
    assert.equal(afterDuplicate.wood,6);assert.equal(afterDuplicate.stone,7);assert.equal(afterDuplicate.essence,9);
    db.exec("UPDATE v2_base_outposts SET level=1 WHERE user_id='player-a' AND tier='Easy';");
    db.exec("BEGIN");
    const gated=update.run(2,3,1,4,"player-a",2,3,1,"player-a","Easy",2,"player-a","Easy","signal-brazier");
    const gatedInsert=insert.run("player-a","Easy","signal-brazier",4);
    db.exec("COMMIT");
    assert.equal(gated.changes,0);
    assert.equal(gatedInsert.changes,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_base_decorations").get().count,1);
  }finally{db.close();}
});


test("staff evidence migration is idempotent, references personnel cases, and cascades on case deletion", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY);");
    db.exec("INSERT INTO users(id) VALUES ('staff-a'),('staff-b');");
    db.exec(personnelCasesMigration);
    db.exec(staffEvidenceMigration);
    db.exec(staffEvidenceMigration);
    db.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,created_at) VALUES(?,?,?,?,?,?)").run("case-a","staff-a","staff-b","moderation","Review",10);
    db.prepare("INSERT INTO staff_case_evidence(id,case_id,object_path,file_name,content_type,byte_size,uploaded_by,created_at) VALUES(?,?,?,?,?,?,?,?)").run("evidence-a","case-a","case-a/evidence-a.pdf","evidence.pdf","application/pdf",100,"staff-b",11);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM staff_case_evidence").get().count,1);
    db.prepare("DELETE FROM staff_personnel_cases WHERE id='case-a'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM staff_case_evidence").get().count,0);
  } finally { db.close(); }
});


test("staff investigation migration restricts leave durations and preserves report records", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES ('staff-a'),('executive-a');");
    db.exec(personnelCasesMigration);
    db.exec(staffEvidenceMigration);
    db.exec(staffInvestigationMigration);
    db.exec(staffInvestigationMigration);
    db.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,created_at) VALUES(?,?,?,?,?,?)").run("case-a","staff-a","executive-a","moderation","Investigation",1);
    db.prepare("INSERT INTO staff_case_evidence(id,case_id,object_path,file_name,content_type,byte_size,uploaded_by,created_at) VALUES(?,?,?,?,?,?,?,?)").run("evidence-a","case-a","case-a/evidence-a.pdf","evidence.pdf","application/pdf",100,"executive-a",2);
    db.prepare("INSERT INTO staff_member_leaves(id,target_user_id,evidence_id,report_summary,duration_days,starts_at,ends_at,imposed_by,created_at) VALUES(?,?,?,?,?,?,?,?,?)").run("leave-a","staff-a","evidence-a","Verified report summary for investigation and leave.",7,10,10+7*86400000,"executive-a",10);
    assert.equal(db.prepare("SELECT duration_days FROM staff_member_leaves WHERE id='leave-a'").get().duration_days,7);
    assert.throws(() => db.prepare("INSERT INTO staff_member_leaves(id,target_user_id,evidence_id,report_summary,duration_days,starts_at,ends_at,imposed_by,created_at) VALUES(?,?,?,?,?,?,?,?,?)").run("leave-b","staff-a","evidence-a","Invalid duration",14,10,20,"executive-a",10));
  } finally { db.close(); }
});


test("recurring operations migration is idempotent, account-owned and prevents duplicate period rewards",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('player-a');");
    db.exec(recurringOperationsMigration);db.exec(recurringOperationsMigration);
    db.exec("CREATE TABLE v2_world_resources(user_id TEXT PRIMARY KEY,wood INTEGER NOT NULL,stone INTEGER NOT NULL,essence INTEGER NOT NULL,updated_at INTEGER NOT NULL); CREATE TABLE v2_world_progress(user_id TEXT PRIMARY KEY,xp INTEGER NOT NULL,completed_count INTEGER NOT NULL,updated_at INTEGER NOT NULL);");
    db.prepare("INSERT INTO v2_world_resources VALUES(?,?,?,?,?)").run("player-a",10,10,10,1);
    const claim=db.prepare("INSERT OR IGNORE INTO v2_operation_claims(user_id,operation_key,operation_type,reward_json,claimed_at) VALUES(?,?,?,?,?)");
    const resources=db.prepare("UPDATE v2_world_resources SET wood=MIN(1000,wood+1),stone=MIN(1000,stone+1),essence=MIN(1000,essence+1),updated_at=? WHERE user_id=? AND changes()=1");
    const xp=db.prepare("INSERT INTO v2_world_progress(user_id,xp,completed_count,updated_at) SELECT ?,30,0,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET xp=xp+excluded.xp,updated_at=excluded.updated_at");
    db.exec("BEGIN");
    claim.run("player-a","daily:2026-12-11","daily",'{"xp":30}',100);resources.run(100,"player-a");xp.run("player-a",100);
    db.exec("COMMIT");
    assert.deepEqual({...db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get()},{wood:11,stone:11,essence:11});
    assert.equal(db.prepare("SELECT xp FROM v2_world_progress WHERE user_id='player-a'").get().xp,30);
    db.exec("BEGIN");
    claim.run("player-a","daily:2026-12-11","daily",'{"xp":30}',101);resources.run(101,"player-a");xp.run("player-a",101);
    db.exec("COMMIT");
    assert.deepEqual({...db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get()},{wood:11,stone:11,essence:11});
    assert.equal(db.prepare("SELECT xp FROM v2_world_progress WHERE user_id='player-a'").get().xp,30);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_operation_claims WHERE user_id='player-a'").get().count,1);
    assert.equal(claim.run("player-a","daily:2026-12-12","monthly",'{}',102).changes,0);
    db.prepare("DELETE FROM users WHERE id='player-a'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_operation_claims").get().count,0);
  }finally{db.close();}
});


test("monthly, festival and annual holiday keepsakes grant resources and XP exactly once per account",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('player-a'),('player-b');");
    db.exec("CREATE TABLE v2_mission_claims(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,mission_id TEXT NOT NULL,claimed_at INTEGER NOT NULL,PRIMARY KEY(user_id,mission_id));");
    db.exec("CREATE TABLE v2_world_resources(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,wood INTEGER NOT NULL,stone INTEGER NOT NULL,essence INTEGER NOT NULL,updated_at INTEGER NOT NULL);");
    db.exec("CREATE TABLE v2_world_progress(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,xp INTEGER NOT NULL,completed_count INTEGER NOT NULL,updated_at INTEGER NOT NULL);");
    for(const id of ["player-a","player-b"]){
      db.prepare("INSERT INTO v2_world_resources VALUES(?,?,?,?,?)").run(id,0,0,0,1);
      db.prepare("INSERT INTO v2_world_progress VALUES(?,?,?,?)").run(id,0,0,1);
    }
    const claim=db.prepare("INSERT OR IGNORE INTO v2_mission_claims(user_id,mission_id,claimed_at) VALUES(?,?,?)");
    const resources=db.prepare("UPDATE v2_world_resources SET wood=wood+?,stone=stone+?,essence=essence+?,updated_at=? WHERE user_id=? AND changes()=1");
    const xp=db.prepare("UPDATE v2_world_progress SET xp=xp+?,updated_at=? WHERE user_id=? AND changes()=1");
    const grant=(userId,key,reward,now)=>{
      db.exec("BEGIN");
      claim.run(userId,key,now);
      resources.run(reward.wood,reward.stone,reward.essence,now,userId);
      xp.run(reward.xp,now,userId);
      db.exec("COMMIT");
    };
    const rewards=[
      ["monthly-event:2026-12:starlit-concordance",{xp:60,wood:2,stone:1,essence:2}],
      ["festival:2026-winter:long-night-lanterns",{xp:160,wood:3,stone:4,essence:5}],
      ["holiday:2026-first-watch-remembrance:first-watch-remembrance",{xp:180,wood:4,stone:4,essence:4}]
    ];
    for(const [key,reward] of rewards){grant("player-a",key,reward,10);grant("player-a",key,reward,11);}
    const expected=rewards.reduce((sum,[,reward])=>({xp:sum.xp+reward.xp,wood:sum.wood+reward.wood,stone:sum.stone+reward.stone,essence:sum.essence+reward.essence}),{xp:0,wood:0,stone:0,essence:0});
    assert.deepEqual({...db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id='player-a'").get()},{wood:expected.wood,stone:expected.stone,essence:expected.essence});
    assert.equal(db.prepare("SELECT xp FROM v2_world_progress WHERE user_id='player-a'").get().xp,expected.xp);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_mission_claims WHERE user_id='player-a'").get().count,3);
    grant("player-b",rewards[0][0],rewards[0][1],12);
    assert.equal(db.prepare("SELECT xp FROM v2_world_progress WHERE user_id='player-b'").get().xp,rewards[0][1].xp);
    db.prepare("DELETE FROM users WHERE id='player-a'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_mission_claims WHERE user_id='player-a'").get().count,0);
  }finally{db.close();}
});


test("rank promotion rewards are account-bound and cannot be awarded twice",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('commander-a');");
    db.exec("CREATE TABLE v2_world_resources(user_id TEXT PRIMARY KEY REFERENCES users(id),wood INTEGER NOT NULL DEFAULT 0,stone INTEGER NOT NULL DEFAULT 0,essence INTEGER NOT NULL DEFAULT 0,updated_at INTEGER NOT NULL DEFAULT 0);");
    db.exec(rankRewardsMigration);
    const award=()=>{
      db.prepare("INSERT OR IGNORE INTO v2_rank_rewards(user_id,rank,reward_id,reward_json,awarded_at) VALUES(?,?,?,?,?)").run("commander-a",5,"promotion-r05",'{"wood":8,"stone":5,"essence":2}',100);
      db.prepare("UPDATE v2_world_resources SET wood=wood+8,stone=stone+5,essence=essence+2 WHERE user_id=? AND changes()=1").run("commander-a");
    };
    db.prepare("INSERT INTO v2_world_resources(user_id,updated_at) VALUES(?,?)").run("commander-a",1);
    award();
    award();
    const balance=db.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").get("commander-a");
    assert.equal(balance.wood,8);
    assert.equal(balance.stone,5);
    assert.equal(balance.essence,2);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_rank_rewards WHERE user_id=?").get("commander-a").count,1);
  }finally{db.close();}
});

test("the complete numbered migration stack bootstraps a blank database", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON;");
    const migrationDirectory = new URL("../worker/migrations/", import.meta.url);
    const files = readdirSync(migrationDirectory).filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
    assert.deepEqual(files, [
      "0001_initial_schema.sql",
      "0002_expand_base_levels.sql",
      "0003_staff_command_room.sql",
      "0004_seasonal_shop.sql",
      "0005_staff_personnel_cases.sql",
      "0006_base_decorations.sql",
      "0007_staff_case_evidence.sql",
      "0008_staff_evidence_investigations.sql",
      "0009_recurring_operations.sql",
      "0010_expand_base_levels_twelve.sql",
      "0011_v2_rank_rewards.sql",
      "0012_character_roster.sql",
      "0013_realm_exploration.sql",
      "0014_v3_gathering.sql",
      "0015_v3_identity.sql",
      "0016_v3_username_uniqueness.sql",
      "0017_v3_email_verification.sql",
      "0018_v3_email_verification_ticket.sql",
      "0019_email_bans.sql",
      "0020_remove_email_verification.sql",
      "0021_ip_bans.sql",
      "0022_v3_parallel_systems.sql",
      "0023_v3_skills_and_battle_reports.sql",
      "0024_v3_character_equipment.sql",
      "0025_v3_character_evolution.sql",
      "0026_v3_guild_membership_unique.sql",
      "0027_v3_guild_treasury.sql",
      "0028_v3_guild_progression.sql",
      "0029_v3_profession_item_inventory.sql",
      "0030_v3_gathering_tool_operations.sql",
      "0031_v3_vehicle_travel.sql",
      "0032_v3_housing_upgrades.sql",
      "0033_v3_banner_definitions.sql",
      "0034_v3_character_relationship_claims.sql",
      "0035_v3_mission_room_binding.sql",
      "0036_v3_academy_progress.sql",
      "0037_v3_rank_reward_claims.sql",
      "0038_v3_branch_exam_attempts.sql",
      "0039_v3_campaign_mission_claims.sql",
      "0040_v3_endgame_contract_claims.sql",
      "0041_v3_mission_movement.sql",
      "0042_v3_mission_combat_actions.sql",
      "0043_v3_archaeology_and_field_camps.sql",
      "0044_v3_shared_realm_simulation.sql",
      "0045_v3_gathering_ecology_and_tool_types.sql",
      "0046_v3_crafting_economy.sql",
      "0047_v3_settlements_and_command_posts.sql",
      "0048_v3_banner_exchange_and_duplicates.sql",
      "0049_v3_guild_social_systems.sql",
      "0050_v3_vehicle_operations.sql",
      "0051_v3_companion_collection.sql",
      "0052_v3_optional_pvp_and_territory_warfare.sql",
      "0053_v3_seasonal_spectacles.sql",
      "0054_v3_pvp_tournaments.sql",
      "0055_v3_mount_collection.sql",
      "0056_v3_realm_invasions.sql",
      "0057_v3_system_banner_rotations.sql",
      "0058_v3_guild_succession.sql",
      "0059_v3_guild_duty_effects.sql",
      "0060_v3_event_activity_claims.sql",
      "0061_v3_pvp_guild_league.sql",
      "0062_v3_companion_progression.sql",
      "0063_v3_guild_treasury_idempotency.sql",
      "0064_v3_market_listing_idempotency.sql",
      "0065_v3_banner_roll_context.sql",
      "0066_v3_onboarding_profiles.sql",
      "0067_v3_login_unlock_requests.sql"
    ]);
    for (const file of files) {
      db.exec(readFileSync(new URL(file, migrationDirectory), "utf8"));
    }
    const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row => row.name));
    assert.ok(!tables.has("v3_email_verifications"), "Email verification storage should be removed");
    const guildMemberColumns=new Set(db.prepare("PRAGMA table_info(v3_guild_members)").all().map(row=>row.name));
    assert.ok(guildMemberColumns.has("last_active_at"),"Guild membership must track recent activity for inactivity safeguards");
    assert.ok(tables.has("v3_guild_leadership_history"),"Guild leadership transfers must be auditable");
    assert.ok(tables.has("v3_guild_duty_effects"),"Guild duty effects must be persisted for their active duration");
    assert.ok(tables.has("v3_event_activity_claims"),"Seasonal event activities must be account-bound and replay-safe");
    assert.ok(tables.has("v3_companion_training_claims"),"Companion training must be tied to verified missions and replay-safe");
    const bannerRollColumns=new Set(db.prepare("PRAGMA table_info(v3_banner_rolls)").all().map(row=>row.name));
    assert.ok(bannerRollColumns.has("banner_id"),"Banner roll request records must retain their banner context for safe idempotent replay");
    const territoryColumns = db.prepare("PRAGMA table_info(v3_pvp_territory_contributions)").all().map(row=>row.name);
    assert.ok(territoryColumns.includes("guild_id"),"Territory league points must retain guild membership at the time of the victory");
    const gatheringToolType = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='v3_gathering_tools'").get().sql;
    assert.match(gatheringToolType, /skinning-knife/, "Gathering tools must permit the Skinning Knife");
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_gathering_node_ecology").get().count >= 40, true, "All authored resource nodes must have shared ecology stock");

    for (const table of [
      "users", "sessions", "player_saves", "v2_world_progress", "v2_rank_rewards", "v2_world_resources",
      "v3_character_progression", "v3_character_materials", "v3_character_stories", "v3_character_relationships", "v3_character_relationship_claims",
      "v3_skill_wallets", "v3_skill_point_claims", "v3_character_skill_unlocks", "v3_world_skill_unlocks", "v3_battle_reports",
      "v3_branch_progress", "v3_specialist_offers", "v3_codex_discoveries", "v3_realm_state", "v3_realm_action_claims",
      "v3_world_simulation_log", "v3_realm_influence", "v3_realm_operation_claims", "v3_settlement_state", "v3_profession_progress", "v3_crafting_requests", "v3_player_crafted_inventory", "v3_housing_plots", "v3_farm_state",
      "v3_gathering_tool_operations", "v3_gathering_node_ecology", "v3_vehicle_travel_requests", "v3_housing_project_requests", "v3_character_equipment_inventory", "v3_character_equipment_loadouts", "v3_character_material_claims", "v3_character_evolution_claims", "v3_character_awakening_claims",
      "v3_vehicle_ownership", "v3_banner_wallet", "v3_banner_pity", "v3_banner_rolls", "v3_collection_items", "v3_banner_definitions",
      "v3_guilds", "v3_guild_members", "v3_guild_duties", "v3_guild_treasury_log", "v3_player_wallets", "v3_guild_treasury_requests", "v3_guild_treasury_approvals", "v3_pvp_matches", "v3_pvp_participants", "v3_named_events", "v3_event_claims",
      "v3_crafting_station_visits", "v3_refining_requests", "v3_crafting_market_listings", "v3_market_purchase_requests",
      "v3_housing_modules", "v3_housing_decorations", "v3_command_posts", "v3_settlement_services", "v3_settlement_service_claims",
      "v3_banner_exchange_requests", "v3_banner_duplicate_compensation",
      "v3_guild_invitations", "v3_guild_alliances", "v3_guild_workshops", "v3_guild_workshop_contributions", "v3_guild_messages",
      "v3_vehicle_operation_requests", "v3_vehicle_crew_assignments", "v3_companion_collection", "v3_companion_training_claims", "v3_mount_collection",
      "v2_mission_attempts", "v2_mission_claims", "v2_base_outposts",
      "v2_season_shop_purchases", "v2_base_decorations", "v2_operation_claims", "v3_archaeology_records", "v3_field_camps",
      "staff_positions", "staff_personnel_cases", "staff_case_evidence",
      "staff_member_leaves", "v2_character_roster", "v2_character_accounts", "v2_realm_exploration", "email_bans", "account_ip_addresses", "ip_bans"
    ]) {
      assert.ok(tables.has(table), `Fresh database is missing ${table}`);
    }
    db.prepare("INSERT INTO users(id,username,email,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)")
      .run("fresh-player","FreshPlayer","fresh@example.test","hash","salt",1);
    db.prepare("INSERT INTO v2_base_outposts(user_id,tier,realm_id,level,created_at,updated_at) VALUES(?,?,?,?,?,?)")
      .run("fresh-player","Easy","verdant",12,1,1);
    assert.equal(db.prepare("SELECT level FROM v2_base_outposts WHERE user_id=?").get("fresh-player").level, 12);
    db.prepare("INSERT INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) VALUES(?,?,?,?,?,?)")
      .run("fresh-player","aether",1,1,1,1);
    assert.throws(()=>db.prepare("INSERT INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) VALUES(?,?,?,?,?,?)")
      .run("fresh-player","verdant",2,2,1,1));
    db.prepare("UPDATE v2_realm_exploration SET is_current=0 WHERE user_id=?").run("fresh-player");
    db.prepare("INSERT INTO v2_realm_exploration(user_id,realm_id,first_discovered_at,last_visited_at,visit_count,is_current) VALUES(?,?,?,?,?,?)")
      .run("fresh-player","verdant",2,2,1,1);
    assert.equal(db.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").get("fresh-player").realm_id,"verdant");

  } finally {
    db.close();
  }
});


test("character roster migration is idempotent, account-bound and cascades with player deletion",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('player-a'),('player-b');");
    db.exec(characterRosterMigration);
    db.exec(characterRosterMigration);
    db.prepare("INSERT INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,?,?,?,?,?)")
      .run("player-a",1,'{"name":"Aster","job":"commander"}','{"selected":{"Weapon":"blade"}}','[{"name":"Field"}]',100);
    db.prepare("INSERT INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,?,?,?,?,?)")
      .run("player-a",2,'{"name":"Briar","job":"pathfinder"}','{}','[]',101);
    db.prepare("INSERT INTO v2_character_accounts(user_id,active_slot,updated_at) VALUES(?,?,?)").run("player-a",2,101);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_character_roster WHERE user_id='player-a'").get().count,2);
    assert.equal(db.prepare("SELECT active_slot FROM v2_character_accounts WHERE user_id='player-a'").get().active_slot,2);
    assert.throws(()=>db.prepare("INSERT INTO v2_character_roster(user_id,slot,character_json,updated_at) VALUES(?,?,?,?)").run("player-a",4,"{}",102));
    db.prepare("DELETE FROM users WHERE id='player-a'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_character_roster WHERE user_id='player-a'").get().count,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v2_character_accounts WHERE user_id='player-a'").get().count,0);
  }finally{db.close();}
});


test("parallel Version 3 migration persists character progression and initializes the Seven Realms",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON;");
    const directory=new URL("../worker/migrations/",import.meta.url);
    for(const file of readdirSync(directory).filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort())db.exec(readFileSync(new URL(file,directory),"utf8"));
    db.prepare("INSERT INTO users(id,username,email,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)")
      .run("phase-player","PhasePlayer","phase@example.test","hash","salt",1);
    db.prepare("INSERT INTO v2_character_roster(user_id,slot,character_json,equipment_json,loadouts_json,updated_at) VALUES(?,?,?,?,?,?)")
      .run("phase-player",1,'{"name":"Aster"}',"{}","[]",1);
    db.prepare("INSERT INTO v3_character_progression(user_id,slot,character_role,rarity,evolution_stage,awakened,updated_at) VALUES(?,?,?,?,?,?,?)")
      .run("phase-player",1,"main",7,0,0,1);
    db.prepare("INSERT INTO v3_character_materials(user_id,slot,material_id,quantity,updated_at) VALUES(?,?,?,?,?)")
      .run("phase-player",1,"awakening:dragon",1,1);
    assert.equal(db.prepare("SELECT character_role FROM v3_character_progression WHERE user_id=? AND slot=1").get("phase-player").character_role,"main");
    assert.throws(()=>db.prepare("UPDATE v3_character_progression SET evolution_stage=4 WHERE user_id=? AND slot=1").run("phase-player"));
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_realm_state").get().count,7);
    db.prepare("INSERT INTO v3_codex_discoveries(user_id,discovery_id,realm_id,discovered_at,evidence_hash) VALUES(?,?,?,?,?)")
      .run("phase-player","aether-silent-observatory","aether",2,"server-evidence-hash");
    db.prepare("DELETE FROM users WHERE id=?").run("phase-player");
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_progression WHERE user_id=?").get("phase-player").count,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_materials WHERE user_id=?").get("phase-player").count,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_codex_discoveries WHERE user_id=?").get("phase-player").count,0);
  }finally{db.close();}
});

const v3EquipmentMigration = readFileSync(new URL("../worker/migrations/0024_v3_character_equipment.sql", import.meta.url), "utf8");

test("V3 character equipment migration persists per-character inventory and loadouts with cascade safety",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v2_character_roster(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,slot INTEGER NOT NULL,PRIMARY KEY(user_id,slot));");
    db.exec("INSERT INTO users(id) VALUES('player-a'); INSERT INTO v2_character_roster(user_id,slot) VALUES('player-a',1);");
    db.exec(v3EquipmentMigration);
    db.exec(v3EquipmentMigration);
    db.prepare("INSERT INTO v3_character_equipment_inventory(user_id,slot,equipment_id,acquired_at) VALUES(?,?,?,?)").run("player-a",1,"human-hybrid-signature-weapon",100);
    db.prepare("INSERT INTO v3_character_equipment_loadouts(user_id,slot,loadout_key,selected_json,updated_at) VALUES(?,?,?,?,?)").run("player-a",1,"field",'{"weapon":"human-hybrid-signature-weapon","armor":null,"tool":null}',101);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_equipment_inventory WHERE user_id=? AND slot=?").get("player-a",1).count,1);
    assert.equal(db.prepare("SELECT loadout_key FROM v3_character_equipment_loadouts WHERE user_id=? AND slot=?").get("player-a",1).loadout_key,"field");
    assert.throws(()=>db.prepare("INSERT INTO v3_character_equipment_inventory(user_id,slot,equipment_id,acquired_at) VALUES(?,?,?,?)").run("player-a",1,"human-hybrid-signature-weapon",102));
    db.prepare("DELETE FROM v2_character_roster WHERE user_id=? AND slot=?").run("player-a",1);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_equipment_inventory").get().count,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_equipment_loadouts").get().count,0);
  }finally{db.close();}
});

const v3CharacterEvolutionMigration = readFileSync(new URL("../worker/migrations/0025_v3_character_evolution.sql", import.meta.url), "utf8");

test("V3 evolution and awakening claims are unique per character and cascade on deletion",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v2_character_roster(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,slot INTEGER NOT NULL,PRIMARY KEY(user_id,slot)); CREATE TABLE v3_character_progression(user_id TEXT NOT NULL,slot INTEGER NOT NULL,PRIMARY KEY(user_id,slot),FOREIGN KEY(user_id,slot) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE);");
    db.exec("INSERT INTO users(id) VALUES('player-a'); INSERT INTO v2_character_roster(user_id,slot) VALUES('player-a',1); INSERT INTO v3_character_progression(user_id,slot) VALUES('player-a',1);");
    db.exec(v3CharacterEvolutionMigration);
    db.exec(v3CharacterEvolutionMigration);
    db.prepare("INSERT INTO v3_character_material_claims(user_id,slot,mission_id,claimed_at) VALUES(?,?,?,?)").run("player-a",1,"aether-01",100);
    db.prepare("INSERT INTO v3_character_evolution_claims(user_id,slot,stage,mission_id,created_at) VALUES(?,?,?,?,?)").run("player-a",1,1,"aether-01",101);
    db.prepare("INSERT INTO v3_character_awakening_claims(user_id,slot,mission_id,awakened_at) VALUES(?,?,?,?)").run("player-a",1,"frost-03",102);
    assert.throws(()=>db.prepare("INSERT INTO v3_character_evolution_claims(user_id,slot,stage,mission_id,created_at) VALUES(?,?,?,?,?)").run("player-a",1,1,"aether-02",103));
    db.prepare("DELETE FROM users WHERE id=?").run("player-a");
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_material_claims").get().count,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_evolution_claims").get().count,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_character_awakening_claims").get().count,0);
  }finally{db.close();}
});

const v3GuildMembershipMigration = readFileSync(new URL("../worker/migrations/0026_v3_guild_membership_unique.sql", import.meta.url), "utf8");
test("a player can belong to only one guild at a time",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("CREATE TABLE v3_guild_members(guild_id TEXT NOT NULL,user_id TEXT NOT NULL,PRIMARY KEY(guild_id,user_id));");
  db.exec("INSERT INTO v3_guild_members VALUES('guild-one','player-one');");
  db.exec(v3GuildMembershipMigration);
  assert.throws(()=>db.exec("INSERT INTO v3_guild_members VALUES('guild-two','player-one');"));
 }finally{db.close();}
});

test("guild treasury migration enforces nonnegative wallets and unique approvals",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v3_guilds(id TEXT PRIMARY KEY); CREATE TABLE v3_guild_treasury_log(id TEXT PRIMARY KEY,guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,actor_user_id TEXT NOT NULL REFERENCES users(id),action TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0),approvals_json TEXT NOT NULL DEFAULT '[]',created_at INTEGER NOT NULL);");
  db.exec("INSERT INTO users(id) VALUES('founder'),('officer'); INSERT INTO v3_guilds(id) VALUES('guild-a');");
  const sql=readFileSync(new URL("../worker/migrations/0027_v3_guild_treasury.sql",import.meta.url),"utf8");
  db.exec(sql);db.exec(sql);
  db.prepare("INSERT INTO v3_player_wallets(user_id,gold,updated_at) VALUES(?,?,?)").run("founder",500,1);
  db.prepare("INSERT INTO v3_guild_treasury_requests(id,guild_id,requested_by,amount,status,approval_count,required_approvals,created_at) VALUES(?,?,?,?,'pending',0,2,?)").run("request-a","guild-a","founder",1000,2);
  db.prepare("INSERT INTO v3_guild_treasury_approvals(request_id,user_id,approved_at) VALUES(?,?,?)").run("request-a","officer",3);
  assert.throws(()=>db.prepare("INSERT INTO v3_guild_treasury_approvals(request_id,user_id,approved_at) VALUES(?,?,?)").run("request-a","officer",4));
  assert.throws(()=>db.prepare("UPDATE v3_player_wallets SET gold=-1 WHERE user_id='founder'").run());
  db.prepare("INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at) VALUES(?,?,?,?,?,?,?)").run("log-a","guild-a","founder","deposit",50,"[]",5);
  db.prepare("DELETE FROM users WHERE id='founder'").run();
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_player_wallets").get().count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_guild_treasury_requests").get().count,0);
  assert.equal(db.prepare("SELECT actor_user_id FROM v3_guild_treasury_log WHERE id='log-a'").get().actor_user_id,null);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_guild_treasury_requests").get().count,0);
 }finally{db.close();}
});

test("guild progression migration adds persistent XP and duty completion state",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("CREATE TABLE v3_guilds(id TEXT PRIMARY KEY,level INTEGER NOT NULL DEFAULT 1); CREATE TABLE v3_guild_duties(id TEXT PRIMARY KEY,guild_id TEXT NOT NULL,assigned_to TEXT NOT NULL,created_at INTEGER NOT NULL,status TEXT NOT NULL);");
  db.exec(readFileSync(new URL("../worker/migrations/0028_v3_guild_progression.sql",import.meta.url),"utf8"));
  const guildColumns=db.prepare("PRAGMA table_info(v3_guilds)").all().map(row=>row.name);
  const dutyColumns=db.prepare("PRAGMA table_info(v3_guild_duties)").all().map(row=>row.name);
  assert.ok(guildColumns.includes("experience"));
  assert.ok(dutyColumns.includes("completed_at"));
  db.prepare("INSERT INTO v3_guilds(id,level,experience) VALUES('guild-a',1,0)").run();
  db.prepare("UPDATE v3_guilds SET experience=experience+500,level=MIN(20,1+CAST((experience+500)/500 AS INTEGER)) WHERE id='guild-a'").run();
  const progressed=db.prepare("SELECT level,experience FROM v3_guilds WHERE id='guild-a'").get();
  assert.equal(progressed.level,2);
  assert.equal(progressed.experience,500);
 }finally{db.close();}
});


const v3CraftedInventoryMigration=readFileSync(new URL("../worker/migrations/0029_v3_profession_item_inventory.sql",import.meta.url),"utf8");
test("V3 crafted goods inventory stacks by item, rejects negative quantities and cascades on account deletion",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('crafter-a'),('crafter-b');");
  db.exec(v3CraftedInventoryMigration);db.exec(v3CraftedInventoryMigration);
  db.prepare("INSERT INTO v3_player_crafted_inventory(user_id,item_id,quantity,updated_at) VALUES(?,?,?,?)").run("crafter-a","healing-draught",2,100);
  db.prepare("INSERT INTO v3_player_crafted_inventory(user_id,item_id,quantity,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id,item_id) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").run("crafter-a","healing-draught",3,200);
  assert.equal(db.prepare("SELECT quantity FROM v3_player_crafted_inventory WHERE user_id=? AND item_id=?").get("crafter-a","healing-draught").quantity,5);
  assert.throws(()=>db.prepare("UPDATE v3_player_crafted_inventory SET quantity=-1 WHERE user_id=?").run("crafter-a"));
  db.prepare("DELETE FROM users WHERE id=?").run("crafter-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_player_crafted_inventory WHERE user_id=?").get("crafter-a").count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_player_crafted_inventory WHERE user_id=?").get("crafter-b").count,0);
 }finally{db.close();}
});


const v3GatheringToolOperationsMigration=readFileSync(new URL("../worker/migrations/0030_v3_gathering_tool_operations.sql",import.meta.url),"utf8");
test("gathering tool operation ledger is idempotent and cascades on account deletion",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('gatherer-a');");
  db.exec(v3GatheringToolOperationsMigration);db.exec(v3GatheringToolOperationsMigration);
  db.prepare("INSERT INTO v3_gathering_tool_operations(user_id,request_id,tool_id,operation,result_json,created_at) VALUES(?,?,?,?,?,?)").run("gatherer-a","upgrade_request_001","starter-pickaxe","upgrade",'{"rarity":2}',100);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_gathering_tool_operations WHERE user_id=?").get("gatherer-a").count,1);
  assert.throws(()=>db.prepare("INSERT INTO v3_gathering_tool_operations(user_id,request_id,tool_id,operation,result_json,created_at) VALUES(?,?,?,?,?,?)").run("gatherer-a","upgrade_request_001","starter-pickaxe","upgrade",'{"rarity":3}',101));
  db.prepare("DELETE FROM users WHERE id=?").run("gatherer-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_gathering_tool_operations").get().count,0);
 }finally{db.close();}
});


const v3VehicleTravelMigration=readFileSync(new URL("../worker/migrations/0031_v3_vehicle_travel.sql",import.meta.url),"utf8");
test("vehicle travel ledger enforces one active journey and cascades on account deletion",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('traveler-a'),('traveler-b');");
  db.exec(v3VehicleTravelMigration);db.exec(v3VehicleTravelMigration);
  const insert=db.prepare("INSERT INTO v3_vehicle_travel_requests(user_id,request_id,vehicle_id,from_realm,to_realm,departed_at,arrives_at,status,result_json) VALUES(?,?,?,?,?,?,?,?,?)");
  insert.run("traveler-a","journey-001","vehicle-a","aether","verdant",100,200,"traveling",'{"status":"traveling"}');
  assert.throws(()=>insert.run("traveler-a","journey-002","vehicle-a","verdant","aether",201,300,"traveling",'{"status":"traveling"}'));
  insert.run("traveler-b","journey-003","vehicle-b","aether","tide",100,300,"traveling",'{"status":"traveling"}');
  db.prepare("UPDATE v3_vehicle_travel_requests SET status='arrived' WHERE user_id=? AND request_id=?").run("traveler-a","journey-001");
  insert.run("traveler-a","journey-002","vehicle-a","verdant","aether",201,300,"traveling",'{"status":"traveling"}');
  db.prepare("DELETE FROM users WHERE id=?").run("traveler-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_vehicle_travel_requests WHERE user_id=?").get("traveler-a").count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_vehicle_travel_requests WHERE user_id=?").get("traveler-b").count,1);
 }finally{db.close();}
});


const v3HousingUpgradesMigration=readFileSync(new URL("../worker/migrations/0032_v3_housing_upgrades.sql",import.meta.url),"utf8");
test("housing upgrades migration adds capped house levels and idempotent project records",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v3_housing_plots(plot_id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,realm_id TEXT NOT NULL,house_id TEXT NOT NULL,claimed_at INTEGER NOT NULL); INSERT INTO users(id) VALUES('homesteader'); INSERT INTO v3_housing_plots VALUES('plot-1','homesteader','aether','house-1',100);");
  db.exec(v3HousingUpgradesMigration);db.exec(v3HousingUpgradesMigration.replace("ALTER TABLE v3_housing_plots ADD COLUMN house_level INTEGER NOT NULL DEFAULT 1 CHECK(house_level BETWEEN 1 AND 10);",""));
  assert.equal(db.prepare("SELECT house_level FROM v3_housing_plots WHERE plot_id='plot-1'").get().house_level,1);
  db.prepare("INSERT INTO v3_housing_project_requests(user_id,request_id,plot_id,operation,result_json,created_at) VALUES(?,?,?,?,?,?)").run("homesteader","house_upgrade_001","plot-1","house-upgrade",'{"level":2}',100);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_housing_project_requests WHERE user_id=?").get("homesteader").count,1);
  db.prepare("DELETE FROM users WHERE id=?").run("homesteader");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_housing_project_requests").get().count,0);
 }finally{db.close();}
});


const v3MissionCombatActionsMigration=readFileSync(new URL("../worker/migrations/0042_v3_mission_combat_actions.sql",import.meta.url),"utf8");
test("solo combat action ledger is replay-safe, indexed and account-scoped",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('combat-a'),('combat-b');");
  db.exec(v3MissionCombatActionsMigration);db.exec(v3MissionCombatActionsMigration);
  const insert=db.prepare("INSERT INTO v3_mission_combat_actions(user_id,attempt_id,event_id,action,accepted_at) VALUES(?,?,?,?,?)");
  insert.run("combat-a","attempt-12345678","event-0001","attack",100);
  assert.throws(()=>insert.run("combat-a","attempt-12345678","event-0001","attack",101));
  assert.throws(()=>insert.run("combat-a","attempt-12345678","event-0002","damage",102));
  insert.run("combat-b","attempt-12345678","event-0001","guard",103);
  db.prepare("DELETE FROM users WHERE id=?").run("combat-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_mission_combat_actions WHERE user_id=?").get("combat-a").count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_mission_combat_actions WHERE user_id=?").get("combat-b").count,1);
 }finally{db.close();}
});


const v3CraftingEconomyMigration=readFileSync(new URL("../worker/migrations/0046_v3_crafting_economy.sql",import.meta.url),"utf8");
test("Phase 8 crafting station, refining and escrow market records are durable and account-scoped",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('artisan-a'),('artisan-b');");
  db.exec(v3CraftingEconomyMigration);db.exec(v3CraftingEconomyMigration);
  db.prepare("INSERT INTO v3_crafting_station_visits(user_id,station_id,realm_id,visited_at) VALUES(?,?,?,?)").run("artisan-a","forge","aether",100);
  db.prepare("INSERT INTO v3_refining_requests(user_id,request_id,recipe_id,result_json,created_at) VALUES(?,?,?,?,?)").run("artisan-a","refine_request_001","smelt-common-ore",'{"ok":true}',100);
  db.prepare("INSERT INTO v3_crafting_market_listings(id,seller_user_id,material_id,grade,quantity,price_wood,price_stone,price_essence,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").run("listing-a","artisan-a","ore","common",2,1,0,0,"open",100);
  db.prepare("INSERT INTO v3_market_purchase_requests(buyer_user_id,request_id,listing_id,result_json,created_at) VALUES(?,?,?,?,?)").run("artisan-b","purchase_request_001","listing-a",'{"ok":true}',101);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_crafting_market_listings WHERE status='open'").get().count,1);
  assert.throws(()=>db.prepare("INSERT INTO v3_market_purchase_requests(buyer_user_id,request_id,listing_id,result_json,created_at) VALUES(?,?,?,?,?)").run("artisan-b","purchase_request_002","listing-a",'{"ok":true}',102));
  db.prepare("DELETE FROM users WHERE id=?").run("artisan-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_crafting_station_visits WHERE user_id=?").get("artisan-a").count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_refining_requests WHERE user_id=?").get("artisan-a").count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_crafting_market_listings WHERE seller_user_id=?").get("artisan-a").count,0);
 }finally{db.close();}
});

const v3SettlementMigration=readFileSync(new URL("../worker/migrations/0047_v3_settlements_and_command_posts.sql",import.meta.url),"utf8");
test("Phase 9 settlement modules, decorations, command posts and daily service claims persist safely",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v3_housing_plots(plot_id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,realm_id TEXT NOT NULL,house_id TEXT NOT NULL,claimed_at INTEGER NOT NULL); INSERT INTO users(id) VALUES('settler-a'),('settler-b'); INSERT INTO v3_housing_plots VALUES('plot-a:settler-a','settler-a','aether','house-a',100);");
  db.exec(v3SettlementMigration);db.exec(v3SettlementMigration);
  db.prepare("INSERT INTO v3_housing_modules(plot_id,module_id,level,updated_at) VALUES(?,?,?,?)").run("plot-a:settler-a","barracks",1,100);
  db.prepare("INSERT INTO v3_housing_decorations(id,plot_id,decoration_id,x,y,rotation,placed_at) VALUES(?,?,?,?,?,?,?)").run("decor-a","plot-a:settler-a","branch-banner",50,40,90,100);
  db.prepare("INSERT INTO v3_command_posts(user_id,plot_id,campaign,branch,blueprint_id,level,built_at,updated_at) VALUES(?,?,?,?,?,?,?,?)").run("settler-a","plot-a:settler-a","light","Terrafort Legion","terrafort-citadel",1,100,100);
  db.prepare("INSERT INTO v3_settlement_services(user_id,service_id,unlocked_at) VALUES(?,?,?)").run("settler-a","training-hall",100);
  db.prepare("INSERT INTO v3_settlement_service_claims(user_id,service_id,claim_day,claimed_at,result_json) VALUES(?,?,?,?,?)").run("settler-a","training-hall","2026-12-20",100,'{"xpAwarded":15}');
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_housing_modules").get().count,1);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_housing_decorations WHERE x BETWEEN 0 AND 100 AND y BETWEEN 0 AND 100 AND rotation BETWEEN 0 AND 359").get().count,1);
  assert.throws(()=>db.prepare("INSERT INTO v3_housing_decorations(id,plot_id,decoration_id,x,y,rotation,placed_at) VALUES(?,?,?,?,?,?,?)").run("decor-invalid","plot-a:settler-a","branch-banner",101,40,90,101));
  assert.throws(()=>db.prepare("INSERT INTO v3_command_posts(user_id,plot_id,campaign,branch,blueprint_id,level,built_at,updated_at) VALUES(?,?,?,?,?,?,?,?)").run("settler-a","plot-b:settler-a","light","Terrafort Legion","terrafort-citadel",1,101,101));
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_settlement_service_claims WHERE user_id=? AND service_id=? AND claim_day=?").get("settler-a","training-hall","2026-12-20").count,1);
  db.prepare("DELETE FROM users WHERE id=?").run("settler-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_housing_modules").get().count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_housing_decorations").get().count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_command_posts").get().count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_settlement_service_claims").get().count,0);
 }finally{db.close();}
});

test("mount collection enforces one cosmetic mount reward per player and seasonal spectacle",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v3_named_events(event_id TEXT PRIMARY KEY);");
    db.exec(readFileSync(new URL("../worker/migrations/0055_v3_mount_collection.sql",import.meta.url),"utf8"));
    db.exec("INSERT INTO users(id) VALUES('mount-player-a'),('mount-player-b'); INSERT INTO v3_named_events(event_id) VALUES('frostbound-convergence');");
    db.prepare("INSERT INTO v3_mount_collection(user_id,mount_id,event_id,realm_id,boss_name,acquired_at) VALUES(?,?,?,?,?,?)").run("mount-player-a","frost-mount","frostbound-convergence","frost","Frostbound Titan",100);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_mount_collection WHERE user_id=?").get("mount-player-a").count,1);
    assert.throws(()=>db.prepare("INSERT INTO v3_mount_collection(user_id,mount_id,event_id,realm_id,boss_name,acquired_at) VALUES(?,?,?,?,?,?)").run("mount-player-a","duplicate-mount","frostbound-convergence","frost","Frostbound Titan",101));
    assert.throws(()=>db.prepare("INSERT INTO v3_mount_collection(user_id,mount_id,event_id,realm_id,boss_name,acquired_at) VALUES(?,?,?,?,?,?)").run("mount-player-b","bad-realm","frostbound-convergence","unknown","Frostbound Titan",102));
  }finally{db.close();}
});


test("realm invasion migration enforces three phases, valid realms and one contribution per player per phase",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v3_named_events(event_id TEXT PRIMARY KEY);");
  db.exec(readFileSync(new URL("../worker/migrations/0056_v3_realm_invasions.sql",import.meta.url),"utf8"));
  db.exec("INSERT INTO users(id) VALUES('defender-a'),('defender-b'); INSERT INTO v3_named_events(event_id) VALUES('frostbound-convergence');");
  db.prepare("INSERT INTO v3_realm_invasions(event_id,realm_id,title,phase,phase_progress,status,starts_at,ends_at,updated_at) VALUES(?,?,?,1,0,'active',?,?,?)").run("frostbound-convergence","frost","Frostbound Realm Invasion",100,200,100);
  const insert=db.prepare("INSERT INTO v3_realm_invasion_contributions(event_id,user_id,phase,request_id,contribution,created_at) VALUES(?,?,?,?,?,?)");
  insert.run("frostbound-convergence","defender-a",1,"invasion_request_0001",1000,101);
  assert.throws(()=>insert.run("frostbound-convergence","defender-a",1,"invasion_request_0002",1000,102));
  insert.run("frostbound-convergence","defender-a",2,"invasion_request_0003",1000,103);
  assert.throws(()=>insert.run("frostbound-convergence","defender-a",2,"invasion_request_0001",1000,104));
  insert.run("frostbound-convergence","defender-b",2,"invasion_request_0003",1000,105);
  assert.throws(()=>db.prepare("UPDATE v3_realm_invasions SET phase=4 WHERE event_id='frostbound-convergence'").run());
  assert.throws(()=>db.prepare("UPDATE v3_realm_invasions SET phase_progress=10000 WHERE event_id='frostbound-convergence'").run());
  db.prepare("DELETE FROM users WHERE id='defender-a'").run();
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_realm_invasion_contributions WHERE user_id='defender-a'").get().count,0);
 }finally{db.close();}
});

test("guild treasury idempotency migration uniquely records replay keys while preserving legacy rows",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); CREATE TABLE v3_guilds(id TEXT PRIMARY KEY); CREATE TABLE v3_guild_treasury_log(id TEXT PRIMARY KEY,guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,action TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0),approvals_json TEXT NOT NULL DEFAULT '[]',created_at INTEGER NOT NULL);");
  db.exec("INSERT INTO users(id) VALUES('founder'); INSERT INTO v3_guilds(id) VALUES('guild-a');");
  db.exec(readFileSync(new URL("../worker/migrations/0027_v3_guild_treasury.sql",import.meta.url),"utf8"));
  db.exec(readFileSync(new URL("../worker/migrations/0063_v3_guild_treasury_idempotency.sql",import.meta.url),"utf8"));
  db.prepare("INSERT INTO v3_guild_treasury_requests(id,guild_id,requested_by,amount,status,approval_count,required_approvals,created_at,request_key) VALUES(?,?,?,?,'pending',0,1,?,?)").run("request-a","guild-a","founder",500,1,"withdrawal_retry_001");
  assert.throws(()=>db.prepare("INSERT INTO v3_guild_treasury_requests(id,guild_id,requested_by,amount,status,approval_count,required_approvals,created_at,request_key) VALUES(?,?,?,?,'pending',0,1,?,?)").run("request-b","guild-a","founder",500,2,"withdrawal_retry_001"));
  db.prepare("INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at,request_key) VALUES(?,?,?,?,?,?,?,?)").run("deposit-a","guild-a","founder","deposit",100,"[]",3,"deposit_retry_001");
  assert.throws(()=>db.prepare("INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at,request_key) VALUES(?,?,?,?,?,?,?,?)").run("deposit-b","guild-a","founder","deposit",100,"[]",4,"deposit_retry_001"));
  db.prepare("INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at) VALUES(?,?,?,?,?,?,?)").run("legacy-log","guild-a","founder","deposit",25,"[]",5);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_guild_treasury_log").get().count,2);
 }finally{db.close();}
});

test("crafting market migration makes listing replay keys unique per seller",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("CREATE TABLE v3_crafting_market_listings(id TEXT PRIMARY KEY,seller_user_id TEXT NOT NULL);");
  db.exec(readFileSync(new URL("../worker/migrations/0064_v3_market_listing_idempotency.sql",import.meta.url),"utf8"));
  db.prepare("INSERT INTO v3_crafting_market_listings(id,seller_user_id,request_key) VALUES(?,?,?)").run("listing-a","seller-a","marketlist_retry_001");
  assert.throws(()=>db.prepare("INSERT INTO v3_crafting_market_listings(id,seller_user_id,request_key) VALUES(?,?,?)").run("listing-b","seller-a","marketlist_retry_001"));
  db.prepare("INSERT INTO v3_crafting_market_listings(id,seller_user_id) VALUES(?,?)").run("legacy-a","seller-a");
  db.prepare("INSERT INTO v3_crafting_market_listings(id,seller_user_id) VALUES(?,?)").run("legacy-b","seller-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_crafting_market_listings").get().count,3);
 }finally{db.close();}
});


const v3MfaMigration = readFileSync(new URL("../worker/migrations/0069_v3_mfa_storage.sql", import.meta.url), "utf8");

test("V3 MFA storage is idempotent, account-scoped, constrained and one-time consumable", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON;");
    db.exec(readFileSync(new URL("../worker/migrations/0001_initial_schema.sql", import.meta.url), "utf8"));
    db.exec(v3MfaMigration);
    db.exec(v3MfaMigration);
    db.prepare("INSERT INTO users(id,username,email,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)")
      .run("mfa-a","MfaA","mfa-a@example.test","hash","salt",1);
    db.prepare("INSERT INTO users(id,username,email,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)")
      .run("mfa-b","MfaB","mfa-b@example.test","hash","salt",1);

    db.prepare("INSERT INTO v3_user_mfa(user_id,pending_secret_ciphertext,pending_secret_iv,pending_expires_at,updated_at) VALUES(?,?,?,?,?)")
      .run("mfa-a","cipher-a","iv-a",5000,100);
    assert.throws(() => db.prepare("INSERT INTO v3_user_mfa(user_id,secret_ciphertext,updated_at) VALUES(?,?,?)")
      .run("mfa-b","cipher-without-iv",100));
    assert.throws(() => db.prepare("UPDATE v3_user_mfa SET enabled_at=200 WHERE user_id='mfa-a'").run());
    db.prepare("UPDATE v3_user_mfa SET secret_ciphertext='active-cipher',secret_iv='active-iv',enabled_at=200,last_totp_step=10 WHERE user_id='mfa-a'").run();
    assert.equal(db.prepare("SELECT enabled_at,last_totp_step FROM v3_user_mfa WHERE user_id=?").get("mfa-a").last_totp_step,10);
    assert.throws(() => db.prepare("UPDATE v3_user_mfa SET last_totp_step=-2 WHERE user_id=?").run("mfa-a"));

    db.prepare("INSERT INTO v3_mfa_recovery_codes(code_id,user_id,code_hash,salt,created_at) VALUES(?,?,?,?,?)")
      .run("recovery-a1","mfa-a","hash-a1","salt-a1",300);
    assert.throws(() => db.prepare("INSERT INTO v3_mfa_recovery_codes(code_id,user_id,code_hash,salt,created_at) VALUES(?,?,?,?,?)")
      .run("recovery-a2","mfa-a","hash-a1","salt-a2",301));
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_mfa_recovery_codes WHERE user_id=? AND used_at IS NULL").get("mfa-a").count,1);

    db.prepare("INSERT INTO v3_mfa_login_challenges(challenge_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)")
      .run("challenge-hash-a","mfa-a",1000,400);
    const consume = db.prepare("UPDATE v3_mfa_login_challenges SET consumed_at=? WHERE challenge_hash=? AND consumed_at IS NULL AND expires_at>? AND attempts<5");
    assert.equal(consume.run(500,"challenge-hash-a",500).changes,1);
    assert.equal(consume.run(501,"challenge-hash-a",500).changes,0);
    assert.equal(db.prepare("SELECT consumed_at FROM v3_mfa_login_challenges WHERE challenge_hash=?").get("challenge-hash-a").consumed_at,500);

    db.prepare("DELETE FROM users WHERE id=?").run("mfa-a");
    for (const table of ["v3_user_mfa","v3_mfa_recovery_codes","v3_mfa_login_challenges"]) {
      assert.equal(db.prepare("SELECT COUNT(*) AS count FROM "+table+" WHERE user_id=?").get("mfa-a").count,0,table+" must cascade on account deletion");
    }
  } finally { db.close(); }
});
