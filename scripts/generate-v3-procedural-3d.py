#!/usr/bin/env python3
"""Generate clearly-labelled, free procedural 3D prototype packages with Blender.

These assets are visual blockouts, not approved final art. Each lineage receives a
separate GLB, an articulated anatomy-family armature, seven named NLA actions,
four PBR texture maps, a rig description and four review renders.
"""
import bpy, json, math, sys, struct, zlib
from pathlib import Path
from mathutils import Vector

HUMANS = ["Hybrid", "Mage", "Knight", "Ranger", "Scholar"]
ELVES = ["Elven Ranger", "Elven Mage", "Elven Healer"]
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
    # 256px maps preserve lightweight browser delivery while making material breakup visible at gameplay distance.
    size=256
    image=bpy.data.images.new(name,width=size,height=size,alpha=True)
    key=name.rsplit("-",1)[-1]
    pixels=[]
    for y in range(size):
        for x in range(size):
            broad=.5+.5*math.sin(x*.13+math.sin(y*.075))*math.cos(y*.11+x*.025)
            grain=.5+.5*math.sin(x*.47+math.cos(y*.31))*math.cos(y*.39+x*.07)
            scale=.5+.5*math.cos(x*.34+math.cos(y*.16))*math.cos(y*.29)
            if key=="baseColor":
                # Layer broad mottling with fine grain and a subtle scale/cloth repeat.
                variation=.76+.13*broad+.07*grain+.04*scale
                value=(rgba[0]*variation,rgba[1]*variation,rgba[2]*variation,1)
            elif key=="normal":
                nx=.5+.075*math.sin(x*.34+math.cos(y*.16))
                ny=.5+.075*math.cos(y*.29+x*.03)
                value=(nx,ny,.985,1)
            elif key=="roughness":
                shade=max(.12,min(.95,.48+.30*grain+.14*(1-scale)));value=(shade,shade,shade,1)
            elif key=="metallic":
                shade=max(.05,min(.95,.22+.52*scale+.12*broad));value=(shade,shade,shade,1)
            else:value=rgba
            pixels.extend(value)
    image.pixels=pixels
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
    for collection in (bpy.data.materials,bpy.data.actions,bpy.data.armatures,bpy.data.cameras,bpy.data.lights):
        for item in list(collection):
            try: collection.remove(item)
            except: pass
    for image in list(bpy.data.images):
        if image.name=="Render Result" or image.source=="VIEWER":
            continue
        try:
            if image.users==0: bpy.data.images.remove(image)
        except: pass

def add_part(name, location, scale, material, bone, objects, shape="sphere", rotation=None):
    if shape in ("cube","lowcube"):
        bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    elif shape=="cone":
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.22, radius2=0.0, depth=1, location=location)
    elif shape=="cylinder":
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.18, depth=1, location=location)
    elif shape=="torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8, location=location)
    elif shape=="ico":
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=location)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=location)
    obj=bpy.context.object;obj.name=name;obj.scale=scale
    if rotation: obj.rotation_euler=rotation
    obj.data.materials.append(material)
    if shape not in ("cube","lowcube"):
        for poly in obj.data.polygons: poly.use_smooth=True
    elif shape=="cube":
        bevel=obj.modifiers.new("Soft armor edges","BEVEL");bevel.width=.075;bevel.segments=3
    objects.append((obj,bone))
    return obj

def add_segment(name, start, end, radius, material, bone, objects):
    a,b=Vector(start),Vector(end)
    direction=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=radius,depth=max(.05,direction.length),location=(a+b)*.5)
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

def add_loft_part(name, rings, material, bone, objects, segments=16):
    """Create a shaped ring-loft mesh for a more anatomical continuous silhouette.

    Each ring is (z, radius_x, radius_y, center_y). The mesh is still a lightweight
    prototype and is weighted to one body bone until deformation work is approved.
    """
    vertices=[]
    faces=[]
    for z,rx,ry,cy in rings:
        for i in range(segments):
            angle=(2*math.pi*i)/segments
            vertices.append((rx*math.cos(angle),cy+ry*math.sin(angle),z))
    for ring in range(len(rings)-1):
        start=ring*segments
        next_start=(ring+1)*segments
        for i in range(segments):
            j=(i+1)%segments
            faces.append((start+i,start+j,next_start+j,next_start+i))
    faces.append(tuple(range(segments-1,-1,-1)))
    top=(len(rings)-1)*segments
    faces.append(tuple(top+i for i in range(segments)))
    return add_mesh_part(name,vertices,faces,material,bone,objects)

def add_tapered_curve(name, points, radii, material, bone, objects, sides=12):
    """Build a smooth, tapered tube through 3D control points for tails, horns and tendrils."""
    if len(points)<2 or len(points)!=len(radii):
        raise ValueError("A tapered curve needs matching point and radius arrays")
    centers=[Vector(point) for point in points]
    vertices=[]
    faces=[]
    for index,center in enumerate(centers):
        if index==0:
            tangent=(centers[1]-center).normalized()
        elif index==len(centers)-1:
            tangent=(center-centers[index-1]).normalized()
        else:
            tangent=(centers[index+1]-centers[index-1]).normalized()
        reference=Vector((0,1,0))
        if abs(tangent.dot(reference))>.92:
            reference=Vector((1,0,0))
        axis_a=tangent.cross(reference).normalized()
        axis_b=tangent.cross(axis_a).normalized()
        radius=max(.008,float(radii[index]))
        for side in range(sides):
            angle=2*math.pi*side/sides
            offset=axis_a*(math.cos(angle)*radius)+axis_b*(math.sin(angle)*radius)
            vertices.append(tuple(center+offset))
    for ring in range(len(centers)-1):
        start=ring*sides
        next_start=(ring+1)*sides
        for side in range(sides):
            nxt=(side+1)%sides
            faces.append((start+side,start+nxt,next_start+nxt,next_start+side))
    faces.append(tuple(range(sides-1,-1,-1)))
    end=(len(centers)-1)*sides
    faces.append(tuple(end+side for side in range(sides)))
    obj=add_mesh_part(name,vertices,faces,material,bone,objects)
    for polygon in obj.data.polygons:
        polygon.use_smooth=True
    return obj

def add_membrane_surface(name, corners, material, bone, objects, span_segments=10, chord_segments=6, camber=.055):
    """Create a gently cambered, UV-mapped wing membrane as a subdivided surface.

    The span and chord grid gives the wing enough real geometry to hold its shape
    in browser lighting and makes the surface suitable for later deformation work.
    It remains rigidly weighted to its current wing bone in this prototype pass.
    """
    if len(corners)!=4:
        raise ValueError("A membrane surface requires four ordered corner points")
    p0,p1,p2,p3=[Vector(point) for point in corners]
    vertices=[]
    faces=[]
    for span in range(span_segments+1):
        u=span/span_segments
        leading=p0.lerp(p1,u)
        trailing=p3.lerp(p2,u)
        for chord in range(chord_segments+1):
            v=chord/chord_segments
            point=leading.lerp(trailing,v)
            point.y -= camber*math.sin(math.pi*u)*math.sin(math.pi*v)
            vertices.append(tuple(point))
    stride=chord_segments+1
    # Keep the visible membrane side facing the same direction on mirrored wings.
    reverse_winding=(p3-p0).cross(p1-p0).y>0
    for span in range(span_segments):
        for chord in range(chord_segments):
            a=span*stride+chord
            b=a+1
            d=(span+1)*stride+chord
            e=d+1
            faces.append((a,d,e,b) if reverse_winding else (a,b,e,d))
    obj=add_mesh_part(name,vertices,faces,material,bone,objects)
    for polygon in obj.data.polygons:
        polygon.use_smooth=True
    return obj


