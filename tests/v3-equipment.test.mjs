import test from "node:test";
import assert from "node:assert/strict";
import { V3_SPECIES_FAMILIES, V3_SPECIES_EQUIPMENT, V3_LINEAGE_KIT_DEFINITIONS, getV3SpeciesFamily, getV3LineageId, getV3LineageSignatureKit, getV3EquipmentForCharacter, validateV3EquipmentFit } from "../worker/src/v3-equipment.js";
import { handleV3Equipment } from "../worker/src/v3-equipment-api.js";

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

test("five legacy human variants, three elven starters and thirty creature lineages have unique signature equipment kits", () => {
  assert.equal(V3_LINEAGE_KIT_DEFINITIONS.length,38);
  for (const [lineageId] of V3_LINEAGE_KIT_DEFINITIONS) {
    const kit=getV3LineageSignatureKit({species:lineageId});
    assert.equal(kit.length,3,lineageId+" must have weapon, armor and tool");
    assert.deepEqual(new Set(kit.map(entry=>entry.slot)),new Set(["weapon","armor","tool"]));
  }
  assert.equal(getV3LineageId({variant:"Mage",kind:"Human"}),"human-mage");
  assert.equal(getV3LineageId({archetype:"human-berserker",lineage:"Human",kind:"Human"}),"human-knight");
  assert.equal(getV3LineageId({archetype:"human-bowman",lineage:"Human",kind:"Human"}),"human-ranger");
  assert.equal(getV3LineageId({archetype:"human-sorcerer",lineage:"Human",kind:"Human"}),"human-mage");
  for (const id of ["elven-ranger","elven-mage","elven-healer"]) {
    assert.equal(getV3LineageId({archetype:id,lineage:"Elf",kind:"Human"}),id);
    assert.equal(getV3LineageSignatureKit({archetype:id,lineage:"Elf",kind:"Human"}).length,3);
    assert.equal(validateV3EquipmentFit({character:{archetype:id,lineage:"Elf",kind:"Human"},equipmentId:id+"-signature-weapon"}).ok,true);
  }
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


function equipmentApiDb(character={kind:"Human",variant:"Hybrid",species:"Human"}) {
  const inventory=new Map(),loadouts=new Map();
  const DB={
    prepare(sql){
      let args=[];
      const statement={
        bind(...values){args=values;return statement;},
        async first(){
          if(sql.includes("SELECT character_json"))return {character_json:JSON.stringify(character)};
          if(sql.includes("SELECT equipment_id FROM v3_character_equipment_inventory"))return inventory.has(args[2])?{equipment_id:args[2]}:null;
          return null;
        },
        async all(){
          if(sql.includes("FROM v3_character_equipment_inventory"))return {results:[...inventory.values()]};
          if(sql.includes("FROM v3_character_equipment_loadouts"))return {results:[...loadouts.values()]};
          return {results:[]};
        },
        async run(){
          if(sql.includes("INSERT OR IGNORE INTO v3_character_equipment_inventory"))inventory.set(args[2],{equipment_id:args[2],acquired_at:args[3],acquisition_source:"lineage-starter-kit"});
          if(sql.includes("INSERT OR IGNORE INTO v3_character_equipment_loadouts"))loadouts.set("field",{loadout_key:"field",selected_json:args[2],updated_at:args[3]});
          if(sql.includes("INSERT INTO v3_character_equipment_loadouts"))loadouts.set(args[2],{loadout_key:args[2],selected_json:args[3],updated_at:args[4]});
          return {meta:{changes:1}};
        }
      };
      return statement;
    },
    async batch(statements){const results=[];for(const statement of statements)results.push(await statement.run());return results;}
  };
  return DB;
}
const equipmentHeaders={};

test("equipment API seeds and persists a character's own signature kit and field loadout",async()=>{
  const env={DB:equipmentApiDb()};
  const url=new URL("https://example.test/api/v3/equipment?slot=1");
  const response=await handleV3Equipment(new Request(url),env,url,{id:"player-a"},equipmentHeaders);
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.inventory.length,3);
  assert.ok(data.compatibleCatalogue.length>=3);
  const selected=data.loadouts[0].selected;
  const saveUrl=new URL("https://example.test/api/v3/equipment");
  const save=await handleV3Equipment(new Request(saveUrl,{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({slot:1,selected})}),env,saveUrl,{id:"player-a"},equipmentHeaders);
  assert.equal(save.status,200);
  assert.deepEqual((await save.json()).selected,selected);
});

test("equipment API rejects cross-lineage gear, unowned gear and duplicate slot assignment",async()=>{
  const env={DB:equipmentApiDb()};
  const getUrl=new URL("https://example.test/api/v3/equipment?slot=1");
  await handleV3Equipment(new Request(getUrl),env,getUrl,{id:"player-a"},equipmentHeaders);
  const url=new URL("https://example.test/api/v3/equipment");
  const send=selected=>handleV3Equipment(new Request(url,{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({slot:1,selected})}),env,url,{id:"player-a"},equipmentHeaders);
  assert.equal((await send({weapon:"aetherwing-dragon-signature-weapon"})).status,400);
  assert.equal((await send({weapon:"human-wardens-longblade"})).status,403);
  assert.equal((await send({weapon:"human-hybrid-signature-weapon",armor:"human-hybrid-signature-weapon"})).status,400);
});
