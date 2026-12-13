// Seasonal modifiers shared by solo mission progression and co-op encounter simulation.
// Twelve UTC-calendar scenarios rotate independently of the four broad seasons.
const MONTHLY_EVENTS = Object.freeze([
  {id:"frost-lanterns",missionId:"frost-01",label:"Lanterns of the Long Night",realm:"frost",objective:"Restore the beacon chain across the Marches.",story:"The old watchfires have gone dark along the glacier road. Restore the beacon chain before the whiteout seals the Marches.",enemyHealth:1.02,enemySpeed:0.94,enemyDamage:0.98,guardianHealth:1.04,guardianDamage:1,bonus:{wood:0,stone:0,essence:1},reward:{id:"lantern-keeper-crest",name:"Lantern Keeper's Crest",xp:35,wood:1,stone:1,essence:2}},
  {id:"concordant-oaths",missionId:"aether-03",label:"The Concordant Oaths",realm:"aether",objective:"Recover the sealed pledges from the old tribunal.",story:"The Concordant pledges have been stolen from the Sunken Tribunal. Recover the seals before the Ashen Chancellor can rewrite the treaty.",enemyHealth:0.98,enemySpeed:1,enemyDamage:1,guardianHealth:1,guardianDamage:0.98,bonus:{wood:1,stone:0,essence:0},reward:{id:"oathbound-seal",name:"Oathbound Seal",xp:40,wood:2,stone:1,essence:1}},
  {id:"first-thaw",missionId:"tide-03",label:"The First Thaw",realm:"tide",objective:"Reopen the river crossings after the winter melt.",story:"The river crossings have frozen and the Pearlcurrent routes are cut off. Reopen the safe passages before the spring melt turns against the fleet.",enemyHealth:1,enemySpeed:1.02,enemyDamage:0.98,guardianHealth:1.02,guardianDamage:1,bonus:{wood:0,stone:1,essence:0},reward:{id:"first-thaw-pearl",name:"First Thaw Pearl",xp:40,wood:1,stone:2,essence:1}},
  {id:"whisperbloom",missionId:"verdant-01",label:"Whisperbloom Awakening",realm:"verdant",objective:"Protect the Moonpetal groves while they awaken.",story:"The oldest trees have begun whispering the names of vanished wardens. Protect the Moonpetal groves while they awaken.",enemyHealth:1.02,enemySpeed:1.04,enemyDamage:0.96,guardianHealth:1,guardianDamage:1,bonus:{wood:1,stone:0,essence:0},reward:{id:"whisperbloom-circlet",name:"Whisperbloom Circlet",xp:45,wood:2,stone:1,essence:1}},
  {id:"stormcall",missionId:"sky-03",label:"Stormcall Trials",realm:"sky",objective:"Reignite the warding beacons along Thunderstep Ridge.",story:"Unstable lightning is striking the upper passes. Reignite the warding beacons along Thunderstep Ridge before the storm reaches Aurelion.",enemyHealth:1,enemySpeed:1.08,enemyDamage:1,guardianHealth:1.04,guardianDamage:1.02,bonus:{wood:0,stone:1,essence:0},reward:{id:"stormcall-pennant",name:"Stormcall Pennant",xp:45,wood:1,stone:2,essence:1}},
  {id:"solstice-forge",missionId:"pyra-03",label:"The Solstice Forge",realm:"pyra",objective:"Stabilize the Heartforge before the solar surge peaks.",story:"The Heartforge has awakened beneath the caldera. Stabilize its living flame before the solar surge breaks the Pyraxis foundries.",enemyHealth:1.04,enemySpeed:1.02,enemyDamage:1.04,guardianHealth:1.06,guardianDamage:1.04,bonus:{wood:0,stone:0,essence:1},reward:{id:"heartforge-ember",name:"Heartforge Ember",xp:50,wood:1,stone:1,essence:2}},
  {id:"sunspire-games",missionId:"aether-01",label:"Sunspire War Games",realm:"aether",objective:"Complete the branch trials at Crownwatch Fields.",story:"The branch trials at Crownwatch Fields have been disrupted. Complete the war games and restore the Concordant standard.",enemyHealth:0.98,enemySpeed:1.06,enemyDamage:1.02,guardianHealth:1,guardianDamage:1.02,bonus:{wood:1,stone:0,essence:0},reward:{id:"crownwatch-medal",name:"Crownwatch Medal",xp:40,wood:2,stone:1,essence:1}},
  {id:"tidewake",missionId:"tide-03",label:"Tidewake Expedition",realm:"tide",objective:"Chart safe passages through the Pearlcurrent shoals.",story:"Hidden shoals have shifted around Pearlcurrent. Chart a safe route before the tidewake closes the harbor.",enemyHealth:1.02,enemySpeed:1.04,enemyDamage:1,guardianHealth:1.02,guardianDamage:1,bonus:{wood:0,stone:1,essence:0},reward:{id:"pearlcurrent-compass",name:"Pearlcurrent Compass",xp:45,wood:1,stone:2,essence:1}},
  {id:"harvest-moon",missionId:"verdant-03",label:"Harvest Moon Muster",realm:"verdant",objective:"Gather the scattered stores before the autumn storms.",story:"Autumn storms have scattered the realm stores. Gather the lost supplies before the Harvest Moon muster ends.",enemyHealth:1.04,enemySpeed:0.96,enemyDamage:1,guardianHealth:1.04,guardianDamage:1,bonus:{wood:1,stone:0,essence:0},reward:{id:"harvestwarden-brooch",name:"Harvestwarden Brooch",xp:45,wood:2,stone:1,essence:1}},
  {id:"veilfall",missionId:"umbra-03",label:"Veilfall Vigil",realm:"umbra",objective:"Seal the shifting rifts beneath the Hollow Observatory.",story:"The Veil is tearing beneath the Hollow Observatory. Seal the shifting rifts before the Mirror Archivist escapes.",enemyHealth:1.06,enemySpeed:1.02,enemyDamage:1.02,guardianHealth:1.08,guardianDamage:1.04,bonus:{wood:0,stone:0,essence:1},reward:{id:"veilfall-mirror",name:"Veilfall Mirror",xp:55,wood:1,stone:1,essence:2}},
  {id:"ancestor-flames",missionId:"pyra-01",label:"Ancestor Flamewatch",realm:"pyra",objective:"Relight the memorial braziers of the Cinder Wastes.",story:"The memorial braziers of the Cinder Wastes have gone cold. Relight the ancestor flames and defend the old forge road.",enemyHealth:1.02,enemySpeed:0.98,enemyDamage:1.04,guardianHealth:1.04,guardianDamage:1.02,bonus:{wood:0,stone:1,essence:0},reward:{id:"ancestor-flame-sigil",name:"Ancestor Flame Sigil",xp:50,wood:1,stone:2,essence:1}},
  {id:"starlit-concordance",missionId:"aether-02",label:"The Starlit Concordance",realm:"aether",objective:"Defend Solspire during the annual gathering of the realms.",story:"Envoys from all seven realms are gathering in Solspire. Defend the Starlit Concordance and keep the annual accord intact.",enemyHealth:1.08,enemySpeed:1.02,enemyDamage:1.04,guardianHealth:1.1,guardianDamage:1.04,bonus:{wood:0,stone:0,essence:1},reward:{id:"starlit-concordance-banner",name:"Starlit Concordance Banner",xp:60,wood:2,stone:1,essence:2}}
]);

