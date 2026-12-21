import test from "node:test";
import assert from "node:assert/strict";
import { handleV3GuildTreasury } from "../worker/src/v3-guild-treasury-api.js";

const headers={};
const member={guild_id:"guild-1",officer_rank:"Guild Warden",name:"Concord",gold_balance:10000};
function request(path,body){return new Request("https://game.test"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
function db({pending={id:"withdraw-1",requested_by:"requester",amount:5000,required_approvals:2,status:"pending"},approvals=[{user_id:"officer-2"}],insertChanges=1,batchResults=[{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}]}={}){
 const calls=[];
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;if(sql.includes("FROM v3_guild_treasury_requests WHERE id=?"))return pending;return null;},async all(){calls.push({sql,args:q.args});if(sql.includes("FROM v3_guild_treasury_approvals"))return {results:approvals};return {results:[]};},async run(){calls.push({sql,args:q.args});return {meta:{changes:insertChanges}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return batchResults;}};
}
const user={id:"officer-1",username:"Officer"};
test("treasury blocks an officer from approving their own withdrawal",async()=>{
 const DB=db({pending:{id:"withdraw-1",requested_by:"officer-1",amount:5000,required_approvals:2,status:"pending"}});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 assert.equal(response.status,403);
 assert.match((await response.json()).error,/own withdrawal/);
 assert.equal(DB.calls.some(call=>call.sql.includes("INSERT OR IGNORE INTO v3_guild_treasury_approvals")),false);
});

test("treasury rejects duplicate officer approvals",async()=>{
 const DB=db({insertChanges:0});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 assert.equal(response.status,409);
 assert.match((await response.json()).error,/already approved/);
 assert.equal(DB.calls.some(call=>call.sql.includes("UPDATE v3_guilds SET gold_balance")),false);
});

test("a first independent approval does not release a two-approval withdrawal",async()=>{
 const DB=db({approvals:[{user_id:"officer-1"}]});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.status,"pending");
 assert.equal(data.approvalCount,1);
 assert.equal(data.requiredApprovals,2);
 assert.equal(DB.calls.some(call=>call.sql.includes("UPDATE v3_guilds SET gold_balance")),false);
});

test("treasury rejects an approved request when the guild cannot cover it and never credits the requester",async()=>{
 const DB=db({approvals:[{user_id:"officer-1"},{user_id:"officer-2"}],batchResults:[{meta:{changes:1}},{meta:{changes:0}},{meta:{changes:0}},{meta:{changes:0}},{meta:{changes:0}}]});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 assert.equal(response.status,409);
 assert.match((await response.json()).error,/does not have enough gold/);
 assert.equal(DB.calls.some(call=>call.sql.includes("UPDATE v3_player_wallets SET gold=gold+?")),true);
 assert.equal(DB.calls.some(call=>call.sql.includes("UPDATE v3_guild_treasury_requests SET status='rejected'")),true);
});

test("treasury withdrawal settlement credits only the original requester after the required approvals",async()=>{
 const DB=db({approvals:[{user_id:"officer-1"},{user_id:"officer-2"}]});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.status,"approved");
 assert.equal(data.withdrawn,5000);
 assert.equal(data.recipientUserId,"requester");
 const credit=DB.calls.find(call=>call.sql.includes("UPDATE v3_player_wallets SET gold=gold+?"));
 assert.equal(credit.args[0],5000);
 assert.equal(credit.args[2],"requester");
 assert.match(credit.args[3],/^treasury-/);
});
