// Additional authored campaign missions for the 2D Seven Realms campaign.
// 17 new assignments per realm extend the original 21 to 140 total.
// Each assignment has its own narrative, objectives, field puzzle order and reward record.
const names={
  "aether": [
    "The Shattered Dispatch",
    "A Whisper in the Council Hall",
    "The Cartographer's Last Mark",
    "The Unsealed Reliquary",
    "A Debt Written in Starlight",
    "The Silent Bellkeeper",
    "The Concordance Ledger",
    "A Crown of Ashen Glass",
    "The Missing Tribunal Seal",
    "The Oath Beneath Solspire",
    "The Envoy's False Trail",
    "A Map of Broken Roads",
    "The Seventh Witness",
    "The Archive of Unsaid Names",
    "The Dawnward Procession",
    "The Empty Throne's Shadow",
    "The Last Treaty Lantern"
  ],
  "verdant": [
    "The Briarbound Messenger",
    "Where the Rootways Meet",
    "The Grove That Forgot Spring",
    "A Warden's Hidden Path",
    "The Moonpetal Covenant",
    "The Hollow Stag's Crossing",
    "The Orchard of Sleeping Names",
    "The Thorn-Crowned Pilgrim",
    "The Heartroot's Warning",
    "A River Through the Canopy",
    "The Seedvault Below",
    "The Greenward Refuge",
    "The Song of the Lost Dryads",
    "The Elderbough's Bargain",
    "The Lanterns in the Fern Sea",
    "The Verdant Watch Reborn",
    "The Crown of Living Branches"
  ],
  "pyra": [
    "The Cinder Road Muster",
    "A Forge Without Flame",
    "The Ember Cartel's Mark",
    "The Caldera's Second Heart",
    "The Ashen Foundry Record",
    "The Glassmaker's Oath",
    "The Furnace Beneath the Steps",
    "A Crown Tempered Twice",
    "The Molten River Crossing",
    "The Last Smith of Kera's Reach",
    "The Red-Slag Convoy",
    "The Crucible's Hidden Door",
    "The Fire That Would Not Die",
    "The Scoria Reliquary",
    "The Blackglass Testament",
    "The Heartforge's Debt",
    "The Pyre at Dawn"
  ],
  "tide": [
    "The Drowned Navigator",
    "A Harbour Without Stars",
    "The Pearl Diver's Warning",
    "The Undertow Ledger",
    "The Saltbound Promise",
    "The Bell Beneath the Breakers",
    "The Reefwarden's Map",
    "A Current Out of Time",
    "The Lighthouse That Wandered",
    "The Deep-Speaker's Bargain",
    "The Shattered Tidechart",
    "The Sea-Gate Vigil",
    "A Choir in the Trench",
    "The Pearl of Returning",
    "The Wreck of the Quiet Fleet",
    "The Blueglass Passage",
    "The Last Safe Anchorage"
  ],
  "sky": [
    "The Broken Skybridge",
    "A Signal Above the Clouds",
    "The Windward Courier",
    "The Stormglass Testament",
    "The Aerial Muster Lost",
    "The Cloudrest Relay",
    "The Falconer's Last Flight",
    "A Bastion in Freefall",
    "The Lightning Census",
    "The Highwind Refuge",
    "The Spire That Moved",
    "The Tempest's Quiet Eye",
    "The Skywright's Debt",
    "The Feathered Standard",
    "The Updraft Reliquary",
    "The Cloud-Sea Crossing",
    "The Last Flight of Vael"
  ],
  "umbra": [
    "The Lantern at No-Moon",
    "A Face Behind the Veil",
    "The Unwritten Witness",
    "The Mirror That Lied",
    "The Hollow Archivist's Key",
    "A Shadow's Second Name",
    "The Nightglass Testament",
    "The Silent Procession",
    "The Veilkeeper's Bargain",
    "The Observatory of Lost Hours",
    "The Unlit Causeway",
    "A Memory Without Owner",
    "The Black Candle Route",
    "The Reflected Gate",
    "The Last True Shadow",
    "The Archive Beneath the Dark",
    "The Dawn Behind the Veil"
  ],
  "frost": [
    "The Watchfire in the Whiteout",
    "A Path Through Blue Ice",
    "The Northern Supply Oath",
    "The Colossus's Footprint",
    "The Glacier Bell",
    "The Last Warm Hearth",
    "A Crown Beneath the Snow",
    "The Rimebound Courier",
    "The Shiverdeep Map",
    "The Frostward Procession",
    "The Icebound Testament",
    "The Silent Avalanche",
    "The Titan's Missing Mark",
    "The Longwatch's First Light",
    "The Frozen Bridgekeeper",
    "The Crystal Road Home",
    "The Northwind's Promise"
  ]
};
const realms=[["aether","Aetherion Crown",1,"Archivist Maelin","oathbound sentries","treaty seal","Crownwatch"],["verdant","Verdant Reach",6,"Scout Elowen","rootbound stalkers","heartwood trace","Elderbough"],["pyra","Pyraxis Dominion",21,"Forgewarden Kera","cinderbound raiders","emberglass shard","Heartforge"],["tide","Tidemarch Expanse",26,"Harbourmaster Neris","undertow raiders","tideglass marker","Nerathis"],["sky","Skyrend Heights",31,"Aerial Captain Vael","stormwing marauders","stormglass lens","Aurelion"],["umbra","Umbral Veil",36,"Lanternkeeper Sable","coldflame shades","nightglass fragment","Hollow Observatory"],["frost","Frostbound Marches",41,"Watch-Captain Haldor","rimebound colossi","frost sigil","Titanwake"]];
const kinds=["sequence","trail","timing","hold","watchfire","chain","disable","shadow"];
const mechanicNames={sequence:"Concordance seal sequence",trail:"Living trace pursuit",timing:"Pulse-window calibration",hold:"Ward-circle stabilization",watchfire:"Signal-fire relay",chain:"Conductor chain",disable:"Moving beacon shutdown",shadow:"True-shadow capture"};
function campaignPermutation(index){const pool=[0,1,2,3,4],out=[];let value=index;for(let size=5;size>=1;size--){let factorial=1;for(let n=2;n<size;n++)factorial*=n;const choice=Math.floor(value/factorial);value%=factorial;out.push(pool.splice(choice,1)[0]);}return out;}
const campaignFieldKinds=["sequence","trail","timing","chain","shadow","watchfire"];
const campaignFieldNames={sequence:"Concordance seal sequence",trail:"Living trace pursuit",timing:"Pulse-window calibration",chain:"Conductor chain",shadow:"True-shadow capture",watchfire:"Signal-fire relay"};
export const V2_CAMPAIGN_MISSIONS=Object.freeze([
  {
    "id": "aether-04",
    "realm": "aether",
    "minRank": 1,
    "xp": 100,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Shattered Dispatch",
    "act": "Act I · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Shattered Dispatch follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        2,
        0,
        4,
        0,
        1
      ],
      "rate": 2.4,
      "window": 0.37,
      "hold": 1.7000000000000002,
      "limit": 19
    }
  },
  {
    "id": "aether-05",
    "realm": "aether",
    "minRank": 1,
    "xp": 104,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "A Whisper in the Council Hall",
    "act": "Act I · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. A Whisper in the Council Hall follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        0,
        3,
        1,
        1,
        2
      ],
      "rate": 2.5,
      "window": 0.34,
      "hold": 2.2,
      "limit": 21
    }
  },
  {
    "id": "aether-06",
    "realm": "aether",
    "minRank": 1,
    "xp": 108,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Cartographer's Last Mark",
    "act": "Act I · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Cartographer's Last Mark follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        4,
        2,
        4,
        4,
        2
      ],
      "rate": 2.6,
      "window": 0.35000000000000003,
      "hold": 1.8,
      "limit": 16
    }
  },
  {
    "id": "aether-07",
    "realm": "aether",
    "minRank": 1,
    "xp": 112,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Unsealed Reliquary",
    "act": "Act I · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Unsealed Reliquary follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        1,
        1,
        1,
        0,
        3
      ],
      "rate": 2.7,
      "window": 0.36000000000000004,
      "hold": 2.3,
      "limit": 18
    }
  },
  {
    "id": "aether-08",
    "realm": "aether",
    "minRank": 1,
    "xp": 116,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "A Debt Written in Starlight",
    "act": "Act I · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. A Debt Written in Starlight follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        4,
        4,
        3,
        1,
        4
      ],
      "rate": 2.8,
      "window": 0.37,
      "hold": 1.9000000000000001,
      "limit": 20
    }
  },
  {
    "id": "aether-09",
    "realm": "aether",
    "minRank": 1,
    "xp": 120,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Silent Bellkeeper",
    "act": "Act I · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Silent Bellkeeper follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the conductor chain field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        3,
        3,
        1,
        3,
        4
      ],
      "rate": 2.9000000000000004,
      "window": 0.34,
      "hold": 2.4000000000000004,
      "limit": 22
    }
  },
  {
    "id": "aether-10",
    "realm": "aether",
    "minRank": 1,
    "xp": 124,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Concordance Ledger",
    "act": "Act II · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Concordance Ledger follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        1,
        3,
        3,
        0,
        0
      ],
      "rate": 3,
      "window": 0.35000000000000003,
      "hold": 2,
      "limit": 17
    }
  },
  {
    "id": "aether-11",
    "realm": "aether",
    "minRank": 1,
    "xp": 128,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "A Crown of Ashen Glass",
    "act": "Act II · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. A Crown of Ashen Glass follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        4,
        1,
        1,
        1,
        0
      ],
      "rate": 1.8,
      "window": 0.36000000000000004,
      "hold": 1.6,
      "limit": 19
    }
  },
  {
    "id": "aether-12",
    "realm": "aether",
    "minRank": 1,
    "xp": 132,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Missing Tribunal Seal",
    "act": "Act II · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Missing Tribunal Seal follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        2,
        0,
        3,
        2,
        0
      ],
      "rate": 1.9000000000000001,
      "window": 0.37,
      "hold": 2.1,
      "limit": 21
    }
  },
  {
    "id": "aether-13",
    "realm": "aether",
    "minRank": 1,
    "xp": 136,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Oath Beneath Solspire",
    "act": "Act II · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Oath Beneath Solspire follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        1,
        4,
        0,
        0,
        1
      ],
      "rate": 2,
      "window": 0.34,
      "hold": 1.7000000000000002,
      "limit": 16
    }
  },
  {
    "id": "aether-14",
    "realm": "aether",
    "minRank": 1,
    "xp": 140,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Envoy's False Trail",
    "act": "Act II · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Envoy's False Trail follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        4,
        3,
        2,
        1,
        2
      ],
      "rate": 2.1,
      "window": 0.35000000000000003,
      "hold": 2.2,
      "limit": 18
    }
  },
  {
    "id": "aether-15",
    "realm": "aether",
    "minRank": 1,
    "xp": 144,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "A Map of Broken Roads",
    "act": "Act II · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. A Map of Broken Roads follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        1,
        1,
        4,
        2,
        2
      ],
      "rate": 2.2,
      "window": 0.36000000000000004,
      "hold": 1.8,
      "limit": 20
    }
  },
  {
    "id": "aether-16",
    "realm": "aether",
    "minRank": 1,
    "xp": 148,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Seventh Witness",
    "act": "Act III · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Seventh Witness follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        0,
        0,
        1,
        4,
        3
      ],
      "rate": 2.3,
      "window": 0.37,
      "hold": 2.3,
      "limit": 22
    }
  },
  {
    "id": "aether-17",
    "realm": "aether",
    "minRank": 1,
    "xp": 152,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Archive of Unsaid Names",
    "act": "Act III · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Archive of Unsaid Names follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the conductor chain field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        3,
        4,
        4,
        1,
        4
      ],
      "rate": 2.4,
      "window": 0.34,
      "hold": 1.9000000000000001,
      "limit": 17
    }
  },
  {
    "id": "aether-18",
    "realm": "aether",
    "minRank": 1,
    "xp": 156,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Dawnward Procession",
    "act": "Act III · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Dawnward Procession follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        1,
        2,
        1,
        2,
        4
      ],
      "rate": 2.5,
      "window": 0.35000000000000003,
      "hold": 2.4000000000000004,
      "limit": 19
    }
  },
  {
    "id": "aether-19",
    "realm": "aether",
    "minRank": 1,
    "xp": 160,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Empty Throne's Shadow",
    "act": "Act III · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Empty Throne's Shadow follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        4,
        1,
        3,
        4,
        0
      ],
      "rate": 2.6,
      "window": 0.36000000000000004,
      "hold": 2,
      "limit": 21
    }
  },
  {
    "id": "aether-20",
    "realm": "aether",
    "minRank": 1,
    "xp": 164,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Last Treaty Lantern",
    "act": "Act III · Aetherion Crown Campaign",
    "brief": "Archivist Maelin requests an expedition to Crownwatch. The Last Treaty Lantern follows reports of oathbound sentries disturbing the frontier and stealing a treaty seal. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Archivist Maelin at the Crownwatch field post",
      "Investigate the oathbound sentries trail and recover the treaty seal",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Archivist Maelin and secure the frontier"
    ],
    "reveal": "The recovered treaty seal bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Archivist Maelin's reconnaissance.",
      "nodes": [
        "North treaty seal",
        "East treaty seal",
        "South treaty seal",
        "West treaty seal",
        "Heart treaty seal"
      ],
      "order": [
        2,
        0,
        0,
        0,
        0
      ],
      "rate": 2.7,
      "window": 0.37,
      "hold": 1.6,
      "limit": 16
    }
  },
  {
    "id": "verdant-04",
    "realm": "verdant",
    "minRank": 6,
    "xp": 118,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Briarbound Messenger",
    "act": "Act I · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Briarbound Messenger follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        1,
        3,
        1,
        0,
        4
      ],
      "rate": 2.6,
      "window": 0.36000000000000004,
      "hold": 1.6,
      "limit": 21
    }
  },
  {
    "id": "verdant-05",
    "realm": "verdant",
    "minRank": 6,
    "xp": 122,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "Where the Rootways Meet",
    "act": "Act I · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. Where the Rootways Meet follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        4,
        3,
        4,
        2,
        0
      ],
      "rate": 2.7,
      "window": 0.37,
      "hold": 2.1,
      "limit": 16
    }
  },
  {
    "id": "verdant-06",
    "realm": "verdant",
    "minRank": 6,
    "xp": 126,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Grove That Forgot Spring",
    "act": "Act I · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Grove That Forgot Spring follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the conductor chain field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        2,
        2,
        1,
        3,
        1
      ],
      "rate": 2.8,
      "window": 0.34,
      "hold": 1.7000000000000002,
      "limit": 18
    }
  },
  {
    "id": "verdant-07",
    "realm": "verdant",
    "minRank": 6,
    "xp": 130,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "A Warden's Hidden Path",
    "act": "Act I · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. A Warden's Hidden Path follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        0,
        0,
        4,
        0,
        1
      ],
      "rate": 2.9000000000000004,
      "window": 0.35000000000000003,
      "hold": 2.2,
      "limit": 20
    }
  },
  {
    "id": "verdant-08",
    "realm": "verdant",
    "minRank": 6,
    "xp": 134,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Moonpetal Covenant",
    "act": "Act I · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Moonpetal Covenant follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        3,
        4,
        1,
        1,
        2
      ],
      "rate": 3,
      "window": 0.36000000000000004,
      "hold": 1.8,
      "limit": 22
    }
  },
  {
    "id": "verdant-09",
    "realm": "verdant",
    "minRank": 6,
    "xp": 138,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Hollow Stag's Crossing",
    "act": "Act I · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Hollow Stag's Crossing follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        2,
        3,
        3,
        3,
        3
      ],
      "rate": 1.8,
      "window": 0.37,
      "hold": 2.3,
      "limit": 17
    }
  },
  {
    "id": "verdant-10",
    "realm": "verdant",
    "minRank": 6,
    "xp": 142,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Orchard of Sleeping Names",
    "act": "Act II · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Orchard of Sleeping Names follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        4,
        2,
        0,
        0,
        3
      ],
      "rate": 1.9000000000000001,
      "window": 0.34,
      "hold": 1.9000000000000001,
      "limit": 19
    }
  },
  {
    "id": "verdant-11",
    "realm": "verdant",
    "minRank": 6,
    "xp": 146,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Thorn-Crowned Pilgrim",
    "act": "Act II · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Thorn-Crowned Pilgrim follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        3,
        0,
        2,
        1,
        4
      ],
      "rate": 2,
      "window": 0.35000000000000003,
      "hold": 2.4000000000000004,
      "limit": 21
    }
  },
  {
    "id": "verdant-12",
    "realm": "verdant",
    "minRank": 6,
    "xp": 150,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Heartroot's Warning",
    "act": "Act II · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Heartroot's Warning follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        1,
        4,
        0,
        2,
        4
      ],
      "rate": 2.1,
      "window": 0.36000000000000004,
      "hold": 2,
      "limit": 16
    }
  },
  {
    "id": "verdant-13",
    "realm": "verdant",
    "minRank": 6,
    "xp": 154,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "A River Through the Canopy",
    "act": "Act II · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. A River Through the Canopy follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        4,
        3,
        2,
        0,
        4
      ],
      "rate": 2.2,
      "window": 0.37,
      "hold": 1.6,
      "limit": 18
    }
  },
  {
    "id": "verdant-14",
    "realm": "verdant",
    "minRank": 6,
    "xp": 158,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Seedvault Below",
    "act": "Act II · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Seedvault Below follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the conductor chain field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        2,
        1,
        4,
        1,
        0
      ],
      "rate": 2.3,
      "window": 0.34,
      "hold": 2.1,
      "limit": 20
    }
  },
  {
    "id": "verdant-15",
    "realm": "verdant",
    "minRank": 6,
    "xp": 162,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Greenward Refuge",
    "act": "Act II · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Greenward Refuge follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        0,
        0,
        1,
        2,
        0
      ],
      "rate": 2.4,
      "window": 0.35000000000000003,
      "hold": 1.7000000000000002,
      "limit": 22
    }
  },
  {
    "id": "verdant-16",
    "realm": "verdant",
    "minRank": 6,
    "xp": 166,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Song of the Lost Dryads",
    "act": "Act III · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Song of the Lost Dryads follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        4,
        4,
        3,
        0,
        1
      ],
      "rate": 2.5,
      "window": 0.36000000000000004,
      "hold": 2.2,
      "limit": 17
    }
  },
  {
    "id": "verdant-17",
    "realm": "verdant",
    "minRank": 6,
    "xp": 170,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Elderbough's Bargain",
    "act": "Act III · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Elderbough's Bargain follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        2,
        2,
        1,
        1,
        2
      ],
      "rate": 2.6,
      "window": 0.37,
      "hold": 1.8,
      "limit": 19
    }
  },
  {
    "id": "verdant-18",
    "realm": "verdant",
    "minRank": 6,
    "xp": 174,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Lanterns in the Fern Sea",
    "act": "Act III · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Lanterns in the Fern Sea follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        0,
        1,
        4,
        2,
        2
      ],
      "rate": 2.7,
      "window": 0.34,
      "hold": 2.3,
      "limit": 21
    }
  },
  {
    "id": "verdant-19",
    "realm": "verdant",
    "minRank": 6,
    "xp": 178,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Verdant Watch Reborn",
    "act": "Act III · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Verdant Watch Reborn follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        3,
        0,
        1,
        4,
        3
      ],
      "rate": 2.8,
      "window": 0.35000000000000003,
      "hold": 1.9000000000000001,
      "limit": 16
    }
  },
  {
    "id": "verdant-20",
    "realm": "verdant",
    "minRank": 6,
    "xp": 182,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Crown of Living Branches",
    "act": "Act III · Verdant Reach Campaign",
    "brief": "Scout Elowen requests an expedition to Elderbough. The Crown of Living Branches follows reports of rootbound stalkers disturbing the frontier and stealing a heartwood trace. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Scout Elowen at the Elderbough field post",
      "Investigate the rootbound stalkers trail and recover the heartwood trace",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Scout Elowen and secure the frontier"
    ],
    "reveal": "The recovered heartwood trace bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Scout Elowen's reconnaissance.",
      "nodes": [
        "North heartwood trace",
        "East heartwood trace",
        "South heartwood trace",
        "West heartwood trace",
        "Heart heartwood trace"
      ],
      "order": [
        1,
        3,
        3,
        1,
        4
      ],
      "rate": 2.9000000000000004,
      "window": 0.36000000000000004,
      "hold": 2.4000000000000004,
      "limit": 18
    }
  },
  {
    "id": "pyra-04",
    "realm": "pyra",
    "minRank": 21,
    "xp": 136,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Cinder Road Muster",
    "act": "Act I · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Cinder Road Muster follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        0,
        3,
        4,
        0,
        3
      ],
      "rate": 2.8,
      "window": 0.35000000000000003,
      "hold": 2.4000000000000004,
      "limit": 16
    }
  },
  {
    "id": "pyra-05",
    "realm": "pyra",
    "minRank": 21,
    "xp": 140,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "A Forge Without Flame",
    "act": "Act I · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. A Forge Without Flame follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        3,
        2,
        1,
        2,
        4
      ],
      "rate": 2.9000000000000004,
      "window": 0.36000000000000004,
      "hold": 2,
      "limit": 18
    }
  },
  {
    "id": "pyra-06",
    "realm": "pyra",
    "minRank": 21,
    "xp": 144,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Ember Cartel's Mark",
    "act": "Act I · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Ember Cartel's Mark follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        1,
        0,
        3,
        3,
        4
      ],
      "rate": 3,
      "window": 0.37,
      "hold": 1.6,
      "limit": 20
    }
  },
  {
    "id": "pyra-07",
    "realm": "pyra",
    "minRank": 21,
    "xp": 148,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Caldera's Second Heart",
    "act": "Act I · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Caldera's Second Heart follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        4,
        4,
        0,
        0,
        4
      ],
      "rate": 1.8,
      "window": 0.34,
      "hold": 2.1,
      "limit": 22
    }
  },
  {
    "id": "pyra-08",
    "realm": "pyra",
    "minRank": 21,
    "xp": 152,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Ashen Foundry Record",
    "act": "Act I · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Ashen Foundry Record follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        2,
        3,
        3,
        2,
        0
      ],
      "rate": 1.9000000000000001,
      "window": 0.35000000000000003,
      "hold": 1.7000000000000002,
      "limit": 17
    }
  },
  {
    "id": "pyra-09",
    "realm": "pyra",
    "minRank": 21,
    "xp": 156,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Glassmaker's Oath",
    "act": "Act I · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Glassmaker's Oath follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        0,
        2,
        0,
        3,
        1
      ],
      "rate": 2,
      "window": 0.36000000000000004,
      "hold": 2.2,
      "limit": 19
    }
  },
  {
    "id": "pyra-10",
    "realm": "pyra",
    "minRank": 21,
    "xp": 160,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Furnace Beneath the Steps",
    "act": "Act II · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Furnace Beneath the Steps follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        3,
        0,
        2,
        0,
        1
      ],
      "rate": 2.1,
      "window": 0.37,
      "hold": 1.8,
      "limit": 21
    }
  },
  {
    "id": "pyra-11",
    "realm": "pyra",
    "minRank": 21,
    "xp": 164,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "A Crown Tempered Twice",
    "act": "Act II · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. A Crown Tempered Twice follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the conductor chain field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        2,
        4,
        4,
        1,
        2
      ],
      "rate": 2.2,
      "window": 0.34,
      "hold": 2.3,
      "limit": 16
    }
  },
  {
    "id": "pyra-12",
    "realm": "pyra",
    "minRank": 21,
    "xp": 168,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Molten River Crossing",
    "act": "Act II · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Molten River Crossing follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        0,
        3,
        1,
        3,
        3
      ],
      "rate": 2.3,
      "window": 0.35000000000000003,
      "hold": 1.9000000000000001,
      "limit": 18
    }
  },
  {
    "id": "pyra-13",
    "realm": "pyra",
    "minRank": 21,
    "xp": 172,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Last Smith of Kera's Reach",
    "act": "Act II · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Last Smith of Kera's Reach follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        2,
        1,
        0,
        0,
        3
      ],
      "rate": 2.4,
      "window": 0.36000000000000004,
      "hold": 2.4000000000000004,
      "limit": 20
    }
  },
  {
    "id": "pyra-14",
    "realm": "pyra",
    "minRank": 21,
    "xp": 176,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Red-Slag Convoy",
    "act": "Act II · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Red-Slag Convoy follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        1,
        0,
        2,
        1,
        4
      ],
      "rate": 2.5,
      "window": 0.37,
      "hold": 2,
      "limit": 22
    }
  },
  {
    "id": "pyra-15",
    "realm": "pyra",
    "minRank": 21,
    "xp": 180,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Crucible's Hidden Door",
    "act": "Act II · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Crucible's Hidden Door follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        4,
        4,
        4,
        2,
        4
      ],
      "rate": 2.6,
      "window": 0.34,
      "hold": 1.6,
      "limit": 17
    }
  },
  {
    "id": "pyra-16",
    "realm": "pyra",
    "minRank": 21,
    "xp": 184,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Fire That Would Not Die",
    "act": "Act III · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Fire That Would Not Die follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        3,
        2,
        1,
        4,
        4
      ],
      "rate": 2.7,
      "window": 0.35000000000000003,
      "hold": 2.1,
      "limit": 19
    }
  },
  {
    "id": "pyra-17",
    "realm": "pyra",
    "minRank": 21,
    "xp": 188,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Scoria Reliquary",
    "act": "Act III · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Scoria Reliquary follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        0,
        1,
        3,
        1,
        0
      ],
      "rate": 2.8,
      "window": 0.36000000000000004,
      "hold": 1.7000000000000002,
      "limit": 21
    }
  },
  {
    "id": "pyra-18",
    "realm": "pyra",
    "minRank": 21,
    "xp": 192,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Blackglass Testament",
    "act": "Act III · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Blackglass Testament follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        3,
        1,
        0,
        2,
        1
      ],
      "rate": 2.9000000000000004,
      "window": 0.37,
      "hold": 2.2,
      "limit": 16
    }
  },
  {
    "id": "pyra-19",
    "realm": "pyra",
    "minRank": 21,
    "xp": 196,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Heartforge's Debt",
    "act": "Act III · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Heartforge's Debt follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the conductor chain field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        2,
        4,
        3,
        4,
        1
      ],
      "rate": 3,
      "window": 0.34,
      "hold": 1.8,
      "limit": 18
    }
  },
  {
    "id": "pyra-20",
    "realm": "pyra",
    "minRank": 21,
    "xp": 200,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Pyre at Dawn",
    "act": "Act III · Pyraxis Dominion Campaign",
    "brief": "Forgewarden Kera requests an expedition to Heartforge. The Pyre at Dawn follows reports of cinderbound raiders disturbing the frontier and stealing a emberglass shard. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Forgewarden Kera at the Heartforge field post",
      "Investigate the cinderbound raiders trail and recover the emberglass shard",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Forgewarden Kera and secure the frontier"
    ],
    "reveal": "The recovered emberglass shard bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Forgewarden Kera's reconnaissance.",
      "nodes": [
        "North emberglass shard",
        "East emberglass shard",
        "South emberglass shard",
        "West emberglass shard",
        "Heart emberglass shard"
      ],
      "order": [
        0,
        3,
        0,
        1,
        2
      ],
      "rate": 1.8,
      "window": 0.35000000000000003,
      "hold": 2.3,
      "limit": 20
    }
  },
  {
    "id": "tide-04",
    "realm": "tide",
    "minRank": 26,
    "xp": 154,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Drowned Navigator",
    "act": "Act I · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Drowned Navigator follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        4,
        2,
        1,
        1,
        2
      ],
      "rate": 3,
      "window": 0.34,
      "hold": 2.3,
      "limit": 18
    }
  },
  {
    "id": "tide-05",
    "realm": "tide",
    "minRank": 26,
    "xp": 158,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "A Harbour Without Stars",
    "act": "Act I · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. A Harbour Without Stars follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        1,
        1,
        3,
        2,
        2
      ],
      "rate": 1.8,
      "window": 0.35000000000000003,
      "hold": 1.9000000000000001,
      "limit": 20
    }
  },
  {
    "id": "tide-06",
    "realm": "tide",
    "minRank": 26,
    "xp": 162,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Pearl Diver's Warning",
    "act": "Act I · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Pearl Diver's Warning follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        4,
        4,
        0,
        3,
        3
      ],
      "rate": 1.9000000000000001,
      "window": 0.36000000000000004,
      "hold": 2.4000000000000004,
      "limit": 22
    }
  },
  {
    "id": "tide-07",
    "realm": "tide",
    "minRank": 26,
    "xp": 166,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Undertow Ledger",
    "act": "Act I · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Undertow Ledger follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        3,
        3,
        2,
        4,
        4
      ],
      "rate": 2,
      "window": 0.37,
      "hold": 2,
      "limit": 17
    }
  },
  {
    "id": "tide-08",
    "realm": "tide",
    "minRank": 26,
    "xp": 170,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Saltbound Promise",
    "act": "Act I · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Saltbound Promise follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the conductor chain field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        1,
        2,
        4,
        2,
        3
      ],
      "rate": 2.1,
      "window": 0.34,
      "hold": 1.6,
      "limit": 19
    }
  },
  {
    "id": "tide-09",
    "realm": "tide",
    "minRank": 26,
    "xp": 174,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Bell Beneath the Breakers",
    "act": "Act I · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Bell Beneath the Breakers follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        4,
        0,
        3,
        3,
        4
      ],
      "rate": 2.2,
      "window": 0.35000000000000003,
      "hold": 2.1,
      "limit": 21
    }
  },
  {
    "id": "tide-10",
    "realm": "tide",
    "minRank": 26,
    "xp": 178,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Reefwarden's Map",
    "act": "Act II · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Reefwarden's Map follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        2,
        4,
        0,
        4,
        0
      ],
      "rate": 2.3,
      "window": 0.36000000000000004,
      "hold": 1.7000000000000002,
      "limit": 16
    }
  },
  {
    "id": "tide-11",
    "realm": "tide",
    "minRank": 26,
    "xp": 182,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "A Current Out of Time",
    "act": "Act II · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. A Current Out of Time follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        1,
        3,
        2,
        2,
        0
      ],
      "rate": 2.4,
      "window": 0.37,
      "hold": 2.2,
      "limit": 18
    }
  },
  {
    "id": "tide-12",
    "realm": "tide",
    "minRank": 26,
    "xp": 186,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Lighthouse That Wandered",
    "act": "Act II · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Lighthouse That Wandered follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        3,
        2,
        4,
        3,
        1
      ],
      "rate": 2.5,
      "window": 0.34,
      "hold": 1.8,
      "limit": 20
    }
  },
  {
    "id": "tide-13",
    "realm": "tide",
    "minRank": 26,
    "xp": 190,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Deep-Speaker's Bargain",
    "act": "Act II · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Deep-Speaker's Bargain follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        1,
        1,
        1,
        4,
        2
      ],
      "rate": 2.6,
      "window": 0.35000000000000003,
      "hold": 2.3,
      "limit": 22
    }
  },
  {
    "id": "tide-14",
    "realm": "tide",
    "minRank": 26,
    "xp": 194,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Shattered Tidechart",
    "act": "Act II · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Shattered Tidechart follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        0,
        0,
        3,
        1,
        2
      ],
      "rate": 2.7,
      "window": 0.36000000000000004,
      "hold": 1.9000000000000001,
      "limit": 17
    }
  },
  {
    "id": "tide-15",
    "realm": "tide",
    "minRank": 26,
    "xp": 198,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Sea-Gate Vigil",
    "act": "Act II · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Sea-Gate Vigil follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        3,
        3,
        1,
        3,
        3
      ],
      "rate": 2.8,
      "window": 0.37,
      "hold": 2.4000000000000004,
      "limit": 19
    }
  },
  {
    "id": "tide-16",
    "realm": "tide",
    "minRank": 26,
    "xp": 202,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "A Choir in the Trench",
    "act": "Act III · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. A Choir in the Trench follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the conductor chain field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        1,
        2,
        3,
        4,
        4
      ],
      "rate": 2.9000000000000004,
      "window": 0.34,
      "hold": 2,
      "limit": 21
    }
  },
  {
    "id": "tide-17",
    "realm": "tide",
    "minRank": 26,
    "xp": 206,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Pearl of Returning",
    "act": "Act III · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Pearl of Returning follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        4,
        1,
        0,
        1,
        3
      ],
      "rate": 3,
      "window": 0.35000000000000003,
      "hold": 1.6,
      "limit": 16
    }
  },
  {
    "id": "tide-18",
    "realm": "tide",
    "minRank": 26,
    "xp": 210,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Wreck of the Quiet Fleet",
    "act": "Act III · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Wreck of the Quiet Fleet follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        2,
        4,
        2,
        2,
        4
      ],
      "rate": 1.8,
      "window": 0.36000000000000004,
      "hold": 2.1,
      "limit": 18
    }
  },
  {
    "id": "tide-19",
    "realm": "tide",
    "minRank": 26,
    "xp": 214,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Blueglass Passage",
    "act": "Act III · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Blueglass Passage follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        1,
        3,
        4,
        4,
        0
      ],
      "rate": 1.9000000000000001,
      "window": 0.37,
      "hold": 1.7000000000000002,
      "limit": 20
    }
  },
  {
    "id": "tide-20",
    "realm": "tide",
    "minRank": 26,
    "xp": 218,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Last Safe Anchorage",
    "act": "Act III · Tidemarch Expanse Campaign",
    "brief": "Harbourmaster Neris requests an expedition to Nerathis. The Last Safe Anchorage follows reports of undertow raiders disturbing the frontier and stealing a tideglass marker. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Harbourmaster Neris at the Nerathis field post",
      "Investigate the undertow raiders trail and recover the tideglass marker",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Harbourmaster Neris and secure the frontier"
    ],
    "reveal": "The recovered tideglass marker bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Harbourmaster Neris's reconnaissance.",
      "nodes": [
        "North tideglass marker",
        "East tideglass marker",
        "South tideglass marker",
        "West tideglass marker",
        "Heart tideglass marker"
      ],
      "order": [
        3,
        2,
        3,
        1,
        0
      ],
      "rate": 2,
      "window": 0.34,
      "hold": 2.2,
      "limit": 22
    }
  },
  {
    "id": "sky-04",
    "realm": "sky",
    "minRank": 31,
    "xp": 172,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Broken Skybridge",
    "act": "Act I · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Broken Skybridge follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        2,
        1,
        3,
        0,
        0
      ],
      "rate": 1.9000000000000001,
      "window": 0.37,
      "hold": 2.2,
      "limit": 20
    }
  },
  {
    "id": "sky-05",
    "realm": "sky",
    "minRank": 31,
    "xp": 176,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "A Signal Above the Clouds",
    "act": "Act I · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. A Signal Above the Clouds follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the conductor chain field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        0,
        4,
        1,
        2,
        1
      ],
      "rate": 2,
      "window": 0.34,
      "hold": 1.8,
      "limit": 22
    }
  },
  {
    "id": "sky-06",
    "realm": "sky",
    "minRank": 31,
    "xp": 180,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Windward Courier",
    "act": "Act I · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Windward Courier follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        3,
        4,
        3,
        3,
        1
      ],
      "rate": 2.1,
      "window": 0.35000000000000003,
      "hold": 2.3,
      "limit": 17
    }
  },
  {
    "id": "sky-07",
    "realm": "sky",
    "minRank": 31,
    "xp": 184,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Stormglass Testament",
    "act": "Act I · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Stormglass Testament follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        2,
        3,
        0,
        0,
        2
      ],
      "rate": 2.2,
      "window": 0.36000000000000004,
      "hold": 1.9000000000000001,
      "limit": 19
    }
  },
  {
    "id": "sky-08",
    "realm": "sky",
    "minRank": 31,
    "xp": 188,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Aerial Muster Lost",
    "act": "Act I · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Aerial Muster Lost follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        4,
        1,
        2,
        2,
        3
      ],
      "rate": 2.3,
      "window": 0.37,
      "hold": 2.4000000000000004,
      "limit": 21
    }
  },
  {
    "id": "sky-09",
    "realm": "sky",
    "minRank": 31,
    "xp": 192,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Cloudrest Relay",
    "act": "Act I · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Cloudrest Relay follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        3,
        0,
        4,
        3,
        3
      ],
      "rate": 2.4,
      "window": 0.34,
      "hold": 2,
      "limit": 16
    }
  },
  {
    "id": "sky-10",
    "realm": "sky",
    "minRank": 31,
    "xp": 196,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Falconer's Last Flight",
    "act": "Act II · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Falconer's Last Flight follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        1,
        4,
        2,
        4,
        3
      ],
      "rate": 2.5,
      "window": 0.35000000000000003,
      "hold": 1.6,
      "limit": 18
    }
  },
  {
    "id": "sky-11",
    "realm": "sky",
    "minRank": 31,
    "xp": 200,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "A Bastion in Freefall",
    "act": "Act II · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. A Bastion in Freefall follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        4,
        2,
        4,
        2,
        4
      ],
      "rate": 2.6,
      "window": 0.36000000000000004,
      "hold": 2.1,
      "limit": 20
    }
  },
  {
    "id": "sky-12",
    "realm": "sky",
    "minRank": 31,
    "xp": 204,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Lightning Census",
    "act": "Act II · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Lightning Census follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        2,
        1,
        1,
        3,
        4
      ],
      "rate": 2.7,
      "window": 0.37,
      "hold": 1.7000000000000002,
      "limit": 22
    }
  },
  {
    "id": "sky-13",
    "realm": "sky",
    "minRank": 31,
    "xp": 208,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Highwind Refuge",
    "act": "Act II · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Highwind Refuge follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the conductor chain field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        0,
        0,
        3,
        4,
        0
      ],
      "rate": 2.8,
      "window": 0.34,
      "hold": 2.2,
      "limit": 17
    }
  },
  {
    "id": "sky-14",
    "realm": "sky",
    "minRank": 31,
    "xp": 212,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Spire That Moved",
    "act": "Act II · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Spire That Moved follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        4,
        3,
        0,
        2,
        1
      ],
      "rate": 2.9000000000000004,
      "window": 0.35000000000000003,
      "hold": 1.8,
      "limit": 19
    }
  },
  {
    "id": "sky-15",
    "realm": "sky",
    "minRank": 31,
    "xp": 216,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Tempest's Quiet Eye",
    "act": "Act II · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Tempest's Quiet Eye follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        1,
        2,
        2,
        3,
        1
      ],
      "rate": 3,
      "window": 0.36000000000000004,
      "hold": 2.3,
      "limit": 21
    }
  },
  {
    "id": "sky-16",
    "realm": "sky",
    "minRank": 31,
    "xp": 220,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Skywright's Debt",
    "act": "Act III · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Skywright's Debt follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        0,
        1,
        1,
        4,
        2
      ],
      "rate": 1.8,
      "window": 0.37,
      "hold": 1.9000000000000001,
      "limit": 16
    }
  },
  {
    "id": "sky-17",
    "realm": "sky",
    "minRank": 31,
    "xp": 224,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Feathered Standard",
    "act": "Act III · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Feathered Standard follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        3,
        4,
        3,
        0,
        3
      ],
      "rate": 1.9000000000000001,
      "window": 0.34,
      "hold": 2.4000000000000004,
      "limit": 18
    }
  },
  {
    "id": "sky-18",
    "realm": "sky",
    "minRank": 31,
    "xp": 228,
    "wood": 3,
    "stone": 1,
    "essence": 1,
    "title": "The Updraft Reliquary",
    "act": "Act III · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Updraft Reliquary follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        1,
        3,
        0,
        3,
        3
      ],
      "rate": 2,
      "window": 0.35000000000000003,
      "hold": 2,
      "limit": 20
    }
  },
  {
    "id": "sky-19",
    "realm": "sky",
    "minRank": 31,
    "xp": 232,
    "wood": 1,
    "stone": 2,
    "essence": 2,
    "title": "The Cloud-Sea Crossing",
    "act": "Act III · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Cloud-Sea Crossing follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        4,
        2,
        2,
        4,
        4
      ],
      "rate": 2.1,
      "window": 0.36000000000000004,
      "hold": 1.6,
      "limit": 22
    }
  },
  {
    "id": "sky-20",
    "realm": "sky",
    "minRank": 31,
    "xp": 236,
    "wood": 2,
    "stone": 3,
    "essence": 3,
    "title": "The Last Flight of Vael",
    "act": "Act III · Skyrend Heights Campaign",
    "brief": "Aerial Captain Vael requests an expedition to Aurelion. The Last Flight of Vael follows reports of stormwing marauders disturbing the frontier and stealing a stormglass lens. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Aerial Captain Vael at the Aurelion field post",
      "Investigate the stormwing marauders trail and recover the stormglass lens",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Aerial Captain Vael and secure the frontier"
    ],
    "reveal": "The recovered stormglass lens bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Aerial Captain Vael's reconnaissance.",
      "nodes": [
        "North stormglass lens",
        "East stormglass lens",
        "South stormglass lens",
        "West stormglass lens",
        "Heart stormglass lens"
      ],
      "order": [
        2,
        1,
        4,
        0,
        3
      ],
      "rate": 2.2,
      "window": 0.37,
      "hold": 2.1,
      "limit": 17
    }
  },
  {
    "id": "umbra-04",
    "realm": "umbra",
    "minRank": 36,
    "xp": 190,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Lantern at No-Moon",
    "act": "Act I · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Lantern at No-Moon follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        0,
        0,
        0,
        0,
        3
      ],
      "rate": 2.1,
      "window": 0.36000000000000004,
      "hold": 2.1,
      "limit": 22
    }
  },
  {
    "id": "umbra-05",
    "realm": "umbra",
    "minRank": 36,
    "xp": 194,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "A Face Behind the Veil",
    "act": "Act I · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. A Face Behind the Veil follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        4,
        4,
        2,
        2,
        4
      ],
      "rate": 2.2,
      "window": 0.37,
      "hold": 1.7000000000000002,
      "limit": 17
    }
  },
  {
    "id": "umbra-06",
    "realm": "umbra",
    "minRank": 36,
    "xp": 198,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Unwritten Witness",
    "act": "Act I · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Unwritten Witness follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        2,
        3,
        0,
        4,
        0
      ],
      "rate": 2.3,
      "window": 0.34,
      "hold": 2.2,
      "limit": 19
    }
  },
  {
    "id": "umbra-07",
    "realm": "umbra",
    "minRank": 36,
    "xp": 202,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Mirror That Lied",
    "act": "Act I · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Mirror That Lied follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        0,
        1,
        2,
        0,
        0
      ],
      "rate": 2.4,
      "window": 0.35000000000000003,
      "hold": 1.8,
      "limit": 21
    }
  },
  {
    "id": "umbra-08",
    "realm": "umbra",
    "minRank": 36,
    "xp": 206,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Hollow Archivist's Key",
    "act": "Act I · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Hollow Archivist's Key follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        3,
        0,
        4,
        2,
        1
      ],
      "rate": 2.5,
      "window": 0.36000000000000004,
      "hold": 2.3,
      "limit": 16
    }
  },
  {
    "id": "umbra-09",
    "realm": "umbra",
    "minRank": 36,
    "xp": 210,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "A Shadow's Second Name",
    "act": "Act I · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. A Shadow's Second Name follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        2,
        4,
        1,
        3,
        2
      ],
      "rate": 2.6,
      "window": 0.37,
      "hold": 1.9000000000000001,
      "limit": 18
    }
  },
  {
    "id": "umbra-10",
    "realm": "umbra",
    "minRank": 36,
    "xp": 214,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Nightglass Testament",
    "act": "Act II · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Nightglass Testament follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the conductor chain field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        0,
        2,
        3,
        0,
        2
      ],
      "rate": 2.7,
      "window": 0.34,
      "hold": 2.4000000000000004,
      "limit": 20
    }
  },
  {
    "id": "umbra-11",
    "realm": "umbra",
    "minRank": 36,
    "xp": 218,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Silent Procession",
    "act": "Act II · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Silent Procession follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        2,
        1,
        1,
        1,
        3
      ],
      "rate": 2.8,
      "window": 0.35000000000000003,
      "hold": 2,
      "limit": 22
    }
  },
  {
    "id": "umbra-12",
    "realm": "umbra",
    "minRank": 36,
    "xp": 222,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Veilkeeper's Bargain",
    "act": "Act II · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Veilkeeper's Bargain follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        1,
        0,
        4,
        3,
        3
      ],
      "rate": 2.9000000000000004,
      "window": 0.36000000000000004,
      "hold": 1.6,
      "limit": 17
    }
  },
  {
    "id": "umbra-13",
    "realm": "umbra",
    "minRank": 36,
    "xp": 226,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Observatory of Lost Hours",
    "act": "Act II · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Observatory of Lost Hours follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        4,
        3,
        1,
        4,
        3
      ],
      "rate": 3,
      "window": 0.37,
      "hold": 2.1,
      "limit": 19
    }
  },
  {
    "id": "umbra-14",
    "realm": "umbra",
    "minRank": 36,
    "xp": 230,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Unlit Causeway",
    "act": "Act II · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Unlit Causeway follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        3,
        2,
        3,
        1,
        4
      ],
      "rate": 1.8,
      "window": 0.34,
      "hold": 1.7000000000000002,
      "limit": 21
    }
  },
  {
    "id": "umbra-15",
    "realm": "umbra",
    "minRank": 36,
    "xp": 234,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "A Memory Without Owner",
    "act": "Act II · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. A Memory Without Owner follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        0,
        1,
        0,
        3,
        4
      ],
      "rate": 1.9000000000000001,
      "window": 0.35000000000000003,
      "hold": 2.2,
      "limit": 16
    }
  },
  {
    "id": "umbra-16",
    "realm": "umbra",
    "minRank": 36,
    "xp": 238,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Black Candle Route",
    "act": "Act III · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Black Candle Route follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        3,
        4,
        2,
        4,
        0
      ],
      "rate": 2,
      "window": 0.36000000000000004,
      "hold": 1.8,
      "limit": 18
    }
  },
  {
    "id": "umbra-17",
    "realm": "umbra",
    "minRank": 36,
    "xp": 242,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Reflected Gate",
    "act": "Act III · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Reflected Gate follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        2,
        3,
        0,
        1,
        1
      ],
      "rate": 2.1,
      "window": 0.37,
      "hold": 2.3,
      "limit": 20
    }
  },
  {
    "id": "umbra-18",
    "realm": "umbra",
    "minRank": 36,
    "xp": 246,
    "wood": 3,
    "stone": 1,
    "essence": 2,
    "title": "The Last True Shadow",
    "act": "Act III · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Last True Shadow follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the conductor chain field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        4,
        2,
        2,
        3,
        1
      ],
      "rate": 2.2,
      "window": 0.34,
      "hold": 1.9000000000000001,
      "limit": 22
    }
  },
  {
    "id": "umbra-19",
    "realm": "umbra",
    "minRank": 36,
    "xp": 250,
    "wood": 1,
    "stone": 2,
    "essence": 3,
    "title": "The Archive Beneath the Dark",
    "act": "Act III · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Archive Beneath the Dark follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        3,
        2,
        4,
        4,
        2
      ],
      "rate": 2.3,
      "window": 0.35000000000000003,
      "hold": 2.4000000000000004,
      "limit": 17
    }
  },
  {
    "id": "umbra-20",
    "realm": "umbra",
    "minRank": 36,
    "xp": 254,
    "wood": 2,
    "stone": 3,
    "essence": 1,
    "title": "The Dawn Behind the Veil",
    "act": "Act III · Umbral Veil Campaign",
    "brief": "Lanternkeeper Sable requests an expedition to Hollow Observatory. The Dawn Behind the Veil follows reports of coldflame shades disturbing the frontier and stealing a nightglass fragment. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Lanternkeeper Sable at the Hollow Observatory field post",
      "Investigate the coldflame shades trail and recover the nightglass fragment",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Lanternkeeper Sable and secure the frontier"
    ],
    "reveal": "The recovered nightglass fragment bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Lanternkeeper Sable's reconnaissance.",
      "nodes": [
        "North nightglass fragment",
        "East nightglass fragment",
        "South nightglass fragment",
        "West nightglass fragment",
        "Heart nightglass fragment"
      ],
      "order": [
        1,
        0,
        1,
        0,
        3
      ],
      "rate": 2.4,
      "window": 0.36000000000000004,
      "hold": 2,
      "limit": 19
    }
  },
  {
    "id": "frost-04",
    "realm": "frost",
    "minRank": 41,
    "xp": 208,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Watchfire in the Whiteout",
    "act": "Act I · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Watchfire in the Whiteout follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        4,
        4,
        2,
        0,
        2
      ],
      "rate": 2.3,
      "window": 0.35000000000000003,
      "hold": 2,
      "limit": 17
    }
  },
  {
    "id": "frost-05",
    "realm": "frost",
    "minRank": 41,
    "xp": 212,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "A Path Through Blue Ice",
    "act": "Act I · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. A Path Through Blue Ice follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        3,
        3,
        4,
        1,
        2
      ],
      "rate": 2.4,
      "window": 0.36000000000000004,
      "hold": 1.6,
      "limit": 19
    }
  },
  {
    "id": "frost-06",
    "realm": "frost",
    "minRank": 41,
    "xp": 216,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Northern Supply Oath",
    "act": "Act I · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Northern Supply Oath follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        0,
        1,
        1,
        4,
        3
      ],
      "rate": 2.5,
      "window": 0.37,
      "hold": 2.1,
      "limit": 21
    }
  },
  {
    "id": "frost-07",
    "realm": "frost",
    "minRank": 41,
    "xp": 220,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Colossus's Footprint",
    "act": "Act I · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Colossus's Footprint follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the conductor chain field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        4,
        0,
        4,
        0,
        3
      ],
      "rate": 2.6,
      "window": 0.34,
      "hold": 1.7000000000000002,
      "limit": 16
    }
  },
  {
    "id": "frost-08",
    "realm": "frost",
    "minRank": 41,
    "xp": 224,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Glacier Bell",
    "act": "Act I · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Glacier Bell follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        2,
        4,
        2,
        1,
        4
      ],
      "rate": 2.7,
      "window": 0.35000000000000003,
      "hold": 2.2,
      "limit": 18
    }
  },
  {
    "id": "frost-09",
    "realm": "frost",
    "minRank": 41,
    "xp": 228,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Last Warm Hearth",
    "act": "Act I · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Last Warm Hearth follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        0,
        2,
        4,
        4,
        0
      ],
      "rate": 2.8,
      "window": 0.36000000000000004,
      "hold": 1.8,
      "limit": 20
    }
  },
  {
    "id": "frost-10",
    "realm": "frost",
    "minRank": 41,
    "xp": 232,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "A Crown Beneath the Snow",
    "act": "Act II · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. A Crown Beneath the Snow follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        3,
        1,
        1,
        0,
        0
      ],
      "rate": 2.9000000000000004,
      "window": 0.37,
      "hold": 2.3,
      "limit": 22
    }
  },
  {
    "id": "frost-11",
    "realm": "frost",
    "minRank": 41,
    "xp": 236,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Rimebound Courier",
    "act": "Act II · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Rimebound Courier follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        1,
        0,
        3,
        1,
        1
      ],
      "rate": 3,
      "window": 0.34,
      "hold": 1.9000000000000001,
      "limit": 17
    }
  },
  {
    "id": "frost-12",
    "realm": "frost",
    "minRank": 41,
    "xp": 240,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Shiverdeep Map",
    "act": "Act II · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Shiverdeep Map follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        0,
        3,
        0,
        3,
        2
      ],
      "rate": 1.8,
      "window": 0.35000000000000003,
      "hold": 2.4000000000000004,
      "limit": 19
    }
  },
  {
    "id": "frost-13",
    "realm": "frost",
    "minRank": 41,
    "xp": 244,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Frostward Procession",
    "act": "Act II · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Frostward Procession follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the ward-circle stabilization field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "hold",
      "name": "Ward-circle stabilization",
      "prompt": "Ward-circle stabilization: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        3,
        3,
        3,
        0,
        2
      ],
      "rate": 1.9000000000000001,
      "window": 0.36000000000000004,
      "hold": 2,
      "limit": 21
    }
  },
  {
    "id": "frost-14",
    "realm": "frost",
    "minRank": 41,
    "xp": 248,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Icebound Testament",
    "act": "Act II · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Icebound Testament follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the signal-fire relay field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "watchfire",
      "name": "Signal-fire relay",
      "prompt": "Signal-fire relay: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        1,
        2,
        0,
        1,
        2
      ],
      "rate": 2,
      "window": 0.37,
      "hold": 1.6,
      "limit": 16
    }
  },
  {
    "id": "frost-15",
    "realm": "frost",
    "minRank": 41,
    "xp": 252,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Silent Avalanche",
    "act": "Act II · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Silent Avalanche follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the conductor chain field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "chain",
      "name": "Conductor chain",
      "prompt": "Conductor chain: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        4,
        1,
        2,
        3,
        3
      ],
      "rate": 2.1,
      "window": 0.34,
      "hold": 2.1,
      "limit": 18
    }
  },
  {
    "id": "frost-16",
    "realm": "frost",
    "minRank": 41,
    "xp": 256,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Titan's Missing Mark",
    "act": "Act III · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Titan's Missing Mark follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the moving beacon shutdown field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "disable",
      "name": "Moving beacon shutdown",
      "prompt": "Moving beacon shutdown: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        2,
        4,
        4,
        4,
        3
      ],
      "rate": 2.2,
      "window": 0.35000000000000003,
      "hold": 1.7000000000000002,
      "limit": 20
    }
  },
  {
    "id": "frost-17",
    "realm": "frost",
    "minRank": 41,
    "xp": 260,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Longwatch's First Light",
    "act": "Act III · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Longwatch's First Light follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the true-shadow capture field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "shadow",
      "name": "True-shadow capture",
      "prompt": "True-shadow capture: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        1,
        3,
        1,
        1,
        4
      ],
      "rate": 2.3,
      "window": 0.36000000000000004,
      "hold": 2.2,
      "limit": 22
    }
  },
  {
    "id": "frost-18",
    "realm": "frost",
    "minRank": 41,
    "xp": 264,
    "wood": 3,
    "stone": 1,
    "essence": 3,
    "title": "The Frozen Bridgekeeper",
    "act": "Act III · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Frozen Bridgekeeper follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the concordance seal sequence field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "sequence",
      "name": "Concordance seal sequence",
      "prompt": "Concordance seal sequence: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        3,
        2,
        4,
        3,
        0
      ],
      "rate": 2.4,
      "window": 0.37,
      "hold": 1.8,
      "limit": 17
    }
  },
  {
    "id": "frost-19",
    "realm": "frost",
    "minRank": 41,
    "xp": 268,
    "wood": 1,
    "stone": 2,
    "essence": 1,
    "title": "The Crystal Road Home",
    "act": "Act III · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Crystal Road Home follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the living trace pursuit field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "trail",
      "name": "Living trace pursuit",
      "prompt": "Living trace pursuit: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        2,
        0,
        1,
        4,
        0
      ],
      "rate": 2.5,
      "window": 0.34,
      "hold": 2.3,
      "limit": 19
    }
  },
  {
    "id": "frost-20",
    "realm": "frost",
    "minRank": 41,
    "xp": 272,
    "wood": 2,
    "stone": 3,
    "essence": 2,
    "title": "The Northwind's Promise",
    "act": "Act III · Frostbound Marches Campaign",
    "brief": "Watch-Captain Haldor requests an expedition to Titanwake. The Northwind's Promise follows reports of rimebound colossi disturbing the frontier and stealing a frost sigil. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.",
    "objectives": [
      "Meet Watch-Captain Haldor at the Titanwake field post",
      "Investigate the rimebound colossi trail and recover the frost sigil",
      "Complete the pulse-window calibration field trial",
      "Return the evidence to Watch-Captain Haldor and secure the frontier"
    ],
    "reveal": "The recovered frost sigil bears the same seven-seal mark recorded in the Concordance Archive.",
    "fieldPlan": {
      "kind": "timing",
      "name": "Pulse-window calibration",
      "prompt": "Pulse-window calibration: complete the five field marks in the order revealed by Watch-Captain Haldor's reconnaissance.",
      "nodes": [
        "North frost sigil",
        "East frost sigil",
        "South frost sigil",
        "West frost sigil",
        "Heart frost sigil"
      ],
      "order": [
        0,
        4,
        4,
        1,
        1
      ],
      "rate": 2.6,
      "window": 0.35000000000000003,
      "hold": 1.9000000000000001,
      "limit": 21
    }
  }
].map((m,index)=>{const kind=campaignFieldKinds[index%campaignFieldKinds.length],name=campaignFieldNames[kind],boss=m.title+" Warden",seed=(index+1)*3571;const moves=[[m.id+"-surge",boss+" releases a "+m.realm+" shockwave",.68+(seed%5)*.08,1.2+(seed%5)*.12,52+(seed%4)*8,.9+(seed%4)*.08],[m.id+"-crush",boss+" marks the ground before a crushing strike",.62+((seed+2)%5)*.09,1.25+((seed+1)%5)*.12,48+((seed+1)%5)*8,.92+((seed+2)%4)*.08],[m.id+"-sweep",boss+" sweeps the field with a final arc",.82+((seed+3)%5)*.07,1.4+((seed+3)%5)*.1,64+((seed+2)%4)*8,1+((seed+1)%4)*.08]];const objectives=[m.objectives[0],m.objectives[1],"Complete the "+name.toLowerCase()+" field trial",m.objectives[3]];const scout=m.objectives[0].replace(/^Meet /,"").split(" at ")[0];return Object.freeze({...m,reward:Object.freeze({wood:m.wood,stone:m.stone,essence:m.essence}),boss,objectives:Object.freeze(objectives),fieldPlan:Object.freeze({...m.fieldPlan,kind,name,moves:Object.freeze(moves.map(move=>Object.freeze(move))),prompt:name+": complete the five field marks in the order revealed by "+scout+"'s reconnaissance.",order:Object.freeze(campaignPermutation(index)),nodes:Object.freeze(m.fieldPlan.nodes)})});}));
export const V2_CAMPAIGN_PROOFS=Object.freeze(Object.fromEntries(V2_CAMPAIGN_MISSIONS.map(m=>[m.id,m.fieldPlan.order])));
