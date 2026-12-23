import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Competition, advanceCupAfterMatch } from "../worker/src/v3-competition-api.js";

function database(){
 return {prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};
  if(sql.includes("FROM v2_world_progress"))return {xp:15000};
  if(sql.includes("FROM v3_character_progression"))return {rarity:3,evolution_stage:1,awakened:0};
  if(sql.includes("FROM v3_pvp_ratings"))return {rating:1350,wins:4,losses:2,draws:1,prestige:6};
  if(sql.includes("FROM v3_pvp_queue"))return null;
  return null;
 },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;}};
}
const user={id:"player-one"},headers={};
test("competitive state derives loadout and rating on the server and documents protected areas",async()=>{
 const request=new Request("https://game.test/api/v3/competition/state");
 const response=await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.profile.campaign,"light");
 assert.equal(data.profile.rating,1350);
 assert.equal(data.cosmeticOnlyRewards,true);
 assert.deepEqual(data.protectedZones,["story","academy","safe-hub","housing"]);
 assert.ok(data.profile.loadout.power>0);
});
test("unknown competition routes are left for the Worker router",async()=>{
 const request=new Request("https://game.test/api/v3/competition/not-a-route");
 assert.equal(await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers),null);
});

test("Concordance Cup exposes an eight-player knockout bracket without paid rewards",async()=>{
 const request=new Request("https://game.test/api/v3/competition/tournaments");
 const response=await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.format,"Eight-player single elimination");
 assert.equal(data.championReward,"Concordance Cup champion cosmetic and +5 prestige");
 assert.ok(Array.isArray(data.bracket));
});

test("tournament registration requires explicit opt-in",async()=>{
 const request=new Request("https://game.test/api/v3/competition/tournaments/join",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({optIn:false})});
 const response=await handleV3Competition(request,{DB:database()},new URL(request.url),user,headers);
 assert.equal(response.status,409);
});
test("the eighth tournament entrant starts the seeded knockout bracket",async()=>{
 const db=database();
 db.prepare=sql=>{
  const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
   if(sql.includes("FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};
   if(sql.includes("FROM v2_world_progress"))return {xp:15000};
   if(sql.includes("FROM v3_character_progression"))return {rarity:3,evolution_stage:1,awakened:0};
   if(sql.includes("FROM v3_pvp_ratings"))return {rating:1350,wins:4,losses:2,draws:1,prestige:6};
   if(sql.includes("SELECT status,closes_at FROM v3_pvp_tournaments"))return {status:"open",closes_at:Date.now()+86400000};
   if(sql.includes("SELECT COUNT(*) AS count FROM v3_pvp_tournament_entries"))return {count:8};
   return null;
  },async all(){
   if(sql.includes("SELECT user_id,campaign,rating_band,loadout_json,seed FROM v3_pvp_tournament_entries"))return {results:Array.from({length:8},(_,i)=>({user_id:"cup-player-"+(i+1),campaign:i%2?"dark":"light",rating_band:3,loadout_json:'{"power":30,"defence":25,"speed":28}',seed:i+1}))};
   return {results:[]};
  },async run(){return {meta:{changes:1}};}};
  return q;
 };
 db.batch=async statements=>statements.map(()=>({meta:{changes:1}}));
 const request=new Request("https://game.test/api/v3/competition/tournaments/join",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({optIn:true})});
 const response=await handleV3Competition(request,{DB:db},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.status,"active");
 assert.equal(data.bracketCreated,true);
 assert.equal(data.entryCount,8);
});

