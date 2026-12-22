import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.V3_WORKER_URL || "http://127.0.0.1:8787";
const unique = "v3int" + Date.now().toString(36);
const email = unique + "@example.test";
const password = "V3IntegrationPassword!42";
let token = "";

async function api(path, {method="GET",body,auth=true,ip}={}) {
  const headers = {"content-type":"application/json"};
  if(ip)headers["CF-Connecting-IP"]=ip;
  if (auth && token) headers.authorization = "Bearer " + token;
  headers["x-staff-access-code"]="integration-staff-access";
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(()=>({}));
  return {status:response.status,data};
}


test("login accepts username and account ID and locks after five failed attempts", async () => {
  const username=unique+"lock";
  const accountEmail="lock-"+email;
  const registered=await api("/api/register",{method:"POST",auth:false,body:{username,email:accountEmail,password}});
  assert.equal(registered.status,201);
  const usernameLogin=await api("/api/login",{method:"POST",auth:false,body:{identity:username,password}});
  assert.equal(usernameLogin.status,200);
  assert.ok(usernameLogin.data.token);
  const accountIdLogin=await api("/api/login",{method:"POST",auth:false,body:{identity:registered.data.user.id,password}});
  assert.equal(accountIdLogin.status,200);
  for(let attempt=1;attempt<=5;attempt++){
    const failed=await api("/api/login",{method:"POST",auth:false,body:{identity:accountEmail,password:"WrongPassword!42"}});
    assert.equal(failed.status,attempt===5?429:401);
  }
  const blocked=await api("/api/login",{method:"POST",auth:false,body:{identity:accountEmail,password}});
  assert.equal(blocked.status,429);
  assert.equal(blocked.data.unlockRequestAvailable,true);
  const unlock=await api("/api/account/unlock-request",{method:"POST",auth:false,body:{identifier:accountEmail,reason:"I entered the wrong password several times and need help regaining access."}});
  assert.equal(unlock.status,202);
  assert.match(unlock.data.message,/staff review/i);
  token=registered.data.token;
  const notStaff=await api("/api/staff/account-unlock-requests");
  assert.equal(notStaff.status,403);
  token="";
});

