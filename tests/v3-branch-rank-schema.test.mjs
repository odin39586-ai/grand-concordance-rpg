import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

const migration=readFileSync(new URL("../worker/migrations/0068_v3_branch_rank_cap.sql",import.meta.url),"utf8");

test("branch rank migration preserves player progress and expands the supported cap to 100",()=>{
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
  db.prepare("INSERT INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,?,?,?)")
   .run("player-a","Terrafort Legion",12500,50,1234);
  db.exec(migration);
  const preserved=db.prepare("SELECT user_id,branch,xp,branch_rank,updated_at FROM v3_branch_progress WHERE user_id=? AND branch=?")
   .get("player-a","Terrafort Legion");
  assert.deepEqual({...preserved},{user_id:"player-a",branch:"Terrafort Legion",xp:12500,branch_rank:50,updated_at:1234});
  db.prepare("UPDATE v3_branch_progress SET branch_rank=100 WHERE user_id=? AND branch=?")
   .run("player-a","Terrafort Legion");
  assert.equal(db.prepare("SELECT branch_rank FROM v3_branch_progress WHERE user_id=? AND branch=?")
   .get("player-a","Terrafort Legion").branch_rank,100);
  assert.throws(()=>db.prepare("UPDATE v3_branch_progress SET branch_rank=101 WHERE user_id=? AND branch=?")
   .run("player-a","Terrafort Legion"));
  db.prepare("DELETE FROM users WHERE id=?").run("player-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_branch_progress").get().count,0);
 }finally{db.close();}
});
