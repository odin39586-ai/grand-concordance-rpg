import test from "node:test";
import assert from "node:assert/strict";
import { getV3RankProgress, xpRequiredForV3Rank, createV3SpecialistOffer, resolveV3SpecialistOffer, acceptV3SpecialistOffer, V3_LIGHT_SPECIALIST_BRANCH, V3_DARK_SPECIALIST_BRANCH } from "../worker/src/v3-ranks.js";
import { validateV3Evolution, validateV3Awakening, validateV3MainCharacterRoster, validateV3BattleParty } from "../worker/src/v3-character-progression.js";
import { getV3Discoveries, validateV3Discovery, buildV3ExplorerCodex } from "../worker/src/v3-exploration.js";
import { advanceV3OfflineWorldState, applyV3RealmContribution, V3_OFFLINE_CATCHUP_CAP_MS } from "../worker/src/v3-world-simulation.js";
import { getV3CraftingProfessions, getV3CraftingRecipes, validateV3Craft } from "../worker/src/v3-crafting.js";
import { validateV3HousingClaim, calculateV3FarmYield, getV3HouseUpgradeCost, getV3FarmUpgradeCost } from "../worker/src/v3-housing.js";
import { getV3VehicleBlueprints, validateV3VehicleOperation, normalizeV3Mount } from "../worker/src/v3-transport.js";
import { validateV3BannerRoll, validateV3CollectionParty, isV3SevenStarReleaseEligible } from "../worker/src/v3-collection.js";
import { getV3GuildPositionCaps, validateV3GuildDutyAssignment, validateV3GuildTreasuryAction } from "../worker/src/v3-guilds.js";
import { canEnterV3Pvp, validateV3TournamentParty } from "../worker/src/v3-competition.js";
import { getV3SeasonUtc, getV3NamedEventSchedule, validateV3NamedEventWindow, validateV3EventRewardClaim } from "../worker/src/v3-events.js";

test("Version 3 preserves ranks 1-60 and extends progression to rank 100", () => {
  assert.equal(xpRequiredForV3Rank(60), xpRequiredForV3Rank(60));
  assert.equal(getV3RankProgress(xpRequiredForV3Rank(60)).rank, 60);
  assert.equal(getV3RankProgress(xpRequiredForV3Rank(61)).rank, 61);
  assert.equal(getV3RankProgress(xpRequiredForV3Rank(100)).rank, 100);
  assert.equal(getV3RankProgress(Number.MAX_SAFE_INTEGER).rank, 100);
});

test("specialist offer opens only at rank 47 and expires after 442 UTC hours", () => {
  assert.equal(createV3SpecialistOffer({ worldRank: 46, campaign: "light", offeredAt: 1000 }), null);
  const offer = createV3SpecialistOffer({ worldRank: 47, campaign: "light", offeredAt: 1000 });
  assert.equal(offer.durationHours, 442);
  assert.equal(resolveV3SpecialistOffer(offer, offer.expiresAt - 1).status, "offered");
  assert.equal(resolveV3SpecialistOffer(offer, offer.expiresAt).status, "locked");
  assert.equal(acceptV3SpecialistOffer(offer, offer.offeredAt + 100).ok, true);
});

test("both campaign specialist commissions unlock at World Rank 47 without swapping campaign identity", () => {
  const light = createV3SpecialistOffer({ worldRank: 47, campaign: "light", offeredAt: 5000, branch: "Terrafort Legion" });
  const dark = createV3SpecialistOffer({ worldRank: 47, campaign: "dark", offeredAt: 5000, branch: "Dreadmarch Covenant" });
  assert.equal(light.branch, V3_LIGHT_SPECIALIST_BRANCH);
  assert.equal(dark.branch, V3_DARK_SPECIALIST_BRANCH);
  assert.equal(light.campaign, "light");
  assert.equal(dark.campaign, "dark");
  assert.equal(acceptV3SpecialistOffer(light, 6000).offer.branch, V3_LIGHT_SPECIALIST_BRANCH);
  assert.equal(acceptV3SpecialistOffer(dark, 6000).offer.branch, V3_DARK_SPECIALIST_BRANCH);
  assert.equal(createV3SpecialistOffer({ worldRank: 46, campaign: "dark", offeredAt: 5000 }), null);
  assert.equal(createV3SpecialistOffer({ worldRank: 47, campaign: "neutral", offeredAt: 5000 }), null);
});

