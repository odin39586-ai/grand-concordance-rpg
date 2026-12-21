import { normalizeV3CompetitiveLoadout, getV3CompetitiveDamage, canEnterV3Pvp, canMatchV3Competitors, assessV3MatchIntegrity, resolveV3DisconnectRecovery } from "./v3-competition.js";
import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const id=()=>crypto.randomUUID();
const parse=value=>{try{return JSON.parse(value||"{}")}catch{return {}}};
const validId=value=>/^[A-Za-z0-9_-]{12,80}$/.test(String(value||""));
async function playerProfile(env,userId){
 const [identity,world,progress,ratingRow]=await Promise.all([
  env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(userId).first(),
  env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(userId).first(),
  env.DB.prepare("SELECT rarity,evolution_stage,awakened FROM v3_character_progression WHERE user_id=? AND slot=1").bind(userId).first(),
  env.DB.prepare("SELECT rating,wins,losses,draws,prestige FROM v3_pvp_ratings WHERE user_id=?").bind(userId).first()
 ]);
 const campaign=String(identity?.campaign||"").toLowerCase();
 const xp=Math.max(0,Number(world?.xp)||0),rank=getV3RankProgress(xp).rank;
 const rarity=Math.max(1,Math.min(7,Number(progress?.rarity)||1));
 const power=Math.min(100,22+Math.floor((100-rank)*.55)+rarity*3+(Number(progress?.evolution_stage)||0)*4+(Number(progress?.awakened)?8:0));
 const defence=Math.min(100,20+Math.floor((100-rank)*.48)+rarity*3+(Number(progress?.evolution_stage)||0)*3);
 const speed=Math.min(100,24+Math.floor((100-rank)*.42)+rarity*2);
 const rating=Number(ratingRow?.rating)||1000;
 return {userId, campaign,rank,loadout:normalizeV3CompetitiveLoadout({power,defence,speed,ratingBand:Math.max(0,Math.min(10,Math.floor((rating-700)/300)))}),rating,record:{wins:Number(ratingRow?.wins)||0,losses:Number(ratingRow?.losses)||0,draws:Number(ratingRow?.draws)||0,prestige:Number(ratingRow?.prestige)||0}};
}
async function matchState(env,matchId,userId){
 const participant=await env.DB.prepare("SELECT team,campaign,rating_band,loadout_json,disconnected_at FROM v3_pvp_participants WHERE match_id=? AND user_id=?").bind(matchId,userId).first();
 if(!participant)return null;
 const [match,state,players]=await Promise.all([
  env.DB.prepare("SELECT id,mode,zone_id,status,created_at,completed_at FROM v3_pvp_matches WHERE id=?").bind(matchId).first(),
  env.DB.prepare("SELECT round_number,player_one_hp,player_two_hp,updated_at FROM v3_pvp_match_state WHERE match_id=?").bind(matchId).first(),
  env.DB.prepare("SELECT p.user_id,p.team,p.campaign,p.result,u.username,p.loadout_json FROM v3_pvp_participants p JOIN users u ON u.id=p.user_id WHERE p.match_id=? ORDER BY p.team").bind(matchId).all()
 ]);
 return {match,round:state,players:(players.results||[]).map(p=>({...p,loadout:parse(p.loadout_json),loadout_json:undefined})),myTeam:Number(participant.team),disconnectedAt:participant.disconnected_at?Number(participant.disconnected_at):null};
}
const damage=getV3CompetitiveDamage;
function nextCupWindow(now){
 const date=new Date(now),day=date.getUTCDay(),days=(7-day)%7;
 let starts=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()+days,18,0,0);
 if(starts<=now)starts+=7*86400000;
 return {opens:now,starts,closes:starts,id:"concordance-cup-"+starts};
}
async function seedCup(env,now){
 const window=nextCupWindow(now);
 await env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_tournaments(id,title,opens_at,closes_at,status,max_entries,created_at) VALUES(?,?,?,?,'open',8,?)").bind(window.id,"Concordance Cup · "+new Date(window.starts).toISOString().slice(0,10),window.opens,window.closes,now).run();
 return window.id;
}
async function createCupMatch(env,tournamentId,round,slot,one,two,now){
 const matchId=id();
 await env.DB.batch([
  env.DB.prepare("INSERT INTO v3_pvp_matches(id,mode,zone_id,status,created_at) VALUES(?,'arena',?,'active',?)").bind(matchId,"cup-"+tournamentId,now),
  env.DB.prepare("INSERT INTO v3_pvp_participants(match_id,user_id,team,campaign,rating_band,loadout_json,joined_at) VALUES(?,?,1,?,?,?,?)").bind(matchId,one.user_id,one.campaign,Number(one.rating_band)||0,one.loadout_json,now),
  env.DB.prepare("INSERT INTO v3_pvp_participants(match_id,user_id,team,campaign,rating_band,loadout_json,joined_at) VALUES(?,?,2,?,?,?,?)").bind(matchId,two.user_id,two.campaign,Number(two.rating_band)||0,two.loadout_json,now),
  env.DB.prepare("INSERT INTO v3_pvp_match_state(match_id,round_number,player_one_hp,player_two_hp,updated_at) VALUES(?,1,100,100,?)").bind(matchId,now),
  env.DB.prepare("INSERT INTO v3_pvp_tournament_matches(tournament_id,round_number,slot,match_id,status) VALUES(?,?,?,?, 'active')").bind(tournamentId,round,slot,matchId)
 ]);
 return matchId;
}
async function startCupIfFull(env,tournamentId,now){
 const start=await env.DB.prepare("UPDATE v3_pvp_tournaments SET status='active' WHERE id=? AND status='open' AND (SELECT COUNT(*) FROM v3_pvp_tournament_entries WHERE tournament_id=?)=8").bind(tournamentId,tournamentId).run();
 if(!start.meta?.changes)return false;
 const entries=await env.DB.prepare("SELECT user_id,campaign,rating_band,loadout_json,seed FROM v3_pvp_tournament_entries WHERE tournament_id=? ORDER BY seed").bind(tournamentId).all();
 const rows=entries.results||[];
 for(let i=0;i<4;i++){
  const one=rows[i],two=rows[7-i];
  await createCupMatch(env,tournamentId,1,i+1,one,two,now);
 }
 await env.DB.prepare("UPDATE v3_pvp_tournament_entries SET status='active' WHERE tournament_id=?").bind(tournamentId).run();
 return true;
}
export async function advanceCupAfterMatch(env,matchId,winnerUser,now){
 const cupMatch=await env.DB.prepare("SELECT tournament_id,round_number,slot FROM v3_pvp_tournament_matches WHERE match_id=? AND status='active'").bind(matchId).first();
 if(!cupMatch)return;
 await env.DB.prepare("UPDATE v3_pvp_tournament_matches SET status='completed',winner_user_id=? WHERE match_id=? AND status='active'").bind(winnerUser||null,matchId).run();
 const round=Number(cupMatch.round_number),matches=await env.DB.prepare("SELECT match_id,winner_user_id,status FROM v3_pvp_tournament_matches WHERE tournament_id=? AND round_number=? ORDER BY slot").bind(cupMatch.tournament_id,round).all();
 const rows=matches.results||[];
 if(rows.length!==(round===1?4:round===2?2:1)||rows.some(row=>row.status!=="completed"))return;
 if(round===3){
  const champion=rows[0].winner_user_id;
  const statements=[
   env.DB.prepare("UPDATE v3_pvp_tournaments SET status=?,champion_user_id=? WHERE id=? AND status='active'").bind(champion?"completed":"cancelled",champion||null,cupMatch.tournament_id),
   env.DB.prepare("UPDATE v3_pvp_tournament_entries SET status=CASE WHEN user_id=? THEN 'champion' ELSE 'eliminated' END WHERE tournament_id=?").bind(champion||"",cupMatch.tournament_id)
  ];
  if(champion)statements.push(
   env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_cosmetics(user_id,cosmetic_id,unlocked_at) VALUES(?,'concordance-cup-champion',?)").bind(champion,now),
   env.DB.prepare("INSERT INTO v3_pvp_ratings(user_id,rating,wins,losses,draws,prestige,updated_at) VALUES(?,1000,0,0,0,5,?) ON CONFLICT(user_id) DO UPDATE SET prestige=v3_pvp_ratings.prestige+5,updated_at=excluded.updated_at").bind(champion,now)
  );
  await env.DB.batch(statements);
  return;
 }
 const winners=rows.map(row=>row.winner_user_id).filter(Boolean);
 if(winners.length!==rows.length){
  await env.DB.prepare("UPDATE v3_pvp_tournaments SET status='cancelled' WHERE id=?").bind(cupMatch.tournament_id).run();return;
 }
 const entries=await env.DB.prepare("SELECT user_id,campaign,rating_band,loadout_json FROM v3_pvp_tournament_entries WHERE tournament_id=? AND user_id IN (SELECT winner_user_id FROM v3_pvp_tournament_matches WHERE tournament_id=? AND round_number=? AND winner_user_id IS NOT NULL)").bind(cupMatch.tournament_id,cupMatch.tournament_id,round).all();
 const byUser=new Map((entries.results||[]).map(row=>[row.user_id,row]));
 const nextRound=round+1,slots=round===1?[[winners[0],winners[1]],[winners[2],winners[3]]]:[[winners[0],winners[1]]];
 for(let i=0;i<slots.length;i++){
  const one=byUser.get(slots[i][0]),two=byUser.get(slots[i][1]);
  if(one&&two)await createCupMatch(env,cupMatch.tournament_id,nextRound,i+1,one,two,now);
 }
 await env.DB.prepare("UPDATE v3_pvp_tournament_entries SET status='eliminated' WHERE tournament_id=? AND status='active' AND user_id NOT IN (SELECT winner_user_id FROM v3_pvp_tournament_matches WHERE tournament_id=? AND round_number=? AND winner_user_id IS NOT NULL)").bind(cupMatch.tournament_id,cupMatch.tournament_id,round).run();
}
async function joinQueue(env,user,profile,mode,zoneId,headers){
 const now=Date.now(),queueId=id(),expires=now+120000;
 const own=await env.DB.prepare("SELECT id,status,match_id,expires_at FROM v3_pvp_queue WHERE user_id=? AND status='queued' AND expires_at>?").bind(user.id,now).first();
 if(own)return json({ok:true,status:"queued",queueId:own.id,expiresAt:Number(own.expires_at)},200,headers);
 const check=canEnterV3Pvp({mode,zoneType:"open-field",optedIn:true,territoryMarked:mode==="territory-warfare"});
 if(!check.allowed)return json({error:check.reason},409,headers);
 if(mode==="territory-warfare"){
  const territory=await env.DB.prepare("SELECT zone_id FROM v3_pvp_territories WHERE zone_id=? AND marked=1").bind(zoneId).first();
  if(!territory)return json({error:"Choose a currently marked faction-war territory."},409,headers);
 }
 await env.DB.prepare("INSERT INTO v3_pvp_queue(id,user_id,mode,zone_id,campaign,rating_band,loadout_json,status,joined_at,expires_at) VALUES(?,?,?,?,?,?,?,'queued',?,?)").bind(queueId,user.id,mode,zoneId,profile.campaign,profile.loadout.ratingBand,JSON.stringify(profile.loadout),now,expires).run();
 const candidate=await env.DB.prepare("SELECT q.id,q.user_id,q.campaign,q.rating_band,q.loadout_json FROM v3_pvp_queue q WHERE q.mode=? AND q.zone_id=? AND q.status='queued' AND q.user_id<>? AND q.expires_at>? AND ABS(q.rating_band-?)<=1 AND (?<>'territory-warfare' OR q.campaign<>?) AND NOT EXISTS (SELECT 1 FROM v3_guild_members a JOIN v3_guild_members b ON a.guild_id=b.guild_id WHERE a.user_id=q.user_id AND b.user_id=?) ORDER BY ABS(q.rating_band-?),q.joined_at LIMIT 1")
  .bind(mode,zoneId,user.id,now,profile.loadout.ratingBand,mode,profile.campaign,user.id,profile.loadout.ratingBand).first();
 if(!candidate)return json({ok:true,status:"queued",queueId,expiresAt:expires,message:"You are queued. Matchmaking will pair you with a fair opponent."},202,headers);
 const candidateLoadout=parse(candidate.loadout_json),integrity=assessV3MatchIntegrity({playerId:user.id,opponentId:candidate.user_id});
 const compatibility=canMatchV3Competitors(profile.loadout,candidateLoadout,{maxBandGap:1,allowSameCampaign:mode!=="territory-warfare"});
 if(!integrity.allowed||!compatibility.ok){
  await env.DB.prepare("UPDATE v3_pvp_queue SET status='expired' WHERE id=? AND status='queued'").bind(queueId).run();
  return json({error:"No fair opponent is currently available. Please re-enter the queue shortly."},409,headers);
 }
 const matchId=id(),created=Date.now(),teamOne=String(candidate.user_id),teamTwo=user.id;
 const repeat=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_pvp_participants a JOIN v3_pvp_participants b ON a.match_id=b.match_id WHERE a.user_id=? AND b.user_id=?").bind(teamOne,teamTwo).first();
 const reserve=await env.DB.prepare("UPDATE v3_pvp_queue SET status='matched',match_id=? WHERE id=? AND status='queued' AND expires_at>?").bind(matchId,candidate.id,created).run();
 if(!reserve.meta?.changes)return json({ok:true,status:"queued",queueId,expiresAt:expires,message:"The selected opponent entered another match. You remain queued."},202,headers);
 const ownReserve=await env.DB.prepare("UPDATE v3_pvp_queue SET status='matched',match_id=? WHERE id=? AND status='queued' AND expires_at>?").bind(matchId,queueId,created).run();
 if(!ownReserve.meta?.changes){
  await env.DB.prepare("UPDATE v3_pvp_queue SET status='queued',match_id=NULL WHERE id=? AND match_id=?").bind(candidate.id,matchId).run();
  return json({error:"Your queue entry expired. Please enter matchmaking again."},409,headers);
 }
 const statements=[
  env.DB.prepare("INSERT INTO v3_pvp_matches(id,mode,zone_id,status,created_at) VALUES(?,?,?,'active',?)").bind(matchId,mode,zoneId,created),
  env.DB.prepare("INSERT INTO v3_pvp_participants(match_id,user_id,team,campaign,rating_band,loadout_json,joined_at) VALUES(?,?,1,?,?,?,?)").bind(matchId,teamOne,candidate.campaign,Number(candidate.rating_band)||0,JSON.stringify(candidateLoadout),created),
  env.DB.prepare("INSERT INTO v3_pvp_participants(match_id,user_id,team,campaign,rating_band,loadout_json,joined_at) VALUES(?,?,2,?,?,?,?)").bind(matchId,teamTwo,profile.campaign,profile.loadout.ratingBand,JSON.stringify(profile.loadout),created),
  env.DB.prepare("INSERT INTO v3_pvp_match_state(match_id,round_number,player_one_hp,player_two_hp,updated_at) VALUES(?,1,100,100,?)").bind(matchId,created)
 ];
 if(Number(repeat?.count)>=2)statements.push(env.DB.prepare("INSERT INTO v3_pvp_integrity_flags(id,match_id,user_id,reason,created_at) VALUES(?,?,?,?,?)").bind(id(),matchId,teamTwo,"Repeated opponent pairing: review for possible coordination.",created));
 try{await env.DB.batch(statements);}catch(error){
  await env.DB.batch([
   env.DB.prepare("UPDATE v3_pvp_queue SET status='queued',match_id=NULL WHERE id=? AND match_id=?").bind(candidate.id,matchId),
   env.DB.prepare("UPDATE v3_pvp_queue SET status='queued',match_id=NULL WHERE id=? AND match_id=?").bind(queueId,matchId)
  ]);
  throw error;
 }
 return json({ok:true,status:"matched",matchId,match:await matchState(env,matchId,user.id)},201,headers);
}
export async function handleV3Competition(request,env,url,user,headers){
 const path=url.pathname;
 const known=["/api/v3/competition/state","/api/v3/competition/queue","/api/v3/competition/cancel","/api/v3/competition/match/action","/api/v3/competition/match/state","/api/v3/competition/match/disconnect","/api/v3/competition/match/reconnect","/api/v3/competition/territories","/api/v3/competition/tournaments","/api/v3/competition/tournaments/join","/api/v3/competition/guild-league"];
 if(!known.includes(path))return null;
 const profile=await playerProfile(env,user.id);
 if(!["light","dark"].includes(profile.campaign))return json({error:"Choose a Light or Dark campaign before entering competition."},409,headers);
 if(request.method==="GET"&&path==="/api/v3/competition/state"){
  const [queue,ratings,matches]=await Promise.all([
   env.DB.prepare("SELECT id,mode,zone_id,status,expires_at FROM v3_pvp_queue WHERE user_id=? AND status='queued' AND expires_at>?").bind(user.id,Date.now()).first(),
   env.DB.prepare("SELECT rating,wins,losses,draws,prestige FROM v3_pvp_ratings WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT m.id,m.mode,m.zone_id,m.status,m.created_at,m.completed_at FROM v3_pvp_matches m JOIN v3_pvp_participants p ON p.match_id=m.id WHERE p.user_id=? ORDER BY m.created_at DESC LIMIT 10").bind(user.id).all()
  ]);
  return json({ok:true,profile,queue,matches:matches.results||[],territoryMode:"opt-in only",protectedZones:["story","academy","safe-hub","housing"],cosmeticOnlyRewards:true},200,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/competition/tournaments"){
  const now=Date.now(),cupId=await seedCup(env,now);
  await env.DB.prepare("UPDATE v3_pvp_tournaments SET status='cancelled' WHERE status='open' AND closes_at<=?").bind(now).run();
  const rows=await env.DB.prepare("SELECT t.id,t.title,t.opens_at,t.closes_at,t.status,t.champion_user_id,COUNT(e.user_id) AS entry_count FROM v3_pvp_tournaments t LEFT JOIN v3_pvp_tournament_entries e ON e.tournament_id=t.id GROUP BY t.id ORDER BY t.opens_at DESC LIMIT 8").all();
  const entries=await env.DB.prepare("SELECT e.tournament_id,e.user_id,u.username,e.seed,e.status FROM v3_pvp_tournament_entries e JOIN users u ON u.id=e.user_id WHERE e.tournament_id=? ORDER BY e.seed").bind(cupId).all();
  const matches=await env.DB.prepare("SELECT tm.round_number,tm.slot,tm.match_id,tm.winner_user_id,tm.status,p1.username AS player_one,p2.username AS player_two FROM v3_pvp_tournament_matches tm JOIN v3_pvp_participants p1 ON p1.match_id=tm.match_id AND p1.team=1 JOIN v3_pvp_participants p2 ON p2.match_id=tm.match_id AND p2.team=2 WHERE tm.tournament_id=? ORDER BY tm.round_number,tm.slot").bind(cupId).all();
  return json({ok:true,tournaments:rows.results||[],currentTournamentId:cupId,entries:entries.results||[],bracket:matches.results||[],format:"Eight-player single elimination",championReward:"Concordance Cup champion cosmetic and +5 prestige"},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/competition/tournaments/join"){
  const body=await request.json().catch(()=>({}));
  if(body.optIn!==true)return json({error:"Tournament entry is optional. Explicitly opt in before registering."},409,headers);
  const now=Date.now(),cupId=await seedCup(env,now),cup=await env.DB.prepare("SELECT status,closes_at FROM v3_pvp_tournaments WHERE id=?").bind(cupId).first();
  if(!cup||cup.status!=="open"||Number(cup.closes_at)<=now)return json({error:"Tournament registration is closed."},409,headers);
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_tournament_entries(tournament_id,user_id,campaign,rating_band,loadout_json,seed,status,joined_at) SELECT ?,?,?,?,?,(SELECT COUNT(*)+1 FROM v3_pvp_tournament_entries WHERE tournament_id=?),'registered',? WHERE (SELECT COUNT(*) FROM v3_pvp_tournament_entries WHERE tournament_id=?)<8")
   .bind(cupId,user.id,profile.campaign,profile.loadout.ratingBand,JSON.stringify(profile.loadout),cupId,now,cupId).run();
  if(!inserted.meta?.changes)return json({error:"The cup is full or you have already registered."},409,headers);
  const count=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_pvp_tournament_entries WHERE tournament_id=?").bind(cupId).first();
  const started=Number(count?.count)===8?await startCupIfFull(env,cupId,now):false;
  return json({ok:true,tournamentId:cupId,registered:true,entryCount:Number(count?.count)||0,maxEntries:8,status:started?"active":"open",bracketCreated:started},201,headers);
 }
  if(request.method==="GET"&&path==="/api/v3/competition/guild-league"){
   const now=Date.now(),date=new Date(now),daysSinceMonday=(date.getUTCDay()+6)%7,startsAt=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()-daysSinceMonday),endsAt=startsAt+7*86400000;
   const [rows,membership]=await Promise.all([
    env.DB.prepare("SELECT g.id AS guild_id,g.name,COUNT(*) AS victories,COUNT(DISTINCT c.user_id) AS participants,SUM(c.points) AS points FROM v3_pvp_territory_contributions c JOIN v3_guilds g ON g.id=c.guild_id WHERE c.created_at>=? AND c.created_at<? GROUP BY g.id,g.name ORDER BY points DESC,participants DESC,g.name LIMIT 50").bind(startsAt,endsAt).all(),
    env.DB.prepare("SELECT guild_id FROM v3_guild_members WHERE user_id=?").bind(user.id).first()
   ]);
   const standings=(rows.results||[]).map((row,index)=>({position:index+1,guildId:row.guild_id,name:row.name,victories:Number(row.victories)||0,participants:Number(row.participants)||0,points:Number(row.points)||0}));
   const myGuild=membership?standings.find(row=>row.guildId===membership.guild_id)||null:null;
   return json({ok:true,format:"Weekly Guild Territory League",scoring:"One point per verified territory-war victory earned while a player belongs to the guild.",season:{id:"guild-league-"+new Date(startsAt).toISOString().slice(0,10),startsAt,endsAt},standings,myGuild},200,headers);
  }
 if(request.method==="GET"&&path==="/api/v3/competition/territories"){
  const rows=await env.DB.prepare("SELECT zone_id,realm_id,title,marked,light_score,dark_score,updated_at FROM v3_pvp_territories ORDER BY realm_id").all();
  return json({ok:true,territories:rows.results||[]},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/competition/queue"){
  const body=await request.json().catch(()=>({})),mode=String(body.mode||"arena"),zoneId=String(body.zoneId||"arena-crown");
  if(!["arena","territory-warfare"].includes(mode))return json({error:"Choose arena or territory warfare."},400,headers);
  if(body.optIn!==true)return json({error:"PvP is optional. Explicitly opt in before queueing."},409,headers);
  return joinQueue(env,user,profile,mode,mode==="arena"?"arena-crown":zoneId,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/competition/cancel"){
  const result=await env.DB.prepare("UPDATE v3_pvp_queue SET status='cancelled' WHERE user_id=? AND status='queued'").bind(user.id).run();
  return json({ok:true,cancelled:Number(result.meta?.changes)||0},200,headers);
 }
 if(path==="/api/v3/competition/match/state"&&request.method==="GET"){
  const matchId=String(url.searchParams.get("matchId")||"");
  const state=await matchState(env,matchId,user.id);
  return state?json({ok:true,...state},200,headers):json({error:"Match not found or you are not a participant."},404,headers);
 }
 if(path==="/api/v3/competition/match/disconnect"&&request.method==="POST"){
  const body=await request.json().catch(()=>({})),matchId=String(body.matchId||"");
  const result=await env.DB.prepare("UPDATE v3_pvp_participants SET disconnected_at=? WHERE match_id=? AND user_id=? AND result IS NULL").bind(Date.now(),matchId,user.id).run();
  return result.meta?.changes?json({ok:true,graceMs:90000},200,headers):json({error:"No active match participant was found."},404,headers);
 }
 if(path==="/api/v3/competition/match/reconnect"&&request.method==="POST"){
  const body=await request.json().catch(()=>({})),matchId=String(body.matchId||"");
  const state=await matchState(env,matchId,user.id);
  if(!state||state.match?.status!=="active")return json({error:"This match is no longer active."},404,headers);
  if(state.disconnectedAt){
   const recovery=resolveV3DisconnectRecovery({matchId,activeMatchId:matchId,disconnectedAt:state.disconnectedAt,now:Date.now(),graceMs:90000});
   if(!recovery.resumable){
    await env.DB.prepare("UPDATE v3_pvp_matches SET status='cancelled',completed_at=? WHERE id=? AND status='active'").bind(Date.now(),matchId).run();
    return json({error:"The reconnect window expired. This match was cancelled without a reward."},409,headers);
   }
  }
  await env.DB.prepare("UPDATE v3_pvp_participants SET disconnected_at=NULL WHERE match_id=? AND user_id=?").bind(matchId,user.id).run();
  return json({ok:true,resumed:true,match:await matchState(env,matchId,user.id)},200,headers);
 }
 if(path==="/api/v3/competition/match/action"&&request.method==="POST"){
  const body=await request.json().catch(()=>({})),matchId=String(body.matchId||""),requestId=String(body.requestId||""),action=String(body.action||"");
  if(!validId(requestId)||!["attack","guard","evade"].includes(action))return json({error:"Choose attack, guard or evade and provide a unique action identifier."},400,headers);
  const state=await matchState(env,matchId,user.id);
  if(!state||state.match?.status!=="active")return json({error:"This match is not active or you are not a participant."},409,headers);
  if(state.disconnectedAt)return json({error:"Reconnect before taking another action."},409,headers);
  const round=Number(state.round?.round_number)||1,existing=await env.DB.prepare("SELECT request_id FROM v3_pvp_match_actions WHERE match_id=? AND turn_number=? AND user_id=?").bind(matchId,round,user.id).first();
  if(existing)return json({ok:true,waiting:true,round,duplicate:true,match:state},200,headers);
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_match_actions(match_id,turn_number,user_id,action,request_id,created_at) VALUES(?,?,?,?,?,?)").bind(matchId,round,user.id,action,requestId,Date.now()).run();
  if(!inserted.meta?.changes)return json({error:"This action was already submitted."},409,headers);
  const actions=await env.DB.prepare("SELECT a.user_id,a.action,p.team,p.loadout_json FROM v3_pvp_match_actions a JOIN v3_pvp_participants p ON p.match_id=a.match_id AND p.user_id=a.user_id WHERE a.match_id=? AND a.turn_number=? ORDER BY p.team").bind(matchId,round).all();
  if((actions.results||[]).length<2)return json({ok:true,waiting:true,round,message:"Action submitted. Waiting for your opponent.",match:await matchState(env,matchId,user.id)},202,headers);
  const [one,two]=actions.results,loadOne=parse(one.loadout_json),loadTwo=parse(two.loadout_json);
  const hpOne=Number(state.round.player_one_hp)||100,hpTwo=Number(state.round.player_two_hp)||100;
  const nextOne=Math.max(0,hpOne-damage(loadTwo,loadOne,one.action)),nextTwo=Math.max(0,hpTwo-damage(loadOne,loadTwo,two.action));
  const final=nextOne===0||nextTwo===0||round>=12,winner=nextOne===nextTwo?0:nextOne>nextTwo?1:2;
  const resultJson=JSON.stringify({round,playerOneHp:nextOne,playerTwoHp:nextTwo,completed:final,winnerTeam:winner});
  const resolved=await env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_round_resolutions(match_id,turn_number,result_json,resolved_at) VALUES(?,?,?,?)").bind(matchId,round,resultJson,Date.now()).run();
  if(!resolved.meta?.changes)return json({ok:true,waiting:false,round,match:await matchState(env,matchId,user.id)},200,headers);
  const now=Date.now(),nextRound=final?round:round+1;
  const winnerUser=winner===1?String((await env.DB.prepare("SELECT user_id FROM v3_pvp_participants WHERE match_id=? AND team=1").bind(matchId).first())?.user_id||""):winner===2?String((await env.DB.prepare("SELECT user_id FROM v3_pvp_participants WHERE match_id=? AND team=2").bind(matchId).first())?.user_id||""):"";
  const participants=await env.DB.prepare("SELECT user_id,team,campaign FROM v3_pvp_participants WHERE match_id=?").bind(matchId).all();
  const statements=[
   env.DB.prepare("UPDATE v3_pvp_match_state SET round_number=?,player_one_hp=?,player_two_hp=?,updated_at=? WHERE match_id=? AND round_number=?").bind(nextRound,nextOne,nextTwo,now,matchId,round),
   env.DB.prepare("UPDATE v3_pvp_matches SET status=?,completed_at=? WHERE id=? AND status='active'").bind(final?"completed":"active",final?now:null,matchId)
  ];
  if(final){
   for(const p of participants.results||[]){
    const won=winner!==0&&String(p.user_id)===winnerUser,lost=winner!==0&&!won;
    statements.push(env.DB.prepare("UPDATE v3_pvp_participants SET result=? WHERE match_id=? AND user_id=? AND result IS NULL").bind(winner===0?"draw":won?"win":"loss",matchId,p.user_id));
    statements.push(env.DB.prepare("INSERT INTO v3_pvp_ratings(user_id,rating,wins,losses,draws,prestige,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET rating=MAX(0,MIN(5000,v3_pvp_ratings.rating+excluded.rating-1000)),wins=v3_pvp_ratings.wins+excluded.wins,losses=v3_pvp_ratings.losses+excluded.losses,draws=v3_pvp_ratings.draws+excluded.draws,prestige=v3_pvp_ratings.prestige+1,updated_at=excluded.updated_at").bind(p.user_id,1000+(won?15:lost?-8:3),won?1:0,lost?1:0,winner===0?1:0,1,now));
    if(won&&p.campaign)statements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_cosmetics(user_id,cosmetic_id,unlocked_at) SELECT ?, 'arena-veteran-title',? WHERE (SELECT wins FROM v3_pvp_ratings WHERE user_id=?)>=10").bind(p.user_id,now,p.user_id));
    if(String(state.match.mode)==="territory-warfare"&&won)statements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_pvp_territory_contributions(id,zone_id,user_id,campaign,match_id,points,created_at,guild_id) VALUES(?,?,?,?,?,1,?,(SELECT guild_id FROM v3_guild_members WHERE user_id=?))").bind(id(),state.match.zone_id,p.user_id,p.campaign,matchId,now,p.user_id));
   }
   if(String(state.match.mode)==="territory-warfare"&&winner!==0){
    const winningCampaign=String((participants.results||[]).find(p=>String(p.user_id)===winnerUser)?.campaign||"");
    statements.push(env.DB.prepare("UPDATE v3_pvp_territories SET light_score=light_score+CASE WHEN ?='light' THEN 1 ELSE 0 END,dark_score=dark_score+CASE WHEN ?='dark' THEN 1 ELSE 0 END,updated_at=? WHERE zone_id=?").bind(winningCampaign,winningCampaign,now,state.match.zone_id));
   }
  }
  await env.DB.batch(statements);
  if(final)await advanceCupAfterMatch(env,matchId,winnerUser,now);
  return json({ok:true,waiting:false,round,completed:final,winnerTeam:winner,match:await matchState(env,matchId,user.id)},200,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}
