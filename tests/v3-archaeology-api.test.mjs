import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Exploration } from "../worker/src/v3-exploration-api.js";

function makeDb({realm="aether",missionId="aether-01",wood=100,stone=100,records=[],hideExistingRecordOnce=false}={}) {
  const state={realm,missionId,records:[...records],camps:[],claims:new Set(),resources:{wood,stone,essence:0},wallet:{personal_points:0,world_points:0}};\n  let hideExistingRecordOnceFlag=hideExistingRecordOnce;
  const DB={
    prepare(sql){
      let args=[];
      const statement={
        sql,
        bind(...values){args=values;statement.args=values;return statement},
        async run(){
          if(sql.includes("INSERT OR IGNORE INTO v2_world_resources")||sql.includes("INSERT OR IGNORE INTO v3_skill_wallets"))return {meta:{changes:0}};
          return {meta:{changes:0}};
        },
        async first(){
          if(sql.includes("SELECT realm_id FROM v2_realm_exploration"))return state.realm?{realm_id:state.realm}:null;
          if(sql.includes("SELECT mission_id,claimed_at FROM v2_mission_claims"))return state.missionId&&state.missionId.startsWith(String(args[1]).replace("%",""))?{mission_id:state.missionId,claimed_at:123}:null;
          if(sql.includes("SELECT site_id FROM v3_archaeology_records")){if(hideExistingRecordOnceFlag){hideExistingRecordOnceFlag=false;return null;}return state.records.find(row=>row.site_id===args[1])||null;}
          if(sql.includes("SELECT level FROM v3_field_camps"))return state.camps.find(row=>row.realm_id===args[1])||null;
          if(sql.includes("SELECT realm_id,level,created_at,updated_at FROM v3_field_camps"))return state.camps.find(row=>row.realm_id===args[1])||null;
          if(sql.includes("SELECT personal_points,world_points FROM v3_skill_wallets"))return state.wallet;
          if(sql.includes("SELECT wood,stone,essence FROM v2_world_resources"))return state.resources;
          return null;
        },
        async all(){
          if(sql.includes("FROM v3_archaeology_records"))return {results:state.records};
          if(sql.includes("FROM v3_field_camps"))return {results:state.camps};
          return {results:[]};
        }
      };
      return statement;
    },
    async batch(statements){
      let previousChanges=0;
      return statements.map(statement=>{
        const sql=statement.sql,args=statement.args||[];
        let changes=0;
        if(sql.includes("INSERT OR IGNORE INTO v3_archaeology_records")){
          const [userId,siteId,realmId,at,proof]=args;
          if(state.realm===realmId&&state.missionId&&state.missionId===args[8]&&!state.records.some(row=>row.site_id===siteId)){
            state.records.push({site_id:siteId,realm_id:realmId,discovered_at:at,proof_hash:proof});changes=1;
          }
        }else if(sql.includes("INSERT OR IGNORE INTO v3_skill_point_claims")){
          const claimId=args[0],siteId=args[5];
          if(previousChanges===1&&sql.includes("changes()=1")&&state.records.some(row=>row.site_id===siteId)&&!state.claims.has(claimId)){state.claims.add(claimId);changes=1}
        }else if(sql.includes("UPDATE v2_world_resources SET wood=wood+")){
          if(previousChanges===1){state.resources.wood+=args[0];state.resources.stone+=args[1];state.resources.essence+=args[2];changes=1}
        }else if(sql.includes("UPDATE v3_skill_wallets SET world_points")){
          if(previousChanges===1){state.wallet.world_points+=1;changes=1}
        }else if(sql.includes("UPDATE v2_world_resources SET wood=wood-")){
          const [woodCost,stoneCost]=args;
          const realmGuard=args[7]||args[7];
          const allowed=state.resources.wood>=woodCost&&state.resources.stone>=stoneCost;
          if(allowed){state.resources.wood-=woodCost;state.resources.stone-=stoneCost;changes=1}
        }else if(sql.includes("INSERT OR IGNORE INTO v3_field_camps")){
          if(previousChanges===1&&!state.camps.some(row=>row.realm_id===args[1])){state.camps.push({realm_id:args[1],level:1,created_at:args[2],updated_at:args[3]});changes=1}
        }else if(sql.includes("UPDATE v3_field_camps SET level=level+1")){
          const camp=state.camps.find(row=>row.realm_id===args[2]);
          if(previousChanges===1&&camp&&camp.level===args[3]){camp.level+=1;camp.updated_at=args[0];changes=1}
        }
        previousChanges=changes;
        return {meta:{changes}};
      });
    }
  };
  return {DB,state};
}

