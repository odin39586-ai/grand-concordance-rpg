// Seasonal modifiers shared by solo mission progression and co-op encounter simulation.
const SEASONS = Object.freeze({
  spring:{season:"spring",label:"Verdant Bloom",enemyHealth:1.05,enemySpeed:1.08,enemyDamage:.95,guardianHealth:1.05,guardianDamage:1,bonus:{wood:1,stone:0,essence:0}},
  summer:{season:"summer",label:"Solar Surge",enemyHealth:1,enemySpeed:1.04,enemyDamage:1.1,guardianHealth:1,guardianDamage:1.1,bonus:{wood:0,stone:0,essence:1}},
  autumn:{season:"autumn",label:"Harvest Moon",enemyHealth:1.1,enemySpeed:.96,enemyDamage:1,guardianHealth:1.08,guardianDamage:1,bonus:{wood:0,stone:1,essence:0}},
  winter:{season:"winter",label:"Everfrost",enemyHealth:1.12,enemySpeed:.92,enemyDamage:1.05,guardianHealth:1.12,guardianDamage:1.05,bonus:{wood:0,stone:0,essence:1}}
});
export function getV2SeasonalModifier(value=new Date()){
  const date=value instanceof Date?value:new Date(value);
  const month=date.getUTCMonth(),year=date.getUTCFullYear();
  const season=month===11||month<=1?"winter":month<=4?"spring":month<=7?"summer":"autumn";
  const profile=SEASONS[season];
  const seasonStart=season==="winter"?(month===11?Date.UTC(year,11,1):Date.UTC(year-1,11,1)):season==="spring"?Date.UTC(year,2,1):season==="summer"?Date.UTC(year,5,1):Date.UTC(year,8,1);
  return {...profile,seasonKey:year+"-"+season,seasonStart,bonus:{...profile.bonus}};
}
export function applyV2SeasonalBonus(reward,modifier){
  const bonus=modifier?.bonus||{};
  return {
    ...reward,
    wood:(Number(reward?.wood)||0)+(Number(bonus.wood)||0),
    stone:(Number(reward?.stone)||0)+(Number(bonus.stone)||0),
    essence:(Number(reward?.essence)||0)+(Number(bonus.essence)||0)
  };
}
