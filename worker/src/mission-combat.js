import { V2_CAMPAIGN_MISSIONS } from './v2-campaign.js';
// Server-owned encounter scripts. Each authored mission keeps its own guardian moves.
export const MISSION_COMBAT = Object.freeze({...{
  "aether-01": {
    "boss": "The Oathbound Scribe",
    "moves": [
      {
        "id": "edict-wave",
        "name": "A line of oathfire sweeps the archive",
        "shape": "targeted-crush",
        "windupMs": 900,
        "cooldownMs": 1400,
        "damage": 9,
        "range": 1
      },
      {
        "id": "ink-bind",
        "name": "A binding sigil erupts beneath you",
        "shape": "targeted-crush",
        "windupMs": 700,
        "cooldownMs": 1200,
        "damage": 7,
        "range": 1.1
      },
      {
        "id": "verdict-pulse",
        "name": "A circular verdict pulse expands",
        "shape": "radial-pulse",
        "windupMs": 1100,
        "cooldownMs": 1700,
        "damage": 16,
        "range": 1.2
      }
    ]
  },
  "aether-02": {
    "boss": "The Oathbound Standard-Bearer",
    "moves": [
      {
        "id": "banner-charge",
        "name": "The standard-bearer charges in a straight line",
        "shape": "sweeping-arc",
        "windupMs": 700,
        "cooldownMs": 1200,
        "damage": 13,
        "range": 1.1
      },
      {
        "id": "rally-ring",
        "name": "A rally shockwave bursts outward",
        "shape": "radial-pulse",
        "windupMs": 1000,
        "cooldownMs": 1600,
        "damage": 15,
        "range": 1
      },
      {
        "id": "standard-slam",
        "name": "The war standard crashes down",
        "shape": "targeted-crush",
        "windupMs": 850,
        "cooldownMs": 1500,
        "damage": 10,
        "range": 1.3
      }
    ]
  },
  "aether-03": {
    "boss": "The Ashen Chancellor",
    "moves": [
      {
        "id": "censure-cone",
        "name": "A fan of burning censure sweeps forward",
        "shape": "sweeping-arc",
        "windupMs": 800,
        "cooldownMs": 1450,
        "damage": 13,
        "range": 1.15
      },
      {
        "id": "edict-wave",
        "name": "A line of oathfire sweeps the chamber",
        "shape": "targeted-crush",
        "windupMs": 650,
        "cooldownMs": 1300,
        "damage": 17,
        "range": 1
      },
      {
        "id": "verdict-pulse",
        "name": "A full-circle verdict pulse detonates",
        "shape": "radial-pulse",
        "windupMs": 1100,
        "cooldownMs": 1800,
        "damage": 19,
        "range": 1.25
      }
    ]
  },
  "verdant-01": {
    "boss": "The Rootbound Trailkeeper",
    "moves": [
      {
        "id": "root-snare",
        "name": "Roots burst from the earth beneath you",
        "shape": "targeted-crush",
        "windupMs": 800,
        "cooldownMs": 1300,
        "damage": 8,
        "range": 1
      },
      {
        "id": "thorn-fan",
        "name": "A fan of thorns sweeps the clearing",
        "shape": "sweeping-arc",
        "windupMs": 750,
        "cooldownMs": 1350,
        "damage": 13,
        "range": 1.05
      },
      {
        "id": "briar-ring",
        "name": "A briar ring closes around the guardian",
        "shape": "radial-pulse",
        "windupMs": 1050,
        "cooldownMs": 1650,
        "damage": 15,
        "range": 1.2
      }
    ]
  },
  "verdant-02": {
    "boss": "The Memory Echo Warden",
    "moves": [
      {
        "id": "echo-double",
        "name": "A memory double strikes from the opposite side",
        "shape": "targeted-crush",
        "windupMs": 650,
        "cooldownMs": 1200,
        "damage": 10,
        "range": 1
      },
      {
        "id": "lens-flare",
        "name": "The lens releases a blinding ring",
        "shape": "targeted-crush",
        "windupMs": 950,
        "cooldownMs": 1500,
        "damage": 15,
        "range": 1.15
      },
      {
        "id": "false-charge",
        "name": "A false image charges before the true strike",
        "shape": "sweeping-arc",
        "windupMs": 750,
        "cooldownMs": 1350,
        "damage": 12,
        "range": 1.1
      }
    ]
  },
  "verdant-03": {
    "boss": "The Thornwake Guardian",
    "moves": [
      {
        "id": "root-snare",
        "name": "Roots erupt beneath your feet",
        "shape": "targeted-crush",
        "windupMs": 750,
        "cooldownMs": 1250,
        "damage": 9,
        "range": 1
      },
      {
        "id": "canopy-crush",
        "name": "A falling canopy crashes into the grove",
        "shape": "targeted-crush",
        "windupMs": 1100,
        "cooldownMs": 1650,
        "damage": 14,
        "range": 1.2
      },
      {
        "id": "heartwood-pulse",
        "name": "A heartwood shockwave radiates outward",
        "shape": "radial-pulse",
        "windupMs": 900,
        "cooldownMs": 1500,
        "damage": 17,
        "range": 1.1
      }
    ]
  },
  "pyra-01": {
    "boss": "The Cinderbound Overseer",
    "moves": [
      {
        "id": "ash-burst",
        "name": "A cone of ash bursts from the forge floor",
        "shape": "radial-pulse",
        "windupMs": 650,
        "cooldownMs": 1250,
        "damage": 12,
        "range": 1.05
      },
      {
        "id": "slag-line",
        "name": "A molten line cuts across the pass",
        "shape": "sweeping-arc",
        "windupMs": 850,
        "cooldownMs": 1400,
        "damage": 17,
        "range": 1.15
      },
      {
        "id": "furnace-pulse",
        "name": "A furnace pulse expands from the overseer",
        "shape": "radial-pulse",
        "windupMs": 1050,
        "cooldownMs": 1700,
        "damage": 18,
        "range": 1.3
      }
    ]
  },
  "pyra-02": {
    "boss": "The Furnace Pattern Sentinel",
    "moves": [
      {
        "id": "slag-line",
        "name": "A line of slag sweeps the forge",
        "shape": "sweeping-arc",
        "windupMs": 700,
        "cooldownMs": 1300,
        "damage": 17,
        "range": 1.1
      },
      {
        "id": "hammer-fall",
        "name": "A colossal hammer crashes down",
        "shape": "targeted-crush",
        "windupMs": 1100,
        "cooldownMs": 1600,
        "damage": 10,
        "range": 1.35
      },
      {
        "id": "forge-ring",
        "name": "The furnace releases a burning ring",
        "shape": "radial-pulse",
        "windupMs": 900,
        "cooldownMs": 1500,
        "damage": 19,
        "range": 1.2
      }
    ]
  },
  "pyra-03": {
    "boss": "The Molten Covenant",
    "moves": [
      {
        "id": "magma-lunge",
        "name": "The covenant lunges in a molten line",
        "shape": "sweeping-arc",
        "windupMs": 600,
        "cooldownMs": 1200,
        "damage": 15,
        "range": 1.1
      },
      {
        "id": "eruption-cross",
        "name": "Four eruptions cross the caldera",
        "shape": "radial-pulse",
        "windupMs": 850,
        "cooldownMs": 1500,
        "damage": 18,
        "range": 1.25
      },
      {
        "id": "living-inferno",
        "name": "A wide inferno pulse engulfs the arena",
        "shape": "radial-pulse",
        "windupMs": 1150,
        "cooldownMs": 1800,
        "damage": 21,
        "range": 1.4
      }
    ]
  },
  "tide-01": {
    "boss": "The Abyssal Wardbreaker",
    "moves": [
      {
        "id": "undertow-pull",
        "name": "An undertow drags you toward the guardian",
        "shape": "sweeping-arc",
        "windupMs": 800,
        "cooldownMs": 1300,
        "damage": 14,
        "range": 1
      },
      {
        "id": "reef-spear",
        "name": "A reef spear thrusts in a straight line",
        "shape": "sweeping-arc",
        "windupMs": 650,
        "cooldownMs": 1200,
        "damage": 17,
        "range": 1.1
      },
      {
        "id": "surge-wall",
        "name": "A wall of water crashes across the shore",
        "shape": "sweeping-arc",
        "windupMs": 1000,
        "cooldownMs": 1600,
        "damage": 20,
        "range": 1.25
      }
    ]
  },
  "tide-02": {
    "boss": "The Reliquary Deep-Speaker",
    "moves": [
      {
        "id": "sonic-lance",
        "name": "A focused song-lance pierces the hall",
        "shape": "targeted-crush",
        "windupMs": 700,
        "cooldownMs": 1250,
        "damage": 17,
        "range": 1.05
      },
      {
        "id": "undertow-pull",
        "name": "A current pulls you off your footing",
        "shape": "sweeping-arc",
        "windupMs": 900,
        "cooldownMs": 1400,
        "damage": 14,
        "range": 1
      },
      {
        "id": "drowned-choir",
        "name": "A circular chorus shockwave erupts",
        "shape": "targeted-crush",
        "windupMs": 1100,
        "cooldownMs": 1700,
        "damage": 19,
        "range": 1.25
      }
    ]
  },
  "tide-03": {
    "boss": "The Choir of the Deep",
    "moves": [
      {
        "id": "sonic-lance",
        "name": "A narrow sonic lance tracks your position",
        "shape": "targeted-crush",
        "windupMs": 600,
        "cooldownMs": 1200,
        "damage": 19,
        "range": 1.1
      },
      {
        "id": "undertow-pull",
        "name": "The trench current pulls inward",
        "shape": "sweeping-arc",
        "windupMs": 800,
        "cooldownMs": 1350,
        "damage": 16,
        "range": 1
      },
      {
        "id": "leviathan-chorus",
        "name": "A huge circular chorus wave expands",
        "shape": "radial-pulse",
        "windupMs": 1150,
        "cooldownMs": 1800,
        "damage": 22,
        "range": 1.3
      }
    ]
  },
  "sky-01": {
    "boss": "The Stormwing Conductor",
    "moves": [
      {
        "id": "dive-line",
        "name": "A high-speed dive cuts across the ridge",
        "shape": "sweeping-arc",
        "windupMs": 550,
        "cooldownMs": 1150,
        "damage": 19,
        "range": 1.05
      },
      {
        "id": "gust-ring",
        "name": "A ring of compressed wind bursts outward",
        "shape": "radial-pulse",
        "windupMs": 800,
        "cooldownMs": 1400,
        "damage": 16,
        "range": 1.1
      },
      {
        "id": "lightning-lane",
        "name": "A lightning lane flashes across the arena",
        "shape": "sweeping-arc",
        "windupMs": 950,
        "cooldownMs": 1550,
        "damage": 20,
        "range": 1.2
      }
    ]
  },
  "sky-02": {
    "boss": "The Stormwing Captain",
    "moves": [
      {
        "id": "dive-line",
        "name": "The captain dives through your position",
        "shape": "sweeping-arc",
        "windupMs": 500,
        "cooldownMs": 1100,
        "damage": 17,
        "range": 1
      },
      {
        "id": "gust-ring",
        "name": "A compressed wind ring expands",
        "shape": "radial-pulse",
        "windupMs": 750,
        "cooldownMs": 1350,
        "damage": 18,
        "range": 1.1
      },
      {
        "id": "wing-scissor",
        "name": "A double wing-sweep crosses the platform",
        "shape": "sweeping-arc",
        "windupMs": 900,
        "cooldownMs": 1500,
        "damage": 21,
        "range": 1.25
      }
    ]
  },
  "sky-03": {
    "boss": "The Thunder Regent",
    "moves": [
      {
        "id": "dive-line",
        "name": "The Regent dives along a marked lane",
        "shape": "sweeping-arc",
        "windupMs": 480,
        "cooldownMs": 1050,
        "damage": 20,
        "range": 1.05
      },
      {
        "id": "lightning-lane",
        "name": "A lightning lane splits the arena",
        "shape": "sweeping-arc",
        "windupMs": 720,
        "cooldownMs": 1300,
        "damage": 22,
        "range": 1.2
      },
      {
        "id": "tempest-storm",
        "name": "A storm burst strikes the entire platform",
        "shape": "radial-pulse",
        "windupMs": 1000,
        "cooldownMs": 1650,
        "damage": 24,
        "range": 1.35
      }
    ]
  },
  "umbra-01": {
    "boss": "The Coldflame Shade",
    "moves": [
      {
        "id": "shade-step",
        "name": "The shade blinks before striking",
        "shape": "targeted-crush",
        "windupMs": 600,
        "cooldownMs": 1200,
        "damage": 13,
        "range": 1
      },
      {
        "id": "false-self",
        "name": "A false self attacks from behind",
        "shape": "targeted-crush",
        "windupMs": 750,
        "cooldownMs": 1350,
        "damage": 16,
        "range": 1.1
      },
      {
        "id": "blackout-ring",
        "name": "A darkness ring closes inward",
        "shape": "radial-pulse",
        "windupMs": 1000,
        "cooldownMs": 1600,
        "damage": 19,
        "range": 1.25
      }
    ]
  },
  "umbra-02": {
    "boss": "The Observatory Sentinel",
    "moves": [
      {
        "id": "prism-ray",
        "name": "A reflected ray sweeps across the floor",
        "shape": "sweeping-arc",
        "windupMs": 650,
        "cooldownMs": 1250,
        "damage": 17,
        "range": 1.05
      },
      {
        "id": "mirror-split",
        "name": "Two reflected images strike in sequence",
        "shape": "targeted-crush",
        "windupMs": 800,
        "cooldownMs": 1400,
        "damage": 14,
        "range": 1.1
      },
      {
        "id": "starless-burst",
        "name": "A starless burst erupts from the chart",
        "shape": "radial-pulse",
        "windupMs": 1050,
        "cooldownMs": 1700,
        "damage": 20,
        "range": 1.3
      }
    ]
  },
  "umbra-03": {
    "boss": "The Mirror Archivist",
    "moves": [
      {
        "id": "mirror-copy",
        "name": "A copied strike mirrors your last direction",
        "shape": "targeted-crush",
        "windupMs": 580,
        "cooldownMs": 1150,
        "damage": 15,
        "range": 1
      },
      {
        "id": "prism-ray",
        "name": "A reflected ray sweeps the chamber",
        "shape": "sweeping-arc",
        "windupMs": 780,
        "cooldownMs": 1400,
        "damage": 19,
        "range": 1.15
      },
      {
        "id": "memory-shatter",
        "name": "The archive shatters into a radial burst",
        "shape": "radial-pulse",
        "windupMs": 1050,
        "cooldownMs": 1700,
        "damage": 21,
        "range": 1.3
      }
    ]
  },
  "frost-01": {
    "boss": "The Frostbound Trailbreaker",
    "moves": [
      {
        "id": "ice-charge",
        "name": "The colossus charges through the snow",
        "shape": "sweeping-arc",
        "windupMs": 900,
        "cooldownMs": 1400,
        "damage": 17,
        "range": 1.15
      },
      {
        "id": "shard-fan",
        "name": "A fan of ice shards sweeps outward",
        "shape": "sweeping-arc",
        "windupMs": 750,
        "cooldownMs": 1300,
        "damage": 19,
        "range": 1.1
      },
      {
        "id": "whiteout-pulse",
        "name": "A whiteout shockwave fills the field",
        "shape": "radial-pulse",
        "windupMs": 1100,
        "cooldownMs": 1700,
        "damage": 22,
        "range": 1.3
      }
    ]
  },
  "frost-02": {
    "boss": "The Glacial Lattice Keeper",
    "moves": [
      {
        "id": "ice-quake",
        "name": "A ground quake fractures the cavern floor",
        "shape": "radial-pulse",
        "windupMs": 900,
        "cooldownMs": 1450,
        "damage": 15,
        "range": 1.1
      },
      {
        "id": "shard-fan",
        "name": "A fan of ice shards cuts across the chamber",
        "shape": "sweeping-arc",
        "windupMs": 700,
        "cooldownMs": 1250,
        "damage": 20,
        "range": 1.15
      },
      {
        "id": "crystal-storm",
        "name": "A storm of crystal fragments bursts outward",
        "shape": "radial-pulse",
        "windupMs": 1150,
        "cooldownMs": 1800,
        "damage": 22,
        "range": 1.35
      }
    ]
  },
  "frost-03": {
    "boss": "The Titanwake Warden",
    "moves": [
      {
        "id": "titan-stomp",
        "name": "A titan stomp shakes the vault",
        "shape": "radial-pulse",
        "windupMs": 1000,
        "cooldownMs": 1500,
        "damage": 17,
        "range": 1.2
      },
      {
        "id": "glacier-sweep",
        "name": "A glacier-wide sweep crosses the hall",
        "shape": "sweeping-arc",
        "windupMs": 900,
        "cooldownMs": 1450,
        "damage": 22,
        "range": 1.25
      },
      {
        "id": "last-gate-crush",
        "name": "The Warden crushes the central seal",
        "shape": "targeted-crush",
        "windupMs": 1200,
        "cooldownMs": 1900,
        "damage": 25,
        "range": 1.45
      }
    ]
  }
},...Object.fromEntries(V2_CAMPAIGN_MISSIONS.map(mission=>[mission.id,{boss:mission.boss,moves:mission.fieldPlan.moves.map(([id,name,windup,cooldown,range],index)=>({id,name,shape:["radial-pulse","targeted-crush","sweeping-arc"][index],windupMs:Math.round(windup*1000),cooldownMs:Math.round(cooldown*1000),damage:Math.max(7,Math.min(25,Math.round(11+index*3+mission.minRank/12))),range:Math.max(.8,Math.min(1.5,range/60))}))}]))});