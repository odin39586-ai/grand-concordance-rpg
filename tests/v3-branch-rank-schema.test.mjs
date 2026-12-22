import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

const migration=readFileSync(new URL("../worker/migrations/0068_v3_branch_rank_cap.sql",import.meta.url),"utf8");

test("branch rank migration preserves every player's rows, expands the cap to 100 and retains account cascades",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=ON;");
  db.exec("CREATE TABLE users(id TEXT PRIMARY KEY);");
  db.exec(`CREATE TABLE v3_branch_progress(
   user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
   branch TEXT NOT NULL,
   xp INTEGER NOT NULL DEFAULT 0 CHECK(xp>=0),
   branch_rank INTEGER NOT NULL DEFAULT 1 CHECK(branch_rank BETWEEN 1 AND 50),
   updated_at INTEGER NOT NULL,
   PRIMARY KEY(user_id,branch)
  );`);
  db.prepare("INSERT INTO users(id) VALUES(?),(?)").run("player-a","player-b");
  const insert=db.prepare("INSERT INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,?,?,?)");
  insert.run("player-a","Terrafort Legion",12500,50,1234);
  insert.run("player-a","Naval Defence",2400,12,2345);
  insert.run("player-b","Aerial Defence",8400,34,3456);

  db.exec(migration);

  const rows=db.prepare("SELECT user_id,branch,xp,branch_rank,updated_at FROM v3_branch_progress ORDER BY user_id,branch").all();
  assert.deepEqual(rows.map(row=>({...row})),[
   {user_id:"player-a",branch:"Naval Defence",xp:2400,branch_rank:12,updated_at:2345},
   {user_id:"player-a",branch:"Terrafort Legion",xp:12500,branch_rank:50,updated_at:1234},
   {user_id:"player-b",branch:"Aerial Defence",xp:8400,branch_rank:34,updated_at:3456}
  ]);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);

  db.prepare("UPDATE v3_branch_progress SET branch_rank=100 WHERE user_id=? AND branch=?")
   .run("player-a","Terrafort Legion");
  assert.equal(db.prepare("SELECT branch_rank FROM v3_branch_progress WHERE user_id=? AND branch=?")
   .get("player-a","Terrafort Legion").branch_rank,100);
  assert.throws(()=>db.prepare("UPDATE v3_branch_progress SET branch_rank=101 WHERE user_id=? AND branch=?")
   .run("player-a","Terrafort Legion"));

  db.prepare("DELETE FROM users WHERE id=?").run("player-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_branch_progress WHERE user_id=?").get("player-a").count,0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_branch_progress WHERE user_id=?").get("player-b").count,1);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
 }finally{db.close();}
});
