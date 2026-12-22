import test from "node:test";
import assert from "node:assert/strict";
import { handleV3GuildTreasury } from "../worker/src/v3-guild-treasury-api.js";

const headers={};
const member={guild_id:"guild-1",officer_rank:"Guild Warden",name:"Concord",gold_balance:10000};
function request(path,body){return new Request("https://game.test"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
function db({pending={id:"withdraw-1",requested_by:"requester",amount:5000,required_approvals:2,status:"pending"},approvals=[{user_id:"officer-2"}],insertChanges=1,batchResults=[{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}]}={}){
 const calls=[];
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){calls.push({sql,args:q.args});if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;if(sql.includes("SELECT approval_count,required_approvals,status FROM v3_guild_treasury_requests"))return {approval_count:approvals.length,required_approvals:Number(pending?.required_approvals)||2,status:pending?.status||"pending"};if(sql.includes("FROM v3_guild_treasury_requests WHERE id=?"))return pending;return null;},async all(){calls.push({sql,args:q.args});return {results:[]};},async run(){calls.push({sql,args:q.args});return {meta:{changes:insertChanges}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));return batchResults;}};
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
 const statusUpdate=DB.calls.find(call=>call.sql.includes("UPDATE v3_guild_treasury_requests SET status=CASE"));
 assert.ok(statusUpdate);
 assert.match(statusUpdate.sql,/EXISTS\(SELECT 1 FROM v3_guilds WHERE id=\? AND gold_balance>=\?\)/);
 const treasuryDebit=DB.calls.find(call=>call.sql.includes("UPDATE v3_guilds SET gold_balance=gold_balance-?"));
 assert.match(treasuryDebit.sql,/EXISTS\(SELECT 1 FROM v3_guild_treasury_requests WHERE id=\? AND status='approved'\)/);
 const credit=DB.calls.find(call=>call.sql.includes("UPDATE v3_player_wallets SET gold=gold+?"));
 assert.match(credit.sql,/EXISTS\(SELECT 1 FROM v3_guild_treasury_log/);
 assert.equal(DB.calls.some(call=>call.sql.includes("UPDATE v3_guild_treasury_requests SET status='rejected'")),false);
});

test("treasury withdrawal settlement credits only the original requester after the required approvals",async()=>{
 const DB=db({approvals:[{user_id:"officer-1"},{user_id:"officer-2"}]});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.status,"approved");
 assert.equal(data.withdrawn,5000);
 assert.equal(data.recipientUserId,"requester");
 const countUpdate=DB.calls.find(call=>call.sql.includes("SET approval_count=(SELECT COUNT(*) FROM v3_guild_treasury_approvals"));
 assert.ok(countUpdate);
 assert.deepEqual(countUpdate.args,["withdraw-1","withdraw-1","guild-1"]);
 const ledger=DB.calls.find(call=>call.sql.includes("INSERT INTO v3_guild_treasury_log"));
 assert.match(ledger.sql,/json_group_array\(user_id\)/);
 const credit=DB.calls.find(call=>call.sql.includes("UPDATE v3_player_wallets SET gold=gold+?"));
 assert.equal(credit.args[0],5000);
 assert.equal(credit.args[2],"requester");
 assert.match(credit.args[3],/^treasury-/);
});

test("treasury deposit requires a replay key and a retry returns the original debit",async()=>{
 let batches=0;
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
   if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;
   if(sql.includes("FROM v3_guild_treasury_log")&&sql.includes("request_key=?"))return {amount:500};
   return null;
  },async run(){return {meta:{changes:1}};}};return q;},
  async batch(){batches++;return [{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}];}
 };
 const invalid=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/deposit",{amount:500}),{DB},new URL("https://game.test/api/v3/guilds/treasury/deposit"),user,headers);
 assert.equal(invalid.status,400);
 const replay=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/deposit",{amount:500,requestId:"deposit_retry_001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/deposit"),user,headers);
 const data=await replay.json();
 assert.equal(replay.status,200);
 assert.equal(data.alreadyDeposited,true);
 assert.equal(data.deposited,500);
 assert.equal(batches,0);
});

test("new treasury deposits atomically guard and record the idempotency key",async()=>{
 const statements=[];
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;return null;},async run(){return {meta:{changes:1}};}};return q;},
  async batch(items){statements.push(...items.map(item=>({sql:item.sql,args:item.args})));return [{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}},{meta:{changes:1}}];}
 };
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/deposit",{amount:500,requestId:"deposit_new_0001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/deposit"),user,headers);
 assert.equal(response.status,201);
 assert.match(statements[1].sql,/NOT EXISTS\(SELECT 1 FROM v3_guild_treasury_log/);
 assert.match(statements[1].sql,/EXISTS\(SELECT 1 FROM v3_guild_members WHERE user_id=\? AND guild_id=\?/);
 assert.deepEqual(statements[1].args.slice(7),["officer-1","guild-1"]);
 assert.match(statements[3].sql,/request_key/);
 assert.equal(statements[3].args[5],"deposit_new_0001");
});

