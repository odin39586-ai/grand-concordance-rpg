# Version 3 — 3D Character and Species-Specific Equipment Art Manifest

## Purpose and scope

This manifest defines the visual deliverable requested for the Version 3 character showcase: 3D-rendered character designs, tools, weapons and armor sets. It is an art-production specification, not a claim that final meshes or a 3D gameplay renderer already exist.

The Version 3 targets a full 3D fantasy RPG. The current browser client still contains legacy 2D/3D-prototype presentation paths; the procedural GLBs are not yet production-ready playable-world assets.

## Non-negotiable anatomy rule

Equipment is designed around each lineage's anatomy, skeleton, attachment points, locomotion and combat style. Never take a human sword, helmet, chestplate or pickaxe and simply scale it onto a dragon or other creature.

- Every lineage receives its own silhouette and rig profile.
- Every item declares a compatible species family and exact attachment point.
- Incompatible equipment must be rejected by game rules, not merely hidden in the interface.
- Wings, horns, tails, fins, coils, extra limbs, paws, talons and non-corporeal forms must remain articulated.
- Equipment must not clip through idle, run, attack, dodge, hit, cast, gather, swim or fly animations.
- A shared visual theme may connect a branch set, but the actual shape and mounting method must be lineage-specific.

## Character roster for the visual showcase

### Human variants (5)

