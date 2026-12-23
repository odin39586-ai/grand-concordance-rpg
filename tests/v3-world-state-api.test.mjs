import test from "node:test";
import assert from "node:assert/strict";
import { handleV3WorldState } from "../worker/src/v3-world-state-api.js";

const REALMS=["aether","verdant","pyra","tide","sky","umbra","frost"];
function fakeDb({realm="aether",claims=[],ageMs=0}={}){
  const oldTime=Date.now()-ageMs;
  const state={realm,claims:new Set(claims),actions:new Set(),logs:[],influence:new Map(REALMS.map(id=>[id,{realm_id:id,light_influence:3,dark_influence:1,updated_at:oldTime}])),settlements:new Map(REALMS.map(id=>[id,{settlement_id:id+"-capital",realm_id:id,name:id+" settlement",stability:70,supplies:70,defence:70,environment:70,updated_at:oldTime,version:1}])),realms:new Map(REALMS.map(id=>[id,{realm_id:id,control:"neutral",metrics_json:JSON.stringify({stability:70,militaryReadiness:70,economy:70,supplies:70,morale:70,threat:20,environment:70}),updated_at:oldTime,version:1}]))};
  const DB={
    prepare(sql){
      let args=[];
      const statement={sql,bind(...values){args=values;statement.args=args;return statement;},
        async first(){
          if(sql.includes("SELECT realm_id FROM v2_realm_exploration"))return {realm_id:state.realm};
          if(sql.includes("SELECT mission_id,claimed_at FROM v2_mission_claims"))return state.claims.has(args[1])?{mission_id:args[1],claimed_at:123}:null;
          if(sql.includes("FROM v3_realm_state WHERE realm_id=?")){const row=state.realms.get(args[0]);return row?{...row}:null;}
          if(sql.includes("FROM v3_settlement_state WHERE realm_id=?")){const row=state.settlements.get(args[0]);return row?{...row}:null;}
          return null;
        },
        async all(){
          if(sql.includes("FROM v3_realm_state"))return {results:[...state.realms.values()].map(row=>({...row}))};
          if(sql.includes("FROM v3_realm_influence"))return {results:[...state.influence.values()].map(row=>({...row}))};
          if(sql.includes("FROM v3_settlement_state"))return {results:[...state.settlements.values()].map(row=>({...row}))};
          return {results:[]};
        },
        async run(){
          if(sql.startsWith("UPDATE v3_realm_state SET metrics_json")){
            const row=state.realms.get(args[3]);
            if(row&&row.version===args[4]){row.metrics_json=args[0];row.updated_at=args[1];row.version=args[2];return {meta:{changes:1}};}
          }
          if(sql.startsWith("UPDATE v3_settlement_state SET stability=")){
            const row=state.settlements.get(args[6]);
            if(row&&row.version===args[7]){row.stability=args[0];row.supplies=args[1];row.defence=args[2];row.environment=args[3];row.updated_at=args[4];row.version=args[5];return {meta:{changes:1}};}
          }
          return {meta:{changes:0}};
        }
      };
      return statement;
    },
    async batch(statements){
      let changes=0;const results=[];
      for(const statement of statements){
        const sql=statement.sql,args=statement.args||[];
        if(sql.includes("INSERT OR IGNORE INTO v3_realm_action_claims")){
          if(state.realm===args[2]&&state.claims.has(args[7])&&!state.actions.has(args[0])){state.actions.add(args[0]);changes=1;}else changes=0;
        }else if(sql.startsWith("UPDATE v3_realm_state SET metrics_json=json_set")){
          if(changes===1){const row=state.realms.get(args[1]);const metrics=JSON.parse(row.metrics_json);metrics.morale=Math.min(100,metrics.morale+1);metrics.stability=Math.min(100,metrics.stability+1);metrics.threat=Math.max(0,metrics.threat-1);row.metrics_json=JSON.stringify(metrics);row.updated_at=args[0];row.version++;changes=1;}else changes=0;
        }else if(sql.includes("INSERT INTO v3_world_simulation_log")){
          if(changes===1)state.logs.push({id:args[0],realm:args[1],json:args[3]});else changes=0;
        }
        results.push({meta:{changes}});
      }
      return results;
    }
  };
  return {DB,state};
}
const user={id:"world-player"};
const headers={};
const url=new URL("https://game.test/api/v3/world-state");
const req=(method="GET",body)=>new Request("https://game.test/api/v3/world-state"+(method==="POST"?"/contribute":""),{method,headers:{"content-type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});

test("shared world state returns the seven persistent realms",async()=>{
  const {DB}=fakeDb();
  const response=await handleV3WorldState(req(),{DB},url,user,headers);
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.realms.length,7);
  assert.equal(data.currentRealm,"aether");
  assert.deepEqual(data.realms[0].influence,{light:3,dark:1});
  assert.equal(data.realms[0].settlement.name,"aether settlement");
});

test("realm contributions require a claimed mission and are one-time",async()=>{
  const {DB,state}=fakeDb({claims:["aether-01"]});
  const response=await handleV3WorldState(req("POST",{missionId:"aether-01",morale:1000,amount:999}),{DB},new URL("https://game.test/api/v3/world-state/contribute"),user,headers);
  const data=await response.json();
  assert.equal(response.status,201);
  assert.deepEqual(data.effects,{morale:1,stability:1,threat:-1});
  assert.equal(data.realm.metrics.morale,71);
  assert.equal(data.realm.metrics.stability,71);
  assert.equal(data.realm.metrics.threat,19);
  assert.equal(state.logs.length,1);
  const duplicate=await handleV3WorldState(req("POST",{missionId:"aether-01"}),{DB},new URL("https://game.test/api/v3/world-state/contribute"),user,headers);
  assert.equal(duplicate.status,409);
  assert.equal(state.logs.length,1);
});

test("unclaimed or out-of-realm missions cannot affect shared world state",async()=>{
  const {DB}=fakeDb({realm:"verdant",claims:["aether-01"]});
  const wrongRealm=await handleV3WorldState(req("POST",{missionId:"aether-01"}),{DB},new URL("https://game.test/api/v3/world-state/contribute"),user,headers);
  assert.equal(wrongRealm.status,403);
  const unclaimed=await handleV3WorldState(req("POST",{missionId:"verdant-02"}),{DB},new URL("https://game.test/api/v3/world-state/contribute"),user,headers);
  assert.equal(unclaimed.status,403);
});

test("concurrent world reads cannot overwrite newer realm or settlement simulation snapshots",async()=>{
  const {DB,state}=fakeDb({ageMs:2*60*60*1000});
  const [first,second]=await Promise.all([
    handleV3WorldState(req(),{DB},url,user,headers),
    handleV3WorldState(req(),{DB},url,user,headers)
  ]);
  assert.equal(first.status,200);
  assert.equal(second.status,200);
  const firstData=await first.json(),secondData=await second.json();
  for(const realm of REALMS){
    assert.equal(state.realms.get(realm).version,2,realm+" realm version must advance once");
    assert.equal(state.settlements.get(realm).version,2,realm+" settlement version must advance once");
    assert.equal(firstData.realms.find(item=>item.realmId===realm).version,2);
    assert.equal(secondData.realms.find(item=>item.realmId===realm).version,2);
    assert.equal(firstData.realms.find(item=>item.realmId===realm).settlement.version,2);
    assert.equal(secondData.realms.find(item=>item.realmId===realm).settlement.version,2);
  }
});