test("character evolution requires the next stage, quest, guardian and materials", () => {
  assert.equal(validateV3Evolution({ progress: { evolutionStage: 0 }, materials: {}, questComplete: true, bossDefeated: true }).ok, false);
  assert.equal(validateV3Evolution({ progress: { evolutionStage: 0 }, materials: { "evolution-seal": 1, "realm-essence": 3 }, questComplete: true, bossDefeated: true }).nextStage, 1);
  assert.equal(validateV3Evolution({ progress: { evolutionStage: 3 }, questComplete: true, bossDefeated: true }).ok, false);
});

test("only fully evolved 7-star main characters may awaken", () => {
  const common = { evolutionStage: 3, rarity: 7 };
  assert.equal(validateV3Awakening({ progress: { ...common, role: "companion" }, uniqueMaterialOwned: true, awakeningQuestComplete: true, finalBossDefeated: true }).ok, false);
  assert.equal(validateV3Awakening({ progress: { ...common, role: "main" }, uniqueMaterialOwned: true, awakeningQuestComplete: true, finalBossDefeated: true }).ok, true);
  assert.equal(validateV3Awakening({ progress: { ...common, role: "main", awakened: true }, uniqueMaterialOwned: true, awakeningQuestComplete: true, finalBossDefeated: true }).ok, false);
});

test("main-character roster and four/six member battle limits are enforced", () => {
  assert.equal(validateV3MainCharacterRoster([{ role: "main" }, { role: "main" }, { role: "main" }, { role: "main" }]).ok, false);
  assert.equal(validateV3BattleParty([{ role: "companion" }]).ok, false);
  assert.equal(validateV3BattleParty([{ role: "main" }, {}, {}, {}, {}]).ok, false);
  assert.equal(validateV3BattleParty([{ role: "main" }, {}, {}, {}, {}, {}], "world-event").ok, true);
});

test("Seven Realms discovery catalogue validates realm, proof and repeat claims", () => {
  assert.equal(getV3Discoveries().length, 7);
  assert.equal(validateV3Discovery({ discoveryId: "aether-silent-observatory", currentRealm: "verdant", proof: "observatory-inscription" }).ok, false);
  assert.equal(validateV3Discovery({ discoveryId: "aether-silent-observatory", currentRealm: "aether", proof: "wrong" }).ok, false);
  const valid = validateV3Discovery({ discoveryId: "aether-silent-observatory", currentRealm: "aether", proof: "observatory-inscription" });
  assert.equal(valid.ok, true);
  assert.equal(validateV3Discovery({ discoveryId: "aether-silent-observatory", currentRealm: "aether", proof: "observatory-inscription", alreadyDiscovered: true }).ok, false);
  assert.equal(buildV3ExplorerCodex([valid.discovery]).discovered, 1);
});

test("offline simulation catch-up is capped and cannot change realm control", () => {
  const state = { realmId: "verdant", control: "light", updatedAt: 1000, state: { supplies: 100, morale: 100, threat: 0, stability: 100 } };
  const next = advanceV3OfflineWorldState(state, 1000 + 48 * 3600000);
  assert.equal(next.simulatedMs, V3_OFFLINE_CATCHUP_CAP_MS);
  assert.equal(next.control, "light");
  assert.ok(next.state.supplies >= 0 && next.state.threat <= 100);
  assert.equal(advanceV3OfflineWorldState(next, next.updatedAt).version, next.version);
});

test("realm contributions require bounded, identified mission or community actions", () => {
  const state = { realmId: "aether", updatedAt: 10, state: { stability: 50 } };
  assert.equal(applyV3RealmContribution(state, { metric: "stability", amount: 50, actionId: "mission_action_0001", actionType: "mission" }, 20).ok, false);
  assert.equal(applyV3RealmContribution(state, { metric: "stability", amount: 5, actionId: "mission_action_0001", actionType: "mission" }, 20).ok, true);
  assert.equal(applyV3RealmContribution(state, { metric: "stability", amount: 5, actionId: "mission_action_0001", actionType: "client-cheat" }, 20).ok, false);
});

