#!/usr/bin/env python3
"""Generate clearly-labelled, free procedural 3D prototype packages with Blender.

These assets are visual blockouts, not approved final art. Each lineage receives a
separate GLB, a rigidly weighted anatomy-family armature, seven named NLA actions,
four PBR texture maps, a rig description and four review renders.
"""
import bpy, json, math, sys, struct, zlib
from pathlib import Path
from mathutils import Vector

HUMANS = ["Hybrid", "Mage", "Knight", "Ranger", "Scholar"]
CREATURES = [
 "Aetherwing Dragon","Ember Dragon","Frost Dragon","Verdant Dragon","Storm Dragon",
 "Celestial Phoenix","Moon Phoenix","Griffin","Hippogriff","Kitsune","Celestial Fox",
 "Shadow Wolf","Dire Wolf","Moon Stag","Crystal Elk","Thunder Roc","Basilisk",
 "Wyvern","Drake","Serpent Wyrm","Leviathan","Siren","Naga","Faerie","Dryad",
 "Golem","Stoneborn Giant","Unicorn","Pegasus","Manticore"
]
ANIMATIONS = ["idle","move","attack","dodge","hit","cast","gather"]
PALETTES = [
 ("#607b91","#c6a36a","#9ad8e8"),("#557d91","#a7d7df","#71c9e8"),
 ("#667b9a","#d9e0ea","#8bc8f4"),("#637c58","#b4c985","#9de69a"),
 ("#594e73","#b59bd0","#d4a9ff")
]

def hexrgb(value):
    return tuple(int(value[i:i+2],16)/255 for i in (1,3,5))

def image_map(name, rgba, path, noncolor=False):
    image=bpy.data.images.new(name,width=32,height=32,alpha=True)
    image.pixels=list(rgba)* (32*32)
    image.filepath_raw=str(path)
    image.file_format="PNG"
    image.save()
    if noncolor:
        image.colorspace_settings.name="Non-Color"
    return image

def pbr_material(name, colors, texture_dir):
    base,accent,glow=colors
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*hexrgb(base),1)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    links=mat.node_tree.links
    bsdf=nodes.get("Principled BSDF")
    tex_specs=[
      ("baseColor",(*hexrgb(base),1),False),
      ("normal",(0.5,0.5,1.0,1),True),
      ("roughness",(0.72,0.72,0.72,1),True),
      ("metallic",(0.48,0.48,0.48,1),True)
    ]
    images={}
    for key,rgba,nc in tex_specs:
        img=image_map(name+"-"+key,rgba,texture_dir/(key+".png"),nc)
        node=nodes.new("ShaderNodeTexImage");node.image=img;node.label=key
        images[key]=node
    links.new(images["baseColor"].outputs["Color"],bsdf.inputs["Base Color"])
    links.new(images["roughness"].outputs["Color"],bsdf.inputs["Roughness"])
    links.new(images["metallic"].outputs["Color"],bsdf.inputs["Metallic"])
    normal=nodes.new("ShaderNodeNormalMap")
    links.new(images["normal"].outputs["Color"],normal.inputs["Color"])
    links.new(normal.outputs["Normal"],bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value=0.42
    bsdf.inputs["Roughness"].default_value=0.68
    return mat

def accent_material(name, color):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*hexrgb(color),1)
    mat.use_nodes=True
    bsdf=mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value=(*hexrgb(color),1)
    bsdf.inputs["Metallic"].default_value=0.62
    bsdf.inputs["Roughness"].default_value=0.52
    return mat

def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in (bpy.data.materials,bpy.data.images,bpy.data.actions,bpy.data.armatures,bpy.data.cameras,bpy.data.lights):
        for item in list(collection):
            try: collection.remove(item)
            except: pass

def add_part(name, location, scale, material, bone, objects, shape="sphere", rotation=None):
    if shape=="cube":
        bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    elif shape=="cone":
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.22, radius2=0.0, depth=1, location=location)
    elif shape=="cylinder":
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.18, depth=1, location=location)
    elif shape=="torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8, location=location)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=location)
    obj=bpy.context.object;obj.name=name;obj.scale=scale
    if rotation: obj.rotation_euler=rotation
    obj.data.materials.append(material)
    objects.append((obj,bone))
    return obj

