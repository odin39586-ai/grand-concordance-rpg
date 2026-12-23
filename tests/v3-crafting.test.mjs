import test from "node:test";
import { getV3CraftingProfessions, getV3CraftingRecipes, validateV3Craft } from "../worker/src/v3-crafting.js";
import assert from "node:assert/strict";
import { V3_SPECIES_EQUIPMENT, V3_LINEAGE_KIT_DEFINITIONS, getV3LineageSignatureKit, getV3EquipmentForCharacter, getV3LineageId, validateV3EquipmentFit } from "../worker/src/v3-equipment.js";

test("every approved lineage has a separate masterwork weapon, armor and tool",()=>{
  assert.equal(V3_LINEAGE_KIT_DEFINITIONS.length,38);
  for(const [lineageId,,family] of V3_LINEAGE_KIT_DEFINITIONS){
    const character={species:lineageId,speciesFamily:family,kind:family==="humanoid"?"Human":"Magical Creature"};
    const crafted=getV3EquipmentForCharacter(character).filter(item=>item.id.startsWith(lineageId+"-masterwork-"));
    assert.deepEqual(crafted.map(item=>item.slot).sort(),["armor","tool","weapon"]);
    assert.equal(getV3LineageSignatureKit(character).length,3);
  }
});

test("masterwork equipment fits its intended lineage and rejects cross-lineage equipment",()=>{
  const dragon={species:"ember-dragon",kind:"creature"};
  const wolf={species:"wolf",kind:"creature"};
  const dragonTool="ember-dragon-masterwork-tool";
  assert.equal(validateV3EquipmentFit({character:dragon,equipmentId:dragonTool,expectedSlot:"tool"}).ok,true);
  const mismatch=validateV3EquipmentFit({character:wolf,equipmentId:dragonTool,expectedSlot:"tool"});
  assert.equal(mismatch.ok,false);
  assert.equal(mismatch.error.includes("anatomically compatible"),true);
});

test("masterwork catalogue IDs remain unique and resolve to known lineages",()=>{
  const ids=V3_SPECIES_EQUIPMENT.map(item=>item.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const item of V3_SPECIES_EQUIPMENT.filter(item=>item.id.includes("-masterwork-"))){
    assert.equal(getV3LineageId({species:item.lineageId,kind:"creature"}),item.lineageId);
  }
});

test("Phase 8 publishes a balanced sixteen-recipe profession catalogue",()=>{
  const professions=getV3CraftingProfessions(),recipes=getV3CraftingRecipes();
  assert.equal(professions.length,8);
  assert.equal(recipes.length,20);
  assert.equal(new Set(recipes.map(recipe=>recipe.id)).size,20);
  for(const profession of professions)assert.ok(recipes.some(recipe=>recipe.profession===profession),profession+" has no recipe");
  for(const recipe of recipes){
    assert.ok(["forge","arcane-loom","alembic","workbench","tannery","herbal-table","shipyard","stone-yard","pyra-forge","sky-arcane-loom","umbra-tannery","frost-stone-yard"].includes(recipe.station));
    assert.ok(recipe.rank>=1&&recipe.rank<=5);
    assert.ok(Object.keys(recipe.inputs).length>0);
    assert.ok(recipe.output.quantity>0);
  }
});

test("profession recipes require the matching station, rank and exact grade materials",()=>{
  const recipe=getV3CraftingRecipes().find(item=>item.id==="starsteel-longsword");
  const denied=validateV3Craft({recipeId:recipe.id,requestId:"phase8craftrequest01",professionRanks:{Blacksmith:3},stations:[],materials:{"ore:rare":2,"wood:uncommon":2}});
  assert.equal(denied.ok,false);
  assert.equal(denied.station,"forge");
  const allowed=validateV3Craft({recipeId:recipe.id,requestId:"phase8craftrequest02",professionRanks:{Blacksmith:3},stations:["forge"],materials:{"ore:rare":2,"wood:uncommon":2}});
  assert.equal(allowed.ok,true);
  const missing=validateV3Craft({recipeId:recipe.id,requestId:"phase8craftrequest03",professionRanks:{Blacksmith:3},stations:["forge"],materials:{"ore:rare":1,"wood:uncommon":2}});
  assert.equal(missing.ok,false);
  assert.equal(missing.missing,"ore:rare");
});

test("frontier crafting recipes cover Pyraxis, Skyrend, Umbral and Frostbound workshops",()=>{
  const recipes=getV3CraftingRecipes();
  const expected=new Map([["pyra-forge","crownfire-ingot-blade"],["sky-arcane-loom","stormglass-focus"],["umbra-tannery","gloamwyrd-harness"],["frost-stone-yard","worldroot-architectural-core"]]);
  for(const [station,id] of expected){const recipe=recipes.find(item=>item.id===id);assert.ok(recipe, "Missing "+id);assert.equal(recipe.station,station);assert.ok(recipe.rank>=4);}
});