test("local Worker supports secure registration, one-time campaign choice, onboarding progression and reset", async () => {
  const health = await api("/api/health",{auth:false});
  assert.equal(health.status,200);
  assert.equal(health.data.ok,true);

  const invalid = await api("/api/register",{method:"POST",auth:false,body:{username:unique+"-bad",email:"invalid-"+email,password}});
  assert.equal(invalid.status,400);

  const registered = await api("/api/register",{method:"POST",auth:false,body:{username:unique,email,password}});
  assert.equal(registered.status,201);
  assert.ok(registered.data.token);
  const firstPlayerToken=registered.data.token;
  token = registered.data.token;

  const me = await api("/api/me");
  assert.equal(me.status,200);
  assert.equal(me.data.user.username,unique);
  assert.equal((await api("/api/v3/guilds")).status,200);
  const foundedGuild = await api("/api/v3/guilds/create",{method:"POST",body:{name:"Dawn Sentinels"}});
  assert.equal(foundedGuild.status,201);
  const myGuild = await api("/api/v3/guilds/mine");
  assert.equal(myGuild.status,200);
  assert.equal(myGuild.data.guild.memberCount,1);
  const duty = await api("/api/v3/guilds/duties",{method:"POST",body:{userId:me.data.user.id,duty:"recruitment"}});
  assert.equal(duty.status,201);
  const founderExit = await api("/api/v3/guilds/leave",{method:"POST",body:{}});
  assert.equal(founderExit.status,409);
  const treasury = await api("/api/v3/guilds/treasury");
  assert.equal(treasury.status,200);
  assert.equal(treasury.data.guild.goldBalance,0);
  assert.equal(treasury.data.canManage,true);
  const emptyDeposit = await api("/api/v3/guilds/treasury/deposit",{method:"POST",body:{amount:10,requestId:"integration_empty_deposit_001"}});
  assert.equal(emptyDeposit.status,409);
  const withdrawal = await api("/api/v3/guilds/treasury/withdraw-request",{method:"POST",body:{amount:1000,requestId:"integration_withdrawal_001"}});
  assert.equal(withdrawal.status,201);
  assert.equal(withdrawal.data.request.requiredApprovals,2);
  const withdrawalRetry=await api("/api/v3/guilds/treasury/withdraw-request",{method:"POST",body:{amount:1000,requestId:"integration_withdrawal_001"}});
  assert.equal(withdrawalRetry.status,200);
  assert.equal(withdrawalRetry.data.alreadyRequested,true);
  assert.equal(withdrawalRetry.data.request.id,withdrawal.data.request.id);
  const selfApproval = await api("/api/v3/guilds/treasury/approve",{method:"POST",body:{requestId:withdrawal.data.request.id}});
  assert.equal(selfApproval.status,403);
  const founderSessionToken=token;
  const guildMate=await api("/api/register",{method:"POST",auth:false,body:{username:unique+"mate",email:"mate-"+email,password}});
  assert.equal(guildMate.status,201);
  token=guildMate.data.token;
  const guildJoin=await api("/api/v3/guilds/join",{method:"POST",body:{guildId:foundedGuild.data.guild.id}});
  assert.equal(guildJoin.status,201);
  const guildMateIdentity=await api("/api/me");
  token=founderSessionToken;
  const leadershipTransfer=await api("/api/v3/guilds/leadership/transfer",{method:"POST",body:{userId:guildMateIdentity.data.user.id}});
  assert.equal(leadershipTransfer.status,200);
  const formerWardenState=await api("/api/v3/guilds/mine");
  assert.equal(formerWardenState.data.guild.myRanks.officer,"Guild Archon");
  assert.ok(formerWardenState.data.members.some(member=>member.user_id===guildMateIdentity.data.user.id&&member.officer_rank==="Guild Warden"));

  const initialIdentity = await api("/api/v3/identity");
  assert.equal(initialIdentity.status,200);
  assert.equal(initialIdentity.data.identity.selected,false);

  const invalidBranch = await api("/api/v3/identity/selection",{method:"POST",body:{campaign:"dark",branch:"Terrafort Legion"}});
  assert.equal(invalidBranch.status,400);

  const openingCharacter=await api("/api/v3/onboarding/profile",{method:"POST",body:{step:"main-character",data:{name:"Arielle",archetype:"elven-healer",gender:"female",primaryColor:"#39865d",pattern:"leaf"}}});
  assert.equal(openingCharacter.status,200);
  const openingBanner=await api("/api/v3/onboarding/profile",{method:"POST",body:{step:"account-banner",data:{shape:"shield",color:"#3475bd",trimColor:"#e6dfc9"}}});
  assert.equal(openingBanner.status,200);
  const openingCompanion=await api("/api/v3/onboarding/profile",{method:"POST",body:{step:"starter-companion",data:{type:"bird",variant:"raven",name:"Ash",specialty:"Health",primaryColor:"#303641",pattern:"none"}}});
  assert.equal(openingCompanion.status,200);
  const selected = await api("/api/v3/identity/selection",{method:"POST",body:{campaign:"dark",branch:"Dreadmarch Covenant"}});
  assert.equal(selected.status,201);
  assert.equal(selected.data.identity.campaign,"dark");
  assert.equal(selected.data.identity.branch,"Dreadmarch Covenant");
  const openingProfile=await api("/api/v3/onboarding/profile");
  assert.equal(openingProfile.data.profile.mainCharacter.archetype,"elven-healer");
  assert.equal(openingProfile.data.profile.starterCompanion.name,"Ash");
  assert.equal(openingProfile.data.profile.coMainCharacter.gender,"male");
  assert.notEqual(openingProfile.data.profile.coMainCharacter.archetype,"elven-healer");
  assert.equal(openingProfile.data.profile.coMainCharacter.stars,6);
  assert.equal(openingProfile.data.profile.coMainCharacter.finalBossEligible,false);
  assert.ok(["supportive","strict","excellence-focused"].includes(openingProfile.data.profile.commanderPersonality));
  const settlementState=await api("/api/v3/housing/settlement/state");
  assert.equal(settlementState.status,200);
  assert.equal(settlementState.data.commandPostBlueprint.id,"dreadmarch-ironhold");
  assert.equal(settlementState.data.commandPost,null);
  assert.equal(settlementState.data.moduleCatalogue.length,5);
  assert.equal(settlementState.data.decorationCatalogue.length,6);
  assert.equal(settlementState.data.services.length,4);
  const noPlotModule=await api("/api/v3/housing/module/build",{method:"POST",body:{plotId:"aether-solspire-terrace",moduleId:"barracks",requestId:"settlementmodule0001"}});
  assert.equal(noPlotModule.status,404);
  const noPlotCommandPost=await api("/api/v3/housing/command-post/build",{method:"POST",body:{plotId:"aether-solspire-terrace",requestId:"settlementpost000001"}});
  assert.equal(noPlotCommandPost.status,404);
  const noPlotDecoration=await api("/api/v3/housing/decorations/place",{method:"POST",body:{plotId:"aether-solspire-terrace",decorationId:"branch-banner",x:50,y:50,rotation:0,requestId:"settlementdecor0001"}});
  assert.equal(noPlotDecoration.status,404);
  const noCommandPostUpgrade=await api("/api/v3/housing/command-post/upgrade",{method:"POST",body:{requestId:"settlementupgrade001"}});
  assert.equal(noCommandPostUpgrade.status,404);
  const lockedSettlementService=await api("/api/v3/housing/settlement/service/claim",{method:"POST",body:{serviceId:"quartermaster"}});
  assert.equal(lockedSettlementService.status,403);
  const transportStateSelected=await api("/api/v3/transport/state");
  assert.equal(transportStateSelected.status,200);
  assert.deepEqual(transportStateSelected.data.vehicles.map(item=>item.id),["dreadmarch-war-wagon"]);
  const lockedVehicle=await api("/api/v3/transport/claim",{method:"POST",body:{blueprintId:"dreadmarch-war-wagon"}});
  assert.equal(lockedVehicle.status,403);
  assert.equal(lockedVehicle.data.requiredRank,10);
  const characterRoster = await api("/api/v2/characters");
  assert.equal(characterRoster.status,200);
  const characterProgression = await api("/api/v3/characters/progression?slot=1");
  assert.equal(characterProgression.status,200);
  assert.equal(characterProgression.data.progress.evolutionStage,0);

  const worldState = await api("/api/v2/world/state");
  assert.equal(worldState.status,200);
  const sharedWorld = await api("/api/v3/world-state");
  assert.equal(sharedWorld.status,200);
  assert.equal(sharedWorld.data.realms.length,7);
  assert.equal(sharedWorld.data.currentRealm,"aether");
  const housingState = await api("/api/v3/housing/state");
  assert.equal(housingState.status,200);
  assert.equal(housingState.data.availablePlots[0].requiredRank,10);
  const earlyPlotClaim = await api("/api/v3/housing/claim",{method:"POST",body:{plotId:"aether-solspire-terrace"}});
  assert.equal(earlyPlotClaim.status,409);
  const contribution = await api("/api/v3/world-state/contribute",{method:"POST",body:{missionId:"aether-01",amount:999,metric:"morale"}});
  assert.equal(contribution.status,403);
  const exploration = await api("/api/v3/exploration");
  assert.equal(exploration.status,200);
  assert.equal(exploration.data.currentRealm,"aether");
  assert.equal(exploration.data.codex.total,7);
  assert.equal(exploration.data.codex.discovered,0);
  assert.equal(Object.prototype.hasOwnProperty.call(exploration.data.codex.entries[0],"proof"),false);

  const fieldJournal=await api("/api/v3/exploration/field");
  assert.equal(fieldJournal.status,200);
  assert.equal(fieldJournal.data.currentRealm,"aether");
  assert.equal(fieldJournal.data.sites.length,2);
  assert.ok(fieldJournal.data.sites.every(site=>site.realm==="aether"&&!Object.hasOwn(site,"answer")));
  assert.equal(fieldJournal.data.routes.length,4);
  const prematureCamp=await api("/api/v3/exploration/camp",{method:"POST",body:{operation:"establish"}});
  assert.equal(prematureCamp.status,409);
  const forgedDiscovery = await api("/api/v3/exploration",{method:"POST",body:{discoveryId:"aether-silent-observatory",proof:"observatory-inscription"}});
  assert.equal(forgedDiscovery.status,403);

  const progression = await api("/api/v3/progression");
  assert.equal(progression.status,200);
  assert.equal(progression.data.progression.campaign,"dark");
  assert.equal(progression.data.progression.selectedBranch,"Dreadmarch Covenant");
  assert.equal(progression.data.progression.world.rank,1);
  assert.equal(progression.data.progression.branchProgress.rank,1);
  assert.equal(progression.data.progression.specialist.status,"unavailable");

  const academy=await api("/api/v3/academy");
  assert.equal(academy.status,200);
  assert.equal(academy.data.academy.totalQuests,10);
  assert.equal(academy.data.academy.completedCount,0);
  assert.equal(academy.data.academy.exam.unlocked,false);
  assert.equal(academy.data.academy.activeQuest.id,"academy-lore");

  const campaignChronicle=await api("/api/v3/campaigns");
  assert.equal(campaignChronicle.status,200);
  assert.equal(campaignChronicle.data.campaign.campaign,"dark");
  assert.equal(campaignChronicle.data.campaign.chapters.length,7);
  assert.equal(campaignChronicle.data.campaign.chapters[0].unlocked,true);
  assert.equal(campaignChronicle.data.campaign.chapters[1].unlocked,false);
  assert.match(campaignChronicle.data.campaign.chapters[1].unlockReason,/previous realm chapter/i);

  const prematureRankReward=await api("/api/v3/progression/rewards/claim",{method:"POST",body:{rank:10}});
  assert.equal(prematureRankReward.status,403);
  const prematureBranchExam=await api("/api/v3/progression/branch-exam",{method:"POST",body:{targetRank:2,answers:{}}});
  assert.equal(prematureBranchExam.status,403);
  const endgameBeforeRank=await api("/api/v3/endgame/contracts");
  assert.equal(endgameBeforeRank.status,403);
  assert.equal(endgameBeforeRank.data.requiredRank,61);
  const forgedSoloCombat=await api("/api/v3/mission/combat",{method:"POST",body:{attemptId:"fake-attempt-0001",eventId:"fake-combat-event-01",action:"attack",damage:999999}});
  assert.equal(forgedSoloCombat.status,409);

  const emptyReports = await api("/api/v3/battle-reports");
  assert.equal(emptyReports.status,200);
  assert.deepEqual(emptyReports.data.reports,[]);
  const missingCharacterSkills = await api("/api/v3/skills?slot=1");
  assert.equal(missingCharacterSkills.status,200);
  const unearnedWorldSkill = await api("/api/v3/skills/unlock",{method:"POST",body:{skillId:"trade-routes"}});
  assert.equal(unearnedWorldSkill.status,409);

  const duplicateSelection = await api("/api/v3/identity/selection",{method:"POST",body:{campaign:"light",branch:"Naval Defence"}});
  assert.equal(duplicateSelection.status,409);

  // Exercise the real D1 gathering -> crafting -> character equipment path.
  const roster = await api("/api/v2/characters");
  assert.equal(roster.status,200);
  assert.ok(roster.data.roster.some(character=>character.slot===1));
  const openingEquipment=await api("/api/v3/equipment?slot=1");
  assert.equal(openingEquipment.status,200);
  assert.equal(openingEquipment.data.lineageId,"elven-healer");
  assert.ok(openingEquipment.data.inventory.some(item=>item.equipment_id==="elven-healer-signature-weapon"));
  const gathering = await api("/api/v3/gathering/state");
  assert.equal(gathering.status,200);
  const pickaxe = gathering.data.tools.find(item=>item.tool_type==="pickaxe");
  const axe = gathering.data.tools.find(item=>item.tool_type==="axe");
  assert.ok(pickaxe?.id);
  assert.ok(axe?.id);
  for (const [nodeId,toolId,requestId] of [
    ["aether-dawnmeadow-ore",pickaxe.id,"craftgatherore001"],
    ["aether-archive-stone",pickaxe.id,"craftgatherstone01"],
    ["aether-resonance-well",pickaxe.id,"craftgatheressence01"],
    ["aether-crownwatch-pine",axe.id,"craftgatherwood001"]
  ]) {
    const harvest=await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId,toolId,requestId}});
    assert.equal(harvest.status,200);
  }
  const stationState=await api("/api/v3/crafting/stations");
  assert.equal(stationState.status,200);
  assert.equal(stationState.data.stations.length,8);
  const wrongRealmStation=await api("/api/v3/crafting/station/visit",{method:"POST",body:{stationId:"shipyard"}});
  assert.equal(wrongRealmStation.status,403);
  const workbenchVisit=await api("/api/v3/crafting/station/visit",{method:"POST",body:{stationId:"workbench"}});
  assert.equal(workbenchVisit.status,201);
  const forgeVisit=await api("/api/v3/crafting/station/visit",{method:"POST",body:{stationId:"forge"}});
  assert.equal(forgeVisit.status,201);
  const craftingState=await api("/api/v3/crafting/state?slot=1");
  assert.equal(craftingState.status,200);
  assert.equal(craftingState.data.recipes.length,19);
  assert.equal(craftingState.data.professions.length,8);
  assert.ok(craftingState.data.recipes.filter(recipe=>recipe.station).every(recipe=>typeof recipe.stationVisited==="boolean"));
  const eventCalendar=await api("/api/v3/events");
  assert.equal(eventCalendar.status,200);
  assert.ok(eventCalendar.data.events.some(event=>event.title==="Frostbound Convergence"||event.title==="Verdant Bloom Festival"));
  assert.ok(eventCalendar.data.events.every(event=>event.title!=="Monthly Event"));
  const craftedGoods=await api("/api/v3/crafting/inventory");
  assert.equal(craftedGoods.status,200);
  assert.deepEqual(craftedGoods.data.items,[]);
   const crafted=await api("/api/v3/crafting/craft",{method:"POST",body:{slot:1,recipeId:"masterwork-tool",requestId:"craftmasterworktool001"}});
  assert.equal(crafted.status,201,JSON.stringify(crafted.data));
  assert.equal(crafted.data.output.slot,"tool");
  const replayedCraft=await api("/api/v3/crafting/craft",{method:"POST",body:{slot:1,recipeId:"masterwork-tool",requestId:"craftmasterworktool001"}});
  assert.equal(replayedCraft.status,200);
  assert.equal(replayedCraft.data.output.id,crafted.data.output.id);
  const equipment=await api("/api/v3/equipment?slot=1");
  assert.equal(equipment.status,200);
  assert.ok(equipment.data.inventory.some(item=>item.id===crafted.data.output.id&&item.acquisitionSource==="profession-crafting"));
  const duplicateMasterwork=await api("/api/v3/crafting/craft",{method:"POST",body:{slot:1,recipeId:"masterwork-tool",requestId:"craftmasterworktool002"}});
  assert.equal(duplicateMasterwork.status,409);
  for (const [nodeId,toolId,requestId] of [
    ["aether-eastfield-ore",pickaxe.id,"craftgatherore002"],
    ["aether-eastfield-pine",axe.id,"craftgatherwood002"]
  ]) {
    const harvest=await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId,toolId,requestId}});
    assert.equal(harvest.status,200);
  }
  const fieldAxe=await api("/api/v3/crafting/craft",{method:"POST",body:{slot:1,recipeId:"iron-field-axe",requestId:"craftgeneralitem001"}});
  assert.equal(fieldAxe.status,201,JSON.stringify(fieldAxe.data));
  assert.equal(fieldAxe.data.output.id,"field-axe");
  const craftedGoodsAfter=await api("/api/v3/crafting/inventory");
  assert.equal(craftedGoodsAfter.status,200);
  assert.deepEqual(craftedGoodsAfter.data.items.map(item=>({id:item.item_id,quantity:item.quantity})),[{id:"field-axe",quantity:1}]);
  for (const [nodeId,requestId] of [
    ["aether-westfield-ore","toolgatherore003"],
    ["aether-clearcrystal","toolgathercrystal01"]
  ]) {
    const harvest=await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId,toolId:pickaxe.id,requestId}});
    assert.equal(harvest.status,200);
  }
  const upgradedTool=await api("/api/v3/gathering/tools/upgrade",{method:"POST",body:{toolId:pickaxe.id,requestId:"toolupgradepickaxe001"}});
  assert.equal(upgradedTool.status,201,JSON.stringify(upgradedTool.data));
  assert.equal(upgradedTool.data.rarity,2);
  assert.equal(upgradedTool.data.maxDurability,120);
  const upgradeReplay=await api("/api/v3/gathering/tools/upgrade",{method:"POST",body:{toolId:pickaxe.id,requestId:"toolupgradepickaxe001"}});
  assert.equal(upgradeReplay.status,200);
  const moreOre=await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId:"aether-southfield-ore",toolId:pickaxe.id,requestId:"toolgatherore004"}});
  assert.equal(moreOre.status,200);
  const refined=await api("/api/v3/crafting/refine",{method:"POST",body:{recipeId:"smelt-common-ore",requestId:"refinecommonore0001"}});
  assert.equal(refined.status,201,JSON.stringify(refined.data));
  assert.equal(refined.data.output.id,"ingot");
  const refinedReplay=await api("/api/v3/crafting/refine",{method:"POST",body:{recipeId:"smelt-common-ore",requestId:"refinecommonore0001"}});
  assert.equal(refinedReplay.status,200);
  const marketListing=await api("/api/v3/crafting/market/list",{method:"POST",body:{materialId:"realm-essence",grade:"common",quantity:1,requestId:"marketlisting001",price:{wood:1,stone:0,essence:0}}});
  assert.equal(marketListing.status,201,JSON.stringify(marketListing.data));
  const marketListingReplay=await api("/api/v3/crafting/market/list",{method:"POST",body:{materialId:"realm-essence",grade:"common",quantity:1,requestId:"marketlisting001",price:{wood:1,stone:0,essence:0}}});
  assert.equal(marketListingReplay.status,200);
  assert.equal(marketListingReplay.data.alreadyListed,true);
  assert.equal(marketListingReplay.data.listing.id,marketListing.data.listing.id);
  const ownPurchase=await api("/api/v3/crafting/market/buy",{method:"POST",body:{listingId:marketListing.data.listing.id,requestId:"buyownlisting0001"}});
  assert.equal(ownPurchase.status,403);
  const marketCancel=await api("/api/v3/crafting/market/cancel",{method:"POST",body:{listingId:marketListing.data.listing.id}});
  assert.equal(marketCancel.status,200);
  const marketState=await api("/api/v3/crafting/market");
  assert.equal(marketState.status,200);
  assert.ok(marketState.data.myListings.some(listing=>listing.id===marketListing.data.listing.id&&listing.status==="cancelled"));
  // Repair durability is covered by the dedicated gathering Worker integration test.

  for (const stage of ["welcome-letter","commander-tour","academy"]) {
    const result = await api("/api/v3/identity/stage",{method:"POST",body:{stage}});
    assert.equal(result.status,200);
    assert.equal(result.data.identity.stage,stage);
  }
  const backwards = await api("/api/v3/identity/stage",{method:"POST",body:{stage:"welcome-letter"}});
  assert.equal(backwards.status,409);

  const save = await api("/api/save",{method:"PUT",body:{save:{character:{name:"Integration Test"},presentation:{sound:true}}}});
  assert.equal(save.status,200);
  for(let attempt=0;attempt<4;attempt++){
    const failedLogin=await api("/api/login",{method:"POST",auth:false,body:{email,password:"Incorrect-Password-42"}});
    assert.equal(failedLogin.status,401);
  }
  const fifthFailure=await api("/api/login",{method:"POST",auth:false,body:{email,password:"Incorrect-Password-42"}});
  assert.equal(fifthFailure.status,429);
  const lockedLogin=await api("/api/login",{method:"POST",auth:false,body:{email,password:"Incorrect-Password-42"}});
  assert.equal(lockedLogin.status,429);
  const beforeReset = await api("/api/save");
  assert.equal(beforeReset.status,200);
  assert.equal(beforeReset.data.save.character.name,"Integration Test");

  // A reset must remain scoped to its owner; another account's cloud save is shared only by its own session.
  const otherRegistered=await api("/api/register",{method:"POST",auth:false,body:{username:unique+"other",email:"other-"+email,password}});
  assert.equal(otherRegistered.status,201);
  const otherPlayerToken=otherRegistered.data.token;
  token=otherPlayerToken;
  const otherSave=await api("/api/save",{method:"PUT",body:{save:{character:{name:"Other Account Must Survive"},presentation:{sound:true}}}});
  assert.equal(otherSave.status,200);
  token=firstPlayerToken;

  const reset = await api("/api/account/reset",{method:"POST",body:{}});
  assert.equal(reset.status,200);
  assert.equal(reset.data.characterCreationRequired,true);

  const afterResetIdentity = await api("/api/v3/identity");
  assert.equal(afterResetIdentity.status,200);
  assert.equal(afterResetIdentity.data.identity.selected,false);
  const afterResetSave = await api("/api/save");
  assert.equal(afterResetSave.status,200);
  assert.equal(afterResetSave.data.save,null);
  const unlockedLogin=await api("/api/login",{method:"POST",auth:false,body:{email,password}});
  assert.equal(unlockedLogin.status,200);
  assert.ok(unlockedLogin.data.token);

  const stillSignedIn = await api("/api/me");
  assert.equal(stillSignedIn.status,200);
  assert.equal(stillSignedIn.data.user.username,unique);
  token=otherPlayerToken;
  const otherSaveAfterReset=await api("/api/save");
  assert.equal(otherSaveAfterReset.status,200);
  assert.equal(otherSaveAfterReset.data.save.character.name,"Other Account Must Survive");
  const otherAccountAfterReset=await api("/api/me");
  assert.equal(otherAccountAfterReset.status,200);
  assert.equal(otherAccountAfterReset.data.user.username,unique+"other");
  token=firstPlayerToken;
});