const SEASONS = Object.freeze({
  spring:{season:"spring",label:"Verdant Bloom",enemyHealth:1.05,enemySpeed:1.08,enemyDamage:.95,guardianHealth:1.05,guardianDamage:1,bonus:{wood:1,stone:0,essence:0}},
  summer:{season:"summer",label:"Solar Surge",enemyHealth:1,enemySpeed:1.04,enemyDamage:1.1,guardianHealth:1,guardianDamage:1.1,bonus:{wood:0,stone:0,essence:1}},
  autumn:{season:"autumn",label:"Harvest Moon",enemyHealth:1.1,enemySpeed:.96,enemyDamage:1,guardianHealth:1.08,guardianDamage:1,bonus:{wood:0,stone:1,essence:0}},
  winter:{season:"winter",label:"Everfrost",enemyHealth:1.12,enemySpeed:.92,enemyDamage:1.05,guardianHealth:1.12,guardianDamage:1.05,bonus:{wood:0,stone:0,essence:1}}
});
export function getV2MonthlyEvents(){return MONTHLY_EVENTS.map(event=>({...event,bonus:{...event.bonus},reward:{...event.reward}}));}
export function createV2WorldEventState(modifier,startedAt=Date.now()){
  const event=modifier?.event;
  if(!event?.id||!event?.missionId||!Number.isFinite(Number(event.endAt)))return null;
  return {key:String(modifier.eventKey||event.id),id:String(event.id),missionId:String(event.missionId),label:String(event.label||"Monthly Concordance Event"),realm:String(event.realm||"aether"),story:String(event.story||""),objective:String(event.objective||""),phase:"scouting",progress:0,participants:[],startedAt:Number(startedAt)||Date.now(),endsAt:Number(event.endAt),reward:{...(event.reward||{})}};
}
export function getV2SeasonalModifier(value=new Date()){
  const date=value instanceof Date?new Date(value.getTime()):new Date(value);
  if(!Number.isFinite(date.getTime()))throw new TypeError("A valid seasonal date is required.");
  const month=date.getUTCMonth(),year=date.getUTCFullYear();
  const season=month===11||month<=1?"winter":month<=4?"spring":month<=7?"summer":"autumn";
  const profile=SEASONS[season],event=MONTHLY_EVENTS[month];
  const seasonStart=season==="winter"?(month===11?Date.UTC(year,11,1):Date.UTC(year-1,11,1)):season==="spring"?Date.UTC(year,2,1):season==="summer"?Date.UTC(year,5,1):Date.UTC(year,8,1);
  const eventStart=Date.UTC(year,month,1),eventEnd=Date.UTC(year,month+1,1);
  const bonus={wood:profile.bonus.wood+event.bonus.wood,stone:profile.bonus.stone+event.bonus.stone,essence:profile.bonus.essence+event.bonus.essence};
  return {...profile,label:event.label,seasonLabel:profile.label,seasonKey:(month===11?year:month<=1?year-1:year)+"-"+season,seasonStart,event:{id:event.id,missionId:event.missionId,label:event.label,realm:event.realm,story:event.story,objective:event.objective,reward:{...event.reward},startAt:eventStart,endAt:eventEnd},eventKey:year+"-"+String(month+1).padStart(2,"0"),enemyHealth:profile.enemyHealth*event.enemyHealth,enemySpeed:profile.enemySpeed*event.enemySpeed,enemyDamage:profile.enemyDamage*event.enemyDamage,guardianHealth:profile.guardianHealth*event.guardianHealth,guardianDamage:profile.guardianDamage*event.guardianDamage,bonus};
}
export function applyV2SeasonalBonus(reward,modifier){
  const bonus=modifier?.bonus||{};
  return {...reward,wood:(Number(reward?.wood)||0)+(Number(bonus.wood)||0),stone:(Number(reward?.stone)||0)+(Number(bonus.stone)||0),essence:(Number(reward?.essence)||0)+(Number(bonus.essence)||0)};
}