test("withdrawal request retries reuse the original request instead of creating duplicates",async()=>{
 let inserts=0;
 const existing={id:"withdraw-original",amount:750,status:"pending",required_approvals:1};
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;
  if(sql.includes("FROM v3_guild_treasury_requests WHERE guild_id=? AND requested_by=? AND request_key=?"))return existing;
  return null;
 },async run(){inserts++;return {meta:{changes:1}};}};return q;}};
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/withdraw-request",{amount:750,requestId:"withdraw_retry_01"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/withdraw-request"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyRequested,true);
 assert.equal(data.request.id,"withdraw-original");
 assert.equal(inserts,0);
});

test("new withdrawal requests persist their idempotency key",async()=>{
 const statements=[];
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;return null;},async run(){statements.push({sql,args:q.args});return {meta:{changes:1}};}};return q;}};
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/withdraw-request",{amount:1500,requestId:"withdraw_new_001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/withdraw-request"),user,headers);
 const data=await response.json();
 assert.equal(response.status,201);
 assert.equal(data.request.requiredApprovals,2);
 assert.match(statements[0].sql,/request_key/);
 assert.match(statements[0].sql,/INSERT OR IGNORE INTO v3_guild_treasury_requests.*SELECT/);
 assert.match(statements[0].sql,/FROM v3_guild_members WHERE guild_id=\? AND user_id=\? AND officer_rank IN/);
 assert.equal(statements[0].args[6],"withdraw_new_001");
 assert.deepEqual(statements[0].args.slice(7),["guild-1","officer-1"]);
});


test("treasury approval atomically rechecks current officer membership and pending request status",async()=>{
 const DB=db({approvals:[{user_id:"officer-1"},{user_id:"officer-2"}]});
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/approve",{requestId:"withdraw-1"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/approve"),user,headers);
 assert.equal(response.status,200);
 const approval=DB.calls.find(call=>call.sql.includes("INSERT OR IGNORE INTO v3_guild_treasury_approvals"));
 assert.ok(approval);
 assert.match(approval.sql,/INSERT OR IGNORE INTO v3_guild_treasury_approvals\(request_id,user_id,approved_at\) SELECT \?,\?,\?/);
 assert.match(approval.sql,/FROM v3_guild_members WHERE guild_id=\? AND user_id=\? AND officer_rank IN/);
 assert.match(approval.sql,/FROM v3_guild_treasury_requests WHERE id=\? AND guild_id=\? AND status='pending' AND requested_by<>\?/);
 assert.deepEqual(approval.args.slice(0,2),["withdraw-1","officer-1"]);
 assert.deepEqual(approval.args.slice(3),["guild-1","officer-1","withdraw-1","guild-1","officer-1"]);
});


test("treasury deposit request keys reject reuse with a different amount",async()=>{
 let batches=0;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;if(sql.includes("FROM v3_guild_treasury_log")&&sql.includes("request_key=?"))return {amount:500};return null;},async run(){return {meta:{changes:1}};}};return q;},async batch(){batches++;return [];}};
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/deposit",{amount:250,requestId:"deposit_amount_001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/deposit"),user,headers);
 assert.equal(response.status,409);
 assert.equal(batches,0);
});

test("concurrent treasury deposit retries replay the stored amount",async()=>{
 const priorSequence=[null,{amount:500}];let reads=0;let batches=0;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;if(sql.includes("FROM v3_guild_treasury_log")&&sql.includes("request_key=?"))return priorSequence[reads++]||null;return null;},async run(){return {meta:{changes:1}};}};return q;},async batch(){batches++;return [{meta:{changes:1}},{meta:{changes:0}},{meta:{changes:0}},{meta:{changes:0}}];}};
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/deposit",{amount:500,requestId:"deposit_race_001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/deposit"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyDeposited,true);
 assert.equal(data.deposited,500);
 assert.equal(batches,1);
});

test("treasury withdrawal request keys reject reuse with a different amount",async()=>{
 let inserts=0;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;if(sql.includes("FROM v3_guild_treasury_requests WHERE guild_id=? AND requested_by=? AND request_key=?"))return {id:"withdraw-original",amount:750,status:"pending",required_approvals:1};return null;},async run(){inserts++;return {meta:{changes:1}};}};return q;}};
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/withdraw-request",{amount:500,requestId:"withdraw_amount_001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/withdraw-request"),user,headers);
 assert.equal(response.status,409);
 assert.equal(inserts,0);
});

test("concurrent treasury withdrawal retries replay the original request",async()=>{
 const priorSequence=[null,{id:"withdraw-original",amount:750,status:"pending",required_approvals:1}];let reads=0;let inserts=0;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return member;if(sql.includes("FROM v3_guild_treasury_requests WHERE guild_id=? AND requested_by=? AND request_key=?"))return priorSequence[reads++]||null;return null;},async run(){inserts++;return {meta:{changes:0}};}};return q;}};
 const response=await handleV3GuildTreasury(request("/api/v3/guilds/treasury/withdraw-request",{amount:750,requestId:"withdraw_race_001"}),{DB},new URL("https://game.test/api/v3/guilds/treasury/withdraw-request"),user,headers);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyRequested,true);
 assert.equal(data.request.id,"withdraw-original");
 assert.equal(inserts,1);
});
