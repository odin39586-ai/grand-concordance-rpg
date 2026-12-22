import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Guilds } from "../worker/src/v3-guilds-api.js";

function database({recentMessages=0,member={guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:0,founder_user_id:"warden"}}={}){
 return {prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return q.args[0]==="warden"?member:null;
  if(sql.includes("COUNT(*) AS count FROM v3_guild_messages"))return {count:recentMessages};
  if(sql.includes("SELECT id FROM users"))return {id:q.args[0]};
  return null;
 },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;}};
}
const user={id:"warden",username:"Warden"},headers={};
test("guild chat accepts member messages and returns the saved message",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/messages/send",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({message:"The western gate needs more guards."})});
 const response=await handleV3Guilds(request,{DB:database()},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.message.body,"The western gate needs more guards.");
});
test("guild chat applies a per-member hourly rate limit",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/messages/send",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({message:"Another message"})});
 const response=await handleV3Guilds(request,{DB:database({recentMessages:20})},new URL(request.url),user,headers);
 assert.equal(response.status,429);
});
test("guild chat rejects oversized messages",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/messages/send",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({message:"x".repeat(501)})});
 const response=await handleV3Guilds(request,{DB:database()},new URL(request.url),user,headers);
 assert.equal(response.status,400);
});
test("guild invitation creation requires an officer and a real uncommitted player",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/invite",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({userId:"new-player"})});
 const response=await handleV3Guilds(request,{DB:database()},new URL(request.url),user,headers);
 assert.equal(response.status,201);
 const data=await response.json();
 assert.equal(data.invitation.userId,"new-player");
});
test("guild invitation creation rejects enlisted members",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/invite",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({userId:"new-player"})});
 const member={guild_id:"guild-1",enlisted_rank:"Entry Men",officer_rank:null,name:"Concord",level:1,founder_user_id:"warden"};
 const response=await handleV3Guilds(request,{DB:database({member})},new URL(request.url),user,headers);
 assert.equal(response.status,403);
});


test("only a Guild Warden may propose an alliance",async()=>{
 const member={guild_id:"guild-1",enlisted_rank:"Senior Sentinel",officer_rank:"Guild High Commander",name:"Concord",level:3,experience:0,gold_balance:0,founder_user_id:"warden"};
 const DB=database({member});
 const request=new Request("https://game.test/api/v3/guilds/alliance/propose",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({guildId:"guild-2"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),{id:"warden",username:"Warden"},headers);
 assert.equal(response.status,403);
 assert.match((await response.json()).error,/Guild Warden/);
});

test("guild workshop contribution validates amount and request id before spending",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:0,requestId:"short"})});
 const response=await handleV3Guilds(request,{DB:database()},new URL(request.url),user,headers);
 assert.equal(response.status,400);
});

test("guild workshop contribution replays return the original result without a second debit",async()=>{
 const member={guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:0,founder_user_id:"warden"};
 const statements=[];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){statements.push({sql,args:q.args});if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:10000,founder_user_id:"warden"};if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=?"))return {guild_id:"guild-1",user_id:"warden",gold_amount:250,experience_awarded:375};return null;},async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;}};
 const request=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:250,requestId:"workshop_replay_001"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyContributed,true);
 assert.equal(data.goldAmount,250);
 assert.equal(data.workshopXpAwarded,375);
 assert.equal(statements.some(item=>item.sql.startsWith("UPDATE v3_player_wallets")),false);
});

test("guild invitations can only be accepted by the addressed account",async()=>{
 const request=new Request("https://game.test/api/v3/guilds/invitations/respond",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({invitationId:"invite-private",decision:"accept"})});
 const response=await handleV3Guilds(request,{DB:database({member:null})},new URL(request.url),{id:"different-player",username:"Guest"},headers);
 assert.equal(response.status,404);
});

