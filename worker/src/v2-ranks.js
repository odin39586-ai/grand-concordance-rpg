/* Server-authoritative 60-rank progression for The Grand Concordance RPG. */
export const V2_MAX_WORLD_RANK = 60;
export const V2_RANK_TIER_SIZE = 20;
export function xpRequiredForWorldRank(rank) {
  const value=Math.max(1,Math.min(60,Math.floor(Number(rank)||1)));
  const step=value-1;
  return step===0?0:20*step+Math.floor(5*step*(step-1)/4);
}
export function getV2RankProgress(totalXp=0) {
  const xp=Math.max(0,Math.floor(Number(totalXp)||0));
  let rank=1;
  while(rank<60&&xp>=xpRequiredForWorldRank(rank+1))rank++;
  const currentRankXp=xpRequiredForWorldRank(rank);
  const nextRankXp=rank<60?xpRequiredForWorldRank(rank+1):null;
  const xpIntoRank=xp-currentRankXp;
  const xpForNextRank=nextRankXp===null?0:nextRankXp-currentRankXp;
  const tier=rank<=20?'Easy':rank<=40?'Medium':'Hard';
  return Object.freeze({xp,worldRank:rank,rank,tier,currentRankXp,nextRankXp,xpIntoRank,xpForNextRank,
    progressPercent:nextRankXp===null?100:Math.max(0,Math.min(100,Math.floor(xpIntoRank/xpForNextRank*100))),
    nextTierRank:rank<20?21:rank<40?41:null,xpToNextRank:nextRankXp===null?0:Math.max(0,nextRankXp-xp)});
}
export const V2_REALM_GATES=Object.freeze([
  {id:'aether',name:'Aetherion Crown',minRank:1,tier:'Easy'},
  {id:'verdant',name:'Verdant Reach',minRank:6,tier:'Easy'},
  {id:'pyra',name:'Pyraxis Dominion',minRank:21,tier:'Medium'},
  {id:'tide',name:'Tidemarch Expanse',minRank:26,tier:'Medium'},
  {id:'sky',name:'Skyrend Heights',minRank:31,tier:'Medium'},
  {id:'umbra',name:'Umbral Veil',minRank:36,tier:'Medium'},
  {id:'frost',name:'Frostbound Marches',minRank:41,tier:'Hard'}
].map(Object.freeze));
export function getV2RealmUnlocks(rank=1) {
  const current=Math.max(1,Math.min(60,Math.floor(Number(rank)||1)));
  return V2_REALM_GATES.map(realm=>Object.freeze({...realm,unlocked:current>=realm.minRank,remainingRanks:Math.max(0,realm.minRank-current)}));
}
export const V2_RANK_PROMOTION_REWARDS=Object.freeze([
  {rank:5,id:'promotion-r05',name:'First Watch Supply Cache',wood:8,stone:5,essence:2,title:null,cosmetic:null},
  {rank:10,id:'promotion-r10',name:'Proven Commander Cache',wood:10,stone:8,essence:4,title:'Proven Commander',cosmetic:null},
  {rank:15,id:'promotion-r15',name:'Veteran Supply Cache',wood:12,stone:10,essence:5,title:null,cosmetic:null},
  {rank:20,id:'promotion-r20',name:'Easy Tier Laurels',wood:18,stone:14,essence:8,title:'Laurel of the First Watch',cosmetic:'easy-laurel-aura'},
  {rank:21,id:'promotion-r21',name:'Medium Tier Muster Cache',wood:22,stone:18,essence:12,title:'Middle Realm Pathfinder',cosmetic:null},
  {rank:25,id:'promotion-r25',name:'Pyraxis Vanguard Cache',wood:15,stone:18,essence:10,title:null,cosmetic:null},
  {rank:30,id:'promotion-r30',name:'Tidemarch Campaign Cache',wood:18,stone:20,essence:12,title:'Tideforged Commander',cosmetic:null},
  {rank:35,id:'promotion-r35',name:'Skyrend Campaign Cache',wood:20,stone:18,essence:15,title:null,cosmetic:null},
  {rank:40,id:'promotion-r40',name:'Medium Tier Laurels',wood:28,stone:26,essence:20,title:'Laurel of the Middle Realms',cosmetic:'medium-laurel-aura'},
  {rank:41,id:'promotion-r41',name:'Hard Tier Expedition Cache',wood:32,stone:30,essence:24,title:'Warden of the Seven Realms',cosmetic:null},
  {rank:45,id:'promotion-r45',name:'Umbral Vanguard Cache',wood:24,stone:26,essence:20,title:null,cosmetic:null},
  {rank:50,id:'promotion-r50',name:'Frostbound Campaign Cache',wood:28,stone:30,essence:24,title:'Frostbound Veteran',cosmetic:null},
  {rank:55,id:'promotion-r55',name:'Concordance Champion Cache',wood:32,stone:34,essence:28,title:null,cosmetic:null},
  {rank:60,id:'promotion-r60',name:'Grand Concordance Ascendant',wood:50,stone:50,essence:50,title:'Grand Concordance Ascendant',cosmetic:'concordance-ascendant-aura'}
].map(Object.freeze));
export const V2_WORLD_RANKS=Object.freeze(Array.from({length:60},(_,index)=>{
  const rank=index+1,progress=getV2RankProgress(xpRequiredForWorldRank(rank));
  return Object.freeze({rank,tier:progress.tier,xpRequired:progress.currentRankXp,
    realmGate:V2_REALM_GATES.find(realm=>realm.minRank===rank)?.name||null,
    promotionReward:V2_RANK_PROMOTION_REWARDS.find(reward=>reward.rank===rank)?.id||null});
}));
