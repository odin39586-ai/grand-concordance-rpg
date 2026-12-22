import { V3_SPECIALIST_UNLOCK_WORLD_RANK } from "./v3-specialist-branches.js";
export { V3_SPECIALIST_UNLOCK_WORLD_RANK };
import { xpRequiredForWorldRank as v2XpRequired } from "./v2-ranks.js";

export const V3_MAX_WORLD_RANK = 100;
export const V3_ENDGAME_START_RANK = 61;
export const V3_SPECIALIST_OFFER_HOURS = 442;
export const V3_SPECIALIST_OFFER_MS = V3_SPECIALIST_OFFER_HOURS * 60 * 60 * 1000;
export const V3_LIGHT_SPECIALIST_BRANCH = "Concordant Vanguard Corps";
export const V3_DARK_SPECIALIST_BRANCH = "Eclipse Directorate";

export const V3_SPECIALIST_BRANCH_LORE = Object.freeze({
  [V3_LIGHT_SPECIALIST_BRANCH]: Object.freeze({
    alignment: "light",
    title: "Concordance's Shield",
    headquarters: "The Argent Spire",
    symbol: "A radiant seven-pointed star held within a silver shield",
    motto: "Many realms. One unbroken vow.",
    doctrine: Object.freeze(["unified command", "rapid inter-realm response", "civilian protection", "coordinated defence"]),
    history: "Formed after the Seven Realms first united against a continent-wide threat, the Concordant Vanguard Corps became the specialist force entrusted with crises no single realm or branch could contain. Its commanders coordinate allied forces, protect evacuation corridors and restore cooperation when the Concordance is threatened.",
    identity: "A disciplined, openly accountable coalition whose strength comes from trust between the Seven Realms."
  }),
  [V3_DARK_SPECIALIST_BRANCH]: Object.freeze({
    alignment: "dark",
    title: "The Veilwardens",
    headquarters: "The Obsidian Citadel",
    symbol: "A black sun encircled by a thin silver eclipse ring",
    motto: "Where light ends, our vigilance begins.",
    doctrine: Object.freeze(["shadow reconnaissance", "counterintelligence", "battlefield disruption", "forbidden-knowledge containment", "precision operations"]),
    history: "The Eclipse Directorate was founded after an invasion exposed hidden fractures in the Concordance. A circle of scouts, cipher-keepers and field commanders discovered that the enemy was exploiting forgotten passages, compromised signals and dangerous relics. They formed an independent specialist commission to uncover such threats before they could endanger the Seven Realms again.",
    identity: "A protective, disciplined intelligence and intervention force. Its secrecy is governed by strict internal oversight; it is not an evil faction and does not treat civilians as expendable."
  })
});