def add_eye_pair(name, center, material, bone, objects, spacing=.16, y_offset=-.28, z_offset=.05, size=.055):
    """Build a readable four-layer fantasy eye using low-poly meshes.

    The socket, sclera, iris and pupil are separate meshes so the eye reads
    clearly at gameplay distance without adding a high-resolution sphere cost.
    All layers follow the head bone in this prototype rig.
    """
    sclera=accent_material(name+"-eye-sclera-material","#e8e2d2")
    iris=accent_material(name+"-eye-iris-material","#65c6d8")
    pupil=accent_material(name+"-eye-pupil-material","#101923")
    for side in (-1,1):
        suffix="L" if side<0 else "R"
        x=center[0]+side*spacing
        y=center[1]+y_offset
        z=center[2]+z_offset
        add_part(name+"-eye-socket-"+suffix,(x,y+.025,z),(size*1.55,size*.58,size*1.28),material,bone,objects,"ico")
        add_part(name+"-eye-sclera-"+suffix,(x,y,z),(size,size*.52,size*.82),sclera,bone,objects,"ico")
        add_part(name+"-eye-iris-"+suffix,(x,y-size*.47,z),(size*.53,size*.28,size*.58),iris,bone,objects,"ico")
        add_part(name+"-eye-pupil-"+suffix,(x,y-size*.72,z),(size*.24,size*.16,size*.37),pupil,bone,objects,"ico")
        # A tapered brow adds expression and helps frame the eye on both humanoid and creature faces.
        brow_start=(x-side*size*1.15,y+.005,z+size*1.05)
        brow_mid=(x,y-size*.025,z+size*1.42)
        brow_end=(x+side*size*1.15,y+.005,z+size*1.05)
        add_tapered_curve(name+"-eye-brow-"+suffix,[brow_start,brow_mid,brow_end],
                          [size*.22,size*.28,size*.12],material,bone,objects,sides=6)

