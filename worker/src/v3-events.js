export const V3_SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);

export const V3_EVENT_ACTIVITIES = Object.freeze([
  Object.freeze({id:"scouting",title:"Scout the realm",description:"Survey the event region and report a safe approach.",tokens:1,gold:20}),
  Object.freeze({id:"warding",title:"Reinforce the realm wards",description:"Stabilize protective wards around the event site.",tokens:2,gold:35}),
  Object.freeze({id:"supplies",title:"Deliver relief supplies",description:"Bring supplies to the defenders preparing for the guardian.",tokens:1,gold:50})
]);

export function getV3SeasonUtc(date = new Date()) {
  const month = date.getUTCMonth();
  return month <= 2 ? "spring" : month <= 5 ? "summer" : month <= 8 ? "autumn" : "winter";
}

export function validateV3NamedEventWindow(event, now = Date.now()) {
  if (!event || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(event.id || "")) || !String(event.title || "").trim() || /^monthly event$/i.test(String(event.title || "").trim())) return { ok: false, error: "A named event needs a valid identifier and a specific player-facing title, not a generic monthly label." };
  const start = Number(event.startsAt), end = Number(event.endsAt), current = Number(now);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || !Number.isFinite(current)) return { ok: false, error: "Event UTC schedule is invalid." };
  return { ok: true, status: current < start ? "upcoming" : current >= end ? "ended" : "active", startsAt: start, endsAt: end, title: String(event.title).trim() };
}

export function validateV3EventRewardClaim({ event, now = Date.now(), alreadyClaimed = false, eligibilityVerified = false, requestId }) {
  const window = validateV3NamedEventWindow(event, now);
  if (!window.ok || window.status !== "active") return { ok: false, error: "This event is not active." };
  if (alreadyClaimed) return { ok: false, error: "This event reward has already been claimed." };
  if (!eligibilityVerified) return { ok: false, error: "Complete the event objectives before claiming a reward." };
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(String(requestId || ""))) return { ok: false, error: "A valid unique claim identifier is required." };
  return { ok: true, eventId: event.id, requestId: String(requestId) };
}

export function getV3NamedEventSchedule(year){
 const y=Math.floor(Number(year)||new Date().getUTCFullYear());
 const event=(id,title,realm,missionId,bossName,startMonth,startDay,endMonth,endDay,tokenReward,goldReward)=>({
  id:id+"-"+y,title,realm,missionId,
  startsAt:Date.UTC(y,startMonth-1,startDay),
  endsAt:endMonth===1&&startMonth===12?Date.UTC(y+1,endMonth-1,endDay):Date.UTC(y,endMonth-1,endDay),
  reward:{id:"seasonal-token",quantity:tokenReward,gold:goldReward},
  spectacle:{bossId:id+"-guardian",bossName,startingHealth:10000}
 });
 return [
  event("aetherian-accord","Aetherian Accord","aether","aether-03","Aetherial Arbiter",2,10,2,17,4,90),
  event("verdant-bloom","Verdant Bloom Festival","verdant","verdant-03","Heartwood Warden",3,20,4,20,5,100),
  event("tideglass-regatta","Tideglass Regatta","tide","tide-03","Tidebound Leviathan",5,10,5,17,5,110),
  event("cinderwake-solstice","Cinderwake Solstice","pyra","pyra-03","Cinderwake Colossus",6,20,7,20,6,125),
  event("skyward-ascension","Skyward Ascension","sky","sky-03","Skyspire Tempest",8,10,8,17,5,120),
  event("sevenfold-harvest","Sevenfold Harvest","umbra","umbra-03","Sevenfold Devourer",9,20,10,20,7,150),
  event("frostbound-convergence","Frostbound Convergence","frost","frost-03","Frostbound Titan",12,15,1,15,10,200),
  event("winter-starfall","Winter Starfall Vigil","frost","frost-04","Astral Snow Warden",1,20,1,27,4,95),
  event("springtide-awakening","Springtide Awakening","verdant","verdant-04","Bloomheart Sentinel",4,24,5,1,4,100),
  event("sunfire-games","Sunfire Games","pyra","pyra-04","Solar Ember Champion",7,24,7,31,5,115),
  event("lanterns-of-the-veiled","Lanterns of the Veiled","umbra","umbra-04","Veil Lantern Keeper",10,24,11,1,5,125)
 ];
}


export const V3_INVASION_PHASES = 3;
export const V3_INVASION_PHASE_GOAL = 10000;
export const V3_INVASION_PLAYER_CONTRIBUTION = 1000;

export function validateV3InvasionContribution({status,phase,currentRealm,requiredRealm,eligibilityVerified=false,alreadyContributed=false,requestId}={}) {
  if(status!=="active")return {ok:false,error:"This realm invasion is not active."};
  if(!Number.isInteger(Number(phase))||Number(phase)<1||Number(phase)>V3_INVASION_PHASES)return {ok:false,error:"The invasion phase is invalid."};
  if(currentRealm!==requiredRealm)return {ok:false,error:"Travel to the invaded realm before contributing."};
  if(!eligibilityVerified)return {ok:false,error:"Complete the realm guardian mission before joining the defence."};
  if(alreadyContributed)return {ok:false,error:"Your contribution for this invasion phase is already recorded."};
  if(!/^[A-Za-z0-9_-]{12,80}$/.test(String(requestId||"")))return {ok:false,error:"A valid unique invasion request ID is required."};
  return {ok:true,phase:Number(phase),contribution:V3_INVASION_PLAYER_CONTRIBUTION,requestId:String(requestId)};
}

export function advanceV3Invasion({phase,phaseProgress,contribution=V3_INVASION_PLAYER_CONTRIBUTION}={}) {
  const currentPhase=Math.floor(Number(phase)),progress=Math.max(0,Math.min(V3_INVASION_PHASE_GOAL-1,Math.floor(Number(phaseProgress)||0)));
  const amount=Math.max(0,Math.min(V3_INVASION_PHASE_GOAL,Math.floor(Number(contribution)||0)));
  if(!Number.isInteger(currentPhase)||currentPhase<1||currentPhase>V3_INVASION_PHASES||amount<1)return {ok:false,error:"Invalid invasion progress."};
  const total=progress+amount,phaseComplete=total>=V3_INVASION_PHASE_GOAL;
  if(phaseComplete&&currentPhase===V3_INVASION_PHASES)return {ok:true,phase:currentPhase,phaseProgress:0,status:"repelled",phaseComplete:true};
  return {ok:true,phase:phaseComplete?currentPhase+1:currentPhase,phaseProgress:phaseComplete?0:total,status:"active",phaseComplete};
}