export const V3_BRANCH_RANK_LADDERS=Object.freeze({
 "Terrafort Legion":["Legion Recruit","Legionary","Shieldbearer","Field Sergeant","Second Lieutenant","Captain","Major","Colonel","General","High Marshal","Grand Marshal"],
 "Naval Defence":["Deck Cadet","Able Sailor","Boatswain","Petty Officer","Lieutenant","Commander","Captain","Commodore","Vice Admiral","Admiral","Grand Admiral"],
 "Aerial Defence":["Flight Cadet","Wing Guard","Flight Sergeant","Flight Lieutenant","Squadron Leader","Wing Commander","Group Captain","Air Commodore","Air Marshal","High Air Marshal","Grand Sky Marshal"],
 "Dreadmarch Covenant":["Oathbound","Dreadguard","Iron Oath","Oath Sergeant","Oath Lieutenant","War Captain","Dread Major","Dread Colonel","Dread General","High Warden","Dread Marshal"],
 "Abyssal Dominion":["Depth Initiate","Tidebound","Waveguard","Reef Sergeant","Tide Lieutenant","Sea Commander","Deep Captain","Abyss Commodore","Abyss Admiral","High Admiral","Abyssal Sovereign"],
 "Ebonwing Host":["Wing Initiate","Stormwing","Talon Guard","Flight Sergeant","Talon Lieutenant","Wing Captain","Sky Major","Storm Colonel","Ebon General","High Talon Marshal","Ebonwing Sovereign"],
 "Concordant Vanguard Corps":["Vanguard Candidate","Vanguard Operative","Vanguard Specialist","Vanguard Lieutenant","Vanguard Captain","Vanguard Major","Vanguard Colonel","Vanguard Commander","Vanguard Marshal","High Vanguard","Concordant Vanguard"],
 "Eclipse Directorate":["Veil Initiate","Shadow Observer","Cipher Agent","Night Interdictor","Veil Lieutenant","Eclipse Captain","Shadow Major","Directorate Colonel","Eclipse Commander","High Director","Eclipse Paragon"]
});
const V3_BRANCH_RANK_THRESHOLDS=Object.freeze([1,10,20,30,40,50,60,70,80,90,100]);
export function getV3BranchRankTitle(branch,rank=1){
 const titles=V3_BRANCH_RANK_LADDERS[String(branch)]||V3_BRANCH_RANK_LADDERS["Terrafort Legion"];
 const value=Math.max(1,Math.min(100,Math.floor(Number(rank)||1)));
 let index=0;for(let i=0;i<V3_BRANCH_RANK_THRESHOLDS.length;i++)if(value>=V3_BRANCH_RANK_THRESHOLDS[i])index=i;
 return titles[index]||titles[0];
}
export function getV3BranchRankProgress(branch,rank=1){
 const value=Math.max(1,Math.min(100,Math.floor(Number(rank)||1)));
 const index=V3_BRANCH_RANK_THRESHOLDS.findIndex(threshold=>threshold>value);
 const nextRank=index<0?null:V3_BRANCH_RANK_THRESHOLDS[index];
 const currentRank=V3_BRANCH_RANK_THRESHOLDS[Math.max(0,index<0?V3_BRANCH_RANK_THRESHOLDS.length-1:index-1)];
 return {title:getV3BranchRankTitle(branch,value),rank:value,nextTitle:nextRank?getV3BranchRankTitle(branch,nextRank):null,nextRank,progressPercent:nextRank?Math.max(0,Math.min(100,Math.floor((value-currentRank)/(nextRank-currentRank)*100))):100};
}
export function getV3BranchAchievements(branch,rank=1){
 const value=Math.max(1,Math.min(100,Math.floor(Number(rank)||1)));
 return [10,25,50,75,100].map(target=>({id:"branch-"+String(branch).toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-rank-"+target,title:target===100?"Branch Paragon":target>=75?"High Command Laureate":target>=50?"Veteran of the Branch":target>=25?"Proven Specialist":"Trusted Operative",description:"Reach Branch Rank "+target+" in "+branch+".",target,progress:Math.min(target,value),earned:value>=target}));
}


export const V3_RANK_REWARDS = Object.freeze([
  {rank:10,wood:5,stone:4,essence:2,title:"Field Initiate Cache"},
  {rank:20,wood:8,stone:7,essence:4,title:"Realm Pathfinder Cache"},
  {rank:30,wood:11,stone:10,essence:6,title:"Veteran Commander Cache"},
  {rank:40,wood:14,stone:13,essence:8,title:"Middle Realms Laurels"},
  {rank:50,wood:18,stone:16,essence:10,title:"Concordance Warden Cache"},
  {rank:60,wood:22,stone:20,essence:13,title:"High Realm Champion Cache"},
  {rank:70,wood:27,stone:24,essence:16,title:"Ascendant Vanguard Cache"},
  {rank:80,wood:32,stone:29,essence:20,title:"Seven Realms Master Cache"},
  {rank:90,wood:38,stone:34,essence:25,title:"Grand Concordant Cache"},
  {rank:100,wood:50,stone:50,essence:50,title:"Grand Concordance Ascendant"}
]);


export function xpRequiredForV3Rank(rank) {
  const value = Math.max(1, Math.min(V3_MAX_WORLD_RANK, Math.floor(Number(rank) || 1)));
  if (value <= 60) return v2XpRequired(value);
  const steps = value - 60;
  return v2XpRequired(60) + 900 * steps + 35 * steps * (steps - 1);
}

export function getV3RankProgress(totalXp = 0) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let rank = 1;
  while (rank < V3_MAX_WORLD_RANK && xp >= xpRequiredForV3Rank(rank + 1)) rank++;
  const currentRankXp = xpRequiredForV3Rank(rank);
  const nextRankXp = rank < V3_MAX_WORLD_RANK ? xpRequiredForV3Rank(rank + 1) : null;
  return Object.freeze({
    xp, rank, worldRank: rank, currentRankXp, nextRankXp,
    xpIntoRank: xp - currentRankXp,
    xpForNextRank: nextRankXp === null ? 0 : nextRankXp - currentRankXp,
    xpToNextRank: nextRankXp === null ? 0 : Math.max(0, nextRankXp - xp),
    progressPercent: nextRankXp === null ? 100 : Math.max(0, Math.min(100, Math.floor((xp - currentRankXp) / (nextRankXp - currentRankXp) * 100))),
    tier: rank <= 20 ? "Easy" : rank <= 40 ? "Medium" : rank <= 60 ? "Hard" : "Endgame"
  });
}

export function createV3SpecialistOffer({ worldRank, campaign, offeredAt, branch = null }) {
  const rank = Math.floor(Number(worldRank));
  const timestamp = Math.floor(Number(offeredAt));
  if (rank !== V3_SPECIALIST_UNLOCK_WORLD_RANK || !["light", "dark"].includes(String(campaign)) || !Number.isFinite(timestamp) || timestamp < 0) return null;
  const specialist = String(campaign) === "light" ? V3_LIGHT_SPECIALIST_BRANCH : V3_DARK_SPECIALIST_BRANCH;
  if (!specialist) return null;
  return Object.freeze({ campaign, branch: specialist, offeredAt: timestamp, expiresAt: timestamp + V3_SPECIALIST_OFFER_MS, durationHours: V3_SPECIALIST_OFFER_HOURS, status: "offered" });
}

export function resolveV3SpecialistOffer(offer, now = Date.now()) {
  if (!offer || !Number.isFinite(Number(offer.expiresAt))) return { status: "unavailable", eligible: false };
  const current = Math.max(0, Math.floor(Number(now) || 0));
  if (offer.acceptedAt != null) return { status: "accepted", eligible: true, branch: offer.branch };
  if (offer.locked || current >= Number(offer.expiresAt)) return { status: "locked", eligible: false, expiresAt: Number(offer.expiresAt) };
  return { status: "offered", eligible: true, branch: offer.branch, expiresAt: Number(offer.expiresAt), remainingMs: Number(offer.expiresAt) - current };
}

export function acceptV3SpecialistOffer(offer, now = Date.now()) {
  const state = resolveV3SpecialistOffer(offer, now);
  if (!state.eligible || state.status !== "offered") return { ok: false, error: "This specialist offer is no longer available." };
  return { ok: true, offer: { ...offer, acceptedAt: Math.max(0, Math.floor(Number(now) || 0)), status: "accepted" } };
}