1. Hybrid — balanced martial/magic silhouette, adaptable gear mounts.
2. Mage — spell focus, robe/coat layers, mana conduits and light armor.
3. Knight (user's original spelling: “Knite”) — heavy plate, shield and close-combat weapon forms.
4. Ranger — layered mobility armor, bow/quiver and field-gathering equipment.
5. Scholar — research regalia, scroll/focus harnesses and utility tools.

Each human variant requires front, side, back and three-quarter views; neutral pose; branch uniform; unarmored base; one complete signature weapon/armor/tool set; and animation turnarounds.

### Elven starter archetypes (3)\n\nThe opening character creator offers three elven archetypes alongside three human archetypes: Elven Ranger, Elven Mage and Elven Healer. These have dedicated humanoid rigs and are included in the 3D prototype build.\n\n### Magical creature variants (30)

| # | Lineage | Rig family | Distinctive anatomy / art direction |
|---:|---|---|---|
| 1 | Aetherwing Dragon | Dragon | Four legs, wings, horns, long tail; luminous celestial scales |
| 2 | Ember Dragon | Dragon | Heat-cracked scales, ember vents, fireproof wing membranes |
| 3 | Frost Dragon | Dragon | Frost-plated horns, crystalline ridges, insulated membranes |
| 4 | Verdant Dragon | Dragon | Bark-like scales, leaf frills, root-pattern wing membranes |
| 5 | Storm Dragon | Dragon | Conductive horns, lightning fins, charged wing edges |
| 6 | Celestial Phoenix | Winged | Feathered wings, talons, crest and long plume tail |
| 7 | Moon Phoenix | Winged | Crescent crest, layered moon-feathers and luminous tail |
| 8 | Griffin | Winged | Eagle forequarters, feline hindquarters, beak and talons |
| 9 | Hippogriff | Winged | Equine body, eagle forequarters, feathered wings |
| 10 | Kitsune | Quadruped | Fox anatomy, multiple expressive tails and spirit markings |
| 11 | Celestial Fox | Quadruped | Luminous fur, star-marked tails and delicate paws |
| 12 | Shadow Wolf | Quadruped | Wolf anatomy, shadow mane and low-profile armor |
| 13 | Dire Wolf | Quadruped | Heavy wolf frame, reinforced shoulders and jaws |
| 14 | Moon Stag | Quadruped | Antlers, cloven hooves, long neck and broad chest |
| 15 | Crystal Elk | Quadruped | Crystal antlers, long legs and gem-like hide plates |
| 16 | Thunder Roc | Winged | Massive bird frame, hooked beak, talons and broad wings |
| 17 | Basilisk | Serpentine | Low serpentine body, heavy head crest and armored scales |
| 18 | Wyvern | Dragon | Two legs, dominant wings, tail and forward talons |
| 19 | Drake | Dragon | Four-legged compact dragon, no humanoid grip assumption |
| 20 | Serpent Wyrm | Serpentine | Long coiling body, no legs, finned crest |
| 21 | Leviathan | Aquatic | Aquatic body, gills, fins, tail and pressure-resistant form |
| 22 | Siren | Aquatic | Aquatic/humanoid hybrid, fins, gills and tail anatomy |
| 23 | Naga | Serpentine | Humanoid upper body with long coiling lower body |
| 24 | Faerie | Spirit | Small ethereal body, delicate wings and floating focus points |
| 25 | Dryad | Spirit | Bark/leaf body, branch growth and root-like limbs |
| 26 | Golem | Golem | Constructed stone body, visible core and heavy joints |
| 27 | Stoneborn Giant | Golem | Massive construct anatomy, oversized limbs and core |
| 28 | Unicorn | Quadruped | Equine anatomy, horn and flowing mane |
| 29 | Pegasus | Winged | Equine anatomy, feathered wings and flight joints |
| 30 | Manticore | Quadruped | Feline body, mane, tail weapon and distinct shoulder structure |

Each creature requires an anatomy-correct rig sheet, front/side/back/three-quarter views, scale reference, idle/move/attack/dodge/hit/cast/gather animation plan, unarmored render and complete signature equipment presentation.

## Equipment families

The first code catalogue is in `worker/src/v3-equipment.js`. It defines species-family fit checks and a starter set of visual attachment specifications. It is a foundation, not the final complete inventory or final 3D art.

### Dragon equipment — no human grip or humanoid armor

- Weapons: claw runes, jaw/fang enchantments, breath amplifiers, horn-mounted arcane conductors, tail-mounted combat fittings.
- Armor: articulated scale mantle, belly plates, horn-root regalia, foreleg guards, hindleg guards, wing-edge guards, tail armor.
- Gathering tools: clawstone extractor, tail-braced orebreaker, jaw/neck-supported mining or cutting implements, elemental breath tools where appropriate.
- All pieces must preserve flight, wing folding, neck movement, bite attacks and tail motion.

### Other non-humanoid families

- Winged: talon-secured lances, feather/wing guards, crest regalia; no human hand assumption.
- Quadruped: neck/chest barding, paw/claw tools, fang or horn weapons; no humanoid chestplate.
- Serpentine: coil-mounted weapons, flexible scale lattices, brow/fin fittings; no leg armor.
- Aquatic: fin guards, gill protection, pressure-safe body plating and tail-mounted tools.
- Insectoid: chitin overlays, limb guards and wing casings fitted around multiple joints.
- Golem: integrated arm/forearm weapons, core plating, rune-vein armor and construct tools.
- Spirit: orbiting foci, aura armor and bound relics; no rigid equipment that assumes a physical torso or hand.
- Humanoid: swords, bows, shields, staffs, helmets, chest armor, boots, pickaxes, axes and shovels designed for biped anatomy.

### Tool categories

Every tool needs a gathering purpose, animation and resource interaction:
- Pickaxes / ore breakers — mineral nodes and crystal seams.
- Axes / cutters — timber, roots and specific harvestable growth.
- Shovels / excavators — soil, relic sites and buried deposits.
- Specialized tools — fishing, harvesting, archaeology, salvage and magical extraction.

Rarity and material quality may change efficiency and appearance, but never bypass species compatibility. A dragon's high-rarity tool remains dragon-mounted; it does not become a human-held tool.

## Machine-readable production asset tracking

The complete 38-lineage roster is tracked in `assets/3d/manifest.json`. Each entry records its rig family, required views, animation set and signature equipment deliverables. Run `node scripts/validate-v3-3d-assets.mjs` to validate the manifest and report current production readiness. Use `node scripts/validate-v3-3d-assets.mjs --strict` as the release gate; it must fail until all 38 lineages have real, existing GLB, rig, PBR, render, animation and equipment files. The current manifest intentionally marks all 35 as `not-produced`; procedural previews and concept descriptions are not accepted as final models.

## Required 3D asset package per character/equipment set

- Character base mesh and lineage-specific skeleton/rig.
- Equipment meshes with exact attachment metadata.
- PBR material set (base color, normal, roughness/metallic; emissive where appropriate).
- Texture and geometry LODs with performance budgets.
- GLB/glTF export for interchange and preview.
- Turntable renders: front, side, back and three-quarter.
- Close-ups for weapon/tool mechanisms, armor joins, material detail and magical effects.
- Animation compatibility checklist and clipping review.
- Thumbnail and transparent-background showcase render.

## Acceptance gates

1. All 5 human variants and all 30 creature lineages have distinct approved silhouettes.
2. Every lineage has a documented rig family and valid attachment points.
3. Every lineage has at least one unique signature weapon, armor set and gathering tool concept.
4. The complete catalog rejects incompatible equipment in server-side validation.
5. No dragon or other creature is shown with a human weapon/armor/tool unless that specific lineage has a deliberately authored anatomical adaptation.
6. Visual showcase labels concepts, prototypes and final assets honestly.
7. No placeholder image or 2D sprite is presented as a completed 3D model.

## Free procedural prototype fallback

Because hosted text-to-3D generation is currently blocked by account billing/access, the repository now includes a no-credit Blender pipeline:

- `scripts/generate-v3-procedural-3d.py` builds one lineage-specific GLB prototype for each of the 5 legacy human variants, 3 elven starter archetypes and 30 magical creature lineages.
- Each package includes a family-specific armature with rigid per-part vertex weights, seven named animation tracks, base-color/normal/roughness/metallic maps, four review renders and signature gear adapted to its anatomy family.
- `scripts/validate-v3-procedural-3d.py` checks all 38 GLB headers, rig descriptions, animation names, texture maps and renders.
- GitHub Actions workflow `.github/workflows/v3-procedural-3d-prototypes.yml` installs open-source Blender on a hosted runner and uploads the generated package as a 30-day build artifact.

**Important:** these are automatically generated low-poly prototypes, not individually sculpted final art. They are not added to the production manifest as completed deliverables, do not change the production-ready count (still 0/38), and must pass artistic review, anatomy/attachment validation, animation clipping checks and quality polish before being promoted.


### Procedural anatomy refinement — curved appendages

The free Blender prototype generator now includes a tapered, smooth ring-loft curve primitive for major curved anatomy. The first pass applies it to dragon tails, quadruped tails, stag/elk antlers and the manticore tail. The validator checks that these named landmarks export with sufficient vertex density rather than accepting thin straight-cylinder substitutes. This improves the review blockouts only; it does not change the final-art acceptance status or promote any lineage to production-ready.


### Browser delivery budgets for prototype packages

The procedural GLB validator now also enforces conservative per-lineage delivery limits: 4 MiB per GLB, 180 scene nodes, 25,000 vertices and 30,000 triangles. These checks are intended to catch oversized prototype exports before they enter browser review. They do not replace runtime profiling, texture/LOD optimization or Chromebook/mobile performance testing.

### Subdivided wing membrane pass

Dragon and faerie wing membranes now use subdivided, gently cambered surface meshes rather than single flat polygons. The grid adds real surface geometry for lighting and future deformation work, while remaining within the prototype's existing wing-bone weighting. CI checks that every dragon wing membrane and both faerie wing surfaces export with the expected minimum vertex density. This is still prototype geometry: articulated multi-bone skinning, feather-level deformation, clipping review and final sculpt quality remain separate acceptance gates.

The dragon wing pass also adds three tapered structural finger ribs per wing, fanning from the leading edge toward the trailing membrane. The validator now checks these named support structures and applies curved-tail validation by rig family rather than by a generic species ID, so every dragon and quadruped is covered.

### Anatomy-specific equipment mount metadata

Each generated rig now includes a family-specific attachment-point map with a compatible rig-family declaration, bone reference, local position and mounting method. Humanoid hand/torso mounts are kept separate from dragon jaw, horn, wing, claw and tail mounts; winged, quadruped, serpentine, aquatic, spirit and golem rigs each receive their own attachment vocabulary. The GLB package validator checks every mount references a bone that exists in that lineage's rig. These are engineering attachment anchors for later authored equipment meshes, not a completed equipment catalogue.

The prototype validator now inspects exported animation clips rather than checking names alone: each clip must contain channels, point to valid rig nodes and sampler accessors, and retain at least three authored time and pose keys. This is structural validation only; it does not replace visual deformation and equipment-clipping review in the actual gameplay animations.

### Winged-lineage flight feather pass

Phoenix, griffin, hippogriff, roc and pegasus-family prototypes now use a subdivided, cambered wing surface with individually tapered trailing-edge flight feathers and a curved leading-edge support. The strict GLB validator requires the feather landmarks, checks their curve density and verifies the wing membrane has sufficient exported vertices. This improves the shared winged rig family without treating the current low-poly forms as final art.

### Quadruped paw and claw anatomy pass

All quadruped prototypes now receive three individually modelled toes and hooked claws on each of their four feet, attached to the corresponding foreleg or hindleg rig bone. The validator requires at least twelve toe meshes and twelve claw meshes per quadruped GLB, preventing the paw detail from silently disappearing during export.