def add_quality_details(name,family,base,accent,objects):
    dark=accent_material(name+"-shadow","#18202a")
    if family=="humanoid":
        # Separate limbs, hands, boots, helmet details and a proper weapon silhouette.
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_segment(name+"-upper-arm-"+suffix,(side*.34,0,1.55),(side*.62,-.02,1.22),.14,base,"arm."+suffix,objects)
            add_segment(name+"-forearm-"+suffix,(side*.62,-.02,1.22),(side*.73,-.1,.98),.115,accent,"forearm."+suffix,objects)
            add_part(name+"-hand-"+suffix,(side*.75,-.12,.93),(.13,.12,.14),base,"hand."+suffix,objects)
            # Individually modeled tapered fingers and opposing thumb improve hand readability.
            # They follow the hand bone as a coherent grip until finger-level rigging is added.
            palm_x=side*.75
            for finger in range(4):
                spread=(finger-1.5)*.052
                start=(palm_x+spread,-.205,.91)
                mid=(palm_x+spread*1.18,-.255,.86-(abs(finger-1.5)*.012))
                end=(palm_x+spread*1.32,-.285,.81-(abs(finger-1.5)*.018))
                add_tapered_curve(name+"-finger-"+suffix+"-"+str(finger),[start,mid,end],[.031,.024,.012],base,"finger."+suffix+"."+str(finger),objects,sides=8)
            thumb_start=(palm_x-side*.09,-.16,.95)
            thumb_mid=(palm_x-side*.16,-.22,.91)
            thumb_end=(palm_x-side*.17,-.265,.86)
            add_tapered_curve(name+"-thumb-"+suffix,[thumb_start,thumb_mid,thumb_end],[.038,.029,.015],base,"thumb."+suffix,objects,sides=8)
            add_segment(name+"-thigh-"+suffix,(side*.2,0,.72),(side*.23,-.02,.38),.15,base,"leg."+suffix,objects)
            add_segment(name+"-greave-"+suffix,(side*.23,-.02,.38),(side*.24,-.08,.1),.105,accent,"shin."+suffix,objects)
            add_part(name+"-boot-"+suffix,(side*.24,-.16,.09),(.18,.3,.12),accent,"foot."+suffix,objects,"cube")
            add_part(name+"-pauldron-"+suffix,(side*.42,-.02,1.56),(.22,.24,.18),accent,"arm."+suffix,objects)
        add_part(name+"-chest-armor",(0,-.25,1.35),(.4,.09,.42),accent,"spine",objects,"cube")
        add_part(name+"-helmet-dome",(0,-.01,2.29),(.29,.27,.2),accent,"head",objects)
        add_part(name+"-helmet-brow",(0,-.27,2.23),(.27,.045,.055),base,"head",objects,"cube")
        add_part(name+"-helmet-crest",(0,-.01,2.48),(.08,.1,.22),accent,"head",objects,"cone")
        if "elven" in name.lower():
            for side in (-1,1):
                add_part(name+"-pointed-ear-"+str(side),(side*.31,-.01,2.16),(.1,.08,.24),base,"head",objects,"cone",(0,0,side*.35))
        add_eye_pair(name+"-helm",(0,-.01,2.13),dark,"head",objects,spacing=.105,y_offset=-.265,z_offset=.015,size=.032)
        add_part(name+"-nose",(0,-.29,2.07),(.035,.035,.05),accent,"head",objects)
        add_segment(name+"-mouth",( -.055,-.29,2.01),(.055,-.29,2.01),.012,dark,"head",objects)
        add_part(name+"-belt",(0,-.01,.98),(.48,.3,.12),accent,"spine",objects,"cube")
        if name.lower() in ("mage","scholar") or name.lower().endswith(" mage") or name.lower().endswith(" healer"):
            add_segment(name+"-arcane-staff",(.78,-.12,.92),(.78,-.12,2.12),.045,accent,"hand.R",objects)
            add_part(name+"-staff-crystal",(.78,-.12,2.18),(.13,.13,.22),base,"hand.R",objects,"cone")
            add_part(name+"-robe-panel",(0,-.18,.72),(.42,.08,.56),base,"spine",objects,"cube")
            if name.lower()=="scholar":
                add_part(name+"-field-grimoire",(-.48,-.2,1.0),(.24,.1,.3),accent,"arm.L",objects,"cube")
                add_part(name+"-grimoire-clasp",(-.48,-.31,1.0),(.06,.025,.18),base,"arm.L",objects,"cube")
            else:
                for side in (-1,1):
                    add_part(name+"-focus-orb-"+str(side),(side*.72,-.12,1.68),(.12,.12,.12),accent,"arm."+("L" if side<0 else "R"),objects)
        elif name.lower()=="ranger" or name.lower().endswith(" ranger"):
            add_segment(name+"-bow-upper",(.84,-.12,.95),(1.08,-.12,1.55),.045,accent,"hand.R",objects)
            add_segment(name+"-bow-lower",(1.08,-.12,1.55),(.84,-.12,2.12),.045,accent,"hand.R",objects)
            add_segment(name+"-bowstring",(.84,-.18,.95),(.84,-.18,2.12),.012,base,"hand.R",objects)
            add_part(name+"-quiver",( -.38,.24,1.42),(.14,.16,.48),accent,"spine",objects,"cylinder")
            for arrow in range(3):
                x=-.46+arrow*.08
                add_segment(name+"-arrow-"+str(arrow),(x,.24,1.3),(x,.24,1.95),.012,base,"spine",objects)
        else:
            add_segment(name+"-sword-blade",(.78,-.16,.95),(1.02,-.16,1.8),.055,accent,"hand.R",objects)
            add_part(name+"-sword-guard",(.79,-.16,1.04),(.22,.06,.06),base,"hand.R",objects,"cube")
            add_part(name+"-shield",(-.83,-.08,1.22),(.28,.09,.42),accent,"hand.L",objects,"cube")
            if name.lower()=="hybrid":
                add_part(name+"-arcane-focus",(-.83,-.18,1.25),(.12,.08,.12),base,"hand.L",objects)
        add_mesh_part(name+"-cape",[( -.32,.2,1.65),(.32,.2,1.65),(.48,.28,.35),(-.48,.28,.35)],[(0,1,2,3)],base,"spine",objects)
    elif family in ("dragon","winged"):
        # A forward-facing head, muzzle, horns/beak, membrane wings, articulated limbs and tail.
        add_segment(name+"-neck",(0,-.05,1.15),(0,-.62,1.42),.22,base,"spine",objects)
        add_part(name+"-skull",(0,-.68,1.48),(.34,.38,.32),base,"head",objects)
        add_part(name+"-muzzle",(0,-.98,1.36),(.24,.32,.16),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.7,1.5),dark,"head",objects,spacing=.2,y_offset=-.3,z_offset=.04,size=.045)
        if family=="dragon":
            for side in (-1,1):
                add_part(name+"-horn-"+str(side),(side*.23,-.55,1.76),(.1,.12,.28),accent,"head",objects,"cone",(0,side*.22,0))
                add_segment(name+"-wing-strut-"+str(side),(side*.22,.0,1.42),(side*1.42,.08,1.92),.045,accent,"wing."+("L" if side<0 else "R"),objects)
                add_segment(name+"-wing-claw-"+str(side),(side*1.42,.08,1.92),(side*1.18,.1,.92),.035,accent,"wing."+("L" if side<0 else "R"),objects)
                add_membrane_surface(name+"-wing-membrane-"+str(side),[(side*.22,.08,1.42),(side*1.42,.08,1.92),(side*1.18,.1,.92),(side*.58,.1,1.05)],base,"wing."+("L" if side<0 else "R"),objects,span_segments=12,chord_segments=8,camber=.075)
                # Three tapered support fingers fan across each membrane to break up the wing silhouette.
                for finger in range(3):
                    start_x=.42+finger*.2
                    start_z=1.58-finger*.12
                    mid_x=.58+finger*.2
                    mid_z=1.48-finger*.16
                    end_x=.72+finger*.2
                    end_z=1.28-finger*.17
                    add_tapered_curve(name+"-wing-finger-"+str(side)+"-"+str(finger),[(side*start_x,.075,start_z),(side*mid_x,.085,mid_z),(side*end_x,.095,end_z)],[.032,.019,.006],accent,"wing."+("L" if side<0 else "R"),objects,sides=16)
                add_part(name+"-back-spine-"+str(side),(side*.16,.18,1.62),(.08,.22,.17),accent,"spine",objects,"cone")
        else:
            add_part(name+"-beak",(0,-1.0,1.32),(.15,.25,.22),accent,"head",objects,"cone")
            for side in (-1,1):
                suffix="L" if side<0 else "R"
                add_membrane_surface(name+"-feathered-wing-"+str(side),[(side*.25,.05,1.5),(side*1.5,.08,1.92),(side*1.1,.12,1.05),(side*.42,.08,1.12)],accent,"wing."+suffix,objects,span_segments=10,chord_segments=6,camber=.06)
                # Layer four individually tapered flight feathers along the trailing edge.
                for feather in range(4):
                    start_x=.62+feather*.2
                    start_z=1.54-feather*.1
                    mid_x=.82+feather*.2
                    mid_z=1.38-feather*.1
                    tip_x=1.02+feather*.16
                    tip_z=1.18-feather*.09
                    add_tapered_curve(name+"-flight-feather-"+str(side)+"-"+str(feather),[(side*start_x,.1,start_z),(side*mid_x,.115,mid_z),(side*tip_x,.13,tip_z)],[.055,.035,.004],base,"wing."+suffix,objects,sides=12)
                add_tapered_curve(name+"-wing-leading-edge-"+str(side),[(side*.25,.045,1.5),(side*.8,.06,1.7),(side*1.5,.08,1.92)],[.055,.04,.012],accent,"wing."+suffix,objects,sides=12)
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            for y in (-.38,.42):
                limb_bone=("foreleg." if y<0 else "hindleg.")+suffix
                add_segment(name+"-leg-"+suffix+str(y),(side*.38,y,.7),(side*.45,y-.08,.2),.13,base,limb_bone,objects)
                add_part(name+"-talon-"+suffix+str(y),(side*.45,y-.15,.12),(.13,.2,.1),accent,limb_bone,objects,"cone")
        add_tapered_curve(name+"-tail-link-0",[(0,.56,.94),(0,.82,.88),(.04,1.08,.79),(.12,1.34,.66),(.2,1.52,.52)],[.17,.145,.11,.075,.025],base,"tail",objects,sides=16)
    elif family=="quadruped":
        add_segment(name+"-neck",(0,-.22,1.02),(0,-.62,1.3),.22,base,"spine",objects)
        add_part(name+"-skull",(0,-.68,1.36),(.3,.32,.28),base,"head",objects)
        add_part(name+"-muzzle",(0,-.93,1.25),(.2,.27,.16),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.7,1.38),dark,"head",objects,spacing=.19,y_offset=-.25,z_offset=.03,size=.04)
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_part(name+"-ear-"+suffix,(side*.22,-.55,1.58),(.09,.11,.2),accent,"head",objects,"cone")
            for y in (-.38,.4):
                limb_bone=("foreleg." if y<0 else "hindleg.")+suffix
                add_segment(name+"-leg-"+suffix+str(y),(side*.4,y,.82),(side*.43,y-.03,.12),.12,base,limb_bone,objects)
                paw_bone=("forepaw." if y<0 else "hindpaw.")+suffix
                add_part(name+"-paw-"+suffix+str(y),(side*.43,y-.08,.1),(.16,.22,.1),accent,paw_bone,objects)
                # Each paw has its own wrist/ankle articulation; toes and claws follow the paw.
                for toe in range(3):
                    toe_x=side*.43+(toe-1)*.075
                    toe_y=y-.2
                    toe_bone=("toe.fore." if y<0 else "toe.hind.")+suffix+"."+str(toe)
                    add_part(name+"-paw-toe-"+suffix+str(y)+"-"+str(toe),(toe_x,toe_y,.075),(.055,.105,.05),base,toe_bone,objects,"sphere")
                    add_part(name+"-paw-claw-"+suffix+str(y)+"-"+str(toe),(toe_x,toe_y-.075,.06),(.025,.09,.025),accent,toe_bone,objects,"cone",(math.pi/2,0,0))
        add_tapered_curve(name+"-tail-base",[(0,.58,1.02),(0,.82,.96),(.05,1.08,.86),(.12,1.3,.77)],[.14,.115,.075,.018],base,"tail",objects,sides=14)
        add_part(name+"-tail-tip",(.12,1.3,.77),(.07,.1,.07),accent,"tail",objects,"sphere")
        if "kitsune" in name.lower() or "fox" in name.lower():
            # Give spirit foxes distinct, readable tails rather than a single generic tail.
            count=9 if "kitsune" in name.lower() else 3
            for tail_index in range(count):
                spread=(tail_index-(count-1)/2)*.105
                start=(spread*.25,.58,1.02)
                mid=(spread*.8,.95,1.08+abs(spread)*.35)
                end=(spread*1.65,1.3,1.18+abs(spread)*.55)
                # A three-sided tapered sweep keeps each of the nine tails volumetric
                # while avoiding separate tip meshes that add little to the silhouette.
                add_tapered_curve(name+"-spirit-tail-"+str(tail_index)+"-base",
                                  [start,mid,end],[.055,.035,.006],accent,"tail",objects,sides=3)
        if "stag" in name.lower() or "elk" in name.lower():
            for side in (-1,1):
                add_tapered_curve(name+"-antler-main-"+str(side),[(side*.12,-.68,1.55),(side*.15,-.67,1.68),(side*.17,-.66,1.82),(side*.2,-.62,1.98) ],[.065,.055,.035,.012],accent,"head",objects,sides=10)
                add_tapered_curve(name+"-antler-tine-"+str(side),[(side*.18,-.64,1.78),(side*.29,-.63,1.86),(side*.38,-.62,1.96) ],[.035,.025,.008],accent,"head",objects,sides=7)
                add_tapered_curve(name+"-antler-tip-"+str(side),[(side*.2,-.62,1.88),(side*.16,-.62,1.98),(side*.12,-.62,2.08) ],[.03,.02,.006],accent,"head",objects,sides=7)
        if "unicorn" in name.lower():
            add_segment(name+"-spiral-horn",(0,-.72,1.55),(0,-.98,2.05),.065,accent,"head",objects)
        if "manticore" in name.lower():
            add_tapered_curve(name+"-scorpion-tail-0",[(0,.58,1.0),(0,.82,1.12),(.04,1.02,1.3),(.08,1.16,1.48),(.08,1.28,1.58)],[.13,.11,.085,.055,.025],base,"tail",objects,sides=12)
            add_part(name+"-scorpion-stinger",(.08,1.28,1.58),(.11,.2,.1),accent,"tail",objects,"cone",(math.pi/2,0,0))
        add_part(name+"-saddle-armor",(0,.12,1.32),(.52,.38,.16),accent,"spine",objects,"cube")
    elif family=="serpentine":
        add_segment(name+"-raised-neck",(0,-.2,.8),(0,-.78,1.25),.2,base,"spine",objects)
        add_part(name+"-serpent-skull",(0,-.82,1.3),(.32,.34,.27),base,"head",objects)
        add_part(name+"-serpent-snout",(0,-1.08,1.2),(.18,.25,.13),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.84,1.32),dark,"head",objects,spacing=.2,y_offset=-.26,z_offset=.035,size=.04)
        for side in (-1,1):
            add_part(name+"-crown-horn-"+str(side),(side*.22,-.7,1.55),(.09,.12,.24),accent,"head",objects,"cone")
            add_part(name+"-fin-"+str(side),(side*.42,-.35,1.02),(.28,.08,.24),accent,"fin."+("L" if side<0 else "R"),objects,"cube")
        for i in range(4):
            add_part(name+"-scale-plate-"+str(i),(0,.0+i*.22,.88-i*.03),(.42,.24,.1),accent,"coil" if i<2 else "coil.01",objects,"cube")
        if name.lower()=="naga":
            add_part(name+"-upper-torso",(0,0,1.42),(.34,.24,.42),base,"spine",objects)
            for side in (-1,1):
                suffix="L" if side<0 else "R"
                add_segment(name+"-arm-"+suffix,(side*.28,0,1.55),(side*.68,-.05,1.18),.11,base,"arm."+suffix,objects)
                add_part(name+"-hand-"+suffix,(side*.72,-.08,1.13),(.12,.1,.12),accent,"arm."+suffix,objects)
    elif family=="aquatic":
        add_part(name+"-aquatic-skull",(0,-.68,1.34),(.31,.34,.25),base,"head",objects)
        add_part(name+"-aquatic-snout",(0,-.94,1.23),(.2,.24,.14),accent,"head",objects)
        add_eye_pair(name+"-aquatic-eyes",(0,-.7,1.36),dark,"head",objects,spacing=.2,y_offset=-.27,z_offset=.03,size=.04)
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_part(name+"-gill-"+suffix,(side*.29,-.42,1.08),(.08,.12,.2),accent,"spine",objects,"cube")
            add_mesh_part(name+"-fin-"+suffix,[(side*.3,.0,1.18),(side*.82,.12,1.5),(side*.68,.16,.82)],[(0,1,2)],accent,"fin."+suffix,objects)
        add_segment(name+"-tail-stem",(0,.62,.9),(0,1.18,.82),.12,base,"tail",objects)
        add_part(name+"-tail-fluke",(0,1.2,.82),(.28,.12,.22),accent,"tail",objects,"cube")
        if name.lower()=="siren":
            add_part(name+"-upper-torso",(0,0,1.42),(.3,.22,.42),base,"spine",objects)
            for side in (-1,1):
                suffix="L" if side<0 else "R"
                add_segment(name+"-arm-"+suffix,(side*.28,0,1.48),(side*.65,-.04,1.12),.1,base,"arm."+suffix,objects)
                add_part(name+"-hand-"+suffix,(side*.7,-.06,1.08),(.12,.1,.12),accent,"arm."+suffix,objects)
    elif family=="spirit":
        add_part(name+"-hood",(0,-.03,1.98),(.35,.3,.34),accent,"head",objects)
        add_eye_pair(name+"-face",(0,-.04,2.0),dark,"head",objects,spacing=.13,y_offset=-.28,z_offset=.0,size=.04)
        add_mesh_part(name+"-flowing-mantle",[(-.32,.1,1.72),(.32,.1,1.72),(.62,.25,.08),(-.62,.25,.08)],[(0,1,2,3)],base,"spine",objects)
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_part(name+"-floating-crystal-"+str(side),(side*.78,-.05,1.15),(.12,.12,.24),accent,"arm."+suffix,objects,"cone")
            if name.lower()=="faerie":
                add_membrane_surface(name+"-spirit-wing-"+suffix,[(side*.18,.08,1.5),(side*1.05,.12,1.9),(side*.82,.16,1.05),(side*.3,.1,1.15)],base,"wing."+suffix,objects,span_segments=10,chord_segments=6,camber=.045)
        if name.lower()=="dryad":
            for side in (-1,1):
                add_part(name+"-branch-antler-"+str(side),(side*.24,.02,2.25),(.08,.12,.42),accent,"head",objects,"cone")
    else:
        add_part(name+"-stone-face",(0,-.32,2.08),(.3,.08,.16),accent,"head",objects,"cube")
        add_eye_pair(name+"-rune-eyes",(0,-.05,2.08),dark,"head",objects,spacing=.15,y_offset=-.4,z_offset=.02,size=.05)
        add_part(name+"-jaw-plate",(0,-.3,1.92),(.3,.08,.12),base,"head",objects,"cube")
        for side in (-1,1):
            suffix="L" if side<0 else "R"
            add_segment(name+"-arm-core-"+suffix,(side*.45,0,1.5),(side*.8,-.05,.95),.2,base,"arm."+suffix,objects)
            add_part(name+"-fist-"+suffix,(side*.82,-.08,.88),(.24,.22,.24),accent,"arm."+suffix,objects,"cube")
            add_segment(name+"-leg-core-"+suffix,(side*.28,0,.75),(side*.3,-.05,.12),.2,base,"leg."+suffix,objects)
            add_part(name+"-knee-rune-"+suffix,(side*.3,-.22,.48),(.18,.07,.18),accent,"leg."+suffix,objects,"cube")

