#!/usr/bin/env python3
"""Validate the generated prototype bundle without calling it production art."""
import json, struct, sys
from pathlib import Path

root=Path(sys.argv[1] if len(sys.argv)>1 else "build/v3-procedural-prototypes")
manifest_path=root/"prototype-manifest.json"
if not manifest_path.is_file():
    raise SystemExit("Missing prototype-manifest.json")
manifest=json.loads(manifest_path.read_text())
assert manifest.get("productionReady") is False, "Prototype bundle must never self-label as production ready"
assert manifest.get("lineageCount")==35, "Expected 35 lineage prototypes"
assert len(manifest.get("lineages",[]))==35, "Expected 35 lineage records"
assert sum(item.get("kind")=="Human" for item in manifest["lineages"])==5, "Expected five human variants"
assert sum(item.get("kind")=="Magical Creature" for item in manifest["lineages"])==30, "Expected thirty magical creature lineages"
source_manifest=Path("assets/3d/manifest.json")
if source_manifest.is_file():
    expected_ids={item["id"] for item in json.loads(source_manifest.read_text())["lineages"]}
    generated_ids={item["id"] for item in manifest["lineages"]}
    assert generated_ids==expected_ids, f"Generated lineage set differs from canonical manifest: missing={sorted(expected_ids-generated_ids)} extra={sorted(generated_ids-expected_ids)}"
required_animations={"idle","move","attack","dodge","hit","cast","gather"}
for item in manifest["lineages"]:
    assert item["status"]=="procedural-prototype", item["id"]
    glb=root/item["glb"]
    assert glb.is_file() and glb.stat().st_size>64, f"Missing/empty GLB: {glb}"
    with glb.open("rb") as stream:
        magic,version,length=struct.unpack("<4sII",stream.read(12))
        chunk_length,chunk_type=struct.unpack("<II",stream.read(8))
        gltf=json.loads(stream.read(chunk_length))
    assert magic==b"glTF" and version==2 and length==glb.stat().st_size, f"Invalid GLB header: {glb}"
    assert chunk_type==0x4E4F534A, f"Missing GLB JSON chunk: {glb}"
    assert gltf.get("meshes"), f"GLB has no mesh geometry: {glb}"
    assert gltf.get("skins") and gltf["skins"][0].get("joints"), f"GLB has no weighted armature: {glb}"
    glb_animations={entry.get("name") for entry in gltf.get("animations",[])}
    assert required_animations.issubset(glb_animations), f"GLB is missing animation tracks: {glb}"
    mapped_materials=[material for material in gltf.get("materials",[]) if material.get("normalTexture") and material.get("pbrMetallicRoughness",{}).get("baseColorTexture") and material.get("pbrMetallicRoughness",{}).get("metallicRoughnessTexture")]
    assert mapped_materials and len(gltf.get("images",[]))>=3, f"GLB is missing embedded PBR textures: {glb}"
    rig=json.loads((root/item["rig"]).read_text())
    assert rig["rigFamily"]==item["rigFamily"]
    assert required_animations.issubset(set(rig["animations"]))
    # Validate visible anatomy landmarks in the exported skinned mesh nodes,
    # not merely the presence of a generic armature and animation names.
    mesh_nodes={node.get("name","") for node in gltf.get("nodes",[]) if node.get("mesh") is not None}
    required_landmarks={
      "humanoid":("-head","-torso","-helmet-dome","-chest-armor"),
      "dragon":("-skull","-wing-membrane-","-tail-link-"),
      "winged":("-skull","-beak","-feathered-wing-"),
      "quadruped":("-skull","-paw-","-tail-base"),
      "serpentine":("-serpent-skull","-coil-","-fin-"),
      "aquatic":("-aquatic-skull","-gill-","-tail-fluke"),
      "spirit":("-hood","-floating-crystal-","-flowing-mantle"),
      "golem":("-stone-face","-stone-core","-rune-armor")
    }
    family=rig["rigFamily"]
    assert family in required_landmarks, f"Unknown rig family {family}: {item['id']}"
    missing=[token for token in required_landmarks[family] if not any(token in name for name in mesh_nodes)]
    assert not missing, f"Missing {family} anatomy landmarks for {item['id']}: {missing}"
    assert len(item["textures"])==4 and all((root/path).is_file() for path in item["textures"])
    assert len(item["renders"])==4 and all((root/path).is_file() for path in item["renders"])
print("Validated 35 distinct procedural GLB prototypes, rig descriptions, seven animation tracks, PBR maps and four review renders each.")
print("These remain prototypes; production-ready lineage count is still 0/35.")
