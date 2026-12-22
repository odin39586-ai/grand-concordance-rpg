import test from "node:test";
import assert from "node:assert/strict";
import {
  createV3MfaLoginChallenge, getV3MfaLoginChallenge, advanceV3MfaTotpStep,
  recordV3MfaLoginFailure, consumeV3MfaLoginChallenge
} from "../worker/src/v3-mfa-challenges.js";

function fakeDb() {
  const rows = new Map();
  const DB = {
    prepare(sql) {
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async run() {
          if (sql.startsWith("INSERT INTO v3_mfa_login_challenges")) {
            const [hash,userId,expiresAt,ipHash,createdAt] = args;
            if (rows.has(hash)) throw new Error("duplicate challenge");
            rows.set(hash,{user_id:userId,expires_at:expiresAt,attempts:0,last_ip_hash:ipHash,created_at:createdAt,consumed_at:null});
            return {meta:{changes:1}};
          }
          if (sql.startsWith("UPDATE v3_mfa_login_challenges SET attempts=")) {
            const [max,now,hash,expiry,maxAttempts] = args;
            const row=rows.get(hash);
            if(!row||row.consumed_at!==null||row.expires_at<=expiry||row.attempts>=maxAttempts)return {meta:{changes:0}};
            row.attempts++;
            if(row.attempts>=max)row.consumed_at=now;
            return {meta:{changes:1}};
          }
          if (sql.startsWith("UPDATE v3_user_mfa SET last_totp_step=")) {
            const [step,updatedAt,userId,minimum] = args;
            const row=rows.get("mfa:"+userId);
            if(!row||row.enabled_at===null||row.last_totp_step>=minimum)return {meta:{changes:0}};
            row.last_totp_step=step;row.updated_at=updatedAt;return {meta:{changes:1}};
          }
          if (sql.startsWith("UPDATE v3_mfa_login_challenges SET consumed_at=")) {
            const [now,hash,expiry,maxAttempts] = args;
            const row=rows.get(hash);
            if(!row||row.consumed_at!==null||row.expires_at<=expiry||row.attempts>=maxAttempts)return {meta:{changes:0}};
            row.consumed_at=now;
            return {meta:{changes:1}};
          }
          return {meta:{changes:0}};
        },
        async first() {
          const row=rows.get(args[0]);
          return row?{...row}:null;
        }
      };
    }
  };
  return {DB,rows};
}

test("MFA login challenge returns a one-time opaque token and stores only its hash",async()=>{
  const {DB,rows}=fakeDb();
  const issued=await createV3MfaLoginChallenge(DB,{userId:"player-a",ipHash:"A".repeat(43),now:1000,random:size=>new Uint8Array(size).fill(7)});
  assert.equal(issued.expiresAt,301000);
  assert.match(issued.token,/^[A-Za-z0-9_-]{43}$/);
  const [storedHash,row]=[...rows.entries()][0];
  assert.notEqual(storedHash,issued.token);
  assert.equal(row.user_id,"player-a");
  assert.equal(row.last_ip_hash,"A".repeat(43));
  assert.equal((await getV3MfaLoginChallenge(DB,issued.token,1001)).userId,"player-a");
});

test("MFA challenge rejects malformed, expired and consumed tokens",async()=>{
  const {DB}=fakeDb();
  const issued=await createV3MfaLoginChallenge(DB,{userId:"player-a",now:1000,random:size=>new Uint8Array(size).fill(8)});
  assert.equal(await getV3MfaLoginChallenge(DB,"not-a-token",1001),null);
  assert.equal(await getV3MfaLoginChallenge(DB,issued.token,issued.expiresAt),null);
  assert.equal(await consumeV3MfaLoginChallenge(DB,issued.token,1001),true);
  assert.equal(await getV3MfaLoginChallenge(DB,issued.token,1002),null);
  assert.equal(await consumeV3MfaLoginChallenge(DB,issued.token,1002),false);
});

test("MFA challenge failures are bounded and the fifth failure permanently consumes the challenge",async()=>{
  const {DB}=fakeDb();
  const issued=await createV3MfaLoginChallenge(DB,{userId:"player-a",now:1000,random:size=>new Uint8Array(size).fill(9)});
  for(let attempt=1;attempt<=5;attempt++){
    assert.equal(await recordV3MfaLoginFailure(DB,issued.token,1000+attempt),true);
    if(attempt<5)assert.equal((await getV3MfaLoginChallenge(DB,issued.token,1000+attempt)).attempts,attempt);
  }
  assert.equal(await getV3MfaLoginChallenge(DB,issued.token,1010),null);
  assert.equal(await recordV3MfaLoginFailure(DB,issued.token,1010),false);
  assert.equal(await consumeV3MfaLoginChallenge(DB,issued.token,1010),false);
});

test("MFA challenge issuance enforces bounded lifetimes and valid account context",async()=>{
  const {DB}=fakeDb();
  await assert.rejects(()=>createV3MfaLoginChallenge(DB,{userId:"",now:1}));
  await assert.rejects(()=>createV3MfaLoginChallenge(DB,{userId:"player-a",now:1,ttlMs:1000}));
  await assert.rejects(()=>createV3MfaLoginChallenge(DB,{userId:"player-a",now:1,ttlMs:11*60*1000}));
  await assert.rejects(()=>createV3MfaLoginChallenge(DB,{userId:"player-a",now:1,ipHash:42}));
});

test("TOTP replay-step advancement is monotonic and requires an enabled factor",async()=>{
  const {DB,rows}=fakeDb();
  rows.set("mfa:player-a",{enabled_at:100,last_totp_step:20,updated_at:100});
  assert.equal(await advanceV3MfaTotpStep(DB,"player-a",21,200),true);
  assert.equal(await advanceV3MfaTotpStep(DB,"player-a",21,201),false);
  assert.equal(await advanceV3MfaTotpStep(DB,"player-a",20,201),false);
  assert.equal(await advanceV3MfaTotpStep(DB,"player-b",22,201),false);
  assert.equal(await advanceV3MfaTotpStep(DB,"player-a",-1,201),false);
});