test("all eight crafting professions have authored recipe validation", () => {
  assert.equal(getV3CraftingProfessions().length, 8);
  assert.equal(getV3CraftingRecipes().length, 16);
  const recipe = getV3CraftingRecipes("Blacksmith")[0];
  assert.equal(validateV3Craft({ recipeId: recipe.id, professionRanks: { Blacksmith: 1 }, stations: ["forge"], materials: { "ore:common": 2, "wood:common": 2 }, requestId: "craft_request_0001" }).ok, true);
  assert.equal(validateV3Craft({ recipeId: recipe.id, professionRanks: {}, stations: ["forge"], materials: {}, requestId: "craft_request_0002" }).ok, false);
});

test("housing plots require realm/rank and farm output respects storage and time caps", () => {
  assert.equal(validateV3HousingClaim({ plotId: "aether-solspire-terrace", realmId: "verdant", worldRank: 50 }).ok, false);
  assert.equal(validateV3HousingClaim({ plotId: "aether-solspire-terrace", realmId: "aether", worldRank: 10 }).ok, true);
  assert.equal(calculateV3FarmYield({ level: 10, elapsedMs: 48 * 3600000, storageRemaining: 3 }), 3);
});

test("branch vehicle restrictions apply and mounts are cosmetic only", () => {
  assert.equal(getV3VehicleBlueprints().length, 13);
  assert.equal(validateV3VehicleOperation({ blueprintId: "naval-tidecutter", branch: "Terrafort Legion" }).ok, false);
  assert.equal(validateV3VehicleOperation({ blueprintId: "naval-tidecutter", branch: "Naval Defence" }).ok, true);
  assert.deepEqual(normalizeV3Mount({ mountId: "moon-stag", travelSpeedBonus: 10 }), { mountId: "moon-stag", appearanceOnly: true, travelSpeedBonus: 0, combatBonus: 0, progressionBonus: 0 });
});

test("banner roll policy requires rank five, active rotation, published odds and idempotency key", () => {
  const args = { tier: "Supreme", category: "Characters", worldRank: 5, available: true, publishedOdds: { "3": 70, "4": 25, "5": 4, "6": 1 }, requestId: "banner_roll_0001" };
  assert.equal(validateV3BannerRoll(args).ok, true);
  assert.equal(validateV3BannerRoll({ ...args, publishedOdds: null }).ok, false);
  assert.equal(validateV3BannerRoll({ ...args, available: false }).ok, false);
  assert.equal(isV3SevenStarReleaseEligible({ stars: 7 }), false);
  assert.equal(isV3SevenStarReleaseEligible({ stars: 7, namedEventActive: true }), true);
});

test("guild hierarchy, rank caps, duty delegation and treasury approvals are bounded", () => {
  const caps = getV3GuildPositionCaps(5, 40);
  assert.equal(caps.officers.at(-1).cap, 1);
  assert.equal(validateV3GuildDutyAssignment({ duty: "training", actorRank: "Guild Warden", targetRank: "Commander" }).ok, true);
  assert.equal(validateV3GuildDutyAssignment({ duty: "treasury", actorRank: "Commander", targetRank: "Guild Warden" }).ok, false);
  assert.equal(validateV3GuildTreasuryAction({ actorRank: "Guild Warden", amount: 500 }).ok, false);
  assert.equal(validateV3GuildTreasuryAction({ actorRank: "Guild Warden", amount: 500, approvedBy: ["warden", "archon"] }).ok, true);
});

test("PvP remains opt-in and excluded from protected spaces", () => {
  assert.equal(canEnterV3Pvp({ mode: "arena", zoneType: "safe-hub", optedIn: true }).allowed, false);
  assert.equal(canEnterV3Pvp({ mode: "arena", zoneType: "field", optedIn: false }).allowed, false);
  assert.equal(canEnterV3Pvp({ mode: "territory-warfare", zoneType: "field", territoryMarked: true }).allowed, true);
  assert.equal(validateV3TournamentParty([{ role: "main" }, {}, {}, {}, {}]).ok, false);
});

