export const V3_SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);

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
  endsAt:endMonth===1?Date.UTC(y+1,endMonth-1,endDay):Date.UTC(y,endMonth-1,endDay),
  reward:{id:"seasonal-token",quantity:tokenReward,gold:goldReward},
  spectacle:{bossId:id+"-guardian",bossName,startingHealth:10000}
 });
 return [
  event("verdant-bloom","Verdant Bloom Festival","verdant","verdant-03","Heartwood Warden",3,20,4,20,5,100),
  event("cinderwake-solstice","Cinderwake Solstice","pyra","pyra-03","Cinderwake Colossus",6,20,7,20,6,125),
  event("sevenfold-harvest","Sevenfold Harvest","umbra","umbra-03","Sevenfold Devourer",9,20,10,20,7,150),
  event("frostbound-convergence","Frostbound Convergence","frost","frost-03","Frostbound Titan",12,15,1,15,10,200)
 ];
}