const SEASONAL_FESTIVALS=Object.freeze({
  spring:{id:"verdant-awakening",title:"Festival of the Verdant Awakening",realm:"verdant",story:"The first green light has returned to the Seven Realms. Warden lanterns must be rekindled before the Heartwood gates can open.",objective:"Complete three different field missions across at least two realms during the first seven days of spring.",reward:{id:"verdant-awakening-relic",name:"Verdant Awakening Reliquary",xp:120,wood:3,stone:3,essence:4}},
  summer:{id:"solar-convergence",title:"Festival of the Solar Convergence",realm:"pyra",story:"The summer sun has awakened the ancient Heartforge. Gather the realmwardens and stabilize its four living seals before the solar tide crests.",objective:"Complete three different field missions across at least two realms during the first seven days of summer.",reward:{id:"solar-convergence-crest",name:"Solar Convergence Crest",xp:140,wood:3,stone:4,essence:4}},
  autumn:{id:"harvest-moon-vigil",title:"Festival of the Harvest Moon Vigil",realm:"verdant",story:"The Harvest Moon reveals forgotten paths between the old outposts. Recover the wardens' lost standards before the autumn veil closes.",objective:"Complete three different field missions across at least two realms during the first seven days of autumn.",reward:{id:"harvest-moon-reliquary",name:"Harvest Moon Reliquary",xp:150,wood:4,stone:4,essence:3}},
  winter:{id:"long-night-lanterns",title:"Festival of the Long Night Lanterns",realm:"frost",story:"The Long Night has fallen across the Marches. Relight the ancient beacon chain and carry its flame to the last watchtower.",objective:"Complete three different field missions across at least two realms during the first seven days of winter.",reward:{id:"long-night-lantern",name:"Long Night Lantern",xp:160,wood:3,stone:4,essence:5}}
});
export function getV2SeasonalFestival(value=new Date()){
  const date=value instanceof Date?new Date(value.getTime()):new Date(value);
  if(!Number.isFinite(date.getTime()))throw new TypeError("A valid festival date is required.");
  const month=date.getUTCMonth(),year=date.getUTCFullYear();
  const season=month===11||month<=1?"winter":month<=4?"spring":month<=7?"summer":"autumn";
  const start=season==="winter"?(month===11?Date.UTC(year,11,1):Date.UTC(year-1,11,1)):season==="spring"?Date.UTC(year,2,1):season==="summer"?Date.UTC(year,5,1):Date.UTC(year,8,1);
  const end=start+7*86400000,profile=SEASONAL_FESTIVALS[season];
  return {...profile,season,seasonKey:(month===11?year:month<=1?year-1:year)+"-"+season,startAt:start,endAt:end,active:date.getTime()>=start&&date.getTime()<end,requirements:{missions:3,realms:2},reward:{...profile.reward}};
}

