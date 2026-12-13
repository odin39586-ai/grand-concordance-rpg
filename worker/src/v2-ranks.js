/* Authoritative 60-rank progression curve for The Grand Concordance RPG.
   XP is earned in the server-owned v2_world_progress ledger; browser saves never set rank. */
export const V2_MAX_WORLD_RANK = 60;
export const V2_RANK_TIER_SIZE = 20;

export function xpRequiredForWorldRank(rank) {
  const value=Math.max(1,Math.min(V2_MAX_WORLD_RANK,Math.floor(Number(rank)||1)));
  const step=value-1;
  return step===0?0:45*step+5*step*(step-1);
}

export function getV2RankProgress(totalXp=0) {
  const xp=Math.max(0,Math.floor(Number(totalXp)||0));
  let rank=1;
  while(rank<V2_MAX_WORLD_RANK&&xp>=xpRequiredForWorldRank(rank+1))rank++;
  const currentRankXp=xpRequiredForWorldRank(rank);
  const nextRankXp=rank<V2_MAX_WORLD_RANK?xpRequiredForWorldRank(rank+1):null;
  const xpIntoRank=xp-currentRankXp;
  const xpForNextRank=nextRankXp===null?0:nextRankXp-currentRankXp;
  const tier=rank<=20?'Easy':rank<=40?'Medium':'Hard';
  return Object.freeze({
    xp,worldRank:rank,rank,tier,currentRankXp,nextRankXp,xpIntoRank,xpForNextRank,
    progressPercent:nextRankXp===null?100:Math.max(0,Math.min(100,Math.floor(xpIntoRank/xpForNextRank*100))),
    nextTierRank:rank<20?21:rank<40?41:null,
    xpToNextRank:nextRankXp===null?0:Math.max(0,nextRankXp-xp)
  });
}

export const V2_WORLD_RANKS = Object.freeze(Array.from({length:V2_MAX_WORLD_RANK},(_,index)=>{
  const rank=index+1;
  const progress=getV2RankProgress(xpRequiredForWorldRank(rank));
  return Object.freeze({rank,tier:progress.tier,xpRequired:progress.currentRankXp,
    realmGate:rank===1?'Aetherion Crown':rank===6?'Verdant Reach':rank===21?'Pyraxis Dominion':rank===26?'Tidemarch Expanse':rank===31?'Skyrend Heights':rank===36?'Umbral Veil':rank===41?'Frostbound Marches':null});
}));