def family_for(name, kind):
    n=name.lower()
    if kind in ("Human","Elf"): return "humanoid"
    if any(x in n for x in ("dragon","wyvern","drake")): return "dragon"
    if any(x in n for x in ("phoenix","griffin","hippogriff","roc","pegasus")): return "winged"
    if any(x in n for x in ("siren","leviathan")): return "aquatic"
    if any(x in n for x in ("serpent","basilisk","naga")): return "serpentine"
    if any(x in n for x in ("faerie","dryad")): return "spirit"
    if any(x in n for x in ("golem","giant")): return "golem"
    if any(x in n for x in ("fox","wolf","stag","elk","unicorn","manticore","kitsune")): return "quadruped"
    return "quadruped"

def add_signature_equipment(name,family,base,accent,objects):
    """Add visible lineage-specific prototype weapon, armor and gathering-tool meshes."""
    dark=accent_material(name+"-equipment-shadow","#202a36")
    if family=="humanoid":
        add_part(name+"-signature-armor-torso-cuirass",(0,-.315,1.36),(.31,.055,.3),base,"spine",objects,"cube")
        add_segment(name+"-signature-weapon-shortblade",(.78,-.18,1.02),(1.0,-.18,1.58),.045,accent,"hand.R",objects)
        add_part(name+"-signature-tool-head",(.78,-.12,.82),(.19,.08,.09),accent,"hand.R",objects,"cube")
        add_segment(name+"-signature-tool-shaft",(.78,-.12,.76),(.78,-.12,1.15),.025,dark,"hand.R",objects)
    elif family=="dragon":
        add_part(name+"-signature-weapon-breath-conduit",(0,-1.02,1.32),(.12,.12,.2),accent,"head",objects,"ico")
        add_part(name+"-signature-armor-scale-mantle",(0,-.36,1.1),(.42,.12,.2),accent,"spine",objects,"cube")
        add_tapered_curve(name+"-signature-tool-claw",[(.43,-.48,.24),(.55,-.58,.2),(.65,-.66,.12)],[.07,.045,.008],dark,"foreleg.R",objects,sides=8)
    elif family=="winged":
        add_part(name+"-signature-weapon-talon-lance",(0,-.72,.18),(.09,.12,.2),accent,"foreleg.R",objects,"cone")
        add_part(name+"-signature-armor-flight-harness",(0,-.18,1.13),(.34,.12,.22),base,"spine",objects,"cube")
        add_tapered_curve(name+"-signature-tool-gathering-hook",[(.42,-.45,.28),(.55,-.56,.2),(.62,-.62,.1)],[.06,.035,.008],dark,"foreleg.R",objects,sides=8)
    elif family=="quadruped":
        add_part(name+"-signature-weapon-fang",(0,-.98,1.23),(.09,.18,.1),accent,"head",objects,"cone")
        add_part(name+"-signature-armor-neck-barding",(0,-.48,1.1),(.28,.13,.16),base,"spine",objects,"lowcube")
        add_part(name+"-signature-tool-claw",(.44,-.52,.16),(.11,.13,.07),dark,"foreleg.R",objects,"cone")
    elif family=="serpentine":
        add_part(name+"-signature-weapon-brow-focus",(0,-1.12,1.42),(.13,.08,.16),accent,"head",objects,"ico")
        add_part(name+"-signature-armor-coil",(0,.12,.9),(.39,.14,.12),base,"coil",objects,"torus")
        add_segment(name+"-signature-tool-fin",(.42,-.35,1.02),(.68,-.38,1.12),.045,dark,"fin.R",objects)
    elif family=="aquatic":
        add_part(name+"-signature-weapon-jaw-conduit",(0,-.92,1.18),(.13,.12,.12),accent,"head",objects,"ico")
        add_part(name+"-signature-armor-gill-guard",(.3,-.18,1.04),(.1,.08,.19),base,"spine",objects,"cube")
        add_tapered_curve(name+"-signature-tool-fin",[(.42,-.32,1.05),(.62,-.38,1.1),(.76,-.42,1.16)],[.07,.04,.008],dark,"fin.R",objects,sides=8)
    elif family=="spirit":
        add_part(name+"-signature-weapon-orbit-focus",(.52,-.18,1.25),(.14,.14,.2),accent,"arm.R",objects,"ico")
        add_part(name+"-signature-armor-aura-ring",(0,.02,1.15),(.47,.08,.47),base,"spine",objects,"torus")
        add_part(name+"-signature-tool-gathering-crystal",(-.48,-.16,1.0),(.1,.1,.18),dark,"arm.L",objects,"cone")
    elif family=="golem":
        add_part(name+"-signature-weapon-arm-blade",(.78,-.12,.96),(.12,.09,.32),accent,"arm.R",objects,"cube")
        add_part(name+"-signature-armor-core-plate",(0,-.29,1.2),(.38,.08,.36),base,"spine",objects,"cube")
        add_part(name+"-signature-tool-socket",(.84,-.12,.72),(.16,.12,.12),dark,"arm.R",objects,"cylinder")


