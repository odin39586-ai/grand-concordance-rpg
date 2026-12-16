import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Skills } from "../worker/src/v3-skills-api.js";

function fakeDb({character={species:"dragon"},wallet={personal_points:0,world_points:0},reports=[]}={}) {
  return {
    prepare(sql) {
      let args=[];
      const statement={
        bind(...values){args=values;return statement;},
        async first(){
          if(sql.includes("SELECT character_json"))return {character_json:JSON.stringify(character)};
          if(sql.includes("SELECT personal_points,world_points"))return wallet;
          return null;
        },
        async all(){
          if(sql.includes("FROM v3_battle_reports"))return {results:reports};
          return {results:[]};
        },
        async run(){return {meta:{changes:0}}}
      };
      return statement;
    },
    async batch(){throw new Error("Unexpected batch in a no-points test");}
  };
}
const headers={};

test("authenticated battle report history is scoped to the requesting account",async()=>{
  const env={DB:fakeDb()};
  const response=await handleV3Skills(new Request("https://example.test/api/v3/battle-reports"),env,new URL("https://example.test/api/v3/battle-reports"),{id:"player-a"},headers);
  assert.equal(response.status,200);
  assert.deepEqual((await response.json()).reports,[]);
});

test("personal skill view returns the selected lineage's base moves and separate wallets",async()=>{
  const env={DB:fakeDb({character:{species:"dragon"},wallet:{personal_points:3,world_points:2}})};
  const url=new URL("https://example.test/api/v3/skills?slot=1");
  const response=await handleV3Skills(new Request(url),env,url,{id:"player-a"},headers);
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.speciesFamily,"dragon");
  assert.equal(data.lineageId,"aetherwing-dragon");
  assert.ok(data.baseMoves.includes("starcrest-breath"));
  assert.equal(data.typing.primaryType,"wyrd");
  assert.equal(data.typing.secondaryType,"hunt");
  assert.ok(data.typingMatchups.wyrd.strongAgainst.includes("concord"));
  assert.ok(data.baseMoves.includes("claw-rend"));
  assert.ok(!data.baseMoves.includes("guarded-strike"));
  assert.deepEqual(data.wallet,{personalPoints:3,worldPoints:2});
});

test("world skills cannot be unlocked without world skill points",async()=>{
  const env={DB:fakeDb()};
  const url=new URL("https://example.test/api/v3/skills/unlock");
  const request=new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({skillId:"trade-routes"})});
  const response=await handleV3Skills(request,env,url,{id:"player-a"},headers);
  assert.equal(response.status,409);
  assert.match((await response.json()).error,/Not enough skill points/);
});
