import test from "node:test";
import assert from "node:assert/strict";
import { V3_SPECIES_EQUIPMENT, V3_LINEAGE_KIT_DEFINITIONS, getV3LineageSignatureKit, getV3EquipmentForCharacter, getV3LineageId, validateV3EquipmentFit } from "../worker/src/v3-equipment.js";

test("every approved lineage has a separate masterwork weapon, armor and tool",()=>{
  assert.equal(V3_LINEAGE_KIT_DEFINITIONS.length,35);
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
