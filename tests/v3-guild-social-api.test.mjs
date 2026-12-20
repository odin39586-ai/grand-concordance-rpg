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