function bracketDb(round,rows,entries){
 const batches=[];
 return {batches,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_pvp_tournament_matches WHERE match_id"))return {tournament_id:"cup-test",round_number:round,slot:1};return null;},async all(){if(sql.includes("SELECT match_id,winner_user_id,status FROM v3_pvp_tournament_matches"))return {results:rows};if(sql.includes("SELECT user_id,campaign,rating_band,loadout_json FROM v3_pvp_tournament_entries"))return {results:entries};return {results:[]};},async run(){return {meta:{changes:1}};}};return q;},async batch(statements){batches.push(statements);return statements.map(()=>({meta:{changes:1}}));}};
}
const cupEntries=Array.from({length:4},(_,i)=>({user_id:"cup-winner-"+i,campaign:i%2?"dark":"light",rating_band:3,loadout_json:'{"power":30,"defence":25,"speed":28}'}));
test("Concordance Cup advances four quarter-final winners into two semi-finals",async()=>{
 const rows=Array.from({length:4},(_,i)=>({match_id:"qf-"+i,winner_user_id:"cup-winner-"+i,status:"completed"}));
 const db=bracketDb(1,rows,cupEntries);
 await advanceCupAfterMatch({DB:db},"qf-1","cup-winner-1",Date.now());
 assert.equal(db.batches.length,2);
 assert.equal(db.batches[0].length,5);
 assert.equal(db.batches[1].length,5);
});
test("Concordance Cup advances semi-final winners into a final",async()=>{
 const rows=[{match_id:"sf-1",winner_user_id:"cup-winner-0",status:"completed"},{match_id:"sf-2",winner_user_id:"cup-winner-2",status:"completed"}];
 const db=bracketDb(2,rows,cupEntries);
 await advanceCupAfterMatch({DB:db},"sf-2","cup-winner-2",Date.now());
 assert.equal(db.batches.length,1);
 assert.equal(db.batches[0].length,5);
});
test("Concordance Cup awards only a champion cosmetic and prestige after the final",async()=>{
 const rows=[{match_id:"final-1",winner_user_id:"cup-winner-0",status:"completed"}];
 const db=bracketDb(3,rows,cupEntries);
 await advanceCupAfterMatch({DB:db},"final-1","cup-winner-0",Date.now());
 assert.equal(db.batches.length,1);
 assert.equal(db.batches[0].length,4);
 assert.ok(db.batches[0].some(statement=>statement.sql.includes("concordance-cup-champion")));
});


test("weekly guild territory league ranks guilds by verified contribution points",async()=>{
 const rows=[{guild_id:"guild-1",name:"Dawnwardens",victories:7,participants:3,points:7},{guild_id:"guild-2",name:"Obsidian Watch",victories:4,participants:2,points:4}];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};if(sql.includes("FROM v3_guild_members WHERE user_id"))return {guild_id:"guild-1"};return null;},async all(){if(sql.includes("FROM v3_pvp_territory_contributions c JOIN v3_guilds"))return {results:rows};return {results:[]};},async run(){return {meta:{changes:0}};}};return q;},async batch(){return [];}};
 const request=new Request("https://game.test/api/v3/competition/guild-league");
 const response=await handleV3Competition(request,{DB},new URL(request.url),{id:"league-player"},{}),data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.format,"Weekly Guild Territory League");
 assert.equal(data.standings[0].name,"Dawnwardens");
 assert.equal(data.standings[0].points,7);
 assert.equal(data.myGuild.guildId,"guild-1");
 assert.equal(data.myGuild.position,1);
 assert.ok(data.season.endsAt-data.season.startsAt===7*86400000);
});


import competitionWorker from "../worker/src/index.js";
test("Worker router exposes competition endpoints behind session authentication", async () => {
  const DB = { prepare(sql) { const q = { bind() { return q; }, async run() { return { meta: { changes: 0 } }; }, async first() { return null; }, async all() { return { results: [] }; } }; return q; } };
  for (const path of ["/api/v3/competition/state", "/api/v3/competition/queue", "/api/v3/competition/territories", "/api/v3/competition/tournaments", "/api/v3/competition/guild-league"]) {
    const response = await competitionWorker.fetch(new Request("https://game.test" + path), { DB });
    assert.equal(response.status, 401, path + " must be routed through session authentication");
  }
});
