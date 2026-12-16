import test from "node:test";
import assert from "node:assert/strict";
import { handleV3CharacterCampaigns } from "../worker/src/v3-character-campaigns-api.js";

function makeDb(){
 const roster=new Map([[1,{name:"Astra",variant:"Aetherwing Dragon"}],[2,{name:"Mira",variant:"Mage"}],[3,{name:"Stone",variant:"Golem"}]]);
 const progress=new Map([[1,{character_role:"main",rarity:7,evolution_stage:0,awakened:0}]]);
 const stories=new Map(),bonds=new Map(),claims=new Set();
 const reports=[{missionId:"aether-01",outcome:"victory",participants:["Astra","Mira"],realm:"aether"}];
 const DB={
  prepare(sql){
   let args=[];
   const st={
    get args(){return args;},sql,
    bind(...values){args=values;return st;},
    async first(){
     if(sql.includes("SELECT character_json FROM v2_character_roster")){const item=roster.get(Number(args[1]));return item?{character_json:JSON.stringify(item)}:null;}
     if(sql.includes("SELECT character_role,rarity,evolution_stage,awakened FROM v3_character_progression"))return progress.get(Number(args[1]))||null;
     if(sql.includes("SELECT campaign FROM v3_player_identity"))return {campaign:"light"};
     if(sql.includes("SELECT story_state_json,updated_at FROM v3_character_stories"))return stories.has(Number(args[1]))?{story_state_json:stories.get(Number(args[1])),updated_at:1}:null;
     if(sql.includes("SELECT story_state_json FROM v3_character_stories"))return stories.has(Number(args[1]))?{story_state_json:stories.get(Number(args[1]))}:null;
     if(sql.includes("SELECT mission_id FROM v2_mission_claims"))return {mission_id:args[1]};
     if(sql.includes("SELECT bond")&&sql.includes("FROM v3_character_relationships"))return bonds.has(args[1]+"-"+args[2])?{bond:bonds.get(args[1]+"-"+args[2]),relationship_type:"ally"}:null;
     return null;
    },
    async all(){
     if(sql.includes("SELECT report_json FROM v3_battle_reports"))return {results:reports.map(report=>({report_json:JSON.stringify(report)}))};
     if(sql.includes("SELECT slot,character_json FROM v2_character_roster"))return {results:[...roster].map(([slot,item])=>({slot,character_json:JSON.stringify(item)}))};
     if(sql.includes("SELECT character_a,character_b,bond,relationship_type,updated_at FROM v3_character_relationships"))return {results:[...bonds].map(([key,bond])=>{const [a,b]=key.split("-").map(Number);return {character_a:a,character_b:b,bond,relationship_type:"ally",updated_at:1};})};
     return {results:[]};
    },
    async run(){
     if(sql.includes("INSERT OR IGNORE INTO v3_character_progression")){const slot=Number(args[1]);if(!progress.has(slot))progress.set(slot,{character_role:slot===1?"main":"companion",rarity:1,evolution_stage:0,awakened:0});return {meta:{changes:1}};}
     if(sql.includes("INSERT OR IGNORE INTO v3_character_stories")){const slot=Number(args[1]);if(!stories.has(slot))stories.set(slot,"{}");return {meta:{changes:1}};}
     if(sql.includes("UPDATE v3_character_progression SET character_role")){const [role,,userId,slot]=args;const current=progress.get(Number(slot));const mainCount=[...progress.values()].filter(x=>x.character_role==="main").length;const allowed=role==="main"?mainCount<3||current.character_role==="main":mainCount>1||current.character_role==="companion";if(allowed){current.character_role=role;return {meta:{changes:1}};}return {meta:{changes:0}};}
     if(sql.includes("UPDATE v3_character_stories SET story_state_json")){const [state,,userId,slot,old]=args;if(stories.get(Number(slot))!==old)return {meta:{changes:0}};stories.set(Number(slot),state);return {meta:{changes:1}};}
     return {meta:{changes:0}};
    }
   };return st;
  },
  async batch(statements){
   const results=[];let previousChanges=0;
   for(const st of statements){
    const sql=st.sql||"";
    if(sql.includes("v3_character_relationship_claims")){
     const key=st.args[1]+"-"+st.args[2]+"-"+st.args[3];
     if(claims.has(key)){previousChanges=0;results.push({meta:{changes:0}});continue;}
     claims.add(key);previousChanges=1;results.push({meta:{changes:1}});
    }else if(sql.includes("INSERT INTO v3_character_relationships")){
     if(previousChanges!==1){results.push({meta:{changes:0}});continue;}
     const [user,a,b]=st.args;const key=a+"-"+b;bonds.set(key,Math.min(100,(bonds.get(key)||0)+5));previousChanges=1;results.push({meta:{changes:1}});
    }
   }
   return results;
  }
 };
 return {DB,progress,stories,bonds};
}
const headers={};
test("main-character role changes enforce the three-main and one-main limits",async()=>{
 const {DB,progress}=makeDb(),url=new URL("https://game.test/api/v3/characters/role");
 const request=new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({slot:2,role:"main"})});
 const result=await handleV3CharacterCampaigns(request,{DB},url,{id:"p1"},headers);
 assert.equal(result.status,200);assert.equal(progress.get(2).character_role,"main");
 const demoteSecond=new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({slot:2,role:"companion"})});
 const allowed=await handleV3CharacterCampaigns(demoteSecond,{DB},url,{id:"p1"},headers);
 assert.equal(allowed.status,200);
 const demoteLast=new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({slot:1,role:"companion"})});
 const denied=await handleV3CharacterCampaigns(demoteLast,{DB},url,{id:"p1"},headers);
 assert.equal(denied.status,409);
});