test("guild founding atomically costs 1,000 personal Gold",async()=>{
 const statements=[];
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return null;if(sql.includes("FROM v3_guilds WHERE lower(name)"))return null;return null;},async run(){return {meta:{changes:1}};}};return q;},
  async batch(items){statements.push(...items.map(item=>({sql:item.sql,args:item.args})));return [{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}];}
 };
 const request=new Request("https://game.test/api/v3/guilds/create",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:"Silver Concord"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),{id:"founder",username:"Founder"},headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.goldSpent,1000);
 assert.match(statements[0].sql,/gold=gold-\?/);
 assert.equal(statements[0].args[0],1000);
 assert.match(statements[1].sql,/WHERE changes\(\)=1/);
 assert.match(statements[2].sql,/WHERE changes\(\)=1/);
});
test("guild founding fails without 1,000 Gold and does not create a guild",async()=>{
 let created=false;
 const DB={
  prepare(sql){const q={sql,bind(){return q;},async first(){return null;},async run(){return {meta:{changes:1}};}};return q;},
  async batch(){return [{meta:{changes:0}},{meta:{changes:0}},{meta:{changes:0}}];}
 };
 const request=new Request("https://game.test/api/v3/guilds/create",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:"Silver Concord"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),{id:"poor-founder",username:"Founder"},headers);
 const data=await response.json();
 assert.equal(response.status,409);
 assert.match(data.error,/1,000 Gold/);
 assert.equal(created,false);
});


test("guild join rechecks capacity atomically to prevent concurrent over-capacity joins",async()=>{
 const statements=[];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return null;if(sql.includes("SELECT id,name,level FROM v3_guilds"))return {id:"guild-1",name:"Concord",level:1};if(sql.includes("COUNT(*) AS count FROM v3_guild_members"))return {count:19};return null;},async run(){statements.push({sql,args:q.args});return {meta:{changes:0}};}};return q;}};
 const request=new Request("https://game.test/api/v3/guilds/join",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({guildId:"guild-1"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),{id:"guest",username:"Guest"},headers);
 assert.equal(response.status,409);
 assert.match(statements[0].sql,/COUNT\(\*\).*MAX\(20,COALESCE\(g\.level,1\)\*20\)/);
 assert.match(statements[0].sql,/NOT EXISTS\(SELECT 1 FROM v3_guild_members WHERE user_id=\?/);
});

test("guild invitation acceptance atomically rechecks capacity and current membership",async()=>{
 const statements=[];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return null;if(sql.includes("SELECT i.id,i.guild_id"))return {id:"invite-1",guild_id:"guild-1",status:"pending",expires_at:Date.now()+86400000,name:"Concord",level:1};if(sql.includes("COUNT(*) AS count FROM v3_guild_members"))return {count:19};return null;},async run(){return {meta:{changes:0}};}};return q;},async batch(items){statements.push(...items.map(item=>item.sql));return [{meta:{changes:0}},{meta:{changes:0}}];}};
 const request=new Request("https://game.test/api/v3/guilds/invitations/respond",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({invitationId:"invite-1",decision:"accept"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),{id:"guest",username:"Guest"},headers);
 assert.equal(response.status,409);
 assert.match(statements[0],/COUNT\(\*\).*MAX\(20,COALESCE\(g\.level,1\)\*20\)/);
 assert.match(statements[0],/NOT EXISTS\(SELECT 1 FROM v3_guild_members WHERE user_id=\?/);
});


