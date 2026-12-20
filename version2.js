/* Grand Concordance RPG — Version 2 progression systems.
   This module adds persistent progression, server-owned economy features, and live 2D co-op room presence.
   Co-op presence is an early foundation; shared combat simulation and mission authority remain separate release gates. */
(() => {
  'use strict';
  const SAVE_KEY='grandConcordanceSave';
  const API_BASE=location.hostname==='gc-rpg-dev.grandconcordance.workers.dev'?location.origin:'https://gc-rpg.grandconcordance.workers.dev';
  async function v2Request(path,body,method){
    const token=localStorage.getItem('gcSessionToken')||'';
    const response=await fetch(API_BASE+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
    let payload={};try{payload=await response.json()}catch{}
    if(!response.ok)throw new Error(payload.error||'The secure examination service is unavailable.');
    return payload;
  }
  async function syncExamStatus(){
    if(!localStorage.getItem('gcSessionToken'))return;
    try{
      const payload=await v2Request('/api/v2/exam/status');
      const p=payload.progress||{};
      data.corps.practiceAttempts=Number(p.practiceAttempts)||0;
      data.corps.practicePassed=!!p.practicePassed;
      data.corps.officialAttempts=Number(p.officialAttempts)||0;
      data.corps.officialPassed=!!p.officialPassed;
      data.corps.lockedOut=!!p.lockedOut;
      data.academy.examAttempts=Number(p.academyAttempts)||0;
      data.academy.graduated=!!p.academyGraduated;
      data.academy.approval=Number.isFinite(Number(p.commanderApproval))?Number(p.commanderApproval):100;
      if(data.academy.graduated)data.academy.required=false;
      persist();
    }catch(error){console.warn('Version 2 examination status could not be synchronized:',error.message)}
  }
  const $=id=>document.getElementById(id);
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const HUMAN=['Hybrid','Mage','Knight','Ranger','Scholar'];
  const CREATURES=['Aetherwing Dragon','Ember Dragon','Frost Dragon','Verdant Dragon','Storm Dragon','Celestial Phoenix','Moon Phoenix','Griffin','Hippogriff','Kitsune','Celestial Fox','Shadow Wolf','Dire Wolf','Moon Stag','Crystal Elk','Thunder Roc','Basilisk','Wyvern','Drake','Serpent Wyrm','Leviathan','Siren','Naga','Faerie','Dryad','Golem','Stoneborn Giant','Unicorn','Pegasus','Manticore'];
  const SPECIALTIES=[
    ['Elemental Magic','Enhances elemental ability damage and control.'],
    ['Weapon Mastery','Improves weapon handling and close-combat effectiveness.'],
    ['Defensive Arts','Improves armour efficiency and damage reduction.'],
    ['Healing Arts','Improves healing and recovery between encounters.'],
    ['Scouting & Tactics','Improves reconnaissance and tactical decision-making.'],
    ['Tactician','Improves tactical choices and squad coordination.'],
    ['Scout','Improves exploration, hidden-route discovery, and scouting rewards.'],
    ['Gatherer','Improves resource yields and gathering efficiency.'],
    ['Arcanist','Improves magical research and arcane crafting.'],
    ['Guardian','Improves defensive performance and protection.']
  ];
  const SPECIALTY_EFFECTS={
    'Elemental Magic':{abilityDamage:.12,powerBonus:.08},
    'Weapon Mastery':{abilityDamage:.08,powerBonus:.08},
    'Defensive Arts':{damageReduction:.12,powerBonus:.08},
    'Healing Arts':{healthRegen:1,powerBonus:.06},
    'Scouting & Tactics':{interactionRange:4.4,powerBonus:.05},
    'Tactician':{abilityDamage:.08,damageReduction:.05,powerBonus:.07},
    'Scout':{interactionRange:5,powerBonus:.05},
    'Gatherer':{resourceBonus:.25,powerBonus:.04},
    'Arcanist':{abilityDamage:.18,powerBonus:.1},
    'Guardian':{damageReduction:.2,powerBonus:.1}
  };
  const V2_JOB_MOVES={
    Commander:{moves:['Measured Strike','Rallying Guard','Concordant Focus','United Front'],levels:[1,5,10,20],description:'Balanced leadership, adaptive defence and party coordination.'},
    Vanguard:{moves:['Iron Cleave','Bulwark Guard','Seismic Cleave','Ironheart Rally'],levels:[1,5,10,20],description:'Heavy frontline pressure, stagger and resilience.'},
    Pathfinder:{moves:['Quickshot','Fleetstep Dodge','Farshot Volley','Marked Horizon'],levels:[1,5,10,20],description:'Agile traversal, long-range strikes and target marking.'},
    Spellkeeper:{moves:['Arcane Lance','Aether Ward','Sevenfold Nova','Concordant Constellation'],levels:[1,5,10,20],description:'Arcane ranged pressure, protective wards and area control.'}
  };
  const BANNER_COLORS=[['Red','#b53c42'],['Blue','#3475bd'],['Green','#39865d'],['Yellow','#c39a36'],['Purple','#7754a5'],['Gray','#aeb9c7'],['Black','#303641'],['White','#e6dfc9'],['Pink','#c36e8d'],['Teal','#328f91']];
  const INSIGNIA=['Dragon','Star','Crown','Oak','Phoenix'];
  const PATTERNS=['Chevron','Split field','Crossed lines','Radiant rays','Waves'];
  const RARITIES=[
    {name:'Common',color:'#36a66b',count:30,mult:1},
    {name:'Rare',color:'#368bd6',count:30,mult:1.5},
    {name:'Epic',color:'#9860d6',count:30,mult:2.3},
    {name:'Legendary',color:'#e4bc39',count:20,mult:3.5},
    {name:'Mythic',color:'#d99b35',count:5,mult:5.5},
    {name:'Divine',color:'#d64c4c',count:5,mult:8}
  ];
  const CATEGORIES=['Armor','Weapon','Tool'];
  const REALM_NAMES=['Aetherion Crown','Verdant Reach','Pyraxis Dominion','Tidemarch Expanse','Skyrend Heights','Umbral Veil','Frostbound Marches'];
  const REALM_IDS=['aether','verdant','pyra','tide','sky','umbra','frost'];
  const REALM_RANKS=[1,6,21,26,31,36,41];
  const SERVER_RECIPES=[
    {id:'fieldblade-ii',name:'Concordant Fieldblade II',slot:'Weapon',power:18,wood:2,stone:2,essence:1,minBaseLevel:2},
    {id:'warden-mantle',name:'Warden’s Reinforced Mantle',slot:'Armour',power:16,wood:3,stone:1,essence:2},
    {id:'arcane-focus',name:'Sevenfold Arcane Focus',slot:'Relic',power:24,wood:1,stone:2,essence:3},
    {id:'thornwake-bow',name:'Thornwake Ranger Bow',slot:'Weapon',power:26,wood:4,stone:3,essence:2},
    {id:'cinderplate',name:'Cinderforged Plate',slot:'Armor',power:30,wood:3,stone:5,essence:3},
    {id:'tideglass-trident',name:'Tideglass Trident',slot:'Weapon',power:32,wood:2,stone:4,essence:4},
    {id:'stormwing-longbow',name:'Stormwing Longbow',slot:'Weapon',power:36,wood:4,stone:3,essence:4},
    {id:'umbral-lantern',name:'Umbral Wayfinder Lantern',slot:'Relic',power:40,wood:2,stone:3,essence:6},
    {id:'frostbound-aegis',name:'Frostbound Aegis',slot:'Armor',power:44,wood:4,stone:6,essence:5},
    {id:'crown-of-aether',name:'Aetherion Crown Relic',slot:'Relic',power:48,wood:3,stone:4,essence:8},
    {id:'verdant-boughguard',name:'Whisperbough Wardenplate',slot:'Armor',power:34,wood:6,stone:3,essence:4},
    {id:'pyraxis-heartforge-glaive',name:'Heartforge Glaive',slot:'Weapon',power:42,wood:3,stone:7,essence:5},
    {id:'tidemarch-pearlward',name:'Pearlward Reliquary',slot:'Relic',power:46,wood:4,stone:4,essence:7},
    {id:'skyrend-cloudstep-boots',name:'Cloudstep Greaves',slot:'Armor',power:38,wood:5,stone:4,essence:4},
    {id:'umbral-nightglass-dagger',name:'Nightglass Dagger',slot:'Weapon',power:50,wood:2,stone:5,essence:8},
    {id:'frostbound-titanplate',name:'Titanwake Plate',slot:'Armor',power:56,wood:4,stone:8,essence:7},
    {id:'verdant-heartwood-staff',name:'Heartwood Arcanist Staff',slot:'Weapon',power:62,wood:9,stone:5,essence:9,minBaseLevel:9},
    {id:'pyraxis-embercrown',name:'Embercrown of the First Flame',slot:'Relic',power:68,wood:5,stone:9,essence:11,minBaseLevel:10},
    {id:'tidemarch-abyssal-mail',name:'Abyssal Tidemarch Mail',slot:'Armor',power:66,wood:8,stone:10,essence:9,minBaseLevel:10},
    {id:'skyrend-tempest-lance',name:'Tempestbound Lance',slot:'Weapon',power:72,wood:7,stone:8,essence:12,minBaseLevel:11},
    {id:'umbral-eclipse-mantle',name:'Eclipse Mantle',slot:'Armor',power:74,wood:6,stone:9,essence:13,minBaseLevel:11},
    {id:'frostbound-glacier-heart',name:'Glacierheart Relic',slot:'Relic',power:78,wood:7,stone:11,essence:12,minBaseLevel:12},
    {id:'concordance-sevenfold-circlet',name:'Sevenfold Concordance Circlet',slot:'Relic',power:88,wood:10,stone:10,essence:16,minBaseLevel:12}
  ];
  const SERVER_CONSUMABLES=[{id:'field-tonic',name:'Field Vitality Tonic',description:'Restores up to 35 vitality',wood:2,stone:0,essence:1,control:'H'},{id:'ward-draught',name:'Warden’s Ward Draught',description:'Reduces incoming damage by 35% for 12 seconds',wood:1,stone:2,essence:2,control:'J'},{id:'arcane-surge',name:'Sevenfold Arcane Surge',description:'Increases branch ability damage by 30% for 10 seconds',wood:0,stone:1,essence:3,control:'K'}];
  const BASE_DECORATIONS=[
    {id:'concordance-standard',name:'Concordance Standard',description:'A four-branch banner for the Grand Concordance.',level:2,wood:4,stone:3,essence:1},
    {id:'training-dummies',name:'Training Dummies',description:'A practice yard for drills and companion readiness.',level:2,wood:5,stone:3,essence:0},
    {id:'signal-brazier',name:'Signal Brazier',description:'A watchfire and rally point for the outpost.',level:2,wood:2,stone:3,essence:2},
    {id:'herb-garden',name:'Herb Garden',description:'A medicinal garden tended by the quartermaster.',level:2,wood:6,stone:1,essence:1},
    {id:'lantern-walk',name:'Lantern Walk',description:'Enchanted lanterns illuminate the base paths.',level:3,wood:3,stone:4,essence:2},
    {id:'archive-shelves',name:'Concordance Archive',description:'A small archive for maps and mission records.',level:3,wood:2,stone:3,essence:4},
    {id:'watchtower-flags',name:'Watchtower Flags',description:'Realm signal flags for patrol coordination.',level:3,wood:4,stone:5,essence:1},
    {id:'companion-perch',name:'Companion Perch',description:'A resting and training place for magical companions.',level:4,wood:4,stone:3,essence:3},
    {id:'shipwright-dock',name:'Shipwright Dock',description:'A reinforced dock for naval supply craft.',level:4,wood:6,stone:5,essence:1},
    {id:'moonwell',name:'Moonwell',description:'A luminous pool with an arcane focus.',level:4,wood:3,stone:2,essence:4},
    {id:'realm-fountain',name:'Realm Fountain',description:'A fountain celebrating the realm that hosts the outpost.',level:5,wood:3,stone:6,essence:4},
    {id:'masterwork-anvil',name:'Masterwork Anvil',description:'A forge centerpiece for advanced crafting.',level:5,wood:5,stone:6,essence:2}
  ];

  const COMPANION_GEAR=[
    {id:'warden-claw',name:"Warden's Clawguards",slot:'weapon',minRank:1,power:4,wood:2,stone:1,essence:0,bonus:'4% companion damage'},
    {id:'thornwake-bow',name:'Thornwake Companion Bow',slot:'weapon',minRank:6,power:8,wood:3,stone:1,essence:1,bonus:'8% ability reach'},
    {id:'cinderheart-focus',name:'Cinderheart Focus',slot:'weapon',minRank:21,power:12,wood:1,stone:3,essence:2,bonus:'7% ability damage'},
    {id:'tideglass-trident',name:'Tideglass Trident',slot:'weapon',minRank:26,power:15,wood:1,stone:3,essence:3,bonus:'6% companion damage'},
    {id:'cloudstep-greaves',name:'Cloudstep Harness',slot:'armor',minRank:31,power:12,wood:3,stone:2,essence:2,bonus:'6% movement'},
    {id:'nightglass-mantle',name:'Nightglass Mantle',slot:'armor',minRank:36,power:16,wood:2,stone:2,essence:3,bonus:'6% damage reduction'},
    {id:'titanwake-plate',name:'Titanwake Companion Plate',slot:'armor',minRank:41,power:22,wood:3,stone:5,essence:4,bonus:'10% damage reduction'},
    {id:'aether-circlet',name:'Aetherion Circlet',slot:'charm',minRank:1,power:5,wood:1,stone:1,essence:2,bonus:'5% companion XP'},
    {id:'verdant-heart',name:'Verdant Heartstone',slot:'charm',minRank:6,power:8,wood:2,stone:1,essence:2,bonus:'Vitality regeneration'},
    {id:'stormglass-eye',name:'Stormglass Eye',slot:'charm',minRank:31,power:14,wood:1,stone:2,essence:4,bonus:'10% ability reach'},
    {id:'umbral-seal',name:'Umbral Seal',slot:'charm',minRank:36,power:18,wood:1,stone:2,essence:5,bonus:'6% cooldown reduction'},
    {id:'frostbound-star',name:'Frostbound Star',slot:'charm',minRank:41,power:22,wood:2,stone:4,essence:5,bonus:'10% ability damage'}
  ];
  const BASE_FACILITIES=[
    {level:1,name:'Command Hall',description:'Mission planning, realm intelligence and branch coordination.'},
    {level:2,name:'Quartermaster Stores',description:'Expanded supply storage and equipment preparation.'},
    {level:3,name:'Forge & Workshop',description:'Specialized crafting, repairs and equipment refinement.'},
    {level:4,name:'Infirmary & Barracks',description:'Recovery facilities, training grounds and companion quarters.'},
    {level:5,name:'Realm Gate',description:'A fast-travel anchor linking this outpost to the Concordance network.'},
    {level:6,name:'Resource Foundry',description:'Generates one wood per hour while this outpost is maintained.'},
    {level:7,name:'Essence Conservatory',description:'Generates one essence per hour in addition to the foundry supply.'},
    {level:8,name:'Realm Stoneworks',description:'Generates one stone per hour and completes the outpost complex.'},
    {level:9,name:'Artificers’ Foundry',description:'Doubles wood production and unlocks advanced realm-forged weapon patterns.'},
    {level:10,name:'Bastion Works',description:'Adds stone production and expands storage for large-scale construction.'},
    {level:11,name:'Aetheric Conservatory',description:'Adds a second essence stream for high-tier relic and companion crafting.'},
    {level:12,name:'Concordance Command Nexus',description:'Completes the outpost network and adds a final stream of wood, stone and essence.'}
  ];
  const MISSION_SEEDS=[
    ['The Missing Couriers','Find the lost messengers along an old trade road.','courier seal'],
    ['Whispers Beneath the Boughs','Investigate a strange signal in the forest.','whisperleaf resin'],
    ['The Broken Watch','Restore an abandoned lookout and report its warning.','watchtower sigil'],
    ['Ash on the Wind','Trace a disturbance through a scorched settlement.','emberglass shard'],
    ['The Quiet Forge','Recover a master smith’s lost pattern.','forge pattern'],
    ['A Debt of Ice','Escort a supply party through a frozen pass.','frostbound token'],
    ['The Starless Observatory','Recover a celestial chart from a silent observatory.','astral chart'],
    ['The Veiled Archive','Find a sealed record before it is destroyed.','archive key'],
    ['Tidebound Oaths','Aid a coastal village threatened by rising waters.','tidal pearl'],
    ['The Hollow Beacon','Relight a beacon whose signal has vanished.','beacon crystal'],
    ['A Crown in Ruins','Secure an old royal relic.','crown fragment'],
    ['The Unquiet Road','Investigate reports of creatures near the road.','warden mark'],
    ['The Forgotten Garden','Gather rare reagents from a sealed garden.','moonpetal'],
    ['Shadows at the Gate','Protect a border gate during a night watch.','gate insignia'],
    ['The Last Cartographer','Locate a missing mapmaker.','survey map'],
    ['A Song in Stone','Decode a message hidden in ancient masonry.','rune tablet'],
    ['The Warden’s Trial','Complete a branch field assessment.','warden crest'],
    ['Beneath the Old Bridge','Search the river crossing for a lost cache.','riverstone'],
    ['The Unfinished Pact','Recover evidence of an abandoned treaty.','pact seal'],
    ['The Realmward Signal','Follow a signal to a dangerous frontier.','realmward beacon']
  ];
  const ACADEMY_LESSONS=[
    ['Rules and traditions','Conduct, service expectations, and the customs of your branch.'],
    ['Branch history','Founding events, defining conflicts, and the people who shaped the branch.'],
    ['Hierarchy and command','Ranks, reporting lines, orders, and commander responsibilities.'],
    ['Combat fundamentals','Positioning, defensive timing, threat awareness, and safe engagement.'],
    ['Magic and discipline','Responsible use of abilities, resource limits, and magical safety.'],
    ['Resources and equipment','Supply discipline, maintenance, crafting materials, and loadout choices.'],
    ['Mission preparation','Briefings, objectives, reconnaissance, and contingency planning.'],
    ['Teamwork and ethics','Cooperation, civilian protection, accountability, and field conduct.'],
    ['Branch duties and careers','Specialist roles, job opportunities, and long-term service paths.'],
    ['Realm stewardship','Working with local communities and protecting the Seven Realms.']
  ];

  const ACADEMY_CURRICULA={
    'Terrafort Legion':[
      ['Shieldwall and formation','Hold ground, rotate defensive lines, and protect allies under pressure.'],
      ['Fortifications and siegecraft','Read fortress layouts, fieldworks, and safe approaches to defended positions.'],
      ['Ground reconnaissance','Map routes, elevation, cover, and risks before committing a unit.'],
      ['Convoy and supply defence','Protect provisions, repair routes, and keep a force operational.'],
      ['Terrafort combat doctrine','Coordinate infantry, cavalry, shields, and defensive magic.'],
      ['Battlefield engineering','Build temporary crossings, barriers, and safe evacuation corridors.'],
      ['Command under pressure','Issue clear orders, maintain reserves, and adapt formations.'],
      ['Civilian protection','Secure shelters, evacuation paths, and essential services during conflict.'],
      ['Specialist careers','Explore scout, engineer, quartermaster, healer, and field officer duties.'],
      ['The Legion’s oath','Apply discipline, accountability, restraint, and service to the realm.']
    ],
    'Naval Defence':[
      ['Maritime law and watch','Understand shipboard conduct, watch rotations, and rescue obligations.'],
      ['Navigation and chart reading','Use charts, landmarks, and instruments to plan safe routes.'],
      ['Tides, currents, and weather','Read changing sea conditions and prepare for dangerous crossings.'],
      ['Fleet formations','Coordinate escorts, patrols, and vessel spacing in changing conditions.'],
      ['Maritime rescue','Recover shipwreck survivors and protect civilian vessels.'],
      ['Underwater hazards','Identify reefs, deep currents, pressure zones, and submerged threats.'],
      ['Ship maintenance and stores','Keep hulls, sails, engines, and supplies ready for deployment.'],
      ['Coastal and port defence','Protect harbours, trade routes, and shoreline communities.'],
      ['Water magic discipline','Use water-based abilities safely without endangering friendly crews.'],
      ['Fleet careers and stewardship','Learn navigator, deck officer, rescue diver, and harbour command duties.']
    ],
    'Aerial Defence':[
      ['Flight discipline and safety','Maintain formation spacing, safe altitude, and clear flight procedures.'],
      ['Weather and airspace','Read wind, cloud, storm, and visibility conditions before takeoff.'],
      ['Aerial reconnaissance','Survey terrain from above and report verified observations.'],
      ['Dragon and airship formations','Coordinate riders, airships, escorts, and ground support.'],
      ['High-altitude survival','Manage exposure, equipment, stamina, and emergency descent.'],
      ['Sky rescue operations','Recover stranded travellers and assist damaged craft.'],
      ['Aerial tactics and evasion','Use altitude, visibility, and controlled manoeuvres responsibly.'],
      ['Landing zones and extraction','Secure landing areas and plan safe extraction routes.'],
      ['Signals and joint coordination','Communicate with ground and naval teams using shared signals.'],
      ['The skyward oath','Balance courage with restraint, teamwork, and protection of the realms.']
    ],
    'Concordant Vanguard Corps':[
      ['Joint-operations doctrine','Coordinate land, sea, and aerial teams under one mission objective.'],
      ['Strategic intelligence','Assess sources, verify reports, and protect sensitive information.'],
      ['Campaign history and lessons','Study historic operations without blindly repeating past tactics.'],
      ['Mission design and contingencies','Build objectives, fallback plans, and clear success conditions.'],
      ['Tactical decision-making','Choose proportionate responses as conditions change.'],
      ['Interbranch coordination','Resolve conflicting priorities and maintain shared situational awareness.'],
      ['Arcane threat analysis','Identify magical risks, countermeasures, and safe containment options.'],
      ['Crisis negotiation','Use communication and de-escalation to protect lives.'],
      ['Ethics and proportionality','Apply accountability, restraint, and civilian protection in complex operations.'],
      ['Command simulation','Demonstrate leadership, resource allocation, and disciplined judgement.']
    ]
  };

  const defaultV2=()=>({
    version:2,character:{name:'',branch:'Unassigned',kind:'Human',variant:'Hybrid',specialty:'Tactician',banner:{color:'Blue',insignia:'Dragon',pattern:'Chevron'}},
    corps:{practiceAttempts:0,practicePassed:false,latestPractice:null,officialAttempts:0,officialPassed:false,lockedOut:false},
    academy:{completed:[],graduated:false,required:false,examAttempts:0,approval:100,commander:'Assigned Commander',commanderStyle:'Balanced'},
    equipment:{selected:{Armor:null,Weapon:null,Tool:null},unlocked:[],upgrades:{},legacyItems:[]},
    collection:[],
    progression:{worldRank:1,completedMissions:[],completedRealms:[],characters:1,companions:[],activeCharacterSlot:1,characterSaves:{},power:10,baseByTier:{Easy:null,Medium:null,Hard:null},baseLevels:{Easy:1,Medium:1,Hard:1},materials:{wood:0,stone:0,essence:0},achievements:[],fieldTrial:null},
    events:{lastSeasonKey:'',lastEventKey:'',joinedEvent:null,seasonMissionIds:[],seasonRewardKeys:[],seasonRewards:[],legacyMigrationVersion:0},
    loadouts:[{name:'Field Loadout',items:{Armor:null,Weapon:null,Tool:null}}],
    lastUpdated:new Date().toISOString()
  });
  function load(){
    try{
      const main=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');
      const legacy=main.character||{},savedCharacter=main.version2?.character||{};
      const legacyCreatureMap={dragon:'Aetherwing Dragon',griffon:'Griffin',wolf:'Shadow Wolf',phoenix:'Celestial Phoenix',fox:'Celestial Fox',feline:'Manticore'};
      const legacySpecies=String(legacy.species||'').toLowerCase();
      const isCreature=legacy.kind==='Creature'||!!(legacySpecies&&legacySpecies!=='human');
      const legacyVariant=legacy.variant||legacy.humanVariant||legacyCreatureMap[legacySpecies]||defaultV2().character.variant;
      return {...defaultV2(),...(main.version2||{}),
        character:{...defaultV2().character,name:legacy.name||defaultV2().character.name,kind:isCreature?'Magical Creature':'Human',variant:legacyVariant,specialty:legacy.specialty||defaultV2().character.specialty,branch:legacy.branch||'Unassigned',...savedCharacter,banner:{...defaultV2().character.banner,...(legacy.banner||legacy.appearance?.banner||{}),...(savedCharacter.banner||{})}},
        corps:{...defaultV2().corps,...(main.version2?.corps||{})},
        academy:{...defaultV2().academy,...(main.version2?.academy||{})},
        equipment:{...defaultV2().equipment,...(main.version2?.equipment||{}),selected:{...defaultV2().equipment.selected,...(main.version2?.equipment?.selected||{})},upgrades:{...(main.version2?.equipment?.upgrades||{})},legacyItems:Array.isArray(main.version2?.equipment?.legacyItems)?main.version2.equipment.legacyItems:[]},
        progression:{...defaultV2().progression,...(main.version2?.progression||{}),activeCharacterSlot:Math.max(1,Math.min(3,Number(main.version2?.progression?.activeCharacterSlot)||1)),companions:Array.isArray(main.version2?.progression?.companions)?main.version2.progression.companions:[],characterSaves:main.version2?.progression?.characterSaves&&typeof main.version2.progression.characterSaves==='object'?main.version2.progression.characterSaves:{},baseByTier:{...defaultV2().progression.baseByTier,...(main.version2?.progression?.baseByTier||{})},baseLevels:{...defaultV2().progression.baseLevels,...(main.version2?.progression?.baseLevels||{})},materials:{...defaultV2().progression.materials,...(main.version2?.progression?.materials||{})},fieldTrial:main.version2?.progression?.fieldTrial||null},
        events:{
          ...defaultV2().events,
          ...(main.version2?.events||{}),
          seasonMissionIds:Array.isArray(main.version2?.events?.seasonMissionIds)?main.version2.events.seasonMissionIds:[],
          seasonRewardKeys:Array.isArray(main.version2?.events?.seasonRewardKeys)?main.version2.events.seasonRewardKeys:[],
          seasonRewards:Array.isArray(main.version2?.events?.seasonRewards)?main.version2.events.seasonRewards:[],
          legacyMigrationVersion:Math.max(0,Number(main.version2?.events?.legacyMigrationVersion)||0)
        },
        legacyItems:Array.isArray(main.version2?.legacyItems)?main.version2.legacyItems:(Array.isArray(main.inventory)?main.inventory:[]),
        collection:Array.isArray(main.version2?.collection)?main.version2.collection:[]
      };
    }catch{return defaultV2()}
  }
  let data=load(),tab=data.academy.required&&!data.academy.graduated?'academy':'character',bannerState=null,bannerLoading=false,lastQuestions=[],serverWorldState=null,explorationFieldState=null,sharedWorldState=null,gatheringState=null,seasonShopState=null,operationBoardState=null,holidayBoardState=null,activeWorldRoomSocket=null,worldRoomPlayers=new Map(),activeWorldRoomId=null,worldRoomReconnectAttempts=0,worldRoomReconnectTimer=null,pendingRewardRecoveryChecked=false;
  let serverCharacterRoster=null;
  let characterSnapshotTimer=null;
  function queueCharacterSnapshotSave(){
    if(!localStorage.getItem('gcSessionToken')||!serverCharacterRoster)return;
    clearTimeout(characterSnapshotTimer);
    characterSnapshotTimer=setTimeout(async()=>{
      const slot=Math.max(1,Math.min(3,Number(data.progression.activeCharacterSlot)||1));
      const identity=slot===1?data.character:(data.progression.companions||[]).find(item=>Number(item.slot)===slot);
      if(!identity)return;
      try{
        await v2Request('/api/v2/characters/active',{slot,currentSnapshot:{identity,equipment:data.equipment,loadouts:data.loadouts}},'PUT');
      }catch(error){console.warn('Character cloud snapshot will retry after the next save:',error.message)}
    },1000);
  }

  function migrateLegacyEquipment(){
    const mapped=data.equipment.legacyItems||[],known=new Set(mapped.map(item=>item.id));let changed=false;
    (data.legacyItems||[]).forEach((legacy,index)=>{
      const category=['Weapon','Armor','Tool'].includes(legacy?.type)?legacy.type:null;if(!category)return;
      const name=String(legacy.name||'Legacy '+category),slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const id='legacy-'+category.toLowerCase()+'-'+index+'-'+slug;if(known.has(id))return;
      const rawRarity=String(legacy.rarity||'Common'),rarityName=rawRarity==='Uncommon'?'Rare':(RARITIES.some(item=>item.name===rawRarity)?rawRarity:'Common');
      const rarity=RARITIES.find(item=>item.name===rarityName)||RARITIES[0],rarityIndex=RARITIES.indexOf(rarity);
      mapped.push({id,name,species:data.character.variant||'Hybrid',category,rarity:rarity.name,color:rarity.color,iconSeed:index+1,icon:legacy.icon||'✦',level:1,power:5+rarityIndex*4,defense:category==='Armor'?5+rarityIndex*4:0,crafting:[],legacy:true,description:String(legacy.desc||'Preserved from the earlier equipment inventory.')});
      if(!data.equipment.unlocked.includes(id))data.equipment.unlocked.push(id);known.add(id);changed=true;
    });
    data.equipment.legacyItems=mapped;
    if(changed)data.events.legacyMigrationVersion=Math.max(1,Number(data.events.legacyMigrationVersion)||0);
    return changed;
  }
  const legacyEquipmentMigrated=migrateLegacyEquipment();
  if(legacyEquipmentMigrated)window.gcV2RestoreLegacyInventory?.(data.legacyItems);
  function syncLegacyInventoryFromSave(){
    let incoming=[];
    try{
      const main=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');
      if(Array.isArray(main.inventory))incoming=main.inventory;
      else{
        const live=window.gcV2GetLegacyInventory?.();
        if(Array.isArray(live))incoming=live;
      }
    }catch{}
    if(!incoming.length)return false;
    window.gcV2RestoreLegacyInventory?.(incoming);
    const previous=JSON.stringify(data.legacyItems||[]);data.legacyItems=incoming;
    const migrated=migrateLegacyEquipment();
    return migrated||previous!==JSON.stringify(incoming);
  }
  function saveLegacyMigrationWithoutRender(){
    data.lastUpdated=new Date().toISOString();
    try{const main=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');main.version2=data;localStorage.setItem(SAVE_KEY,JSON.stringify(main))}catch{}
    if(typeof window.gcV2Save==='function')window.gcV2Save(data);
  }
  function persist(){
    data.lastUpdated=new Date().toISOString();
    try{
      const main=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');
      main.version2=data;
      localStorage.setItem(SAVE_KEY,JSON.stringify(main));
    }catch{}
    if(typeof window.gcV2Save==='function')window.gcV2Save(data);
    queueCharacterSnapshotSave();
    const status=$('gc-v2-save-status');if(status)status.textContent='Saved · '+new Date().toLocaleTimeString();
    render();
  }
  if(legacyEquipmentMigrated)persist();
  async function refreshServerCharacterRoster(){
    if(!localStorage.getItem('gcSessionToken'))return null;
    const state=await v2Request('/api/v2/characters');
    serverCharacterRoster=state;
    const roster=Array.isArray(state.roster)?state.roster:[];
    const primary=roster.find(item=>Number(item.slot)===1);
    if(primary)data.character={...data.character,name:primary.name||data.character.name,kind:primary.kind||data.character.kind,variant:primary.variant||data.character.variant,branch:primary.branch||data.character.branch,specialty:primary.specialty||data.character.specialty,banner:{...data.character.banner,...(primary.banner||{})}};
    data.progression.activeCharacterSlot=Number(state.activeSlot)||1;
    data.progression.characters=roster.length;
    data.progression.completedRealms=Array.isArray(state.unlocks?.completedRealms)?state.unlocks.completedRealms:[];
    data.progression.companions=roster.filter(item=>Number(item.slot)>1).map(item=>({...item,kind:item.kind||'Human',equipment:item.equipment||defaultV2().equipment,level:Number(item.level)||1,xp:Number(item.xp)||0,gear:item.gear||{}}));
    data.progression.characterSaves=Object.fromEntries(roster.map(item=>[String(item.slot),{identity:{slot:item.slot,name:item.name,kind:item.kind,variant:item.variant,branch:item.branch,specialty:item.specialty,job:item.job,banner:item.banner},equipment:item.equipment||{},loadouts:item.loadouts||[],savedAt:item.updatedAt||Date.now()}]));
    const active=roster.find(item=>Number(item.slot)===data.progression.activeCharacterSlot);
    if(active){
      data.equipment={...defaultV2().equipment,...(active.equipment||{}),selected:{...defaultV2().equipment.selected,...(active.equipment?.selected||{})}};
      data.loadouts=Array.isArray(active.loadouts)&&active.loadouts.length?active.loadouts:defaultV2().loadouts;
    }
    return state;
  }

  async function refreshServerWorldState(){
    if(!localStorage.getItem('gcSessionToken'))return null;
    try{
      if(!pendingRewardRecoveryChecked&&window.gcV2RecoverPendingMissionReward){pendingRewardRecoveryChecked=true;Promise.resolve().then(()=>window.gcV2RecoverPendingMissionReward()).catch(error=>{pendingRewardRecoveryChecked=false;console.warn('Pending mission reward recovery will retry later:',error.message)})}
      serverWorldState=await v2Request('/api/v2/world/state');
      try{await refreshServerCharacterRoster()}catch(error){console.warn('Account character roster could not be synchronized:',error.message)}
      const authoritativeRank=Number(serverWorldState?.progress?.worldRank);
      if(Number.isInteger(authoritativeRank)&&authoritativeRank>=1&&authoritativeRank<=60&&data.progression.worldRank!==authoritativeRank){data.progression.worldRank=authoritativeRank;persist()}
      let companionProgressChanged=false;
      for(const savedCompanion of (data.progression.companions||[])){
        const serverCompanion=(serverWorldState.companions||[]).find(item=>Number(item.slot)===Number(savedCompanion.slot));
        if(!serverCompanion)continue;
        if(Number(savedCompanion.xp||0)!==Number(serverCompanion.xp||0)||Number(savedCompanion.level||1)!==Number(serverCompanion.level||1)||JSON.stringify(savedCompanion.gear||{})!==JSON.stringify(serverCompanion.gear||{})){
          savedCompanion.xp=Number(serverCompanion.xp)||0;
          savedCompanion.level=Number(serverCompanion.level)||1;
          savedCompanion.gear=serverCompanion.gear||{};
          companionProgressChanged=true;
        }
      }
      if(companionProgressChanged)persist();
      try{let seasonStatus=await v2Request('/api/v2/world/season');const needsMonthlyClaim=seasonStatus.monthlyEventReward?.completed&&!seasonStatus.monthlyEventReward?.claimed;const needsFestivalClaim=seasonStatus.festival?.completed&&!seasonStatus.festival?.claimed;const recoveryMission=needsMonthlyClaim?seasonStatus.event?.missionId:seasonStatus.missionIds?.[0];if((needsMonthlyClaim||needsFestivalClaim)&&recoveryMission)seasonStatus=await v2Request('/api/v2/world/season',{missionId:recoveryMission,seasonKey:seasonStatus.seasonKey});applyServerSeasonStatus(seasonStatus);persist()}catch(error){console.warn('Server seasonal campaign status could not be synchronized:',error.message)}
      try{applySeasonShopStatus(await v2Request('/api/v2/world/season/shop'))}catch(error){console.warn('Seasonal shop ownership could not be synchronized:',error.message)}
      try{operationBoardState=await v2Request('/api/v2/world/operations');applyRecurringOperationsStatus(operationBoardState);persist()}catch(error){console.warn('Recurring operation progress could not be synchronized:',error.message)}
      try{holidayBoardState=await v2Request('/api/v2/world/holidays');data.collection=data.collection||[];for(const holiday of (holidayBoardState.holidays||[])){if(!holiday.claimed)continue;const key='holiday-'+holiday.key+'-'+holiday.id;if(!data.collection.some(item=>item.key===key))data.collection.push({key,name:holiday.reward?.name||holiday.title,type:'Annual Holiday Keepsake',rarity:'Epic',description:holiday.story,registeredAt:new Date(holiday.claimedAt||Date.now()).toISOString()})}persist()}catch(error){console.warn('Annual holiday progress could not be synchronized:',error.message)}
      // Keep legacy local materials intact until a dedicated migration is verified; the outpost UI spends only the server ledger.
      if(tab==='missions'||tab==='world'||tab==='equipment'||tab==='events'||tab==='companions'||tab==='achievements')render();
      return serverWorldState;
    }catch(error){console.warn('Server world state could not be synchronized:',error.message);return null}
  }
  function setTab(next){tab=next;render();if(next==='missions'||next==='world'||next==='equipment'||next==='events'||next==='companions'||next==='achievements')refreshServerWorldState();if(next==='exploration')refreshExplorationState();if(next==='shared')refreshSharedWorldState();if(next==='gathering')refreshGatheringState()}
  function realmTier(rank){return rank<=20?'Easy':rank<=40?'Medium':'Hard'}
  function serverSeasonKey(date=new Date()){
    const month=date.getUTCMonth(),year=date.getUTCFullYear(),season=month===11||month<=1?'winter':month<=4?'spring':month<=7?'summer':'autumn';
    return (month===11?year:month<=1?year-1:year)+'-'+season;
  }
  function seasonFor(date=new Date()){
    const m=date.getMonth();
    if(m===11||m<=1)return 'Winter';
    if(m<=4)return 'Spring';
    if(m<=7)return 'Summer';
    return 'Autumn';
  }
  function currentBackdrop(){
    const d=new Date();return d.getDate()<=15?'Branch backdrop':'Seasonal · '+seasonFor(d);
  }
  function makeExamMarkup(items,prefix){
    return '<form class="gc-v2-quiz" data-quiz="'+prefix+'">'+items.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+esc(q.q)+'</legend>'+q.a.map((a,j)=>'<label class="gc-v2-answer"><input type="radio" name="q'+i+'" value="'+j+'" required> '+esc(a)+'</label>').join('')+'</fieldset>').join('')+'<button class="button button-gold" type="submit">Submit answers</button><button class="button" type="button" data-exit-exam>Exit examination</button></form>';
  }
  async function refreshExplorationState(){
    if(!localStorage.getItem('gcSessionToken')){explorationFieldState={error:'Sign in to save discoveries and field camps.'};if(tab==='exploration')render();return null}
    try{explorationFieldState=await v2Request('/api/v3/exploration/field');if(tab==='exploration')render();return explorationFieldState}
    catch(error){explorationFieldState={error:error.message};if(tab==='exploration')render();return null}
  }
  async function refreshSharedWorldState(){
    if(!localStorage.getItem('gcSessionToken')){sharedWorldState={error:'Sign in to view the persistent shared realm simulation.'};if(tab==='shared')render();return null}
    try{sharedWorldState=await v2Request('/api/v3/world-state');if(tab==='shared')render();return sharedWorldState}
    catch(error){sharedWorldState={error:error.message};if(tab==='shared')render();return null}
  }
  async function refreshGatheringState(){
    if(!localStorage.getItem('gcSessionToken')){gatheringState={error:'Sign in to use account-saved gathering tools and materials.'};if(tab==='gathering')render();return null}
    try{gatheringState=await v2Request('/api/v3/gathering/state');if(tab==='gathering')render();return gatheringState}
    catch(error){gatheringState={error:error.message};if(tab==='gathering')render();return null}
  }
  function gatheringRequestId(){
    const raw=globalThis.crypto?.randomUUID?globalThis.crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    return 'gather-'+raw.replace(/[^A-Za-z0-9_-]/g,'').slice(0,64);
  }
  function renderGathering(){
    const state=gatheringState;
    if(!state||state.error)return '<article class="gc-v2-panel"><div class="eyebrow">GATHERING & TOOLS · SEVEN REALMS</div><h3>Resource expedition</h3><p class="muted">'+esc(state?.error||'Loading your tools, materials and current realm nodes…')+'</p><button class="button" type="button" id="v3-refresh-gathering">Refresh gathering state</button></article>';
    const gradeNames={common:'Common',uncommon:'Uncommon',rare:'Rare',epic:'Epic',legendary:'Legendary',supreme:'Supreme',special:'Special'};
    const costText=cost=>(cost||[]).map(item=>Number(item.quantity)+' '+esc(gradeNames[item.grade]||item.grade)+' '+esc(item.material)).join(' · ');
    const tools=(state.tools||[]).map(tool=>'<article class="gc-v2-panel"><div class="eyebrow">'+esc(tool.tool_type.replace(/-/g,' '))+' · '+Number(tool.rarity)+'★</div><h4>'+esc(tool.tool_type==='skinning-knife'?'Skinning Knife':tool.tool_type.charAt(0).toUpperCase()+tool.tool_type.slice(1))+'</h4><div class="gc-v2-achievement"><span>Durability</span><strong>'+Number(tool.durability)+' / '+Number(tool.max_durability)+'</strong></div><p class="muted">Rarity determines the highest material grade this tool can recover. Each successful harvest uses one durability.</p><div class="gc-v2-actions"><button class="button button-gold" type="button" data-gather-operation="upgrade" data-gather-tool-id="'+esc(tool.id)+'" '+(!tool.upgradeCost||Number(tool.durability)<1?'disabled':'')+'>Upgrade · '+(tool.upgradeCost?costText(tool.upgradeCost):'Maximum rarity')+'</button><button class="button" type="button" data-gather-operation="repair" data-gather-tool-id="'+esc(tool.id)+'" '+(Number(tool.durability)>=Number(tool.max_durability)?'disabled':'')+'>Repair · '+costText(tool.repairCost)+'</button></div><p class="gc-v2-note" data-gather-tool-status="'+esc(tool.id)+'" aria-live="polite"></p></article>').join('');
    const nodes=(state.nodes||[]).map(node=>{
      const compatible=(state.tools||[]).filter(tool=>tool.tool_type===node.tool&&Number(tool.rarity)>=Number(node.minimumRarity)&&Number(tool.durability)>0);
      const ecology=node.ecology||{stock:0,maxStock:10};
      const options=compatible.map(tool=>'<option value="'+esc(tool.id)+'">'+esc(tool.tool_type.replace(/-/g,' '))+' · '+Number(tool.rarity)+'★ · '+Number(tool.durability)+' durability</option>').join('');
      const available=compatible.length>0&&Number(ecology.stock)>=Number(node.amount);
      const regen=ecology.nextRegenAt?' · next replenishment '+new Date(ecology.nextRegenAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'';
      return '<article class="gc-v2-panel"><div class="eyebrow">'+esc(node.realm.toUpperCase())+' · '+esc(gradeNames[node.grade]||node.grade)+' resource</div><h4>'+esc(node.name)+'</h4><p class="muted">'+esc(node.requiredTool)+' · requires '+Number(node.minimumRarity)+'★ · yields '+Number(node.amount)+' '+esc(node.material)+'</p><div class="gc-v2-achievement"><span>Shared node stock</span><strong>'+Number(ecology.stock)+' / '+Number(ecology.maxStock)+'</strong></div><p class="muted">Shared stock regenerates over time; each account also has a personal node cooldown.'+regen+'</p><label>Choose tool<select data-gather-tool="'+esc(node.id)+'" '+(compatible.length?'':'disabled')+'>'+options+'</select></label><button class="button button-gold" type="button" data-gather-harvest="'+esc(node.id)+'" '+(available?'':'disabled')+'>Harvest resource</button><p class="gc-v2-note" data-gather-node-status="'+esc(node.id)+'" aria-live="polite">'+(compatible.length?'':'You need a repaired '+esc(node.requiredTool)+' of at least '+Number(node.minimumRarity)+'★.')+'</p></article>';
    }).join('');
    const materials=(state.materials||[]).map(item=>'<div class="gc-v2-achievement"><span>'+esc(gradeNames[item.grade]||item.grade)+' '+esc(item.material_id)+'</span><strong>'+Number(item.quantity)+'</strong></div>').join('')||'<p class="muted">No gathered materials yet. Visit a resource site to begin.</p>';
    const realmNames={aether:'Aetherion Crown',verdant:'Verdant Reach',pyra:'Pyraxis Dominion',tide:'Tidemarch Expanse',sky:'Skyrend Heights',umbra:'Umbral Veil',frost:'Frostbound Marches'};
    return '<div class="gc-v2-stats"><div><strong>'+esc(realmNames[state.realmId]||state.realmId)+'</strong><span>Current gathering realm</span></div><div><strong>'+(state.tools||[]).length+'</strong><span>Owned gathering tools</span></div><div><strong>'+(state.nodes||[]).length+'</strong><span>Local resource sites</span></div></div><article class="gc-v2-panel"><div class="eyebrow">MATERIAL STORES</div><h3>Gathered resources</h3><p class="muted">Materials are account-owned and feed into crafting, repairs, upgrades and other progression systems.</p><div class="gc-v2-grid">'+materials+'</div></article><h3>Tool inventory and progression</h3><p class="muted">Five tool families cover wood, ore and crystal, roots, herbs and fibre, and creature hides. Upgrade costs rise with the current star tier; tools can reach seven stars.</p><div class="gc-v2-grid">'+tools+'</div><h3>Resource sites · '+esc(realmNames[state.realmId]||state.realmId)+'</h3><div class="gc-v2-grid">'+nodes+'</div><button class="button" type="button" id="v3-refresh-gathering">Refresh gathering state</button>';
  }
  function renderSharedWorld(){
    const world=sharedWorldState;
    if(!world||world.error)return '<article class="gc-v2-panel"><div class="eyebrow">SEVEN REALMS · SHARED WORLD</div><h3>Realm conditions and consequences</h3><p class="muted">'+esc(world?.error||'Loading the persistent realm simulation…')+'</p><button class="button" type="button" id="v3-refresh-shared-world">Refresh shared world</button></article>';
    const names={aether:'Aetherion Crown',verdant:'Verdant Reach',pyra:'Pyraxis Dominion',tide:'Tidemarch Expanse',sky:'Skyrend Heights',umbra:'Umbral Veil',frost:'Frostbound Marches'};
    const metricLabels=[['stability','Stability'],['militaryReadiness','Military readiness'],['economy','Economy'],['supplies','Supplies'],['morale','Morale'],['threat','Threat'],['environment','Environment']];
    const cards=(world.realms||[]).map(realm=>'<article class="gc-v2-panel"><div class="eyebrow">'+esc(names[realm.realmId]||realm.realmId)+' · '+esc(realm.control||'neutral')+' control</div><h4>'+esc(realm.settlement?.name||'Realm settlement')+'</h4><div class="gc-v2-stats"><div><strong>'+Number(realm.influence?.light||0)+'</strong><span>Light influence</span></div><div><strong>'+Number(realm.influence?.dark||0)+'</strong><span>Dark influence</span></div></div><div class="gc-v2-achievement"><span>Settlement stability</span><strong>'+Number(realm.settlement?.stability||0)+'/100</strong></div><div class="gc-v2-achievement"><span>Settlement supplies</span><strong>'+Number(realm.settlement?.supplies||0)+'/100</strong></div><div class="gc-v2-achievement"><span>Settlement defence</span><strong>'+Number(realm.settlement?.defence||0)+'/100</strong></div><div class="gc-v2-achievement"><span>Settlement environment</span><strong>'+Number(realm.settlement?.environment||0)+'/100</strong></div><div class="gc-v2-grid">'+metricLabels.map(([key,label])=>'<div class="gc-v2-achievement"><span>'+esc(label)+'</span><strong>'+Number(realm.metrics?.[key]||0)+'/100</strong></div>').join('')+'</div></article>').join('');
    const current=(world.realms||[]).find(realm=>realm.realmId===world.currentRealm);
    const operationOptions=[['supply','Supply convoy','2 wood · 1 stone'],['defence','Defensive deployment','2 stone · 1 essence'],['restoration','Realm restoration','2 wood · 2 essence'],['reconnaissance','Reconnaissance sweep','1 essence']];
    const operationReady=Boolean(world.eligibleMissionId)&&['light','dark'].includes(world.campaign);
    return '<article class="gc-v2-panel"><div class="eyebrow">PERSISTENT SHARED WORLD</div><h3>'+esc(names[world.currentRealm]||world.currentRealm)+' · '+esc(world.campaign||'Campaign unavailable')+' campaign</h3><p>Realm conditions drift gradually while time passes. Verified operations change shared supplies, readiness, stability, morale, threat and environment. Campaign influence is shared by all players and can move a realm from neutral to contested or controlled.</p><div class="gc-v2-stats"><div><strong>'+Number(current?.influence?.light||0)+'</strong><span>Light influence</span></div><div><strong>'+Number(current?.influence?.dark||0)+'</strong><span>Dark influence</span></div><div><strong>'+esc(current?.control||'neutral')+'</strong><span>Realm control</span></div></div><h4>Order a realm operation</h4><p class="muted">'+(operationReady?'Your latest verified mission in this realm can authorize one operation. Each operation can be claimed only once per mission and operation type.':'Complete and claim a mission in your current realm to unlock an operation.')+'</p><form id="v3-realm-operation-form"><label>Operation<select name="operationType">'+operationOptions.map(([id,label,cost])=>'<option value="'+id+'">'+label+' — '+cost+'</option>').join('')+'</select></label><button class="button button-gold" type="submit" '+(operationReady?'':'disabled')+'>Commit realm operation</button><p class="gc-v2-note" id="v3-realm-operation-status" aria-live="polite"></p></form></article><div class="gc-v2-grid">'+cards+'</div><button class="button" type="button" id="v3-refresh-shared-world">Refresh shared world</button>';
  }
  function renderExploration(){
    const field=explorationFieldState;
    if(!field||field.error)return '<article class="gc-v2-panel"><div class="eyebrow">FIELD JOURNAL · SEVEN REALMS</div><h3>Exploration and archaeology</h3><p class="muted">'+esc(field?.error||'Loading your current realm and hidden sites…')+'</p><button class="button" type="button" id="v3-refresh-exploration">Refresh field journal</button></article>';
    const realmNames={aether:'Aetherion Crown',verdant:'Verdant Reach',pyra:'Pyraxis Dominion',tide:'Tidemarch Expanse',sky:'Skyrend Heights',umbra:'Umbral Veil',frost:'Frostbound Marches'};
    const sites=(field.sites||[]).map(site=>'<article class="gc-v2-panel"><div class="eyebrow">'+esc(site.type)+' · '+esc(realmNames[site.realm]||site.realm)+'</div><h4>'+esc(site.name)+'</h4><p>'+esc(site.clue)+'</p><p class="muted">'+esc(site.puzzle)+'</p>'+(site.discovered?'<strong class="gc-v2-note">Recorded in your archaeology codex</strong>':'<form data-archaeology-form="'+esc(site.id)+'"><label>Answer<input name="answer" maxlength="48" autocomplete="off" required placeholder="Enter your answer"></label><button class="button button-gold" type="submit">Solve clue and excavate</button><small class="gc-v2-note">A verified mission in this realm is required. Correct discoveries award materials and one World Skill Point.</small><p class="gc-v2-note" data-archaeology-status aria-live="polite"></p></form>')+'</article>').join('');
    const camp=field.campInCurrentRealm;
    const campCard='<article class="gc-v2-panel"><div class="eyebrow">FIELD CAMP</div><h4>'+(camp?'Camp established · Level '+camp.level:'No camp established')+'</h4><p class="muted">Field camps are persistent staging points recorded to your account. Establishing costs 15 wood and 10 stone. Upgrades cost 10 wood and 12 stone per current level; maximum level 3.</p><button class="button" type="button" data-camp-operation="'+(camp?'upgrade':'establish')+'" '+(camp&&Number(camp.level)>=3?'disabled':'')+'>'+(camp?(Number(camp.level)>=3?'Maximum camp level reached':'Upgrade camp'):'Establish field camp')+'</button></article>';
    const routes=(field.routes||[]).map(route=>'<div class="gc-v2-achievement"><span>⌁</span><div><strong>'+esc(route.name)+'</strong><small>'+esc(realmNames[route.from]||route.from)+' → '+esc(realmNames[route.to]||route.to)+'</small></div><em>Mapped route</em></div>').join('')||'<p class="muted">No authored routes connect this location yet.</p>';
    return '<div class="gc-v2-stats"><div><strong>'+Number(field.archaeology?.discovered||0)+'/14</strong><span>Hidden sites recorded</span></div><div><strong>'+esc(realmNames[field.currentRealm]||field.currentRealm)+'</strong><span>Current realm</span></div><div><strong>'+(camp?'Level '+camp.level:'Not established')+'</strong><span>Local field camp</span></div></div><div class="gc-v2-grid"><article class="gc-v2-panel"><div class="eyebrow">ARCHAEOLOGY CODEX</div><h3>Hidden sites</h3><p class="muted">Investigate clues, solve the site puzzle, and excavate discoveries. Answers are checked by the account server and are not revealed in the site catalogue.</p>'+sites+'</article>'+campCard+'<article class="gc-v2-panel"><div class="eyebrow">ROUTE PLANNER</div><h3>Known expedition routes</h3><p class="muted">These are mapped connections from your current realm. Vehicle-based travel remains managed through the Transport system.</p>'+routes+'</article></div>';
  }
  function renderCharacter(){
    const c=data.character;
    const bannerPatterns=[...new Set([...PATTERNS,...(data.events.seasonalBannerFlourishes||[]).map(item=>item.name)])];
    return '<div class="gc-v2-grid"><article class="gc-v2-panel"><div class="eyebrow">PLAYER IDENTITY</div><h3>Create your character</h3><p class="muted">This dedicated character workshop stores your Version 2 identity separately from your existing profile.</p><label>Character name<input id="v2-name" maxlength="24" value="'+esc(c.name)+'" placeholder="Enter a character name"></label><label>Character family<select id="v2-kind"><option '+(c.kind==='Human'?'selected':'')+'>Human</option><option '+(c.kind==='Magical Creature'?'selected':'')+'>Magical Creature</option></select></label><label>Human variant<select id="v2-human">'+HUMAN.map(x=>'<option '+(c.kind==='Human'&&c.variant===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Magical creature<select id="v2-creature">'+CREATURES.map(x=>'<option '+(c.kind==='Magical Creature'&&c.variant===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Specialty<select id="v2-specialty">'+SPECIALTIES.map(x=>'<option '+(c.specialty===x[0]?'selected':'')+'>'+x[0]+'</option>').join('')+'</select></label><div class="gc-v2-actions"><button class="button button-gold" id="v2-save-character" type="button">Save character</button></div></article><article class="gc-v2-panel"><div class="eyebrow">PERSONAL BANNER</div><h3>Your field standard</h3><p class="muted">The banner is designed to represent your character throughout the game.</p><div class="gc-v2-banner" id="v2-banner-preview" style="--banner:'+esc(BANNER_COLORS.find(x=>x[0]===c.banner.color)?.[1]||'#3475bd')+'"><span>'+esc(c.banner.insignia==='Dragon'?'♜':c.banner.insignia==='Star'?'✦':c.banner.insignia==='Crown'?'♛':c.banner.insignia==='Oak'?'❧':'✺')+'</span><small>'+esc(c.banner.pattern)+'</small></div><label>Banner color<select id="v2-banner-color">'+BANNER_COLORS.map(x=>'<option '+(c.banner.color===x[0]?'selected':'')+'>'+x[0]+'</option>').join('')+'</select></label><label>Insignia<select id="v2-banner-insignia">'+INSIGNIA.map(x=>'<option '+(c.banner.insignia===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Banner pattern<select id="v2-banner-pattern">'+bannerPatterns.map(x=>'<option '+(c.banner.pattern===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><p class="gc-v2-note">The banner preview updates when you save your identity.</p></article></div><article class="gc-v2-panel"><div class="eyebrow">COMPANION ROSTER</div><h3>Additional characters</h3><p class="muted">Your second character unlocks after completing all 20 campaign missions in each of the seven realms. Your third character unlocks at world rank 60 after the second character is unlocked. Each keeps a separate cloud-saved identity, equipment and loadout.</p><div class="gc-v2-stats"><div><strong>'+data.progression.characters+'/3</strong><span>Characters unlocked</span></div><div><strong>'+data.progression.completedRealms.length+'/7</strong><span>Realms completed</span></div></div><div class="gc-v2-actions"><button class="button" id="v2-unlock-second" '+(data.progression.completedRealms.length<7||data.progression.characters>=2?'disabled':'')+'>Unlock second character</button><button class="button" id="v2-unlock-third" '+(data.progression.worldRank<60||data.progression.characters<2||data.progression.characters>=3?'disabled':'')+'>Unlock final character</button></div>'+'<div class="gc-v2-active-roster"><h4>Choose your active character</h4><p class="muted">Switch between unlocked characters before entering a field mission. Each keeps its own identity, role and level record.</p><div class="gc-v2-roster-card '+(Number(data.progression.activeCharacterSlot||1)===1?'active':'')+'"><div><strong>'+esc(data.character.name||'Main Commander')+'</strong><small>'+esc(data.character.variant)+' · Commander · Level 1</small></div><button class="button" type="button" data-active-character="1" '+(Number(data.progression.activeCharacterSlot||1)===1?'disabled':'')+'>'+(Number(data.progression.activeCharacterSlot||1)===1?'Active':'Select')+'</button></div>'+(data.progression.companions||[]).map(x=>'<div class="gc-v2-roster-card '+(Number(data.progression.activeCharacterSlot)===Number(x.slot)?'active':'')+'"><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.variant)+' · '+esc(x.job)+' · Level '+Number(x.level||1)+' · '+Number(x.xp||0)+' XP · '+esc(((V2_JOB_MOVES[Object.keys(V2_JOB_MOVES).find(key=>key.toLowerCase()===String(x.job||'').toLowerCase())]||V2_JOB_MOVES.Commander).moves).join(' / '))+'</small></div><button class="button" type="button" data-active-character="'+Number(x.slot)+'" '+(Number(data.progression.activeCharacterSlot)===Number(x.slot)?'disabled':'')+'>'+(Number(data.progression.activeCharacterSlot)===Number(x.slot)?'Active':'Select')+'</button></div>').join('')+'</div>'+'</article><article class="gc-v2-panel gc-v2-summary"><div class="eyebrow">SPECIALTY PATHS</div><div class="gc-v2-specialties">'+SPECIALTIES.map(x=>'<div><strong>'+esc(x[0])+'</strong><p>'+esc(x[1])+'</p></div>').join('')+'</div></article>';
  }
  function renderCorps(){
    const x=data.corps;
    return '<div class="gc-v2-panel"><div class="eyebrow">SELECTIVE BRANCH · CONCORDANT VANGUARD CORPS</div><h3>Qualification pathway</h3><p class="muted">The Corps is deliberately separate from ordinary branch selection. Pass at least one practice examination before the official examination unlocks.</p><div class="gc-v2-stats"><div><strong>'+x.practiceAttempts+'/3</strong><span>Practice attempts</span></div><div><strong>'+x.officialAttempts+'/2</strong><span>Official attempts</span></div><div><strong>'+ (x.practicePassed?'Passed':'Not passed')+'</strong><span>Practice requirement</span></div><div><strong>'+ (x.officialPassed?'Qualified':x.lockedOut?'Closed':'Pending')+'</strong><span>Official result</span></div></div><p class="gc-v2-note">'+(x.lockedOut?'Your two official attempts have been used. The Corps pathway is closed for this character.':x.officialPassed?'You have qualified for the Concordant Vanguard Corps.':!x.practicePassed?'Pass a practice test to unlock the official examination.':'The official examination is available. You need at least 90%.')+'</p><div class="gc-v2-actions"><button class="button" id="v2-practice" '+(x.practiceAttempts>=3?'disabled':'')+'>Take practice test</button><button class="button button-gold" id="v2-official" '+(!x.practicePassed||x.officialPassed||x.lockedOut||x.officialAttempts>=2?'disabled':'')+'>Take official exam</button></div><div id="v2-exam-area"></div>'+(x.officialPassed?'<button class="button button-gold" id="v2-join-vanguard">Join the Concordant Vanguard Corps</button>':'')+(x.latestPractice?.incorrect?.length?'<details class="gc-v2-review" open><summary>Review latest practice mistakes</summary>'+x.latestPractice.incorrect.map(q=>'<p><strong>'+esc(q.q)+'</strong><br><span class="muted">Correct answer: '+esc(q.a[q.c])+'</span><br>'+esc(q.why)+'</p>').join('')+'</details>':'')+'</div>';
  }
  function renderAcademy(){
    const a=data.academy;
    const academyNames={'Terrafort Legion':'Terrafort War College','Naval Defence':'Maritime Defence Academy','Aerial Defence':'Skyward Defence Academy','Concordant Vanguard Corps':'Vanguard Strategic Institute'};
    const academyStyles={'Terrafort Legion':'Field drills, formations, fortification exercises, and practical command simulations.','Naval Defence':'Navigation labs, fleet exercises, maritime rescue drills, and coastal defence scenarios.','Aerial Defence':'Flight simulations, aerial reconnaissance, weather reading, and coordinated sky patrols.','Concordant Vanguard Corps':'Strategic simulations, intelligence analysis, joint operations, and ethical decision exercises.'};
    const academyTitle=academyNames[data.character.branch]||'Branch Academy';
    const teachingStyle=academyStyles[data.character.branch]||'Branch-specific instruction and field exercises.';
    const lessons=ACADEMY_CURRICULA[data.character.branch]||ACADEMY_LESSONS;
    const commanderGuidance={Friendly:'Your commander offers encouragement and additional guidance while expecting steady improvement.',Balanced:'Your commander gives measured feedback and expects you to learn from each result.',Strict:'Your commander expects disciplined preparation and a clear improvement plan.',Demanding:'Your commander expects exceptional preparation and will closely review your next performance.'};
    return '<div class="gc-v2-panel"><div class="eyebrow">BRANCH ACADEMY</div><h3>'+(a.graduated?'Academy graduate':esc(academyTitle))+'</h3><p class="muted">Commander: '+esc(a.commander)+'. Complete the lessons before attempting graduation. Your commander’s temperament shapes their guidance and relationship responses.</p><p class="gc-v2-note"><strong>Teaching style:</strong> '+esc(teachingStyle)+'</p><div class="gc-v2-approval"><div><strong>Commander approval</strong><span>'+a.approval+'%</span></div><div class="gc-v2-approval-track"><i style="width:'+a.approval+'%"></i></div></div><div class="gc-v2-stats"><div><strong>'+a.completed.length+'/10</strong><span>Lessons completed</span></div><div><strong>'+a.approval+'%</strong><span>Commander approval</span></div><div><strong>'+a.examAttempts+'</strong><span>Graduation attempts</span></div><div><strong>'+(a.graduated?'Graduated':'In training')+'</strong><span>Academy status</span></div></div><p class="gc-v2-note"><strong>Commander style:</strong> '+esc(a.commanderStyle)+'. '+esc(commanderGuidance[a.commanderStyle]||commanderGuidance.Balanced)+'</p><div class="gc-v2-lessons">'+lessons.map((x,i)=>'<label class="gc-v2-lesson"><input type="checkbox" data-lesson="'+i+'" '+(a.completed.includes(i)?'checked':'')+'><span><strong>'+esc(x[0])+'</strong><small>'+esc(x[1])+'</small></span></label>').join('')+'</div><div class="gc-v2-actions"><button class="button button-gold" id="v2-academy-exam" '+(a.completed.length<10||a.graduated?'disabled':'')+'>Take graduation examination</button></div><div id="v2-academy-exam-area"></div><p class="gc-v2-note">Passing requires 80%. A failed attempt reduces commander approval by 10 percentage points. Passing grants your first branch promotion.</p></div>';
  }
  function itemName(type,rarity,index,species){
    const a=['Dawn','Elder','Storm','Warden','Moon','Ember','Verdant','Astral','Runic','Oathbound','Frost','Shadow','Crown','Whisper','Sunfire','Deep'];
    const b=type==='Armor'?['Aegis','Mantle','Cuirass','Vestment','Ward','Harness']:type==='Weapon'?['Blade','Spear','Longbow','Staff','Glaive','Fang']:['Kit','Focus','Compass','Satchel','Gauntlet','Relic'];
    return species.split(' ')[0]+' '+a[index%a.length]+' '+b[Math.floor(index/3)%b.length]+' '+rarity+' '+(index+1);
  }
  function generateGear(species,category){
    const out=[];let index=0;
    for(const r of RARITIES)for(let i=0;i<r.count;i++){
      const stat=Math.round((index+1)*r.mult*3);
      out.push({id:[species,category,r.name,index].join('-').toLowerCase().replace(/[^a-z0-9-]/g,''),name:itemName(category,r.name,i,species),species,category,rarity:r.name,color:r.color,iconSeed:index+1,icon:category==='Armor'?'🛡️':category==='Weapon'?'⚔️':'🧭',level:Math.max(1,Math.ceil((index+1)/2)),power:stat,defense:category==='Armor'?stat:Math.floor(stat*.25),crafting:[{material:'wood',quantity:1+Math.floor(index/18)},{material:'stone',quantity:1+Math.floor(index/24)},{material:'essence',quantity:Math.max(0,RARITIES.indexOf(r)-1)}]});
      index++;
    }
    return out;
  }
  function gearIconMarkup(item){
    if(!item)return '';
    const seed=item.iconSeed||1,symbols=['✦','✧','◆','◈','✺','✥','✪','✵','✶','✹'];
    const mark=symbols[(seed-1)%symbols.length];
    const shape=item.category==='Armor'
      ? '<path d="M32 5 52 14v17c0 12-8 22-20 28C20 53 12 43 12 31V14z"/>'
      : item.category==='Weapon'
        ? '<path d="m32 4 7 8-4 4 14 14-7 7-14-14-4 4-8-8zM28 29l7 7-14 14-7-7z"/>'
        : '<circle cx="32" cy="30" r="22"/><path d="M32 11v38M13 30h38M32 21l7 9-7 9-7-9z"/>';
    return '<span class="gc-v2-gear-icon" style="--gear-rarity:'+item.color+'"><svg viewBox="0 0 64 64" role="img" aria-label="'+esc(item.name)+' icon">'+shape+'<text x="32" y="36" text-anchor="middle">'+mark+'</text><text x="32" y="60" text-anchor="middle">'+String(seed).padStart(3,'0')+'</text></svg></span>';
  }
  function renderEquipment(){
    if(syncLegacyInventoryFromSave())saveLegacyMigrationWithoutRender();
    ensureStarterGear();
    const species=data.character.variant||'Hybrid',selected=data.equipment.selected;
    const cards=CATEGORIES.map(cat=>{
      const all=[...(data.equipment.legacyItems||[]).filter(item=>item.category===cat),...generateGear(species,cat)];
      const available=all.filter(x=>data.progression.worldRank>=x.level||x.rarity==='Common');
      let equipped=selected[cat],item=all.find(x=>x.id===equipped);
      if(!item&&all.length){item=all[0];equipped=item.id;data.equipment.selected[cat]=item.id;if(!data.equipment.unlocked.includes(item.id))data.equipment.unlocked.push(item.id);}
      const upgradeLevel=item?(data.equipment.upgrades?.[item.id]||0):0;
      const upgradeCost=item?{wood:2+upgradeLevel,stone:1+Math.floor(upgradeLevel/2),essence:upgradeLevel>=3?1+Math.floor((upgradeLevel-3)/2):0}:{wood:0,stone:0,essence:0};
      const canUpgrade=item&&upgradeLevel<10&&Object.entries(upgradeCost).every(([key,value])=>(data.progression.materials[key]||0)>=value);
      const details=item?'<div class="gc-v2-gear-detail">'+gearIconMarkup(item)+'<div><h3>'+esc(item.name)+'</h3><p>'+esc(item.rarity)+' · Required rank '+item.level+' · Power '+Math.round(item.power*(1+upgradeLevel*.15))+' · Defense '+Math.round(item.defense*(1+upgradeLevel*.15))+'</p><small>Upgrade level '+upgradeLevel+'/10 · Recipe: '+item.crafting.map(x=>x.quantity+' '+x.material).join(' · ')+'</small></div></div>':'<h3>Not equipped</h3>';
      const upgradeAction=item?'<div class="gc-v2-upgrade-action"><button class="button" data-upgrade="'+esc(item.id)+'" data-category="'+cat+'" '+(canUpgrade?'':'disabled')+'>'+(upgradeLevel>=10?'Maximum upgrade reached':'Upgrade equipment · '+upgradeLevel+'/10')+'</button><small>Upgrade cost: '+Object.entries(upgradeCost).filter(([,value])=>value>0).map(([key,value])=>value+' '+key).join(' · ')+'</small></div>':'';
      return '<article class="gc-v2-panel"><div class="eyebrow">'+esc(cat.toUpperCase())+' · '+all.length+' CATALOGUE ENTRIES</div>'+details+upgradeAction+'<p class="muted">Compatible with '+esc(species)+'. Equipment unlocks progressively by world rank.</p><label>Choose '+esc(cat)+'<select data-gear="'+cat+'"><option value="">Unequipped</option>'+available.map(x=>'<option value="'+esc(x.id)+'" '+(equipped===x.id?'selected':'')+'>'+esc(x.name)+' · '+x.rarity+' · Power '+x.power+(data.equipment.unlocked.includes(x.id)?' · Owned':' · Craft required')+'</option>').join('')+'</select></label><div class="gc-v2-rarity-list">'+RARITIES.map(r=>'<span style="--rarity:'+r.color+'">'+r.name+': '+r.count+'</span>').join('')+'</div></article>';
    }).join('');
    const power=calculatePower();
    const ledger=serverWorldState?.resources||{wood:0,stone:0,essence:0},owned=serverWorldState?.equipment||[],highestBaseLevel=Math.max(0,...(serverWorldState?.bases||[]).map(base=>Number(base.level)||0));
    const serverCraft='<div class="gc-v2-panel gc-v2-server-crafting"><div class="eyebrow">SECURE ACCOUNT INVENTORY</div><h3>Server-owned crafting</h3><p class="muted">Every recipe is validated against your authenticated account ledger and its required workshop level. Owned items are recorded by the Worker, not just in this browser.</p><p class="gc-v2-note">Server materials · Wood '+ledger.wood+' · Stone '+ledger.stone+' · Essence '+ledger.essence+'</p><div class="gc-v2-grid">'+SERVER_RECIPES.map(recipe=>{const requiredLevel=Number(recipe.minBaseLevel)||3,facilityReady=highestBaseLevel>=requiredLevel;return '<article class="gc-v2-panel"><strong>'+esc(recipe.name)+'</strong><p class="muted">'+esc(recipe.slot)+' · Power '+recipe.power+'</p><small>Requires outpost level '+requiredLevel+' · Cost: '+recipe.wood+' wood · '+recipe.stone+' stone · '+recipe.essence+' essence</small><button class="button" data-server-craft="'+recipe.id+'" '+(!facilityReady||recipe.wood>ledger.wood||recipe.stone>ledger.stone||recipe.essence>ledger.essence?'disabled':'')+'>Craft on server</button></article>'}).join('')+'</div><p class="gc-v2-note">Server-owned items: '+(owned.length?owned.map(item=>esc(SERVER_RECIPES.find(x=>x.id===item.recipe_id)?.name||item.recipe_id)).join(' · '):'No server-crafted equipment yet')+'</p></div>';
    const inventory=serverWorldState?.items||[];
    const consumables='<div class="gc-v2-panel"><div class="eyebrow">FIELD SUPPLIES · ACCOUNT INVENTORY</div><h3>Consumables</h3><p class="muted">Crafting and use are recorded by your secure account inventory. During a field mission press H for a tonic, J for a ward draught, or K for an arcane surge.</p>'+SERVER_CONSUMABLES.map(item=>{const stack=inventory.find(x=>x.item_id===item.id)?.quantity||0;return '<article class="gc-v2-panel"><strong>'+esc(item.name)+'</strong><p class="muted">'+esc(item.description)+' · Owned: '+stack+'</p><small>Cost: '+item.wood+' wood · '+item.stone+' stone · '+item.essence+' essence · Field key: '+item.control+'</small><button class="button" data-consumable-craft="'+item.id+'" '+(item.wood>ledger.wood||item.stone>ledger.stone||item.essence>ledger.essence?'disabled':'')+'>Craft item</button></article>'}).join('')+'</div>';
    const legacyArchive=(data.legacyItems||[]).map((item,index)=>({item,index})).filter(entry=>!['Weapon','Armor','Tool'].includes(entry.item?.type));
    const legacyArchiveMarkup=legacyArchive.length?'<div class="gc-v2-panel gc-v2-legacy-inventory"><div class="eyebrow">MIGRATED LEGACY STORES</div><h3>Recovered supplies and keepsakes</h3><p class="muted">Consumables can now be used from this screen; quest objects, relics and collectibles can be registered in your Concordance Codex. Original records are retained until an action succeeds.</p>'+legacyArchive.map(({item,index})=>{
      const type=String(item?.type||'Item'),consumable=type.toLowerCase()==='consumable',key=[item?.name,type].join('|'),registered=(data.collection||[]).some(entry=>entry.key===key);
      return '<article class="gc-v2-legacy-item"><div><strong>'+esc(item?.name||'Legacy item')+'</strong><small>'+esc(type)+' · '+esc(item?.rarity||'Unrated')+(Number(item?.quantity)>1?' · ×'+Number(item.quantity):'')+'</small><p class="muted">'+esc(item?.desc||item?.description||'Preserved from your earlier inventory.')+'</p></div>'+(consumable?'<button class="button" type="button" data-legacy-use="'+index+'">Use supply</button>':'<button class="button" type="button" data-legacy-register="'+index+'" '+(registered?'disabled':'')+'>'+(registered?'In Codex':'Register in Codex')+'</button>')+'</article>';
    }).join('')+'<p class="gc-v2-note">Codex records: '+(data.collection||[]).length+'</p></div>':'';
    return '<div class="gc-v2-stats"><div><strong>'+power.toLocaleString()+'</strong><span>Equipment power</span></div><div><strong>10T</strong><span>Account power ceiling</span></div><div><strong>'+species+'</strong><span>Compatibility type</span></div></div><div class="gc-v2-grid">'+cards+'</div>'+serverCraft+consumables+legacyArchiveMarkup+'<div class="gc-v2-panel"><h3>Legacy equipment catalogue preview</h3><p class="muted">The generated catalogue remains a local preview. Only items shown in the secure account inventory above are currently recorded as server-owned equipment.</p></div>';
  }

  function renderCompanions(){
    const roster=data.progression.companions||[],serverRoster=serverWorldState?.companions||[];
    if(!localStorage.getItem('gcSessionToken'))return '<article class="gc-v2-panel"><h3>Companion workshop</h3><p class="muted">Sign in to manage account-backed companion equipment and training.</p></article>';
    const ledger=serverWorldState?.resources||{wood:0,stone:0,essence:0};
    const bases=serverWorldState?.bases||[],facilityLevel=Math.max(0,...bases.map(base=>Number(base.level)||0));
    const facilityProfile=facilityLevel>=8?{name:'Concordant Sanctuary',xp:75,cooldown:'four-minute'}:facilityLevel>=6?{name:'Veteran Training Yard',xp:75,cooldown:'five-minute'}:{name:'Infirmary & Barracks',xp:50,cooldown:'five-minute'};
    const cards=roster.map(companion=>{
      const server=serverRoster.find(item=>Number(item.slot)===Number(companion.slot))||{};
      const gear=server.gear||{},owned=Array.isArray(gear.owned)?gear.owned:[],equipped=gear.equipped||{};
      const xp=Number(server.xp??companion.xp)||0,level=Math.min(100,1+Math.floor(xp/100)),active=Number(data.progression.activeCharacterSlot||1)===Number(companion.slot);
      const slots=['weapon','armor','charm'];
      const gearMarkup=slots.map(slot=>{
        const itemId=equipped[slot],item=COMPANION_GEAR.find(entry=>entry.id===itemId);
        const catalogue=COMPANION_GEAR.filter(entry=>entry.slot===slot&&data.progression.worldRank>=entry.minRank);
        return '<div class="gc-v2-facility"><span>✦</span><div><strong>'+slot.toUpperCase()+' · '+(item?esc(item.name):'Empty')+'</strong><small>'+(item?esc(item.bonus)+' · Power +'+item.power:'Choose an item to equip')+'</small><select data-comp-gear-select="'+companion.slot+'" data-comp-gear-slot="'+slot+'" '+(facilityLevel<4?'disabled':'')+'><option value="">Choose '+slot+'</option>'+catalogue.map(entry=>'<option value="'+entry.id+'" '+(itemId===entry.id?'selected':'')+'>'+esc(entry.name)+' · '+entry.wood+'W '+entry.stone+'S '+entry.essence+'E · '+esc(entry.bonus)+(owned.includes(entry.id)?' · Owned':'')+'</option>').join('')+'</select>'+(item?'<button class="button" data-comp-unequip="'+companion.slot+'" data-comp-unequip-slot="'+slot+'" '+(facilityLevel<4?'disabled':'')+'>Unequip</button>':'')+'</div></div>';
      }).join('');
      const available=COMPANION_GEAR.filter(item=>data.progression.worldRank>=item.minRank);
      const ownedMarkup=available.filter(item=>owned.includes(item.id)).map(item=>'<span class="gc-v2-note">'+esc(item.name)+'</span>').join(' · ')||'No companion gear crafted yet';
      return '<article class="gc-v2-panel"><div class="eyebrow">COMPANION SLOT '+companion.slot+(active?' · ACTIVE':'')+'</div><h3>'+esc(companion.name)+'</h3><p class="muted">'+esc(companion.variant)+' · '+esc(companion.job||'Companion')+' · Level '+level+' · '+xp+' XP</p><div class="gc-v2-stats"><div><strong>'+level+'/100</strong><span>Companion level</span></div><div><strong>'+Math.max(0,xp%100)+'/100</strong><span>Next level XP</span></div><div><strong>'+Object.values(equipped).filter(Boolean).length+'/3</strong><span>Gear slots filled</span></div></div><div class="gc-v2-facilities">'+gearMarkup+'</div><p class="muted">Owned gear: '+ownedMarkup+'</p><div class="gc-v2-actions"><button class="button" data-comp-train="'+companion.slot+'" '+(facilityLevel<4||level>=100?'disabled':'')+'>Training session · +'+facilityProfile.xp+' XP · 2 wood / 2 stone / 1 essence</button><button class="button" data-comp-active="'+companion.slot+'" '+(active?'disabled':'')+'>Set active companion</button></div></article>';
    }).join('');
    const gearCatalogue=COMPANION_GEAR.filter(item=>data.progression.worldRank>=item.minRank).map(item=>'<div class="gc-v2-facility"><span>◇</span><div><strong>'+esc(item.name)+'</strong><small>'+item.slot.toUpperCase()+' · '+esc(item.bonus)+' · Power +'+item.power+' · Rank '+item.minRank+'</small><small>Cost: '+item.wood+' wood · '+item.stone+' stone · '+item.essence+' essence</small></div></div>').join('');
    return '<article class="gc-v2-panel"><div class="eyebrow">COMPANION FACILITY · INFIRMARY & BARRACKS</div><h3>Companion Workshop</h3><p class="muted">Upgrade an outpost to level 4 to unlock companion facilities. Level 6 improves training to 75 XP; level 8 unlocks the Concordant Sanctuary and shortens recovery to four minutes. All equipment purchases, training costs, experience and gear slots are checked and saved by your account server.</p><p class="gc-v2-note">Account materials · '+ledger.wood+' wood · '+ledger.stone+' stone · '+ledger.essence+' essence · Highest outpost level '+facilityLevel+'/8</p>'+(facilityLevel<4?'<p class="gc-v2-note">Locked: reach outpost level 4 to activate the Infirmary & Barracks.</p>':'<p class="gc-v2-note">'+esc(facilityProfile.name)+' operational. Training awards '+facilityProfile.xp+' XP with a '+facilityProfile.cooldown+' rest period per companion.</p>')+'</article><div class="gc-v2-grid">'+(cards||'<article class="gc-v2-panel"><h3>No additional companions unlocked</h3><p class="muted">Unlock additional characters from Character & Banner after meeting the realm and rank requirements.</p></article>')+'</div><article class="gc-v2-panel"><div class="eyebrow">COMPANION EQUIPMENT CATALOGUE</div><h3>Forge companion gear</h3><p class="muted">Select an item in a companion gear slot to craft it once and equip it. Crafted items remain owned by that companion.</p><div class="gc-v2-facilities">'+gearCatalogue+'</div></article>';
  }

  function renderBanners(){
    if(!localStorage.getItem('gcSessionToken'))return '<article class="gc-v2-panel"><div class="eyebrow">BANNER HALL</div><h3>Sign in to access the collection</h3><p class="muted">Banner rolls, Diamond exchanges and duplicate compensation are saved to your account.</p></article>';
    if(!bannerState)return '<article class="gc-v2-panel"><div class="eyebrow">BANNER HALL</div><h3>Loading published banners…</h3><p class="muted">Banner rotations only appear after their odds and reward pools have been published.</p></article>';
    const wallet=bannerState.wallet||{},campaign=String(bannerState.campaign||'').toUpperCase(),exchangeRates=bannerState.exchangeRates||{Classic:10,Supreme:25,Master:50};
    const publishStarterButton=bannerState.canPublish?'<button class="button button-gold" id="publishStarterBannerRotations">Publish scheduled starter rotations</button>':'';
    const banners=(bannerState.banners||[]).map(banner=>{
      const odds=Object.entries(banner.publishedOdds||{}).map(([stars,bps])=>stars+'★ '+(Number(bps)/100).toFixed(2)+'%').join(' · ');
      const published=!!(banner.publishedOdds&&Object.keys(banner.publishedOdds).length&&Array.isArray(banner.rewardPool)&&banner.rewardPool.length);
      const pityCount=Number((bannerState.pity||[]).find(item=>item.tier===banner.tier&&item.category===banner.category)?.pull_count)||0;
      const pityNote=banner.tier==='Supreme'?' · Six-star guarantee: '+Math.min(100,pityCount)+'/100':' ';
      return '<article class="gc-v2-panel"><div class="eyebrow">'+esc(banner.tier)+' · '+esc(banner.category)+' · '+esc(banner.campaign)+'</div><h3>'+esc(banner.title)+'</h3><p class="muted">'+odds+'</p><p class="muted">'+(banner.available?'Available now · closes '+new Date(Number(banner.endsAt)).toLocaleString():'Opens '+new Date(Number(banner.startsAt)).toLocaleString()+' · closes '+new Date(Number(banner.endsAt)).toLocaleString())+' · '+(banner.rewardPool||[]).length+' published rewards'+pityNote+'</p><button class="button" data-banner-roll="'+esc(banner.banner_id)+'" data-banner-tier="'+esc(banner.tier)+'" data-banner-category="'+esc(banner.category)+'" '+(banner.available&&published&&Number(bannerState.worldRank)>=5?'':'disabled')+'>Summon · '+(banner.tier==='Classic'?5:banner.tier==='Supreme'?15:30)+' gems</button></article>';
    }).join('');
    const collection=(bannerState.collection||[]).map(item=>'<div class="gc-v2-facility"><span>✦</span><div><strong>'+esc(item.item_id)+'</strong><small>'+esc(item.category)+' · '+Number(item.stars)+'★ · Owned ×'+Number(item.quantity)+'</small></div></div>').join('');
    const companions=(bannerState.companions||[]).map(item=>'<div class="gc-v2-facility"><span>♟</span><div><strong>'+esc(item.character?.name||item.companion_id)+'</strong><small>'+esc(item.campaign)+' · '+Number(item.stars)+'★ · Level '+Number(item.level)+' · Copies '+Number(item.quantity)+'</small><small>Evolution '+Number(item.evolution_stage)+'/3 · '+(item.awakened?'Awakened':'Not awakened')+'</small><select data-companion-slot="'+esc(item.companion_id)+'"><option value="2">Assign to companion slot 2</option><option value="3">Assign to companion slot 3</option></select><button class="button" data-assign-banner-companion="'+esc(item.companion_id)+'">Use as companion</button></div></div>').join('');
    return '<article class="gc-v2-panel"><div class="eyebrow">LIGHT & DARK BANNER HALL</div><h3>Collection and summoning</h3><p class="muted">Campaign: '+campaign+' · World Rank '+Number(bannerState.worldRank)+' · Banner gems unlock at Rank 5. Seven-star rewards are campaign-exclusive and appear only during named releases.</p>'+publishStarterButton+'<div class="gc-v2-stats"><div><strong>'+Number(wallet.classic_gems||0)+'</strong><span>Classic gems</span></div><div><strong>'+Number(wallet.supreme_gems||0)+'</strong><span>Supreme gems</span></div><div><strong>'+Number(wallet.master_gems||0)+'</strong><span>Master gems</span></div><div><strong>'+Number(wallet.diamonds||0)+'</strong><span>Diamonds</span></div><div><strong>'+Number(wallet.duplicate_shards||0)+'</strong><span>Duplicate shards</span></div></div><form id="bannerExchangeForm" class="gc-v2-facility"><label>Exchange Diamonds<select name="tier"><option>Classic</option><option>Supreme</option><option>Master</option></select></label><label>Gem amount<input name="amount" type="number" min="1" max="100" value="5" required></label><button class="button" type="submit" '+(Number(bannerState.worldRank)>=5?'':'disabled')+'>Exchange at tier rate</button></form><p class="gc-v2-note">Diamond exchange costs: Classic '+Number(exchangeRates.Classic||10)+' Diamonds per gem · Supreme '+Number(exchangeRates.Supreme||25)+' · Master '+Number(exchangeRates.Master||50)+'. Each duplicate grants 5 collection shards per star (5–35 shards). Exchange and roll requests are replay-safe.</p></article><div class="gc-v2-grid">'+(banners||'<article class="gc-v2-panel"><h3>No active published banners</h3><p class="muted">A moderator must publish a rotation with complete reward pools and odds before summons become available.</p></article>')+'</div><article class="gc-v2-panel"><div class="eyebrow">YOUR COLLECTION</div><h3>Owned rewards</h3><div class="gc-v2-facilities">'+(collection||'<p class="muted">No banner rewards collected yet.</p>')+'</div><div class="eyebrow">GACHA COMPANIONS · MAIN CHARACTER PRESERVED</div><p class="muted">Summoned characters are companions. They can be assigned to unlocked companion slots 2 or 3; your player-created main character in slot 1 is never replaced.</p><div class="gc-v2-facilities">'+(companions||'<p class="muted">No summoned companions yet.</p>')+'</div></article>';
  }
  async function refreshBannerState(){
    if(bannerLoading)return;
    bannerLoading=true;
    try{const [banners,companions]=await Promise.all([v2Request('/api/v3/banners'),v2Request('/api/v3/companions/collection')]);bannerState={...banners,companions:companions.companions||[]};render();const publishButton=$('gc-v2-content')?.querySelector('#publishStarterBannerRotations');publishButton?.addEventListener('click',async()=>{publishButton.disabled=true;try{const result=await v2Request('/api/v3/banners/publish-starter-rotations',{});alert(result.message||'Scheduled banner rotations published.');bannerState=null;await refreshBannerState();}catch(error){alert(error.message||'Banner rotation publication failed.');publishButton.disabled=false;}});}
    catch(error){bannerState={error:error.message};const root=$('gc-v2-content');if(root&&tab==='banners')root.innerHTML='<article class="gc-v2-panel"><h3>Banner service unavailable</h3><p class="muted">'+esc(error.message)+'</p></article>';}
    finally{bannerLoading=false}
  }
  function ensureStarterGear(){
    const species=data.character.variant||'Hybrid';
    for(const cat of CATEGORIES){
      const starter=generateGear(species,cat)[0];
      if(!data.equipment.unlocked.includes(starter.id))data.equipment.unlocked.push(starter.id);
      if(!data.equipment.selected[cat])data.equipment.selected[cat]=starter.id;
    }
  }
  function calculatePower(){
    const selected=data.equipment.selected||{};let p=10;
    for(const cat of CATEGORIES){
      const id=selected[cat];if(!id)continue;
      const legacy=(data.equipment.legacyItems||[]).find(item=>item.id===id);
      if(legacy){p+=Math.max(0,Number(legacy.power)||0)*100*(1+(data.equipment.upgrades?.[id]||0)*.15);continue;}
      const rarity=RARITIES.find(x=>id.includes('-'+x.name.toLowerCase()+'-'));
      const match=id.match(/-([0-9]+)$/),itemIndex=match?Number(match[1])+1:1;
      if(rarity)p+=Math.pow(itemIndex,4)*rarity.mult*2000*(1+(data.equipment.upgrades?.[id]||0)*.15);
    }
    const rank=Math.max(1,data.progression.worldRank),effect=SPECIALTY_EFFECTS[data.character.specialty]||{};return Math.min(10_000_000_000_000,Math.round((p+rank*rank*2)*(1+(effect.powerBonus||0))));
  }
  function renderMissions(){
    const rank=data.progression.worldRank;
    const tier=realmTier(rank);
    const rankState=serverWorldState?.progress||{};
    const realms=window.GC_V2_WORLDS?.realms||[];
    const totalMissions=realms.reduce((sum,realm)=>sum+(realm.missions?.length||0),0);
    let html='<div class="gc-v2-panel"><div class="eyebrow">THE SEVEN REALMS · 60 WORLD RANKS</div><h3>Mission board</h3>';
    html+='<div class="gc-v2-stats"><div><strong>'+rank+'/60</strong><span>World rank</span></div><div><strong>'+tier+'</strong><span>Current difficulty</span></div><div><strong>'+data.progression.completedMissions.length+'</strong><span>Missions completed</span></div><div><strong>'+totalMissions+'</strong><span>Authored field missions</span></div></div>';
    html+='<p class="gc-v2-note">World experience: '+Number(rankState.xp||0).toLocaleString()+' XP · '+(rank===60?'Maximum world rank reached.':Number(rankState.xpToNextRank||0).toLocaleString()+' XP to rank '+(rank+1))+' · '+Number(rankState.progressPercent||0)+'% to next rank.</p><progress max="100" value="'+Number(rankState.progressPercent||0)+'" aria-label="Progress to next world rank"></progress><p class="gc-v2-note">Easy: ranks 1–20 · Medium: 21–40 · Hard: 41–60. New realms and higher-difficulty campaigns unlock as your server-verified world rank advances.</p>'+(serverWorldState?.realmProgression||[]).map(realm=>'<div class="gc-v2-note"><strong>'+esc(realm.name)+'</strong> · '+(realm.unlocked?'Unlocked':'Unlocks at rank '+realm.minRank+' ('+realm.remainingRanks+' ranks remaining)')+'</div>').join('')+'<h4>Rank promotion honours</h4>'+(serverWorldState?.promotionRewards||[]).map(reward=>'<div class="gc-v2-note"><strong>Rank '+reward.rank+': '+esc(reward.name||reward.id)+'</strong> · Awarded'+(reward.title?' · Title: '+esc(reward.title):'')+(reward.cosmetic?' · Cosmetic: '+esc(reward.cosmetic):'')+'</div>').join('')+'';
    for(let ri=0;ri<REALM_NAMES.length;ri++){
      const realmId=REALM_IDS[ri],realm=realms.find(item=>item.id===realmId),realmName=REALM_NAMES[ri],required=REALM_RANKS[ri],unlocked=rank>=required;
      const missions=Array.isArray(realm?.missions)?realm.missions:[];
      html+='<details class="gc-v2-realm" '+(ri===0?'open':'')+'><summary><strong>'+esc(realmName)+'</strong><span>'+(unlocked?'Available':'Unlocks at rank '+required)+'</span></summary><div class="gc-v2-mission-list">';
      for(let mi=0;mi<missions.length;mi++){
        const mission=missions[mi],completed=data.progression.completedMissions.includes(mission.id);
        const objectiveList=(mission.objectives||[]).map(item=>'<li>'+esc(item)+'</li>').join('');
        const reward=mission.reward||{};
        html+='<article class="gc-v2-mission"><div><strong>'+esc(mission.title)+'</strong><p>'+esc(mission.brief)+'</p><small>Rank '+required+' · '+esc(mission.act||'Realm campaign')+' · '+(mi===2?'Guardian: '+esc(realm?.boss||'Realm guardian'):'Field encounter · '+esc(mission.fieldPlan?.name||'Authored trial'))+'</small><ul>'+objectiveList+'</ul><small>Reward: '+Number(reward.wood||0)+' wood · '+Number(reward.stone||0)+' stone · '+Number(reward.essence||0)+' essence · '+Number(mission.xp||0)+' XP</small><button class="button" type="button" data-field-mission="'+esc(mission.id)+'" '+(unlocked?'':'disabled')+'>Enter 2D mission</button></div><span class="gc-v2-note">'+(completed?'Completed':unlocked?'Playable':'Locked')+'</span></article>';
      }
      html+='</div></details>';
    }
    html+='</div>';
    return html;
  }
  function renderWorld(){
    const rank=data.progression.worldRank;
    const gates=REALM_RANKS;
    const mapState=serverWorldState?.map||{currentRealm:'aether',realms:REALM_IDS.map((id,i)=>({id,name:REALM_NAMES[i],minRank:gates[i],x:[50,50,76,84,25,20,50][i],y:[16,43,58,29,28,61,82][i],icon:['✧','❧','♨','≈','⚡','☾','❄'][i],landmark:['Solspire, the Concordance capital','Sylvaris, the Heartwood sanctuary','Cindervault, the living forge','Nerathis, the pearl harbour','Aurelion, the sky citadel','Noctharrow, the Veil archive','Glaciera, the northern watch'][i],unlocked:rank>=gates[i],discovered:false,current:id==='aether',travelAvailable:rank>=gates[i]&&id!=='aether'})),routes:[['aether','verdant'],['aether','sky'],['aether','tide'],['aether','pyra'],['aether','umbra'],['aether','frost'],['verdant','pyra'],['pyra','tide'],['tide','sky'],['sky','umbra'],['umbra','frost'],['frost','verdant']]};
    const mapLookup=new Map(mapState.realms.map(realm=>[realm.id,realm]));
    const routeSvg=(mapState.routes||[]).map(edge=>{const a=mapLookup.get(edge[0]),b=mapLookup.get(edge[1]);return a&&b?'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" />':''}).join('');
    const atlas='<div class="gc-v2-map-shell" role="group" aria-label="Interactive map of the seven connected realms"><svg class="gc-v2-map-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+routeSvg+'</svg>'+mapState.realms.map(realm=>'<article class="gc-v2-map-node '+(realm.unlocked?'unlocked':'locked')+(realm.current?' current':'')+'" style="left:'+realm.x+'%;top:'+realm.y+'%"><span class="gc-v2-map-icon">'+esc(realm.icon||'✦')+'</span><strong>'+esc(realm.name)+'</strong><small>'+esc(realm.landmark||'Frontier territory')+'</small><small>'+(realm.current?'Current destination':realm.unlocked?(realm.discovered?'Discovered · Rank '+realm.minRank:'Accessible · Rank '+realm.minRank):'Locked · Rank '+realm.minRank+' required')+'</small>'+(realm.outpostTier?'<em>'+esc(realm.outpostTier)+' outpost</em>':'')+'<button class="button" type="button" data-map-travel="'+esc(realm.id)+'" '+(realm.travelAvailable?'':'disabled')+'>'+(realm.current?'You are here':realm.unlocked?'Travel':'Rank '+realm.minRank+' required')+'</button></article>').join('')+'</div><p class="gc-v2-note">Current destination: <strong>'+esc(mapLookup.get(mapState.currentRealm)?.name||'Aetherion Crown')+'</strong> · '+Number(mapState.discoveredCount||0)+'/7 realms discovered · '+Number(mapState.unlockedCount||0)+'/7 currently accessible. Travel and discovery are saved to your account.</p>';
    const materials=serverWorldState?.resources||data.progression.materials;
    const bases=['Easy','Medium','Hard'].map((tier,i)=>{
      const serverBase=serverWorldState?.bases?.find(b=>b.tier===tier);
      const realmIndex=serverWorldState? (serverBase?REALM_IDS.indexOf(serverBase.realm_id):null):data.progression.baseByTier[tier];
      const level=serverWorldState?(serverBase?.level||0):(realmIndex===null?0:(data.progression.baseLevels[tier]||1)),required=[1,21,41][i];
      const costs=[null,{wood:3,stone:2,essence:0},{wood:4,stone:3,essence:0},{wood:5,stone:4,essence:0},{wood:6,stone:5,essence:0},{wood:8,stone:6,essence:1},{wood:10,stone:7,essence:2},{wood:12,stone:9,essence:3},{wood:15,stone:12,essence:5},{wood:18,stone:14,essence:7},{wood:20,stone:17,essence:9},{wood:24,stone:20,essence:12}];
      const cost=costs[Math.max(1,Math.min(11,level))]||costs[1],established=serverWorldState?!!serverBase:realmIndex!==null,canUpgrade=established&&level<12&&Number(materials.wood)>=cost.wood&&Number(materials.stone)>=cost.stone&&Number(materials.essence)>=cost.essence;
      const facilities=BASE_FACILITIES.map(f=>'<div class="gc-v2-facility '+(level>=f.level?'unlocked':'locked')+'"><span>'+(level>=f.level?'✦':'◇')+'</span><div><strong>'+esc(f.name)+'</strong><small>'+esc(f.description)+'</small></div><em>'+(level>=f.level?'Operational':'Level '+f.level)+'</em></div>').join('');
      const costLabel=cost.wood+' wood · '+cost.stone+' stone'+(cost.essence?' · '+cost.essence+' essence':'');
      const ownedDecorations=(serverWorldState?.decorations||[]).filter(item=>item.tier===tier),ownedIds=new Set(ownedDecorations.map(item=>item.decoration_id));
      const decorationPanel=serverBase?'<div class="gc-v2-facilities"><h4>Outpost decorations</h4>'+BASE_DECORATIONS.map(item=>{const placed=ownedIds.has(item.id),affordable=Number(materials.wood)>=item.wood&&Number(materials.stone)>=item.stone&&Number(materials.essence)>=item.essence,decorationCost=item.wood+' wood · '+item.stone+' stone'+(item.essence?' · '+item.essence+' essence':'');return '<div class="gc-v2-facility '+(level>=item.level?'unlocked':'locked')+'"><span>'+(placed?'✦':'◇')+'</span><div><strong>'+esc(item.name)+'</strong><small>'+esc(item.description)+'</small><small>Level '+item.level+' · '+decorationCost+'</small></div><button class="button" data-base-decorate="'+item.id+'" data-base-tier="'+tier+'" '+(placed||level<item.level||!affordable?'disabled':'')+'>'+(placed?'Placed':'Place')+'</button></div>'}).join('')+'</div>':'';
      return '<article class="gc-v2-panel gc-v2-base-card"><div class="eyebrow">'+tier.toUpperCase()+' BASE</div><h4>'+['First Watch Outpost','Middle Realm Citadel','High Realm Stronghold'][i]+'</h4><strong>Base level '+level+' / 12</strong><p class="muted">One permanent charter is permitted in this difficulty tier. Required world rank: '+required+'.</p><label>Choose realm<select data-base="'+tier+'" '+(serverBase?'disabled':'')+'><option value="">No base established</option>'+REALM_NAMES.map((name,j)=>'<option value="'+j+'" '+(realmIndex===j?'selected':'')+' '+(rank<Math.max(required,gates[j])?'disabled':'')+'>'+esc(name)+'</option>').join('')+'</select></label><div class="gc-v2-facilities">'+(realmIndex===null?'<p class="gc-v2-note">Establish an outpost to begin constructing its facilities.</p>':facilities)+'</div><small>'+(realmIndex===null?'No outpost yet':'Outpost established in '+REALM_NAMES[realmIndex])+'</small><button class="button" data-base-upgrade="'+tier+'" '+(canUpgrade?'':'disabled')+'>'+(level>=12?'Outpost fully developed':'Upgrade base · '+costLabel)+'</button>'+decorationPanel+'</article>';
    }).join('');
    const production=serverWorldState?.baseProduction||{wood:0,stone:0,essence:0},capacity=serverWorldState?.storageCapacity||1000;
    return '<div class="gc-v2-panel"><div class="eyebrow">STRATEGIC ATLAS</div><h3>The Seven Realms</h3><p class="muted">A connected continent of seven distinct territories. Select an unlocked destination to travel; restricted regions remain visible until your rank qualifies.</p>'+atlas+'<h3>Three Military Bases</h3><p class="muted">Establish one permanent base in each difficulty tier: a First Watch Outpost, a Middle Realm Citadel and a High Realm Stronghold. Each base has its own realm, facilities, decorations and upgrades.</p><h3>Military outposts and facilities</h3><p class="gc-v2-note">Materials · Wood: '+materials.wood+' · Stone: '+materials.stone+' · Essence: '+materials.essence+' · Storage capacity: '+capacity+'</p><p class="gc-v2-note">Production this visit · +'+production.wood+' wood · +'+production.stone+' stone · +'+production.essence+' essence. The Resource Foundry, Essence Conservatory and Realm Stoneworks generate supplies hourly once built.</p><div class="gc-v2-grid">'+bases+'</div></div>';
  }
  function renderEvents(){
    const now=new Date(),season=data.events.activeSeasonLabel||seasonFor(now);
    const seasonal=currentBackdrop();
    const monthlyScenario=data.events.monthlyScenario,requiredEventRank=Math.max(15,Number(monthlyScenario?.requiredRank)||15),eligible=data.progression.worldRank>=requiredEventRank,festivalActive=!!data.events.seasonalFestival?.active;
    const seasonKey=data.events.activeSeasonKey||now.getUTCFullYear()+'-'+season.toLowerCase();
    const seasonMissions=(data.events.seasonMissionIds||[]).filter(id=>id.startsWith(seasonKey+'-'));
    const seasonRewardKey=seasonKey+'-banner-flourish';
    const seasonRewardEarned=(data.events.seasonRewardKeys||[]).includes(seasonRewardKey);
    const unlockedSeasonRewards=data.events.seasonRewards||[];
    const rewardMilestones=[{id:'supply-cache',name:'Supply Cache',threshold:1,detail:'2 wood · 2 stone · 1 essence · 10 XP'},{id:'codex-sigil',name:'Codex Sigil',threshold:2,detail:'Rare seasonal keepsake · 3 wood · 3 stone · 2 essence · 20 XP'},{id:'banner-flourish',name:'Banner Flourish',threshold:3,detail:'Equipable banner cosmetic · 5 wood · 5 stone · 3 essence · 30 XP'},{id:'realm-reliquary',name:'Seven Realms Reliquary',threshold:4,detail:'Rare campaign collectible · 6 wood · 6 stone · 4 essence · 45 XP'},{id:'concordance-aura',name:'Concordance Warden Aura',threshold:5,detail:'Seasonal cosmetic · 8 wood · 8 stone · 6 essence · 60 XP'}];
    const rewardLadder='<div class="gc-v2-season-ladder">'+rewardMilestones.map(item=>'<div class="gc-v2-season-milestone '+(unlockedSeasonRewards.some(reward=>reward.id===item.id)?'unlocked':'locked')+'"><strong>'+item.threshold+'. '+item.name+'</strong><small>'+esc(item.detail)+'</small><em>'+(unlockedSeasonRewards.some(reward=>reward.id===item.id)?'Claimed':'At '+item.threshold+' reports')+'</em></div>').join('')+'</div>';
    const seasonalTrack='<div class="gc-v2-event"><div class="eyebrow">SEASONAL FIELD CAMPAIGN</div><h3>'+season+' · Five Field Reports</h3><p>Complete five different server-verified 2D field missions this season. Each milestone grants a one-time reward from the account server.</p><div class="gc-v2-stats"><div><strong>'+Math.min(5,seasonMissions.length)+'/5</strong><span>Unique field reports</span></div><div><strong>'+(seasonRewardEarned?'Unlocked':'Locked')+'</strong><span>Seasonal banner flourish</span></div></div>'+rewardLadder+'<small>'+(seasonRewardEarned?'The seasonal cosmetic is recorded and available in banner customization.':'Five milestones now award supplies, a Codex sigil, banner flourish, Seven Realms Reliquary and Concordance Warden Aura.')+'</small></div>';
    const eventNames=['The Eclipse Convergence','The Verdant Awakening','The Shattered Comet','The Deepwater Omen','The Emberfall Siege','The Frostbound Hunt','The Celestial Accord','The Umbral Breach','The Waking Colossus','The Starforged Trial','The Tidal Reckoning','The Forgotten Crown'];
    const eventDetails=[
      {mission:'aether-03',story:'The Crown’s seven observatories have aligned beneath an eclipse. Restore the tribunal emblems before the Ashen Chancellor seals the sky.',objective:'Align the rotating tribunal emblems in the order of Mercy, Memory and Unity.',reward:'Eclipse-forged banner flourish'},
      {mission:'verdant-01',story:'The oldest trees have begun whispering the names of vanished wardens. Follow the living leaf-trail to the Heartwood archive.',objective:'Track the moving whisperleaf sequence without touching a false trail.',reward:'Verdant crown banner flourish'},
      {mission:'sky-03',story:'A shattered comet has seeded the upper air with unstable lightning. Ground the Tempest Bastion before its storm reaches the lower realms.',objective:'Ground three conductors during safe lightning windows.',reward:'Comet-tail banner flourish'},
      {mission:'tide-03',story:'A false lighthouse is calling ships into the abyss. Catch the drifting beacon and silence its echo anchors.',objective:'Disable the moving false beacon and both channel anchors.',reward:'Deepwater banner flourish'},
      {mission:'pyra-03',story:'The Emberfall caldera has awakened a living furnace. Hold the covenant circle through its three surges.',objective:'Contain the living-fire brazier until all surges pass.',reward:'Emberfall banner flourish'},
      {mission:'frost-01',story:'The old watchfires have gone dark along the glacier road. Relight the patrol chain before the whiteout closes.',objective:'Restore the valley, ridge and gate watchfires in sequence.',reward:'Frostbound banner flourish'},
      {mission:'aether-01',story:'A celestial courier has scattered the Concordance seal across the Crown. Rebuild its harmonic sequence before the Oathbound Scribe arrives.',objective:'Attune the harmonic seal nodes in their authored order.',reward:'Celestial Accord banner flourish'},
      {mission:'umbra-03',story:'The Veil has begun copying every movement made by the living. Face the Mirror Archivist and counter each reflection.',objective:'Counter three reflections during their violet flash windows.',reward:'Umbral veil banner flourish'},
      {mission:'frost-03',story:'A colossus stirs beneath the Titanwake vault. Prove the three gate marks and return to the central seal.',objective:'Touch the Memory, Courage and Unity gates, then return to the central seal.',reward:'Titanwake banner flourish'},
      {mission:'aether-02',story:'The Starforged Trial has broken the courier beacons into a timed signal chain. Restore their rhythm before the storm reaches the Crown.',objective:'Activate the beacon pair during their bright pulse windows.',reward:'Starforged banner flourish'},
      {mission:'tide-01',story:'The sea has withdrawn from the old wardstones. Calibrate each one at the lowest tide to keep the harbour protected.',objective:'Calibrate three wardstones during the low-tide trough.',reward:'Tidal reckoning banner flourish'},
      {mission:'umbra-02',story:'The Forgotten Crown is hidden in the Hollow Observatory. Align its mirrors in sequence to reveal the lost royal record.',objective:'Align the Zenith, Lower and Dusk mirrors in the required order.',reward:'Forgotten Crown banner flourish'}
    ];
    const eventIndex=now.getUTCMonth(),eventDetail=eventDetails[eventIndex];
    const eventName=monthlyScenario?.label||eventNames[eventIndex],eventObjective=monthlyScenario?.objective||eventDetail.objective,eventMission=monthlyScenario?.missionId||eventDetail.mission,eventId='concordance_m'+(now.getUTCMonth()+1)+'-'+now.getUTCFullYear();
    const shopItems=seasonShopState?.items||[],shopResources=serverWorldState?.resources||{wood:0,stone:0,essence:0};
    const festival=data.events.seasonalFestival;
    const festivalCard=(festival?.active||festival?.completed||festival?.claimed)?'<div class="gc-v2-event"><div class="eyebrow">'+(festival.active?'LIMITED-TIME SEASONAL FESTIVAL · FIRST SEVEN DAYS':festival.claimed?'SEASONAL FESTIVAL COMPLETED':'FESTIVAL REWARD RECOVERY')+'</div><h3>'+esc(festival.title)+'</h3><p>'+esc(festival.story)+'</p><p><strong>Festival challenge:</strong> '+esc(festival.objective)+'</p><div class="gc-v2-stats"><div><strong>'+(festival.progress?.missions||0)+' / 3</strong><span>Distinct missions</span></div><div><strong>'+(festival.progress?.realms||0)+' / 2</strong><span>Realms visited</span></div><div><strong>'+(festival.claimed?'Claimed':festival.completed?'Ready':'In progress')+'</strong><span>Festival reward</span></div></div><small>Reward: '+esc(festival.reward?.name||'Festival keepsake')+' · '+Number(festival.reward?.xp||0)+' XP and materials. Claims are recorded by the account server.</small></div>':'';
    const operations=operationBoardState?.operations||{};
    const operationCard=(type,label)=>{
      const item=operations[type];
      if(!item)return '<article class="gc-v2-panel"><strong>'+label+'</strong><p>Sign in to load this operation.</p></article>';
      const progress=type==='daily'?(item.progress?.missions||0)+' / 1 mission':(item.progress?.missions||0)+' / 5 missions · '+(item.progress?.realms||0)+' / 3 realms';
      const completed=!!item.completed,claimed=!!item.claimed;
      const keepsake=item.reward.keepsake?' · '+esc(item.reward.keepsake.name):'';
      const stages=type==='weekly'?(item.stages||[]).map(stage=>'<div class="gc-v2-achievement"><span class="'+(stage.completed?'earned':'')+'">'+(stage.completed?'✦':'◇')+'</span><div><strong>'+esc(stage.title)+'</strong><small>'+stage.missions+' missions · '+stage.realms+' realms</small></div><em>'+(stage.completed?'Complete':'Locked')+'</em></div>').join(''):'';
      return '<article class="gc-v2-panel"><div class="eyebrow">'+(type==='daily'?'UTC DAILY ORDER':'UTC WEEKLY CAMPAIGN')+'</div><h4>'+esc(item.title)+'</h4><p>'+esc(item.objective)+'</p><div class="gc-v2-stats"><div><strong>'+progress+'</strong><span>Verified progress</span></div><div><strong>'+(claimed?'Claimed':completed?'Ready':'In progress')+'</strong><span>Reward status</span></div></div>'+stages+'<small>Reward: '+item.reward.xp+' XP · '+item.reward.wood+' wood · '+item.reward.stone+' stone · '+item.reward.essence+' essence'+keepsake+'</small><button class="button '+(type==='weekly'?'button-gold':'')+'" type="button" data-operation-claim="'+type+'" '+(!completed||claimed?'disabled':'')+'>'+(claimed?'Reward claimed':completed?'Claim reward':'Complete objective to unlock')+'</button></article>';
    };
    const recurringOperations='<div class="gc-v2-event"><div class="eyebrow">RECURRING FIELD OPERATIONS</div><h3>Daily Orders & Weekly Campaigns</h3><p>Progress is calculated from completed missions recorded by the account server. Daily orders reset at 00:00 UTC; weekly campaigns reset every Monday at 00:00 UTC.</p><div class="gc-v2-grid">'+operationCard('daily','Daily Order')+operationCard('weekly','Weekly Campaign')+'</div></div>';
    const holidayEvents=holidayBoardState?.holidays||[];
    const holidayCards=holidayEvents.filter(item=>item.active||item.completed||item.claimed||item.startAt>Date.now()).slice(0,3).map(item=>{
      const progress=(item.progress?.missions||0)+' / '+item.requirements.missions+' missions · '+(item.progress?.realms||0)+' / '+item.requirements.realms+' realms';
      const status=item.claimed?'Claimed':item.completed?'Ready to claim':item.active?'In progress':'Upcoming';
      const opens=new Date(item.startAt).toLocaleDateString();
      return '<article class="gc-v2-panel"><div class="eyebrow">'+(item.active?'LIMITED-TIME HOLIDAY':'ANNUAL HOLIDAY')+'</div><h4>'+esc(item.title)+'</h4><p>'+esc(item.story)+'</p><small>'+esc(item.objective)+'</small><div class="gc-v2-stats"><div><strong>'+progress+'</strong><span>Verified progress</span></div><div><strong>'+status+'</strong><span>Reward status</span></div></div><small>Reward: '+esc(item.reward.name)+' · '+item.reward.xp+' XP and materials</small><button class="button button-gold" type="button" data-holiday-claim="'+esc(item.id)+'" data-holiday-key="'+esc(item.key)+'" '+(!item.completed||item.claimed?'disabled':'')+'>'+(item.claimed?'Reward claimed':item.completed?'Claim holiday reward':item.active?'Complete objectives to unlock':'Opens '+opens)+'</button></article>';
    }).join('');
    const holidaySection='<div class="gc-v2-event"><div class="eyebrow">ANNUAL STORY HOLIDAYS</div><h3>Concordance Remembrances & Celebrations</h3><p>Annual story events return on fixed UTC dates. Completed rewards remain recoverable after the event window, and each account can claim each year’s keepsake once.</p><div class="gc-v2-grid">'+(holidayCards||'<p class="gc-v2-note">Sign in to load annual holiday events.</p>')+'</div></div>';
    const seasonalShop='<div class="gc-v2-event"><div class="eyebrow">SEASONAL EXCHANGE</div><h3>'+(seasonShopState?.season||season)+' Festival Shop</h3><p>Trade server-recorded materials for seasonal standards, auras and keepsakes. Each item can be purchased once per season.</p><div class="gc-v2-grid">'+(shopItems.length?shopItems.map(item=>{
      const owned=!!item.purchased,affordable=shopResources.wood>=item.wood&&shopResources.stone>=item.stone&&shopResources.essence>=item.essence;
      return '<article class="gc-v2-panel"><strong>'+esc(item.name)+'</strong><p>'+esc(item.description)+'</p><small>'+item.wood+' wood · '+item.stone+' stone · '+item.essence+' essence</small><button class="button" type="button" data-season-buy="'+esc(item.id)+'" '+(owned||!affordable?'disabled':'')+'>'+(owned?'Owned':affordable?'Purchase':'Insufficient materials')+'</button></article>';
    }).join(''):'<p class="gc-v2-note">Sign in to load the server-owned seasonal shop and your current materials.</p>')+'</div></div>';
    return '<div class="gc-v2-panel"><div class="eyebrow">WORLD CALENDAR</div><h3>Seasons and world events</h3>'+recurringOperations+festivalCard+holidaySection+seasonalTrack+seasonalShop+'<div class="gc-v2-stats"><div><strong>'+season+'</strong><span>Current season</span></div><div><strong>'+seasonal+'</strong><span>Backdrop schedule</span></div><div><strong>'+(eligible?'Eligible':'Rank '+requiredEventRank+' required')+'</strong><span>Monthly world event</span></div><div><strong>10</strong><span>Players per co-op room</span></div></div><p class="muted">Days 1–15: selected branch backdrop. Days 16–end: seasonal backdrop. Monthly events now support authenticated room membership and live player presence.</p>'+(eligible?'<div class="gc-v2-event"><div class="eyebrow">THIS MONTH’S WORLD EVENT</div><h3>'+esc(eventName)+'</h3><p>'+esc(monthlyScenario?.story||eventDetail.story)+'</p><p><strong>Realm:</strong> '+esc(monthlyScenario?.realm||'Aetherion Crown')+'</p><p><strong>Field objective:</strong> '+esc(eventObjective)+'</p><p><strong>Monthly event reward:</strong> '+esc(data.events.monthlyEventReward?.name||monthlyScenario?.reward?.name||'Event keepsake')+' · '+Number(data.events.monthlyEventReward?.xp||monthlyScenario?.reward?.xp||0)+' XP and materials</p><small>'+(data.events.monthlyEventReward?.claimed?'Monthly reward claimed and saved to your account.':data.events.monthlyEventReward?.completed?'Event complete — reward recorded; refresh the calendar if it has not appeared yet.':'Complete this month’s assigned mission to earn its unique reward once.')+'</small><button class="button button-gold" id="v2-event-join" data-event-id="'+eventId+'" data-mission-id="'+eventMission+'">'+(data.events.joinedEvent===eventId?'Reconnect to co-op room':'Join live co-op event')+'</button><small id="v2-event-status">'+(data.events.joinedEvent===eventId?'You have joined this month’s event.':'Join to find a room and see other commanders in the 2D field.')+'</small><div class="gc-v2-room-status" id="v2-event-room-status">'+(activeWorldRoomSocket?.readyState===1?'Connected · '+(worldRoomPlayers.size+1)+'/10 commanders online':'Not connected to a live room')+'</div></div>':'<p class="gc-v2-note">The monthly world event is hidden until you reach world rank '+requiredEventRank+'.</p>')+'</div>';
  }
  function renderAchievements(){
    const summary=serverWorldState?.achievementSummary;
    if(!localStorage.getItem('gcSessionToken'))return '<div class="gc-v2-panel"><div class="eyebrow">LONG-TERM HONORS</div><h3>Achievements and prestige</h3><p class="gc-v2-note">Sign in to verify achievements against your account progress. Achievement points and prestige are calculated by the game server.</p></div>';
    if(!summary)return '<div class="gc-v2-panel"><div class="eyebrow">LONG-TERM HONORS</div><h3>Achievements and prestige</h3><p class="gc-v2-note">Loading your verified achievement record…</p></div>';
    const rows=(summary.achievements||[]).map(item=>{
      const progress=Math.max(0,Number(item.progress)||0),target=Math.max(1,Number(item.target)||1),percent=Math.max(0,Math.min(100,Math.round(progress/target*100)));
      return '<article class="gc-v2-achievement '+(item.earned?'earned':'')+'"><span class="'+(item.earned?'earned':'')+'">'+(item.earned?'✦':'◇')+'</span><div><strong>'+esc(item.title)+'</strong><small>'+esc(item.description)+' · '+progress+'/'+target+'</small><div class="gc-v2-achievement-track" role="progressbar" aria-label="'+esc(item.title)+' progress" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+progress+'"><span style="width:'+percent+'%"></span></div></div><em>'+(item.earned?'Earned · +10 AP':percent+'%')+'</em></article>';
    }).join('');
    return '<div class="gc-v2-panel"><div class="eyebrow">LONG-TERM HONORS</div><h3>Achievements and prestige</h3><div class="gc-v2-prestige-summary"><strong>'+esc(summary.prestige||'Initiate')+' Prestige</strong><span>'+Number(summary.points||0)+' achievement points</span><span>'+Number(summary.earned||0)+' / '+Number(summary.total||0)+' earned</span></div>'+rows+'<p class="gc-v2-note">'+(summary.nextPrestige===null?'You have reached the highest current prestige tier.':'Earn '+Math.max(0,Number(summary.nextPrestige)-Number(summary.points||0))+' more points to reach the next prestige tier.')+'</p><small class="muted">All achievements are calculated from server-verified missions, exploration, rank, bases, companions and equipment.</small></div>';
  }
  function applyBackdrop(){
    document.body.classList.remove('gc-v2-seasonal','gc-v2-season-spring','gc-v2-season-summer','gc-v2-season-autumn','gc-v2-season-winter','gc-v2-branch-terrafort','gc-v2-branch-naval','gc-v2-branch-aerial','gc-v2-branch-vanguard');
    const d=new Date();
    if(d.getDate()>15){
      document.body.classList.add('gc-v2-seasonal','gc-v2-season-'+seasonFor(d).toLowerCase());
    }else{
      const b=(data.character.branch||'').toLowerCase();
      const cls=b.includes('terra')?'gc-v2-branch-terrafort':b.includes('naval')?'gc-v2-branch-naval':b.includes('aerial')?'gc-v2-branch-aerial':b.includes('vanguard')?'gc-v2-branch-vanguard':null;
      if(cls)document.body.classList.add(cls);
    }
  }
  function backdropKey(date=new Date()){
    const mode=date.getDate()>15?'seasonal':'branch';
    return date.getFullYear()+'-'+date.getMonth()+'-'+mode+'-'+(mode==='seasonal'?seasonFor(date):'');
  }
  let appliedBackdropKey=backdropKey(),pendingBackdropReload=false,backdropRefreshBusy=false;
  async function refreshBackdropSchedule(){
    const nextKey=backdropKey();
    if(nextKey===appliedBackdropKey&&!pendingBackdropReload)return;
    if(backdropRefreshBusy)return;
    backdropRefreshBusy=true;
    pendingBackdropReload=true;
    try{
      const saved=typeof window.gcV2FlushSave==='function'?await window.gcV2FlushSave():(persist(),false);
      applyBackdrop();
      appliedBackdropKey=nextKey;
      if(saved){pendingBackdropReload=false;window.location.reload()}
    }catch(error){console.warn('Seasonal backdrop save failed:',error.message);applyBackdrop();appliedBackdropKey=nextKey}
    finally{backdropRefreshBusy=false}
  }
  window.setInterval(refreshBackdropSchedule,15*60*1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshBackdropSchedule()});
  function render(){
    applyBackdrop();
    const root=$('gc-v2-content');if(!root)return;
    const sidebar=$('gc-v2-sidebar-banner');
    if(sidebar){const color=BANNER_COLORS.find(x=>x[0]===data.character.banner.color)?.[1]||'#3475bd';sidebar.style.setProperty('--banner',color);sidebar.querySelector('strong').textContent=data.character.banner.insignia;sidebar.querySelector('small').textContent=data.character.name||'Create your standard';}

    if(data.corps.lockedOut&&tab==='corps')tab='character';
    const tabs=[['character','Character & Banner'],['banners','Banners & Collection'],['corps','Vanguard Corps'],['academy','Academy'],['equipment','Equipment'],['gathering','Gathering & Tools'],['companions','Companions'],['missions','Missions'],['world','Map & Bases'],['events','Seasons & Events'],['achievements','Achievements'],['exploration','Field Journal'],['shared','Shared World']].filter(x=>!(x[0]==='corps'&&data.corps.lockedOut));
    root.innerHTML='<div class="gc-v2-tabs">'+tabs.map(x=>'<button type="button" data-v2-tab="'+x[0]+'" class="'+(tab===x[0]?'active':'')+'">'+x[1]+'</button>').join('')+'</div><div class="gc-v2-save-line"><span id="gc-v2-save-status">Version 2 data saved locally and included in your account save when signed in.</span><span>World rank '+data.progression.worldRank+' / 60</span></div>'+({character:renderCharacter,banners:renderBanners,corps:renderCorps,academy:renderAcademy,equipment:renderEquipment,gathering:renderGathering,companions:renderCompanions,missions:renderMissions,world:renderWorld,events:renderEvents,achievements:renderAchievements,exploration:renderExploration,shared:renderSharedWorld}[tab]());
    root.querySelectorAll('[data-v2-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.v2Tab));
    bindTab();
  }
  function bindTab(){
    if(tab==='banners'&&localStorage.getItem('gcSessionToken')&&!bannerState)refreshBannerState();
    const root=$('gc-v2-content');
    $('v3-refresh-exploration')?.addEventListener('click',()=>refreshExplorationState());
    $('v3-refresh-shared-world')?.addEventListener('click',()=>refreshSharedWorldState());
    $('v3-refresh-gathering')?.addEventListener('click',()=>refreshGatheringState());
    root.querySelector('#bannerExchangeForm')?.addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;try{const form=new FormData(event.currentTarget),requestId='exchange_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));await v2Request('/api/v3/banners/exchange',{tier:form.get('tier'),amount:Number(form.get('amount')),requestId});bannerState=null;await refreshBannerState();}catch(error){button.disabled=false;alert(error.message)}});
    root.querySelectorAll('[data-assign-banner-companion]').forEach(button=>button.addEventListener('click',async()=>{const companionId=button.dataset.assignBannerCompanion,slot=Number(root.querySelector('[data-companion-slot="'+companionId+'"]')?.value||2);button.disabled=true;try{const result=await v2Request('/api/v3/companions/assign',{companionId,slot});alert(result.identity.name+' assigned to companion slot '+slot+'. Your main character remains unchanged.');bannerState=null;await refreshBannerState();}catch(error){button.disabled=false;alert(error.message)}}));
    root.querySelectorAll('[data-banner-roll]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const requestId='banner_'+(crypto.randomUUID?crypto.randomUUID().replaceAll('-',''):String(Date.now())+Math.random().toString(36).slice(2));const result=await v2Request('/api/v3/banners/roll',{bannerId:button.dataset.bannerRoll,tier:button.dataset.bannerTier,category:button.dataset.bannerCategory,requestId});alert('Summoned '+result.reward.id+' · '+result.reward.stars+'★'+(result.duplicateCompensation?' · Duplicate compensation: '+result.duplicateCompensation.shards+' shards':''));bannerState=null;await refreshBannerState();}catch(error){button.disabled=false;alert(error.message)}}));

    root.querySelectorAll('[data-gather-harvest]').forEach(button=>button.addEventListener('click',async()=>{
      const nodeId=button.dataset.gatherHarvest,select=Array.from(root.querySelectorAll('[data-gather-tool]')).find(item=>item.dataset.gatherTool===nodeId),status=Array.from(root.querySelectorAll('[data-gather-node-status]')).find(item=>item.dataset.gatherNodeStatus===nodeId);
      if(!select?.value)return;
      button.disabled=true;if(status)status.textContent='Checking tool ownership, durability, node stock and cooldown…';
      try{const result=await v2Request('/api/v3/gathering/harvest',{nodeId,toolId:select.value,requestId:gatheringRequestId()});if(status)status.textContent='Gathered '+result.quantity+' '+result.grade+' '+result.material+'.';await refreshGatheringState()}
      catch(error){if(status)status.textContent=error.message;button.disabled=false}
    }));
    root.querySelectorAll('[data-gather-operation]').forEach(button=>button.addEventListener('click',async()=>{
      const operation=button.dataset.gatherOperation,toolId=button.dataset.gatherToolId,status=Array.from(root.querySelectorAll('[data-gather-tool-status]')).find(item=>item.dataset.gatherToolStatus===toolId);
      button.disabled=true;if(status)status.textContent=operation==='upgrade'?'Verifying materials and upgrading tool…':'Verifying repair materials…';
      try{const result=await v2Request('/api/v3/gathering/tools/'+operation,{toolId,requestId:gatheringRequestId()});if(status)status.textContent=operation==='upgrade'?'Tool upgraded to '+result.rarity+'★.':'Tool repaired to full durability.';await refreshGatheringState()}
      catch(error){if(status)status.textContent=error.message;button.disabled=false}
    }));

    $('v3-realm-operation-form')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),status=$('v3-realm-operation-status'),operationType=form.elements.operationType.value;if(button)button.disabled=true;if(status)status.textContent='Verifying mission proof and committing realm operation…';try{const result=await v2Request('/api/v3/world-state/operation',{missionId:sharedWorldState?.eligibleMissionId,operationType});if(status)status.textContent='Operation recorded. '+operationType+' changed the shared realm and added '+result.operation.influence+' campaign influence.';await refreshSharedWorldState()}catch(error){if(status)status.textContent=error.message;if(button)button.disabled=false}});

    root.querySelectorAll('[data-archaeology-form]').forEach(form=>form.addEventListener('submit',async event=>{event.preventDefault();const siteId=form.dataset.archaeologyForm,answer=form.querySelector('input[name="answer"]')?.value||'',button=form.querySelector('button[type="submit"]'),status=form.querySelector('[data-archaeology-status]');if(button)button.disabled=true;if(status)status.textContent='Checking the clue and verifying your field evidence…';try{const result=await v2Request('/api/v3/exploration/puzzle',{siteId,answer});if(status)status.textContent='Discovery recorded. World Skill Point: '+(result.worldSkillPointAwarded?'awarded':'already claimed')+'.';await refreshExplorationState()}catch(error){if(status)status.textContent=error.message;if(button)button.disabled=false}}));
    root.querySelectorAll('[data-camp-operation]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{await v2Request('/api/v3/exploration/camp',{operation:button.dataset.campOperation});await refreshExplorationState()}catch(error){alert(error.message);button.disabled=false}}));
    $('v2-kind')?.addEventListener('change',e=>{const human=$('v2-human'),creature=$('v2-creature');human.disabled=e.target.value!=='Human';creature.disabled=e.target.value!=='Magical Creature'});
    if($('v2-kind')){$('v2-human').disabled=data.character.kind!=='Human';$('v2-creature').disabled=data.character.kind!=='Magical Creature'}
    root.querySelectorAll('[data-field-mission]').forEach(button=>button.addEventListener('click',()=>{
      if(!window.gcV2Set2DFieldMission?.(button.dataset.fieldMission)){alert('This authored mission could not be prepared.');return}
      document.querySelector('[data-view="field2d"]')?.click();
    }));
    root.querySelectorAll('[data-active-character]').forEach(button=>button.addEventListener('click',()=>activateCharacter(button.dataset.activeCharacter)));
    $('v2-unlock-second')?.addEventListener('click',()=>unlockCompanion(2));
    $('v2-unlock-third')?.addEventListener('click',()=>unlockCompanion(3));
    $('v2-save-character')?.addEventListener('click',()=>{
      const kind=$('v2-kind').value,previousVariant=data.character.variant,nextVariant=kind==='Human'?$('v2-human').value:$('v2-creature').value;data.character={...data.character,name:$('v2-name').value.trim(),kind,variant:nextVariant,specialty:$('v2-specialty').value,banner:{color:$('v2-banner-color').value,insignia:$('v2-banner-insignia').value,pattern:$('v2-banner-pattern').value}};if(previousVariant!==nextVariant){data.equipment.selected={Armor:null,Weapon:null,Tool:null};ensureStarterGear();}
      if(!data.character.name){alert('Enter a character name first.');return}persist();if(localStorage.getItem('gcSessionToken'))v2Request('/api/v2/characters/save',{slot:1,identity:data.character},'PUT').then(refreshServerCharacterRoster).then(()=>persist()).catch(error=>console.warn('Primary character identity save is pending:',error.message));if(typeof window.gcV2UpdateLegacyCharacter==='function')window.gcV2UpdateLegacyCharacter(data.character);if(typeof window.gcV2Refresh2DPlayer==='function')window.gcV2Refresh2DPlayer();
    });
    for(const id of ['v2-banner-color','v2-banner-insignia','v2-banner-pattern'])$(id)?.addEventListener('change',()=>{
      const col=BANNER_COLORS.find(x=>x[0]===$('v2-banner-color').value)?.[1]||'#3475bd';
      $('v2-banner-preview').style.setProperty('--banner',col);
      $('v2-banner-preview').querySelector('small').textContent=$('v2-banner-pattern').value;
      const icons={Dragon:'♜',Star:'✦',Crown:'♛',Oak:'❧',Phoenix:'✺'};
      $('v2-banner-preview').querySelector('span').textContent=icons[$('v2-banner-insignia').value];
    });
    $('v2-join-vanguard')?.addEventListener('click',()=>{if(typeof window.gcV2JoinVanguard==='function')window.gcV2JoinVanguard()});
    $('v2-practice')?.addEventListener('click',()=>startQuiz('practice'));
    $('v2-official')?.addEventListener('click',()=>startQuiz('official'));
    $('v2-academy-exam')?.addEventListener('click',()=>startQuiz('academy'));
    root.querySelectorAll('[data-lesson]').forEach(input=>input.addEventListener('change',()=>{
      const n=Number(input.dataset.lesson);data.academy.completed=input.checked?[...new Set([...data.academy.completed,n])]:data.academy.completed.filter(x=>x!==n);persist();
    }));
    root.querySelectorAll('[data-comp-gear-select]').forEach(select=>select.addEventListener('change',async()=>{
      const slot=Number(select.dataset.compGearSelect),gearId=String(select.value||''),gearSlot=String(select.dataset.compGearSlot||'');
      select.disabled=true;
      try{
        if(!gearId)await v2Request('/api/v2/world/companion/gear/equip',{slot,action:'unequip',gearSlot});
        else{
          await v2Request('/api/v2/world/companion/gear/buy',{slot,gearId});
          await v2Request('/api/v2/world/companion/gear/equip',{slot,gearId});
        }
        await refreshServerWorldState();
      }catch(error){alert(error.message||'Companion equipment could not be updated.');await refreshServerWorldState();}
    }));
    root.querySelectorAll('[data-comp-unequip]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await v2Request('/api/v2/world/companion/gear/equip',{slot:Number(button.dataset.compUnequip),action:'unequip',gearSlot:String(button.dataset.compUnequipSlot||'')});await refreshServerWorldState();}
      catch(error){alert(error.message||'Companion equipment could not be unequipped.');button.disabled=false;}
    }));
    root.querySelectorAll('[data-comp-train]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await v2Request('/api/v2/world/companion/train',{slot:Number(button.dataset.compTrain)});await refreshServerWorldState();}
      catch(error){alert(error.message||'Companion training could not be completed.');button.disabled=false;}
    }));
    root.querySelectorAll('[data-comp-active]').forEach(button=>button.addEventListener('click',()=>{
      activateCharacter(Number(button.dataset.compActive));render();
    }));
    root.querySelectorAll('[data-gear]').forEach(select=>select.addEventListener('change',()=>{
      const cat=select.dataset.gear,id=select.value;
      if(!id){data.equipment.selected[cat]=null;data.progression.power=calculatePower();persist();return}
      if(!data.equipment.unlocked.includes(id)){
        const item=generateGear(data.character.variant||'Hybrid',cat).find(x=>x.id===id);
        if(!item)return;
        const cost=item.crafting;
        const canCraft=cost.every(x=>(data.progression.materials[x.material]||0)>=x.quantity);
        if(!canCraft){alert('Not enough crafting materials. Complete field missions and collect resources first.');select.value=data.equipment.selected[cat]||'';return}
        if(!confirm('Craft '+item.name+'?\\n'+cost.map(x=>x.quantity+' '+x.material).join(' · '))) {select.value=data.equipment.selected[cat]||'';return}
        cost.forEach(x=>data.progression.materials[x.material]-=x.quantity);
        data.equipment.unlocked.push(id);
      }
      data.equipment.selected[cat]=id;
      data.progression.power=calculatePower();persist();
    }));
    root.querySelectorAll('[data-upgrade]').forEach(button=>button.addEventListener('click',()=>{
      const id=button.dataset.upgrade,level=data.equipment.upgrades?.[id]||0;
      if(level>=10)return;
      const cost={wood:2+level,stone:1+Math.floor(level/2),essence:level>=3?1+Math.floor((level-3)/2):0};
      if(!Object.entries(cost).every(([key,value])=>(data.progression.materials[key]||0)>=value)){alert('Not enough materials to upgrade this item.');return}
      Object.entries(cost).forEach(([key,value])=>data.progression.materials[key]-=value);
      data.equipment.upgrades={...(data.equipment.upgrades||{}),[id]:level+1};
      data.progression.power=calculatePower();persist();
    }));
    root.querySelectorAll('[data-legacy-use]').forEach(button=>button.addEventListener('click',()=>{
      const item=data.legacyItems[Number(button.dataset.legacyUse)];
      if(!item||String(item.type||'').toLowerCase()!=='consumable')return;
      const result=window.gcV2ConsumeLegacyItem?.(item.name);
      if(!result?.ok){alert(result?.reason||'This supply could not be used.');return;}
      data.legacyItems=window.gcV2GetLegacyInventory?.()||data.legacyItems;
      persist();
    }));
    root.querySelectorAll('[data-legacy-register]').forEach(button=>button.addEventListener('click',()=>{
      const item=data.legacyItems[Number(button.dataset.legacyRegister)];
      if(!item)return;
      const type=String(item.type||'Item'),key=[item.name,type].join('|');
      if((data.collection||[]).some(entry=>entry.key===key))return;
      data.collection=data.collection||[];
      data.collection.push({key,name:String(item.name||'Legacy item'),type,rarity:String(item.rarity||'Unrated'),description:String(item.desc||item.description||''),registeredAt:new Date().toISOString()});
      persist();
    }));
    root.querySelectorAll('[data-consumable-craft]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await window.gcV2CraftConsumable(button.dataset.consumableCraft);await refreshServerWorldState()}
      catch(error){alert(error.message||'Consumable crafting failed.');button.disabled=false}
    }));
    root.querySelectorAll('[data-server-craft]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await window.gcV2CraftAuthoredItem(button.dataset.serverCraft);await refreshServerWorldState()}
      catch(error){alert(error.message||'Server crafting failed.');button.disabled=false}
    }));
    root.querySelectorAll('[data-base-upgrade]').forEach(button=>button.addEventListener('click',async()=>{
      const tier=button.dataset.baseUpgrade;
      try{await window.gcV2UpgradeBase(tier);await refreshServerWorldState()}
      catch(error){alert(error.message||'The outpost could not be upgraded.')}
    }));
    root.querySelectorAll('[data-map-travel]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{
        await v2Request('/api/v2/world/map/travel',{realmId:String(button.dataset.mapTravel||'')});
        await refreshServerWorldState();
        render();
      }catch(error){alert(error.message||'Travel to that realm could not be completed.');button.disabled=false}
    }));
    root.querySelectorAll('[data-base-decorate]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await v2Request('/api/v2/world/base/decorate',{tier:button.dataset.baseTier,decorationId:button.dataset.baseDecorate});await refreshServerWorldState()}
      catch(error){alert(error.message||'The decoration could not be placed.');button.disabled=false}
    }));
    root.querySelectorAll('[data-base]').forEach(select=>select.addEventListener('change',async()=>{
      const tier=select.dataset.base,realmIndex=Number(select.value);
      if(!select.value||!Number.isInteger(realmIndex)||!REALM_IDS[realmIndex]){select.value='';return}
      try{await window.gcV2ClaimBase(tier,REALM_IDS[realmIndex]);await refreshServerWorldState()}
      catch(error){select.value='';alert(error.message||'The outpost charter could not be created.')}
    }));
    root.querySelectorAll('[data-operation-claim]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await v2Request('/api/v2/world/operations',{operation:String(button.dataset.operationClaim||'')});await refreshServerWorldState()}
      catch(error){alert(error.message||'The operation reward could not be claimed.');button.disabled=false;await refreshServerWorldState()}
    }));
    root.querySelectorAll('[data-holiday-claim]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{holidayBoardState=await v2Request('/api/v2/world/holidays',{eventId:String(button.dataset.holidayClaim||''),eventKey:String(button.dataset.holidayKey||'')});await refreshServerWorldState()}
      catch(error){alert(error.message||'The holiday reward could not be claimed.');button.disabled=false;await refreshServerWorldState()}
    }));
    root.querySelectorAll('[data-season-buy]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await v2Request('/api/v2/world/season/shop',{itemId:button.dataset.seasonBuy,seasonKey:seasonShopState?.seasonKey||''});await refreshServerWorldState()}
      catch(error){alert(error.message||'The seasonal purchase could not be completed.');button.disabled=false}
    }));
    $('v2-event-leave')?.addEventListener('click',()=>{window.gcV2LeaveWorldRoom();render()});
    $('v2-event-join')?.addEventListener('click',async buttonEvent=>{
      const button=buttonEvent.currentTarget,status=$('v2-event-status'),roomStatus=$('v2-event-room-status');
      button.disabled=true;if(status)status.textContent='Finding a co-op room…';
      try{
        if(!window.gcV2Set2DFieldMission?.(button.dataset.missionId))throw new Error('The monthly event field could not be prepared. Open the 2D Adventure once and try again.');
        const joined=await v2Request('/api/world-events/join',{eventId:button.dataset.eventId});
        activeWorldRoomId=joined.roomId;
        if(activeWorldRoomSocket&&activeWorldRoomSocket.readyState<2)activeWorldRoomSocket.close();
        const connected=await window.gcV2JoinWorldRoom(joined.roomId);
        data.events.joinedEvent=button.dataset.eventId;persist();
        if(status)status.textContent='Event room joined. Your commander is connected.';
        if(roomStatus)roomStatus.textContent='Connected · '+(worldRoomPlayers.size+1)+'/10 commanders online';
        button.textContent='Reconnect to co-op room';render();
      }catch(error){if(status)status.textContent=error.message||'The co-op room could not be joined.'}
      finally{button.disabled=false}
    });
  }
  const cloneCharacterData=value=>JSON.parse(JSON.stringify(value??{}));
  function captureActiveCharacterSave(){
    const slot=Math.max(1,Math.min(3,Number(data.progression.activeCharacterSlot)||1));
    data.progression.characterSaves=data.progression.characterSaves||{};
    const identity=slot===1?data.character:(data.progression.companions||[]).find(item=>Number(item.slot)===slot);
    if(!identity)return;
    data.progression.characterSaves[String(slot)]={identity:cloneCharacterData(identity),equipment:cloneCharacterData(data.equipment),loadouts:cloneCharacterData(data.loadouts),savedAt:Date.now()};
    if(slot>1)identity.equipment=cloneCharacterData(data.equipment);
  }
  function restoreCharacterSave(slot){
    const record=data.progression.characterSaves?.[String(slot)];
    if(record){
      data.equipment={...defaultV2().equipment,...cloneCharacterData(record.equipment||{})};
      data.equipment.selected={...defaultV2().equipment.selected,...(record.equipment?.selected||{})};
      data.loadouts=Array.isArray(record.loadouts)&&record.loadouts.length?cloneCharacterData(record.loadouts):cloneCharacterData(defaultV2().loadouts);
    }else if(slot>1){
      data.equipment=cloneCharacterData(defaultV2().equipment);
      data.loadouts=cloneCharacterData(defaultV2().loadouts);
    }
    ensureStarterGear();
  }
  function getActiveCharacter(){
    const slot=Math.max(1,Math.min(3,Number(data.progression.activeCharacterSlot)||1));
    if(slot===1)return {...data.character,slot:1,job:'Commander',level:1,xp:0};
    const companion=(data.progression.companions||[]).find(item=>Number(item.slot)===slot);
    if(!companion)return {...data.character,slot:1,job:'Commander',level:1,xp:0};
    const xp=Math.max(0,Number(companion.xp)||0);
    const level=Math.max(1,Math.min(100,1+Math.floor(xp/100))),jobKey=Object.keys(V2_JOB_MOVES).find(key=>key.toLowerCase()===String(companion.job||'').toLowerCase()),jobMoves=V2_JOB_MOVES[jobKey]||V2_JOB_MOVES.Commander;
    return {...companion,level,xp,moves:jobMoves.moves.filter((move,index)=>level>=(jobMoves.levels[index]||1))};
  }
  window.gcV2GetActiveCharacter=getActiveCharacter;
  async function activateCharacter(slot){
    const next=Math.max(1,Math.min(3,Number(slot)||1));
    if(next===Number(data.progression.activeCharacterSlot||1))return;
    if(!localStorage.getItem('gcSessionToken')){alert('Sign in to switch between your saved characters.');return}
    const currentSlot=Number(data.progression.activeCharacterSlot)||1;
    const currentIdentity=currentSlot===1?data.character:(data.progression.companions||[]).find(item=>Number(item.slot)===currentSlot);
    try{
      const result=await v2Request('/api/v2/characters/active',{slot:next,currentSnapshot:{identity:currentIdentity,equipment:data.equipment,loadouts:data.loadouts}},'PUT');
      serverCharacterRoster=result;
      await refreshServerCharacterRoster();
      persist();
      window.gcV2Refresh2DPlayer?.();
      render();
    }catch(error){alert(error.message||'Your active character could not be changed.');}
  }
  async function unlockCompanion(number){
    const options=[...HUMAN,...CREATURES].filter(x=>![data.character.variant,...(data.progression.companions||[]).map(item=>item.variant)].includes(x));
    if(!options.length){alert('You have already used every available character appearance.');return}
    const variant=prompt('Choose an unused character type:\n'+options.join(', '),options[0]);
    if(!variant||!options.includes(variant))return;
    const name=prompt('Name your character:',number===2?'Second Character':'Third Character');
    if(!name)return;
    const defaultJob=number===2?'Vanguard':'Pathfinder';
    const jobChoice=prompt('Choose this character’s combat path: Commander, Vanguard, Pathfinder, or Spellkeeper.',defaultJob);
    const jobs={Commander:'Commander',Vanguard:'Vanguard',Pathfinder:'Pathfinder',Spellkeeper:'Spellkeeper'};
    const job=jobs[String(jobChoice||'').trim()];
    if(!job)return;
    try{
      await v2Request('/api/v2/characters/unlock',{slot:number,name:name.trim().slice(0,24),kind:CREATURES.includes(variant)?'Magical Creature':'Human',variant,job,specialty:data.character.specialty});
      await refreshServerCharacterRoster();
      persist();
      render();
    }catch(error){alert(error.message||'This character is not yet eligible to unlock.');}
  }
  async function startQuiz(type){
    if(type==='practice'&&data.corps.practiceAttempts>=3)return;
    if(type==='official'&&(!data.corps.practicePassed||data.corps.officialAttempts>=2||data.corps.officialPassed||data.corps.lockedOut))return;
    if(type==='academy'&&(data.academy.completed.length<10||data.academy.graduated))return;
    const areaId=type==='academy'?'v2-academy-exam-area':'v2-exam-area';
    const area=$(areaId);
    area.innerHTML='<p class="gc-v2-note">Preparing a secure examination…</p>';
    try{
      const started=await v2Request('/api/v2/exam/start',{type,branch:data.character.branch,completedLessons:data.academy.completed});
      const items=Array.isArray(started.questions)?started.questions:[];
      if(!started.attemptId||!items.length)throw new Error('The examination service returned an invalid attempt.');
      if(window.__GC_V2_TEST_MODE__&&Array.isArray(started.testAnswers))window.gcV2TestAnswers=()=>started.testAnswers;
      area.innerHTML='<h4>'+(type==='academy'?'Academy graduation examination':type==='official'?'Vanguard Corps official examination':'Vanguard Corps practice examination')+'</h4>'+makeExamMarkup(items,type);
      area.querySelector('[data-exit-exam]').addEventListener('click',()=>{if(confirm('Exit this examination? Your current answers and attempt will not be saved.'))area.innerHTML='<p class="gc-v2-note">Examination exited. No submitted attempt was recorded.</p>'});
      area.querySelector('form').addEventListener('submit',async e=>{
        e.preventDefault();
        const form=e.currentTarget,answers={};
        items.forEach((q,i)=>{answers[q.id]=Number(new FormData(form).get('q'+i))});
        const submit=form.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent='Submitting…';
        try{
          const result=await v2Request('/api/v2/exam/submit',{attemptId:started.attemptId,answers});
          const p=result.progress||{},percent=Number(result.score)||0,passed=!!result.passed,review=Array.isArray(result.review)?result.review:[];
          data.corps.practiceAttempts=Number(p.practiceAttempts)||0;
          data.corps.practicePassed=!!p.practicePassed;
          data.corps.officialAttempts=Number(p.officialAttempts)||0;
          data.corps.officialPassed=!!p.officialPassed;
          data.corps.lockedOut=!!p.lockedOut;
          data.academy.examAttempts=Number(p.academyAttempts)||0;
          data.academy.graduated=!!p.academyGraduated;
          data.academy.approval=Number.isFinite(Number(p.commanderApproval))?Number(p.commanderApproval):100;
          if(type==='practice')data.corps.latestPractice={score:percent,incorrect:review.map(x=>({q:x.question,a:x.answers,c:x.correctIndex,why:x.explanation})),at:new Date().toISOString()};
          if(type==='academy'&&passed){
            data.academy.required=false;data.academy.approval=100;data.progression.branchPromotion=1;
            if(!data.progression.achievements.includes('Academy Graduate'))data.progression.achievements.push('Academy Graduate');
          }
          persist();
          const updatedArea=$(areaId);
          if(!updatedArea)return;
          const label=type==='practice'?'Practice passing score: 70%.':type==='official'?'Official passing score: 90%.':'Academy passing score: 80%.';
          updatedArea.innerHTML='<div class="gc-v2-result"><strong>'+percent+'%</strong><h4>'+(passed?'Assessment passed':'Assessment not passed')+'</h4><p>'+Number(result.correct||0)+' of '+Number(result.total||items.length)+' correct. '+label+'</p>'+(review.length?'<details><summary>Review incorrect answers</summary>'+review.map(q=>'<p><strong>'+esc(q.question)+'</strong><br>Correct answer: '+esc(q.answers[q.correctIndex])+'<br>'+esc(q.explanation)+'</p>').join('')+'</details>':'')+'</div>';
          if(type==='academy'&&!passed){
            const commanderResponses={
              Friendly:'Your commander remains encouraging and offers extra coaching before your next attempt.',
              Balanced:'Your commander asks you to review the missed lessons and return with a stronger plan.',
              Strict:'Your commander expects disciplined revision and a clear explanation of what went wrong.',
              Demanding:'Your commander expects exceptional preparation and a detailed improvement plan before trying again.'
            };
            updatedArea.innerHTML+='<p class="gc-v2-note">'+esc(commanderResponses[data.academy.commanderStyle]||commanderResponses.Balanced)+'</p>';
          }
          if(type==='academy'&&passed){
            updatedArea.innerHTML+='<p class="gc-v2-note">Your commander approves your graduation. Your first branch promotion has been recorded in the Version 2 progression profile.</p><button class="button button-gold" id="v2-starter-equipment" type="button">Continue to starter equipment</button>';
            updatedArea.querySelector('#v2-starter-equipment').onclick=()=>setTab('equipment');
          }
        }catch(error){submit.disabled=false;submit.textContent='Submit answers';let note=form.querySelector('.gc-v2-submit-error');if(!note){note=document.createElement('p');note.className='gc-v2-note gc-v2-submit-error';form.appendChild(note)}note.textContent=error.message||'The examination could not be submitted.'}
      });
    }catch(error){area.innerHTML='<p class="gc-v2-note">'+esc(error.message||'The secure examination service is unavailable.')+'</p>'}
  }
  function addView(){
    if($('view-v2systems'))return;
    const nav=$('mainNav'),main=document.querySelector('.main-content');
    if(nav&&!nav.querySelector('[data-view="v2systems"]')){
      const b=document.createElement('button');b.className='nav-item';b.dataset.view='v2systems';b.innerHTML='<span>✧</span> Version 2 Systems';nav.appendChild(b);
      b.addEventListener('click',()=>showSystems());
    }
    const mini=document.querySelector('.profile-mini');
    if(mini&&!$('gc-v2-sidebar-banner')){const banner=document.createElement('div');banner.id='gc-v2-sidebar-banner';banner.className='gc-v2-sidebar-banner';banner.innerHTML='<strong>✦</strong><small>Create your standard</small>';mini.insertAdjacentElement('afterend',banner)}
    if(main){
      const section=document.createElement('section');section.className='view gc-v2-view';section.id='view-v2systems';
      section.innerHTML='<div class="page-heading"><div class="eyebrow">VERSION 2.0 · PROGRESSION WORKSHOP</div><h2>The Concordance Expansion</h2><p class="muted">Your character identity, qualification, academy, equipment, mission progression, realms, and seasonal systems.</p></div><div id="gc-v2-content"></div>';
      main.insertBefore(section,main.firstChild);
    }
    document.addEventListener('click',e=>{const b=e.target.closest('[data-view="v2systems"]');if(b)showSystems()});
  }
  function showSystems(){
    document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-v2systems'));
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view==='v2systems'));
    render();
  }
  window.gcV2Show=showSystems;
  window.gcV2OpenAcademy=function(){tab='academy';showSystems()};
  function syncLegacyCharacter(){
    const legacy=typeof window.gcV2GetLegacyCharacter==='function'?window.gcV2GetLegacyCharacter():null;
    if(!legacy)return;
    const legacySpecies=String(legacy.species||'').toLowerCase();
    const isCreature=legacy.kind==='Creature'||!!(legacySpecies&&legacySpecies!=='human');
    const legacyCreatureMap={dragon:'Aetherwing Dragon',griffon:'Griffin',wolf:'Shadow Wolf',phoenix:'Celestial Phoenix',fox:'Celestial Fox',feline:'Manticore'};
    data.character.name=legacy.name||data.character.name;
    data.character.kind=isCreature?'Magical Creature':'Human';
    data.character.variant=legacy.variant||legacy.humanVariant||legacyCreatureMap[legacySpecies]||data.character.variant;
    data.character.specialty=legacy.specialty||data.character.specialty;
    data.character.banner={...data.character.banner,...(legacy.banner||legacy.appearance?.banner||{})};
    if(legacy.branch)data.character.branch=legacy.branch;
  }
  window.gcV2RequireAcademy=function(branchName,commander){
    syncLegacyCharacter();
    data.character.branch=branchName||data.character.branch;
    if(commander){data.academy.commander=commander.name||'Assigned Commander';const p=(commander.personality||'').toLowerCase();data.academy.commanderStyle=p.includes('compassion')||p.includes('patient')?'Friendly':p.includes('disciplined')||p.includes('direct')?'Strict':p.includes('exacting')||p.includes('demanding')?'Demanding':'Balanced';}
    data.academy.required=true;
    data.academy.graduated=false;
    data.academy.completed=[];
    tab='academy';
    persist();
    showSystems();
  };
  window.gcV2JoinVanguard=function(){
    if(!data.corps.officialPassed)return;
    data.character.branch='Concordant Vanguard Corps';
    data.character.branchId='vanguard';
    data.academy.required=true;
    data.academy.graduated=false;
    data.academy.completed=[];
    tab='academy';
    if(typeof window.gcV2Save==='function')window.gcV2Save(data);
    if(typeof window.assignBranchCommander==='function')window.assignBranchCommander();
    const commander=typeof window.gcV2GetCommander==='function'?window.gcV2GetCommander():null;
    if(commander){data.academy.commander=commander.name||'Assigned Commander';const p=(commander.personality||'').toLowerCase();data.academy.commanderStyle=p.includes('compassion')||p.includes('patient')?'Friendly':p.includes('disciplined')||p.includes('direct')?'Strict':p.includes('exacting')||p.includes('demanding')?'Demanding':'Balanced';}
    persist();
    showSystems();
  };
  const previousShowView=window.showView;
  if(typeof previousShowView==='function'){
    window.showView=function(name){
      if(data.academy.required&&!data.academy.graduated&&name!=='v2systems'&&name!=='profile'){
        if(typeof window.gcV2OpenAcademy==='function')window.gcV2OpenAcademy();
        return;
      }
      return previousShowView(name);
    };
  }
  window.gcV2GetSpecialtyEffects=function(){return {...(SPECIALTY_EFFECTS[data.character.specialty]||{})}};
  window.gcV2GetBaseBonuses=function(){
    const tiers=['Easy','Medium','Hard'],total=serverWorldState? (serverWorldState.bases||[]).reduce((sum,b)=>sum+(Number(b.level)||1),0):tiers.reduce((sum,t)=>sum+(data.progression.baseByTier[t]===null?0:Number(data.progression.baseLevels[t])||1),0);
    return {maxHealth:total*4,abilityDamage:total*.015,damageReduction:Math.min(.12,total*.01),healthRegen:total>=4?.35:0,facilityLevels:total,storageCapacity:serverWorldState?.storageCapacity||1000,resourceProduction:serverWorldState?.baseProduction||{wood:0,stone:0,essence:0}};
  };
  window.gcV2RefreshServerWorldState=refreshServerWorldState;
  window.gcV2GetServerWorldState=async function(){serverWorldState=await v2Request('/api/v2/world/state');return serverWorldState};
  window.gcV2GetServerBaseState=function(){return serverWorldState?{...serverWorldState,bases:[...(serverWorldState.bases||[])]}:null};
  window.gcV2ClaimBase=async function(tier,realmId){return await v2Request('/api/v2/world/base/claim',{tier:String(tier||''),realmId:String(realmId||'')})};
  window.gcV2UpgradeBase=async function(tier){return await v2Request('/api/v2/world/base/upgrade',{tier:String(tier||'')})};
  window.addEventListener('gc-v2-room-update',()=>{const status=$('v2-event-room-status'),roster=$('v2-event-roster');if(status)status.textContent=activeWorldRoomSocket?.readyState===1?'Connected · '+(worldRoomPlayers.size+1)+'/10 commanders online':'Not connected to a live room';if(roster)roster.textContent=[...worldRoomPlayers.values()].map(player=>player.username).join(' · ')||'Waiting for allied commanders…'});
  window.gcV2JoinWorldRoom=async function(roomId,reconnecting=false){
    if(!reconnecting)worldRoomReconnectAttempts=0;
    const targetRoomId=String(roomId||'');
    if(!targetRoomId)throw new Error('Choose a co-op room before connecting.');
    if(worldRoomReconnectTimer){clearTimeout(worldRoomReconnectTimer);worldRoomReconnectTimer=null}
    activeWorldRoomId=targetRoomId;
    const ticket=await v2Request('/api/v2/world/room/ticket',{roomId:targetRoomId});
    const socketUrl=API_BASE.replace(/^http/,'ws')+'/api/v2/world/room/connect?ticket='+encodeURIComponent(ticket.ticket);
    const socket=new WebSocket(socketUrl);activeWorldRoomSocket=socket;worldRoomPlayers.clear();let socketOpened=false;
    socket.addEventListener('message',event=>{
      let message;try{message=JSON.parse(event.data)}catch{return}
      if(message.type==='welcome'){worldRoomPlayers.clear();(message.players||[]).forEach(player=>worldRoomPlayers.set(player.playerId,player))}
      else if(message.type==='player_joined'||message.type==='player_state'){if(message.player)worldRoomPlayers.set(message.player.playerId,message.player)}
      else if(message.type==='player_left'){worldRoomPlayers.delete(message.playerId)}
      else if(message.type==='player_combat_state'){const player=worldRoomPlayers.get(message.playerId);if(player)worldRoomPlayers.set(message.playerId,{...player,hp:message.hp,maxHp:message.maxHp,downed:message.downed})}
      else if(message.type==='player_recovered'){const player=worldRoomPlayers.get(message.playerId);if(player)worldRoomPlayers.set(message.playerId,{...player,hp:message.hp,maxHp:message.maxHp,downed:false})}
      window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{type:message.type,roomId:activeWorldRoomId,message}}));
    });
    socket.addEventListener('open',()=>{socketOpened=true;worldRoomReconnectAttempts=0});
    socket.addEventListener('close',()=>{
      const shouldReconnect=socketOpened&&activeWorldRoomSocket===socket&&activeWorldRoomId===targetRoomId&&worldRoomReconnectAttempts<5;
      if(activeWorldRoomSocket===socket){activeWorldRoomSocket=null;worldRoomPlayers.clear()}
      window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{type:shouldReconnect?'reconnecting':'closed',roomId:targetRoomId,attempt:worldRoomReconnectAttempts+1}}));
      if(shouldReconnect){
        const delay=Math.min(15000,1000*(2**worldRoomReconnectAttempts));
        worldRoomReconnectAttempts++;
        worldRoomReconnectTimer=setTimeout(()=>{
          worldRoomReconnectTimer=null;
          if(!activeWorldRoomSocket&&activeWorldRoomId===targetRoomId){
            window.gcV2JoinWorldRoom(targetRoomId,true).catch(error=>{
              window.dispatchEvent(new CustomEvent('gc-v2-room-update',{detail:{type:'reconnect_failed',roomId:targetRoomId,error:error.message||'Connection could not be restored'}}));
            });
          }
        },delay);
      }
    });
    await new Promise((resolve,reject)=>{
      socket.addEventListener('open',resolve,{once:true});
      socket.addEventListener('error',()=>reject(new Error('The live co-op connection failed.')), {once:true});
    });
    localStorage.setItem('gcV2LastWorldRoomId',targetRoomId);
    const fieldStatus=window.gcV2Get2DFieldStatus?.();
    if(fieldStatus?.missionId&&(!reconnecting||Number(fieldStatus.missionStep||0)===0&&!fieldStatus.complete)){
      const restartingForRoom=!reconnecting&&(Number(fieldStatus.missionStep||0)>0||fieldStatus.complete);
      if(restartingForRoom)window.gcV2Restart2DFieldMission?.();
      const activeAttempt=window.gcV2Get2DServerAttempt?.();
      let attemptId=activeAttempt?.attemptId||'';
      if(restartingForRoom||!attemptId&&activeAttempt?.missionId!==fieldStatus.missionId)attemptId=await window.gcV2Start2DServerMission?.(true,false);
      else if(!attemptId&&activeAttempt?.missionId===fieldStatus.missionId&&activeAttempt.pending)attemptId=await window.gcV2Start2DServerMission?.(false,false);
      if(!attemptId)attemptId=await window.gcV2Start2DServerMission?.(true,false);
      if(!attemptId&&window.gcV2StartAuthoredMission){
        const created=await window.gcV2StartAuthoredMission(fieldStatus.missionId);
        attemptId=created?.attempt?.id||'';
        if(attemptId)window.gcV2Set2DServerAttempt?.(fieldStatus.missionId,attemptId);
      }
      if(!attemptId)throw new Error('The account server could not open this co-op mission attempt. '+(window.gcV2Get2DServerAttempt?.().syncError||'Check your sign-in and retry before starting the shared field.'));
      socket.send(JSON.stringify({type:'mission_start',missionId:String(fieldStatus.missionId)}));
    }
    return {roomId:activeWorldRoomId,playerCount:worldRoomPlayers.size+1};
  };
  window.gcV2GetActiveWorldRoomId=function(){return activeWorldRoomId};
  window.gcV2GetWorldRoomSocket=function(){return activeWorldRoomSocket};
  window.gcV2GetCoopPlayers=function(){return [...worldRoomPlayers.values()]};
  window.gcV2LeaveWorldRoom=function(){if(worldRoomReconnectTimer){clearTimeout(worldRoomReconnectTimer);worldRoomReconnectTimer=null}worldRoomReconnectAttempts=5;const socket=activeWorldRoomSocket;activeWorldRoomSocket=null;activeWorldRoomId=null;worldRoomPlayers.clear();if(socket)socket.close(1000,'Commander left the room')};
  window.addEventListener('beforeunload',()=>window.gcV2LeaveWorldRoom());
  window.gcV2IsAuthenticated=function(){return !!localStorage.getItem('gcSessionToken')};
  function applyRecurringOperationsStatus(status){
    if(!status?.operations)return;
    const weekly=status.operations.weekly;
    if(weekly?.claimed&&weekly.claimedReward?.keepsake){
      data.collection=data.collection||[];
      const keepsake=weekly.claimedReward.keepsake,key='operation-weekly-'+weekly.key;
      if(!data.collection.some(item=>item.key===key))data.collection.push({key,name:keepsake.name,type:'Campaign Medallion',rarity:'Epic',description:'Awarded for completing the Seven Realms Concordance Campaign across multiple realms.',registeredAt:new Date(weekly.claimedAt||Date.now()).toISOString()});
    }
  }
  function applyServerSeasonStatus(status){
    if(!status?.seasonKey)return;
    if(status.event)data.events.monthlyScenario=status.event;
    if(status.festival){
      data.events.seasonalFestival=status.festival;
      if(status.festival.claimed){
        data.collection=data.collection||[];
        const key=status.seasonKey+'-'+status.festival.id;
        if(!data.collection.some(item=>item.key===key))data.collection.push({key,name:status.festival.reward?.name||status.festival.title,type:'Seasonal Festival Relic',rarity:'Epic',description:status.festival.story,registeredAt:new Date(status.festival.claimedAt||Date.now()).toISOString()});
      }
    }
    data.events.monthlyEventKey=String(status.eventKey||'');
    if(status.monthlyEventReward)data.events.monthlyEventReward=status.monthlyEventReward;
    data.events.activeSeasonKey=String(status.seasonKey||'');
    data.events.activeSeasonLabel=String(status.seasonLabel||'');
    if(status.monthlyEventReward?.claimed){
      data.collection=data.collection||[];
      const key=String(status.eventKey||'')+'-'+status.monthlyEventReward.id;
      if(!data.collection.some(item=>item.key===key))data.collection.push({key,name:status.monthlyEventReward.name,type:'Monthly Event Relic',rarity:'Rare',description:status.event?.story||status.event?.objective||'A keepsake earned from a monthly realm campaign.',registeredAt:new Date(status.monthlyEventReward.claimedAt||Date.now()).toISOString()});
    }
    const prefix=status.seasonKey+'-';
    data.events.seasonMissionIds=(data.events.seasonMissionIds||[]).filter(entry=>!entry.startsWith(prefix)).concat((status.missionIds||[]).map(id=>prefix+id)).slice(-40);
    data.events.seasonRewards=Array.isArray(status.rewards)?status.rewards:[];
    for(const reward of data.events.seasonRewards){
      const rewardKey=status.seasonKey+'-'+reward.id;
      if(!data.events.seasonRewardKeys.includes(rewardKey))data.events.seasonRewardKeys.push(rewardKey);
      if(reward.id==='codex-sigil'){
        data.collection=data.collection||[];
        const key=status.seasonKey+'-seasonal-codex-sigil';
        if(!data.collection.some(item=>item.key===key))data.collection.push({key,name:reward.name,type:'Seasonal Relic',rarity:'Rare',description:'A keepsake earned from the second seasonal field-report milestone.',registeredAt:new Date().toISOString()});
      }
      if(reward.id==='realm-reliquary'||reward.id==='concordance-aura'){
        data.collection=data.collection||[];
        const key=status.seasonKey+'-'+reward.id;
        if(!data.collection.some(item=>item.key===key))data.collection.push({key,name:reward.name,type:reward.id==='realm-reliquary'?'Seasonal Reliquary':'Seasonal Cosmetic',rarity:reward.id==='realm-reliquary'?'Epic':'Rare',description:'Earned through the expanded five-report seasonal campaign.',registeredAt:new Date().toISOString()});
      }
      if(reward.id==='banner-flourish'){
        data.events.seasonalBannerFlourishes=data.events.seasonalBannerFlourishes||[];
        if(!data.events.seasonalBannerFlourishes.some(item=>item.season===status.seasonKey))data.events.seasonalBannerFlourishes.push({season:status.seasonKey,name:status.seasonKey.split('-')[1]+' Banner Flourish',unlockedAt:new Date().toISOString(),source:'server'});
      }
    }
  }
  function applySeasonShopStatus(status){
    if(!status?.seasonKey)return;
    data.events=data.events||{};
    seasonShopState=status;
    for(const item of status.items||[]){
      if(!item.purchased)continue;
      if(item.kind==='banner'){
        data.events.seasonalBannerFlourishes=data.events.seasonalBannerFlourishes||[];
        const key=status.seasonKey+'-'+item.id;
        if(!data.events.seasonalBannerFlourishes.some(entry=>entry.key===key))data.events.seasonalBannerFlourishes.push({key,season:status.seasonKey,name:item.name,unlockedAt:new Date(item.purchasedAt||Date.now()).toISOString(),source:'server'});
      }else{
        data.collection=data.collection||[];
        const key=status.seasonKey+'-'+item.id;
        if(!data.collection.some(entry=>entry.key===key))data.collection.push({key,name:item.name,type:item.kind==='aura'?'Seasonal Cosmetic':'Seasonal Relic',rarity:'Rare',description:item.description,registeredAt:new Date(item.purchasedAt||Date.now()).toISOString()});
      }
    }
  }
  window.gcV2RecordSeasonalMission=async function(missionId){
    const id=String(missionId||'');
    if(!/^(aether|verdant|pyra|tide|sky|umbra|frost)-0[1-3]$/.test(id))return false;
    const now=new Date(),seasonKey=serverSeasonKey(now);
    if(localStorage.getItem('gcSessionToken')){
      try{
        const status=await v2Request('/api/v2/world/season',{missionId:id,seasonKey});
        applyServerSeasonStatus(status);persist();await refreshServerWorldState();return status;
      }catch(error){console.warn('Seasonal campaign progress could not be verified by the account server:',error.message);return {ok:false,error:error.message};}
    }
    const entry=seasonKey+'-'+id;
    if(!data.events.seasonMissionIds.includes(entry)){data.events.seasonMissionIds.push(entry);data.events.seasonMissionIds=data.events.seasonMissionIds.slice(-40);}
    const rewardKey=seasonKey+'-banner-flourish';
    if(data.events.seasonMissionIds.filter(x=>x.startsWith(seasonKey+'-')).length>=3&&!data.events.seasonRewardKeys.includes(rewardKey)){
      data.events.seasonRewardKeys.push(rewardKey);data.events.seasonalBannerFlourishes=data.events.seasonalBannerFlourishes||[];
      data.events.seasonalBannerFlourishes.push({season:seasonKey,name:seasonKey.split('-')[1]+' Banner Flourish',unlockedAt:new Date().toISOString(),source:'local'});
    }
    persist();return {ok:true,localOnly:true};
  };
  window.gcV2StartAuthoredMission=async function(missionId){return await v2Request('/api/v2/world/mission/start',{missionId:String(missionId||'')})};
  window.gcV2AdvanceAuthoredMission=async function(attemptId,event,details={}){return await v2Request('/api/v2/world/mission/objective',{attemptId:String(attemptId||''),event:String(event||''),...(event==='trial'?{proof:Array.isArray(details.proof)?details.proof:[]}:{})})};
  window.gcV2CompleteAuthoredMission=async function(missionId,attemptId,roomId){return await v2Request('/api/v2/world/mission/complete',{missionId:String(missionId||''),attemptId:String(attemptId||''),roomId:String(roomId||'')})};
  window.gcV2RecoverPendingMissionReward=async function(){
    const pending=await v2Request('/api/v2/world/mission/recover');
    if(!pending.attempt)return {ok:true,recovered:false};
    const attempt=pending.attempt,roomId=localStorage.getItem('gcV2LastWorldRoomId')||'';
    let result;
    try{result=await window.gcV2CompleteAuthoredMission(attempt.missionId,attempt.id,roomId)}
    catch(error){if(!roomId)throw error;result=await window.gcV2CompleteAuthoredMission(attempt.missionId,attempt.id,'')}
    try{const now=new Date(),seasonKey=serverSeasonKey(now);const status=await v2Request('/api/v2/world/season',{missionId:attempt.missionId,seasonKey});applyServerSeasonStatus(status);persist()}catch(error){console.warn('Recovered mission reward; seasonal status will synchronize later:',error.message)}
    return {...result,recovered:true,recoveredMissionId:attempt.missionId};
  };
  if(localStorage.getItem('gcSessionToken'))window.gcV2RecoverPendingMissionReward().then(()=>{pendingRewardRecoveryChecked=true}).catch(error=>console.warn('Pending mission reward recovery will retry after account synchronization:',error.message));
  window.gcV2CraftAuthoredItem=async function(recipeId){return await v2Request('/api/v2/world/craft',{recipeId:String(recipeId||'')})};
  window.gcV2CraftConsumable=async function(itemId){return await v2Request('/api/v2/world/items/craft',{itemId:String(itemId||'')})};
  window.gcV2UseConsumable=async function(itemId){const result=await v2Request('/api/v2/world/items/use',{itemId:String(itemId||'')});await refreshServerWorldState();return result};

  window.gcV2GetPlayerVisual=function(){
    return {
      name:data.character.name||'Wayfarer',
      kind:data.character.kind||'Human',
      variant:data.character.variant||'Hybrid',
      branch:data.character.branch||'',
      specialty:data.character.specialty||'',
      banner:{...data.character.banner}
    };
  };
  window.gcV2GetFieldProgress=function(){return data.progression.fieldTrial?{...data.progression.fieldTrial}:null};
  window.gcV2SaveFieldProgress=function(progress){
    const p=progress||{};
    data.progression.fieldTrial={
      npcMet:!!p.npcMet,
      chestOpened:!!p.chestOpened,
      enemyDefeated:!!p.enemyDefeated,
      playerHealth:Math.max(0,Math.min(100,Number.isFinite(Number(p.playerHealth))?Number(p.playerHealth):100))
    };
    persist();
  };
  window.gcV2HasCompletedFieldMission=function(){return data.progression.completedMissions.includes('field-trial-verdant-frontier')};
  window.gcV2CompleteFieldMission=function(){
    const id='field-trial-verdant-frontier',field=data.progression.fieldTrial;
    if(!field?.npcMet||!field?.chestOpened||!field?.enemyDefeated||data.progression.completedMissions.includes(id))return false;
    data.progression.completedMissions.push(id);
    if(!data.progression.achievements.includes('Verdant Frontier Surveyor'))data.progression.achievements.push('Verdant Frontier Surveyor');
    const resourceBonus=(SPECIALTY_EFFECTS[data.character.specialty]||{}).resourceBonus||0;
    data.progression.materials.wood+=Math.ceil(3*(1+resourceBonus));
    data.progression.materials.stone+=Math.ceil(2*(1+resourceBonus));
    data.progression.materials.essence+=Math.ceil(1*(1+resourceBonus));
    persist();
    return true;
  };
  window.addEventListener('gc-v2-save-loaded',()=>{data=load();ensureStarterGear();render();syncExamStatus();if(localStorage.getItem('gcSessionToken'))refreshServerWorldState().then(()=>render())});
  window.gcV2ModuleLoaded=true;
  addView();
  try{ensureStarterGear();persist()}catch(error){console.error('Version 2 progression save initialization failed:',error)}
  render();
  syncExamStatus();
  if(localStorage.getItem('gcSessionToken'))refreshServerWorldState().then(()=>render());
})();