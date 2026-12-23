import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Guilds } from "../worker/src/v3-guilds-api.js";
import { validateV3GuildRankAssignment } from "../worker/src/v3-guilds.js";

const headers = {};
const warden = { id:"warden", username:"Warden" };
const membership = { guild_id:"guild-1", enlisted_rank:"Guild's Chief Sentinel", officer_rank:"Guild Warden", name:"Concord", level:3, experience:0, gold_balance:0, founder_user_id:"warden" };

function db({target={enlisted_rank:"Senior Sentinel",officer_rank:null},duty={id:"duty-1",duty:"defence",status:"assigned",due_at:null},recent=0,activeGuildBonus=0,batchChanges=[1,1,1]}={}) {
 const calls=[];
 return {
  calls,
  prepare(sql) {
   const q={sql,args:[],bind(...args){q.args=args;return q;},
    async first(){
     if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return membership;
     if(sql.includes("SELECT user_id,last_active_at FROM v3_guild_members"))return null;
     if(sql.includes("SELECT enlisted_rank,officer_rank FROM v3_guild_members"))return target;
     if(sql.includes("COUNT(*) AS count FROM v3_guild_duties"))return {count:recent};
     if(sql.includes("SELECT id,duty,status,due_at FROM v3_guild_duties"))return duty;
     if(sql.includes("FROM v3_guild_duty_effects")&&sql.includes("guild_xp_bonus"))return {bonus_percent:activeGuildBonus};
     if(sql.includes("SELECT level,experience FROM v3_guilds"))return {level:3,experience:50};
     return null;
    },
    async all(){return {results:[]};},
    async run(){calls.push({sql,args:q.args});return {meta:{changes:1}};}
   };return q;
  },
  async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return batchChanges.map(changes=>({meta:{changes}}));}
 };
}

test("guild Warden can assign a valid responsibility to a guild member",async()=>{
 const DB=db();
 const request=new Request("https://game.test/api/v3/guilds/duties",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({userId:"member-1",duty:"defence"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),warden,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.duty.duty,"defence");
 assert.equal(data.duty.status,"assigned");
 assert.ok(DB.calls.some(call=>call.sql.startsWith("INSERT INTO v3_guild_duties")));
});

test("guild duty assignment rejects unknown responsibilities before writing",async()=>{
 const DB=db();
 const request=new Request("https://game.test/api/v3/guilds/duties",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({userId:"member-1",duty:"free-gold"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),warden,headers);
 assert.equal(response.status,403);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("INSERT INTO v3_guild_duties")),false);
});

test("guild duty completion awards guild experience once to its assigned member",async()=>{
 const DB=db();
 const request=new Request("https://game.test/api/v3/guilds/duties/complete",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({dutyId:"duty-1"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),warden,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.duty.status,"completed");
 assert.equal(data.duty.xpAwarded,50);
 assert.equal(data.guild.experience,50);
 assert.ok(DB.calls.some(call=>call.sql.includes("SET status='completed'")));
 assert.ok(DB.calls.some(call=>call.sql.includes("experience=experience+?")));
});

test("guild duty completion refuses already completed duties without granting more experience",async()=>{
 const DB=db({duty:{id:"duty-1",status:"completed",due_at:null}});
 const request=new Request("https://game.test/api/v3/guilds/duties/complete",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({dutyId:"duty-1"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),warden,headers);
 assert.equal(response.status,409);
 assert.equal(DB.calls.some(call=>call.sql.includes("SET status='completed'")||call.sql.includes("experience=experience+?")),false);
});


test("completed training duty creates a time-limited guild XP effect and applies an existing bonus",async()=>{
 const DB=db({duty:{id:"duty-2",duty:"training",status:"assigned",due_at:null},activeGuildBonus:20});
 const request=new Request("https://game.test/api/v3/guilds/duties/complete",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({dutyId:"duty-2"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),warden,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.duty.baseXpAwarded,50);
 assert.equal(data.duty.xpBonus,10);
 assert.equal(data.duty.xpAwarded,60);
 assert.equal(data.effect.type,"guild_xp_bonus");
 assert.equal(data.effect.value,10);
 assert.equal(data.effect.durationMs,86400000);
 assert.ok(DB.calls.some(call=>call.sql.includes("INSERT OR IGNORE INTO v3_guild_duty_effects")));
});

test("supplies duty creates a workshop XP effect instead of a guild XP effect",async()=>{
 const DB=db({duty:{id:"duty-3",duty:"supplies",status:"assigned",due_at:null}});
 const request=new Request("https://game.test/api/v3/guilds/duties/complete",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({dutyId:"duty-3"})});
 const response=await handleV3Guilds(request,{DB},new URL(request.url),warden,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.effect.type,"workshop_xp_bonus");
});

test("guild appointments preserve the founder as the only Guild Warden",()=>{
 const promoted=validateV3GuildRankAssignment({actorRank:"Guild Warden",targetUserId:"founder",founderUserId:"founder",enlistedRank:"Guild's Chief Sentinel",officerRank:"Guild Warden"});
 assert.equal(promoted.ok,true);
 const attempted=validateV3GuildRankAssignment({actorRank:"Guild Warden",targetUserId:"member-2",founderUserId:"founder",enlistedRank:"Master Sentinel",officerRank:"Guild Warden"});
 assert.equal(attempted.ok,false);
 assert.equal(attempted.status,409);
 assert.match(attempted.error,/formal leadership-transfer/);
});
test("only the four senior leaders can appoint officers and cannot appoint equal or higher ranks",()=>{
 const unauthorized=validateV3GuildRankAssignment({actorRank:"Company Commander",targetUserId:"member-2",founderUserId:"founder",enlistedRank:"Sentinel",officerRank:"Guild Nobel"});
 assert.equal(unauthorized.ok,false);
 assert.equal(unauthorized.status,403);
 const lateral=validateV3GuildRankAssignment({actorRank:"Guild Archon",targetUserId:"member-2",founderUserId:"founder",enlistedRank:"Sentinel",officerRank:"Guild Archon"});
 assert.equal(lateral.ok,false);
 assert.equal(lateral.status,403);
 const valid=validateV3GuildRankAssignment({actorRank:"Guild Archon",targetUserId:"member-2",founderUserId:"founder",enlistedRank:"Sentinel",officerRank:"Guild Nobel"});
 assert.equal(valid.ok,true);
});
test("guild rank appointment rejects unknown rank names",()=>{
 const result=validateV3GuildRankAssignment({actorRank:"Guild Warden",targetUserId:"member-2",founderUserId:"founder",enlistedRank:"Supreme Sentinel",officerRank:null});
 assert.equal(result.ok,false);
 assert.equal(result.status,400);
});