def equipment_attachments_for(family):
    """Return anatomy-specific equipment mounts; these are prototype local-space anchors."""
    mounts={
        "humanoid":{
            "weapon.primary":("hand.R",(0,-.12,0),"right-hand-grip"),
            "weapon.secondary":("hand.L",(0,-.12,0),"left-hand-grip"),
            "armor.head":("head",(0,0,.24),"head-fit"),
            "armor.torso":("spine",(0,-.22,.12),"torso-harness"),
            "armor.back":("spine",(0,.24,.18),"back-harness"),
            "tool.primary":("hand.R",(0,-.1,-.08),"right-hand-tool-grip")
        },
        "dragon":{
            "weapon.breath-conduit":("head",(0,-.35,.02),"jaw-and-throat-conduit"),
            "weapon.horn-conductor.L":("head",(-.22,-.08,.28),"horn-root-clamp"),
            "weapon.horn-conductor.R":("head",(.22,-.08,.28),"horn-root-clamp"),
            "armor.chest":("spine",(0,-.28,.02),"articulated-scale-mantle"),
            "armor.wing-edge.L":("wing.L",(-.18,.04,.12),"wing-edge-rail"),
            "armor.wing-edge.R":("wing.R",(.18,.04,.12),"wing-edge-rail"),
            "armor.tail":("tail",(0,.32,-.04),"segmented-tail-saddle"),
            "tool.claw":("foreleg.R",(.08,-.12,-.1),"claw-braced-tool")
        },
        "winged":{
            "weapon.talon.L":("foreleg.L",(-.04,-.12,-.08),"talon-secured-lance"),
            "weapon.talon.R":("foreleg.R",(.04,-.12,-.08),"talon-secured-lance"),
            "armor.crest":("head",(0,-.06,.24),"crest-socket"),
            "armor.wing.L":("wing.L",(-.12,.04,.08),"feather-root-guard"),
            "armor.wing.R":("wing.R",(.12,.04,.08),"feather-root-guard"),
            "armor.chest":("spine",(0,-.22,.08),"flight-harness"),
            "tool.talon":("foreleg.R",(.06,-.1,-.12),"talon-mounted-tool")
        },
        "quadruped":{
            "weapon.fang":("head",(0,-.28,-.02),"jawline-fang-mount"),
            "armor.neck":("spine",(0,-.22,.12),"neck-barding"),
            "armor.chest":("spine",(0,-.12,-.12),"chest-barding"),
            "armor.paw.L":("foreleg.L",(-.04,-.08,-.22),"paw-guard"),
            "armor.paw.R":("foreleg.R",(.04,-.08,-.22),"paw-guard"),
            "armor.tail":("tail",(0,.22,-.02),"tail-root-fitting"),
            "tool.claw":("foreleg.R",(.05,-.12,-.16),"claw-braced-tool")
        },
        "serpentine":{
            "weapon.brow":("head",(0,-.24,.16),"brow-mounted-focus"),
            "armor.coil":("coil",(0,.12,-.04),"flexible-coil-lattice"),
            "armor.lower-coil":("coil.01",(0,.12,-.04),"flexible-coil-lattice"),
            "armor.fin.L":("fin.L",(-.08,.02,.04),"fin-root-guard"),
            "armor.fin.R":("fin.R",(.08,.02,.04),"fin-root-guard"),
            "tool.coil":("coil.01",(0,.18,-.06),"coil-braced-tool")
        },
        "aquatic":{
            "weapon.jaw":("head",(0,-.24,-.02),"jawline-conduit"),
            "armor.gill.L":("spine",(-.28,-.12,.02),"gill-clearance-guard"),
            "armor.gill.R":("spine",(.28,-.12,.02),"gill-clearance-guard"),
            "armor.fin.L":("fin.L",(-.1,.02,.04),"fin-root-guard"),
            "armor.fin.R":("fin.R",(.1,.02,.04),"fin-root-guard"),
            "armor.tail":("tail",(0,.24,-.02),"tail-fluke-socket"),
            "tool.fin":("fin.R",(.08,.04,0),"fin-mounted-tool")
        },
        "spirit":{
            "weapon.focus":("arm.R",(.16,-.08,.04),"bound-orbiting-focus"),
            "relic.orbit.L":("arm.L",(-.16,-.04,.08),"orbiting-relic"),
            "relic.orbit.R":("arm.R",(.16,-.04,.08),"orbiting-relic"),
            "armor.aura":("spine",(0,0,.08),"non-contact-aura-field"),
            "tool.focus":("arm.L",(-.12,-.06,-.04),"bound-gathering-focus")
        },
        "golem":{
            "weapon.arm.L":("arm.L",(-.12,-.08,-.04),"integrated-arm-socket"),
            "weapon.arm.R":("arm.R",(.12,-.08,-.04),"integrated-arm-socket"),
            "armor.core":("spine",(0,-.22,.08),"core-plate-lock"),
            "armor.shoulder.L":("arm.L",(-.12,0,.24),"joint-clearance-plate"),
            "armor.shoulder.R":("arm.R",(.12,0,.24),"joint-clearance-plate"),
            "armor.leg.L":("leg.L",(-.08,0,-.12),"construct-joint-guard"),
            "armor.leg.R":("leg.R",(.08,0,-.12),"construct-joint-guard"),
            "tool.arm":("arm.R",(.12,-.08,-.08),"integrated-tool-socket")
        }
    }
    return {
        key:{"bone":value[0],"position":list(value[1]),"mount":value[2],"slot":key.split(".",1)[0]}
        for key,value in mounts[family].items()
    }


