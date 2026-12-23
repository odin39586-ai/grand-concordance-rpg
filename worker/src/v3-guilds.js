export const V3_GUILD_ENLISTED_RANKS = Object.freeze(["Entry Men", "Guardsmen", "Senior Guardsmen", "Sentinel", "Senior Sentinel", "Master Sentinel", "Guild's Chief Sentinel"]);
export const V3_GUILD_OFFICER_RANKS = Object.freeze(["Commander Junior Grade", "Commander", "Commander Senior Grade", "Chief Commander", "Assistant Company Commander", "Company Commander", "Guild High Commander", "Guild Nobel", "Guild Archon", "Guild Warden"]);
export const V3_GUILD_DUTIES = Object.freeze(["recruitment", "training", "mission-scheduling", "supplies", "treasury", "crafting", "defence", "events", "diplomacy"]);
export const V3_GUILD_SENIOR_LEADERSHIP_SIZE = 4;

export function getV3GuildPositionCaps(level, memberCount) {
  const guildLevel = Math.max(1, Math.min(20, Math.floor(Number(level) || 1)));
  const members = Math.max(1, Math.floor(Number(memberCount) || 1));
  const slots = Math.max(1, Math.floor(members / 5));
  return Object.freeze({
    enlisted: V3_GUILD_ENLISTED_RANKS.map((rank, index) => ({ rank, cap: index === 0 ? members : Math.max(1, Math.floor(slots * (guildLevel >= 10 ? 1.5 : 1))) })),
    officers: V3_GUILD_OFFICER_RANKS.map((rank, index) => ({ rank, cap: index >= V3_GUILD_OFFICER_RANKS.length - V3_GUILD_SENIOR_LEADERSHIP_SIZE ? 1 : Math.max(1, Math.floor(slots / (index + 1))) }))
  });
}

export function validateV3GuildDutyAssignment({ duty, actorRank, targetRank, guildWarden = false }) {
  if (!V3_GUILD_DUTIES.includes(String(duty || ""))) return { ok: false, error: "Unknown guild responsibility." };
  const actor = V3_GUILD_OFFICER_RANKS.indexOf(String(actorRank || ""));
  const target = V3_GUILD_OFFICER_RANKS.indexOf(String(targetRank || ""));
  const isWarden = actor === V3_GUILD_OFFICER_RANKS.length - 1;
  if (!guildWarden && !isWarden && (actor < 0 || (target >= 0 && actor <= target))) return { ok: false, error: "Only an eligible senior officer may delegate duties to a lower-ranking member." };
  return { ok: true, duty: String(duty), delegatedBy: String(actorRank || "Guild Warden") };
}

export function validateV3GuildTreasuryAction({ actorRank, amount, approvedBy = [], approvalThreshold = 100 }) {
  const value = Math.floor(Number(amount));
  if (!Number.isInteger(value) || value < 1) return { ok: false, error: "Treasury amount must be positive." };
  const rank = V3_GUILD_OFFICER_RANKS.indexOf(String(actorRank || ""));
  if (rank < 0) return { ok: false, error: "This guild rank cannot access the treasury." };
  if (value >= approvalThreshold && new Set(approvedBy).size < 2) return { ok: false, error: "High-value treasury actions require two distinct approvals." };
  return { ok: true, amount: value };
}

export const V3_GUILD_WARDEN_INACTIVITY_MS = 90 * 86400000;
export const V3_GUILD_SUCCESSOR_ACTIVITY_MS = 30 * 86400000;

export function getV3GuildInactivitySuccessor({warden,candidates=[],now=Date.now(),inactiveAfterMs=V3_GUILD_WARDEN_INACTIVITY_MS,activeWithinMs=V3_GUILD_SUCCESSOR_ACTIVITY_MS}={}) {
 if(!warden?.userId||!Number.isFinite(Number(warden.lastActiveAt))||Number(now)-Number(warden.lastActiveAt)<inactiveAfterMs)return null;
 const seniorRanks=V3_GUILD_OFFICER_RANKS.slice(-V3_GUILD_SENIOR_LEADERSHIP_SIZE,-1);
 const eligible=candidates.filter(item=>item?.userId&&item.userId!==warden.userId&&seniorRanks.includes(item.officerRank)&&Number(item.lastActiveAt)>=Number(now)-activeWithinMs);
 eligible.sort((a,b)=>V3_GUILD_OFFICER_RANKS.indexOf(b.officerRank)-V3_GUILD_OFFICER_RANKS.indexOf(a.officerRank)||Number(b.lastActiveAt)-Number(a.lastActiveAt));
 const successor=eligible[0];
 return successor?{previousWardenUserId:warden.userId,newWardenUserId:successor.userId,successorOfficerRank:successor.officerRank,successorEnlistedRank:successor.enlistedRank||"Master Sentinel"}:null;
}

export function validateV3GuildRankAssignment({actorRank,targetUserId,founderUserId,enlistedRank,officerRank=null}={}) {
 if(!V3_GUILD_ENLISTED_RANKS.includes(String(enlistedRank||"")))return {ok:false,status:400,error:"Choose a valid enlisted rank."};
 if(officerRank!==null&&!V3_GUILD_OFFICER_RANKS.includes(String(officerRank||"")))return {ok:false,status:400,error:"Choose a valid officer rank."};
 if(!leadershipRanksForGuild.has(String(actorRank||"")))return {ok:false,status:403,error:"Only the four highest guild leaders may appoint ranks."};
 if(targetUserId===founderUserId&&officerRank!=="Guild Warden")return {ok:false,status:409,error:"The founder must retain the Guild Warden position."};
 if(officerRank==="Guild Warden"&&targetUserId!==founderUserId)return {ok:false,status:409,error:"Guild Warden authority belongs only to the guild founder. Use the formal leadership-transfer action to change the founder."};
 if(officerRank&&actorRank!=="Guild Warden"&&V3_GUILD_OFFICER_RANKS.indexOf(officerRank)>=V3_GUILD_OFFICER_RANKS.indexOf(actorRank))return {ok:false,status:403,error:"You may only appoint an officer below your own leadership rank."};
 return {ok:true,enlistedRank,officerRank};
}
const leadershipRanksForGuild=new Set(["Guild High Commander","Guild Nobel","Guild Archon","Guild Warden"]);
