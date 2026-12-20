import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  advanceV3OfflineWorldState,
  advanceV3SettlementState,
  applyV3RealmOperation,
  normalizeV3RealmState,
  resolveV3RealmControl,
  V3_REALM_OPERATION_PROFILES
} from "../worker/src/v3-world-simulation.js";
import { readFileSync } from "node:fs";

const base={realmId:"aether",control:"neutral",stability:70,militaryReadiness:70,economy:70,supplies:70,morale:70,threat:20,environment:70,updatedAt:1000,version:1};

test("realm simulation clamps metrics and bounds offline catch-up",()=>{
  const state=normalizeV3RealmState({...base,supplies:-50,threat:400});
  assert.equal(state.state.supplies,0);
  assert.equal(state.state.threat,100);
  const advanced=advanceV3OfflineWorldState(base,1000+24*60*60*1000);
  assert.equal(advanced.simulatedMs,6*60*60*1000);
  assert.equal(advanced.state.supplies,69);
  assert.equal(advanced.state.threat,21);
});

test("settlement offline simulation is bounded and gently degrades local readiness",()=>{
  const settlement={settlement_id:"concord-spire",realm_id:"aether",name:"Concord Spire",stability:70,supplies:70,defence:70,environment:70,updated_at:1000,version:1};
  const advanced=advanceV3SettlementState(settlement,1000+24*60*60*1000);
  assert.equal(advanced.simulatedMs,6*60*60*1000);
  assert.equal(advanced.stability,70);
  assert.equal(advanced.supplies,69);
  assert.equal(advanced.defence,70);
  assert.equal(advanced.environment,70);
});

test("all four realm operations apply authored bounded consequences and costs",()=>{
  const expected={
    supply:{supplies:74,economy:71,morale:71,cost:{wood:2,stone:1,essence:0}},
    defence:{militaryReadiness:74,stability:71,threat:18,cost:{wood:0,stone:2,essence:1}},
    restoration:{environment:74,stability:72,economy:71,cost:{wood:2,stone:0,essence:2}},
    reconnaissance:{threat:17,stability:71,morale:71,cost:{wood:0,stone:0,essence:1}}
  };
  for(const [type,values] of Object.entries(expected)){
    const result=applyV3RealmOperation(base,type,1000);
    assert.equal(result.ok,true);
    assert.deepEqual(result.cost,values.cost);
    for(const [metric,value] of Object.entries(values))if(metric!=="cost")assert.equal(result.state.state[metric],value, type+" "+metric);
    assert.equal(result.influence,2);
  }
  assert.deepEqual(Object.keys(V3_REALM_OPERATION_PROFILES).sort(),["defence","reconnaissance","restoration","supply"]);
});

test("realm influence requires a meaningful shared margin before control changes",()=>{
  assert.equal(resolveV3RealmControl(0,0),"neutral");
  assert.equal(resolveV3RealmControl(8,2),"contested");
  assert.equal(resolveV3RealmControl(14,10),"contested");
  assert.equal(resolveV3RealmControl(20,5),"light");
  assert.equal(resolveV3RealmControl(5,20),"dark");
});

test("Phase 6 migration seeds all Seven Realms and enforces unique operation claims",()=>{
  const db=new DatabaseSync(":memory:");
  try{
    db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('light-player'),('dark-player');");
    const migration=readFileSync(new URL("../worker/migrations/0044_v3_shared_realm_simulation.sql",import.meta.url),"utf8");
    db.exec(migration);db.exec(migration);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_realm_state").get().count,7);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_realm_influence").get().count,7);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_settlement_state").get().count,7);
    assert.equal(db.prepare("SELECT name FROM v3_settlement_state WHERE realm_id='aether'").get().name,"Concord Spire");
    db.prepare("INSERT INTO v3_realm_operation_claims(operation_id,user_id,realm_id,campaign,operation_type,mission_id,created_at) VALUES(?,?,?,?,?,?,?)")
      .run("operation-1","light-player","aether","light","supply","aether-01",100);
    assert.throws(()=>db.prepare("INSERT INTO v3_realm_operation_claims(operation_id,user_id,realm_id,campaign,operation_type,mission_id,created_at) VALUES(?,?,?,?,?,?,?)")
      .run("operation-2","light-player","aether","light","supply","aether-01",101));
    assert.throws(()=>db.prepare("INSERT INTO v3_realm_operation_claims(operation_id,user_id,realm_id,campaign,operation_type,mission_id,created_at) VALUES(?,?,?,?,?,?,?)")
      .run("operation-3","dark-player","aether","dark","invalid","aether-02",102));
    db.prepare("DELETE FROM users WHERE id='light-player'").run();
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM v3_realm_operation_claims WHERE user_id='light-player'").get().count,0);
  }finally{db.close();}
});