def add_segment(name, start, end, radius, material, bone, objects):
    a,b=Vector(start),Vector(end)
    direction=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=radius,depth=max(.05,direction.length),location=(a+b)*.5)
    obj=bpy.context.object;obj.name=name
    obj.rotation_euler=direction.to_track_quat("Z","Y").to_euler()
    obj.data.materials.append(material)
    for poly in obj.data.polygons: poly.use_smooth=True
    objects.append((obj,bone))
    return obj

def add_mesh_part(name, vertices, faces, material, bone, objects):
    mesh=bpy.data.meshes.new(name+"-mesh")
    mesh.from_pydata(vertices,[],faces);mesh.update()
    uv=mesh.uv_layers.new(name="UVMap")
    for polygon in mesh.polygons:
        for loop_index in polygon.loop_indices:
            vertex=mesh.vertices[mesh.loops[loop_index].vertex_index].co
            uv.data[loop_index].uv=((vertex.x+2.5)/5.0,(vertex.z+2.5)/5.0)
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material);objects.append((obj,bone))
    return obj

def add_eye_pair(name, center, material, bone, objects, spacing=.16, y_offset=-.28, z_offset=.05, size=.055):
    for side in (-1,1):
        add_part(name+"-eye-"+("L" if side<0 else "R"),(center[0]+side*spacing,center[1]+y_offset,center[2]+z_offset),(size,size*.55,size),material,bone,objects)

