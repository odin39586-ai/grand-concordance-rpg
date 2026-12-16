import test from "node:test";
import assert from "node:assert/strict";
import { getV3PersonalCampaign, validateV3PersonalCampaignAdvance, normalizeV3RelationshipBond, validateV3RelationshipBond } from "../worker/src/v3-character-campaigns.js";
import { getV3EvolutionAppearance, getV3AwakeningMaterialId, validateV3Awakening, validateV3MainCharacterRoster } from "../worker/src/v3-character-progression.js";

test("personal campaigns are authored for both sides and lineage families",()=>{
 const light=getV3PersonalCampaign({campaign:"light",character:{name:"Ember",variant:"Ember Dragon",speciesFamily:"dragon"}});
 const dark=getV3PersonalCampaign({campaign:"dark",character:{name:"Ember",variant:"Ember Dragon",speciesFamily:"dragon"}});
 assert.equal(light.chapters.length,3);
 assert.match(light.chapters[0].description,/ancestral sky-roost/);
 assert.notEqual(light.chapters[1].description,dark.chapters[1].description);
 assert.equal(light.chapters[0].status,"available");
 assert.equal(light.chapters[1].status,"locked");
});

test("personal campaign chapters advance in order only after a verified victory",()=>{
 assert.equal(validateV3PersonalCampaignAdvance({campaign:"light",chapterId:"origin",verifiedVictory:true}).ok,true);
 assert.equal(validateV3PersonalCampaignAdvance({campaign:"dark",chapterId:"legacy",verifiedVictory:true}).ok,false);
 assert.equal(validateV3PersonalCampaignAdvance({campaign:"light",chapterId:"origin",verifiedVictory:false}).ok,false);
 assert.equal(validateV3PersonalCampaignAdvance({campaign:"neutral",chapterId:"origin",verifiedVictory:true}).ok,false);
});

test("relationship bonds require two different slots and a verified co-adventure",()=>{
 assert.deepEqual(validateV3RelationshipBond({slotA:1,slotB:2,existingBond:10,verifiedTogether:true}),{ok:true,slotA:1,slotB:2,bond:15,increase:5});
 assert.equal(validateV3RelationshipBond({slotA:2,slotB:2,verifiedTogether:true}).ok,false);
 assert.equal(validateV3RelationshipBond({slotA:1,slotB:3,verifiedTogether:false}).ok,false);
 assert.equal(validateV3RelationshipBond({slotA:1,slotB:2,existingBond:100,verifiedTogether:true}).ok,false);
 assert.equal(normalizeV3RelationshipBond(999),100);
});

test("all lineage families receive three distinct evolution forms and awakening",()=>{
 for(const family of ["humanoid","dragon","winged","quadruped","serpentine","aquatic","insectoid","golem","spirit"]){
  const forms=[1,2,3].map(stage=>getV3EvolutionAppearance({lineage:family,speciesFamily:family,evolutionStage:stage}).form);
  assert.equal(new Set(forms).size,3);
  const awakened=getV3EvolutionAppearance({lineage:family,speciesFamily:family,evolutionStage:3,awakened:true});
  assert.match(awakened.form,/Awakened/);
  assert.equal(awakened.visualKey,family+"-awakened");
 }
});

test("awakening materials are lineage-specific and companions remain ineligible",()=>{
 assert.notEqual(getV3AwakeningMaterialId("Ember Dragon"),getV3AwakeningMaterialId("Frost Dragon"));
 assert.equal(validateV3Awakening({progress:{role:"companion",rarity:7,evolutionStage:3},uniqueMaterialOwned:true,awakeningQuestComplete:true,finalBossDefeated:true}).ok,false);
 assert.equal(validateV3Awakening({progress:{role:"main",rarity:7,evolutionStage:3},uniqueMaterialOwned:true,awakeningQuestComplete:true,finalBossDefeated:true}).ok,true);
 assert.equal(validateV3MainCharacterRoster([{role:"main"},{role:"companion"}]).ok,true);
 assert.equal(validateV3MainCharacterRoster([{role:"companion"}]).ok,false);
 assert.equal(validateV3MainCharacterRoster([{role:"main"},{role:"main"},{role:"main"},{role:"main"}]).ok,false);
});
