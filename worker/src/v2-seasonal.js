// Seasonal modifiers shared by solo mission progression and co-op encounter simulation.
// Twelve UTC-calendar scenarios rotate independently of the four broad seasons.
// Each scenario has a distinct realm focus, encounter profile and modest resource bonus.
const MONTHLY_EVENTS = Object.freeze([
  {id:"frost-lanterns",missionId:"frost-01",label:"Lanterns of the Long Night",realm:"frost",objective:"Restore the beacon chain across the Marches.",enemyHealth:1.02,enemySpeed:.94,enemyDamage:.98,guardianHealth:1.04,guardianDamage:1,bonus:{wood:0,stone:0,essence:1,reward:{id:"lantern-keeper-crest",name:"Lantern Keeper's Crest",xp:35,wood:1,stone:1,essence:2}}},
  {id:"concordant-oaths",missionId:"aether-03",label:"The Concordant Oaths",realm:"aether",objective:"Recover the sealed pledges from the old tribunal.",enemyHealth:.98,enemySpeed:1,enemyDamage:1,guardianHealth:1,guardianDamage:.98,bonus:{wood:1,stone:0,essence:0,reward:{id:"oathbound-seal",name:"Oathbound Seal",xp:40,wood:2,stone:1,essence:1}}},
  {id:"first-thaw",missionId:"tide-03",label:"The First Thaw",realm:"tide",objective:"Reopen the river crossings after the winter melt.",enemyHealth:1,enemySpeed:1.02,enemyDamage:.98,guardianHealth:1.02,guardianDamage:1,bonus:{wood:0,stone:1,essence:0,reward:{id:"first-thaw-pearl",name:"First Thaw Pearl",xp:40,wood:1,stone:2,essence:1}}},
  {id:"whisperbloom",missionId:"verdant-01",label:"Whisperbloom Awakening",realm:"verdant",objective:"Protect the Moonpetal groves while they awaken.",enemyHealth:1.02,enemySpeed:1.04,enemyDamage:.96,guardianHealth:1,guardianDamage:1,bonus:{wood:1,stone:0,essence:0,reward:{id:"whisperbloom-circlet",name:"Whisperbloom Circlet",xp:45,wood:2,stone:1,essence:1}}},
  {id:"stormcall",missionId:"sky-03",label:"Stormcall Trials",realm:"sky",objective:"Reignite the warding beacons along Thunderstep Ridge.",enemyHealth:1,enemySpeed:1.08,enemyDamage:1,guardianHealth:1.04,guardianDamage:1.02,bonus:{wood:0,stone:1,essence:0,reward:{id:"stormcall-pennant",name:"Stormcall Pennant",xp:45,wood:1,stone:2,essence:1}}},
  {id:"solstice-forge",missionId:"pyra-03",label:"The Solstice Forge",realm:"pyra",objective:"Stabilize the Heartforge before the solar surge peaks.",enemyHealth:1.04,enemySpeed:1.02,enemyDamage:1.04,guardianHealth:1.06,guardianDamage:1.04,bonus:{wood:0,stone:0,essence:1,reward:{id:"heartforge-ember",name:"Heartforge Ember",xp:50,wood:1,stone:1,essence:2}}},
  {id:"sunspire-games",missionId:"aether-01",label:"Sunspire War Games",realm:"aether",objective:"Complete the branch trials at Crownwatch Fields.",enemyHealth:.98,enemySpeed:1.06,enemyDamage:1.02,guardianHealth:1,guardianDamage:1.02,bonus:{wood:1,stone:0,essence:0,reward:{id:"crownwatch-medal",name:"Crownwatch Medal",xp:40,wood:2,stone:1,essence:1}}},
  {id:"tidewake",missionId:"tide-03",label:"Tidewake Expedition",realm:"tide",objective:"Chart safe passages through the Pearlcurrent shoals.",enemyHealth:1.02,enemySpeed:1.04,enemyDamage:1,guardianHealth:1.02,guardianDamage:1,bonus:{wood:0,stone:1,essence:0,reward:{id:"pearlcurrent-compass",name:"Pearlcurrent Compass",xp:45,wood:1,stone:2,essence:1}}},
  {id:"harvest-moon",missionId:"verdant-03",label:"Harvest Moon Muster",realm:"verdant",objective:"Gather the scattered stores before the autumn storms.",enemyHealth:1.04,enemySpeed:.96,enemyDamage:1,guardianHealth:1.04,guardianDamage:1,bonus:{wood:1,stone:0,essence:0,reward:{id:"harvestwarden-brooch",name:"Harvestwarden Brooch",xp:45,wood:2,stone:1,essence:1}}},
  {id:"veilfall",missionId:"umbra-03",label:"Veilfall Vigil",realm:"umbra",objective:"Seal the shifting rifts beneath the Hollow Observatory.",enemyHealth:1.06,enemySpeed:1.02,enemyDamage:1.02,guardianHealth:1.08,guardianDamage:1.04,bonus:{wood:0,stone:0,essence:1,reward:{id:"veilfall-mirror",name:"Veilfall Mirror",xp:55,wood:1,stone:1,essence:2}}},
  {id:"ancestor-flames",missionId:"pyra-01",label:"Ancestor Flamewatch",realm:"pyra",objective:"Relight the memorial braziers of the Cinder Wastes.",enemyHealth:1.02,enemySpeed:.98,enemyDamage:1.04,guardianHealth:1.04,guardianDamage:1.02,bonus:{wood:0,stone:1,essence:0,reward:{id:"ancestor-flame-sigil",name:"Ancestor Flame Sigil",xp:50,wood:1,stone:2,essence:1}}},
  {id:"starlit-concordance",missionId:"aether-02",label:"The Starlit Concordance",realm:"aether",objective:"Defend Solspire during the annual gathering of the realms.",enemyHealth:1.08,enemySpeed:1.02,enemyDamage:1.04,guardianHealth:1.1,guardianDamage:1.04,bonus:{wood:0,stone:0,essence:1}}
]);