def add_quality_details(name,family,base,accent,objects):
    if family=="humanoid":
        # Separate limbs, hands, boots, helmet details and a proper weapon silhouette.
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_segment(name+"-upper-arm-"+suffix,(side*.34,0,1.55),(side*.62,-.02,1.22),.14,base,"arm."+suffix,objects)
            add_segment(name+"-forearm-"+suffix,(side*.62,-.02,1.22),(side*.73,-.1,.98),.115,accent,"arm."+suffix,objects)
            add_part(name+"-hand-"+suffix,(side*.75,-.12,.93),(.13,.12,.14),base,"arm."+suffix,objects)
            add_segment(name+"-thigh-"+suffix,(side*.2,0,.72),(side*.23,-.02,.38),.15,base,"leg."+suffix,objects)
            add_segment(name+"-greave-"+suffix,(side*.23,-.02,.38),(side*.24,-.08,.1),.105,accent,"leg."+suffix,objects)
            add_part(name+"-boot-"+suffix,(side*.24,-.16,.09),(.18,.3,.12),accent,"leg."+suffix,objects,"cube")
            add_part(name+"-pauldron-"+suffix,(side*.42,-.02,1.56),(.22,.24,.18),accent,"arm."+suffix,objects)
        add_part(name+"-helmet",(0,-.02,2.16),(.34,.34,.28),accent,"head",objects,"cube")
        add_part(name+"-visor",(0,-.31,2.13),(.24,.045,.09),base,"head",objects,"cube")
        add_part(name+"-helmet-crest",(0,-.02,2.48),(.1,.12,.25),accent,"head",objects,"cone")
        add_eye_pair(name+"-helm",(0,-.02,2.12),base,"head",objects,spacing=.13,y_offset=-.32,z_offset=.015,size=.035)
        add_part(name+"-belt",(0,-.01,.98),(.48,.3,.12),accent,"spine",objects,"cube")
        add_segment(name+"-sword-blade",(.78,-.16,.95),(1.02,-.16,1.8),.055,accent,"arm.R",objects)
        add_part(name+"-sword-guard",(.79,-.16,1.04),(.22,.06,.06),base,"arm.R",objects,"cube")
        add_part(name+"-shield",(-.83,-.08,1.22),(.28,.09,.42),accent,"arm.L",objects,"cube")
        add_mesh_part(name+"-cape",[( -.32,.2,1.65),(.32,.2,1.65),(.48,.28,.35),(-.48,.28,.35)],[(0,1,2,3)],base,"spine",objects)
    elif family in ("dragon","winged"):
        # A forward-facing head, muzzle, horns/beak, membrane wings, articulated limbs and tail.
        add_segment(name+"-neck",(0,-.05,1.15),(0,-.62,1.42),.22,base,"spine",objects)
        add_part(name+"-skull",(0,-.68,1.48),(.34,.38,.32),base,"head",objects)
        add_part(name+"-muzzle",(0,-.98,1.36),(.24,.32,.16),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.7,1.5),accent,"head",objects,spacing=.2,y_offset=-.3,z_offset=.04,size=.05)
        if family=="dragon":
            for side in (-1,1):
                add_part(name+"-horn-"+str(side),(side*.23,-.55,1.76),(.1,.12,.28),accent,"head",objects,"cone",(0,side*.22,0))
                add_segment(name+"-wing-strut-"+str(side),(side*.22,.0,1.42),(side*1.42,.08,1.92),.045,accent,"wing."+("L" if side<0 else "R"),objects)
                add_segment(name+"-wing-claw-"+str(side),(side*1.42,.08,1.92),(side*1.18,.1,.92),.035,accent,"wing."+("L" if side<0 else "R"),objects)
                add_mesh_part(name+"-wing-membrane-"+str(side),[(side*.22,.08,1.42),(side*1.42,.08,1.92),(side*1.18,.1,.92),(side*.58,.1,1.05)],[(0,1,2,3)],base,"wing."+("L" if side<0 else "R"),objects)
                add_part(name+"-back-spine-"+str(side),(side*.16,.18,1.62),(.08,.22,.17),accent,"spine",objects,"cone")
        else:
            add_part(name+"-beak",(0,-1.0,1.32),(.15,.25,.22),accent,"head",objects,"cone")
            for side in (-1,1):
                add_mesh_part(name+"-feathered-wing-"+str(side),[(side*.25,.05,1.5),(side*1.5,.08,1.92),(side*1.1,.12,1.05)],[(0,1,2)],accent,"wing."+("L" if side<0 else "R"),objects)
                for feather in range(3):
                    x=side*(.65+feather*.2)
                    add_part(name+"-flight-feather-"+str(side)+"-"+str(feather),(x,.12,1.35-feather*.1),(.12,.08,.38),base,"wing."+("L" if side<0 else "R"),objects,"cube",(0,side*.2,side*.1))
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            for y in (-.38,.42):
                add_segment(name+"-leg-"+suffix+str(y),(side*.38,y,.7),(side*.45,y-.08,.2),.13,base,"leg."+suffix,objects)
                add_part(name+"-talon-"+suffix+str(y),(side*.45,y-.15,.12),(.13,.2,.1),accent,"leg."+suffix,objects,"cone")
        for i in range(3):
            add_segment(name+"-tail-link-"+str(i),(0,.62+i*.2,.9-i*.08),(0,.82+i*.2,.88-i*.1),.14-i*.025,base,"tail",objects)
    elif family=="quadruped":
        add_segment(name+"-neck",(0,-.22,1.02),(0,-.62,1.3),.22,base,"spine",objects)
        add_part(name+"-skull",(0,-.68,1.36),(.3,.32,.28),base,"head",objects)
        add_part(name+"-muzzle",(0,-.93,1.25),(.2,.27,.16),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.7,1.38),accent,"head",objects,spacing=.19,y_offset=-.25,z_offset=.03,size=.045)
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_part(name+"-ear-"+suffix,(side*.22,-.55,1.58),(.09,.11,.2),accent,"head",objects,"cone")
            for y in (-.38,.4):
                add_segment(name+"-leg-"+suffix+str(y),(side*.4,y,.82),(side*.43,y-.03,.12),.12,base,"leg."+suffix,objects)
                add_part(name+"-paw-"+suffix+str(y),(side*.43,y-.08,.1),(.16,.22,.1),accent,"leg."+suffix,objects)
        add_segment(name+"-tail-base",(0,.62,1.02),(0,1.1,.85),.12,base,"tail",objects)
        add_part(name+"-tail-tip",(0,1.15,.82),(.12,.18,.12),accent,"tail",objects,"cone")
        add_part(name+"-saddle-armor",(0,.12,1.32),(.52,.38,.16),accent,"spine",objects,"cube")
    elif family=="serpentine":
        add_segment(name+"-raised-neck",(0,-.2,.8),(0,-.78,1.25),.2,base,"spine",objects)
        add_part(name+"-serpent-skull",(0,-.82,1.3),(.32,.34,.27),base,"head",objects)
        add_part(name+"-serpent-snout",(0,-1.08,1.2),(.18,.25,.13),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.84,1.32),accent,"head",objects,spacing=.2,y_offset=-.26,z_offset=.035,size=.05)
        for side in (-1,1):
            add_part(name+"-crown-horn-"+str(side),(side*.22,-.7,1.55),(.09,.12,.24),accent,"head",objects,"cone")
            add_part(name+"-fin-"+str(side),(side*.42,-.35,1.02),(.28,.08,.24),accent,"spine",objects,"cube")
        for i in range(4):
            add_part(name+"-scale-plate-"+str(i),(0,.0+i*.22,.88-i*.03),(.42,.24,.1),accent,"spine",objects,"cube")
    elif family=="spirit":
        add_part(name+"-hood",(0,-.03,1.98),(.35,.3,.34),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.04,2.0),accent,"head",objects,spacing=.13,y_offset=-.28,z_offset=.0,size=.05)
        add_mesh_part(name+"-flowing-mantle",[(-.32,.1,1.72),(.32,.1,1.72),(.62,.25,.08),(-.62,.25,.08)],[(0,1,2,3)],base,"spine",objects)
        for side in (-1,1):
            add_part(name+"-floating-crystal-"+str(side),(side*.78,-.05,1.15),(.12,.12,.24),accent,"arm."+("L" if side<0 else "R"),objects,"cone")
    else:
        add_part(name+"-stone-face",(0,-.32,2.08),(.3,.08,.16),accent,"head",objects,"cube")
        add_eye_pair(name+"-rune-eyes",(0,-.05,2.08),accent,"head",objects,spacing=.15,y_offset=-.4,z_offset=.02,size=.06)
        add_part(name+"-jaw-plate",(0,-.3,1.92),(.3,.08,.12),base,"head",objects,"cube")
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_segment(name+"-arm-core-"+suffix,(side*.45,0,1.5),(side*.8,-.05,.95),.2,base,"arm."+suffix,objects)
            add_part(name+"-fist-"+suffix,(side*.82,-.08,.88),(.24,.22,.24),accent,"arm."+suffix,objects,"cube")
            add_segment(name+"-leg-core-"+suffix,(side*.28,0,.75),(side*.3,-.05,.12),.2,base,"leg."+suffix,objects)
            add_part(name+"-knee-rune-"+suffix,(side*.3,-.22,.48),(.18,.07,.18),accent,"leg."+suffix,objects,"cube")

