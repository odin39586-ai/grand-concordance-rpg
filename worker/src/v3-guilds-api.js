import { V3_GUILD_ENLISTED_RANKS, V3_GUILD_OFFICER_RANKS, getV3GuildPositionCaps, validateV3GuildDutyAssignment, getV3GuildInactivitySuccessor, V3_GUILD_WARDEN_INACTIVITY_MS, V3_GUILD_SUCCESSOR_ACTIVITY_MS } from "./v3-guilds.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const namePattern=/^[A-Za-z0-9][A-Za-z0-9 '-]{1,22}[A-Za-z0-9]$/;
const officerRanks=new Set(V3_GUILD_OFFICER_RANKS);
const leadershipRanks=new Set(["Guild High Commander","Guild Nobel","Guild Archon","Guild Warden"]);
const DEFAULT_GUILD_CREATION_GOLD_COST=1000;
async function membership(env,userId){
 return env.DB.prepare("SELECT m.guild_id,m.enlisted_rank,m.officer_rank,m.joined_at,g.name,g.level,g.experience,g.gold_balance,g.founder_user_id FROM v3_guild_members m JOIN v3_guilds g ON g.id=m.guild_id WHERE m.user_id=?").bind(userId).first();
}
async function applyGuildInactivitySuccession(env,guildId,now){
 const warden=await env.DB.prepare("SELECT user_id,last_active_at FROM v3_guild_members WHERE guild_id=? AND officer_rank='Guild Warden'").bind(guildId).first();
 if(!warden)return null;
 const candidates=await env.DB.prepare("SELECT user_id,officer_rank,enlisted_rank,last_active_at FROM v3_guild_members WHERE guild_id=? AND officer_rank IN ('Guild High Commander','Guild Nobel','Guild Archon') AND last_active_at>=?").bind(guildId,now-V3_GUILD_SUCCESSOR_ACTIVITY_MS).all();
 const decision=getV3GuildInactivitySuccessor({warden:{userId:warden.user_id,lastActiveAt:Number(warden.last_active_at)||0},candidates:(candidates.results||[]).map(row=>({userId:row.user_id,officerRank:row.officer_rank,enlistedRank:row.enlisted_rank,lastActiveAt:Number(row.last_active_at)||0})),now});
 if(!decision)return null;
 const batch=await env.DB.batch([
  env.DB.prepare("UPDATE v3_guilds SET founder_user_id=? WHERE id=? AND founder_user_id=? AND EXISTS(SELECT 1 FROM v3_guild_members WHERE guild_id=? AND user_id=? AND officer_rank=? AND last_active_at>=?) AND EXISTS(SELECT 1 FROM v3_guild_members WHERE guild_id=? AND user_id=? AND officer_rank='Guild Warden' AND last_active_at<=?)").bind(decision.newWardenUserId,guildId,decision.previousWardenUserId,guildId,decision.newWardenUserId,decision.successorOfficerRank,now-V3_GUILD_SUCCESSOR_ACTIVITY_MS,guildId,decision.previousWardenUserId,now-V3_GUILD_WARDEN_INACTIVITY_MS),
  env.DB.prepare("UPDATE v3_guild_members SET officer_rank=CASE WHEN user_id=? THEN 'Guild Warden' ELSE ? END,enlisted_rank=CASE WHEN user_id=? THEN 'Guild''s Chief Sentinel' ELSE ? END WHERE guild_id=? AND user_id IN (?,?) AND changes()=1").bind(decision.newWardenUserId,decision.successorOfficerRank,decision.newWardenUserId,decision.successorEnlistedRank,guildId,decision.newWardenUserId,decision.previousWardenUserId),
  env.DB.prepare("INSERT INTO v3_guild_leadership_history(id,guild_id,previous_warden_user_id,new_warden_user_id,reason,created_at) SELECT ?,?,?,?,'inactivity',? WHERE changes()=2").bind("guild-succession-"+crypto.randomUUID(),guildId,decision.previousWardenUserId,decision.newWardenUserId,now)
 ]);
 return batch[0]?.meta?.changes&&batch[1]?.meta?.changes===2&&batch[2]?.meta?.changes?decision:null;
}
export async function handleV3Guilds(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/guilds","/api/v3/guilds/mine","/api/v3/guilds/create","/api/v3/guilds/join","/api/v3/guilds/leave","/api/v3/guilds/leadership/transfer","/api/v3/guilds/member/rank","/api/v3/guilds/duties","/api/v3/guilds/duties/complete","/api/v3/guilds/invitations","/api/v3/guilds/invite","/api/v3/guilds/invitations/respond","/api/v3/guilds/alliance","/api/v3/guilds/alliance/propose","/api/v3/guilds/alliance/respond","/api/v3/guilds/workshop","/api/v3/guilds/workshop/contribute","/api/v3/guilds/messages","/api/v3/guilds/messages/send"].includes(path))return null;
 const activeMembership=await membership(env,user.id);
 if(activeMembership){const now=Date.now(),activityUpdate=env.DB.prepare("UPDATE v3_guild_members SET last_active_at=? WHERE guild_id=? AND user_id=?").bind(now,activeMembership.guild_id,user.id);if(typeof activityUpdate.run==="function")await activityUpdate.run();await applyGuildInactivitySuccession(env,activeMembership.guild_id,now);}
 if(request.method==="GET"&&path==="/api/v3/guilds"){
  const rows=await env.DB.prepare("SELECT g.id,g.name,g.level,g.created_at,COUNT(m.user_id) AS member_count FROM v3_guilds g LEFT JOIN v3_guild_members m ON m.guild_id=g.id GROUP BY g.id ORDER BY g.level DESC,g.name LIMIT 100").all();
  const mine=await membership(env,user.id);
  return json({ok:true,guildCreationCost:Math.min(1000000,Math.max(1000,Math.floor(Number(env.GUILD_CREATION_GOLD_COST)||DEFAULT_GUILD_CREATION_GOLD_COST))),mine:mine?{guildId:mine.guild_id,name:mine.name,enlistedRank:mine.enlisted_rank,officerRank:mine.officer_rank}:null,guilds:rows.results||[]},200,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/guilds/mine"){
  const mine=await membership(env,user.id);
  if(!mine)return json({ok:true,guild:null,members:[],duties:[]},200,headers);
  const [members,duties,leadershipHistory,dutyEffects]=await Promise.all([
   env.DB.prepare("SELECT m.user_id,u.username,m.enlisted_rank,m.officer_rank,m.joined_at,m.last_active_at FROM v3_guild_members m JOIN users u ON u.id=m.user_id WHERE m.guild_id=? ORDER BY CASE WHEN m.officer_rank='Guild Warden' THEN 0 ELSE 1 END,m.joined_at").bind(mine.guild_id).all(),
   env.DB.prepare("SELECT id,assigned_to,assigned_by,duty,status,due_at,created_at FROM v3_guild_duties WHERE guild_id=? ORDER BY created_at DESC LIMIT 100").bind(mine.guild_id).all(),
   env.DB.prepare("SELECT previous_warden_user_id,new_warden_user_id,reason,created_at FROM v3_guild_leadership_history WHERE guild_id=? ORDER BY created_at DESC LIMIT 20").bind(mine.guild_id).all(),
   env.DB.prepare("SELECT duty_id,effect_type,effect_value,created_at,expires_at FROM v3_guild_duty_effects WHERE guild_id=? AND expires_at>? ORDER BY created_at DESC").bind(mine.guild_id,Date.now()).all()
  ]);
  return json({ok:true,guild:{id:mine.guild_id,name:mine.name,level:Number(mine.level)||1,experience:Number(mine.experience)||0,goldBalance:Number(mine.gold_balance)||0,memberCount:(members.results||[]).length,myRanks:{enlisted:mine.enlisted_rank,officer:mine.officer_rank}},members:members.results||[],duties:duties.results||[],activeDutyEffects:dutyEffects.results||[],leadershipHistory:leadershipHistory.results||[]},200,headers);
 }

 if(request.method==="GET"&&path==="/api/v3/guilds/invitations"){
  const rows=await env.DB.prepare("SELECT i.id,i.guild_id,g.name,i.inviter_user_id,u.username AS inviter_name,i.created_at,i.expires_at FROM v3_guild_invitations i JOIN v3_guilds g ON g.id=i.guild_id JOIN users u ON u.id=i.inviter_user_id WHERE i.invitee_user_id=? AND i.status='pending' AND i.expires_at>? ORDER BY i.created_at DESC LIMIT 50").bind(user.id,Date.now()).all();
  return json({ok:true,invitations:rows.results||[]},200,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/guilds/workshop"){
  const mine=await membership(env,user.id);
  if(!mine)return json({error:"Join a guild to use its workshop."},403,headers);
  await env.DB.prepare("INSERT OR IGNORE INTO v3_guild_workshops(guild_id,updated_at) VALUES(?,?)").bind(mine.guild_id,Date.now()).run();
  const [workshop,contributions]=await Promise.all([
   env.DB.prepare("SELECT level,experience,updated_at FROM v3_guild_workshops WHERE guild_id=?").bind(mine.guild_id).first(),
   env.DB.prepare("SELECT user_id,gold_amount,experience_awarded,created_at FROM v3_guild_workshop_contributions WHERE guild_id=? ORDER BY created_at DESC LIMIT 30").bind(mine.guild_id).all()
  ]);
  return json({ok:true,workshop:{level:Number(workshop?.level)||1,experience:Number(workshop?.experience)||0,nextLevelAt:(Number(workshop?.level)||1)*1000},contributions:contributions.results||[]},200,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/guilds/messages"){
  const mine=await membership(env,user.id);
  if(!mine)return json({error:"Join a guild to read guild chat."},403,headers);
  const rows=await env.DB.prepare("SELECT id,sender_user_id,sender_name,body,created_at FROM v3_guild_messages WHERE guild_id=? ORDER BY created_at DESC LIMIT 100").bind(mine.guild_id).all();
  return json({ok:true,messages:(rows.results||[]).reverse()},200,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/guilds/alliance"){
  const mine=await membership(env,user.id);
  if(!mine)return json({error:"Join a guild to view alliances."},403,headers);
  const rows=await env.DB.prepare("SELECT a.id,a.status,a.created_at,a.responded_at,a.proposed_by,CASE WHEN a.guild_a_id=? THEN b.id ELSE g.id END AS other_guild_id,CASE WHEN a.guild_a_id=? THEN b.name ELSE g.name END AS other_guild_name FROM v3_guild_alliances a JOIN v3_guilds g ON g.id=a.guild_a_id JOIN v3_guilds b ON b.id=a.guild_b_id WHERE (a.guild_a_id=? OR a.guild_b_id=?) AND a.status IN ('pending','active') ORDER BY a.created_at DESC").bind(mine.guild_id,mine.guild_id,mine.guild_id,mine.guild_id).all();
  return json({ok:true,alliances:rows.results||[]},200,headers);
 }
 if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
 const body=await request.json().catch(()=>({}));
 if(path==="/api/v3/guilds/create"){
  const guildCreationGoldCost=Math.min(1000000,Math.max(1000,Math.floor(Number(env.GUILD_CREATION_GOLD_COST)||DEFAULT_GUILD_CREATION_GOLD_COST)));
  const name=String(body?.name||"").trim().replace(/\s+/g," ");
  if(!namePattern.test(name))return json({error:"Guild names must be 3–24 characters and use letters, numbers, spaces, apostrophes or hyphens."},400,headers);
  if(await membership(env,user.id))return json({error:"Leave your current guild before founding another."},409,headers);
  const duplicate=await env.DB.prepare("SELECT id FROM v3_guilds WHERE lower(name)=lower(?)").bind(name).first();
  if(duplicate)return json({error:"A guild with that name already exists."},409,headers);
  const id="guild-"+crypto.randomUUID(),now=Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO v3_player_wallets(user_id,gold,updated_at) VALUES(?,0,?)").bind(user.id,now).run();
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_player_wallets SET gold=gold-?,updated_at=? WHERE user_id=? AND gold>=? AND NOT EXISTS(SELECT 1 FROM v3_guild_members WHERE user_id=?) AND NOT EXISTS(SELECT 1 FROM v3_guilds WHERE lower(name)=lower(?))").bind(guildCreationGoldCost,now,user.id,guildCreationGoldCost,user.id,name),
   env.DB.prepare("INSERT OR IGNORE INTO v3_guilds(id,name,founder_user_id,level,gold_balance,created_at) SELECT ?,?,?,1,0,? WHERE changes()=1").bind(id,name,user.id,now),
   env.DB.prepare("INSERT INTO v3_guild_members(guild_id,user_id,enlisted_rank,officer_rank,joined_at,last_active_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(id,user.id,"Guild's Chief Sentinel","Guild Warden",now,now)
  ]);
  if(!result[0]?.meta?.changes){
   const racedName=await env.DB.prepare("SELECT id FROM v3_guilds WHERE lower(name)=lower(?)").bind(name).first();
   return json({error:racedName?"A guild with that name already exists.":`Founding a guild costs ${guildCreationGoldCost.toLocaleString()} Gold. Earn or save enough Gold before founding one.`},409,headers);
  }
  if(!result[1]?.meta?.changes||!result[2]?.meta?.changes)return json({error:"Guild creation could not be completed. Refresh and check your guild and Gold balance."},409,headers);
  return json({ok:true,goldSpent:guildCreationGoldCost,guild:{id,name,level:1,memberCount:1,myRanks:{enlisted:"Guild's Chief Sentinel",officer:"Guild Warden"}}},201,headers);
 }
 if(path==="/api/v3/guilds/join"){
  const guildId=String(body?.guildId||"");
  if(!guildId)return json({error:"Choose a guild to join."},400,headers);
  if(await membership(env,user.id))return json({error:"You already belong to a guild."},409,headers);
  const guild=await env.DB.prepare("SELECT id,name,level FROM v3_guilds WHERE id=?").bind(guildId).first();
  if(!guild)return json({error:"Guild not found."},404,headers);
  const count=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_members WHERE guild_id=?").bind(guildId).first();
  const capacity=Math.max(20,(Number(guild.level)||1)*20);
  if((Number(count?.count)||0)>=capacity)return json({error:"This guild has reached its current member capacity."},409,headers);
  const now=Date.now();
  const result=await env.DB.prepare("INSERT OR IGNORE INTO v3_guild_members(guild_id,user_id,enlisted_rank,officer_rank,joined_at,last_active_at) SELECT ?,?,'Entry Men',NULL,?,? WHERE NOT EXISTS(SELECT 1 FROM v3_guild_members WHERE user_id=?) AND EXISTS(SELECT 1 FROM v3_guilds g WHERE g.id=? AND (SELECT COUNT(*) FROM v3_guild_members m WHERE m.guild_id=g.id)<MAX(20,COALESCE(g.level,1)*20))").bind(guildId,user.id,now,now,user.id,guildId).run();
  if(!result?.meta?.changes)return json({error:"You could not join this guild. Its capacity may have filled or your membership may have changed. Refresh and try again."},409,headers);
  return json({ok:true,guildId,name:guild.name,enlistedRank:"Entry Men"},201,headers);
 }
 if(path==="/api/v3/guilds/invitations/respond"){
  const inviteId=String(body?.invitationId||""),decision=String(body?.decision||"");
  if(!inviteId||!["accept","decline"].includes(decision))return json({error:"Choose an invitation and accept or decline it."},400,headers);
  const invite=await env.DB.prepare("SELECT i.id,i.guild_id,i.status,i.expires_at,g.name,g.level FROM v3_guild_invitations i JOIN v3_guilds g ON g.id=i.guild_id WHERE i.id=? AND i.invitee_user_id=?").bind(inviteId,user.id).first();
  if(!invite)return json({error:"Invitation not found."},404,headers);
  if(invite.status!=="pending"||Number(invite.expires_at)<=Date.now())return json({error:"This invitation has expired or is no longer pending."},409,headers);
  if(decision==="decline"){
   const declined=await env.DB.prepare("UPDATE v3_guild_invitations SET status='declined',responded_at=? WHERE id=? AND invitee_user_id=? AND status='pending'").bind(Date.now(),inviteId,user.id).run();
   return json({ok:Boolean(declined?.meta?.changes),status:"declined"},200,headers);
  }
  if(await membership(env,user.id))return json({error:"Leave your current guild before accepting an invitation."},409,headers);
  const count=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_members WHERE guild_id=?").bind(invite.guild_id).first();
  if((Number(count?.count)||0)>=Math.max(20,(Number(invite.level)||1)*20))return json({error:"That guild has reached its member capacity."},409,headers);
  const now=Date.now();
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_guild_invitations SET status='accepted',responded_at=? WHERE id=? AND invitee_user_id=? AND status='pending' AND expires_at>? AND NOT EXISTS(SELECT 1 FROM v3_guild_members WHERE user_id=?) AND EXISTS(SELECT 1 FROM v3_guilds g WHERE g.id=v3_guild_invitations.guild_id AND (SELECT COUNT(*) FROM v3_guild_members m WHERE m.guild_id=g.id)<MAX(20,COALESCE(g.level,1)*20))").bind(now,inviteId,user.id,now,user.id),
   env.DB.prepare("INSERT INTO v3_guild_members(guild_id,user_id,enlisted_rank,officer_rank,joined_at,last_active_at) SELECT ?,?,'Entry Men',NULL,?,? WHERE changes()=1 AND NOT EXISTS(SELECT 1 FROM v3_guild_members WHERE user_id=?)").bind(invite.guild_id,user.id,now,now,user.id)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes)return json({error:"The invitation could not be accepted. Refresh and try again."},409,headers);
  return json({ok:true,status:"accepted",guildId:invite.guild_id,guildName:invite.name,enlistedRank:"Entry Men"},200,headers);
 }
 const mine=await membership(env,user.id);
 if(!mine)return json({error:"You must belong to a guild first."},403,headers);

 if(path==="/api/v3/guilds/invite"){
  if(!officerRanks.has(mine.officer_rank))return json({error:"Only guild officers may invite members."},403,headers);
  const targetInput=String(body?.userId||body?.username||"").trim();
  if(!targetInput||targetInput===user.id||targetInput.toLowerCase()===String(user.username||"").toLowerCase())return json({error:"Choose another player to invite."},400,headers);
  const target=await env.DB.prepare("SELECT id FROM users WHERE id=? OR username=? COLLATE NOCASE").bind(targetInput,targetInput).first();
  if(!target)return json({error:"Player not found."},404,headers);
  if(await membership(env,target.id))return json({error:"That player already belongs to a guild."},409,headers);
  const now=Date.now(),id="invite-"+crypto.randomUUID();
  const result=await env.DB.prepare("INSERT INTO v3_guild_invitations(id,guild_id,inviter_user_id,invitee_user_id,status,created_at,expires_at) VALUES(?,?,?,?,'pending',?,?)").bind(id,mine.guild_id,user.id,target.id,now,now+7*86400000).run();
  if(!result?.meta?.changes)return json({error:"An active invitation already exists for this player."},409,headers);
  return json({ok:true,invitation:{id,guildId:mine.guild_id,userId:target.id,expiresAt:now+7*86400000}},201,headers);
 }

 if(path==="/api/v3/guilds/alliance/propose"){
  if(mine.officer_rank!=="Guild Warden")return json({error:"Only the Guild Warden may propose an alliance."},403,headers);
  const targetId=String(body?.guildId||"");
  if(!targetId||targetId===mine.guild_id)return json({error:"Choose a different guild."},400,headers);
  const target=await env.DB.prepare("SELECT id,name FROM v3_guilds WHERE id=?").bind(targetId).first();
  if(!target)return json({error:"Target guild not found."},404,headers);
  const a=[mine.guild_id,targetId].sort(),id="alliance-"+crypto.randomUUID(),now=Date.now();
  const result=await env.DB.prepare("INSERT INTO v3_guild_alliances(id,guild_a_id,guild_b_id,proposed_by,status,created_at) VALUES(?,?,?,?,'pending',?)").bind(id,a[0],a[1],user.id,now).run();
  if(!result?.meta?.changes)return json({error:"An alliance already exists or is pending between these guilds."},409,headers);
  return json({ok:true,alliance:{id,targetGuildId:target.id,targetGuildName:target.name,status:"pending"}},201,headers);
 }
 if(path==="/api/v3/guilds/alliance/respond"){
  if(mine.officer_rank!=="Guild Warden")return json({error:"Only the Guild Warden may respond to alliance proposals."},403,headers);
  const id=String(body?.allianceId||""),decision=String(body?.decision||"");
  if(!id||!["accept","decline"].includes(decision))return json({error:"Choose an alliance proposal and accept or decline it."},400,headers);
  const row=await env.DB.prepare("SELECT id,guild_a_id,guild_b_id,proposed_by,status FROM v3_guild_alliances WHERE id=? AND (guild_a_id=? OR guild_b_id=?)").bind(id,mine.guild_id,mine.guild_id).first();
  if(!row||row.status!=="pending")return json({error:"Pending alliance proposal not found."},404,headers);
  const proposer=await membership(env,row.proposed_by);
  if(!proposer||proposer.guild_id===mine.guild_id)return json({error:"Only the other guild may respond to this alliance proposal."},403,headers);
  const next=decision==="accept"?"active":"declined";
  const updated=await env.DB.prepare("UPDATE v3_guild_alliances SET status=?,responded_at=? WHERE id=? AND status='pending' AND proposed_by<>?").bind(next,Date.now(),id,user.id).run();
  if(!updated?.meta?.changes)return json({error:"The alliance proposal could not be changed."},409,headers);
  return json({ok:true,status:next,allianceId:id},200,headers);
 }
 if(path==="/api/v3/guilds/workshop/contribute"){
  const amount=Number(body?.goldAmount),requestId=String(body?.requestId||"");
  if(!Number.isSafeInteger(amount)||amount<1||amount>100000||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Enter 1–100,000 gold and a unique contribution request ID."},400,headers);
  const priorContribution=async()=>env.DB.prepare("SELECT guild_id,user_id,gold_amount,experience_awarded FROM v3_guild_workshop_contributions WHERE request_id=?").bind(requestId).first();
  const replayContribution=prior=>!prior?null:prior.user_id!==user.id||prior.guild_id!==mine.guild_id||Number(prior.gold_amount)!==amount?json({error:"This workshop request ID was already used for a different account, guild or amount."},409,headers):json({ok:true,alreadyContributed:true,goldAmount:Number(prior.gold_amount),workshopXpAwarded:Number(prior.experience_awarded)},200,headers);
  const prior=replayContribution(await priorContribution());
  if(prior)return prior;
  const now=Date.now();
  const activeWorkshopBonus=await env.DB.prepare("SELECT COALESCE(SUM(effect_value),0) AS bonus_percent FROM v3_guild_duty_effects WHERE guild_id=? AND effect_type='workshop_xp_bonus' AND expires_at>?").bind(mine.guild_id,now).first();
  const workshopBonusPercent=Math.min(50,Math.max(0,Number(activeWorkshopBonus?.bonus_percent)||0));
  const workshopXpAwarded=amount+Math.floor(amount*workshopBonusPercent/100);
  await env.DB.prepare("INSERT OR IGNORE INTO v3_player_wallets(user_id,gold,updated_at) VALUES(?,0,?)").bind(user.id,now).run();
  await env.DB.prepare("INSERT OR IGNORE INTO v3_guild_workshops(guild_id,updated_at) VALUES(?,?)").bind(mine.guild_id,now).run();
  let result;
  try{
   result=await env.DB.batch([
    env.DB.prepare("UPDATE v3_player_wallets SET gold=gold-?,updated_at=? WHERE user_id=? AND gold>=? AND NOT EXISTS(SELECT 1 FROM v3_guild_workshop_contributions WHERE request_id=?) AND EXISTS(SELECT 1 FROM v3_guild_members WHERE user_id=? AND guild_id=?)").bind(amount,now,user.id,amount,requestId,user.id,mine.guild_id),
    env.DB.prepare("INSERT INTO v3_guild_workshop_contributions(request_id,guild_id,user_id,gold_amount,experience_awarded,created_at) SELECT ?,?,?,?, ?,? WHERE changes()=1").bind(requestId,mine.guild_id,user.id,amount,workshopXpAwarded,now),
    env.DB.prepare("UPDATE v3_guild_workshops SET experience=experience+?,level=MIN(10,1+CAST((experience+?)/1000 AS INTEGER)),updated_at=? WHERE guild_id=? AND changes()=1 AND EXISTS(SELECT 1 FROM v3_guild_workshop_contributions WHERE request_id=? AND guild_id=? AND user_id=?)").bind(workshopXpAwarded,workshopXpAwarded,now,mine.guild_id,requestId,mine.guild_id,user.id)
   ]);
  }catch(error){
   const replay=replayContribution(await priorContribution());
   if(replay)return replay;
   throw error;
  }
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes||!result[2]?.meta?.changes){
   const replay=replayContribution(await priorContribution());
   if(replay)return replay;
   return json({error:"You do not have enough personal gold or the contribution could not be recorded."},409,headers);
  }
  const workshop=await env.DB.prepare("SELECT level,experience FROM v3_guild_workshops WHERE guild_id=?").bind(mine.guild_id).first();
  return json({ok:true,goldContributed:amount,workshopXpAwarded,workshopBonusPercent,workshop:{level:Number(workshop?.level)||1,experience:Number(workshop?.experience)||0}},201,headers);
 }
 if(path==="/api/v3/guilds/messages/send"){
  const message=String(body?.message||"").trim();
  if(message.length<1||message.length>500||/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(message))return json({error:"Guild messages must be 1–500 readable characters."},400,headers);
  const now=Date.now(),recent=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_messages WHERE guild_id=? AND sender_user_id=? AND created_at>?").bind(mine.guild_id,user.id,now-60*60*1000).first();
  if((Number(recent?.count)||0)>=20)return json({error:"Guild chat is limited to 20 messages per hour."},429,headers);
  const id="message-"+crypto.randomUUID();
  await env.DB.prepare("INSERT INTO v3_guild_messages(id,guild_id,sender_user_id,sender_name,body,created_at) VALUES(?,?,?,?,?,?)").bind(id,mine.guild_id,user.id,String(user.username||"Member").slice(0,32),message,now).run();
  return json({ok:true,message:{id,senderName:String(user.username||"Member").slice(0,32),body:message,createdAt:now}},201,headers);
 }
 if(path==="/api/v3/guilds/duties/complete"){
  const dutyId=String(body?.dutyId||"");
  if(!dutyId)return json({error:"Choose a duty to complete."},400,headers);
  const duty=await env.DB.prepare("SELECT id,duty,status,due_at FROM v3_guild_duties WHERE id=? AND guild_id=? AND assigned_to=?").bind(dutyId,mine.guild_id,user.id).first();
  if(!duty)return json({error:"That duty is not assigned to your account."},404,headers);
  if(!["assigned","in-progress"].includes(duty.status))return json({error:"This duty is no longer available to complete."},409,headers);
  const now=Date.now(),baseXpReward=duty.due_at&&Number(duty.due_at)<now?25:50;
  const activeGuildBonus=await env.DB.prepare("SELECT COALESCE(SUM(effect_value),0) AS bonus_percent FROM v3_guild_duty_effects WHERE guild_id=? AND effect_type='guild_xp_bonus' AND expires_at>?").bind(mine.guild_id,now).first();
  const guildBonusPercent=Math.min(50,Math.max(0,Number(activeGuildBonus?.bonus_percent)||0));
  const xpBonus=Math.floor(baseXpReward*guildBonusPercent/100),xpReward=baseXpReward+xpBonus;
  const effectType=["supplies","crafting"].includes(String(duty.duty))?"workshop_xp_bonus":"guild_xp_bonus";
  const effect={type:effectType,value:10,durationMs:86400000,expiresAt:now+86400000};
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_guild_duties SET status='completed',completed_at=? WHERE id=? AND guild_id=? AND assigned_to=? AND status IN ('assigned','in-progress')").bind(now,dutyId,mine.guild_id,user.id),
   env.DB.prepare("UPDATE v3_guilds SET experience=experience+?,level=MIN(20,1+CAST((experience+?)/500 AS INTEGER)) WHERE id=? AND changes()=1").bind(xpReward,xpReward,mine.guild_id),
   env.DB.prepare("INSERT OR IGNORE INTO v3_guild_duty_effects(duty_id,guild_id,effect_type,effect_value,created_at,expires_at) SELECT ?,?,?,?, ?,? WHERE changes()=1").bind(dutyId,mine.guild_id,effectType,effect.value,now,effect.expiresAt)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes)return json({error:"The duty could not be completed. Refresh and try again."},409,headers);
  const guild=await env.DB.prepare("SELECT level,experience FROM v3_guilds WHERE id=?").bind(mine.guild_id).first();
  return json({ok:true,duty:{id:dutyId,status:"completed",completedAt:now,baseXpAwarded:baseXpReward,xpBonus,guildBonusPercent,xpAwarded:xpReward},effect:{...effect,expiresAt:effect.expiresAt},guild:{level:Number(guild?.level)||1,experience:Number(guild?.experience)||0,nextLevelAt:(Number(guild?.level)||1)*500}},200,headers);
 }
 if(path==="/api/v3/guilds/leave"){
  if(mine.founder_user_id===user.id)return json({error:"The Guild Warden must transfer leadership before leaving."},409,headers);
  const result=await env.DB.prepare("DELETE FROM v3_guild_members WHERE guild_id=? AND user_id=?").bind(mine.guild_id,user.id).run();
  return json({ok:Boolean(result?.meta?.changes),leftGuild:mine.name},200,headers);
 }
 if(path==="/api/v3/guilds/leadership/transfer"){
  if(mine.founder_user_id!==user.id||mine.officer_rank!=="Guild Warden")return json({error:"Only the current Guild Warden can transfer leadership."},403,headers);
  const targetId=String(body?.userId||"");
  if(!targetId||targetId===user.id)return json({error:"Choose another active guild member to receive leadership."},400,headers);
  const target=await env.DB.prepare("SELECT user_id,officer_rank,enlisted_rank FROM v3_guild_members WHERE guild_id=? AND user_id=?").bind(mine.guild_id,targetId).first();
  if(!target)return json({error:"The new Guild Warden must already be a member of your guild."},404,headers);
  const occupied=await env.DB.prepare("SELECT officer_rank FROM v3_guild_members WHERE guild_id=? AND user_id<>? AND officer_rank IS NOT NULL").bind(mine.guild_id,user.id).all();
  const usedRanks=new Set((occupied.results||[]).map(row=>row.officer_rank));
  const formerWardenRank=target.officer_rank||["Guild Archon","Guild Nobel","Guild High Commander","Company Commander","Assistant Company Commander","Chief Commander","Commander Senior Grade","Commander","Commander Junior Grade"].find(rank=>!usedRanks.has(rank))||null;
  const now=Date.now();
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_guilds SET founder_user_id=? WHERE id=? AND founder_user_id=? AND EXISTS(SELECT 1 FROM v3_guild_members WHERE guild_id=? AND user_id=?)").bind(targetId,mine.guild_id,user.id,mine.guild_id,targetId),
   env.DB.prepare("UPDATE v3_guild_members SET officer_rank='Guild Warden',enlisted_rank='Guild''s Chief Sentinel' WHERE guild_id=? AND user_id=? AND changes()=1").bind(mine.guild_id,targetId),
   env.DB.prepare("UPDATE v3_guild_members SET officer_rank=?,enlisted_rank=? WHERE guild_id=? AND user_id=? AND changes()=1").bind(formerWardenRank,target.enlisted_rank||"Master Sentinel",mine.guild_id,user.id),
   env.DB.prepare("INSERT INTO v3_guild_leadership_history(id,guild_id,previous_warden_user_id,new_warden_user_id,reason,created_at) SELECT ?,?,?,?,'manual',? WHERE changes()=1").bind("guild-succession-"+crypto.randomUUID(),mine.guild_id,user.id,targetId,now)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes||!result[2]?.meta?.changes||!result[3]?.meta?.changes)return json({error:"Leadership transfer could not be completed. Refresh and try again."},409,headers);
  return json({ok:true,guildId:mine.guild_id,formerWardenUserId:user.id,newWardenUserId:targetId,transferredAt:now},200,headers);
 }
 if(path==="/api/v3/guilds/member/rank"){
  if(!leadershipRanks.has(mine.officer_rank))return json({error:"Only the four highest guild leaders may appoint ranks."},403,headers);
  const targetId=String(body?.userId||""),enlistedRank=String(body?.enlistedRank||"Entry Men"),officerRank=body?.officerRank?String(body.officerRank):null;
  if(!targetId||!V3_GUILD_ENLISTED_RANKS.includes(enlistedRank)||(officerRank&&!V3_GUILD_OFFICER_RANKS.includes(officerRank)))return json({error:"Choose valid guild ranks and a guild member."},400,headers);
  const target=await env.DB.prepare("SELECT user_id FROM v3_guild_members WHERE guild_id=? AND user_id=?").bind(mine.guild_id,targetId).first();
  if(!target)return json({error:"That player is not in your guild."},404,headers);
  if(targetId===mine.founder_user_id&&officerRank!=="Guild Warden")return json({error:"The founder must retain the Guild Warden position."},409,headers);
  if(officerRank&&mine.officer_rank!=="Guild Warden"&&V3_GUILD_OFFICER_RANKS.indexOf(officerRank)>=V3_GUILD_OFFICER_RANKS.indexOf(mine.officer_rank))return json({error:"You may only appoint an officer below your own leadership rank."},403,headers);
  const members=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_members WHERE guild_id=?").bind(mine.guild_id).first();
  const caps=getV3GuildPositionCaps(mine.level,members?.count||1);
  const enlistedCount=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_members WHERE guild_id=? AND enlisted_rank=? AND user_id<>?").bind(mine.guild_id,enlistedRank,targetId).first();
  const enlistedCap=caps.enlisted.find(item=>item.rank===enlistedRank)?.cap||0;
  if((Number(enlistedCount?.count)||0)>=(Number(enlistedCap)||0))return json({error:"That enlisted position is already filled."},409,headers);
  if(officerRank){
   const count=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_members WHERE guild_id=? AND officer_rank=? AND user_id<>?").bind(mine.guild_id,officerRank,targetId).first();
   const cap=caps.officers.find(item=>item.rank===officerRank)?.cap||0;
   if((Number(count?.count)||0)>=(Number(cap)||0))return json({error:"That officer position is already filled."},409,headers);
  }
  await env.DB.prepare("UPDATE v3_guild_members SET enlisted_rank=?,officer_rank=? WHERE guild_id=? AND user_id=?").bind(enlistedRank,officerRank,mine.guild_id,targetId).run();
  return json({ok:true,userId:targetId,enlistedRank,officerRank},200,headers);
 }
 if(path==="/api/v3/guilds/duties"){
  const targetId=String(body?.userId||""),duty=String(body?.duty||"");
  const target=await env.DB.prepare("SELECT enlisted_rank,officer_rank FROM v3_guild_members WHERE guild_id=? AND user_id=?").bind(mine.guild_id,targetId).first();
  if(!target)return json({error:"That player is not in your guild."},404,headers);
  const validation=validateV3GuildDutyAssignment({duty,actorRank:mine.officer_rank,targetRank:target.officer_rank||"",guildWarden:mine.officer_rank==="Guild Warden"});
  if(!validation.ok)return json({error:validation.error},403,headers);
  const dueAt=body?.dueAt==null?null:Number(body.dueAt);
  if(dueAt!==null&&(!Number.isFinite(dueAt)||dueAt<Date.now()||dueAt>Date.now()+30*86400000))return json({error:"Duty deadlines must be within the next 30 days."},400,headers);
  const now=Date.now();
  const recent=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_guild_duties WHERE guild_id=? AND assigned_to=? AND created_at>=?").bind(mine.guild_id,targetId,now-86400000).first();
  if((Number(recent?.count)||0)>=3)return json({error:"Each member can receive up to three guild duties per 24 hours."},429,headers);
  const id="duty-"+crypto.randomUUID();
  await env.DB.prepare("INSERT INTO v3_guild_duties(id,guild_id,assigned_to,assigned_by,duty,status,due_at,created_at) VALUES(?,?,?,?,?,'assigned',?,?)").bind(id,mine.guild_id,targetId,user.id,duty,dueAt,now).run();
  return json({ok:true,duty:{id,userId:targetId,duty,status:"assigned",dueAt}},201,headers);
 }
 return json({error:"Unknown guild action."},404,headers);
}