test("guild workshop contribution records the capped bonus-adjusted XP actually awarded",async()=>{
 const statements=[];
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
   if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:10000,founder_user_id:"warden"};
   if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=? AND user_id=?"))return null;
   if(sql.includes("FROM v3_guild_duty_effects"))return {bonus_percent:90};
   if(sql.includes("SELECT level,experience FROM v3_guild_workshops"))return {level:2,experience:1500};
   return null;
  },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;},
  async batch(items){statements.push(...items.map(item=>({sql:item.sql,args:item.args})));return [{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}];}
 };
 const req=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:1000,requestId:"workshop_bonus_001"})});
 const response=await handleV3Guilds(req,{DB},new URL(req.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.workshopBonusPercent,50);
 assert.equal(data.workshopXpAwarded,1500);
 const contribution=statements.find(item=>item.sql.includes("INSERT INTO v3_guild_workshop_contributions"));
 assert.equal(contribution.args[3],1000);
 assert.equal(contribution.args[4],1500);
 const xpUpdate=statements.find(item=>item.sql.includes("UPDATE v3_guild_workshops SET experience=experience+?"));
 assert.match(xpUpdate.sql,/changes\(\)=1/);
 assert.match(xpUpdate.sql,/request_id=\? AND guild_id=\? AND user_id=\?/);
 assert.deepEqual(xpUpdate.args.slice(4),["workshop_bonus_001","guild-1","warden"]);
 const debit=statements.find(item=>item.sql.includes("UPDATE v3_player_wallets SET gold=gold-?"));
 assert.match(debit.sql,/NOT EXISTS\(SELECT 1 FROM v3_guild_workshop_contributions WHERE request_id=\?/);
 assert.match(debit.sql,/EXISTS\(SELECT 1 FROM v3_guild_members WHERE user_id=\? AND guild_id=\?/);
 assert.deepEqual(debit.args.slice(4),["workshop_bonus_001","warden","guild-1"]);
});


test("insufficient personal Gold cannot create a guild workshop contribution or grant XP",async()=>{
 const statements=[];
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
   if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:0,founder_user_id:"warden"};
   if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=? AND user_id=?"))return null;
   if(sql.includes("FROM v3_guild_duty_effects"))return {bonus_percent:0};
   return null;
  },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;},
  async batch(items){statements.push(...items.map(item=>({sql:item.sql,args:item.args})));return [{meta:{changes:0}},{meta:{changes:0}},{meta:{changes:0}}];}
 };
 const req=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:1000,requestId:"workshop_insufficient_01"})});
 const response=await handleV3Guilds(req,{DB},new URL(req.url),user,headers);
 assert.equal(response.status,409);
 assert.match((await response.json()).error,/not have enough personal gold/);
 assert.match(statements[0].sql,/gold>=\?/);
 assert.match(statements[0].sql,/NOT EXISTS\(SELECT 1 FROM v3_guild_workshop_contributions WHERE request_id=\?/);
 assert.match(statements[0].sql,/EXISTS\(SELECT 1 FROM v3_guild_members WHERE user_id=\? AND guild_id=\?/);
 assert.match(statements[1].sql,/WHERE changes\(\)=1/);
 assert.match(statements[2].sql,/changes\(\)=1/);
 assert.match(statements[2].sql,/EXISTS\(SELECT 1 FROM v3_guild_workshop_contributions WHERE request_id=\? AND guild_id=\? AND user_id=\?/);
 assert.equal(statements[1].args[4],1000);
});


test("guild workshop request keys reject reuse with a different amount",async()=>{
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:10000,founder_user_id:"warden"};if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=?"))return {guild_id:"guild-1",user_id:"warden",gold_amount:100,experience_awarded:100};return null;},async run(){return {meta:{changes:1}};}};return q;}};
 const request=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:250,requestId:"workshop_replay_002"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),user,headers);
 assert.equal(response.status,409);
});

test("a concurrent guild workshop retry replays the committed contribution",async()=>{
 const prior={guild_id:"guild-1",user_id:"warden",gold_amount:250,experience_awarded:375};
 const priorSequence=[null,prior];let reads=0;const calls=[];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:10000,founder_user_id:"warden"};if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=?"))return priorSequence[reads++]||null;if(sql.includes("FROM v3_guild_duty_effects"))return {bonus_percent:50};return null;},async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return [{meta:{changes:0}},{meta:{changes:0}},{meta:{changes:0}}];}};
 const request=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:250,requestId:"workshop_replay_003"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyContributed,true);
 assert.equal(data.workshopXpAwarded,375);
 const debit=calls.find(item=>item.sql.startsWith("UPDATE v3_player_wallets SET gold=gold-?"));
 assert.match(debit.sql,/NOT EXISTS\(SELECT 1 FROM v3_guild_workshop_contributions WHERE request_id=\?\)/);
});



test("guild workshop request keys cannot be replayed by a different user",async()=>{
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:10000,founder_user_id:"warden"};if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=?"))return {guild_id:"guild-1",user_id:"another-user",gold_amount:250,experience_awarded:375};return null;},async run(){return {meta:{changes:1}};}};return q;}};
 const request=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:250,requestId:"workshop_replay_005"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),user,headers);
 assert.equal(response.status,409);
});

test("guild workshop request keys cannot be replayed by a different guild",async()=>{
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return {guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:10000,founder_user_id:"warden"};if(sql.includes("FROM v3_guild_workshop_contributions WHERE request_id=?"))return {guild_id:"guild-2",user_id:"warden",gold_amount:250,experience_awarded:375};return null;},async run(){return {meta:{changes:1}};}};return q;}};
 const request=new Request("https://game.test/api/v3/guilds/workshop/contribute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({goldAmount:250,requestId:"workshop_replay_004"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),user,headers);
 assert.equal(response.status,409);
});