def family_for(name, kind):
    n=name.lower()
    if kind=="Human": return "humanoid"
    if any(x in n for x in ("dragon","wyvern","drake")): return "dragon"
    if any(x in n for x in ("phoenix","griffin","hippogriff","roc","pegasus")): return "winged"
    if any(x in n for x in ("serpent","basilisk","naga","siren","leviathan")): return "serpentine"
    if any(x in n for x in ("faerie","dryad")): return "spirit"
    if any(x in n for x in ("golem","giant")): return "golem"
    if any(x in n for x in ("fox","wolf","stag","elk","unicorn","manticore","kitsune")): return "quadruped"
    return "quadruped"

def create_armature(name, family):
    data=bpy.data.armatures.new(name+"-rig")
    arm=bpy.data.objects.new(name+"-Armature",data);bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm;arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    specs={
      "root":((0,0,0),(0,0,0.7),None),
      "spine":((0,0,0.7),(0,0,1.45),"root"),
      "head":((0,0,1.45),(0,0,2.1),"spine"),
      "arm.L":((-.3,0,1.35),(-.9,0,1.15),"spine"),
      "arm.R":((.3,0,1.35),(.9,0,1.15),"spine"),
      "leg.L":((-.22,0,.7),(-.25,0,.08),"root"),
      "leg.R":((.22,0,.7),(.25,0,.08),"root"),
      "wing.L":((-.25,0,1.4),(-1.4,0,1.7),"spine"),
      "wing.R":((.25,0,1.4),(1.4,0,1.7),"spine"),
      "tail":((0,-.15,.95),(0,-1.25,.8),"root")
    }
    for bone_name,(head,tail,parent) in specs.items():
        b=data.edit_bones.new(bone_name);b.head=head;b.tail=tail
        if parent:b.parent=data.edit_bones[parent]
        b.use_deform=True
    bpy.ops.object.mode_set(mode="OBJECT")
    arm.select_set(False)
    return arm,list(specs)