const user={id:"archaeologist-1"},headers={};
const req=(path,method="GET",body)=>new Request("https://game.test"+path,{method,headers:{"content-type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});
const url=path=>new URL("https://game.test"+path);

test("field journal lists only current-realm sites and never exposes answer keys",async()=>{
  const {DB}=makeDb();
  const response=await handleV3Exploration(req("/api/v3/exploration/field"),{DB},url("/api/v3/exploration/field"),user,headers);
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.sites.length,2);
  assert.ok(data.sites.every(site=>site.realm==="aether"&&!Object.hasOwn(site,"answer")));
  assert.equal(data.routes.length,4);
});

test("verified archaeology is persistent and awards materials and one world point once",async()=>{
  const {DB,state}=makeDb();
  const path="/api/v3/exploration/puzzle";
  const first=await handleV3Exploration(req(path,"POST",{siteId:"aether-silent-observatory",answer:"concordance"}),{DB},url(path),user,headers);
  const result=await first.json();
  assert.equal(first.status,201);
  assert.equal(result.worldSkillPointAwarded,true);
  assert.equal(state.records.length,1);
  assert.equal(state.wallet.world_points,1);
  assert.deepEqual(state.resources,{wood:102,stone:102,essence:1});
  const duplicate=await handleV3Exploration(req(path,"POST",{siteId:"aether-silent-observatory",answer:"concordance"}),{DB},url(path),user,headers);
  assert.equal(duplicate.status,409);
  assert.equal(state.wallet.world_points,1);
  assert.equal(state.resources.wood,102);
});

test("a concurrent duplicate excavation cannot mint rewards after the pre-check",async()=>{\n  const existing={site_id:"aether-silent-observatory",realm_id:"aether",discovered_at:100,proof_hash:"already-recorded"};\n  const {DB,state}=makeDb({records:[existing],hideExistingRecordOnce:true});\n  const path="/api/v3/exploration/puzzle";\n  const response=await handleV3Exploration(req(path,"POST",{siteId:existing.site_id,answer:"concordance"}),{DB},url(path),user,headers);\n  assert.equal(response.status,409);\n  assert.equal(state.claims.size,0);\n  assert.equal(state.wallet.world_points,0);\n  assert.deepEqual(state.resources,{wood:100,stone:100,essence:0});\n});\n\ntest("archaeology requires the correct realm, a verified mission and a correct answer",async()=>{
  const wrongRealm=makeDb({realm:"verdant"});
  const a=await handleV3Exploration(req("/api/v3/exploration/puzzle","POST",{siteId:"aether-silent-observatory",answer:"concordance"}),{DB:wrongRealm.DB},url("/api/v3/exploration/puzzle"),user,headers);
  assert.equal(a.status,403);
  const noMission=makeDb({missionId:null});
  const b=await handleV3Exploration(req("/api/v3/exploration/puzzle","POST",{siteId:"aether-silent-observatory",answer:"concordance"}),{DB:noMission.DB},url("/api/v3/exploration/puzzle"),user,headers);
  assert.equal(b.status,403);
  const wrongAnswer=makeDb();
  const c=await handleV3Exploration(req("/api/v3/exploration/puzzle","POST",{siteId:"aether-silent-observatory",answer:"empire"}),{DB:wrongAnswer.DB},url("/api/v3/exploration/puzzle"),user,headers);
  assert.equal(c.status,422);
});

test("field camps establish and upgrade with persistent resource costs",async()=>{
  const {DB,state}=makeDb();
  const path="/api/v3/exploration/camp";
  const built=await handleV3Exploration(req(path,"POST",{operation:"establish"}),{DB},url(path),user,headers);
  assert.equal(built.status,201);
  assert.equal(state.camps[0].level,1);
  assert.equal(state.resources.wood,85);
  assert.equal(state.resources.stone,90);
  const upgraded=await handleV3Exploration(req(path,"POST",{operation:"upgrade"}),{DB},url(path),user,headers);
  assert.equal(upgraded.status,201);
  assert.equal(state.camps[0].level,2);
  assert.equal(state.resources.wood,75);
  assert.equal(state.resources.stone,78);
});
