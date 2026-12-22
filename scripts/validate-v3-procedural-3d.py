#!/usr/bin/env python3
"""Validate the generated prototype bundle without calling it production art."""
import json, math, struct, sys
from pathlib import Path

root=Path(sys.argv[1] if len(sys.argv)>1 else "build/v3-procedural-prototypes")
manifest_path=root/"prototype-manifest.json"
if not manifest_path.is_file():
    raise SystemExit("Missing prototype-manifest.json")
manifest=json.loads(manifest_path.read_text())
assert manifest.get("productionReady") is False, "Prototype bundle must never self-label as production ready"
assert manifest.get("lineageCount")==38, "Expected 38 lineage prototypes"
assert len(manifest.get("lineages",[]))==38, "Expected 38 lineage records"
assert sum(item.get("kind")=="Human" for item in manifest["lineages"])==5, "Expected five legacy human variants"
assert sum(item.get("kind")=="Elf" for item in manifest["lineages"])==3, "Expected three new elven starter archetypes"
assert sum(item.get("kind")=="Magical Creature" for item in manifest["lineages"])==30, "Expected thirty magical creature lineages"
source_manifest=Path("assets/3d/manifest.json")
expected_families={}
if source_manifest.is_file():
    source_lineages=json.loads(source_manifest.read_text())["lineages"]
    expected_ids={item["id"] for item in source_lineages}
    expected_families={item["id"]:item["rigFamily"] for item in source_lineages}
    generated_ids={item["id"] for item in manifest["lineages"]}
    assert generated_ids==expected_ids, f"Generated lineage set differs from canonical manifest: missing={sorted(expected_ids-generated_ids)} extra={sorted(generated_ids-expected_ids)}"