def animate_rig(arm, names):
    arm.animation_data_create()
    poses={
      "idle":{"spine":(0,.025,0),"tail":(.02,0,.04),"head":(0,-.015,0)},
      "move":{"arm.L":(.42,0,0),"arm.R":(-.42,0,0),"leg.L":(-.5,0,0),"leg.R":(.5,0,0),"wing.L":(.2,0,-.18),"wing.R":(-.2,0,.18),"tail":(.08,0,.1)},
      "attack":{"spine":(-.22,0,0),"arm.R":(-.9,0,0),"head":(.15,0,0),"tail":(-.22,0,0)},
      "dodge":{"root":(0,0,.35),"spine":(0,0,-.28),"leg.L":(.2,0,0),"leg.R":(-.2,0,0)},
      "hit":{"spine":(.32,0,0),"head":(-.2,0,0),"arm.L":(.25,0,0),"arm.R":(-.25,0,0)},
      "cast":{"arm.L":(-.65,0,-.25),"arm.R":(-.65,0,.25),"wing.L":(-.35,0,-.2),"wing.R":(.35,0,.2),"head":(-.08,0,0)},
      "gather":{"spine":(.12,0,0),"arm.R":(-.72,0,.05),"arm.L":(.22,0,0),"head":(.12,0,0)}
    }
    for action_name in ANIMATIONS:
        action=bpy.data.actions.new(action_name)
        arm.animation_data.action=action
        for frame,factor in ((1,0),(12,1),(24,0)):
            for bone_name,rotation in poses[action_name].items():
                if bone_name not in names: continue
                pb=arm.pose.bones[bone_name];pb.rotation_mode="XYZ"
                pb.rotation_euler=[v*factor for v in rotation]
                pb.keyframe_insert(data_path="rotation_euler",frame=frame,group=bone_name)
        track=arm.animation_data.nla_tracks.new()
        track.name=action_name
        strip=track.strips.new(action_name,1,action)
        strip.name=action_name
        arm.animation_data.action=None
    return ANIMATIONS

