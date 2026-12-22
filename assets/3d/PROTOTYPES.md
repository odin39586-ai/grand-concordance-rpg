# Procedural 3D fallback prototypes

A no-credit technical fallback is available through \`scripts/generate-v3-procedural-3d.mjs\`. It generates one GLB for each of the 35 character/species lineages, with low-poly parametric geometry, a hierarchical skeleton, joint weights, basic PBR material factors, and seven simple animation clips: Idle, Move, Attack, Dodge, Hit, Cast, and Gather.

These are **prototype-only assets** for technical integration, rig/animation pipeline experiments, scale checks, and early placeholder review. They are **not final game art**: they do not include artist-authored PBR texture maps, detailed species anatomy, polished equipment sets, reviewed deformation, turntable renders, or production animation polish. Do not count them toward the production-ready asset total. The production manifest remains at 0/35 until each lineage meets the full art acceptance checklist.

Run from the repository root:

\`\`\`bash
node scripts/generate-v3-procedural-3d.mjs /tmp/gc-rpg-v3-3d-prototypes
\`\`\`

The development CI workflow uploads the generated package as a temporary GitHub Actions artifact; it is not deployed as final game content.