required_bones={
    "humanoid":{"arm.L","arm.R","leg.L","leg.R"},
    "dragon":{"foreleg.L","foreleg.R","hindleg.L","hindleg.R","wing.L","wing.R","tail"},
    "winged":{"foreleg.L","foreleg.R","hindleg.L","hindleg.R","wing.L","wing.R"},
    "quadruped":{"foreleg.L","foreleg.R","hindleg.L","hindleg.R","tail"},
    "serpentine":{"coil","coil.01","tail"},
    "aquatic":{"fin.L","fin.R","tail"},
    "spirit":{"arm.L","arm.R"},
    "golem":{"arm.L","arm.R","leg.L","leg.R"}
}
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
    # A non-empty GLB can still be a broken placeholder. Check actual exported
    # vertex accessors, non-degenerate bounds, and skin-weight bindings.
    accessors=gltf.get("accessors",[])
    primitive_count=0
    skinned_primitive_count=0
    vertex_count=0
    for mesh in gltf["meshes"]:
        for primitive in mesh.get("primitives",[]):
            primitive_count+=1
            attributes=primitive.get("attributes",{})
            position_index=attributes.get("POSITION")
            assert isinstance(position_index,int) and 0<=position_index<len(accessors), f"Mesh primitive has no valid POSITION accessor: {glb}"
            positions=accessors[position_index]
            assert positions.get("type")=="VEC3" and int(positions.get("count",0))>0, f"Mesh primitive has no vertices: {glb}"
            bounds_min=positions.get("min")
            bounds_max=positions.get("max")
            assert isinstance(bounds_min,list) and isinstance(bounds_max,list) and len(bounds_min)==3 and len(bounds_max)==3, f"Mesh primitive has no 3D position bounds: {glb}"
            assert all(isinstance(value,(int,float)) and math.isfinite(value) for value in bounds_min+bounds_max), f"Mesh primitive has non-finite position bounds: {glb}"
            assert max(high-low for low,high in zip(bounds_min,bounds_max))>0.001, f"Mesh primitive is geometrically degenerate: {glb}"
            vertex_count+=int(positions["count"])
            joints_index=attributes.get("JOINTS_0")
            weights_index=attributes.get("WEIGHTS_0")
            assert isinstance(joints_index,int) and isinstance(weights_index,int), f"Mesh primitive is not bound to the character rig: {glb}"
            assert 0<=joints_index<len(accessors) and 0<=weights_index<len(accessors), f"Mesh primitive has invalid skin accessors: {glb}"
            joints=accessors[joints_index]
            weights=accessors[weights_index]
            assert joints.get("count")==positions.get("count") and weights.get("count")==positions.get("count"), f"Skin weights do not cover every vertex: {glb}"
            assert joints.get("type")=="VEC4" and weights.get("type")=="VEC4", f"Skin attributes must be four-influence vectors: {glb}"
            skinned_primitive_count+=1
    assert primitive_count>0 and vertex_count>0 and skinned_primitive_count==primitive_count, f"GLB has no fully skinned mesh geometry: {glb}"
    mesh_nodes=[node for node in gltf.get("nodes",[]) if node.get("mesh") is not None]
    assert mesh_nodes and all(isinstance(node.get("skin"),int) for node in mesh_nodes), f"GLB mesh nodes are not attached to a skin: {glb}"
    assert gltf.get("skins") and gltf["skins"][0].get("joints"), f"GLB has no weighted armature: {glb}"
    animation_entries={entry.get("name"):entry for entry in gltf.get("animations",[])}
    assert required_animations.issubset(animation_entries), f"GLB is missing animation tracks: {glb}"
    joint_nodes=set(gltf["skins"][0]["joints"])
    node_count=len(gltf.get("nodes",[]))
    for animation_name in required_animations:
        animation=animation_entries[animation_name]
        samplers=animation.get("samplers",[])
        channels=animation.get("channels",[])
        assert samplers and channels, f"Animation {animation_name} is an empty named placeholder: {glb}"
        animated_joint_count=0
        for channel in channels:
            sampler_index=channel.get("sampler")
            target=channel.get("target",{})
            node_index=target.get("node")
            path=target.get("path")
            assert isinstance(sampler_index,int) and 0<=sampler_index<len(samplers), f"Animation {animation_name} has an invalid sampler: {glb}"
            assert isinstance(node_index,int) and 0<=node_index<node_count, f"Animation {animation_name} targets an invalid node: {glb}"
            assert path in {"translation","rotation","scale","weights"}, f"Animation {animation_name} has an invalid target path: {glb}"
            sampler=samplers[sampler_index]
            input_index=sampler.get("input")
            output_index=sampler.get("output")
            assert isinstance(input_index,int) and 0<=input_index<len(accessors), f"Animation {animation_name} has an invalid time accessor: {glb}"
            assert isinstance(output_index,int) and 0<=output_index<len(accessors), f"Animation {animation_name} has an invalid value accessor: {glb}"
            time_accessor=accessors[input_index]
            value_accessor=accessors[output_index]
            assert time_accessor.get("type")=="SCALAR" and int(time_accessor.get("count",0))>=2, f"Animation {animation_name} has no usable keyframe times: {glb}"
            assert int(value_accessor.get("count",0))>=2, f"Animation {animation_name} has no usable animated values: {glb}"
            if node_index in joint_nodes:
                animated_joint_count+=1
        assert animated_joint_count>0, f"Animation {animation_name} does not animate any character rig joint: {glb}"
    mapped_materials=[material for material in gltf.get("materials",[]) if material.get("normalTexture") and material.get("pbrMetallicRoughness",{}).get("baseColorTexture") and material.get("pbrMetallicRoughness",{}).get("metallicRoughnessTexture")]
    assert mapped_materials and len(gltf.get("images",[]))>=3, f"GLB is missing embedded PBR textures: {glb}"
    rig=json.loads((root/item["rig"]).read_text())
    assert rig["rigFamily"]==item["rigFamily"]
    if expected_families:
        assert item["rigFamily"]==expected_families[item["id"]], f"Wrong canonical rig family for {item['id']}: {item['rigFamily']}"
    assert required_bones[rig["rigFamily"]].issubset(set(rig["bones"])), f"Anatomy rig is missing family bones: {item['id']}"
    if item["id"]=="faerie":
        assert {"wing.L","wing.R"}.issubset(set(rig["bones"])), "Faerie requires articulated wing bones"
    assert required_animations.issubset(set(rig["animations"]))
    # Confirm that each exported model contains visible lineage-specific anatomy,
    # not only a generic armature, animation list and texture bundle.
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
    # Keep named landmark checks per lineage: a valid family rig alone can still hide a generic silhouette.
    lineage_landmarks={
        "kitsune":("-spirit-tail-0-base","-spirit-tail-8-base"),
        "celestial-fox":("-spirit-tail-0-base","-spirit-tail-2-base"),
        "moon-stag":("-antler-main--1","-antler-main-1"),
        "crystal-elk":("-antler-main--1","-antler-main-1"),
        "unicorn":("-spiral-horn",),
        "manticore":("-scorpion-stinger",)
    }.get(item["id"],())
    missing_lineage=[token for token in lineage_landmarks if not any(token in name for name in mesh_nodes)]
    assert not missing_lineage, f"Missing lineage-specific anatomy for {item['id']}: {missing_lineage}"
    assert len(item["textures"])==4 and all((root/path).is_file() for path in item["textures"])
    assert len(item["renders"])==4 and all((root/path).is_file() for path in item["renders"])
print("Validated 38 distinct procedural GLB prototypes with non-degenerate vertex geometry, complete skin weights, rig descriptions, seven animation tracks, PBR maps and four review renders each.")
print("These remain prototypes; production-ready lineage count is still 0/38.")