def build_lineage(name, kind, index, root):
    clear_scene()
    slug="".join(c.lower() if c.isalnum() else "-" for c in name).strip("-")
    out=root/slug;tex=out/"textures";renders=out/"renders"
    tex.mkdir(parents=True,exist_ok=True);renders.mkdir(parents=True,exist_ok=True)
    colors=PALETTES[index%len(PALETTES)]
    base=pbr_material(name+"-hide",colors,tex)
    accent=accent_material(name+"-regalia",colors[1])
    objects=[]
    family=family_for(name,kind)
    if family=="humanoid":
        add_part(name+"-torso",(0,0,1.25),(.72,.38,.92),base,"spine",objects)
        add_part(name+"-head",(0,0,2.12),(.34,.32,.42),base,"head",objects)
        for side in (-1,1):
            s="L" if side<0 else "R"
            add_part(name+"-arm-"+s,(side*.58,0,1.3),(.2,.22,.66),base,"arm."+s,objects)
            add_part(name+"-leg-"+s,(side*.23,0,.48),(.22,.28,.65),accent,"leg."+s,objects)
        add_part(name+"-chest-plate",(0,-.22,1.35),(.78,.13,.58),accent,"spine",objects,"cube")
        add_part(name+"-weapon",( .92,0,1.12),(.09,.1,.82),accent,"arm.R",objects,"cube",(0,0,-.18))
        add_part(name+"-gathering-tool",(-.8,.08,1.15),(.1,.1,.7),base,"arm.L",objects,"cylinder")
    elif family in ("dragon","winged"):
        add_part(name+"-body",(0,0,1.05),(.75,.45,1.15),base,"spine",objects)
        add_part(name+"-head",(0,.72,1.55),(.42,.4,.48),base,"head",objects)
        for side in (-1,1):
            s="L" if side<0 else "R"
            add_part(name+"-limb-"+s,(side*.42,.18,.42),(.2,.24,.55),accent,"leg."+s,objects)
            add_part(name+"-wing-"+s,(side*.9,-.15,1.48),(.75,.09,.56),accent,"wing."+s,objects,"cube",(0,side*-.18,side*-.28))
        add_part(name+"-tail",(0,-1.0,.9),(.18,.72,.18),base,"tail",objects)
        add_part(name+"-anatomical-weapon",(0,.94,1.46),(.16,.35,.16),accent,"head",objects,"cone")
        add_part(name+"-scale-armor",(0,-.05,1.16),(.8,.5,.32),accent,"spine",objects)
        add_part(name+"-claw-tool",(0,.2,.22),(.16,.16,.3),base,"leg.R",objects,"cone")
    elif family=="quadruped":
        add_part(name+"-torso",(0,0,1.0),(.72,.42,.65),base,"spine",objects)
        add_part(name+"-head",(0,.58,1.42),(.36,.34,.38),base,"head",objects)
        for side in (-1,1):
            s="L" if side<0 else "R"
            for y in (-.38,.38):
                add_part(name+"-leg-"+s+str(y),(side*.42,y,.45),(.16,.18,.55),accent,"leg."+s,objects)
        add_part(name+"-tail",(0,-.82,1.02),(.14,.55,.14),base,"tail",objects)
        add_part(name+"-collar-armor",(0,.25,1.32),(.48,.28,.18),accent,"spine",objects,"torus")
        add_part(name+"-horn-weapon",(0,.92,1.48),(.14,.45,.14),accent,"head",objects,"cone")
        add_part(name+"-paw-tool",(.42,.45,.22),(.18,.2,.22),base,"leg.R",objects,"cube")
    elif family=="serpentine":
        for i in range(5):
            add_part(name+"-coil-"+str(i),(0,-.5+i*.28,.62),(.48,.42,.35),base,"spine" if i<3 else "tail",objects)
        add_part(name+"-head",(0,.9,1.15),(.4,.4,.35),base,"head",objects)
        add_part(name+"-crest",(0,1.12,1.45),(.12,.25,.35),accent,"head",objects,"cone")
        add_part(name+"-coil-armor",(0,-.2,.65),(.52,.9,.12),accent,"spine",objects,"torus")
        add_part(name+"-jaw-weapon",(0,1.15,1.05),(.12,.24,.12),accent,"head",objects,"cone")
        add_part(name+"-coil-tool",(.38,-.5,.58),(.12,.36,.12),base,"tail",objects,"cylinder")
    elif family=="spirit":
        add_part(name+"-core",(0,0,1.2),(.48,.34,.72),base,"spine",objects)
        add_part(name+"-head",(0,.05,2.0),(.3,.3,.36),base,"head",objects)
        for side in (-1,1):
            s="L" if side<0 else "R"
            add_part(name+"-ethereal-wing-"+s,(side*.65,-.2,1.65),(.55,.08,.72),accent,"wing."+s,objects,"cube")
            add_part(name+"-floating-relic-"+s,(side*.75,0,1.0),(.14,.14,.14),accent,"arm."+s,objects)
        add_part(name+"-aura-armor",(0,0,1.15),(.7,.08,.82),accent,"spine",objects,"torus")
        add_part(name+"-bound-tool",(0,-.35,.9),(.12,.12,.6),base,"tail",objects,"cylinder")
    else:
        add_part(name+"-stone-core",(0,0,1.2),(.7,.5,.75),base,"spine",objects,"cube")
        add_part(name+"-stone-head",(0,.05,2.05),(.42,.42,.4),base,"head",objects,"cube")
        for side in (-1,1):
            s="L" if side<0 else "R"
            add_part(name+"-stone-arm-"+s,(side*.72,0,1.25),(.28,.3,.72),base,"arm."+s,objects,"cube")
            add_part(name+"-stone-leg-"+s,(side*.3,0,.45),(.3,.32,.65),accent,"leg."+s,objects,"cube")
        add_part(name+"-rune-armor",(0,-.28,1.2),(.78,.15,.58),accent,"spine",objects,"cube")
        add_part(name+"-integrated-weapon",(0,.42,1.42),(.2,.2,.7),accent,"arm.R",objects,"cube")
        add_part(name+"-construct-tool",(0,-.42,.6),(.18,.18,.55),base,"arm.L",objects,"cylinder")
    add_quality_details(name,family,base,accent,objects)
    arm,bone_names=create_armature(name,family)
    for obj,bone in objects:
        group=obj.vertex_groups.new(name=bone)
        group.add(list(range(len(obj.data.vertices))),1.0,"REPLACE")
        mod=obj.modifiers.new("Lineage Rig","ARMATURE");mod.object=arm
        obj.parent=arm
    actions=animate_rig(arm,bone_names)
    bpy.context.scene.frame_start=1;bpy.context.scene.frame_end=24
    # Four neutral review renders. Cameras/lights are excluded from the exported selection.
    scene=bpy.context.scene
    scene.render.engine="BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scene.render.resolution_x=384;scene.render.resolution_y=384;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    world=scene.world or bpy.data.worlds.new("StudioWorld");scene.world=world
    world.color=(.055,.065,.085)
    bpy.ops.object.camera_add(location=(4,-6,2.0));camera=bpy.context.object;camera.name="ReviewCamera"
    camera.data.type="ORTHO";camera.data.ortho_scale=4.4;scene.camera=camera
    def aim(obj,point):
        obj.rotation_euler=(Vector(point)-obj.location).to_track_quat("-Z","Y").to_euler()
    aim(camera,(0,0,1.1))
    bpy.ops.object.light_add(type="AREA",location=(3,-4,5));key=bpy.context.object;key.data.energy=650;key.data.shape="DISK";key.data.size=4
    aim(key,(0,0,1))
    bpy.ops.object.light_add(type="AREA",location=(-4,1,3));fill=bpy.context.object;fill.data.energy=350;fill.data.size=3
    aim(fill,(0,0,1))
    for view,loc in (("front",(0,-6,2)),("side",(6,0,2)),("back",(0,6,2)),("three-quarter",(4,-6,2.4))):
        camera.location=loc;aim(camera,(0,0,1.05))
        scene.render.filepath=str(renders/(view+".png"))
        bpy.ops.render.render(write_still=True)
    # Export only the lineage rig and its weighted meshes.
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    for obj,_ in objects: obj.select_set(True)
    bpy.context.view_layer.objects.active=arm
    glb=out/(slug+".glb")
    try:
        import addon_utils
        addon_utils.enable("io_scene_gltf2", default_set=True, persistent=True)
    except Exception:
        pass
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format="GLB",use_selection=True,export_animations=True,export_nla_strips=True,export_apply=True)
    rig={
      "lineage":name,"kind":kind,"rigFamily":family,"bones":bone_names,
      "animations":actions,"equipment":["signature-weapon","signature-armor","signature-gathering-tool"],
      "weighting":"rigid per-part vertex groups; procedural prototype"
    }
    (out/"rig.json").write_text(json.dumps(rig,indent=2))
    return {"id":slug,"name":name,"kind":kind,"rigFamily":family,"status":"procedural-prototype","glb":str(glb.relative_to(root)),"rig":str((out/"rig.json").relative_to(root)),"textures":[str((tex/(key+".png")).relative_to(root)) for key in ("baseColor","normal","roughness","metallic")],"renders":[str((renders/(view+".png")).relative_to(root)) for view in ("front","side","back","three-quarter")],"animations":actions}

def main():
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    output=Path(args[0] if args else "build/v3-procedural-prototypes").resolve()
    output.mkdir(parents=True,exist_ok=True)
    records=[]
    for i,name in enumerate(HUMANS): records.append(build_lineage(name,"Human",i,output))
    for i,name in enumerate(CREATURES): records.append(build_lineage(name,"Magical Creature",i+len(HUMANS),output))
    manifest={"project":"The Grand Concordance RPG","assetClass":"procedural visual prototype","productionReady":False,"notice":"These are automatically generated low-poly blockouts for review. They are not approved final art and do not satisfy the final sculpt/animation/clipping acceptance gate.","lineageCount":len(records),"lineages":records}
    (output/"prototype-manifest.json").write_text(json.dumps(manifest,indent=2))
    print("Generated",len(records),"lineage-specific 3D prototype packages in",output)
    print("Production-ready count remains 0/35 until individually approved final art is supplied.")
if __name__=="__main__": main()