// UTC-anchored recurring operations. The client displays these windows, but the
// Worker verifies completed mission records before any reward can be claimed.
export function getV2RecurringOperationPeriods(value=new Date()){
  const date=value instanceof Date?new Date(value.getTime()):new Date(value);
  if(!Number.isFinite(date.getTime()))throw new TypeError("A valid operation date is required.");
  const dayStart=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
  const dayEnd=dayStart+86400000;
  const weekday=(new Date(dayStart).getUTCDay()+6)%7;
  const weekStart=dayStart-weekday*86400000;
  const weekEnd=weekStart+7*86400000;
  const thursday=new Date(weekStart+3*86400000);
  const isoYear=thursday.getUTCFullYear();
  const jan4=Date.UTC(isoYear,0,4);
  const jan4WeekStart=jan4-((new Date(jan4).getUTCDay()+6)%7)*86400000;
  const weekNumber=Math.floor((weekStart-jan4WeekStart)/604800000)+1;
  const dailyNames=["Frontier Dispatch","Warden's Patrol","Supply Line Relief","Riftwatch Order","Realmward Escort","Beacon Restoration","Concordant Muster"];
  const dailyIndex=Math.floor(dayStart/86400000)%dailyNames.length;
  const dailyDate=new Date(dayStart);
  const dailyKey=dailyDate.getUTCFullYear()+"-"+String(dailyDate.getUTCMonth()+1).padStart(2,"0")+"-"+String(dailyDate.getUTCDate()).padStart(2,"0");
  const weekKey=isoYear+"-W"+String(weekNumber).padStart(2,"0");
  return {
    daily:{key:dailyKey,startAt:dayStart,endAt:dayEnd,title:dailyNames[dailyIndex],objective:"Complete any one server-verified field mission before the UTC day ends.",requirements:{missions:1,realms:1},reward:{xp:30,wood:1,stone:1,essence:1}},
    weekly:{key:weekKey,startAt:weekStart,endAt:weekEnd,title:"Seven Realms Concordance Campaign",objective:"Complete the three campaign stages: scout one realm, secure three missions across two realms, then complete five missions across three realms.",requirements:{missions:5,realms:3},stages:[{id:"scouting",title:"Stage I · Frontier Scouting",missions:1,realms:1},{id:"crossroads",title:"Stage II · Cross-Realm Supply Lines",missions:3,realms:2},{id:"concordance",title:"Stage III · Seven Realms Concordance",missions:5,realms:3}],reward:{xp:180,wood:5,stone:5,essence:5,keepsake:{id:"weekly-concordance-medallion",name:"Concordance Campaign Medallion"}}}
  };
}


// Annual one-off Concordance holidays. Windows are UTC and claims are
// account-owned in v2_mission_claims so a retry cannot duplicate rewards.
const HOLIDAY_EVENTS=Object.freeze([
 {id:"first-watch-remembrance",title:"Remembrance of the First Watch",month:10,day:11,days:3,story:"The names of the first wardens are fading from the memorial stones. Restore their watchfires and carry the roll of honour through the old beacon road.",objective:"Complete three different field missions across at least three realms during the holiday.",requirements:{missions:3,realms:3},reward:{id:"first-watch-remembrance-medal",name:"First Watch Remembrance Medal",xp:180,wood:4,stone:4,essence:4}},
 {id:"concordance-founding",title:"The Founding of the Concordance",month:6,day:4,days:3,story:"The seven founding seals have fallen silent on the anniversary of the Accord. Reawaken the seals and defend the treaty hall.",objective:"Complete three different field missions across at least two realms during the holiday.",requirements:{missions:3,realms:2},reward:{id:"founders-concordance-standard",name:"Founder's Concordance Standard",xp:175,wood:4,stone:3,essence:5}},
 {id:"long-night-eve",title:"The Long Night's Eve",month:11,day:21,days:3,story:"Before the Long Night reaches its deepest hour, every realm must light its beacon. Carry the last ember to the Frostbound Marches.",objective:"Complete two different field missions across at least two realms during the holiday.",requirements:{missions:2,realms:2},reward:{id:"long-night-eve-lantern",name:"Long Night's Eve Lantern",xp:150,wood:3,stone:3,essence:5}}
]);
export function getV2HolidayEvents(value=new Date()){
 const date=value instanceof Date?new Date(value.getTime()):new Date(value);
 if(!Number.isFinite(date.getTime()))throw new TypeError("A valid holiday date is required.");
 const year=date.getUTCFullYear(),now=date.getTime();
 return [year,year+1].flatMap(eventYear=>HOLIDAY_EVENTS.map(event=>{
  const start=Date.UTC(eventYear,event.month,event.day),end=start+event.days*86400000;
  return {...event,year:eventYear,key:eventYear+"-"+event.id,startAt:start,endAt:end,active:now>=start&&now<end,reward:{...event.reward},requirements:{...event.requirements}};
 })).sort((a,b)=>a.startAt-b.startAt);
}