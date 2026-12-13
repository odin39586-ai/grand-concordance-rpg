/* Server-derived achievements for The Grand Concordance RPG.
 * Every metric is sourced from authenticated D1 state, never client save data.
 */
const definitions = [
  ["first-expedition","First Expedition","Claim your first completed mission.","missions",1],
  ["field-veteran","Field Veteran","Claim 10 completed missions.","missions",10],
  ["campaign-hero","Campaign Hero","Claim 50 completed missions.","missions",50],
  ["master-of-the-realms","Master of the Realms","Complete all 140 campaign missions.","missions",140],
  ["wayfinder","Wayfinder","Discover three of the seven realms.","realms",3],
  ["sevenfold-pathfinder","Sevenfold Pathfinder","Discover all seven realms.","realms",7],
  ["seasoned-commander","Seasoned Commander","Reach world rank 20.","rank",20],
  ["hard-tier-veteran","Hard-Tier Veteran","Reach world rank 41.","rank",41],
  ["concordance-paragon","Concordance Paragon","Reach the maximum world rank 60.","rank",60],
  ["first-stronghold","First Stronghold","Establish your first military base.","bases",1],
  ["three-realm-strongholds","Three-Realm Strongholds","Establish all three military bases.","bases",3],
  ["companion-commander","Companion Commander","Unlock all three character and companion slots.","companions",3],
  ["master-artificer","Master Artificer","Craft or own 10 pieces of equipment.","equipment",10]
];
const prestigeTiers = [
  {name:"Initiate",minimum:0},
  {name:"Bronze",minimum:30},
  {name:"Silver",minimum:60},
  {name:"Gold",minimum:90},
  {name:"Mythic",minimum:120}
];
export function buildV2AchievementSummary(input={}) {
  const values = {
    missions:Math.max(0,Math.floor(Number(input.missions)||0)),
    realms:Math.max(0,Math.min(7,Math.floor(Number(input.realms)||0))),
    rank:Math.max(1,Math.min(60,Math.floor(Number(input.rank)||1))),
    bases:Math.max(0,Math.min(3,Math.floor(Number(input.bases)||0))),
    companions:Math.max(0,Math.min(3,Math.floor(Number(input.companions)||0))),
    equipment:Math.max(0,Math.floor(Number(input.equipment)||0))
  };
  const achievements=definitions.map(([id,title,description,metric,target])=>{
    const progress=Math.min(target,values[metric]);
    const earned=values[metric]>=target;
    return {id,title,description,earned,progress,target,points:earned?10:0};
  });
  const earned=achievements.filter(item=>item.earned).length;
  const points=earned*10;
  const prestige=[...prestigeTiers].reverse().find(tier=>points>=tier.minimum)||prestigeTiers[0];
  return Object.freeze({
    total:achievements.length,earned,points,prestige:prestige.name,
    nextPrestige:prestigeTiers.find(tier=>tier.minimum>points)?.minimum??null,
    achievements
  });
}
