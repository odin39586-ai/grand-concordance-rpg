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
    "humanoid":{"arm.L","arm.R","forearm.L","forearm.R","hand.L","hand.R","leg.L","leg.R","shin.L","shin.R","foot.L","foot.R"},
    "dragon":{"foreleg.L","foreleg.R","hindleg.L","hindleg.R","wing.L","wing.R","tail"},
    "winged":{"foreleg.L","foreleg.R","hindleg.L","hindleg.R","wing.L","wing.R"},
    "quadruped":{"foreleg.L","foreleg.R","hindleg.L","hindleg.R","forepaw.L","forepaw.R","hindpaw.L","hindpaw.R","tail"} | {f"toe.{limb}.{side}.{toe}" for limb in ("fore","hind") for side in ("L","R") for toe in range(3)},
    "serpentine":{"coil","coil.01","tail","fin.L","fin.R"},
    "aquatic":{"fin.L","fin.R","tail"},
    "spirit":{"arm.L","arm.R"},
    "golem":{"arm.L","arm.R","leg.L","leg.R"}
}
# Humanoid hands must expose independent deform bones for every finger and thumb.
required_bones["humanoid"].update(
    {"finger."+side+"."+str(index) for side in ("L","R") for index in range(4)}
    | {"thumb."+side for side in ("L","R")}
)
for family_bones in required_bones.values():
    family_bones.update({"root","spine","head","jaw"})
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
    # Keep each playable lineage within conservative browser/mobile delivery budgets.
    assert glb.stat().st_size <= 4*1024*1024, f"GLB exceeds 4 MiB delivery budget: {glb}"
    assert len(gltf.get("nodes",[])) <= 180, f"GLB exceeds 180-node scene budget: {glb}"
    vertex_total=0
    triangle_total=0
    for mesh in gltf["meshes"]:
        for primitive in mesh.get("primitives",[]):
            position_index=primitive.get("attributes",{}).get("POSITION")
            assert position_index is not None, f"Mesh primitive has no POSITION accessor: {glb}"
            vertex_total += gltf["accessors"][position_index].get("count",0)
            if primitive.get("mode",4)==4:
                index=primitive.get("indices")
                count=gltf["accessors"][index].get("count",0) if index is not None else gltf["accessors"][position_index].get("count",0)
                triangle_total += count//3
    assert vertex_total <= 25000, f"GLB exceeds 25,000-vertex budget: {glb} ({vertex_total})"
    assert triangle_total <= 30000, f"GLB exceeds 30,000-triangle budget: {glb} ({triangle_total})"
    assert gltf.get("skins") and gltf["skins"][0].get("joints"), f"GLB has no weighted armature: {glb}"
    # Every skinned primitive must export both joint indices and normalized weights.
    skinned_primitives=[primitive for mesh in gltf["meshes"] for primitive in mesh.get("primitives",[]) if "JOINTS_0" in primitive.get("attributes",{}) or "WEIGHTS_0" in primitive.get("attributes",{})]
    assert skinned_primitives, f"GLB contains no skinned mesh primitives: {glb}"
    for primitive in skinned_primitives:
        attributes=primitive.get("attributes",{})
        assert "JOINTS_0" in attributes and "WEIGHTS_0" in attributes, f"Incomplete skin attributes: {glb}"
        joint_accessor=gltf["accessors"][attributes["JOINTS_0"]]
        weight_accessor=gltf["accessors"][attributes["WEIGHTS_0"]]
        assert joint_accessor.get("count")==weight_accessor.get("count"), f"Skin joint/weight vertex counts differ: {glb}"
    glb_animations={entry.get("name") for entry in gltf.get("animations",[])}
    assert required_animations.issubset(glb_animations), f"GLB is missing animation tracks: {glb}"
    # A named animation is not enough: verify real channels and valid time/value accessors.
    node_count=len(gltf.get("nodes",[]))
    accessor_count=len(gltf.get("accessors",[]))
    for animation in gltf.get("animations",[]):
        samplers=animation.get("samplers",[])
        channels=animation.get("channels",[])
        assert samplers and channels, f"Animation has no usable channels: {animation.get('name')} in {glb}"
        for channel in channels:
            sampler_index=channel.get("sampler")
            assert isinstance(sampler_index,int) and 0<=sampler_index<len(samplers), f"Animation references an invalid sampler: {animation.get('name')} in {glb}"
            target_node=channel.get("target",{}).get("node")
            assert isinstance(target_node,int) and 0<=target_node<node_count, f"Animation targets an invalid node: {animation.get('name')} in {glb}"
        for sampler in samplers:
            input_index=sampler.get("input")
            output_index=sampler.get("output")
            assert isinstance(input_index,int) and 0<=input_index<accessor_count, f"Animation has an invalid time accessor: {animation.get('name')} in {glb}"
            assert isinstance(output_index,int) and 0<=output_index<accessor_count, f"Animation has an invalid pose accessor: {animation.get('name')} in {glb}"
            assert gltf["accessors"][input_index].get("count",0)>=2, f"Animation lacks distinct time keys: {animation.get('name')} in {glb}"
            assert gltf["accessors"][output_index].get("count",0)>=2, f"Animation lacks distinct pose keys: {animation.get('name')} in {glb}"
    mapped_materials=[material for material in gltf.get("materials",[]) if material.get("normalTexture") and material.get("pbrMetallicRoughness",{}).get("baseColorTexture") and material.get("pbrMetallicRoughness",{}).get("metallicRoughnessTexture")]
    assert mapped_materials and len(gltf.get("images",[]))>=3, f"GLB is missing embedded PBR textures: {glb}"
    rig=json.loads((root/item["rig"]).read_text())
    assert rig["rigFamily"]==item["rigFamily"]
    # Every prototype must expose usable mounts that reference bones in its own rig family.
    assert rig.get("equipmentCompatibility")==[rig["rigFamily"]], f"Equipment family mismatch: {item['id']}"
    attachment_points=rig.get("attachmentPoints",{})
    assert attachment_points, f"Missing anatomy-specific equipment mounts: {item['id']}"
    for mount_name,mount in attachment_points.items():
        assert mount.get("bone") in rig["bones"], f"Equipment mount {mount_name} references missing bone for {item['id']}"
        assert len(mount.get("position",[]))==3, f"Equipment mount {mount_name} has invalid position for {item['id']}"
        assert mount.get("mount") and mount.get("slot") in ("weapon","armor","relic","tool"), f"Equipment mount {mount_name} is incomplete for {item['id']}"
    if rig["rigFamily"]=="humanoid":
        assert attachment_points.get("weapon.primary",{}).get("bone")=="hand.R", f"Primary weapon must follow the articulated right hand: {item['id']}"
        assert attachment_points.get("weapon.secondary",{}).get("bone")=="hand.L", f"Secondary weapon must follow the articulated left hand: {item['id']}"
        assert attachment_points.get("tool.primary",{}).get("bone")=="hand.R", f"Gathering tool must follow the articulated right hand: {item['id']}"
    if expected_families:
        assert item["rigFamily"]==expected_families[item["id"]], f"Wrong canonical rig family for {item['id']}: {item['rigFamily']}"
    assert required_bones[rig["rigFamily"]].issubset(set(rig["bones"])), f"Anatomy rig is missing family bones: {item['id']}"
    if item["id"]=="faerie":
        assert {"wing.L","wing.R"}.issubset(set(rig["bones"])), "Faerie requires articulated wing bones"
    assert required_animations.issubset(set(rig["animations"]))
    # Confirm that each exported model contains visible lineage-specific anatomy,
    # not only a generic armature, animation list and texture bundle.
    mesh_nodes={node.get("name","") for node in gltf.get("nodes",[]) if node.get("mesh") is not None}
    # All 38 faces must export two complete, layered eyes and two expression brows.
    for detail in ("eye-socket-","eye-sclera-","eye-iris-","eye-pupil-","eye-brow-"):
        count=sum(detail in name for name in mesh_nodes)
        assert count==2, f"Face requires two {detail} meshes: {item['id']} (found {count})"
    # Each lineage must export visible, independently skinned signature weapon,
    # armor and gathering-tool geometry, not just descriptive attachment metadata.
    for equipment_class in ("weapon","armor","tool"):
        matching=[node for node in gltf.get("nodes",[]) if node.get("mesh") is not None and "-signature-"+equipment_class+"-" in node.get("name","")]
        assert matching, f"Missing visible signature {equipment_class} mesh: {item['id']}"
        for equipment_node in matching:
            primitives=gltf["meshes"][equipment_node["mesh"]].get("primitives",[])
            assert primitives and all({"JOINTS_0","WEIGHTS_0"}.issubset(set(p.get("attributes",{}))) for p in primitives), f"Signature {equipment_class} must be rig-weighted: {item['id']}"
    if rig["rigFamily"]=="humanoid":
        for side in ("L","R"):
            for finger in range(4):
                assert "finger."+side+"."+str(finger) in rig["bones"], f"Missing independently deforming finger bone: {item['id']} {side} {finger}"
            assert "thumb."+side in rig["bones"], f"Missing independently deforming thumb bone: {item['id']} {side}"
            finger_count=sum(("-finger-"+side+"-") in name for name in mesh_nodes)
            thumb_count=sum(("-thumb-"+side) in name for name in mesh_nodes)
            assert finger_count==4 and thumb_count==1, f"Humanoid hand needs four fingers and one thumb on side {side}: {item['id']} ({finger_count} fingers, {thumb_count} thumbs)"
        torso_nodes=[node for node in gltf.get("nodes",[]) if node.get("mesh") is not None and node.get("name","").endswith("-torso")]
        assert torso_nodes, f"Humanoid rig is missing its blended torso mesh: {item['id']}"
        for torso_node in torso_nodes:
            primitives=gltf["meshes"][torso_node["mesh"]].get("primitives",[])
            assert primitives and all({"JOINTS_0","WEIGHTS_0"}.issubset(set(p.get("attributes",{}))) for p in primitives), f"Humanoid torso must carry skin weights: {item['id']}"
    required_landmarks={
        "humanoid":("-head","-torso","-helmet-dome","-chest-armor"),
        "dragon":("-skull","-wing-membrane-","-wing-finger-","-tail-link-"),
        "winged":("-skull","-beak","-feathered-wing-","-flight-feather-"),
        "quadruped":("-skull","-paw-","-paw-toe-","-paw-claw-","-tail-base"),
        "serpentine":("-serpent-skull","-coil-","-fin-"),
        "aquatic":("-aquatic-skull","-gill-","-tail-fluke"),
        "spirit":("-hood","-floating-crystal-","-flowing-mantle"),
        "golem":("-stone-face","-stone-core","-rune-armor")
    }
    family=rig["rigFamily"]
    assert family in required_landmarks, f"Unknown rig family {family}: {item['id']}"
    missing=[token for token in required_landmarks[family] if not any(token in name for name in mesh_nodes)]
    assert not missing, f"Missing {family} anatomy landmarks for {item['id']}: {missing}"
    if family=="quadruped":
        toe_count=sum("-paw-toe-" in name for name in mesh_nodes)
        claw_count=sum("-paw-claw-" in name for name in mesh_nodes)
        assert toe_count>=12 and claw_count>=12, f"Quadruped paws need three toes and claws on all four feet: {item['id']} ({toe_count} toes, {claw_count} claws)"
        for side in ("L","R"):
            assert "forepaw."+side in rig["bones"] and "hindpaw."+side in rig["bones"], f"Quadruped requires independently articulated fore/hind paws: {item['id']} {side}"
            for limb in ("fore","hind"):
                for toe in range(3):
                    assert f"toe.{limb}.{side}.{toe}" in rig["bones"], f"Quadruped requires independently articulated {limb} toe {toe}: {item['id']} {side}"
    # Jaw articulation must be represented by a visible, skinned lower-jaw mesh,
    # not merely by a named bone in the rig description.
    jaw_nodes=[node for node in gltf.get("nodes",[]) if node.get("mesh") is not None and node.get("name","").endswith("-lower-jaw")]
    assert jaw_nodes, f"Missing visible lower-jaw geometry: {item['id']}"
    for jaw_node in jaw_nodes:
        jaw_primitives=gltf["meshes"][jaw_node["mesh"]].get("primitives",[])
        assert jaw_primitives and all({"JOINTS_0","WEIGHTS_0"}.issubset(set(p.get("attributes",{}))) for p in jaw_primitives), f"Lower jaw must be skinned for articulation: {item['id']}"
    jaw_animation=next((a for a in gltf.get("animations",[]) if a.get("name")=="attack"),None)
    assert jaw_animation is not None, f"Missing attack animation for jaw articulation: {item['id']}"
    jaw_bone_indices={index for index,node in enumerate(gltf.get("nodes",[])) if node.get("name","").endswith("-jaw") or node.get("name")=="jaw"}
    assert jaw_bone_indices, f"Missing exported jaw bone node: {item['id']}"
    assert any(channel.get("target",{}).get("node") in jaw_bone_indices for channel in jaw_animation.get("channels",[])), f"Attack animation must drive the jaw bone: {item['id']}"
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
    # New tapered curves must export as real smooth geometry, not thin straight cylinders.
    if family=="dragon":
        curved_landmarks=("-tail-link-0","-wing-finger-")
    elif family=="winged":
        curved_landmarks=("-flight-feather-","-wing-leading-edge-")
    elif family=="quadruped" and item["id"]=="manticore":
        curved_landmarks=("-tail-base","-scorpion-tail-0")
    elif family=="quadruped":
        curved_landmarks=("-tail-base",)
    elif item["id"] in ("moon-stag","crystal-elk"):
        curved_landmarks=("-antler-main--1","-antler-main-1")
    else:
        curved_landmarks=()
    nodes_by_name={node.get("name",""):node for node in gltf.get("nodes",[]) if node.get("mesh") is not None}
    for token in curved_landmarks:
        matching=[node for name,node in nodes_by_name.items() if token in name]
        assert matching, f"Missing curved anatomy mesh {token} for {item['id']}"
        vertex_counts=[]
        for node in matching:
            mesh=gltf["meshes"][node["mesh"]]
            for primitive in mesh.get("primitives",[]):
                position=primitive.get("attributes",{}).get("POSITION")
                if position is not None:
                    vertex_counts.append(gltf["accessors"][position].get("count",0))
        assert vertex_counts and sum(vertex_counts)>=48, f"Curved anatomy {token} is under-detailed for {item['id']}"
    # Subdivided wing membranes must export as genuine surfaces, not single flat quads.
    if family=="dragon":
        surface_landmarks=("-wing-membrane-",)
    elif item["id"]=="faerie":
        surface_landmarks=("-spirit-wing-",)
    else:
        surface_landmarks=()
    for token in surface_landmarks:
        matching=[node for name,node in nodes_by_name.items() if token in name]
        assert matching, f"Missing subdivided wing surface {token} for {item['id']}"
        surface_vertices=[]
        for node in matching:
            mesh=gltf["meshes"][node["mesh"]]
            for primitive in mesh.get("primitives",[]):
                position=primitive.get("attributes",{}).get("POSITION")
                if position is not None:
                    surface_vertices.append(gltf["accessors"][position].get("count",0))
        assert surface_vertices and min(surface_vertices)>=70, f"Wing membrane {token} is under-subdivided for {item['id']}: {surface_vertices}"
    assert len(item["textures"])==4 and all((root/path).is_file() for path in item["textures"])
    assert len(item["renders"])==4 and all((root/path).is_file() for path in item["renders"])
print("Validated 38 distinct procedural GLB prototypes, rig descriptions, seven animation tracks, PBR maps and four review renders each.")
print("These remain prototypes; production-ready lineage count is still 0/38.")
