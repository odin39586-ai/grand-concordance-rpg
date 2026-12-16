import { V3_GUILD_ENLISTED_RANKS, V3_GUILD_OFFICER_RANKS, getV3GuildPositionCaps, validateV3GuildDutyAssignment } from "./v3-guilds.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const namePattern=/^[A-Za-z0-9][A-Za-z0-9 '-]{1,22}[A-Za-z0-9]$/;
async function membership(env,userId){
 return env.DB.prepare("SELECT m.guild_id,m.enlisted_rank,m.officer_rank,m.joined_at,g.name,g.level,g.experience,g.gold_balance,g.founder_user_id FROM v3_guild_members m JOIN v3_guilds g ON g.id=m.guild_id WHERE m.user_id=?").bind(userId).first();
}
export async function handleV3Guilds(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/guilds","/api/v3/guilds/mine","/api/v3/guilds/create","/api/v3/guilds/join","/api/v3/guilds/leave","/api/v3/guilds/leadership/transfer","/api/v3/guilds/member/rank","/api/v3/guilds/duties","/api/v3/guilds/duties/complete"].includes(path))return null;
 if(request.method==="GET"&&path==="/api/v3/guilds"){
  const rows=await env.DB.prepare("SELECT g.id,g.name,g.level,g.created_at,COUNT(m.user_id) AS member_count FROM v3_guilds g LEFT JOIN v3_guild_members m ON m.guild_id=g.id GROUP BY g.id ORDER BY g.level DESC,g.name LIMIT 100").all();
  const mine=await membership(env,user.id);
  return json({ok:true,mine:mine?{guildId:mine.guild_id,name:mine.name,enlistedRank:mine.enlisted_rank,officerRank:mine.officer_rank}:null,guilds:rows.results||[]},200,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/guilds/mine"){
  const mine=await membership(env,user.id);
  if(!mine)return json({ok:true,guild:null,members:[],duties:[]},200,headers);
  const [members,duties]=await Promise.all([
   env.DB.prepare("SELECT m.user_id,u.username,m.enlisted_rank,m.officer_rank,m.joined_at FROM v3_guild_members m JOIN users u ON u.id=m.user_id WHERE m.guild_id=? ORDER BY CASE WHEN m.officer_rank='Guild Warden' THEN 0 ELSE 1 END,m.joined_at").bind(mine.guild_id).all(),
   env.DB.prepare("SELECT id,assigned_to,assigned_by,duty,status,due_at,created_at FROM v3_guild_duties WHERE guild_id=? ORDER BY created_at DESC LIMIT 100").bind(mine.guild_id).all()
  ]);
  return json({ok:true,guild:{id:mine.guild_id,name:mine.name,level:Number(mine.level)||1,experience:Number(mine.experience)||0,goldBalance:Number(mine.gold_balance)||0,memberCount:(members.results||[]).length,myRanks:{enlisted:mine.enlisted_rank,officer:mine.officer_rank}},members:members.results||[],duties:duties.results||[]},200,headers);
 }
 if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
 const body=await request.json().catch(()=>({}));
 if(path==="/api/v3/guilds/create"){
  const name=String(body?.name||"").trim().replace(/\s+/g," ");
  if(!namePattern.test(name))return json({error:"Guild names must be 3–24 characters and use letters, numbers, spaces, apostrophes or hyphens."},400,headers);
  if(await membership(env,user.id))return json({error:"Leave your current guild before founding another."},409,headers);
  const id="guild-"+crypto.randomUUID(),now=Date.now();
  const result=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_guilds(id,name,founder_user_id,level,gold_balance,created_at) SELECT ?,?,?,1,0,? WHERE NOT EXISTS(SELECT 1 FROM v3_guild_members WHERE user_id=?)").bind(id,name,user.id,now,user.id),
   env.DB.prepare("INSERT OR IGNORE INTO v3_guild_members(guild_id,user_id,enlisted_rank,officer_rank,joined_at) SELECT ?,?,?,?,? WHERE changes()=1").bind(id,user.id,"Guild's Chief Sentinel","Guild Warden",now)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes)return json({error:"Guild creation failed. The name may already be in use."},409,headers);
  return json({ok:true,guild:{id,name,level:1,memberCount:1,myRanks:{enlisted:"Guild's Chief Sentinel",officer:"Guild Warden"}}},201,headers);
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
  const result=await env.DB.prepare("INSERT OR IGNORE INTO v3_guild_members(guild_id,user_id,enlisted_rank,officer_rank,joined_at) VALUES(?,?,'Entry Men',NULL,?)").bind(guildId,user.id,Date.now()).run();
  if(!result?.meta?.changes)return json({error:"You could not join this guild. Refresh and try again."},409,headers);
  return json({ok:true,guildId,name:guild.name,enlistedRank:"Entry Men"},201,headers);
 }
 const mine=await membership(env,user.id);
 if(!mine)return json({error:"You must belong to a guild first."},403,headers);
 if(path==="/api/v3/guilds/duties/complete"){
  const dutyId=String(body?.dutyId||"");
  if(!dutyId)return json({error:"Choose a duty to complete."},400,headers);
  const duty=await env.DB.prepare("SELECT id,status,due_at FROM v3_guild_duties WHERE id=? AND guild_id=? AND assigned_to=?").bind(dutyId,mine.guild_id,user.id).first();
  if(!duty)return json({error:"That duty is not assigned to your account."},404,headers);
  if(!["assigned","in-progress"].includes(duty.status))return json({error:"This duty is no longer available to complete."},409,headers);
  const now=Date.now(),xpReward=duty.due_at&&Number(duty.due_at)<now?25:50;
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_guild_duties SET status='completed',completed_at=? WHERE id=? AND guild_id=? AND assigned_to=? AND status IN ('assigned','in-progress')").bind(now,dutyId,mine.guild_id,user.id),
   env.DB.prepare("UPDATE v3_guilds SET experience=experience+?,level=MIN(20,1+CAST((experience+?)/500 AS INTEGER)) WHERE id=? AND changes()=1").bind(xpReward,xpReward,mine.guild_id)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes)return json({error:"The duty could not be completed. Refresh and try again."},409,headers);
  const guild=await env.DB.prepare("SELECT level,experience FROM v3_guilds WHERE id=?").bind(mine.guild_id).first();
  return json({ok:true,duty:{id:dutyId,status:"completed",completedAt:now,xpAwarded:xpReward},guild:{level:Number(guild?.level)||1,experience:Number(guild?.experience)||0,nextLevelAt:(Number(guild?.level)||1)*500}},200,headers);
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
  const target=await env.DB.prepare("SELECT user_id FROM v3_guild_members WHERE guild_id=? AND user_id=?").bind(mine.guild_id,targetId).first();
  if(!target)return json({error:"The new Guild Warden must already be a member of your guild."},404,headers);
  const now=Date.now();
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE v3_guilds SET founder_user_id=? WHERE id=? AND founder_user_id=? AND EXISTS(SELECT 1 FROM v3_guild_members WHERE guild_id=? AND user_id=?)").bind(targetId,mine.guild_id,user.id,mine.guild_id,targetId),
   env.DB.prepare("UPDATE v3_guild_members SET officer_rank='Guild Warden' WHERE guild_id=? AND user_id=? AND changes()=1").bind(mine.guild_id,targetId),
   env.DB.prepare("UPDATE v3_guild_members SET officer_rank='Guild Archon' WHERE guild_id=? AND user_id=? AND changes()=1").bind(mine.guild_id,user.id)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes||!result[2]?.meta?.changes)return json({error:"Leadership transfer could not be completed. Refresh and try again."},409,headers);
  return json({ok:true,guildId:mine.guild_id,formerWardenUserId:user.id,newWardenUserId:targetId,transferredAt:now},200,headers);
 }
 if(path==="/api/v3/guilds/member/rank"){
  if(mine.officer_rank!=="Guild Warden")return json({error:"Only the Guild Warden can appoint guild ranks."},403,headers);
  const targetId=String(body?.userId||""),enlistedRank=String(body?.enlistedRank||"Entry Men"),officerRank=body?.officerRank?String(body.officerRank):null;
  if(!targetId||!V3_GUILD_ENLISTED_RANKS.includes(enlistedRank)||(officerRank&&!V3_GUILD_OFFICER_RANKS.includes(officerRank)))return json({error:"Choose valid guild ranks and a guild member."},400,headers);
  const target=await env.DB.prepare("SELECT user_id FROM v3_guild_members WHERE guild_id=? AND user_id=?").bind(mine.guild_id,targetId).first();
  if(!target)return json({error:"That player is not in your guild."},404,headers);
  if(targetId===mine.founder_user_id&&officerRank!=="Guild Warden")return json({error:"The founder must retain the Guild Warden position."},409,headers);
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
