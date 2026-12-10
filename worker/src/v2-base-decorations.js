export const V2_BASE_DECORATIONS = Object.freeze([
  {id:"concordance-standard",name:"Concordance Standard",description:"A four-branch banner that marks the outpost as part of the Grand Concordance.",level:2,wood:4,stone:3,essence:1},
  {id:"training-dummies",name:"Training Dummies",description:"A practice yard for drills, sparring and companion readiness.",level:2,wood:5,stone:3,essence:0},
  {id:"signal-brazier",name:"Signal Brazier",description:"A watchfire that gives the outpost a clear rally point.",level:2,wood:2,stone:3,essence:2},
  {id:"herb-garden",name:"Herb Garden",description:"A quiet medicinal garden tended by the outpost quartermaster.",level:2,wood:6,stone:1,essence:1},
  {id:"lantern-walk",name:"Lantern Walk",description:"A line of enchanted lanterns that illuminates the base paths.",level:3,wood:3,stone:4,essence:2},
  {id:"archive-shelves",name:"Concordance Archive",description:"A small lore archive for maps, discoveries and mission records.",level:3,wood:2,stone:3,essence:4},
  {id:"watchtower-flags",name:"Watchtower Flags",description:"A set of realm signal flags for patrol coordination.",level:3,wood:4,stone:5,essence:1},
  {id:"companion-perch",name:"Companion Perch",description:"A safe resting and training place for magical companions.",level:4,wood:4,stone:3,essence:3},
  {id:"shipwright-dock",name:"Shipwright Dock",description:"A reinforced dock and mooring for naval supply craft.",level:4,wood:6,stone:5,essence:1},
  {id:"moonwell",name:"Moonwell",description:"A luminous pool that gives the outpost a peaceful arcane focus.",level:4,wood:3,stone:2,essence:4},
  {id:"realm-fountain",name:"Realm Fountain",description:"A sculpted fountain celebrating the realm that hosts the outpost.",level:5,wood:3,stone:6,essence:4},
  {id:"masterwork-anvil",name:"Masterwork Anvil",description:"A decorative forge centerpiece for advanced crafting.",level:5,wood:5,stone:6,essence:2}
]);
export function getV2BaseDecoration(id){return V2_BASE_DECORATIONS.find(item=>item.id===String(id||""))||null;}
