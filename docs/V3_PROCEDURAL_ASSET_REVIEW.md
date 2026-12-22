# Version 3 procedural asset review — build 49

## Review status

- **Generated packages:** 38/38.
- **Automated GLB / rig / animation / PBR / render validation:** passed in GitHub Actions run [#49](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51128608145).
- **Individual visual approval:** 0/38.
- **Production-ready lineage assets:** 0/38.
- **Artifact:** `grand-concordance-v3-procedural-3d-prototypes`, 30,262,469 bytes, SHA-256 `83fcba48c1a8329c786ed68f6ab824710f56b1fd0d84a100a107c4bf0c64533a`.

This bundle is a successful engineering prototype build, not final game art. The automated validator verifies file structure, named rig families, expected anatomy landmarks, animation tracks, PBR map presence and review renders. It does not establish production art quality, appealing silhouettes, believable anatomy, smooth deformation, final materials, or gameplay readiness.

## Visual review findings

A contact sheet was assembled from all 38 front renders in the uploaded artifact. The current generation is visibly a blockout / primitive low-poly pass. Repeated issues that prevent production approval:

1. Silhouettes rely heavily on spheres, cylinders, cones and simple planes; forms do not yet have a coherent authored character-design language.
2. Many creatures read as toy-like or generic. Species-specific anatomy and proportions need a substantial redesign beyond landmark presence.
3. Several quadrupeds, winged creatures and serpentine lineages need better body mass, joints, limb articulation, facial structure and readable stance.
4. Humanoid armor and clothing are largely primitive plates and blocks; equipment needs coherent layered construction, straps, cloth, trim and branch-specific identity.
5. Texture maps are procedural placeholders. They need authored material variation, readable surface detail and consistent roughness/metalness response.
6. Current animation tracks are named and exported, but animation quality, foot contact, weight, timing, deformation and transitions still need visual review in motion.
7. Lighting, camera framing, presentation and scale need a unified review setup before assets are compared or approved.

These findings are not failures of the automated build. They are the remaining art-direction and production-quality work that automation alone cannot approve.

## Prototype inventory

All rows below have an exported GLB, four-view review renders, a rig descriptor, seven named animation actions and four PBR maps in build 49. All remain pending individual visual review.

| Lineage | Rig family | Visual approval |
|---|---|---|
| Aetherwing Dragon | dragon | Pending |
| Basilisk | serpentine | Pending |
| Celestial Fox | quadruped | Pending |
| Celestial Phoenix | winged | Pending |
| Crystal Elk | quadruped | Pending |
| Dire Wolf | quadruped | Pending |
| Drake | dragon | Pending |
| Dryad | spirit | Pending |
| Elven Healer | humanoid | Pending |
| Elven Mage | humanoid | Pending |
| Elven Ranger | humanoid | Pending |
| Ember Dragon | dragon | Pending |
| Faerie | spirit | Pending |
| Frost Dragon | dragon | Pending |
| Golem | golem | Pending |
| Griffin | winged | Pending |
| Hippogriff | winged | Pending |
| Hybrid | humanoid | Pending |
| Kitsune | quadruped | Pending |
| Knight | humanoid | Pending |
| Leviathan | aquatic | Pending |
| Mage | humanoid | Pending |
| Manticore | quadruped | Pending |
| Moon Phoenix | winged | Pending |
| Moon Stag | quadruped | Pending |
| Naga | serpentine | Pending |
| Pegasus | winged | Pending |
| Ranger | humanoid | Pending |
| Scholar | humanoid | Pending |
| Serpent Wyrm | serpentine | Pending |
| Shadow Wolf | quadruped | Pending |
| Siren | aquatic | Pending |
| Stoneborn Giant | golem | Pending |
| Storm Dragon | dragon | Pending |
| Thunder Roc | winged | Pending |
| Unicorn | quadruped | Pending |
| Verdant Dragon | dragon | Pending |
| Wyvern | dragon | Pending |

## Approval gates for each lineage

A lineage may move from prototype to production-approved only after all of the following are reviewed and recorded:

- [ ] Distinct, attractive, lore-consistent silhouette at gameplay camera distance.
- [ ] Correct anatomy, proportions, face, limbs, appendages and species-specific landmarks.
- [ ] Clean topology and suitable polygon budget; no visible intersections or floating parts.
- [ ] Deformation test for every relevant joint and appendage; no rigid-part snapping.
- [ ] Idle, locomotion, attack, dodge, hit, cast and gather animations reviewed in motion.
- [ ] Equipment attachment points and multiple equipment combinations tested.
- [ ] PBR maps visually inspected under neutral and gameplay lighting.
- [ ] Four-view renders and in-engine scale/camera check approved.
- [ ] Asset license/provenance recorded; free/open-source-only source policy met.
- [ ] Technical validation and gameplay integration tests pass.

## Free-only production rule

Use Blender and other free/open-source software, original procedural work, and verified free resources with compatible licenses. Do not use paid AI generation, paid APIs, subscriptions, credits, marketplace purchases or other paid services. Do not lower the visual approval standard to compensate for the zero-cost requirement.

## Next production work

1. Improve one representative model per rig family to establish a much stronger visual target before batch-generating the rest.
2. Replace rigid part weighting with continuous deformation where anatomy requires it.
3. Build a reusable material library and lineage-specific surface detailing.
4. Produce motion-review sheets or short turntable/animation previews for each candidate.
5. Repeat automated validation and record individual human visual approvals.
6. Integrate only approved assets into the playable build; keep prototypes clearly labelled and excluded from production selection.


## Follow-up visual review — PR #193 full run

- **Workflow run:** [51132791735](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51132791735) — all four Version 3 jobs passed.
- **Artifact:** `grand-concordance-v3-procedural-3d-prototypes`, artifact ID `17579666752`, 29,999,841 bytes.
- **ZIP SHA-256:** `c620a61c433295e84a66590fc9f3c8831660658dd4ae2afb21a00acc9c982b09`.
- **Lineage packages:** 38/38. The 38 front renders were reassembled into a new contact sheet and reviewed. The result remains a blockout pass: generic primitive-heavy silhouettes, limited species differentiation, and basic mannequin-like humanoids. No lineage was promoted to production-approved.
- **Updated approval count:** 0/38 production-ready; all individual art, deformation and animation gates remain open.

This follow-up confirms the specialist-canon branch's CI also produces the complete 38-lineage package. It does not change the art-quality decision above.


## Additional humanoid silhouette refinement

- Added a ring-loft torso mesh to replace the single ellipsoid torso primitive in the shared humanoid generator. The profile now narrows at the waist, broadens through the chest and shoulders, and tapers into the pelvis.
- The loft mesh is weighted to the existing spine bone and uses the existing shared mesh/material pipeline, keeping the generator compatible with the current rig export path.
- This is an intermediate silhouette improvement, not final anatomy or skinning approval. Shoulder/hip deformation, limb transitions, hands/feet, facial identity and animation review remain open.
- The change is on the development PR and awaits its own complete CI and visual artifact review. Do not increase the production-approved count until the generated outputs are inspected individually.


## Latest artifact inspection — PR #209 / run #1310

- **Workflow run:** [51169822595](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51169822595) — all four Version 3 jobs passed on the 38-lineage onboarding head.
- **Artifact:** `grand-concordance-v3-procedural-3d-prototypes`, artifact ID `17595046134`, 54,470,091 bytes.
- **Downloaded review archive SHA-256:** `bf0b3055f6b171d14d54ef370b82cece6fb80398bdb43c5c45159d0dc2e8db26`.
- **Inspection performed:** extracted all 38 packages and assembled a 38-model three-quarter-view contact sheet from the current artifact. All 38 renders were inspected together; representative close inspection included Aetherwing Dragon.
- **Decision:** 0/38 production-approved. The newest artifact still reads as a primitive-based blockout: the dragon has a rounded ball-like head/body, simple muzzle, thin polygon wing membranes, cylindrical legs and limited silhouette hierarchy. Across the roster, several creature families remain visually generic or toy-like, and humanoids still read as mannequin/armor blockouts. Existing rig/animation/PBR package checks do not resolve those visual issues.
- **Required next art pass:** redesign one hero-quality representative per rig family (humanoid, dragon, winged, quadruped, serpentine, aquatic, spirit and golem), then review proportions, facial anatomy, topology, material response, continuous deformation, equipment attachment and motion before applying the approved design language to the remaining lineages.

The new artifact confirms reproducible technical generation and validation, not improved production art. The production-approved count remains 0/38; do not promote the current packages into the release build as final character assets.
