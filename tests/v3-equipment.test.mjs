import test from "node:test";
import assert from "node:assert/strict";
import { V3_SPECIES_FAMILIES, V3_SPECIES_EQUIPMENT, V3_LINEAGE_KIT_DEFINITIONS, getV3SpeciesFamily, getV3LineageId, getV3LineageSignatureKit, getV3EquipmentForCharacter, validateV3EquipmentFit } from "../worker/src/v3-equipment.js";

test("species lineages resolve to anatomy-specific equipment families", () => {
  assert.equal(getV3SpeciesFamily({species:"Aetherwing Dragon"}), "dragon");
  assert.equal(getV3SpeciesFamily({lineage:"phoenix"}), "winged");
  assert.equal(getV3SpeciesFamily({variant:"Human"}), "humanoid");
  assert.equal(getV3SpeciesFamily({speciesFamily:"serpentine"}), "serpentine");
  assert.equal(getV3SpeciesFamily({kind:"Creature",species:"unlisted-creature"}), "unknown");
});

test("dragons cannot equip humanoid swords, armor or hand-held tools", () => {
  const dragon = {species:"dragon"};
  assert.equal(validateV3EquipmentFit({character:dragon,equipmentId:"human-wardens-longblade"}).ok, false);
  assert.equal(validateV3EquipmentFit({character:dragon,equipmentId:"human-aetherweave-plate"}).ok, false);
  assert.equal(validateV3EquipmentFit({character:dragon,equipmentId:"human-surveyors-pick"}).ok, false);
  assert.equal(validateV3EquipmentFit({character:{kind:"Creature",species:"unlisted-creature"},equipmentId:"human-wardens-longblade"}).ok, false);
  assert.equal(validateV3EquipmentFit({character:dragon,equipmentId:"dragon-emberclaw-runes"}).ok, true);
  assert.equal(validateV3EquipmentFit({character:dragon,equipmentId:"dragon-elder-scale-mantle",expectedSlot:"armor"}).ok, true);
});

test("each non-humanoid family receives equipment fitted to its anatomy and rig", () => {
  for (const family of Object.keys(V3_SPECIES_FAMILIES).filter(name=>name!=="humanoid")) {
    const matching = getV3EquipmentForCharacter({speciesFamily:family});
    assert.ok(matching.length > 0, family+" must have authored equipment");
    for (const entry of matching) {
      assert.equal(entry.speciesFamily, family);
      assert.equal(entry.compatibleFamilies.includes(family), true);
      assert.equal(V3_SPECIES_FAMILIES[family].attachments.includes(entry.attachment), true);
      assert.ok(entry.rig);
      assert.ok(entry.visual);
    }
  }
});

test("equipment fit rejects unknown ids, wrong slots and mismatched body attachments", () => {
  const phoenix = {species:"phoenix"};
  assert.equal(validateV3EquipmentFit({character:phoenix,equipmentId:"missing-item"}).ok, false);
  assert.equal(validateV3EquipmentFit({character:phoenix,equipmentId:"phoenix-cinderwing-mail",expectedSlot:"weapon"}).ok, false);
  assert.equal(validateV3EquipmentFit({character:phoenix,equipmentId:"phoenix-cinderwing-mail",expectedSlot:"armor"}).ok, true);
});

test("all five human variants and thirty creature lineages have unique signature equipment kits", () => {
  assert.equal(V3_LINEAGE_KIT_DEFINITIONS.length,35);
  for (const [lineageId] of V3_LINEAGE_KIT_DEFINITIONS) {
    const kit=getV3LineageSignatureKit({species:lineageId});
    assert.equal(kit.length,3,lineageId+" must have weapon, armor and tool");
    assert.deepEqual(new Set(kit.map(entry=>entry.slot)),new Set(["weapon","armor","tool"]));
  }
  assert.equal(getV3LineageId({variant:"Mage",kind:"Human"}),"human-mage");
  assert.equal(getV3LineageId({species:"Aetherwing Dragon"}),"aetherwing-dragon");
  assert.equal(getV3LineageId({species:"dragon",variant:"Ember Dragon",kind:"Creature"}),"ember-dragon");
  assert.equal(getV3LineageId({variant:"Griffin",kind:"Creature"}),"griffon");
});

test("signature equipment cannot be transferred between different lineages", () => {
  assert.equal(validateV3EquipmentFit({character:{species:"Ember Dragon"},equipmentId:"frost-dragon-signature-weapon"}).ok,false);
  assert.equal(validateV3EquipmentFit({character:{species:"Mage",kind:"Human"},equipmentId:"human-knight-signature-weapon"}).ok,false);
  assert.equal(validateV3EquipmentFit({character:{species:"Frost Dragon"},equipmentId:"frost-dragon-signature-armor"}).ok,true);
});

test("dragon throat fittings and insectoid carapace attachments are supported by their rigs", () => {
  assert.equal(validateV3EquipmentFit({character:{species:"dragon"},equipmentId:"dragon-stormbreath-focus"}).ok,true);
  assert.equal(validateV3EquipmentFit({character:{speciesFamily:"insectoid"},equipmentId:"insectoid-mantis-carapace",expectedSlot:"armor"}).ok,true);
  assert.equal(validateV3EquipmentFit({character:{speciesFamily:"insectoid"},equipmentId:"insectoid-mandible-excavator",expectedSlot:"tool"}).ok,true);
});

test("equipment catalogue has distinct weapon, armor and tool identities", () => {
  assert.ok(V3_SPECIES_EQUIPMENT.some(entry=>entry.slot==="weapon"));
  assert.ok(V3_SPECIES_EQUIPMENT.some(entry=>entry.slot==="armor"));
  assert.ok(V3_SPECIES_EQUIPMENT.some(entry=>entry.slot==="tool"));
  assert.notEqual(
    V3_SPECIES_EQUIPMENT.find(entry=>entry.id==="dragon-emberclaw-runes").rig,
    V3_SPECIES_EQUIPMENT.find(entry=>entry.id==="human-wardens-longblade").rig
  );
});

test("every canonical lineage resolves to its authored rig family and aliases keep their signature kit", () => {
  for (const [lineageId, , expectedFamily] of V3_LINEAGE_KIT_DEFINITIONS) {
    assert.equal(getV3SpeciesFamily({species:lineageId}), expectedFamily, lineageId+" must resolve to its authored rig family");
    assert.equal(getV3LineageSignatureKit({species:lineageId}).length, 3, lineageId+" must resolve all three signature pieces");
  }
  assert.equal(getV3LineageId({species:"Celestial Phoenix"}), "phoenix");
  assert.equal(getV3LineageId({species:"Griffin"}), "griffon");
  assert.equal(getV3SpeciesFamily({species:"Griffon"}), "winged");
  assert.equal(validateV3EquipmentFit({character:{species:"Celestial Phoenix"},equipmentId:"phoenix-signature-weapon"}).ok, true);
});