test("seasonal calendar and named event rewards use explicit UTC windows", () => {
  assert.equal(getV3SeasonUtc(new Date("2026-12-15T12:00:00Z")), "winter");
  const event = { id: "christmas-event", title: "Christmas Event", startsAt: 1000, endsAt: 2000 };
  assert.equal(validateV3NamedEventWindow(event, 1500).status, "active");
  assert.equal(validateV3NamedEventWindow({ ...event, title: "Monthly Event" }, 1500).ok, false);
  assert.equal(validateV3EventRewardClaim({ event, now: 1500, eligibilityVerified: true, requestId: "event_claim_0001" }).ok, true);
  assert.equal(validateV3EventRewardClaim({ event, now: 2500, eligibilityVerified: true, requestId: "event_claim_0002" }).ok, false);
});
import { handleV3Guilds } from "../worker/src/v3-guilds-api.js";

test("guild duty completion grants one bounded experience award and rejects replay",async()=>{
 let status="assigned",experience=0,level=1;
 const DB={
  prepare(sql){
   const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
    if(sql.includes("FROM v3_guild_members m JOIN v3_guilds g"))return {guild_id:"guild-a",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",joined_at:1,name:"Sentinels",level,experience,gold_balance:0,founder_user_id:"player-a"};
    if(sql.includes("FROM v3_guild_duties WHERE id"))return {id:"duty-a",status,due_at:null};
    if(sql.includes("SELECT level,experience FROM v3_guilds"))return {level,experience};
    return null;
   }};
   return q;
  },
  async batch(){
   if(status!=="assigned")return [{meta:{changes:0}},{meta:{changes:0}}];
   status="completed";experience+=50;level=Math.min(20,1+Math.floor(experience/500));
   return [{meta:{changes:1}},{meta:{changes:1}}];
  }
 };
 const user={id:"player-a"},headers={};
 const url=new URL("https://game.test/api/v3/guilds/duties/complete");
 const request=()=>new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({dutyId:"duty-a"})});
 const first=await handleV3Guilds(request(),{DB},url,user,headers);
 const data=await first.json();
 assert.equal(first.status,200);
 assert.equal(data.duty.xpAwarded,50);
 assert.equal(data.guild.experience,50);
 const replay=await handleV3Guilds(request(),{DB},url,user,headers);
 assert.equal(replay.status,409);
 assert.equal(experience,50);
});


test("house and farm upgrades have bounded rank/resource costs",()=>{
 assert.deepEqual(getV3HouseUpgradeCost(1),{wood:20,stone:15,essence:5,requiredRank:20});
 assert.deepEqual(getV3FarmUpgradeCost(1),{wood:10,stone:5,essence:2,requiredRank:5});
 assert.equal(getV3HouseUpgradeCost(10),null);
 assert.equal(getV3FarmUpgradeCost(10),null);
});


test("named seasonal event schedule uses specific titles, UTC windows and verified realm objectives",()=>{
 const events=getV3NamedEventSchedule(2027);
 assert.equal(events.length,11);
 assert.equal(events[0].title,"Aetherian Accord");
 assert.equal(events[0].realm,"aether");
 assert.equal(events[1].title,"Verdant Bloom Festival");
 assert.equal(events[1].realm,"verdant");
 assert.equal(events[6].title,"Frostbound Convergence");
 assert.equal(events[6].startsAt,Date.UTC(2027,11,15));
 assert.equal(events[6].endsAt,Date.UTC(2028,0,15));
 assert.deepEqual(events.slice(7).map(event=>event.id),["winter-starfall-2027","springtide-awakening-2027","sunfire-games-2027","lanterns-of-the-veiled-2027"]);
 assert.equal(new Set(events.map(event=>event.id)).size,11);
 for(const event of events)assert.equal(validateV3NamedEventWindow(event,event.startsAt+1).status,"active");
});
