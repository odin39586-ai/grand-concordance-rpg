import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateV3DAssetManifest } from "../scripts/v3-3d-assets.js";

const manifest=JSON.parse(readFileSync(new URL("../assets/3d/manifest.json",import.meta.url),"utf8"));

test("3D showcase manifest covers five legacy humans, three elven starters and thirty creature lineages",()=>{
 const result=validateV3DAssetManifest(manifest);
 assert.equal(result.ok,true,result.errors.join("; "));
 assert.equal(result.counts.human,5);
 assert.equal(result.counts.elf,3);
 assert.equal(result.counts.creature,30);
 assert.equal(result.total,38);
});

test("unproduced assets are clearly counted and cannot be mistaken for final models",()=>{
 const result=validateV3DAssetManifest(manifest);
 assert.equal(result.counts.productionReady,0);
 assert.equal(result.counts.notProduced,38);
 assert.equal(manifest.status,"blocked-on-production-art");
 assert.ok(manifest.lineages.every(item=>item.assets.glb===null&&item.status==="not-produced"));
});

test("production-ready status requires safe existing GLB, rig, PBR, render, animation and equipment files",()=>{
 const copy=structuredClone(manifest);
 const item=copy.lineages[0];
 item.status="production-ready";
 item.assets={glb:"models/hybrid.glb",rig:"rigs/hybrid.json",materials:["pbr/baseColor.png","pbr/normal.png","pbr/roughness.png","pbr/metallic.png"],renders:["renders/front.png","renders/side.png","renders/back.png","renders/three-quarter.png"],animations:["animations/idle.glb","animations/move.glb","animations/attack.glb","animations/dodge.glb","animations/hit.glb","animations/cast.glb","animations/gather.glb"],equipment:{weapon:"gear/weapon.glb",armor:"gear/armor.glb",gatheringTool:"gear/tool.glb"}};
 const incomplete=validateV3DAssetManifest(copy);
 assert.equal(incomplete.ok,false);
 const complete=validateV3DAssetManifest(copy,{fileExists:()=>true});
 assert.equal(complete.ok,true,complete.errors.join("; "));
});

test("manifest validator rejects path traversal and duplicate lineage identifiers",()=>{
 const copy=structuredClone(manifest);
 copy.lineages[1].id=copy.lineages[0].id;
 copy.lineages[0].status="production-ready";
 copy.lineages[0].assets={glb:"../outside.glb"};
 const result=validateV3DAssetManifest(copy,{fileExists:()=>true});
 assert.equal(result.ok,false);
 assert.ok(result.errors.some(error=>error.includes("unique lowercase slugs")));
 assert.ok(result.errors.some(error=>error.includes("unsafe production asset path")));
});

test("free Blender pipeline builds explicitly-labelled prototypes without changing production readiness",()=>{
 const generator=readFileSync(new URL("../scripts/generate-v3-procedural-3d.py",import.meta.url),"utf8");
 const validator=readFileSync(new URL("../scripts/validate-v3-procedural-3d.py",import.meta.url),"utf8");
 const workflow=readFileSync(new URL("../.github/workflows/v3-procedural-3d-prototypes.yml",import.meta.url),"utf8");
 assert.match(generator,/CREATURES = \[/);
 assert.match(generator,/ANIMATIONS = \["idle","move","attack","dodge","hit","cast","gather"\]/);
 assert.match(generator,/status":"procedural-prototype"/);
 assert.match(generator,/productionReady":False/);
 assert.match(generator,/export_nla_strips=True/);
 assert.match(generator,/def create_armature\(name, family\)/);
 assert.match(generator,/elif family=="aquatic"/);
 assert.match(generator,/foreleg\.L/);
 assert.match(validator,/expected_families/);
 assert.match(validator,/required_bones/);
 assert.match(validator,/item\["id"\]=="faerie"/);
 assert.match(validator,/productionReady/);
 assert.match(validator,/magic==b"glTF"/);
 assert.match(workflow,/sudo apt-get install --yes blender/);
 assert.match(workflow,/retention-days: 30/);
});

test("3D preview includes all 38 canonical lineages, including the three elven starters",()=>{
 const source=readFileSync(new URL("../world3d.js",import.meta.url),"utf8");
 const roster=source.match(/const GC3D_PREVIEW_ROSTER=\\[([\\s\\S]*?)\\n  \\];/);
 assert.ok(roster,"3D preview roster is present");
 assert.equal((roster[1].match(/\\["[^"]+","(?:Human|Elf|Creature)"\\]/g)||[]).length,38);
 for(const lineage of ["Elven Ranger","Elven Mage","Elven Healer"])assert.match(roster[1],new RegExp(lineage));
 assert.match(source,/function addElfSignature/);
});
test("3D realm preview provides distinct landmark treatments for all seven realms",()=>{
 const source=readFileSync(new URL("../world3d.js",import.meta.url),"utf8");
 for(const realm of ["aether","verdant","pyra","tide","sky","umbra","frost"])assert.match(source,new RegExp("realmKey==='"+realm+"'"));
 assert.match(source,/UmbralSilverEclipseRing/);
 assert.match(source,/SkyrendFloatingIsle/);
 assert.match(source,/FrostboundCrystalPillar/);
});
test("3D preview exposes all seven core animation actions",()=>{
 const source=readFileSync(new URL("../world3d.js",import.meta.url),"utf8");
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
 for(const action of ["idle","walk","attack","dodge","hit","cast","gather"])assert.match(html,new RegExp('value="'+action+'"'));
 assert.match(source,/mode==='dodge'/);
 assert.match(source,/mode==='hit'/);
});