def create_armature(name, family):
    data=bpy.data.armatures.new(name+"-rig")
    arm=bpy.data.objects.new(name+"-Armature",data);bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm;arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    specs={
      "root":((0,0,0),(0,0,.7),None),
      "spine":((0,0,.7),(0,0,1.45),"root"),
      "head":((0,0,1.45),(0,0,2.1),"spine"),
      "jaw":((0,-.13,1.91),(0,-.28,1.82),"head")
    }
    def add(bone,head,tail,parent):
        specs[bone]=(head,tail,parent)
    if family=="humanoid":
        for side,suffix in ((-1,"L"),(1,"R")):
            add("arm."+suffix,(side*.3,0,1.55),(side*.62,0,1.22),"spine")
            add("forearm."+suffix,(side*.62,0,1.22),(side*.75,-.1,.98),"arm."+suffix)
            add("hand."+suffix,(side*.75,-.1,.98),(side*.75,-.16,.82),"forearm."+suffix)
            # Five independently deforming digits per hand, parented to the palm.
            for finger in range(4):
                spread=(finger-1.5)*.052
                start=(side*.75+spread,-.205,.91)
                end=(side*.75+spread*1.32,-.285,.81-(abs(finger-1.5)*.018))
                add("finger."+suffix+"."+str(finger),start,end,"hand."+suffix)
            thumb_start=(side*.75-side*.09,-.16,.95)
            thumb_end=(side*.75-side*.17,-.265,.86)
            add("thumb."+suffix,thumb_start,thumb_end,"hand."+suffix)
            add("leg."+suffix,(side*.2,0,.72),(side*.23,-.02,.38),"root")
            add("shin."+suffix,(side*.23,-.02,.38),(side*.24,-.08,.1),"leg."+suffix)
            add("foot."+suffix,(side*.24,-.08,.1),(side*.24,-.34,.08),"shin."+suffix)
    elif family in ("dragon","winged"):
        for side,suffix in ((-1,"L"),(1,"R")):
            add("foreleg."+suffix,(side*.34,-.35,1.0),(side*.45,-.42,.2),"spine")
            add("hindleg."+suffix,(side*.34,.42,.9),(side*.45,.55,.2),"root")
            add("wing."+suffix,(side*.25,0,1.4),(side*1.4,0,1.7),"spine")
        add("tail",(0,.2,.9),(0,1.35,.78),"root")
    elif family=="quadruped":
        for side,suffix in ((-1,"L"),(1,"R")):
            add("foreleg."+suffix,(side*.34,-.38,.82),(side*.43,-.43,.12),"spine")
            add("forepaw."+suffix,(side*.43,-.43,.12),(side*.43,-.66,.1),"foreleg."+suffix)
            for toe in range(3):
                add("toe.fore."+suffix+"."+str(toe),(side*.43+(toe-1)*.075,-.66,.1),(side*.43+(toe-1)*.075,-.79,.075),"forepaw."+suffix)
            add("hindleg."+suffix,(side*.34,.4,.82),(side*.43,.45,.12),"root")
            add("hindpaw."+suffix,(side*.43,.45,.12),(side*.43,.22,.1),"hindleg."+suffix)
            for toe in range(3):
                add("toe.hind."+suffix+"."+str(toe),(side*.43+(toe-1)*.075,.22,.1),(side*.43+(toe-1)*.075,.09,.075),"hindpaw."+suffix)
        add("tail",(0,.62,1.0),(0,1.2,.82),"root")
    elif family=="serpentine":
        add("coil",(0,.0,.72),(0,.48,.62),"root")
        add("coil.01",(0,.48,.62),(0,.92,.52),"coil")
        add("tail",(0,.92,.52),(0,1.48,.42),"coil.01")
        for side,suffix in ((-1,"L"),(1,"R")):
            add("fin."+suffix,(side*.3,-.3,1.02),(side*.78,-.35,1.15),"spine")
        if name.lower()=="naga":
            for side,suffix in ((-1,"L"),(1,"R")):
                add("arm."+suffix,(side*.28,0,1.45),(side*.72,-.04,1.12),"spine")
    elif family=="aquatic":
        add("tail",(0,.2,.9),(0,1.25,.85),"root")
        for side,suffix in ((-1,"L"),(1,"R")):
            add("fin."+suffix,(side*.32,0,1.0),(side*.85,0,1.18),"spine")
        if name.lower()=="siren":
            for side,suffix in ((-1,"L"),(1,"R")):
                add("arm."+suffix,(side*.3,0,1.4),(side*.72,-.04,1.12),"spine")
    elif family=="spirit":
        for side,suffix in ((-1,"L"),(1,"R")):
            add("arm."+suffix,(side*.28,0,1.35),(side*.72,0,1.05),"spine")
        if name.lower()=="faerie":
            for side,suffix in ((-1,"L"),(1,"R")):
                add("wing."+suffix,(side*.2,.08,1.45),(side*1.1,.1,1.8),"spine")
    elif family=="golem":
        for side,suffix in ((-1,"L"),(1,"R")):
            add("arm."+suffix,(side*.38,0,1.45),(side*.82,-.05,.95),"spine")
            add("leg."+suffix,(side*.28,0,.75),(side*.3,-.05,.12),"root")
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
      "move":{"arm.L":(.42,0,0),"arm.R":(-.42,0,0),"forearm.L":(-.18,0,0),"forearm.R":(.18,0,0),"hand.L":(-.08,0,0),"hand.R":(.08,0,0),"leg.L":(-.5,0,0),"leg.R":(.5,0,0),"shin.L":(-.12,0,0),"shin.R":(.12,0,0),"foot.L":(.06,0,0),"foot.R":(-.06,0,0),"foreleg.L":(-.42,0,0),"foreleg.R":(.42,0,0),"hindleg.L":(.42,0,0),"hindleg.R":(-.42,0,0),"forepaw.L":(.08,0,0),"forepaw.R":(-.08,0,0),"hindpaw.L":(-.06,0,0),"hindpaw.R":(.06,0,0),"wing.L":(.2,0,-.18),"wing.R":(-.2,0,.18),"fin.L":(.18,0,0),"fin.R":(-.18,0,0),"coil":(.08,0,0),"coil.01":(-.08,0,0),"tail":(.08,0,.1)},
      "attack":{"spine":(-.22,0,0),"arm.R":(-.9,0,0),"forearm.R":(-.35,0,0),"hand.R":(-.18,0,0),"foreleg.R":(-.75,0,0),"hindleg.R":(-.45,0,0),"head":(.15,0,0),"jaw":(.42,0,0),"tail":(-.22,0,0),"coil":(-.18,0,0),"fin.R":(-.28,0,0)},
      "dodge":{"root":(0,0,.35),"spine":(0,0,-.28),"leg.L":(.2,0,0),"leg.R":(-.2,0,0),"foreleg.L":(.2,0,0),"foreleg.R":(-.2,0,0),"hindleg.L":(-.2,0,0),"hindleg.R":(.2,0,0),"forepaw.L":(.12,0,0),"forepaw.R":(-.12,0,0),"hindpaw.L":(-.08,0,0),"hindpaw.R":(.08,0,0),"coil":(.18,0,0),"fin.L":(.2,0,0),"fin.R":(-.2,0,0)},
      "hit":{"spine":(.32,0,0),"head":(-.2,0,0),"arm.L":(.25,0,0),"arm.R":(-.25,0,0),"forearm.L":(.18,0,0),"forearm.R":(-.18,0,0)},
      "cast":{"arm.L":(-.65,0,-.25),"arm.R":(-.65,0,.25),"forearm.L":(-.3,0,-.12),"forearm.R":(-.3,0,.12),"hand.L":(-.12,0,0),"hand.R":(-.12,0,0),"wing.L":(-.35,0,-.2),"wing.R":(.35,0,.2),"head":(-.08,0,0)},
      "gather":{"spine":(.12,0,0),"arm.R":(-.72,0,.05),"arm.L":(.22,0,0),"forearm.R":(-.25,0,.05),"hand.R":(-.12,0,0),"foreleg.L":(.12,0,0),"foreleg.R":(.12,0,0),"coil":(.12,0,0),"tail":(.12,0,0),"head":(.12,0,0)}
    }
    # Finger and toe curls are authored per digit so grip and release can be animated.
    for bone_name in names:
        if bone_name.startswith("toe."):
            poses["attack"][bone_name]=(.24,0,0)
            poses["move"][bone_name]=(.10,0,0)
        if bone_name.startswith("finger.") or bone_name.startswith("thumb."):
            poses["attack"][bone_name]=(.38,0,0)
            poses["gather"][bone_name]=(.22,0,0)
            poses["idle"][bone_name]=(0,0,0)
    # Give each anatomy family a readable motion language instead of relying on
    # humanoid-only pose defaults. Values are authored as small local bone rotations.
    family = None
    bone_set = set(names)
    if "wing.L" in bone_set and "wing.R" in bone_set:
        family = "winged"
    if "forepaw.L" in bone_set:
        family = "quadruped"
    if "coil.01" in bone_set:
        family = "serpentine"
    if "fin.L" in bone_set and "tail" in bone_set and family is None:
        family = "serpentine" if "coil" in bone_set else "aquatic"
    if "jaw" in bone_set:
        # Subtle breathing and species-specific locomotion keep idle/move alive.
        if family == "winged":
            poses["idle"].update({"wing.L":(.035,0,-.025),"wing.R":(-.035,0,.025)})
            poses["move"].update({"wing.L":(.72,0,-.18),"wing.R":(-.72,0,.18)})
            poses["attack"].update({"wing.L":(-.42,0,-.12),"wing.R":(.42,0,.12)})
        elif family == "quadruped":
            poses["idle"].update({"foreleg.L":(.025,0,0),"foreleg.R":(-.025,0,0),"tail":(.025,0,.02)})
            poses["move"].update({"foreleg.L":(-.48,0,0),"foreleg.R":(.48,0,0),"hindleg.L":(.48,0,0),"hindleg.R":(-.48,0,0),"tail":(.12,0,.08)})
            poses["attack"].update({"foreleg.L":(-.32,0,0),"foreleg.R":(-.68,0,0),"head":(.22,0,0)})
            poses["dodge"].update({"foreleg.L":(.38,0,0),"foreleg.R":(-.38,0,0),"hindleg.L":(-.3,0,0),"hindleg.R":(.3,0,0)})
        elif "coil.01" in bone_set:
            poses["idle"].update({"coil":(.025,0,.025),"coil.01":(-.025,0,-.025),"tail":(.035,0,.03)})
            poses["move"].update({"coil":(.22,0,.08),"coil.01":(-.2,0,-.08),"tail":(.18,0,.12)})
            poses["attack"].update({"coil":(-.28,0,0),"coil.01":(.24,0,0),"tail":(-.32,0,.08)})
        elif "fin.L" in bone_set:
            poses["idle"].update({"fin.L":(.025,0,0),"fin.R":(-.025,0,0),"tail":(.035,0,.025)})
            poses["move"].update({"fin.L":(.32,0,0),"fin.R":(-.32,0,0),"tail":(.26,0,.12)})
            poses["attack"].update({"fin.L":(-.18,0,0),"fin.R":(.18,0,0),"tail":(-.38,0,.1)})
        elif "wing.L" not in bone_set and "foreleg.L" not in bone_set and "fin.L" not in bone_set:
            if "arm.L" in bone_set:
                poses["idle"].update({"arm.L":(.025,0,-.02),"arm.R":(-.025,0,.02)})
                poses["move"].update({"arm.L":(.22,0,-.08),"arm.R":(-.22,0,.08)})
                poses["attack"].update({"arm.L":(-.28,0,0),"arm.R":(-.62,0,0)})
        if "leg.L" in bone_set and "foreleg.L" not in bone_set:
            poses["move"].update({"leg.L":(-.32,0,0),"leg.R":(.32,0,0)})
            poses["dodge"].update({"leg.L":(.24,0,0),"leg.R":(-.24,0,0)})
    for action_name in ANIMATIONS:
        action=bpy.data.actions.new(action_name)
        arm.animation_data.action=action
        for frame,factor in ((1,0),(8,.62),(12,1),(24,0)):
            for bone_name,rotation in poses[action_name].items():
                if bone_name not in names: continue
                pb=arm.pose.bones[bone_name];pb.rotation_mode="XYZ"
                pb.rotation_euler=[v*factor for v in rotation]
                pb.keyframe_insert(data_path="rotation_euler",frame=frame,group=bone_name)
        # Smooth transitions between the authored pose keys. Idle and locomotion
        # loop seamlessly; one-shot combat actions remain finite for gameplay control.
        for curve in action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation="BEZIER"
            if action_name in ("idle","move"):
                curve.modifiers.new(type="CYCLES")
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
        add_loft_part(name+"-torso",[(.62,.22,.16,0),(.78,.29,.2,0),(1.02,.34,.22,0),(1.28,.43,.24,0),(1.48,.47,.23,0),(1.62,.34,.18,0),(1.76,.16,.14,0)],base,"spine",objects,segments=20)
        add_part(name+"-pelvis",(0,.01,.82),(.32,.25,.24),accent,"root",objects)
        add_part(name+"-neck",(0,0,1.78),(.16,.16,.18),base,"spine",objects)
        # Keep the head core beneath the helmet and facial features for a connected silhouette.
        add_part(name+"-head",(0,-.015,2.04),(.245,.225,.285),base,"head",objects)
        add_part(name+"-lower-jaw",(0,-.19,1.91),(.19,.12,.09),accent,"jaw",objects,"sphere")
    elif family in ("dragon","winged"):
        add_part(name+"-body",(0,.12,1.05),(.56,.78,.42),base,"spine",objects)
        add_part(name+"-underbelly",(0,-.02,.78),(.42,.62,.18),accent,"spine",objects)
    elif family=="quadruped":
        add_part(name+"-torso",(0,.08,1.0),(.55,.72,.4),base,"spine",objects)
        add_part(name+"-belly-armor",(0,-.02,.8),(.46,.58,.14),accent,"spine",objects,"cube")
    elif family=="serpentine":
        for i in range(4):
            add_part(name+"-coil-"+str(i),(0,.05+i*.22,.58-i*.025),(.42,.34,.24),base,"coil" if i<2 else "coil.01",objects,"torus")
        if name.lower()=="naga":
            add_part(name+"-upper-body",(0,0,1.35),(.34,.25,.42),base,"spine",objects)
    elif family=="aquatic":
        add_part(name+"-aquatic-body",(0,.08,1.0),(.48,.72,.32),base,"spine",objects)
        add_part(name+"-belly",(0,-.02,.78),(.38,.55,.16),accent,"spine",objects)
        add_part(name+"-tail",(0,.78,.88),(.2,.42,.16),base,"tail",objects)
    elif family=="spirit":
        add_part(name+"-core",(0,0,1.15),(.34,.25,.58),base,"spine",objects)
        for side in (-1,1):
            s="L" if side<0 else "R"
            add_part(name+"-floating-relic-"+s,(side*.72,0,1.05),(.12,.12,.16),accent,"arm."+s,objects)
    else:
        add_part(name+"-stone-core",(0,0,1.18),(.46,.36,.58),base,"spine",objects,"cube")
        add_part(name+"-rune-armor",(0,-.22,1.2),(.58,.12,.38),accent,"spine",objects,"cube")
    if family!="humanoid":
        add_part(name+"-lower-jaw",(0,-.2,1.82),(.2,.13,.11),accent,"jaw",objects,"sphere")
    add_quality_details(name,family,base,accent,objects)
    add_signature_equipment(name,family,base,accent,objects)
    arm,bone_names=create_armature(name,family)
    # Fail generation rather than silently exporting meshes bound to nonexistent bones.
    missing_mesh_bones=sorted({bone for _,bone in objects}-set(bone_names))
    if missing_mesh_bones:
        raise ValueError(f"{name} contains meshes assigned to missing rig bones: {missing_mesh_bones}")
    attachment_points=equipment_attachments_for(family)
    missing_mount_bones=sorted({mount["bone"] for mount in attachment_points.values()}-set(bone_names))
    if missing_mount_bones:
        raise ValueError(f"{name} contains equipment mounts assigned to missing rig bones: {missing_mount_bones}")
    if family=="humanoid":
        expected_grips={
            "arcane-staff":"hand.R","staff-crystal":"hand.R",
            "bow-upper":"hand.R","bow-lower":"hand.R","bowstring":"hand.R",
            "sword-blade":"hand.R","sword-guard":"hand.R","shield":"hand.L",
            "arcane-focus":"hand.L"
        }
        for obj,bone in objects:
            for landmark,expected_bone in expected_grips.items():
                if landmark in obj.name and bone!=expected_bone:
                    raise ValueError(f"{name} {landmark} must follow {expected_bone}, not {bone}")
    for obj,bone in objects:
        mod=obj.modifiers.new("Lineage Rig","ARMATURE");mod.object=arm
        obj.parent=arm
        if family=="humanoid" and obj.name.endswith("-torso"):
            # Blend the torso across pelvis, spine and upper chest instead of
            # pinning the entire torso mesh to one rigid bone.
            root_group=obj.vertex_groups.new(name="root")
            spine_group=obj.vertex_groups.new(name="spine")
            head_group=obj.vertex_groups.new(name="head")
            for vertex in obj.data.vertices:
                z=vertex.co.z
                spine_weight=max(0.0,min(1.0,(z-.72)/.42))
                head_weight=max(0.0,min(.22,(z-1.42)*.55))
                root_weight=max(0.0,1.0-spine_weight-head_weight)
                total=root_weight+spine_weight+head_weight
                if total<=0: root_weight,spine_weight,head_weight=0,1,0
                else: root_weight,spine_weight,head_weight=(root_weight/total,spine_weight/total,head_weight/total)
                if root_weight>0: root_group.add([vertex.index],root_weight,"REPLACE")
                if spine_weight>0: spine_group.add([vertex.index],spine_weight,"REPLACE")
                if head_weight>0: head_group.add([vertex.index],head_weight,"REPLACE")
        else:
            group=obj.vertex_groups.new(name=bone)
            group.add(list(range(len(obj.data.vertices))),1.0,"REPLACE")
    actions=animate_rig(arm,bone_names)
    bpy.context.scene.frame_start=1;bpy.context.scene.frame_end=24
    # Four neutral review renders. Cameras/lights are excluded from the exported selection.
    scene=bpy.context.scene
    scene.render.engine="BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scene.render.resolution_x=512;scene.render.resolution_y=512;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    world=scene.world or bpy.data.worlds.new("StudioWorld");scene.world=world
    world.color=(.055,.065,.085)
    bpy.ops.object.camera_add(location=(4,-6,2.0));camera=bpy.context.object;camera.name="ReviewCamera"
    camera.data.type="ORTHO";camera.data.ortho_scale=3.1;scene.camera=camera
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
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format="GLB",use_selection=True,export_animations=True,export_nla_strips=True,export_apply=True,export_draco_mesh_compression_enable=False)
    rig={
      "lineage":name,"kind":kind,"rigFamily":family,"bones":bone_names,
      "animations":actions,"equipment":["signature-weapon","signature-armor","signature-gathering-tool"],
      "equipmentCompatibility":[family],
      "attachmentPoints":equipment_attachments_for(family),
      "weighting":"segmented articulated bone chains with rigid per-part vertex groups; procedural prototype"
    }
    (out/"rig.json").write_text(json.dumps(rig,indent=2))
    return {"id":slug,"name":name,"kind":kind,"rigFamily":family,"status":"procedural-prototype","glb":str(glb.relative_to(root)),"rig":str((out/"rig.json").relative_to(root)),"textures":[str((tex/(key+".png")).relative_to(root)) for key in ("baseColor","normal","roughness","metallic")],"renders":[str((renders/(view+".png")).relative_to(root)) for view in ("front","side","back","three-quarter")],"animations":actions}

