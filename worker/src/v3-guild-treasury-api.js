const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const officerRanks=new Set(["Commander Junior Grade","Commander","Commander Senior Grade","Chief Commander","Assistant Company Commander","Company Commander","Guild High Commander","Guild Nobel","Guild Archon","Guild Warden"]);
const amountValue=value=>Number.isSafeInteger(Number(value))?Number(value):0;
async function membership(env,userId){return env.DB.prepare("SELECT m.guild_id,m.officer_rank,g.name,g.gold_balance FROM v3_guild_members m JOIN v3_guilds g ON g.id=m.guild_id WHERE m.user_id=?").bind(userId).first();}
export async function handleV3GuildTreasury(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/guilds/treasury","/api/v3/guilds/treasury/deposit","/api/v3/guilds/treasury/withdraw-request","/api/v3/guilds/treasury/approve"].includes(path))return null;
 const mine=await membership(env,user.id);
 if(!mine)return json({error:"You must belong to a guild to use its treasury."},403,headers);
 if(request.method==="GET"&&path==="/api/v3/guilds/treasury"){
  const [wallet,requests,ledger]=await Promise.all([
   env.DB.prepare("SELECT gold FROM v3_player_wallets WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT id,requested_by,amount,status,approval_count,required_approvals,created_at,completed_at FROM v3_guild_treasury_requests WHERE guild_id=? ORDER BY created_at DESC LIMIT 50").bind(mine.guild_id).all(),
   env.DB.prepare("SELECT id,actor_user_id,action,amount,created_at FROM v3_guild_treasury_log WHERE guild_id=? ORDER BY created_at DESC LIMIT 50").bind(mine.guild_id).all()
  ]);
  return json({ok:true,guild:{id:mine.guild_id,name:mine.name,goldBalance:Number(mine.gold_balance)||0},playerGold:Number(wallet?.gold)||0,canManage:officerRanks.has(mine.officer_rank),requests:requests.results||[],ledger:ledger.results||[]},200,headers);
 }
 if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
 const body=await request.json().catch(()=>({}));
 if(path==="/api/v3/guilds/treasury/deposit"){
  const amount=amountValue(body?.amount);
  if(amount<1||amount>1000000)return json({error:"Enter a whole-number deposit between 1 and 1,000,000 gold."},400,headers);
  const now=Date.now(),logId="treasury-"+crypto.randomUUID();
  const result=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_player_wallets(user_id,gold,updated_at) VALUES(?,0,?)").bind(user.id,now),
   env.DB.prepare("UPDATE v3_player_wallets SET gold=gold-?,updated_at=? WHERE user_id=? AND gold>=?").bind(amount,now,user.id,amount),
   env.DB.prepare("UPDATE v3_guilds SET gold_balance=gold_balance+? WHERE id=? AND changes()=1").bind(amount,mine.guild_id),
   env.DB.prepare("INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at) SELECT ?,?,?, 'deposit',?,'[]',? WHERE changes()=1").bind(logId,mine.guild_id,user.id,amount,now)
  ]);
  if(!result[1]?.meta?.changes)return json({error:"You do not have enough personal gold to make that deposit."},409,headers);
  if(!result[2]?.meta?.changes)return json({error:"The guild treasury could not be credited. No deposit was completed."},409,headers);
  return json({ok:true,deposited:amount},201,headers);
 }
 if(!officerRanks.has(mine.officer_rank))return json({error:"Only guild officers may request or approve treasury withdrawals."},403,headers);
 if(path==="/api/v3/guilds/treasury/withdraw-request"){
  const amount=amountValue(body?.amount);
  if(amount<1||amount>1000000)return json({error:"Enter a whole-number withdrawal between 1 and 1,000,000 gold."},400,headers);
  const id="withdraw-"+crypto.randomUUID(),now=Date.now(),required=amount>=1000?2:1;
  await env.DB.prepare("INSERT INTO v3_guild_treasury_requests(id,guild_id,requested_by,amount,status,approval_count,required_approvals,created_at) VALUES(?,?,?,?,'pending',0,?,?)").bind(id,mine.guild_id,user.id,amount,required,now).run();
  return json({ok:true,request:{id,amount,status:"pending",requiredApprovals:required}},201,headers);
 }
 if(path==="/api/v3/guilds/treasury/approve"){
  const requestId=String(body?.requestId||"");
  if(!requestId)return json({error:"Choose a withdrawal request to approve."},400,headers);
  const pending=await env.DB.prepare("SELECT id,requested_by,amount,required_approvals,status FROM v3_guild_treasury_requests WHERE id=? AND guild_id=?").bind(requestId,mine.guild_id).first();
  if(!pending)return json({error:"Withdrawal request not found."},404,headers);
  if(pending.status!=="pending")return json({error:"This withdrawal request is no longer pending."},409,headers);
  if(pending.requested_by===user.id)return json({error:"You cannot approve your own withdrawal request."},403,headers);
  const now=Date.now();
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO v3_guild_treasury_approvals(request_id,user_id,approved_at) VALUES(?,?,?)").bind(requestId,user.id,now).run();
  if(!inserted?.meta?.changes)return json({error:"You have already approved this request."},409,headers);
  const approvals=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_treasury_approvals WHERE request_id=?").bind(requestId).first();
  const count=Number(approvals?.count)||0;
  await env.DB.prepare("UPDATE v3_guild_treasury_requests SET approval_count=? WHERE id=? AND status='pending'").bind(count,requestId).run();
  if(count<Number(pending.required_approvals))return json({ok:true,status:"pending",approvalCount:count,requiredApprovals:Number(pending.required_approvals)},200,headers);
  const logId="treasury-"+crypto.randomUUID();
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_guild_treasury_requests SET status='approved',completed_at=? WHERE id=? AND status='pending' AND approval_count>=required_approvals").bind(now,requestId),
   env.DB.prepare("UPDATE v3_guilds SET gold_balance=gold_balance-? WHERE id=? AND gold_balance>=? AND changes()=1").bind(pending.amount,mine.guild_id,pending.amount),
   env.DB.prepare("INSERT OR IGNORE INTO v3_player_wallets(user_id,gold,updated_at) SELECT ?,0,? WHERE changes()=1").bind(pending.requested_by,now),
   env.DB.prepare("UPDATE v3_player_wallets SET gold=gold+?,updated_at=? WHERE user_id=? AND EXISTS(SELECT 1 FROM v3_guild_treasury_requests WHERE id=? AND status='approved') AND EXISTS(SELECT 1 FROM v3_guilds WHERE id=? AND gold_balance>=0)").bind(pending.amount,now,pending.requested_by,requestId,mine.guild_id),
   env.DB.prepare("INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at) SELECT ?,?,?, 'withdrawal',?,?,? WHERE EXISTS(SELECT 1 FROM v3_guild_treasury_requests WHERE id=? AND status='approved')").bind(logId,mine.guild_id,user.id,pending.amount,JSON.stringify([user.id]),now,requestId)
  ]);
  if(!result[0]?.meta?.changes)return json({error:"The withdrawal request could not be finalized."},409,headers);
  if(!result[1]?.meta?.changes){
   await env.DB.prepare("UPDATE v3_guild_treasury_requests SET status='rejected',completed_at=? WHERE id=? AND status='approved'").bind(now,requestId).run();
   return json({error:"The guild treasury does not have enough gold. The request was rejected."},409,headers);
  }
  return json({ok:true,status:"approved",withdrawn:Number(pending.amount),recipientUserId:pending.requested_by},200,headers);
 }
 return json({error:"Unknown treasury action."},404,headers);
}