test("a main character receives an individual campaign and can advance one verified chapter",async()=>{
 const {DB,stories}=makeDb();
 const getUrl=new URL("https://game.test/api/v3/characters/story?slot=1");
 const initial=await handleV3CharacterCampaigns(new Request(getUrl),{DB},getUrl,{id:"p1"},headers);
 const payload=await initial.json();
 assert.equal(initial.status,200);assert.equal(payload.story.chapters[0].status,"available");
 const advanceUrl=new URL("https://game.test/api/v3/characters/story/advance?slot=1");
 const advance=new Request(advanceUrl,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chapterId:"origin",missionId:"aether-01",choiceId:"protect-roots"})});
 const result=await handleV3CharacterCampaigns(advance,{DB},advanceUrl,{id:"p1"},headers);
 assert.equal(result.status,200);assert.deepEqual((await result.json()).completedChapters,["origin"]);
 assert.ok(stories.get(1).includes("protect-roots"));
});

test("a personal story cannot reuse a victory or skip chapters",async()=>{
 const {DB}=makeDb();
 const url=new URL("https://game.test/api/v3/characters/story/advance?slot=1");
 const request=()=>new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chapterId:"conviction",missionId:"aether-01",choiceId:"mercy-first"})});
 const response=await handleV3CharacterCampaigns(request(),{DB},url,{id:"p1"},headers);
 assert.equal(response.status,409);
});

test("a verified mission can advance only one personal story chapter",async()=>{
 const {DB}=makeDb(),url=new URL("https://game.test/api/v3/characters/story/advance?slot=1");
 const send=(chapterId)=>new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chapterId,missionId:"aether-01",choiceId:chapterId==="origin"?"protect-roots":"mercy-first"})});
 const first=await handleV3CharacterCampaigns(send("origin"),{DB},url,{id:"p1"},headers);
 assert.equal(first.status,200);
 const replay=await handleV3CharacterCampaigns(send("conviction"),{DB},url,{id:"p1"},headers);
 assert.equal(replay.status,409);
});

test("relationship growth requires both named characters in a claimed victory and is replay-safe",async()=>{
 const {DB,bonds}=makeDb(),url=new URL("https://game.test/api/v3/characters/relationships");
 const request=()=>new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({slotA:1,slotB:2,missionId:"aether-01"})});
 const first=await handleV3CharacterCampaigns(request(),{DB},url,{id:"p1"},headers);
 assert.equal(first.status,200);assert.equal(bonds.get("1-2"),5);
 const replay=await handleV3CharacterCampaigns(request(),{DB},url,{id:"p1"},headers);
 assert.equal(replay.status,409);assert.equal(bonds.get("1-2"),5);
});