const SEASONS = Object.freeze({
  spring:{season:"spring",label:"Verdant Bloom",enemyHealth:1.05,enemySpeed:1.08,enemyDamage:.95,guardianHealth:1.05,guardianDamage:1,bonus:{wood:1,stone:0,essence:0,reward:{id:"starlit-concordance-banner",name:"Starlit Concordance Banner",xp:60,wood:2,stone:1,essence:2}}},
  summer:{season:"summer",label:"Solar Surge",enemyHealth:1,enemySpeed:1.04,enemyDamage:1.1,guardianHealth:1,guardianDamage:1.1,bonus:{wood:0,stone:0,essence:1}},
  autumn:{season:"autumn",label:"Harvest Moon",enemyHealth:1.1,enemySpeed:.96,enemyDamage:1,guardianHealth:1.08,guardianDamage:1,bonus:{wood:0,stone:1,essence:0}},
  winter:{season:"winter",label:"Everfrost",enemyHealth:1.12,enemySpeed:.92,enemyDamage:1.05,guardianHealth:1.12,guardianDamage:1.05,bonus:{wood:0,stone:0,essence:1}}
});
export function getV2MonthlyEvents(){return MONTHLY_EVENTS.map(event=>({...event,bonus:{...event.bonus}}));}
export function getV2SeasonalModifier(value=new Date()){
  const date=value instanceof Date?value:new Date(value);
  const month=date.getUTCMonth(),year=date.getUTCFullYear();
  const season=month===11||month<=1?"winter":month<=4?"spring":month<=7?"summer":"autumn";
  const profile=SEASONS[season],event=MONTHLY_EVENTS[month];
  const seasonStart=season==="winter"?(month===11?Date.UTC(year,11,1):Date.UTC(year-1,11,1)):season==="spring"?Date.UTC(year,2,1):season==="summer"?Date.UTC(year,5,1):Date.UTC(year,8,1);
  const eventStart=Date.UTC(year,month,1),eventEnd=Date.UTC(year,month+1,1);
  const bonus={wood:profile.bonus.wood+event.bonus.wood,stone:profile.bonus.stone+event.bonus.stone,essence:profile.bonus.essence+event.bonus.essence};
  return {...profile,label:event.label,seasonLabel:profile.label,seasonKey:year+"-"+season,seasonStart,event:{id:event.id,missionId:event.missionId,label:event.label,realm:event.realm,objective:event.objective,reward:{...event.reward},startAt:eventStart,endAt:eventEnd},eventKey:year+"-"+String(month+1).padStart(2,"0"),enemyHealth:profile.enemyHealth*event.enemyHealth,enemySpeed:profile.enemySpeed*event.enemySpeed,enemyDamage:profile.enemyDamage*event.enemyDamage,guardianHealth:profile.guardianHealth*event.guardianHealth,guardianDamage:profile.guardianDamage*event.guardianDamage,bonus};
}
export function applyV2SeasonalBonus(reward,modifier){
  const bonus=modifier?.bonus||{};
  return {...reward,wood:(Number(reward?.wood)||0)+(Number(bonus.wood)||0),stone:(Number(reward?.stone)||0)+(Number(bonus.stone)||0),essence:(Number(reward?.essence)||0)+(Number(bonus.essence)||0)};
}