def main():
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    output=Path(args[0] if args else "build/v3-procedural-prototypes").resolve()
    output.mkdir(parents=True,exist_ok=True)
    records=[]
    total=len(HUMANS)+len(ELVES)+len(CREATURES)
    for i,name in enumerate(HUMANS):
        print(f"Generating prototype {i+1}/{total}: {name}",flush=True)
        records.append(build_lineage(name,"Human",i,output))
    for i,name in enumerate(ELVES):
        print(f"Generating prototype {i+1+len(HUMANS)}/{total}: {name}",flush=True)
        records.append(build_lineage(name,"Elf",i+len(HUMANS),output))
    for i,name in enumerate(CREATURES):
        print(f"Generating prototype {i+1+len(HUMANS)+len(ELVES)}/{total}: {name}",flush=True)
        records.append(build_lineage(name,"Magical Creature",i+len(HUMANS)+len(ELVES),output))
    manifest={"project":"The Grand Concordance RPG","assetClass":"procedural visual prototype","productionReady":False,"notice":"These are automatically generated low-poly blockouts for review. They are not approved final art and do not satisfy the final sculpt/animation/clipping acceptance gate.","lineageCount":len(records),"lineages":records}
    (output/"prototype-manifest.json").write_text(json.dumps(manifest,indent=2))
    print("Generated",len(records),"lineage-specific 3D prototype packages in",output)
    print("Production-ready count remains 0/38 until individually approved final art is supplied.")
if __name__=="__main__": main()
