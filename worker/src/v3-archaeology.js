export const V3_ARCHAEOLOGY_SITES = Object.freeze([
  { id:"aether-silent-observatory", realm:"aether", name:"The Silent Observatory", type:"Celestial ruin", clue:"A brass dial points toward the hour when the first accord was signed.", puzzle:"Which shared promise joined the seven realms?", answer:"concordance", reward:{wood:2,stone:2,essence:1} },
  { id:"aether-sealed-archive", realm:"aether", name:"The Sealed Archive", type:"Forgotten archive", clue:"The archive opens to the principle that makes seven voices one.", puzzle:"Name the principle represented by seven distinct voices acting together.", answer:"unity", reward:{wood:2,stone:1,essence:2} },
  { id:"verdant-rootbound-vault", realm:"verdant", name:"The Rootbound Vault", type:"Living vault", clue:"Three roots cross where the oldest wardens planted their oath.", puzzle:"What living network carries the forest's memory?", answer:"roots", reward:{wood:3,stone:1,essence:1} },
  { id:"verdant-moonpetal-sanctum", realm:"verdant", name:"The Moonpetal Sanctum", type:"Hidden sanctuary", clue:"The petals open only to the name of the forest's ancient keeper.", puzzle:"What protects a sanctuary without walls?", answer:"trust", reward:{wood:2,stone:1,essence:2} },
  { id:"pyra-glass-kingdom", realm:"pyra", name:"The Glass Kingdom", type:"Buried city", clue:"A crown of cooled glass bears the mark of patient craft.", puzzle:"What turns raw stone into a lasting instrument?", answer:"craft", reward:{wood:1,stone:3,essence:1} },
  { id:"pyra-heartforge-vault", realm:"pyra", name:"The Heartforge Vault", type:"Ancient forge", clue:"The forge answers to the virtue that tempers strength.", puzzle:"Which virtue keeps power from becoming ruin?", answer:"restraint", reward:{wood:1,stone:2,essence:2} },
  { id:"tide-drowned-archive", realm:"tide", name:"The Drowned Archive", type:"Submerged archive", clue:"A tablet records the safest path as a promise to return for all.", puzzle:"What duty guides a rescuer through dangerous waters?", answer:"rescue", reward:{wood:2,stone:2,essence:1} },
  { id:"tide-leviathan-shrine", realm:"tide", name:"The Leviathan Shrine", type:"Deepwater shrine", clue:"The shrine's three rings align when the sea is treated as a living home.", puzzle:"What must every navigator protect?", answer:"the sea", reward:{wood:1,stone:2,essence:2} },
  { id:"sky-broken-astrolabe", realm:"sky", name:"The Broken Astrolabe", type:"Sky ruin", clue:"Its missing pointer marks the direction chosen by the first skyward scouts.", puzzle:"What guides a scout when the path is hidden?", answer:"stars", reward:{wood:1,stone:2,essence:2} },
  { id:"sky-tempest-vault", realm:"sky", name:"The Tempest Vault", type:"Storm citadel", clue:"The vault opens to a promise made before the first flight.", puzzle:"What keeps a crew together above the clouds?", answer:"courage", reward:{wood:2,stone:1,essence:2} },
  { id:"umbra-nameless-catacomb", realm:"umbra", name:"The Nameless Catacomb", type:"Sealed catacomb", clue:"The door bears no name, only a reminder that truth survives concealment.", puzzle:"What should an investigator seek before accepting a report?", answer:"evidence", reward:{wood:1,stone:3,essence:1} },
  { id:"umbra-veilscar-chamber", realm:"umbra", name:"The Veilscar Chamber", type:"Forbidden chamber", clue:"The chamber's lock yields to a clear view beyond appearances.", puzzle:"What defeats deception?", answer:"discernment", reward:{wood:1,stone:2,essence:2} },
  { id:"frost-first-kingdom", realm:"frost", name:"The First Kingdom", type:"Buried kingdom", clue:"The frozen seal remembers the duty shared by every guardian.", puzzle:"What must a guardian place before glory?", answer:"duty", reward:{wood:2,stone:2,essence:1} },
  { id:"frost-titanwake-vault", realm:"frost", name:"The Titanwake Vault", type:"Glacial vault", clue:"The vault's final inscription honours those who stand together in hardship.", puzzle:"What lets a divided force endure the longest winter?", answer:"solidarity", reward:{wood:1,stone:2,essence:2} }
]);

const ROUTES = Object.freeze([
  ["aether","verdant","Whisperleaf Causeway"],["aether","pyra","Ashglass Road"],["aether","tide","Pearlcurrent Passage"],
  ["aether","sky","Cloudrest Ascent"],["verdant","umbra","Gloamwood Track"],["pyra","tide","Cinderwake Crossing"],
  ["sky","frost","Northwind Skyway"],["umbra","frost","Veilscar Ridge"],["tide","frost","Northern Sea Lane"]
]);

export function getV3ArchaeologySites(realm, discovered = []) {
  const known = new Set(Array.isArray(discovered) ? discovered : []);
  return V3_ARCHAEOLOGY_SITES.filter(site => site.realm === String(realm || "")).map(site => ({
    id:site.id, realm:site.realm, name:site.name, type:site.type, clue:site.clue,
    puzzle:site.puzzle, discovered:known.has(site.id), reward:site.reward
  }));
}

export function validateV3ArchaeologyPuzzle({siteId, realm, answer}) {
  const site = V3_ARCHAEOLOGY_SITES.find(item => item.id === String(siteId || ""));
  if (!site) return {ok:false,status:404,error:"Unknown archaeological site."};
  if (site.realm !== String(realm || "")) return {ok:false,status:403,error:"Travel to the correct realm before attempting this puzzle."};
  const normalize = value => String(value || "").trim().toLowerCase().replace(/[^a-z0-9 ]/g,"").replace(/\s+/g," ");
  if (normalize(answer) !== normalize(site.answer)) return {ok:false,status:422,error:"That answer does not unlock the site. Re-read the clue and try again."};
  return {ok:true,site:{id:site.id,realm:site.realm,reward:{...site.reward}}};
}

export function getV3ExplorationRoutes(fromRealm) {
  return ROUTES.flatMap(([a,b,name]) => a === fromRealm ? [{id:a+"-"+b,from:a,to:b,name}] : b === fromRealm ? [{id:b+"-"+a,from:b,to:a,name}] : []);
}