test("local Worker enforces case-insensitive username uniqueness without email verification delivery", async () => {
  const firstPlayerToken=token;
  const duplicate = await api("/api/register",{method:"POST",auth:false,body:{username:unique.toUpperCase(),email:"other-"+email,password}});
  assert.equal(duplicate.status,409);

  const removedVerificationRoute = await api("/api/v3/identity/founder-verification/start",{method:"POST",auth:false,body:{email:"odin39586@gmail.com"}});
  assert.equal(removedVerificationRoute.status,404);

  const testIp="198.51.100.42";
  const secondSignup = await api("/api/register",{method:"POST",auth:false,ip:testIp,body:{username:unique+"alt",email:"alt-"+email,password}});
  assert.equal(secondSignup.status,201);
  assert.ok(secondSignup.data.token);

  const founderEmailClaim=await api("/api/register",{method:"POST",auth:false,body:{username:"OrdinaryPlayer",email:"odin39586@gmail.com",password}});
  assert.equal(founderEmailClaim.status,403);
  const founderWithoutCode=await api("/api/register",{method:"POST",auth:false,body:{username:"OJ_Founder",email:"odin39586@gmail.com",password}});
  assert.equal(founderWithoutCode.status,403);
  const founderWrongCode=await api("/api/register",{method:"POST",auth:false,body:{username:"OJ_Founder",email:"odin39586@gmail.com",password,founderBootstrapCode:"incorrect-code"}});
  assert.equal(founderWrongCode.status,403);
  const founder = await api("/api/register",{method:"POST",auth:false,body:{username:"OJ_Founder",email:"odin39586@gmail.com",password,founderBootstrapCode:"TEST_ONLY_FOUNDER_SETUP_KEY__2026_12_15__Q7R4"}});
  assert.equal(founder.status,201);
  const duplicateFounder=await api("/api/register",{method:"POST",auth:false,body:{username:"OJ_Founder",email:"odin39586@gmail.com",password,founderBootstrapCode:"TEST_ONLY_FOUNDER_SETUP_KEY__2026_12_15__Q7R4"}});
  assert.equal(duplicateFounder.status,409);
  const playerToken=secondSignup.data.token;
  token=founder.data.token;
  const assignedModerator=await api("/api/staff/assign",{method:"POST",body:{username:unique,role:"moderator"}});
  assert.equal(assignedModerator.status,200);
  token=firstPlayerToken;
  const moderatorEmailBanList=await api("/api/admin/email-bans");
  assert.equal(moderatorEmailBanList.status,403);
  const moderatorEmailBan=await api("/api/admin/email-ban",{method:"POST",body:{email:"unauthorized-"+email,reason:"Must be Founder-only"}});
  assert.equal(moderatorEmailBan.status,403);
  const moderatorEmailUnban=await api("/api/admin/email-unban",{method:"POST",body:{email:"unauthorized-"+email}});
  assert.equal(moderatorEmailUnban.status,403);
  const moderatorIpBanList=await api("/api/admin/ip-bans");
  assert.equal(moderatorIpBanList.status,403);
  const moderatorIpHistory=await api("/api/admin/ip-history?username="+encodeURIComponent(unique));
  assert.equal(moderatorIpHistory.status,403);
  const moderatorIpBan=await api("/api/admin/ip-ban",{method:"POST",body:{ipAddress:"198.51.100.90",reason:"Must be Founder-only"}});
  assert.equal(moderatorIpBan.status,403);
  token=founder.data.token;

  const emailBan = await api("/api/admin/email-ban",{method:"POST",body:{email:"alt-"+email,reason:"Repeated account abuse"}});
  assert.equal(emailBan.status,200);
  assert.equal(emailBan.data.accountsAffected,1);

  token=playerToken;
  const blockedSession = await api("/api/me");
  assert.equal(blockedSession.status,401);

  const blockedLogin = await api("/api/login",{method:"POST",auth:false,body:{email:"alt-"+email,password}});
  assert.equal(blockedLogin.status,403);

  const blockedRegistration = await api("/api/register",{method:"POST",auth:false,body:{username:unique+"third",email:"alt-"+email,password}});
  assert.equal(blockedRegistration.status,403);

  token=founder.data.token;
  const unban = await api("/api/admin/email-unban",{method:"POST",body:{email:"alt-"+email}});
  assert.equal(unban.status,200);

  const ipHistory=await api("/api/admin/ip-history?username="+encodeURIComponent(unique+"alt"));
  assert.equal(ipHistory.status,200);
  assert.ok(ipHistory.data.addresses.some(item=>item.ip_address===testIp));
  const ipBan=await api("/api/admin/ip-ban",{method:"POST",body:{ipAddress:testIp,reason:"Repeated abuse from this network"}});
  assert.equal(ipBan.status,200);
  assert.equal(ipBan.data.accountsSeen,1);
  token=playerToken;
  const blockedByIp=await api("/api/me",{ip:testIp});
  assert.equal(blockedByIp.status,401);
  const blockedIpRegistration=await api("/api/register",{method:"POST",auth:false,ip:testIp,body:{username:unique+"ipblocked",email:"ipblocked-"+email,password}});
  assert.equal(blockedIpRegistration.status,403);
  token=founder.data.token;
  const ipUnban=await api("/api/admin/ip-unban",{method:"POST",body:{ipAddress:testIp}});
  assert.equal(ipUnban.status,200);
  const restoredLogin=await api("/api/login",{method:"POST",auth:false,ip:testIp,body:{email:"alt-"+email,password}});
  assert.equal(restoredLogin.status,200);
  token=restoredLogin.data.token;

  token=founder.data.token;
  const accountBan=await api("/api/admin/ban",{method:"POST",body:{username:unique+"alt",reason:"Severe repeated abuse"}});
  assert.equal(accountBan.status,200);
  token=restoredLogin.data.token;
  const blockedAccountSession=await api("/api/me");
  assert.equal(blockedAccountSession.status,401);
  const blockedAccountLogin=await api("/api/login",{method:"POST",auth:false,body:{email:"alt-"+email,password}});
  assert.equal(blockedAccountLogin.status,403);
  token=founder.data.token;
  const accountUnban=await api("/api/admin/unban",{method:"POST",body:{username:unique+"alt"}});
  assert.equal(accountUnban.status,200);
  const allowedLogin = await api("/api/login",{method:"POST",auth:false,body:{email:"alt-"+email,password}});
  assert.equal(allowedLogin.status,200);
  assert.ok(allowedLogin.data.token);
});
