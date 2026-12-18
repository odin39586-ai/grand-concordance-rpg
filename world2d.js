/* The Grand Concordance — 2D top-down adventure foundation.
   Canvas renderer, keyboard/touch controls, realm palette switching, combat and interactions. */
(() => {
  'use strict';
  const canvas = document.getElementById('gc2d-canvas');
  if (!canvas) return;
  let ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const dungeonRealm={id:"dungeon",name:"Endgame Dungeons",palette:{sky:"#1d1b2d",ground:"#393548",foliage:"#51445c",canopy:"#292336",rock:"#777184",water:"#354b66",path:"#8e7c9d",accent:"#d4a8f0"},missions:[
    {id:"dungeon-01",title:"Vault of the First Concord",act:"Endgame Dungeon · Rank 61",brief:"Descend beneath the first treaty hall, restore the three seal pylons and defeat the Warden before the vault collapses.",objectives:["Secure the sealed entrance and map the vault patrols.","Restore three ancient pylons and recover the concordance key.","Defeat the Concordant Warden and extract the vault record."],reward:{wood:4,stone:5,essence:6}},
    {id:"dungeon-02",title:"The Drowned Crown",act:"Endgame Dungeon · Rank 70",brief:"Cross the flooded throne galleries, break the tide locks and silence the ancient crown-beast beneath the abyss.",objectives:["Chart the flooded galleries and secure a dry route.","Break the three tide locks while surviving abyssal pressure.","Defeat the Maw of the Drowned Crown and recover its heart-seal."],reward:{wood:5,stone:6,essence:8}},
    {id:"dungeon-03",title:"The Ebonwing Catacombs",act:"Endgame Dungeon · Rank 80",brief:"Enter the buried aerie, disrupt the shadow roosts and confront the Sovereign in a chained multi-phase trial.",objectives:["Scout the buried aerie and disable its warning roosts.","Break the shadow anchors while countering coordinated ambushes.","Defeat the Hollowwing Sovereign and seal the catacomb breach."],reward:{wood:7,stone:7,essence:12}}
  ]};
  const worlds = [...(window.GC_V2_WORLDS?.realms || []),dungeonRealm];
  const realmMap = new Map(worlds.map(realm => [realm.id, realm]));
  const fallback = {id:'verdant',name:'Verdant Reach',palette:{sky:'#172a2c',ground:'#536b48',foliage:'#526c45',canopy:'#38533d',rock:'#77796a',water:'#527d8a',path:'#a58d65',accent:'#d7b75e'}};
  const palettes = {
    aether:{ground:'#8a8059',foliage:'#65754b',canopy:'#40533d',rock:'#77796a',water:'#527d8a',path:'#b49a6c',accent:'#f0d28a'},
    verdant:{ground:'#536b48',foliage:'#526c45',canopy:'#294b39',rock:'#66715a',water:'#427b7c',path:'#a58d65',accent:'#d7b75e'},
    pyra:{ground:'#65483c',foliage:'#76503a',canopy:'#422d2a',rock:'#66504b',water:'#8d5142',path:'#b47b55',accent:'#ff9b52'},
    tide:{ground:'#54716d',foliage:'#527b70',canopy:'#315a57',rock:'#627b7e',water:'#347e98',path:'#b6a47a',accent:'#80d7d5'},
    sky:{ground:'#718078',foliage:'#66806e',canopy:'#3e5d62',rock:'#87939a',water:'#6ba0b2',path:'#b8b7a0',accent:'#b9dfff'},
    umbra:{ground:'#403f50',foliage:'#4e5361',canopy:'#292d40',rock:'#55566b',water:'#444d70',path:'#777184',accent:'#bd9be8'},
    frost:{ground:'#9aa8a7',foliage:'#6d8883',canopy:'#46636a',rock:'#aab8bd',water:'#6b9caf',path:'#c8c9bb',accent:'#d7f1f5'},
    dungeon:{ground:'#393548',foliage:'#51445c',canopy:'#292336',rock:'#777184',water:'#354b66',path:'#8e7c9d',accent:'#d4a8f0'}
  };
  const commanderSprites = {};
  const commanderSpritePaths = {
    terrafort:'assets/sprites/commander-terrafort.svg',
    naval:'assets/sprites/commander-naval.svg',
    aerial:'assets/sprites/commander-aerial.svg',
    vanguard:'assets/sprites/commander-vanguard.svg'
  };
  for (const [branch,src] of Object.entries(commanderSpritePaths)) {
    const sprite = new Image();
    sprite.decoding = 'async';
    sprite.onload = () => { commanderSprites[branch] = sprite; };
    sprite.src = src;
  }
  const guardianSprites = {}, creatureSprites = {}, environmentSprites = {};
  const patrolAtlas = new Image();
  patrolAtlas.decoding = 'async';
  patrolAtlas.src = 'assets/sprites/patrol-archetypes.svg';
  const PATROL_SPRITE_INDEX = Object.freeze({
    'aether-01':0,
    'aether-02':1,
    'aether-03':2,
    'verdant-01':3,
    'verdant-02':4,
    'verdant-03':5,
    'pyra-01':6,
    'pyra-02':7,
    'pyra-03':8,
    'tide-01':9,
    'tide-02':10,
    'tide-03':11,
    'sky-01':12,
    'sky-02':13,
    'sky-03':14,
    'umbra-01':15,
    'umbra-02':16,
    'umbra-03':17,
    'frost-01':18,
    'frost-02':19,
    'frost-03':20
  });
  const PATROL_ARCHETYPE_NAMES = ["Oathbound Page","Standard-Breaker","Censure Adept","Briar Stalker","Memory Double","Canopy Bulwark","Cinder Runner","Forge Sentry","Magma Channeler","Undertow Raider","Choir Cantor","Trench Lurker","Gale Harrier","Cloudwing Diver","Storm Arbalist","Coldflame Shade","Prism Watcher","Mirror Reaver","Rime Colossus","Lattice Sentinel","Titanwake Herald"];
  const characterSpriteAtlas = new Image();
  characterSpriteAtlas.decoding = 'async';
  characterSpriteAtlas.src = 'assets/sprites/character-roster.svg';
  const jobCombatAtlas = new Image();
  jobCombatAtlas.decoding = 'async';
  jobCombatAtlas.src = 'assets/sprites/job-combat-atlas.svg';
  const HUMAN_SPRITE_IDS = ['human-hybrid','human-mage','human-knight','human-ranger','human-scholar'];
  const CREATURE_SPRITE_IDS = ['dragon','ember-dragon','frost-dragon','verdant-dragon','storm-dragon','phoenix','moon-phoenix','griffon','hippogriff','kitsune','fox','wolf','dire-wolf','moon-stag','crystal-elk','thunder-roc','basilisk','wyvern','drake','serpent-wyrm','leviathan','siren','naga','faerie','dryad','golem','stoneborn-giant','unicorn','pegasus','manticore'];
  const CREATURE_VARIANT_IDS = {'Aetherwing Dragon':'dragon','Ember Dragon':'ember-dragon','Frost Dragon':'frost-dragon','Verdant Dragon':'verdant-dragon','Storm Dragon':'storm-dragon','Celestial Phoenix':'phoenix','Moon Phoenix':'moon-phoenix','Griffin':'griffon','Hippogriff':'hippogriff','Kitsune':'kitsune','Celestial Fox':'fox','Shadow Wolf':'wolf','Dire Wolf':'dire-wolf','Moon Stag':'moon-stag','Crystal Elk':'crystal-elk','Thunder Roc':'thunder-roc','Basilisk':'basilisk','Wyvern':'wyvern','Drake':'drake','Serpent Wyrm':'serpent-wyrm','Leviathan':'leviathan','Siren':'siren','Naga':'naga','Faerie':'faerie','Dryad':'dryad','Golem':'golem','Stoneborn Giant':'stoneborn-giant','Unicorn':'unicorn','Pegasus':'pegasus','Manticore':'manticore'};
  function getActiveCharacterSpriteId(character=window.gcV2GetActiveCharacter?.()){
    const variant=String(character?.variant||'Hybrid');
    const kind=String(character?.kind||'Human').toLowerCase();
    if(!kind.includes('creature')&&HUMAN_SPRITE_IDS.includes('human-'+variant.toLowerCase()))return 'human-'+variant.toLowerCase();
    const species=String(character?.species||'');
    if(CREATURE_SPRITE_IDS.includes(species))return species;
    return CREATURE_VARIANT_IDS[variant]||'dragon';
  }
  const realmSpriteIds = ['aether','verdant','pyra','tide','sky','umbra','frost'];
  for (const realm of realmSpriteIds) {
    const guardian = new Image(), creature = new Image(), environment = new Image();
    guardian.decoding = creature.decoding = environment.decoding = 'async';
    guardian.onload = () => { guardianSprites[realm] = guardian; };
    creature.onload = () => { creatureSprites[realm] = creature; };
    environment.onload = () => { environmentSprites[realm] = environment; cachedWorldBackground=null; };
    guardian.src = 'assets/sprites/guardian-'+realm+'.svg';
    creature.src = 'assets/sprites/creature-'+realm+'.svg';
    environment.src = 'assets/sprites/environment-'+realm+'.svg';
  }
  const state = {
    realm:'verdant', missionId:'verdant-01', missionStep:0, width:1920, height:1200, viewportWidth:960, viewportHeight:600, cameraX:0, cameraY:0, last:0, running:false,
    player:{x:480,y:420,r:15,hp:100,maxHp:100,speed:185,faceX:0,faceY:-1,attack:0,invuln:0,hitUntil:0},
    keys:new Set(), touch:new Set(), sigils:[], enemies:[], particles:[], abilityBursts:[], chest:{x:760,y:180,opened:false},
    scout:{x:220,y:185,spoken:false}, complete:false, failed:false, tacticalMode:false, tacticalBattle:null, playerId:null, dialogue:false, message:'Find the three realm sigils hidden around the frontier.',
    cooldown:0, time:0, wardTimer:0, focusTimer:0, trial:null, moving:false, coopMission:null, beacons:[], nextSigilIndex:0, moveX:0, moveY:0, moveSprint:false, bossTelegraph:null, enemyComboTelegraph:null, downed:false, guardUntil:0, evadeUntil:0, seasonalModifier:null, worldEvent:null, seasonalApplied:false, realmEchoSeen:false
  };
  const palette = () => palettes[state.realm] || palettes.verdant;
  const activeRealm = () => realmMap.get(state.realm) || fallback;
  const missionsForRealm = () => activeRealm().missions || [];
  const activeMission = () => missionsForRealm().find(m=>m.id===state.missionId) || missionsForRealm()[0] || {id:'field-trial',title:'Frontier Field Trial',act:'Field Operations',brief:'Secure the frontier.',objectives:['Meet the field scout','Recover three realm sigils','Defeat the corrupted sentinels','Open the supply cache and report back'],reward:{wood:1,stone:1,essence:1}};
  // Each authored mission now receives a distinct field plan rather than reusing
  // identical objective coordinates. The realm palette/props provide its biome;
  // this plan changes the route, staging area, trace locations and encounter line.
  function missionLayout(){
    const index=Math.max(0,missionsForRealm().findIndex(m=>m.id===state.missionId));
    const plans=[
      {route:0,scout:[.18,.36],sigils:[[.25,.25],[.77,.42],[.49,.57]],cache:[.84,.79],enemies:[[.68,.64],[.34,.56]],boss:[.67,.43],landmark:[0,0]},
      {route:1,scout:[.78,.22],sigils:[[.22,.68],[.51,.28],[.82,.57]],cache:[.17,.78],enemies:[[.42,.48],[.72,.72]],boss:[.32,.36],landmark:[-.12,.08]},
      {route:2,scout:[.5,.18],sigils:[[.18,.46],[.8,.24],[.64,.72]],cache:[.5,.84],enemies:[[.28,.62],[.76,.52]],boss:[.5,.56],landmark:[.12,.1]}
    ];
    const plan=plans[index%plans.length];
    const realmIndex=Math.max(0,worlds.findIndex(r=>r.id===state.realm));
    // Deterministic realm+mission offset gives every authored assignment its own
    // field route while keeping the co-op encounter coordinates reproducible.
    const shift=(((realmIndex*3+index)%7)-3)*.012;
    return {
      ...plan,
      scout:[clamp(plan.scout[0]+shift,.12,.88),plan.scout[1]],
      sigils:plan.sigils.map(([x,y],i)=>[clamp(x+(i-1)*shift,.12,.88),y]),
      cache:[clamp(plan.cache[0]-shift,.12,.88),plan.cache[1]],
      enemies:plan.enemies.map(([x,y],i)=>[clamp(x+(i?shift:-shift),.12,.88),y]),
      boss:[clamp(plan.boss[0]+shift,.12,.88),plan.boss[1]]
    };
  }
  function missionContactName(){
    return ({aether:'Archivist Maelin',verdant:'Scout Elowen',pyra:'Forgewarden Kera',tide:'Harbourmaster Neris',sky:'Aerial Captain Vael',umbra:'Lanternkeeper Sable',frost:'Watch-Captain Haldor'})[state.realm]||'Field Contact';
  }
  function missionMechanic(){const script=MISSION_SCRIPTS[state.missionId];return script?{id:script.kind,name:script.name,hint:script.prompt}:{id:'field-trial',name:'Field Trial',hint:'Complete the mission-specific field script.'};}
  // Twenty-one authored field scripts. Each assignment has its own puzzle grammar,
  // ordered beats, interaction rules and named guardian attack vocabulary.
  const MISSION_SCRIPTS={
    'aether-01':{name:'Harmonic Archive Cipher',kind:'sequence',prompt:'Read the treaty seals from oldest to newest: Bronze, Silver, Gold, then activate them in that order.',nodes:['Bronze Seal','Silver Seal','Gold Seal'],order:[0,1,2],boss:'The Oathbound Scribe',moves:[['edict-wave','A line of oathfire sweeps the archive',.9,1.4,52,1],['ink-bind','A binding sigil erupts beneath you',.7,1.2,40,1.1],['verdict-pulse','A circular verdict pulse expands',1.1,1.7,88,1.2]]},
    'aether-02':{name:'Crownwatch Courier Signal',kind:'timing',prompt:'The courier signal only holds when the beacon flame is bright. Activate each beacon during its gold pulse.',nodes:['North Crownwatch Beacon','South Road Beacon'],order:[0,1],rate:2.4,window:.48,boss:'The Oathbound Standard-Bearer',moves:[['banner-charge','The standard-bearer charges in a straight line',.7,1.2,74,1.1],['rally-ring','A rally shockwave bursts outward',1,1.6,82,1],['standard-slam','The war standard crashes down',.85,1.5,54,1.3]]},
    'aether-03':{name:'Seven-Emblem Tribunal',kind:'rotate',prompt:'Turn the tribunal emblems until each shows the judge’s mark. The required faces are shown beside each plinth.',nodes:['Mercy Emblem','Memory Emblem','Unity Emblem'],targets:[2,0,3],boss:'The Ashen Chancellor',moves:[['censure-cone','A fan of burning censure sweeps forward',.8,1.45,70,1.15],['edict-wave','A line of oathfire sweeps the chamber',.65,1.3,92,1],['verdict-pulse','A full-circle verdict pulse detonates',1.1,1.8,104,1.25]]},
    'verdant-01':{name:'Whisperleaf Tracking',kind:'trail',prompt:'Follow the living trail. Only the leaf that glows after the previous one is safe to touch.',nodes:['Dewdrop Leaf','Moonlit Leaf','Heartroot Leaf','Whisperleaf Crown'],order:[2,0,3,1],boss:'The Rootbound Trailkeeper',moves:[['root-snare','Roots burst from the earth beneath you',.8,1.3,46,1],['thorn-fan','A fan of thorns sweeps the clearing',.75,1.35,72,1.05],['briar-ring','A briar ring closes around the guardian',1.05,1.65,86,1.2]]},
    'verdant-02':{name:'Watchtower Memory Lens',kind:'pairs',prompt:'The lens remembers in pairs. Find the two matching battle sigils, then the two matching village sigils.',nodes:['Battle Sigil A','Village Sigil A','Battle Sigil B','Village Sigil B'],pairs:[0,1,0,1],boss:'The Memory Echo Warden',moves:[['echo-double','A memory double strikes from the opposite side',.65,1.2,56,1],['lens-flare','The lens releases a blinding ring',.95,1.5,84,1.15],['false-charge','A false image charges before the true strike',.75,1.35,68,1.1]]},
    'verdant-03':{name:'Heartwood Pulse Trial',kind:'hold',prompt:'Stand within each heartwood circle until its pulse stabilizes. Leaving the circle resets its growth.',nodes:['Root Heart','Bough Heart','Crown Heart'],hold:2.2,boss:'The Thornwake Guardian',moves:[['root-snare','Roots erupt beneath your feet',.75,1.25,48,1],['canopy-crush','A falling canopy crashes into the grove',1.1,1.65,76,1.2],['heartwood-pulse','A heartwood shockwave radiates outward',.9,1.5,96,1.1]]},
    'pyra-01':{name:'Emberglass Vent Survey',kind:'vent',prompt:'Bleed pressure from the vents in descending heat order. A vent flashes white just before it becomes safe.',nodes:['Cinder Vent','Glass Vent','Caldera Vent'],order:[1,2,0],rate:3.1,window:.42,boss:'The Cinderbound Overseer',moves:[['ash-burst','A cone of ash bursts from the forge floor',.65,1.25,66,1.05],['slag-line','A molten line cuts across the pass',.85,1.4,92,1.15],['furnace-pulse','A furnace pulse expands from the overseer',1.05,1.7,100,1.3]]},
    'pyra-02':{name:'Master Forge Balance',kind:'balance',prompt:'Balance the three forge wheels. Each turn raises one furnace and lowers the next; stop when all three marks align.',nodes:['Air Wheel','Coal Wheel','Iron Wheel'],targets:[1,2,1],boss:'The Furnace Pattern Sentinel',moves:[['slag-line','A line of slag sweeps the forge',.7,1.3,96,1.1],['hammer-fall','A colossal hammer crashes down',1.1,1.6,58,1.35],['forge-ring','The furnace releases a burning ring',.9,1.5,104,1.2]]},
    'pyra-03':{name:'Living-Fire Covenant',kind:'survive',prompt:'Keep the covenant brazier contained through three surges. Stay inside the ward circle while the flame tests your resolve.',nodes:['Covenant Brazier'],hold:6.5,boss:'The Molten Covenant',moves:[['magma-lunge','The covenant lunges in a molten line',.6,1.2,84,1.1],['eruption-cross','Four eruptions cross the caldera',.85,1.5,100,1.25],['living-inferno','A wide inferno pulse engulfs the arena',1.15,1.8,116,1.4]]},
    'tide-01':{name:'Tideward Calibration',kind:'tide',prompt:'Calibrate each wardstone at low tide. The waterline recedes in a repeating rhythm; act only at the trough.',nodes:['Harbour Wardstone','Outer Reef Wardstone','Sea-Gate Wardstone'],order:[0,2,1],rate:1.8,window:.38,boss:'The Abyssal Wardbreaker',moves:[['undertow-pull','An undertow drags you toward the guardian',.8,1.3,80,1],['reef-spear','A reef spear thrusts in a straight line',.65,1.2,94,1.1],['surge-wall','A wall of water crashes across the shore',1,1.6,110,1.25]]},
    'tide-02':{name:'Reliquary Tide Script',kind:'decode',prompt:'Rotate each drowned tablet through its glyph wheel until the translated rune matches the tide-script target shown beneath it.',nodes:['Shore Glyph','Current Glyph','Abyss Glyph','Return Glyph'],targets:[1,2,0,1],boss:'The Reliquary Deep-Speaker',moves:[['sonic-lance','A focused song-lance pierces the hall',.7,1.25,96,1.05],['undertow-pull','A current pulls you off your footing',.9,1.4,78,1],['drowned-choir','A circular chorus shockwave erupts',1.1,1.7,108,1.25]]},
    'tide-03':{name:'Leviathan False Beacon',kind:'disable',prompt:'The false beacon drifts between channels. Catch it while it pauses, then disable its two echo anchors.',nodes:['False Beacon','East Echo Anchor','West Echo Anchor'],boss:'The Choir of the Deep',moves:[['sonic-lance','A narrow sonic lance tracks your position',.6,1.2,104,1.1],['undertow-pull','The trench current pulls inward',.8,1.35,88,1],['leviathan-chorus','A huge circular chorus wave expands',1.15,1.8,120,1.3]]},
    'sky-01':{name:'Thunderstep Conductor Chain',kind:'chain',prompt:'Connect the storm conductors without breaking the chain. Reach each conductor before the charge fades.',nodes:['Ridge Conductor','Spires Conductor','Cloudrest Conductor','Monastery Conductor'],order:[0,2,1,3],limit:18,boss:'The Stormwing Conductor',moves:[['dive-line','A high-speed dive cuts across the ridge',.55,1.15,104,1.05],['gust-ring','A ring of compressed wind bursts outward',.8,1.4,88,1.1],['lightning-lane','A lightning lane flashes across the arena',.95,1.55,112,1.2]]},
    'sky-02':{name:'Aurelion Raider Flag Capture',kind:'capture',prompt:'Capture each lift-platform flag. Remain in its circle until the raider signal is fully replaced.',nodes:['Lower Lift Flag','East Platform Flag','Upper Lift Flag'],hold:1.7,boss:'The Stormwing Captain',moves:[['dive-line','The captain dives through your position',.5,1.1,92,1],['gust-ring','A compressed wind ring expands',.75,1.35,100,1.1],['wing-scissor','A double wing-sweep crosses the platform',.9,1.5,116,1.25]]},
    'sky-03':{name:'Tempest Bastion Grounding Trial',kind:'dodge',prompt:'Ground the conductors between lightning strikes. The warning flash marks the safe interaction window.',nodes:['West Lightning Rod','Central Lightning Rod','East Lightning Rod'],order:[1,0,2],rate:2.7,window:.4,boss:'The Thunder Regent',moves:[['dive-line','The Regent dives along a marked lane',.48,1.05,112,1.05],['lightning-lane','A lightning lane splits the arena',.72,1.3,124,1.2],['tempest-storm','A storm burst strikes the entire platform',1,1.65,132,1.35]]},
    'umbra-01':{name:'Lanternless Shadow Pursuit',kind:'shadow',prompt:'Only one shadow is real at a time. Touch the lantern mark that carries a living flame; false shadows vanish.',nodes:['North Shadow','West Shadow','East Shadow','South Shadow'],order:[3,0,2,1],rate:1.6,boss:'The Coldflame Shade',moves:[['shade-step','The shade blinks before striking',.6,1.2,70,1],['false-self','A false self attacks from behind',.75,1.35,88,1.1],['blackout-ring','A darkness ring closes inward',1,1.6,104,1.25]]},
    'umbra-02':{name:'Hollow Observatory Mirror Alignment',kind:'mirror',prompt:'Align the observatory mirrors in the order Zenith, Lower, Dusk. Finish one beam before turning the next mirror.',nodes:['Lower Mirror','Zenith Mirror','Dusk Mirror'],order:[1,0,2],targets:[1,3,0],boss:'The Observatory Sentinel',moves:[['prism-ray','A reflected ray sweeps across the floor',.65,1.25,96,1.05],['mirror-split','Two reflected images strike in sequence',.8,1.4,80,1.1],['starless-burst','A starless burst erupts from the chart',1.05,1.7,112,1.3]]},
    'umbra-03':{name:'Mirror Archivist Counter-Seal',kind:'counter',prompt:'The Archivist repeats your last movement. Counter each reflection by interacting during the brief violet flash.',nodes:['First Reflection','Second Reflection','True Reflection'],order:[2,0,1],rate:2.2,window:.32,boss:'The Mirror Archivist',moves:[['mirror-copy','A copied strike mirrors your last direction',.58,1.15,84,1],['prism-ray','A reflected ray sweeps the chamber',.78,1.4,104,1.15],['memory-shatter','The archive shatters into a radial burst',1.05,1.7,118,1.3]]},
    'frost-01':{name:'Glacier Watchfire Relay',kind:'watchfire',prompt:'Relight the watchfires in the order of the old patrol route: valley, ridge, gate. Each flame must remain lit.',nodes:['Valley Watchfire','Ridge Watchfire','Gate Watchfire'],order:[1,0,2],boss:'The Frostbound Trailbreaker',moves:[['ice-charge','The colossus charges through the snow',.9,1.4,94,1.15],['shard-fan','A fan of ice shards sweeps outward',.75,1.3,106,1.1],['whiteout-pulse','A whiteout shockwave fills the field',1.1,1.7,120,1.3]]},
    'frost-02':{name:'Shiverdeep Crystal Lattice',kind:'lattice',prompt:'Tune the three crystals to the same resonance. Each crystal has a different starting phase and rotates one step at a time.',nodes:['Deep Crystal','Glacier Crystal','Vault Crystal'],targets:[2,2,2],boss:'The Glacial Lattice Keeper',moves:[['ice-quake','A ground quake fractures the cavern floor',.9,1.45,82,1.1],['shard-fan','A fan of ice shards cuts across the chamber',.7,1.25,112,1.15],['crystal-storm','A storm of crystal fragments bursts outward',1.15,1.8,124,1.35]]},
    'frost-03':{name:'Titanwake Unity Trial',kind:'unity',prompt:'Stand at each of the three gate marks, then return to the central seal. The vault opens only when every mark has felt your presence.',nodes:['Memory Gate','Courage Gate','Unity Gate','Central Seal'],order:[0,2,1,3],boss:'The Titanwake Warden',moves:[['titan-stomp','A titan stomp shakes the vault',1,1.5,96,1.2],['glacier-sweep','A glacier-wide sweep crosses the hall',.9,1.45,122,1.25],['last-gate-crush','The Warden crushes the central seal',1.2,1.9,138,1.45]]}
  };
  // Attach the 119 extended-campaign puzzle scripts supplied by the authored realm
  // catalogue. Their five-node ordered proofs are also validated by the Worker.
  for(const realm of worlds){
    for(const mission of (realm.missions||[])){
      if(!mission.fieldPlan||MISSION_SCRIPTS[mission.id])continue;
      const plan=mission.fieldPlan;
      MISSION_SCRIPTS[mission.id]={name:mission.title+' — '+plan.name,kind:plan.kind,prompt:plan.prompt,nodes:plan.nodes,order:plan.order,rate:plan.rate,window:plan.window,hold:plan.hold,limit:plan.limit,boss:mission.boss,moves:plan.moves||[]};
    }
  }
  const missionScript=()=>MISSION_SCRIPTS[state.missionId]||MISSION_SCRIPTS['verdant-01'];
  function createMissionTrial(){
    const script=missionScript(),layout=missionLayout();
    const spots=[[.22,.28],[.76,.3],[.5,.55],[.24,.7],[.78,.76]];
    return {kind:script.kind,progress:0,solved:false,elapsed:0,started:state.time,selected:[],proof:[],nodes:script.nodes.map((label,i)=>({label,x:state.width*spots[i%spots.length][0],y:state.height*spots[i%spots.length][1],baseX:state.width*spots[i%spots.length][0],baseY:state.height*spots[i%spots.length][1],rotation:0,hold:0,active:false,lit:false,pair:script.pairs?.[i]??-1}))};
  }
  function trialPulseOpen(){const script=missionScript(),rate=script.rate||2,phase=(Math.sin(state.time*rate)+1)/2;return phase>(1-(script.window||.4))&&phase<.98;}
  function recordTrialAction(index){if(state.trial&&!state.trial.solved)state.trial.proof.push(Number(index));}
  function solveTrial(){state.trial.solved=true;queueServerObjective('trial',{proof:state.trial.proof.slice()});state.message=missionScript().name+' complete. The field traces are now accessible.';updateHud();}
  function interactTrial(){
    const trial=state.trial,script=missionScript(),p=state.player;
    if(!trial||trial.solved||state.missionStep!==1)return false;
    const index=trial.nodes.findIndex(node=>distance(p,node)<66);
    if(index<0)return false;
    const node=trial.nodes[index],kind=script.kind;trial.lastNodeIndex=index;
    if(['sequence','trail','chain','watchfire','unity'].includes(kind)){
      const expected=script.order[trial.progress];
      if(index!==expected){trial.progress=0;trial.selected=[];trial.proof=[];if(kind==='watchfire')trial.nodes.forEach(item=>item.done=false);state.message='Wrong mark. The field script resets; study the clues and try again.';}
      else {trial.selected.push(index);recordTrialAction(index);trial.progress++;if(kind==='watchfire')node.done=true;state.message=node.label+' attuned ('+trial.progress+'/'+script.order.length+').';if(trial.progress>=script.order.length)solveTrial();}
    }else if(['timing','vent','tide','dodge','counter'].includes(kind)){
      const phase=(Math.sin(state.time*(script.rate||2))+1)/2;
      const inWindow=kind==='tide'?phase<(script.window||.38):trialPulseOpen();
      const safe=kind!=='dodge'||(!state.moving&&!state.hazards.some(h=>distance(p,h)<h.r));
      const facing=kind!=='counter'||((node.x-p.x)*p.faceX+(node.y-p.y)*p.faceY)>0;
      if(!inWindow||!safe||!facing){state.message=kind==='tide'?'Wait for the low-tide trough.':kind==='dodge'?'Evade the lightning lane, then ground the rod while standing clear.':kind==='counter'?'Face the reflection and counter during its violet flash.':'The pulse is unstable. Wait for the correct signal window.';}
      else if(index!==(script.order[trial.progress]??0)){trial.progress=0;trial.proof=[];state.message='The signal sequence broke. Begin again.';}
      else {recordTrialAction(index);trial.progress++;state.message=(kind==='vent'?'Vent pressure released. ':kind==='tide'?'Wardstone calibrated. ':'Perfect timing. ')+'('+trial.progress+'/'+script.order.length+').';if(trial.progress>=script.order.length)solveTrial();}
    }else if(kind==='balance'){
      if(index!==[0,0,2][trial.proof.length]){state.message='The coupled wheels must be turned in the indicated order.';return true;}
      recordTrialAction(index);node.rotation=(node.rotation+1)%4;
      const next=trial.nodes[(index+1)%trial.nodes.length];next.rotation=(next.rotation+3)%4;
      state.message='Coupled forge wheels shifted. Align all three balance marks.';
      if(trial.nodes.every((item,i)=>item.rotation===script.targets[i]))solveTrial();
    }else if(kind==='mirror'){
      const expected=script.order[trial.progress];
      if(index!==expected){state.message='Finish the currently illuminated mirror before turning another.';}
      else {recordTrialAction(index);node.rotation=(node.rotation+1)%4;if(node.rotation===script.targets[index]){trial.progress++;state.message=node.label+' beam aligned ('+trial.progress+'/'+script.order.length+').';if(trial.progress>=script.order.length)solveTrial();}else state.message=node.label+' beam is still misaligned.';}
    }else if(kind==='decode'){
      if(index!==[0,1,1,2,2,2,2,3][trial.proof.length]){state.message='Follow the glyph sequence shown in the archive.';return true;}
      recordTrialAction(index);node.rotation=(node.rotation+1)%4;state.message=node.label+' glyph rotated to '+node.rotation+'.';
      if(trial.nodes.every((item,i)=>item.rotation===script.targets[i]))solveTrial();
    }else if(['rotate','lattice'].includes(kind)){
      const expected=kind==='rotate'?[0,0,2,2,2]:[0,0,1,1,2,2];
      if(index!==expected[trial.proof.length]){state.message='The emblems must be aligned in the order shown by the trial.';return true;}
      recordTrialAction(index);node.rotation=(node.rotation+1)%4;
      state.message=node.label+' rotated to '+node.rotation+'/3.';
      if(trial.nodes.every((item,i)=>item.rotation===script.targets[i]))solveTrial();
    }else if(kind==='pairs'){
      if(index!==[0,2,1,3][trial.proof.length]){trial.selected=[];trial.proof=[];trial.progress=0;state.message='Start with the battle memories, then match the village memories.';return true;}
      trial.selected.push(index);recordTrialAction(index);
      if(trial.selected.length===2){
        const [a,b]=trial.selected; if(script.pairs[a]===script.pairs[b]&&a!==b){trial.progress++;state.message='Memory pair recovered ('+trial.progress+'/2).';}
        else {trial.progress=0;trial.proof=[];state.message='Those memories do not belong together.';}
        trial.selected=[];if(trial.progress>=2)solveTrial();
      }else state.message='First memory held. Find its matching echo.';
    }else if(['hold','capture','survive'].includes(kind)){
      if(index!==trial.progress){state.message='Secure the marked circles in the order shown.';return true;}
      node.active=true;state.message='Hold position inside '+node.label+'.';
    }else if(kind==='disable'){
      if(index!==trial.progress){state.message='Disable the moving beacon first, then its east and west echoes.';return true;}
      if(index===0&&Math.sin(state.time*2)>-.15){recordTrialAction(index);node.active=true;state.message='False beacon caught. Disable its echo anchors.';trial.progress=1;}
      else if(index>0&&trial.progress>=1){recordTrialAction(index);node.active=true;trial.progress++;state.message=node.label+' disabled.';if(trial.progress>=3)solveTrial();}
      else state.message='The beacon is moving too quickly. Catch it during its pause.';
    }else if(kind==='shadow'){
      const active=script.order[trial.progress]??0;
      if(index===active&&node.lit){recordTrialAction(index);trial.progress++;state.message='True shadow captured ('+trial.progress+'/'+script.order.length+').';if(trial.progress>=script.order.length)solveTrial();}
      else {trial.progress=0;trial.proof=[];state.message='False shadow. The sequence has reset.';}
    }
    updateHud();return true;
  }
  function updateMissionTrial(dt){
    const trial=state.trial,script=missionScript();if(!trial||trial.solved||state.missionStep!==1)return;
    trial.elapsed+=dt;
    if(['hold','capture','survive'].includes(script.kind)){
      const target=trial.nodes.find(node=>node.active&&!node.done);
      if(target&&distance(state.player,target)<54){target.hold+=dt;const required=script.hold||2;if(target.hold>=required){target.done=true;target.active=false;recordTrialAction(trial.nodes.indexOf(target));trial.progress++;state.message=target.label+' secured ('+trial.progress+'/'+trial.nodes.length+').';if(trial.progress>=trial.nodes.length)solveTrial();}}
      else if(target&&target.hold>0){target.hold=0;state.message='Leave the ward circle and its progress fades.';}
    }
    if(script.kind==='trail'&&!trial.solved){const target=trial.nodes[script.order[trial.progress]??0];if(target&&!target.done){target.x=target.baseX+Math.sin(state.time*1.7+trial.progress)*24;target.y=target.baseY+Math.cos(state.time*1.3+trial.progress)*18;}}
    if(script.kind==='chain'&&trial.elapsed>(script.limit||18)&&!trial.solved){trial.elapsed=0;trial.progress=0;trial.selected=[];trial.proof=[];state.message='The conductor charge faded. Reconnect the chain.';}
    if(script.kind==='disable'&&trial.nodes[0]&&!trial.nodes[0].active)trial.nodes[0].x=state.width*(.5+Math.sin(state.time*1.1)*.22);
    if(script.kind==='shadow')trial.nodes.forEach((node,i)=>{node.lit=i===(script.order[trial.progress]??0)&&Math.sin(state.time*(script.rate||1.6))>.15;});
  }
  function drawMissionTrial(){
    const trial=state.trial,script=missionScript();if(!trial||trial.solved||state.missionStep!==1)return;
    trial.nodes.forEach((node,i)=>{
      const selected=trial.selected.includes(i),active=node.lit||node.active||node.done,pulse=1+Math.sin(state.time*4+i)*.1;
      ctx.save();ctx.translate(node.x,node.y);ctx.scale(pulse,pulse);
      ctx.fillStyle=node.done?'#83d69a':active?'#f5e6a5':selected?'#c6a7ee':palette().rock;ctx.globalAlpha=.9;
      ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=palette().accent;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,25,-Math.PI/2,Math.PI*1.5);ctx.stroke();
      ctx.globalAlpha=1;ctx.fillStyle='#18212b';ctx.font='bold 11px Inter';ctx.textAlign='center';ctx.fillText(String(i+1),0,4);
      ctx.fillStyle='#fff';ctx.font='10px Inter';ctx.fillText(node.label,0,-33);
      if(['rotate','balance','mirror','lattice','decode'].includes(script.kind)){ctx.fillStyle='#fff';ctx.fillText('Face '+node.rotation+' → '+script.targets[i],0,39);}
      if(['hold','capture','survive'].includes(script.kind)){ctx.fillStyle='#fff';ctx.fillText(Math.floor(node.hold/(script.hold||2)*100)+'%',0,39);}
      ctx.restore();
    });
    ctx.save();ctx.fillStyle='#111b28cc';ctx.fillRect(state.player.x-110,state.player.y+35,220,25);ctx.fillStyle='#f5e8c8';ctx.font='11px Inter';ctx.textAlign='center';const goal=script.kind==='pairs'?2:(script.order?.length||trial.nodes.length);ctx.fillText(script.name+' · '+trial.progress+'/'+goal+' · '+(script.kind==='chain'?Math.max(0,Math.ceil((script.limit||18)-trial.elapsed))+'s remaining':'E to interact'),state.player.x,state.player.y+52);ctx.restore();
  }
    // Mission-specific field pressure profiles make each assignment play differently
  // even when it shares a core interaction archetype with another mission.
  const MISSION_FIELD_RULES={
     'aether-01':{patrols:2,vitality:1.08,cacheHeal:18,traceReach:30,hazardDamage:.9,hazardRadius:.92,hazardCooldown:1.2,patrolSpeed:0.92,patrolDamage:0.9,patrolWindup:1.08,patrolCooldown:1.12},'aether-02':{patrols:3,vitality:.94,cacheHeal:22,traceReach:34,hazardDamage:1.05,hazardRadius:1.08,hazardCooldown:1.0,patrolSpeed:1.08,patrolDamage:1.02,patrolWindup:0.94,patrolCooldown:0.96},'aether-03':{patrols:1,vitality:1.12,cacheHeal:20,traceReach:32,hazardDamage:1.2,hazardRadius:1.1,hazardCooldown:.92,patrolSpeed:1.16,patrolDamage:1.12,patrolWindup:0.82,patrolCooldown:0.86},
    'verdant-01':{patrols:3,vitality:.92,cacheHeal:24,traceReach:36,hazardDamage:.82,hazardRadius:.9,hazardCooldown:1.28,patrolSpeed:0.88,patrolDamage:0.86,patrolWindup:1.16,patrolCooldown:1.18},'verdant-02':{patrols:2,vitality:1.16,cacheHeal:19,traceReach:28,hazardDamage:1.1,hazardRadius:1.12,hazardCooldown:.98,patrolSpeed:1.06,patrolDamage:1.02,patrolWindup:0.96,patrolCooldown:0.98},'verdant-03':{patrols:1,vitality:1.2,cacheHeal:25,traceReach:34,hazardDamage:1.18,hazardRadius:1.04,hazardCooldown:.9,patrolSpeed:1.14,patrolDamage:1.1,patrolWindup:0.84,patrolCooldown:0.88},
    'pyra-01':{patrols:3,vitality:1.14,cacheHeal:18,traceReach:29,hazardDamage:1.25,hazardRadius:1.1,hazardCooldown:.88,patrolSpeed:1.08,patrolDamage:1.18,patrolWindup:1.04,patrolCooldown:1.06},'pyra-02':{patrols:2,vitality:1.22,cacheHeal:23,traceReach:32,hazardDamage:1.32,hazardRadius:1.14,hazardCooldown:.84,patrolSpeed:1.14,patrolDamage:1.22,patrolWindup:0.94,patrolCooldown:0.96},'pyra-03':{patrols:1,vitality:1.28,cacheHeal:20,traceReach:30,hazardDamage:1.38,hazardRadius:1.16,hazardCooldown:.82,patrolSpeed:1.22,patrolDamage:1.3,patrolWindup:0.82,patrolCooldown:0.84},
    'tide-01':{patrols:2,vitality:.98,cacheHeal:27,traceReach:38,hazardDamage:.78,hazardRadius:.9,hazardCooldown:1.25,patrolSpeed:1.02,patrolDamage:0.88,patrolWindup:0.94,patrolCooldown:1.1},'tide-02':{patrols:3,vitality:1.06,cacheHeal:21,traceReach:31,hazardDamage:1.02,hazardRadius:1.08,hazardCooldown:1.02,patrolSpeed:1.08,patrolDamage:1.02,patrolWindup:0.96,patrolCooldown:1.02},'tide-03':{patrols:1,vitality:1.18,cacheHeal:24,traceReach:35,hazardDamage:1.16,hazardRadius:1.12,hazardCooldown:.92,patrolSpeed:1.18,patrolDamage:1.12,patrolWindup:0.84,patrolCooldown:0.88},
    'sky-01':{patrols:3,vitality:.9,cacheHeal:19,traceReach:28,hazardDamage:.86,hazardRadius:1.08,hazardCooldown:1.1,patrolSpeed:1.24,patrolDamage:0.88,patrolWindup:0.82,patrolCooldown:0.82},'sky-02':{patrols:2,vitality:1.1,cacheHeal:26,traceReach:37,hazardDamage:1.04,hazardRadius:1.14,hazardCooldown:.98,patrolSpeed:1.16,patrolDamage:1.02,patrolWindup:0.9,patrolCooldown:0.92},'sky-03':{patrols:1,vitality:1.24,cacheHeal:22,traceReach:33,hazardDamage:1.22,hazardRadius:1.18,hazardCooldown:.86,patrolSpeed:1.32,patrolDamage:1.14,patrolWindup:0.74,patrolCooldown:0.78},
    'umbra-01':{patrols:2,vitality:1.12,cacheHeal:17,traceReach:27,hazardDamage:1.12,hazardRadius:1.06,hazardCooldown:.98,patrolSpeed:1.02,patrolDamage:1.06,patrolWindup:0.98,patrolCooldown:0.96},'umbra-02':{patrols:3,vitality:1.18,cacheHeal:20,traceReach:30,hazardDamage:1.24,hazardRadius:1.14,hazardCooldown:.88,patrolSpeed:1.14,patrolDamage:1.14,patrolWindup:0.86,patrolCooldown:0.88},'umbra-03':{patrols:1,vitality:1.3,cacheHeal:18,traceReach:29,hazardDamage:1.34,hazardRadius:1.2,hazardCooldown:.8,patrolSpeed:1.24,patrolDamage:1.22,patrolWindup:0.76,patrolCooldown:0.8},
    'frost-01':{patrols:3,vitality:1.04,cacheHeal:28,traceReach:39,hazardDamage:.8,hazardRadius:1.08,hazardCooldown:1.2,patrolSpeed:0.78,patrolDamage:1.14,patrolWindup:1.24,patrolCooldown:1.2},'frost-02':{patrols:2,vitality:1.2,cacheHeal:25,traceReach:34,hazardDamage:1.08,hazardRadius:1.16,hazardCooldown:.96,patrolSpeed:0.86,patrolDamage:1.22,patrolWindup:1.12,patrolCooldown:1.1},'frost-03':{patrols:1,vitality:1.34,cacheHeal:23,traceReach:31,hazardDamage:1.28,hazardRadius:1.22,hazardCooldown:.84,patrolSpeed:0.98,patrolDamage:1.32,patrolWindup:1.02,patrolCooldown:1.04}
  };
  function missionFieldRules(){return MISSION_FIELD_RULES[state.missionId]||{patrols:2,vitality:1,cacheHeal:25,traceReach:32};}
  const MISSION_GUARDIAN_RULES={
    'aether-01':{speed:1.04,damage:1.02,windup:1.12,cooldown:1.08,strikeRange:58,strikeDamage:0.96},
    'aether-02':{speed:1.12,damage:.94,windup:.92,cooldown:.9,strikeRange:52,strikeDamage:1.02},
    'aether-03':{speed:1.18,damage:1.14,windup:.78,cooldown:.82,strikeRange:62,strikeDamage:1.08},
    'verdant-01':{speed:.92,damage:.92,windup:1.18,cooldown:1.14,strikeRange:54,strikeDamage:0.92},
    'verdant-02':{speed:1.08,damage:1.04,windup:.96,cooldown:.98,strikeRange:60,strikeDamage:1.04},
    'verdant-03':{speed:1.16,damage:1.12,windup:.84,cooldown:.86,strikeRange:64,strikeDamage:1.1},
    'pyra-01':{speed:.96,damage:1.16,windup:1.06,cooldown:1.08,strikeRange:62,strikeDamage:1.08},
    'pyra-02':{speed:1.06,damage:1.2,windup:.94,cooldown:.96,strikeRange:66,strikeDamage:1.12},
    'pyra-03':{speed:1.22,damage:1.28,windup:.78,cooldown:.8,strikeRange:70,strikeDamage:1.16},
    'tide-01':{speed:1.14,damage:.9,windup:.88,cooldown:.92,strikeRange:72,strikeDamage:0.94},
    'tide-02':{speed:1.06,damage:1.02,windup:1.02,cooldown:1.02,strikeRange:68,strikeDamage:1},
    'tide-03':{speed:1.2,damage:1.14,windup:.82,cooldown:.84,strikeRange:76,strikeDamage:1.08},
    'sky-01':{speed:1.28,damage:.9,windup:.82,cooldown:.82,strikeRange:56,strikeDamage:0.92},
    'sky-02':{speed:1.18,damage:1.04,windup:.9,cooldown:.9,strikeRange:62,strikeDamage:1.02},
    'sky-03':{speed:1.34,damage:1.18,windup:.72,cooldown:.76,strikeRange:68,strikeDamage:1.12},
    'umbra-01':{speed:1.02,damage:1.08,windup:.98,cooldown:.96,strikeRange:60,strikeDamage:1.04},
    'umbra-02':{speed:1.16,damage:1.16,windup:.86,cooldown:.84,strikeRange:70,strikeDamage:1.1},
    'umbra-03':{speed:1.26,damage:1.24,windup:.74,cooldown:.78,strikeRange:74,strikeDamage:1.16},
    'frost-01':{speed:.82,damage:1.16,windup:1.28,cooldown:1.22,strikeRange:70,strikeDamage:1.08},
    'frost-02':{speed:.9,damage:1.24,windup:1.16,cooldown:1.12,strikeRange:76,strikeDamage:1.14},
    'frost-03':{speed:1.04,damage:1.34,windup:1.02,cooldown:1.02,strikeRange:82,strikeDamage:1.2}
  };
  function missionGuardianRules(){return MISSION_GUARDIAN_RULES[state.missionId]||{speed:1,damage:1,windup:1,cooldown:1,strikeRange:55};}
  function realmBossStats(){
    const profiles={
      aether:{hp:190,speed:62,enragedSpeed:82,damage:18,enragedDamage:23,windup:.85,enragedWindup:.55,cooldown:1.8,enragedCooldown:1.35},
      verdant:{hp:220,speed:55,enragedSpeed:72,damage:15,enragedDamage:20,windup:.9,enragedWindup:.6,cooldown:1.9,enragedCooldown:1.45},
      pyra:{hp:250,speed:50,enragedSpeed:68,damage:23,enragedDamage:30,windup:1,enragedWindup:.68,cooldown:2.1,enragedCooldown:1.55},
      tide:{hp:205,speed:76,enragedSpeed:94,damage:16,enragedDamage:22,windup:.68,enragedWindup:.42,cooldown:1.55,enragedCooldown:1.12},
      sky:{hp:185,speed:88,enragedSpeed:108,damage:16,enragedDamage:21,windup:.62,enragedWindup:.4,cooldown:1.5,enragedCooldown:1.05},
      umbra:{hp:235,speed:70,enragedSpeed:92,damage:20,enragedDamage:27,windup:.78,enragedWindup:.48,cooldown:1.7,enragedCooldown:1.2},
      frost:{hp:270,speed:42,enragedSpeed:58,damage:26,enragedDamage:34,windup:1.05,enragedWindup:.72,cooldown:2.2,enragedCooldown:1.65}
    };
    const base=profiles[state.realm]||profiles.aether,mission=missionGuardianRules();
    return {hp:base.hp,speed:base.speed*mission.speed,enragedSpeed:base.enragedSpeed*mission.speed,damage:base.damage*mission.damage,enragedDamage:base.enragedDamage*mission.damage,windup:base.windup*mission.windup,enragedWindup:base.enragedWindup*mission.windup,cooldown:base.cooldown*mission.cooldown,enragedCooldown:base.enragedCooldown*mission.cooldown,strikeRange:mission.strikeRange};
  }
  function realmHazards(){
    const layouts={
      aether:[{x:.25,y:.48,r:34,kind:'ward',label:'Concordant ward'},{x:.78,y:.24,r:30,kind:'ward',label:'Archive blessing'}],
      verdant:[{x:.18,y:.64,r:34,kind:'grove',label:'Whisperleaf spring'},{x:.83,y:.45,r:28,kind:'grove',label:'Elderbough bloom'}],
      pyra:[{x:.25,y:.42,r:35,kind:'lava',label:'Molten fissure'},{x:.72,y:.28,r:31,kind:'lava',label:'Cinder vent'}],
      tide:[{x:.28,y:.57,r:42,kind:'current',label:'Undertow current'},{x:.76,y:.35,r:36,kind:'current',label:'Reef surge'}],
      sky:[{x:.3,y:.3,r:42,kind:'gust',label:'Tempest updraft'},{x:.78,y:.56,r:38,kind:'gust',label:'Crosswind'}],
      umbra:[{x:.25,y:.56,r:34,kind:'rift',label:'Shadow rift'},{x:.77,y:.26,r:32,kind:'rift',label:'Veil fracture'}],
      frost:[{x:.25,y:.52,r:42,kind:'ice',label:'Glacier sheet'},{x:.78,y:.42,r:36,kind:'ice',label:'Frozen runnel'}]
    };
    const missionIndex=Math.max(0,missionsForRealm().findIndex(m=>m.id===state.missionId));
    const routeOffset=(missionIndex-1)*.045;
    const rules=missionFieldRules();
    return (layouts[state.realm]||layouts.verdant).map((h,i)=>({...h,r:h.r*(rules.hazardRadius||1),x:clamp((h.x+(i?routeOffset:-routeOffset)),.12,.88)*state.width,y:clamp((h.y+(i?-routeOffset:routeOffset)),.12,.88)*state.height}));
  }
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function resize(){
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    state.viewportWidth=Math.max(320,rect.width);state.viewportHeight=Math.max(380,rect.height);
    // Each realm is a larger scrolling field, not a single-screen arena.
    state.width=Math.round(state.viewportWidth*2.2);state.height=Math.round(state.viewportHeight*2.2);
    canvas.width=Math.round(state.viewportWidth*dpr);canvas.height=Math.round(state.viewportHeight*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    state.cameraX=clamp(state.player.x-state.viewportWidth*.5,0,state.width-state.viewportWidth);
    state.cameraY=clamp(state.player.y-state.viewportHeight*.5,0,state.height-state.viewportHeight);
  }
  function reset(){
    state.missionStep=0;state.realmEchoSeen=false;state.wardTimer=0;state.focusTimer=0;state.seasonalModifier=null;state.seasonalApplied=false;state.downed=false;state.guardUntil=0;state.evadeUntil=0;state.bossTelegraph=null;state.enemyComboTelegraph=null;
    const missionSelect=$('gc2d-mission-select');
    if(missionSelect&&missionSelect.value!==state.missionId)missionSelect.value=state.missionId;
    const baseEffects=window.gcV2GetBaseBonuses?.()||{};
    const layout=missionLayout();
    state.player={x:state.width*.5,y:state.height*.82,r:15,hp:100+Number(baseEffects.maxHealth||0),maxHp:100+Number(baseEffects.maxHealth||0),speed:185,faceX:0,faceY:-1,attack:0,invuln:0};
    state.nextSigilIndex=0;
    state.trial=createMissionTrial();
    const mechanic=missionMechanic(),realmIndex=Math.max(0,worlds.findIndex(r=>r.id===state.realm));
    const sequence=[realmIndex%3,(realmIndex+1)%3,(realmIndex+2)%3];
    state.sigils=layout.sigils.map(([x,y],i)=>({x:state.width*x,y:state.height*y,found:false,order:sequence.indexOf(i)+1}));
    const relayPlans=[[[.28,.32],[.72,.58]],[[.2,.42],[.8,.66]],[[.35,.24],[.65,.68]],[[.22,.6],[.78,.34]],[[.32,.18],[.68,.72]],[[.18,.32],[.82,.62]],[[.38,.46],[.62,.24]]];
    const relayPoints=relayPlans[realmIndex]||relayPlans[0];
    const relayNames={aether:['Crownwatch Beacon','Courier Road Beacon'],verdant:['Watchtower Lens','Village Grove Beacon'],pyra:['Forge Signal','Caldera Signal'],tide:['Harbour Ward','Reliquary Ward'],sky:['Thunderstep Beacon','Cloudrest Beacon'],umbra:['Lantern Signal','Observatory Signal'],frost:['North Watchfire','Glacier Watchfire']};
    const labels=relayNames[state.realm]||['North relay','South relay'];
    state.beacons=state.missionId.endsWith('-02')?relayPoints.map(([x,y],i)=>({x:state.width*x,y:state.height*y,active:false,label:labels[i]})):[ ];
    const bossStats=realmBossStats();
    const realmIndexForBoss=Math.max(0,worlds.findIndex(r=>r.id===state.realm)),bossShift=(((realmIndexForBoss*3+Math.max(0,missionsForRealm().findIndex(m=>m.id===state.missionId)))%7)-3)*.012;
    const patrolIndex=PATROL_SPRITE_INDEX[state.missionId]??((realmIndexForBoss*3+Math.max(0,missionsForRealm().findIndex(m=>m.id===state.missionId)))%21);
    state.enemies=state.missionId.endsWith('-03')?[]:layout.enemies.map(([x,y],i)=>({id:state.missionId+'-sentinel-'+(i+1),archetypeIndex:patrolIndex,style:patrolIndex%6,x:state.width*x,y:state.height*y,hp:i?38:65,maxHp:i?38:65,r:i?15:19,wind:0,cool:i?2.2:1.4,flash:0}));
    const guardianHp=Math.round(bossStats.hp*(state.missionId.endsWith('-01')?.72:state.missionId.endsWith('-02')?.84:1));
    state.enemies.push({id:state.missionId+'-guardian',name:missionScript().boss,x:state.width*(.5+bossShift),y:state.height*.56,hp:guardianHp,maxHp:guardianHp,r:27,wind:0,cool:bossStats.cooldown,flash:0,boss:true,enraged:false,phase:'opening',moveIndex:0,attackMove:null,windX:0,windY:1});
    state.fieldRules=missionFieldRules();
    if(!state.missionId.endsWith('-03')){
      const patrols=state.enemies.filter(enemy=>!enemy.boss);
      patrols.forEach(enemy=>{enemy.hp=Math.round(enemy.hp*state.fieldRules.vitality);enemy.maxHp=enemy.hp;});
      while(patrols.length<state.fieldRules.patrols){
        const n=patrols.length,point=layout.enemies[n%layout.enemies.length];
        const x=clamp(point[0]+(n%2?.08:-.08),.12,.88),y=clamp(point[1]+(n%2?-.07:.07),.12,.88);
        const hp=Math.round((n%2?38:52)*state.fieldRules.vitality);
        const patrol={id:state.missionId+'-sentinel-'+(n+1),archetypeIndex:patrolIndex,style:patrolIndex%6,x:state.width*x,y:state.height*y,hp,maxHp:hp,r:15,wind:0,cool:1.8,flash:0};
        state.enemies.push(patrol);patrols.push(patrol);
      }
    }
    state.chest={x:state.width*layout.cache[0],y:state.height*layout.cache[1],opened:false};
    state.scout={x:state.width*layout.scout[0],y:state.height*layout.scout[1],spoken:false};
    state.particles=[];state.abilityBursts=[];state.complete=false;state.failed=false;state.tacticalMode=false;state.tacticalBattle=null;state.dialogue=false;state.cooldown=0;state.hazardCooldown=0;state.hazards=realmHazards();
    state.message='Mission briefing: '+activeMission().brief;
    startServerMission(true);
    state.cameraX=clamp(state.player.x-state.viewportWidth*.5,0,state.width-state.viewportWidth);state.cameraY=clamp(state.player.y-state.viewportHeight*.5,0,state.height-state.viewportHeight);
    $('gc2d-completion').hidden=true;updateHud();
  }
  function updateHud(){
    const p=state.player, found=state.sigils.filter(s=>s.found).length, mission=activeMission(), objectives=mission.objectives||[];
    $('gc2d-health-bar').style.width=(p.hp/p.maxHp*100)+'%';
    $('gc2d-health-value').textContent=Math.ceil(p.hp)+' / '+p.maxHp;
    $('gc2d-sigil-count').textContent=found+' / 3';
    const mechanic=missionMechanic();
    const campaignObjectives=state.coopMission?.id===mission.id&&Array.isArray(state.coopMission.campaignObjectives)?state.coopMission.campaignObjectives:[];
    const activeCampaignObjective=campaignObjectives.find(item=>!item.completed);
    $('gc2d-objective').textContent=activeCampaignObjective?'Campaign objective: '+activeCampaignObjective.description:state.missionStep===1&&!state.trial?.solved?mechanic.name+': '+mechanic.hint:(objectives[Math.min(state.missionStep,objectives.length-1)]||'Report to command');
    $('gc2d-objective').title=mechanic.hint;
    $('gc2d-mission-act').textContent=mission.act||'FIELD OPERATION';
    $('gc2d-step-label').textContent=missionMechanic().name+' · Objective '+Math.min(state.missionStep+1,4)+' of 4';
    $('gc2d-mission-title').textContent=mission.title;
    $('gc2d-mission-steps').innerHTML=objectives.map((item,i)=>'<li class="'+(i<state.missionStep?'done':i===state.missionStep?'current':'')+'">'+item+'</li>').join('')+(campaignObjectives.length?'<li class="campaign-objectives-heading">Campaign orders</li>'+campaignObjectives.map(item=>'<li class="'+(item.completed?'done':'campaign-current')+'">'+(item.completed?'✓ ':'')+escapeHtml(item.description)+'</li>').join(''):'');
    $('gc2d-server-sync').textContent=state.serverAttemptId?'Mission attempt synced to your account':state.serverSyncError?'Account sync: '+state.serverSyncError:state.serverStartPromise?'Connecting to account mission service…':'Sign in to record mission rewards to your account.';
    const party=state.coopMission?.id===mission.id?' · Party objective '+(state.coopMission.completed?'complete':Math.min(5,Number(state.coopMission.stage||0))+'/5'):'';
    const worldEvent=state.worldEvent?.missionId===mission.id?' · Monthly event: '+state.worldEvent.label+' · '+state.worldEvent.phase+' ('+Math.min(5,Number(state.worldEvent.progress)||0)+'/5) · '+(state.worldEvent.participants?.length||0)+' contributors':'';
    const tactical=state.coopMission?.id===mission.id?state.coopMission.tacticalOptions:null;
    const encounter=state.coopMission?.id===mission.id?state.coopMission.encounterBrief:null;
    const tacticalText=encounter?' · '+String(encounter.difficulty||'medium').toUpperCase()+' tactics: '+(encounter.tacticalWarnings||[]).slice(0,2).join(' '):'';
    const comboText=tactical?.combos?.length?' · Formation: '+tactical.combos[0].telegraph+' Counter: '+tactical.combos[0].counterplay.join('; '):'';
    const campaignProgress=campaignObjectives.length?' · Campaign orders '+campaignObjectives.filter(item=>item.completed).length+'/'+campaignObjectives.length:'';
    $('gc2d-status').textContent=state.message+party+campaignProgress+worldEvent+tacticalText+comboText+(state.seasonalModifier?.label?' · Seasonal condition: '+state.seasonalModifier.label:'');
    renderTacticalPanel();
  }
  function renderTacticalPanel(){
    const enter=$('gc2d-tactical-enter'),panel=$('gc2d-tactical-panel');if(!enter||!panel)return;
    const available=!!state.coopMission?.id&&state.missionStep>=2&&!state.complete&&!state.failed;
    enter.hidden=!available;enter.disabled=state.tacticalMode;enter.textContent=state.tacticalMode?'Tactical Squad Mode Active':'Enter Tactical Squad Mode';panel.hidden=!state.tacticalMode;
    const battle=state.tacticalBattle;if(!state.tacticalMode||!battle)return;
    $('gc2d-tactical-round').textContent='Round '+Number(battle.round||1);
    const active=battle.actors?.find(actor=>actor.id===battle.activeActorId);
    const cooldownText=active?.cooldowns?.ability>0?' · Signature cooldown '+active.cooldowns.ability+' turn(s)':active?.cooldowns?.heal>0?' · Heal cooldown '+active.cooldowns.heal+' turn(s)':'';
    const statusText=(active?.statusEffects||[]).map(effect=>effect.id).join(', ');
    $('gc2d-tactical-turn').textContent=(active?(active.playerId===state.playerId?'Your turn — '+active.name:active.name+' is acting. Prepare your counterplay.'):'Waiting for a connected commander to take the next turn.')+(statusText?' · Effects: '+statusText:'')+cooldownText;
    const lineup=$('gc2d-tactical-lineup');lineup.textContent=(battle.turnOrder||[]).map(id=>{const actor=battle.actors?.find(item=>item.id===id);if(!actor)return '';const effects=[...(actor.statusEffects||[]).map(effect=>effect.id),...(actor.buffs||[])];return (id===battle.activeActorId?'▶ ':'')+actor.name+' '+Math.max(0,Math.ceil(actor.hp))+'/'+actor.maxHp+(effects.length?' ['+effects.join(', ')+']':'');}).filter(Boolean).join('  →  ');
    const select=$('gc2d-tactical-target'),previous=select.value;select.onchange=()=>renderTacticalPanel();select.replaceChildren();
    for(const actor of (battle.actors||[]).filter(item=>item.hp>0||item.team==='party')){const option=document.createElement('option');option.value=actor.id;option.textContent=(actor.team==='enemy'?'Enemy · ':'Ally · ')+actor.name+' ('+Math.max(0,Math.ceil(actor.hp))+'/'+actor.maxHp+')'+((actor.statusEffects||[]).length?' · '+actor.statusEffects.map(effect=>effect.id).join(', '):'');select.append(option);}
    if([...select.options].some(option=>option.value===previous))select.value=previous;
    const canAct=!!state.playerId&&battle.activeActorId===state.playerId&&battle.outcome==null,target=battle.actors?.find(actor=>actor.id===select.value);
    document.querySelectorAll('[data-tactical-action]').forEach(button=>{const action=button.dataset.tacticalAction;let valid=canAct;if(['attack','ability'].includes(action))valid=valid&&target?.team==='enemy'&&target.hp>0;if(action==='heal')valid=valid&&target?.team==='party'&&target.hp>0&&!(Number(active?.cooldowns?.heal)>0);if(action==='cleanse')valid=valid&&target?.team==='party'&&target.hp>0&&(target.statusEffects||[]).some(effect=>['marked','poison','burning','slowed'].includes(effect.id));if(action==='revive')valid=valid&&target?.team==='party'&&target.hp<=0&&!(Number(active?.cooldowns?.revive)>0);if(action==='ability')valid=valid&&!(Number(active?.cooldowns?.ability)>0);button.disabled=!valid;});
    const log=$('gc2d-tactical-log');log.replaceChildren();for(const item of (battle.events||[]).slice(-6)){const li=document.createElement('li');li.textContent=item.text||item.type;log.append(li);}
    if(battle.outcome)$('gc2d-tactical-turn').textContent=battle.outcome==='victory'?'Squad victory — return to the field objective to file the extraction report.':'Squad defeated — field recovery will begin.';
  }
  function sendTacticalAction(action){const socket=window.gcV2GetWorldRoomSocket?.();if(socket?.readyState!==1||!state.tacticalMode)return;const targetId=$('gc2d-tactical-target')?.value||'';try{socket.send(JSON.stringify({type:'tactical_action',action,targetId}));}catch{state.message='The tactical command could not reach the party room.';updateHud();}}
  function roundedRect(x,y,w,h,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function drawTree(x,y,scale,p){
    ctx.fillStyle='#171f1b55';ctx.beginPath();ctx.ellipse(x+5,y+12,19*scale,9*scale,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=p.rock;ctx.fillRect(x-4*scale,y-3*scale,8*scale,22*scale);
    ctx.fillStyle=p.canopy;ctx.beginPath();ctx.arc(x,y-9*scale,20*scale,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=p.foliage;ctx.beginPath();ctx.arc(x-8*scale,y-14*scale,12*scale,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ffffff18';ctx.beginPath();ctx.arc(x-5*scale,y-20*scale,6*scale,0,Math.PI*2);ctx.fill();
  }
  function drawBiomeProp(x,y,scale,p,index){
    if(state.realm==='pyra'){
      ctx.fillStyle=p.rock;ctx.beginPath();ctx.moveTo(x-13*scale,y+10*scale);ctx.lineTo(x-7*scale,y-18*scale);ctx.lineTo(x+2*scale,y-28*scale);ctx.lineTo(x+12*scale,y+8*scale);ctx.closePath();ctx.fill();
      ctx.fillStyle=p.accent;ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(x,y-2*scale,3*scale,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;return;
    }
    if(state.realm==='tide'){
      ctx.strokeStyle=p.foliage;ctx.lineWidth=4*scale;ctx.beginPath();ctx.moveTo(x,y+12*scale);ctx.quadraticCurveTo(x-12*scale,y-8*scale,x-6*scale,y-22*scale);ctx.moveTo(x,y+12*scale);ctx.quadraticCurveTo(x+13*scale,y-5*scale,x+8*scale,y-24*scale);ctx.stroke();
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(x-6*scale,y-22*scale,4*scale,0,Math.PI*2);ctx.arc(x+8*scale,y-24*scale,4*scale,0,Math.PI*2);ctx.fill();return;
    }
    if(state.realm==='sky'){
      ctx.save();ctx.translate(x,y);ctx.rotate(.35);ctx.fillStyle=p.rock;ctx.beginPath();ctx.moveTo(-12*scale,5*scale);ctx.lineTo(-5*scale,-22*scale);ctx.lineTo(9*scale,-15*scale);ctx.lineTo(13*scale,8*scale);ctx.closePath();ctx.fill();ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.stroke();ctx.restore();return;
    }
    if(state.realm==='umbra'){
      ctx.strokeStyle=p.canopy;ctx.lineWidth=5*scale;ctx.beginPath();ctx.moveTo(x,y+14*scale);ctx.lineTo(x,y-17*scale);ctx.lineTo(x-13*scale,y-28*scale);ctx.moveTo(x,y-8*scale);ctx.lineTo(x+15*scale,y-24*scale);ctx.stroke();
      ctx.fillStyle=p.accent;ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(x+3*scale,y-17*scale,5*scale,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;return;
    }
    if(state.realm==='frost'){
      ctx.fillStyle=p.canopy;ctx.beginPath();ctx.moveTo(x,y-27*scale);ctx.lineTo(x-17*scale,y+9*scale);ctx.lineTo(x+17*scale,y+9*scale);ctx.closePath();ctx.fill();
      ctx.fillStyle='#e6f2f2';ctx.beginPath();ctx.moveTo(x,y-27*scale);ctx.lineTo(x-7*scale,y-10*scale);ctx.lineTo(x+4*scale,y-14*scale);ctx.closePath();ctx.fill();return;
    }
    if(state.realm==='aether'){
      ctx.fillStyle=p.rock;ctx.fillRect(x-6*scale,y-22*scale,12*scale,34*scale);
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(x,y-24*scale,6*scale,0,Math.PI*2);ctx.fill();return;
    }
    drawTree(x,y,scale,p);
  }
  function drawRealmLandmark(p,w,h){
    ctx.save();
    if(state.realm==='aether'){
      const x=w*.5,y=h*.34;ctx.fillStyle=p.rock;ctx.fillRect(x-48,y-12,14,66);ctx.fillRect(x+34,y-12,14,66);ctx.fillRect(x-58,y-25,116,16);
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(x,y-10,17,Math.PI,Math.PI*2);ctx.lineTo(x+17,y+5);ctx.lineTo(x-17,y+5);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff0bd';ctx.fillRect(x-3,y+18,6,26);
    }else if(state.realm==='verdant'){
      const x=w*.5,y=h*.27;ctx.fillStyle=p.rock;ctx.fillRect(x-13,y,26,100);ctx.fillStyle=p.canopy;
      for(const [ox,oy,r] of [[0,-15,48],[-33,15,30],[35,18,33],[0,38,37]]){ctx.beginPath();ctx.arc(x+ox,y+oy,r,0,Math.PI*2);ctx.fill();}
      ctx.strokeStyle=p.accent;ctx.globalAlpha=.7;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y+18,58,0,Math.PI*2);ctx.stroke();
    }else if(state.realm==='pyra'){
      for(const [x,y,rx,ry] of [[w*.25,h*.42,42,17],[w*.72,h*.28,35,14],[w*.55,h*.58,48,18]]){ctx.fillStyle='#312b2c';ctx.beginPath();ctx.ellipse(x,y,rx+8,ry+7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e46d3d';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffba65';ctx.beginPath();ctx.ellipse(x,y,rx*.45,ry*.4,0,0,Math.PI*2);ctx.fill();}
    }else if(state.realm==='tide'){
      ctx.fillStyle=p.rock;for(let i=0;i<4;i++){const x=w*.32+i*32,y=h*.32+(i%2)*7;ctx.fillRect(x,y,17,65);ctx.fillRect(x-7,y-8,31,11);}
      ctx.strokeStyle=p.accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w*.25,h*.43);ctx.quadraticCurveTo(w*.5,h*.35,w*.75,h*.43);ctx.stroke();
    }else if(state.realm==='sky'){
      for(let i=0;i<3;i++){const x=w*(.28+i*.22),y=h*(.32+(i%2)*.1);ctx.fillStyle=p.rock;ctx.beginPath();ctx.moveTo(x-35,y);ctx.lineTo(x-20,y-13);ctx.lineTo(x+22,y-13);ctx.lineTo(x+38,y);ctx.lineTo(x+20,y+12);ctx.lineTo(x-22,y+12);ctx.closePath();ctx.fill();ctx.strokeStyle=p.accent;ctx.stroke();}
      ctx.strokeStyle=p.accent;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(w*.3,h*.32);ctx.lineTo(w*.72,h*.42);ctx.stroke();
    }else if(state.realm==='umbra'){
      const x=w*.5,y=h*.34;ctx.strokeStyle=p.rock;ctx.lineWidth=10;ctx.beginPath();ctx.arc(x,y,49,0,Math.PI*2);ctx.stroke();ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,34,state.time*.15,Math.PI*1.6+state.time*.15);ctx.stroke();ctx.fillStyle=p.canopy;ctx.fillRect(x-5,y-60,10,120);ctx.fillRect(x-60,y-5,120,10);
    }else if(state.realm==='frost'){
      for(let i=0;i<5;i++){const x=w*(.25+i*.12),y=h*(.35+(i%2)*.05),r=17+(i%3)*9;ctx.fillStyle=p.rock;ctx.beginPath();ctx.moveTo(x,y-r*2);ctx.lineTo(x-r,y+r);ctx.lineTo(x+r,y+r);ctx.closePath();ctx.fill();ctx.fillStyle='#e6f2f2';ctx.beginPath();ctx.moveTo(x,y-r*2);ctx.lineTo(x-r*.22,y-r*.3);ctx.lineTo(x+r*.15,y-r*.45);ctx.closePath();ctx.fill();}
    }
    ctx.restore();
  }
  let cachedWorldBackground=null,cachedWorldBackgroundKey='';
  function drawWorld(){
    const key=[state.realm,state.missionId,state.width,state.height].join('|');
    if(!cachedWorldBackground||cachedWorldBackgroundKey!==key){
      const targetContext=ctx,layer=document.createElement('canvas');
      layer.width=state.width;layer.height=state.height;
      const layerContext=layer.getContext('2d');
      if(!layerContext){drawWorldLayer();return;}
      try{ctx=layerContext;drawWorldLayer();}
      finally{ctx=targetContext;}
      cachedWorldBackground=layer;cachedWorldBackgroundKey=key;
    }
    ctx.drawImage(cachedWorldBackground,0,0);
  }
  function drawWorldLayer(){
    const p=palette(),w=state.width,h=state.height;
    const environment=environmentSprites[state.realm];
    if(environment?.complete&&environment.naturalWidth)ctx.drawImage(environment,0,0,w,h);
    else {ctx.fillStyle=p.ground;ctx.fillRect(0,0,w,h);}
    for(let y=0;y<h;y+=42)for(let x=0;x<w;x+=42){
      const n=Math.abs(Math.sin(x*12.9898+y*78.233))*0.12;
      ctx.fillStyle='rgba(15,25,20,'+n+')';ctx.fillRect(x,y,40,40);
    }
    const layout=missionLayout();
    ctx.fillStyle=p.path;ctx.globalAlpha=.75;ctx.beginPath();
    if(layout.route===0){
      ctx.moveTo(w*.43,h+20);ctx.bezierCurveTo(w*.18,h*.72,w*.82,h*.56,w*.46,h*.18);ctx.lineTo(w*.54,h*.18);ctx.bezierCurveTo(w*.72,h*.58,w*.34,h*.74,w*.57,h+20);
    }else if(layout.route===1){
      ctx.moveTo(-20,h*.76);ctx.bezierCurveTo(w*.25,h*.92,w*.3,h*.18,w*.98,h*.32);ctx.lineTo(w*.98,h*.4);ctx.bezierCurveTo(w*.28,h*.3,w*.32,h*.98,-20,h*.84);
    }else{
      ctx.moveTo(w*.5,h+20);ctx.bezierCurveTo(w*.88,h*.72,w*.12,h*.58,w*.5,h*.12);ctx.lineTo(w*.57,h*.12);ctx.bezierCurveTo(w*.22,h*.58,w*.94,h*.72,w*.57,h+20);
    }
    ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle=p.water;ctx.beginPath();ctx.ellipse(w*.5,h*.12,w*.17,24,0,0,Math.PI*2);ctx.fill();
    ctx.save();
    const landmarkOffset=layout.landmark||[0,0];
    ctx.translate(w*landmarkOffset[0],h*landmarkOffset[1]);
    drawRealmLandmark(p,w,h);
    ctx.restore();
    ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(w*.5,h*.12,w*.13,12,0,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<28;i++){const x=(i*137+41)%(w-30)+15,y=(i*83+17)%(h-40)+20; if(Math.abs(x-w*.5)>w*.16||y>h*.25)drawBiomeProp(x,y,.72+(i%4)*.12,p,i);}
    for(let i=0;i<7;i++){const x=(i*149+70)%(w-60)+30,y=(i*97+95)%(h-100)+50;ctx.fillStyle=p.rock;ctx.beginPath();ctx.ellipse(x,y,8+i%4*2,6+i%3*2,.3,0,Math.PI*2);ctx.fill();}
    roundedRect(w*.43,h*.03,w*.14,35,8,'#111a25aa');
    ctx.fillStyle='#f5e8c8';ctx.font='12px Inter, sans-serif';ctx.textAlign='center';ctx.fillText((realmMap.get(state.realm)||fallback).name,w*.5,h*.03+22);
  }

  const REALM_ECHOES = Object.freeze({
    aether:{name:'Treaty Resonance',title:'The First Accord',lore:'A voice from the Concordant Archive recalls seven guardians swearing to protect one another—not to rule one another.'},
    verdant:{name:'Elderroot Memory',title:'The Root Remembers',lore:'The oldest roots remember a time when every realm shared its harvest. The forest warns that the roots are being made to forget.'},
    pyra:{name:'Heartforge Ember',title:'The Ember Oath',lore:'A coal from the first forge carries the names of smiths from all seven realms. Their craft was once shared freely.'},
    tide:{name:'Drowned Chart',title:'The Sea Keeps Names',lore:'A tide-etched chart reveals that the seventh gatekeeper was not lost at sea—the name was deliberately erased.'},
    sky:{name:'Stormglass Lens',title:'A Sky Without Borders',lore:'The lens shows old sky-bridges reaching beyond the peaks, linking distant peoples long before the present divisions.'},
    umbra:{name:'Hollow Mirror',title:'The Memory Beneath',lore:'The mirror reflects seven figures standing together. One has been scratched from every surviving record.'},
    frost:{name:'Titanwake Heart',title:'The Last Watch',lore:'A frozen voice says the northern seal was made to protect all the others, and must never be broken for power.'}
  });
  function realmEchoPosition(){return {x:state.width*.12,y:state.height*.86};}
  function drawRealmEcho(){
    const echo=REALM_ECHOES[state.realm];if(!echo)return;
    const {x,y}=realmEchoPosition(),p=palette(),pulse=1+Math.sin(state.time*2.8)*.12;
    ctx.save();ctx.translate(x,y);ctx.scale(pulse,pulse);
    ctx.globalAlpha=state.realmEchoSeen ? .48 : .88;ctx.shadowBlur=state.realmEchoSeen?8:24;ctx.shadowColor=p.accent;
    ctx.strokeStyle=p.accent;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2);ctx.stroke();
    ctx.rotate(state.time*.22);ctx.fillStyle=p.accent;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(9,0);ctx.lineTo(0,11);ctx.lineTo(-9,0);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.fillStyle='#f8efd9';ctx.font='bold 10px Inter';ctx.textAlign='center';
    ctx.fillText(state.realmEchoSeen?'ECHO HEARD':'REALM ECHO',0,-29);ctx.restore();
  }
  function drawRealmAtmosphere(){
    const w=state.width,h=state.height,t=state.time,p=palette();
    ctx.save();
    if(state.realm==='aether'){
      for(let i=0;i<24;i++){const x=(i*173+Math.sin(t*.22+i)*34+w)%w,y=(i*97+Math.cos(t*.31+i)*18+h)%h;ctx.globalAlpha=.22+.22*(.5+.5*Math.sin(t*1.4+i));ctx.fillStyle=i%3?'#ffe4a1':'#fff7d6';ctx.beginPath();ctx.arc(x,y,1.4+i%3*.55,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=.2;ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.08,h*.22+Math.sin(t*.3)*9);ctx.quadraticCurveTo(w*.5,h*.12+Math.cos(t*.24)*15,w*.92,h*.2+Math.sin(t*.28)*8);ctx.stroke();
    }else if(state.realm==='verdant'){
      for(let i=0;i<26;i++){const x=(i*131+t*(8+i%4)*((i%2)?1:-1)+w*2)%w,y=(i*89+Math.sin(t*.7+i)*28+h)%h;ctx.save();ctx.translate(x,y);ctx.rotate(t*.45+i);ctx.globalAlpha=.28+.24*Math.sin(t+i);ctx.fillStyle=i%4?'#b8d88c':'#f0df9a';ctx.beginPath();ctx.ellipse(0,0,3.5,1.8,.4,0,Math.PI*2);ctx.fill();ctx.restore();}
      for(let i=0;i<12;i++){const x=(i*157+Math.sin(t*.8+i)*22+w)%w,y=(i*113+Math.cos(t*.6+i)*16+h)%h;ctx.globalAlpha=.32+.35*(.5+.5*Math.sin(t*2+i));ctx.fillStyle='#d8f4a7';ctx.shadowBlur=9;ctx.shadowColor='#c7ed91';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;
    }else if(state.realm==='pyra'){
      for(let i=0;i<30;i++){const x=(i*149+Math.sin(t*.6+i)*18+w)%w,y=(h-((i*71+t*(17+i%5)*5)%h));ctx.globalAlpha=.25+.45*(.5+.5*Math.sin(t*3+i));ctx.fillStyle=i%3?'#ff9b54':'#ffe0a0';ctx.beginPath();ctx.arc(x,y,1.2+i%3,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=.08;ctx.fillStyle='#ff9a5c';ctx.fillRect(0,0,w,h);
      for(let i=0;i<5;i++){const y=h*(.25+i*.13)+Math.sin(t*.8+i)*5;ctx.globalAlpha=.08;ctx.fillStyle='#ffd19a';ctx.fillRect(0,y,w,3);}
    }else if(state.realm==='tide'){
      for(let i=0;i<18;i++){const x=(i*113+t*(9+i%4)*((i%2)?1:-1)+w*2)%w,y=(i*67+Math.sin(t*.8+i)*16+h)%h;ctx.globalAlpha=.16+.14*Math.sin(t+i);ctx.strokeStyle=i%2?'#c2f5ef':'#b6e9f7';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,8+i%4*3,2+i%2,0,0,Math.PI*2);ctx.stroke();}
      for(let i=0;i<9;i++){const x=(i*191+t*4+w)%w,y=(i*83+Math.sin(t+i)*15+h)%h;ctx.globalAlpha=.28;ctx.fillStyle='#c7f5ef';ctx.beginPath();ctx.arc(x,y,1.5+i%2,0,Math.PI*2);ctx.fill();}
    }else if(state.realm==='sky'){
      for(let i=0;i<7;i++){const x=(i*317+t*(12+i%3)*((i%2)?1:-1)+w*2)%w,y=h*(.12+i*.105)+Math.sin(t*.35+i)*15;ctx.globalAlpha=.12;ctx.fillStyle='#eff8ff';ctx.beginPath();ctx.ellipse(x,y,65+i%3*18,10+i%2*4,0,0,Math.PI*2);ctx.fill();}
      for(let i=0;i<14;i++){const x=(i*149+t*34+w*2)%w,y=(i*91+Math.sin(t*1.2+i)*25+h)%h;ctx.globalAlpha=.16;ctx.strokeStyle='#e0f4ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-15,y+3);ctx.stroke();}
    }else if(state.realm==='umbra'){
      for(let i=0;i<18;i++){const x=(i*127+Math.sin(t*.3+i)*34+w)%w,y=(i*101+Math.cos(t*.25+i)*24+h)%h;ctx.globalAlpha=.14+.12*Math.sin(t+i);ctx.strokeStyle=i%2?'#b9a2e9':'#8c9acb';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,5+i%4*3,t*.2+i,t*.2+i+Math.PI*1.35);ctx.stroke();}
      for(let i=0;i<8;i++){const x=(i*211+Math.sin(t*.45+i)*18+w)%w,y=(i*139+Math.cos(t*.4+i)*16+h)%h;ctx.globalAlpha=.22;ctx.fillStyle='#d4c3ff';ctx.beginPath();ctx.arc(x,y,1.6,0,Math.PI*2);ctx.fill();}
    }else if(state.realm==='frost'){
      for(let i=0;i<36;i++){const x=(i*97+Math.sin(t*.45+i)*22+w)%w,y=(i*61+t*(18+i%5)*3+h)%h;ctx.globalAlpha=.28+.35*(.5+.5*Math.sin(t+i));ctx.fillStyle='#f2fbff';ctx.beginPath();ctx.arc(x,y,1+i%3*.45,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=.08;ctx.fillStyle='#e7f7ff';ctx.fillRect(0,0,w,h);
    }
    drawCalendarAmbience(w,h,t);
    ctx.restore();
  }
  function drawCalendarAmbience(w,h,time){
    const date=new Date(),day=date.getUTCDate(),month=date.getUTCMonth();
    const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t=reducedMotion?0:time;
    ctx.save();
    if(day<=15){
      const branch=branchKind();
      if(branch==='terrafort'){
        for(let i=0;i<18;i++){const x=(i*137+Math.sin(t*.3+i)*10+w)%w,y=(i*83-t*(4+i%3)+h*2)%h;ctx.globalAlpha=.12+(i%4)*.025;ctx.fillStyle=i%3?'#c8a77a':'#e7d4b1';ctx.beginPath();ctx.arc(x,y,1.5+i%3,0,Math.PI*2);ctx.fill();}
      }else if(branch==='naval'){
        for(let i=0;i<14;i++){const x=(i*151+t*(3+i%3)*((i%2)?1:-1)+w*2)%w,y=(i*91+Math.sin(t*.35+i)*12+h)%h;ctx.globalAlpha=.14;ctx.strokeStyle=i%2?'#9de7ed':'#d1f5f4';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(x,y,7+i%4*3,2,0,0,Math.PI*2);ctx.stroke();}
      }else if(branch==='aerial'){
        for(let i=0;i<12;i++){const x=(i*173-t*(12+i%4)+w*2)%w,y=(i*79+Math.sin(t*.4+i)*18+h)%h;ctx.globalAlpha=.13;ctx.strokeStyle='#e4f3ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-12,y-4,x-27,y+1);ctx.stroke();}
      }else{
        for(let i=0;i<12;i++){const x=(i*149+Math.sin(t*.25+i)*18+w)%w,y=(i*97+Math.cos(t*.28+i)*14+h)%h;ctx.save();ctx.translate(x,y);ctx.rotate(t*.18+i);ctx.globalAlpha=.13;ctx.strokeStyle='#e9d7a5';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(4,0);ctx.lineTo(0,5);ctx.lineTo(-4,0);ctx.closePath();ctx.stroke();ctx.restore();}
      }
    }else{
      const season=month<=1||month===11?'winter':month<=4?'spring':month<=7?'summer':'autumn';
      if(season==='spring'){
        for(let i=0;i<22;i++){const x=(i*113+t*(5+i%4)*((i%2)?1:-1)+w*2)%w,y=(i*67+t*(8+i%3)+h)%h;ctx.save();ctx.translate(x,y);ctx.rotate(t*.45+i);ctx.globalAlpha=.2;ctx.fillStyle=i%3?'#f3c8d9':'#fff0c9';ctx.beginPath();ctx.ellipse(0,0,3.5,1.8,.25,0,Math.PI*2);ctx.fill();ctx.restore();}
      }else if(season==='summer'){
        for(let i=0;i<8;i++){const x=w*(.08+i*.12);ctx.globalAlpha=.045;ctx.strokeStyle='#fff0c1';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+Math.sin(t*.15+i)*24,h*.72);ctx.stroke();}
        for(let i=0;i<16;i++){const x=(i*139+Math.sin(t*.2+i)*20+w)%w,y=(i*89+Math.cos(t*.25+i)*16+h)%h;ctx.globalAlpha=.16;ctx.fillStyle='#fff0c1';ctx.beginPath();ctx.arc(x,y,1.3,0,Math.PI*2);ctx.fill();}
      }else if(season==='autumn'){
        for(let i=0;i<24;i++){const x=(i*127+t*(7+i%4)*((i%2)?1:-1)+w*2)%w,y=(i*73+t*(10+i%3)+h)%h;ctx.save();ctx.translate(x,y);ctx.rotate(t*.55+i);ctx.globalAlpha=.24;ctx.fillStyle=['#d9824b','#c6a05a','#a95d46','#e5bf79'][i%4];ctx.beginPath();ctx.ellipse(0,0,4,2,0,0,Math.PI*2);ctx.fill();ctx.restore();}
      }else{
        for(let i=0;i<34;i++){const x=(i*97+Math.sin(t*.2+i)*14+w)%w,y=(i*61+t*(9+i%5)+h)%h;ctx.globalAlpha=.28;ctx.fillStyle='#f4fbff';ctx.beginPath();ctx.arc(x,y,1+i%3*.45,0,Math.PI*2);ctx.fill();}
      }
    }
    ctx.restore();
  }

  function drawHazards(){
    for(const h of state.hazards){
      const colors={ward:'#f1d58a',grove:'#9bd68d',lava:'#ff754b',current:'#68d4e8',gust:'#c2e5f6',rift:'#b99be9',ice:'#d8f4ff'};
      const color=colors[h.kind]||palette().accent;
      ctx.save();ctx.globalAlpha=.16+.06*Math.sin(state.time*3+h.x);ctx.fillStyle=color;ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=.7;ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(h.x,h.y,h.r*.78,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(h.label,h.x,h.y-h.r-8);ctx.restore();
    }
  }
  function drawSigils(){
    for(const s of state.sigils){if(s.found)continue;const pulse=1+Math.sin(state.time*3+s.x)*.12;
      ctx.save();ctx.translate(s.x,s.y);ctx.scale(pulse,pulse);ctx.shadowBlur=22;ctx.shadowColor=palette().accent;ctx.fillStyle=palette().accent;
      ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,0);ctx.lineTo(0,13);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff4cf';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
      if(s.order){ctx.shadowBlur=0;ctx.fillStyle='#17212a';ctx.font='bold 10px Inter';ctx.textAlign='center';ctx.fillText(String(s.order),0,4);}
      ctx.restore();
    }
  }
  function drawBeacons(){
    for(const beacon of state.beacons){
      ctx.save();ctx.translate(beacon.x,beacon.y);
      ctx.globalAlpha=beacon.active?1:.72;ctx.shadowBlur=beacon.active?24:8;ctx.shadowColor=beacon.active?'#f7e4a0':palette().accent;
      ctx.fillStyle=beacon.active?'#f7e4a0':palette().rock;ctx.fillRect(-6,-18,12,36);
      ctx.fillStyle=beacon.active?'#fff7d4':palette().accent;ctx.beginPath();ctx.arc(0,-20,8,0,Math.PI*2);ctx.fill();
      ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(beacon.active?'ONLINE':beacon.label,0,-31);ctx.restore();
    }
  }
  function drawCharacter(x,y,color,accent,faceX,faceY,kind='player',branch=''){
    const moving=kind==='player'?state.moving:kind==='enemy'&&state.enemies.some(e=>e.x===x&&e.y===y&&e.hp>0);
    const stride=moving?Math.sin(state.time*13)*4:Math.sin(state.time*2+x)*.8;
    ctx.save();
    if(kind==='player'){
      const attackPulse=Math.max(0,Number(state.player.attack)||0),dodging=Date.now()<state.evadeUntil,hit=Date.now()<state.player.hitUntil;
      const pose=hit?'hit':dodging?'dodge':attackPulse>0?'attack':moving?'run':'idle';
      ctx.translate(x,y);
      if(pose==='run'){ctx.rotate(clamp((faceX||0)*-.14,-.18,.18));ctx.scale(1+Math.abs(stride)*.006,1-Math.abs(stride)*.004);}
      if(pose==='attack'){const phase=1-Math.min(1,attackPulse/.32);ctx.rotate((faceX||.2)*Math.sin(phase*Math.PI)*.28);ctx.scale(1+Math.sin(phase*Math.PI)*.1,1-Math.sin(phase*Math.PI)*.045);}
      else if(pose==='dodge'){ctx.rotate((faceX||.2)*-.3);ctx.scale(.84,1.08);}
      else if(pose==='hit'){ctx.rotate(Math.sin(state.time*42)*.08);ctx.globalAlpha=.58+.42*Math.sin(state.time*42);}
      if(faceX<-.15)ctx.scale(-1,1);
      ctx.translate(-x,-y);
    }
    const spriteBranch=String(branch||(kind==='player'?branchKind():'vanguard')).toLowerCase();
    const activeCharacter=kind==='player'?window.gcV2GetActiveCharacter?.():null;
    const species=String(activeCharacter?.variant||'').toLowerCase();
    const playerSpriteId=kind==='player'?getActiveCharacterSpriteId(activeCharacter):'';
    const playerIsCreature=kind==='player'&&!playerSpriteId.startsWith('human-');
    const playerJob=String(activeCharacter?.job||'Commander').toLowerCase();
    const jobAnimation=({commander:'standard',vanguard:'heavy',pathfinder:'agile',spellkeeper:'arcane'})[playerJob]||'standard';
    const jobAura=({commander:'#e8d19a',vanguard:'#ff9b72',pathfinder:'#9edbff',spellkeeper:'#c2a7ff'})[playerJob]||accent;
    if(kind==='player'&&activeCharacter&&Number(activeCharacter.slot)>1&&!playerIsCreature&&jobCombatAtlas.complete&&jobCombatAtlas.naturalWidth){
      const jobRows={commander:0,vanguard:1,pathfinder:2,spellkeeper:3};
      const row=jobRows[playerJob]??0;
      const frame=state.player.attack>0?2:state.focusTimer>0?3:moving?(Math.floor(state.time*8)%2?1:3):0;
      const bob=moving?Math.sin(state.time*(playerJob==='pathfinder'?15:playerJob==='vanguard'?10:13))*2.4:Math.sin(state.time*2+x)*.8;
      ctx.shadowColor=jobAura;ctx.shadowBlur=playerJob==='spellkeeper'?18:playerJob==='vanguard'?12:9;
      ctx.drawImage(jobCombatAtlas,frame*128,row*128,128,128,x-27,y-35+bob,54,70);
      ctx.shadowBlur=0;
      ctx.restore();
      return;
    }
    if(kind==='player'&&characterSpriteAtlas.complete&&characterSpriteAtlas.naturalWidth){
      const spriteIndex=playerSpriteId.startsWith('human-')?HUMAN_SPRITE_IDS.indexOf(playerSpriteId):HUMAN_SPRITE_IDS.length+CREATURE_SPRITE_IDS.indexOf(playerSpriteId);
      if(spriteIndex>=0){
        const bob=moving?Math.sin(state.time*(jobAnimation==='agile'?15:jobAnimation==='heavy'?10:13))*(jobAnimation==='heavy'?2:2.8):(jobAnimation==='arcane'?Math.sin(state.time*2.7+x)*2.2:Math.sin(state.time*2+x)*.9);
        const wingBeat=playerIsCreature?Math.sin(state.time*(jobAnimation==='agile'?14:11))*.055:(jobAnimation==='arcane'?Math.sin(state.time*3+x)*.025:jobAnimation==='agile'?Math.sin(state.time*9)*.018:Math.sin(state.time*7)*.012);
        const attackPhase=1-Math.min(1,state.player.attack/.32);
        const lean=state.player.attack>0?Math.sin(attackPhase*Math.PI)*(jobAnimation==='heavy'?6:jobAnimation==='agile'?2:jobAnimation==='arcane'?1:3):0;
        const col=spriteIndex%7,row=Math.floor(spriteIndex/7);
        ctx.shadowColor=playerIsCreature?'#c9e7f3':jobAura;ctx.shadowBlur=playerIsCreature?13:jobAnimation==='arcane'?16:jobAnimation==='heavy'?12:9;
        const spriteScale=jobAnimation==='heavy'&&state.player.attack>0?1.07:jobAnimation==='agile'&&moving?1.035:1;
        ctx.drawImage(characterSpriteAtlas,col*128,row*128,128,128,x-27-lean,y-35+bob,54*(1+wingBeat)*spriteScale,70*(1-wingBeat*.45)/spriteScale);
        ctx.shadowBlur=0;
        ctx.restore();
        return;
      }
    }
    const creatureRealm='verdant';
    const sprite=kind==='player'&&playerIsCreature
      ?creatureSprites[creatureRealm]
      :(kind==='player'||kind==='remote'?commanderSprites[spriteBranch]:null);
    if(sprite?.complete&&sprite.naturalWidth){
      const creature=kind==='player'&&playerIsCreature;
      const bob=moving?Math.sin(state.time*13)*2.8:Math.sin(state.time*2+x)*.9;
      const wingBeat=creature?Math.sin(state.time*11)*.045:0;
      const lean=kind==='player'&&state.player.attack>0?Math.sin((1-Math.min(1,state.player.attack/.32))*Math.PI)*3:0;
      ctx.shadowColor=creature?'#c9e7f3':accent;ctx.shadowBlur=creature?12:7;
      ctx.drawImage(sprite,x-23-lean,y-31+bob,46*(1+wingBeat),62*(1-wingBeat*.45));
      ctx.shadowBlur=0;
      ctx.restore();
      return;
    }
    ctx.fillStyle='#10182066';ctx.beginPath();ctx.ellipse(x,y+13,17,8,0,0,Math.PI*2);ctx.fill();
    // Cape and lower tunic silhouette
    ctx.fillStyle=kind==='enemy'?'#392d3b':'#24364b';ctx.beginPath();ctx.moveTo(x-9,y-2);ctx.quadraticCurveTo(x-20,y+10,x-13,y+20);ctx.lineTo(x+12,y+20);ctx.quadraticCurveTo(x+19,y+8,x+8,y-2);ctx.closePath();ctx.fill();
    // Animated legs and boots
    ctx.strokeStyle=kind==='enemy'?'#342a38':'#1b2737';ctx.lineWidth=5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x-5,y+9);ctx.lineTo(x-7-stride,y+18);ctx.moveTo(x+5,y+9);ctx.lineTo(x+7+stride,y+18);ctx.stroke();
    // Shoulder and arm movement
    ctx.strokeStyle=color;ctx.lineWidth=5;ctx.beginPath();
    ctx.moveTo(x-8,y-2);ctx.lineTo(x-13-stride*.45,y+8);
    ctx.moveTo(x+8,y-2);ctx.lineTo(x+13+stride*.45,y+8);ctx.stroke();
    // Armoured torso
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y+1,12,14,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+5,y+1);ctx.lineTo(x,y+10);ctx.lineTo(x-5,y+1);ctx.closePath();ctx.fill();
    // Head, hair/helm and facing marker
    ctx.fillStyle=kind==='enemy'?'#a87568':'#d7b58e';ctx.beginPath();ctx.arc(x,y-13,8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=kind==='enemy'?'#342a38':'#d8d0bd';ctx.beginPath();ctx.arc(x,y-17,8,Math.PI,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#f6e8cf';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x+faceX*6,y-13+faceY*5);ctx.lineTo(x+faceX*12,y-13+faceY*10);ctx.stroke();
    if(kind==='enemy'){ctx.fillStyle='#ffcfaa';ctx.fillRect(x-4,y-14,2,2);ctx.fillRect(x+3,y-14,2,2);}
    ctx.restore();
  }
  const ENEMY_PALETTES={
    aether:{armor:'#55506f',alternate:'#756a87',accent:'#f0d28a',boss:'#41375f'},
    verdant:{armor:'#334f3e',alternate:'#536b45',accent:'#a9c878',boss:'#293f35'},
    pyra:{armor:'#633b35',alternate:'#86513a',accent:'#ffad62',boss:'#542c2d'},
    tide:{armor:'#31566b',alternate:'#467d82',accent:'#8be0d9',boss:'#25495e'},
    sky:{armor:'#465b70',alternate:'#718b9b',accent:'#d2ecf4',boss:'#35495f'},
    umbra:{armor:'#3e344f',alternate:'#625074',accent:'#c6a1ef',boss:'#2d253f'},
    frost:{armor:'#526c77',alternate:'#829ca5',accent:'#d9f4fa',boss:'#405c6a'}
  };
  function drawEnemy(e){
    if(e.hp<=0)return;
    const p=palette(),style=ENEMY_PALETTES[state.realm]||ENEMY_PALETTES.verdant;ctx.save();
    if(e.wind>0){ctx.strokeStyle=style.accent;ctx.lineWidth=3;ctx.globalAlpha=.45+Math.sin(state.time*18)*.35;const kind=e.attackMove?.[0]||'strike';ctx.beginPath();if(/line|charge|lance|dive|lane|ray/.test(kind)){ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+e.windX*Number(e.attackMove?.[4]||90),e.y+e.windY*Number(e.attackMove?.[4]||90));}else if(/cone|fan|sweep|scissor|wave/.test(kind)){ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,Number(e.attackMove?.[4]||80),Math.atan2(e.windY,e.windX)-.65,Math.atan2(e.windY,e.windX)+.65);}else ctx.arc(e.x,e.y,Number(e.attackMove?.[4]||76),0,Math.PI*2);ctx.stroke();}
    const realmSprite=e.boss?guardianSprites[state.realm]:creatureSprites[state.realm];
    if(realmSprite?.complete&&realmSprite.naturalWidth){
      const size=e.boss?Math.max(84,e.r*2.35):54;
      if(e.flash>0)ctx.filter='brightness(1.65) saturate(1.25)';
      const bob=Math.sin(state.time*(e.boss?3.1:5.2)+(e.x*.01))* (e.boss?3.2:2.1);
      ctx.shadowBlur=e.boss?(e.enraged?28:16):9;ctx.shadowColor=e.enraged?'#ff744f':style.accent;
      ctx.drawImage(realmSprite,e.x-size/2,e.y-size*.72+bob,size,size);
      ctx.filter='none';ctx.shadowBlur=0;
      if(e.boss){ctx.fillStyle=p.accent;ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(e.name||activeRealm().boss||'Realm Guardian',e.x,e.y-e.r-24);ctx.fillStyle=e.phase==='final-stand'?'#ff8b72':e.phase==='pressure'?'#f3d27c':'#d8e7ef';ctx.font='bold 9px Inter';ctx.fillText((e.phase||'opening').replace('-',' ').toUpperCase(),e.x,e.y-e.r-12);ctx.save();ctx.globalAlpha=.24+.08*Math.sin(state.time*4);ctx.strokeStyle=e.phase==='final-stand'?'#ff765e':e.phase==='pressure'?'#f0ce79':style.accent;ctx.lineWidth=e.phase==='final-stand'?4:2;ctx.setLineDash(e.phase==='opening'?[8,8]:[3,5]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+13+Math.sin(state.time*2)*3,0,Math.PI*2);ctx.stroke();ctx.restore();}
    }else if(e.boss){
      ctx.shadowBlur=e.enraged?24:12;ctx.shadowColor=e.enraged?'#ff744f':style.accent;
      drawCharacter(e.x,e.y,e.enraged?'#672e37':style.boss,e.enraged?'#ff8a54':style.accent,0,1,'enemy');
      ctx.shadowBlur=0;ctx.fillStyle=p.accent;ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(e.name||activeRealm().boss||'Realm Guardian',e.x,e.y-e.r-24);
    }else{
      const spriteIndex=PATROL_SPRITE_INDEX[state.missionId]??0;
      const bob=Math.sin(state.time*6+spriteIndex)*2.8;
      if(patrolAtlas.complete&&patrolAtlas.naturalWidth){
        const col=spriteIndex%7,row=Math.floor(spriteIndex/7);
        const archetypeStyle=Number(e.style)||0;
        const lean=e.wind>0?(archetypeStyle===2?-.18:.16):Math.sin(state.time*3+spriteIndex)*.035;
        const stride=e.wind>0?1.08:1+Math.sin(state.time*10+spriteIndex)*.035;
        ctx.save();ctx.translate(e.x,e.y+bob);ctx.rotate(lean);ctx.scale(1/stride,stride);
        ctx.shadowBlur=e.wind>0?18:8;ctx.shadowColor=style.accent;
        if(e.flash>0)ctx.filter='brightness(2) saturate(1.5)';
        ctx.drawImage(patrolAtlas,col*96,row*96,96,96,-29,-34,58,58);
        ctx.filter='none';ctx.restore();ctx.shadowBlur=0;
      }else{
        const variant=Number(String(e.id||'').match(/sentinel-(\\d+)/)?.[1]||1);
        drawCharacter(e.x,e.y,variant%2?style.armor:style.alternate,style.accent,0,1,'enemy');
      }
      ctx.fillStyle='#f1e7d0';ctx.font='9px Inter';ctx.textAlign='center';ctx.fillText(PATROL_ARCHETYPE_NAMES[spriteIndex]||'Realm Patrol',e.x,e.y-34);
    }
    roundedRect(e.x-(e.boss?31:19),e.y-(e.boss?e.r+13:29),e.boss?62:38,5,3,'#1c1820');
    roundedRect(e.x-(e.boss?31:19),e.y-(e.boss?e.r+13:29),(e.boss?62:38)*e.hp/e.maxHp,5,3,e.enraged?'#ff744f':'#d56f73');
    ctx.restore();
  }
  function spawnCompanionAbilityVfx(message){
    const effect=String(message?.effect||message?.effectLabel||message?.ability||'battle-rally').toLowerCase();
    const colors=effect.includes('fracture')?['#ff9a7a','#ffd0a8']:effect.includes('mark')?['#a8e5ff','#e9fbff']:effect.includes('slow')?['#bda8ff','#e8ddff']:['#f3d58b','#fff3c9'];
    const target=state.enemies.find(enemy=>String(enemy.id)===String(message?.targetId||message?.effect?.targetId))||state.enemies.find(enemy=>enemy.boss&&enemy.hp>0)||state.player;
    const x=Number(target.x)||state.player.x,y=Number(target.y)||state.player.y;
    state.abilityBursts.push({x,y,life:1,maxLife:1,color:colors[0],label:effect.includes('fracture')?'FRACTURE':effect.includes('mark')?'MARKED':effect.includes('slow')?'ARCANE SLOW':'BATTLE RALLY'});
    for(let i=0;i<18;i++){const angle=Math.PI*2*i/18,speed=24+(i%4)*9;state.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.75,color:colors[i%2],r:2+(i%3)});}
  }
  function draw(){
    ctx.save();ctx.translate(-state.cameraX,-state.cameraY);
    drawWorld();drawRealmAtmosphere();drawRealmEcho();drawHazards();drawBeacons();drawMissionTrial();drawSigils();
    const s=state.scout;drawCharacter(s.x,s.y,'#496e78','#d6bd86',0,1);
    ctx.fillStyle='#f5e8c8';ctx.font='11px Inter';ctx.textAlign='center';ctx.fillText(missionContactName(),s.x,s.y-24);
    if(!state.chest.opened){roundedRect(state.chest.x-15,state.chest.y-12,30,24,5,'#75502e');roundedRect(state.chest.x-15,state.chest.y-12,30,8,4,'#c69b55');}
    state.enemies.forEach(drawEnemy);
    const remoteColors={terrafort:['#554a3a','#c3a36b'],naval:['#31566a','#75d0d0'],aerial:['#43566c','#c3e6f4'],vanguard:['#3f3c68','#c6a7ee']};
    for(const remote of (window.gcV2GetCoopPlayers?.()||[])){
      const colors=remoteColors[String(remote.branch||'vanguard').toLowerCase()]||remoteColors.vanguard;
      const rx=clamp(Number(remote.x)*state.width,20,state.width-20),ry=clamp(Number(remote.y)*state.height,45,state.height-20);
      drawCharacter(rx,ry,colors[0],colors[1],0,1,'remote',remote.branch);
      ctx.fillStyle='#f7ebd4';ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(String(remote.username||'Commander').slice(0,18),rx,ry-25);
    }
    const p=state.player;const playerColors=branchColors();
    if(state.downed){ctx.save();ctx.translate(p.x,p.y+9);ctx.rotate(-.85);drawCharacter(0,0,playerColors[0],playerColors[1],p.faceX,p.faceY,'player',branchKind());ctx.restore();ctx.fillStyle='#ffd7a0';ctx.font='bold 10px Inter';ctx.textAlign='center';ctx.fillText('DOWN · F TO REVIVE',p.x,p.y-32);}
    else drawCharacter(p.x,p.y,playerColors[0],playerColors[1],p.faceX,p.faceY,'player',branchKind());
    const activeName=window.gcV2GetActiveCharacter?.()?.name;if(activeName){ctx.fillStyle='#f7e7c1';ctx.font='bold 11px Inter';ctx.textAlign='center';ctx.fillText(String(activeName).slice(0,22),p.x,p.y-37);}
    if(Date.now()<state.guardUntil){ctx.strokeStyle='#e9d48f';ctx.lineWidth=3;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(p.x,p.y,28,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
    if(Date.now()<state.evadeUntil){ctx.strokeStyle='#9bdcf1';ctx.lineWidth=3;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(p.x,p.y,34,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
    if(p.attack>0){ctx.strokeStyle=branchColors()[1];ctx.lineWidth=5;ctx.globalAlpha=p.attack*3;ctx.beginPath();ctx.arc(p.x+p.faceX*28,p.y+p.faceY*28,branchKind()==='aerial'?31:23,-.9,1.7);ctx.stroke();ctx.globalAlpha=1;}
    if(state.bossTelegraph){
      const t=state.bossTelegraph,remaining=Math.max(0,(t.impactAt-Date.now())/1000),radius=t.radius*state.width;
      ctx.save();ctx.globalAlpha=.3+.25*Math.sin(state.time*18);ctx.fillStyle='#ff6b61';ctx.strokeStyle='#ffd6a0';ctx.lineWidth=4;
      if(t.move==='sweeping-arc'){
        const bx=t.bossX*state.width,by=t.bossY*state.height,angle=Math.atan2(t.directionY,t.directionX);
        ctx.beginPath();ctx.moveTo(bx,by);ctx.arc(bx,by,radius,angle-.46,angle+.46);ctx.closePath();ctx.fill();ctx.globalAlpha=.95;ctx.stroke();
      }else{
        ctx.beginPath();ctx.arc(t.x*state.width,t.y*state.height,radius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.95;ctx.beginPath();ctx.arc(t.x*state.width,t.y*state.height,radius*(.8+.2*Math.sin(state.time*12)),0,Math.PI*2);ctx.stroke();
      }
      ctx.fillStyle='#fff4dc';ctx.font='bold 12px Inter';ctx.textAlign='center';ctx.fillText(String(t.attackName||'GUARDIAN STRIKE').slice(0,42)+' · '+remaining.toFixed(1)+'s',t.x*state.width,t.y*state.height-radius-12);ctx.restore();if(remaining<=0)state.bossTelegraph=null;
    }
    if(state.enemyComboTelegraph){
      const t=state.enemyComboTelegraph,remaining=Math.max(0,(t.impactAt-Date.now())/1000),x=t.x*state.width,y=t.y*state.height,radius=t.radius*state.width;
      ctx.save();ctx.globalAlpha=.25+.2*Math.sin(state.time*16);ctx.fillStyle='#c36cff';ctx.strokeStyle='#f1c6ff';ctx.lineWidth=4;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.95;ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fff4ff';ctx.font='bold 12px Inter';ctx.textAlign='center';ctx.fillText('TEAM COMBO · '+remaining.toFixed(1)+'s',x,y-radius-12);ctx.restore();if(remaining<=0)state.enemyComboTelegraph=null;
    }
    for(const burst of state.abilityBursts){const progress=1-burst.life;ctx.save();ctx.globalAlpha=Math.max(0,burst.life);ctx.strokeStyle=burst.color;ctx.lineWidth=4*(1-progress)+1;ctx.beginPath();ctx.arc(burst.x,burst.y,18+progress*72,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=Math.max(0,burst.life)*.9;ctx.fillStyle='#fff5dc';ctx.font='bold 10px Inter';ctx.textAlign='center';ctx.fillText(burst.label,burst.x,burst.y-38-progress*8);ctx.restore();}
    for(const fx of state.particles){ctx.globalAlpha=Math.max(0,fx.life);ctx.fillStyle=fx.color;ctx.beginPath();ctx.arc(fx.x,fx.y,fx.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
    ctx.restore();
    ctx.fillStyle='#fff';ctx.font='11px Inter';ctx.textAlign='left';ctx.fillText('E  Interact  ·  H  Use tonic',16,state.viewportHeight-18);ctx.textAlign='right';ctx.fillText('SPACE  '+({terrafort:'Seismic cleave',naval:'Tide surge',aerial:'Sky lance',vanguard:'Concordance burst'}[branchKind()]),state.viewportWidth-16,state.viewportHeight-18);
  }
  function reviveNearbyAlly(){
    const socket=window.gcV2GetWorldRoomSocket?.();if(socket?.readyState!==1||state.downed)return;
    if(state.tacticalMode){sendTacticalAction('revive');return;}
    const nearby=(window.gcV2GetCoopPlayers?.()||[]).filter(player=>player.downed&&player.playerId).map(player=>({...player,distance:Math.hypot(state.player.x/state.width-Number(player.x),state.player.y/state.height-Number(player.y))})).sort((a,b)=>a.distance-b.distance)[0];
    if(!nearby||nearby.distance>.065){state.message='Move close to a fallen ally before attempting a field revival.';updateHud();return;}
    try{socket.send(JSON.stringify({type:'revive',playerId:nearby.playerId}));state.message='Attempting to revive '+String(nearby.username||'your ally')+'…';updateHud()}catch{}
  }
  function defensiveStance(type){
    if(state.downed||state.dialogue||state.complete)return;
    if(state.tacticalMode){sendTacticalAction(type==='guard'?'guard':'evade');return;}
    const socket=window.gcV2GetWorldRoomSocket?.();
    if(socket?.readyState===1){try{socket.send(JSON.stringify({type}))}catch{}}
    else if(type==='dodge'){state.evadeUntil=Date.now()+520;state.player.invuln=Math.max(state.player.invuln,.52);state.message='You evade the next incoming strike.';trackSoloCombatAction('evade');}
    else {state.guardUntil=Date.now()+1150;state.message='You brace behind your guard.';trackSoloCombatAction('guard');}
    window.gcPlayFieldSfx?.(type);
    state.player.attack=.12;updateHud();
  }
  function sendCoopAction(action,value=''){
    const socket=window.gcV2GetWorldRoomSocket?.();
    if(socket?.readyState===1){try{socket.send(JSON.stringify({type:'action',action,value:String(value).slice(0,32)}))}catch{}}
  }
  function trackSoloCombatAction(action){
    const socket=window.gcV2GetWorldRoomSocket?.();
    if(socket?.readyState===1||!state.serverAttemptId)return;
    window.gcV3TrackCombatAction?.({attemptId:state.serverAttemptId,action});
  }
  function sendCoopMission(type,value,extra={}){
    const socket=window.gcV2GetWorldRoomSocket?.();
    if(socket?.readyState===1){
      const mission=activeMission();
      const payload=type==='mission_start'?{type,missionId:String(value||''),difficulty:String(mission.difficulty||mission.tier||'medium').toLowerCase(),attemptId:extra.attemptId}:{type,event:String(value||''),...extra};
      try{socket.send(JSON.stringify(payload))}catch{}
    }
  }
  function branchKind(){
    const branch=String(window.gcV2GetPlayerVisual?.().branch||'').toLowerCase();
    if(branch.includes('terra'))return 'terrafort';
    if(branch.includes('naval')||branch.includes('sea'))return 'naval';
    if(branch.includes('aerial')||branch.includes('sky'))return 'aerial';
    return 'vanguard';
  }
  function branchColors(){
    return ({terrafort:['#554a3a','#c3a36b'],naval:['#31566a','#75d0d0'],aerial:['#43566c','#c3e6f4'],vanguard:['#3f3c68','#c6a7ee']})[branchKind()];
  }
  function attack(){
    if(state.dialogue||state.complete||state.downed)return;
    if(state.tacticalMode){sendTacticalAction('attack');return;}
    if(state.cooldown>0)return;
    if(state.missionStep<1){state.message='Speak with the field contact before engaging the corrupted forces.';updateHud();return;}
    const roomSocket=window.gcV2GetWorldRoomSocket?.();
    if(roomSocket?.readyState===1&&Number(state.coopMission?.stage||0)<1){state.message='Waiting for the party contact to synchronize before combat.';updateHud();return;}
    const kind=branchKind(),p=state.player;
    const styles={
      terrafort:{range:84,damage:38,cooldown:.72,label:'Terrafort seismic cleave'},
      naval:{range:116,damage:27,cooldown:.58,label:'Naval tide-surge'},
      aerial:{range:150,damage:25,cooldown:.5,label:'Aerial sky-lance'},
      vanguard:{range:102,damage:32,cooldown:.62,label:'Vanguard concordance burst'}
    };
    const job=String(window.gcV2GetActiveCharacter?.().job||'Commander'),jobProfile=({Vanguard:{damage:1.16,range:.96,cooldown:1.04},Pathfinder:{damage:.96,range:1.22,cooldown:.9},Spellkeeper:{damage:1.08,range:1.08,cooldown:1.02}})[job]||{damage:1,range:1,cooldown:1},baseSkill=styles[kind],skill={...baseSkill,damage:Math.round(baseSkill.damage*jobProfile.damage),range:baseSkill.range*jobProfile.range,cooldown:baseSkill.cooldown*jobProfile.cooldown,label:job==='Commander'?baseSkill.label:job+' · '+baseSkill.label},effects=window.gcV2GetSpecialtyEffects?.()||{},baseEffects=window.gcV2GetBaseBonuses?.()||{},abilityPower=1+Number(effects.abilityDamage||0)+Number(baseEffects.abilityDamage||0)+(state.focusTimer>0?.3:0);state.cooldown=skill.cooldown;state.player.attack=.32;window.gcPlayFieldSfx?.('attack');if(roomSocket?.readyState!==1)sendCoopAction('attack',skill.label);
    let coopStrikeSent=false,soloHits=0;
    state.enemies.forEach(e=>{
      if(roomSocket?.readyState===1&&coopStrikeSent)return;
      if(e.hp<=0||(roomSocket?.readyState===1&&Number(state.coopMission?.stage||0)<2)||(e.boss&&state.missionStep<2))return;
      const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
      if(roomSocket?.readyState===1&&Math.hypot(dx/state.width,dy/state.height)>(e.boss ? 0.07 : 0.075)*jobProfile.range)return;
      const facing=(dx*p.faceX+dy*p.faceY)/(d||1);
      if(d>skill.range)return;
      if(kind==='aerial'&&facing<.35)return;
      if(kind==='terrafort'&&d>skill.range*.78)return;
      const socket=window.gcV2GetWorldRoomSocket?.();
      const sharedDamage=e.boss?Math.round(({terrafort:38,naval:27,aerial:25,vanguard:32}[kind]||20)*jobProfile.damage*Number(missionGuardianRules().strikeDamage||1)):Math.round(({terrafort:43,naval:32,aerial:30,vanguard:37}[kind]||32)*jobProfile.damage);
      const hitDamage=socket?.readyState===1?sharedDamage:Math.round((skill.damage+(e.boss?0:5))*abilityPower*(e.boss?Number(missionGuardianRules().strikeDamage||1):1));
      e.hp=Math.max(0,e.hp-hitDamage);e.flash=.15;if(roomSocket?.readyState!==1)soloHits++;
      if(socket?.readyState===1){try{socket.send(JSON.stringify(e.boss?{type:'boss_strike'}:{type:'enemy_strike',enemyId:e.id}));coopStrikeSent=true}catch{}}
      if(kind==='naval'){e.x+=dx/(d||1)*22;e.y+=dy/(d||1)*22;}
      if(kind==='terrafort'){e.x+=dx/(d||1)*10;e.y+=dy/(d||1)*10;}
      for(let i=0;i<9;i++)state.particles.push({x:e.x,y:e.y,life:.5,r:2+Math.random()*4,color:branchColors()[1]});
      if(e.boss){const ratio=e.hp/Math.max(1,e.maxHp),phase=ratio>.66?'opening':ratio>.33?'pressure':'final-stand';if(e.phase!==phase){e.phase=phase;e.enraged=phase!=='opening';for(let i=0;i<30;i++)state.particles.push({x:e.x+(Math.random()-.5)*e.r*2,y:e.y+(Math.random()-.5)*e.r*2,life:.9,r:3+Math.random()*6,color:phase==='final-stand'?'#ff765e':phase==='pressure'?'#f0ce79':'#d8e7ef'});window.gcPlayFieldSfx?.('telegraph');state.message=(activeRealm().boss||'The guardian')+' enters '+phase.replace('-',' ')+' phase!';}}
    });
    if(soloHits>0)trackSoloCombatAction('attack');
    markEnemiesDefeated();
    state.message=skill.label+' unleashed.';
    updateHud();
  }
  function signatureAbility(){
    if(state.dialogue||state.complete||state.downed||state.missionStep<2)return;
    if(state.tacticalMode){sendTacticalAction('ability');return;}
    const active=window.gcV2GetActiveCharacter?.()||{};
    const job=String(active.job||'Commander');
    const definitions={
      Commander:{name:'Concordant Focus',cooldown:9,scale:1.5,range:1.15},
      Vanguard:{name:'Seismic Cleave',cooldown:10.5,scale:1.85,range:.9},
      Pathfinder:{name:'Farshot Volley',cooldown:8.5,scale:1.55,range:1.65},
      Spellkeeper:{name:'Sevenfold Nova',cooldown:12,scale:1.7,range:1.3}
    };
    const ability=definitions[job]||definitions.Commander;
    const now=Date.now();
    if(now<Number(state.signatureReadyAt||0)){state.message=ability.name+' is recharging.';updateHud();return;}
    const p=state.player,roomSocket=window.gcV2GetWorldRoomSocket?.();
    const targets=state.enemies.filter(enemy=>enemy.hp>0&&(roomSocket?.readyState!==1||Number(state.coopMission?.stage||0)>=2))
      .map(enemy=>({enemy,distance:Math.hypot(enemy.x-p.x,enemy.y-p.y),normalizedDistance:Math.hypot((enemy.x-p.x)/state.width,(enemy.y-p.y)/state.height)}))
      .filter(item=>roomSocket?.readyState===1?item.normalizedDistance<.12*ability.range:item.distance<150*ability.range)
      .sort((a,b)=>a.distance-b.distance);
    const chosen=targets[0];
    if(!chosen){state.message='No enemy is within reach of '+ability.name+'.';updateHud();return;}
    state.signatureReadyAt=now+ability.cooldown*1000;
    if(roomSocket?.readyState===1){
      try{roomSocket.send(JSON.stringify({type:'ability',targetId:String(chosen.enemy.id)}));}
      catch{state.signatureReadyAt=0;state.message='The party connection interrupted your ability.';updateHud();return;}
    }else{
      const jobScale=({Vanguard:1.16,Pathfinder:.96,Spellkeeper:1.08})[job]||1;
      const damage=Math.max(1,Math.round((Number(chosen.enemy.maxHp)||100)*.22*ability.scale*jobScale));
      chosen.enemy.hp=Math.max(0,chosen.enemy.hp-damage);chosen.enemy.flash=.25;trackSoloCombatAction('signature');
      for(let i=0;i<18;i++)state.particles.push({x:chosen.enemy.x,y:chosen.enemy.y,life:.75,r:3+Math.random()*5,color:branchColors()[1]});
      markEnemiesDefeated();
    }
    window.gcPlayFieldSfx?.('attack');
    state.message=ability.name+' unleashed!';
    updateHud();
  }
  async function consumeFieldItem(itemId){
    if(state.dialogue||state.complete)return;
    if(!window.gcV2UseConsumable){state.message='Field supplies require an authenticated account inventory.';updateHud();return;}
    try{
      if(itemId==='field-tonic'&&state.player.hp>=state.player.maxHp){state.message='Your vitality is already full; the tonic was not consumed.';updateHud();return;}
      const result=await window.gcV2UseConsumable(itemId);
      if(result.effect==='heal'){
        const restored=Math.min(state.player.maxHp-state.player.hp,Number(result.healing)||0);
        state.player.hp+=restored;
        state.message=restored>0?'Field Vitality Tonic used. Restored '+restored+' vitality.':'Your vitality is already full.';
      }else if(result.effect==='ward'){
        state.wardTimer=Math.max(state.wardTimer,Number(result.duration)||12);
        state.message='Warden’s Ward Draught active. Incoming damage reduced for '+Math.ceil(state.wardTimer)+' seconds.';
      }else if(result.effect==='focus'){
        state.focusTimer=Math.max(state.focusTimer,Number(result.duration)||10);
        state.message='Sevenfold Arcane Surge active. Branch ability damage increased for '+Math.ceil(state.focusTimer)+' seconds.';
      }
      trackSoloCombatAction(result.effect==='heal'?'heal':result.effect==='ward'?'ward':'focus');
      updateHud();
    }catch(error){state.message=error.message||'That field supply is not available.';updateHud();}
  }
  function consumeFieldTonic(){return consumeFieldItem('field-tonic');}
  function consumeWardDraught(){return consumeFieldItem('ward-draught');}
  function consumeArcaneSurge(){return consumeFieldItem('arcane-surge');}
  function interact(){
    if(state.dialogue)return;
    const p=state.player;
    const reach=58+Number((window.gcV2GetSpecialtyEffects?.()||{}).interactionRange||0)*3;
    const beacon=state.beacons.find(item=>!item.active&&distance(p,item)<reach);
    if(beacon){
      const inCoop=window.gcV2GetWorldRoomSocket?.()?.readyState===1;
      if(!inCoop)beacon.active=true;
      sendCoopMission('mission_objective','relay',{relayIndex:state.beacons.indexOf(beacon)});
      if(state.beacons.every(item=>item.active))state.message='Both relays are active. The signal chain is restored; recover the three realm traces.';
      else state.message=beacon.label+' activated. Find the remaining relay.';
      updateHud();return;
    }
    if(distance(p,state.scout)<reach){
      const briefing=state.missionStep===0;
      if(briefing){state.missionStep=1;queueServerObjective('contact');state.message='Mission contact secured. '+missionMechanic().hint;updateHud();}
      else if(state.missionStep===4){completeMission();return;}
      state.dialogue=true;$('gc2d-dialogue-title').textContent=missionContactName();
      const mechanic=missionMechanic();
      $('gc2d-dialogue-text').textContent=briefing
        ? activeMission().brief+' Field challenge: '+mechanic.hint
        : state.missionStep===4
          ? 'The assignment is complete. I will send the findings to military command: '+(activeMission().reveal||'The field report is ready.')
          : 'The mission is underway. '+mechanic.hint;
      $('gc2d-dialogue').hidden=false;state.scout.spoken=true;return;
    }
    if(state.missionStep===1&&interactTrial())return;
    if(distance(p,state.chest)<reach&&!state.chest.opened){
      if(state.missionStep<3){state.message='The supply cache is secured for now. Complete the current mission objective first.';updateHud();return;}
      state.chest.opened=true;state.player.hp=Math.min(state.player.maxHp,state.player.hp+Number(state.fieldRules?.cacheHeal||25));state.missionStep=4;queueServerObjective('cache');window.gcPlayFieldSfx?.('cache');state.message='Supply cache opened. Return to your field contact to report.';updateHud();return;
    }
    const sigil=state.sigils.find(s=>!s.found&&distance(p,s)<Math.max(24,Number(state.fieldRules?.traceReach||32)));
    if(sigil){
      if(state.missionStep!==1){state.message='The mission has not called for these traces yet.';updateHud();return;}
      if(!state.trial?.solved||((window.gcV2GetWorldRoomSocket?.()?.readyState===1)&&!state.coopMission?.trialSolved)){state.message='Complete the mission-specific field script before collecting the realm traces.';updateHud();return;}
      if(sigil.order!==state.nextSigilIndex+1){state.message='Recover the realm sigils in the order shown by the field chart.';updateHud();return;}
      if(state.missionId.endsWith('-02')&&!state.beacons.every(item=>item.active)){state.message='Restore both signal beacons before collecting the realm traces.';updateHud();return;}
      if(missionMechanic().id==='resonance-sequence'&&sigil.order!==state.nextSigilIndex+1){state.message='The resonance is out of sequence. Follow the numbered seal order.';updateHud();return;}
      sigil.found=true;state.nextSigilIndex++;queueServerObjective('collect');window.gcPlayFieldSfx?.('sigil');
      if(state.sigils.every(s=>s.found)){state.missionStep=2;state.message=activeMission().objectives?.[2]||'Secure the area.';}
      else state.message='Mission trace recovered ('+state.sigils.filter(x=>x.found).length+'/3).';
      updateHud();return;
    }
    const echo=REALM_ECHOES[state.realm],echoPoint=realmEchoPosition();
    if(echo&&distance(p,echoPoint)<reach){
      state.realmEchoSeen=true;state.message=echo.title+': '+echo.lore;window.gcPlayFieldSfx?.('sigil');updateHud();return;
    }
    state.message='Move closer to the scout, supply cache, glowing sigil, or the realm echo.';updateHud();
  }
  function update(dt){
    state.time+=dt;state.cooldown=Math.max(0,state.cooldown-dt);state.hazardCooldown=Math.max(0,state.hazardCooldown-dt);state.wardTimer=Math.max(0,state.wardTimer-dt);state.focusTimer=Math.max(0,state.focusTimer-dt);
    const p=state.player,effects=window.gcV2GetSpecialtyEffects?.()||{},baseEffects=window.gcV2GetBaseBonuses?.()||{};
    const coopMovement=window.gcV2GetWorldRoomSocket?.()?.readyState===1;
    const regen=Number(effects.healthRegen||0)+Number(baseEffects.healthRegen||0);if(!coopMovement&&regen>0&&p.hp>0&&p.hp<p.maxHp)p.hp=Math.min(p.maxHp,p.hp+regen*dt);p.attack=Math.max(0,p.attack-dt);p.invuln=Math.max(0,p.invuln-dt);
    let dx=0,dy=0;
    if(state.keys.has('KeyW')||state.keys.has('ArrowUp')||state.touch.has('up'))dy--;
    if(state.keys.has('KeyS')||state.keys.has('ArrowDown')||state.touch.has('down'))dy++;
    if(state.keys.has('KeyA')||state.keys.has('ArrowLeft')||state.touch.has('left'))dx--;
    if(state.keys.has('KeyD')||state.keys.has('ArrowRight')||state.touch.has('right'))dx++;
    const pad=state.gamepadInput;if(pad?.connected){dx+=Number(pad.x)||0;dy+=Number(pad.y)||0;}
    const len=Math.hypot(dx,dy)||1;if(dx||dy){dx/=len;dy/=len;p.faceX=dx;p.faceY=dy;}
    const running=state.keys.has('ShiftLeft')||state.keys.has('ShiftRight')||!!state.gamepadInput?.sprint;
    state.moveX=dx;state.moveY=dy;state.moveSprint=running;
    state.moving=!!(dx||dy);
    const activeJob=String(window.gcV2GetActiveCharacter?.().job||'Commander'),jobMove=({Vanguard:.94,Pathfinder:1.14,Spellkeeper:1})[activeJob]||1;
    const moveSpeedX=(coopMovement?state.width*.0876:p.speed)*jobMove;
    const moveSpeedY=(coopMovement?state.height*.14016:p.speed)*jobMove;
    const minX=coopMovement?state.width*.01:22,maxX=coopMovement?state.width*.99:state.width-22;
    const minY=coopMovement?state.height*.04:55,maxY=coopMovement?state.height*.99:state.height-22;
    p.x=clamp(p.x+dx*moveSpeedX*(running?1.45:1)*dt,minX,maxX);
    p.y=clamp(p.y+dy*moveSpeedY*(running?1.45:1)*dt,minY,maxY);
    updateMissionTrial(dt);
    const activeHazard=state.hazards.find(h=>distance(p,h)<h.r);
    if(activeHazard&&state.hazardCooldown<=0){
      state.hazardCooldown=Number(state.fieldRules?.hazardCooldown)||1.1;
      if(activeHazard.kind==='lava'||activeHazard.kind==='rift'){
        if(!coopMovement){const damage=Math.round((activeHazard.kind==='lava'?10:8)*Number(state.fieldRules?.hazardDamage||1));p.hp=Math.max(0,p.hp-damage);p.invuln=Math.max(p.invuln,.45);}state.message=activeHazard.label+' burns your vitality. Move clear!';
      }else if(activeHazard.kind==='current'){
        p.x=clamp(p.x+(p.x-activeHazard.x)*.18,22,state.width-22);p.y=clamp(p.y+(p.y-activeHazard.y)*.18,55,state.height-22);state.message='The undertow drags you away from the reef.';
      }else if(activeHazard.kind==='gust'){
        p.x=clamp(p.x+48,22,state.width-22);state.message='A crosswind sweeps across the sky-bridge.';
      }else if(activeHazard.kind==='ice'){
        p.x=clamp(p.x+p.faceX*32,22,state.width-22);p.y=clamp(p.y+p.faceY*32,55,state.height-22);state.message='The frozen ground carries your momentum.';
      }else{
        p.hp=Math.min(p.maxHp,p.hp+9);state.message=activeHazard.label+' restores your vitality.';
      }
      updateHud();
    }
    if(!coopMovement)for(const e of state.enemies){if(e.hp<=0)continue;e.cool-=dt;e.flash=Math.max(0,e.flash-dt);
      const d=distance(e,p);
      if(e.boss){
        const ratio=e.hp/Math.max(1,e.maxHp),nextPhase=ratio>.66?'opening':ratio>.33?'pressure':'final-stand';
        if(e.phase!==nextPhase){
          e.phase=nextPhase;e.enraged=nextPhase!=='opening';
          const phaseColor=nextPhase==='final-stand'?'#ff765e':nextPhase==='pressure'?'#f0ce79':'#d8e7ef';
          for(let i=0;i<30;i++)state.particles.push({x:e.x+(Math.random()-.5)*e.r*2,y:e.y+(Math.random()-.5)*e.r*2,life:.9,r:3+Math.random()*6,color:phaseColor});
          window.gcPlayFieldSfx?.('telegraph');
          state.message=(e.name||'Realm Guardian')+' enters '+nextPhase.replace('-',' ')+' phase!';
          updateHud();
        }
      }
      if(e.wind>0){
        e.wind-=dt;
        if(e.wind<=0){
          if(e.boss){
            const move=e.attackMove||missionScript().moves[0],kind=move[0],range=Number(move[4])||realmBossStats().strikeRange;
            const vx=p.x-e.x,vy=p.y-e.y,along=vx*e.windX+vy*e.windY,side=Math.abs(vx*e.windY-vy*e.windX);
            const radial=/pulse|ring|storm|eruption|quake|crush|inferno|chorus|whiteout|shatter|burst|blackout|surge/.test(kind);
            const line=/line|charge|lance|dive|lane|ray/.test(kind);
            const cone=/cone|fan|sweep|scissor|wave|slash/.test(kind);
            const hit=radial?d<range:line?(along>0&&along<range&&side<22):cone?(d<range&&(along>0||d<34)):d<range*.72;
            if(hit&&p.invuln<=0){const bossStats=realmBossStats(),phaseScale=e.phase==='final-stand'?1.16:e.phase==='pressure'?1.08:1,rawDamage=(e.enraged?bossStats.enragedDamage:bossStats.damage)*phaseScale*(Number(move[5])||1)*Number(state.seasonalModifier?.guardianDamage||1),damage=rawDamage*(1-Math.min(.65,Number(effects.damageReduction||0)+Number(baseEffects.damageReduction||0)+(state.wardTimer>0?.35:0)));p.hp=Math.max(0,p.hp-damage);p.invuln=.8;window.gcPlayFieldSfx?.('guardianImpact');state.message=(e.name||'Guardian')+' used '+kind.replace(/-/g,' ')+'. Evade its next telegraph.';updateHud();}
          }else if(d<(e.style===2?132:e.style===1?68:55)&&p.invuln<=0){const style=Number(e.style)||0,baseDamage=[13,17,11,12,10,16][style],damage=baseDamage*Number(state.fieldRules?.patrolDamage||1)*Number(state.seasonalModifier?.enemyDamage||1)*(1-Math.min(.65,Number(effects.damageReduction||0)+Number(baseEffects.damageReduction||0)+(state.wardTimer>0?.35:0)));p.hp=Math.max(0,p.hp-damage);p.invuln=.8;window.gcPlayFieldSfx?.((['patrolMelee','patrolHeavy','patrolArcane','patrolPounce','patrolFeint','patrolCharge'][style]));state.message=(PATROL_ARCHETYPE_NAMES[e.archetypeIndex]||'Sentinel')+' landed its '+(['melee strike','breaker blow','arcane bolt','pounce','feint','armoured impact'][style])+'.';updateHud();}
        }
      }else if(d>(e.boss?33:(e.style===2?112:e.style===4?72:42))){const bossStats=e.boss?realmBossStats():null,style=Number(e.style)||0,patrolSpeed=[52,39,28,76,48,31][style],speed=e.boss?(e.enraged?bossStats.enragedSpeed:bossStats.speed):patrolSpeed*Number(state.fieldRules?.patrolSpeed||1)*Number(state.seasonalModifier?.enemySpeed||1);const direction=style===4&&Math.sin(state.time*2.5)>0?-.35:1;e.x+=(p.x-e.x)/Math.max(d,1)*speed*dt*direction;e.y+=(p.y-e.y)/Math.max(d,1)*speed*dt*direction;}
      else if(e.cool<=0){
        if(e.boss){
          const moves=missionScript().moves,healthRatio=e.hp/Math.max(1,e.maxHp),phaseIndex=healthRatio>.66?0:healthRatio>.33?1:2,phaseNames=['opening','pressure','final-stand'],phaseWind=[1,.94,.86],phaseCooldown=[1,.92,.84];e.phase=phaseNames[phaseIndex];e.enraged=phaseIndex>0;const move=moves[(e.moveIndex+phaseIndex)%moves.length];e.moveIndex++;e.attackMove=move;e.wind=Number(move[2])*phaseWind[phaseIndex];e.cool=Number(move[3])*phaseCooldown[phaseIndex];
          const aim=Math.hypot(p.x-e.x,p.y-e.y)||1;e.windX=(p.x-e.x)/aim;e.windY=(p.y-e.y)/aim;
          state.message=(e.name||'Guardian')+': '+move[1]+'.';updateHud();
        }else{const style=Number(e.style)||0,windups=[.62,.78,.9,.52,.7,.84],cooldowns=[2.05,2.35,2.7,1.65,2.1,2.45];e.wind=windups[style]*Number(state.fieldRules?.patrolWindup||1);e.cool=cooldowns[style]*Number(state.fieldRules?.patrolCooldown||1);e.attackStyle=style;state.message=(PATROL_ARCHETYPE_NAMES[e.archetypeIndex]||'Sentinel')+' prepares a '+(['measured strike','heavy breaker','ranged cast','rapid pounce','feinting blow','armoured charge'][style])+'. Evade now!';updateHud();}
      }
    }
    state.particles=state.particles.filter(f=>{f.life-=dt;f.x+=(Number(f.vx)||Math.sin(state.time*9)*12)*dt;f.y+=(Number(f.vy)||-25)*dt;f.vx=(Number(f.vx)||0)*Math.max(0,1-dt*2);f.vy=(Number(f.vy)||-25)*Math.max(0,1-dt*2);return f.life>0;});state.abilityBursts=state.abilityBursts.filter(burst=>(burst.life-=dt)>0);
    if(p.hp<=0&&!coopMovement){p.hp=p.maxHp;p.x=state.width*.5;p.y=state.height*.72;state.message='You were returned to the expedition camp and restored.';updateHud();}
    markEnemiesDefeated();
  }
  function applySeasonalFieldModifiers(){
    const modifier=state.seasonalModifier;
    if(!modifier||state.seasonalApplied||window.gcV2GetWorldRoomSocket?.()?.readyState===1)return;
    for(const enemy of state.enemies){
      if(enemy.hp<=0)continue;
      const scale=enemy.boss?Number(modifier.guardianHealth||1):Number(modifier.enemyHealth||1);
      enemy.hp=Math.max(1,Math.round(enemy.hp*scale));enemy.maxHp=enemy.hp;
    }
    state.seasonalApplied=true;
  }
  function startServerMission(force=false,syncRoom=true){
    if(!window.gcV2IsAuthenticated?.()||!window.gcV2StartAuthoredMission)return null;
    const missionId=activeMission().id;
    if(!force&&state.serverAttemptId&&state.serverAttemptMissionId===missionId){sendCoopMission('mission_start',missionId,{attemptId:state.serverAttemptId});return Promise.resolve(state.serverAttemptId);}
    if(!force&&state.serverStartPromise&&state.serverAttemptMissionId===missionId)return state.serverStartPromise;
    state.serverAttemptId=null;state.serverAttemptMissionId=missionId;state.serverSyncError='';state.serverQueue=Promise.resolve();
    const generation=++state.serverAttemptGeneration;
    state.serverStartPromise=window.gcV2StartAuthoredMission(missionId).then(payload=>{
      if(generation!==state.serverAttemptGeneration)return null;
      state.serverAttemptId=payload?.attempt?.id||null;
      state.seasonalModifier=payload?.seasonal||null;state.seasonalApplied=false;applySeasonalFieldModifiers();
      if(state.serverAttemptId&&syncRoom)sendCoopMission('mission_start',missionId,{attemptId:state.serverAttemptId});
      updateHud();
      return state.serverAttemptId;
    }).catch(error=>{state.serverSyncError=error.message||'Mission start failed';updateHud();return null});
    return state.serverStartPromise;
  }
  window.gcV2Start2DServerMission=startServerMission;
  window.gcV2Get2DServerAttempt=()=>({missionId:state.serverAttemptMissionId||'',attemptId:state.serverAttemptId||'',pending:!!state.serverStartPromise&&!state.serverAttemptId,syncError:state.serverSyncError||''});
  window.gcV2Set2DServerAttempt=(missionId,attemptId)=>{if(!missionId||!attemptId)return false;state.serverAttemptGeneration++;state.serverAttemptMissionId=String(missionId);state.serverAttemptId=String(attemptId);state.serverStartPromise=Promise.resolve(state.serverAttemptId);state.serverSyncError='';state.serverQueue=Promise.resolve();updateHud();return true;};
  function queueServerObjective(event,details={}){
    if(!state.serverStartPromise)startServerMission();
    if(!state.serverStartPromise)return Promise.resolve(null);
    state.serverQueue=state.serverQueue.then(async()=>{
      const attemptId=await state.serverStartPromise;
      if(!attemptId)return null;
      const result=await window.gcV2AdvanceAuthoredMission(attemptId,event,details||{});
      sendCoopMission('mission_objective',event,event==='trial'?{proof:Array.isArray(details?.proof)?details.proof:[]}:{});
      return result;
    }).catch(error=>{state.serverSyncError=error.message||'Objective sync failed';updateHud();return null});
    return state.serverQueue;
  }
  function markEnemiesDefeated(){
    for(const enemy of state.enemies){
      if(enemy.hp<=0&&!enemy.defeatFxPlayed){
        enemy.defeatFxPlayed=true;
        const color=enemy.boss?'#f4d28a':(ENEMY_PALETTES[state.realm]||ENEMY_PALETTES.verdant).accent;
        const count=enemy.boss?48:20;
        for(let i=0;i<count;i++)state.particles.push({x:enemy.x,y:enemy.y,life:enemy.boss?1.15:.72,r:(enemy.boss?4:2)+Math.random()*(enemy.boss?7:4),color});
        if(enemy.boss)window.gcPlayFieldSfx?.('success');
      }
    }
    if(state.missionStep===2&&state.enemies.every(e=>e.hp<=0)){
      state.missionStep=3;queueServerObjective('defeat');
      state.message=activeMission().objectives?.[3]||'Open the field cache.';updateHud();
    }
  }
  function completeMission(){
    if(state.complete)return;
    state.complete=true;
    if(state.serverStartPromise){
      queueServerObjective('report').then(async()=>{
        if(!state.serverAttemptId)throw new Error(state.serverSyncError||'No active server mission attempt.');
        return await window.gcV2CompleteAuthoredMission(activeMission().id,state.serverAttemptId,window.gcV2GetActiveWorldRoomId?.()||'');
      }).then(async result=>{window.gcPlayFieldSfx?.('success');const seasonStatus=await window.gcV2RecordSeasonalMission?.(activeMission().id);state.message=seasonStatus?.ok===false?'Mission rewards recorded; seasonal progress is awaiting account-server verification.':result.eventReward?'Mission rewards recorded, including your shared monthly event contribution reward.':result.partyBonus?'Mission rewards recorded, including the co-op participation bonus.':'Mission rewards recorded by the account server.';updateHud();window.gcV2RefreshServerWorldState?.()}).catch(error=>{state.message='Field mission complete; server reward pending: '+(error.message||'verification failed');updateHud()});
    }else {window.gcV2RecordSeasonalMission?.(activeMission().id);state.message='Field mission complete. Sign in to record server rewards.';}
    $('gc2d-completion-text').textContent=activeMission().reveal||'Your findings have been recorded for the Concordance.';
    $('gc2d-completion').hidden=false;
    state.message='Mission complete: '+activeMission().title;
    updateHud();
  }
  function populateMissions(){
    const select=$('gc2d-mission-select');
    if(!select)return;
    const list=missionsForRealm();
    select.innerHTML=list.map(m=>'<option value="'+m.id+'">'+m.id.toUpperCase()+' · '+m.title+'</option>').join('');
    if(!list.some(m=>m.id===state.missionId))state.missionId=list[0]?.id||'';
    select.value=state.missionId;
  }
  function restoreSharedMissionState(mission,world){
    if(!mission||mission.id!==state.missionId)return;
    const stage=clamp(Number(mission.stage)||0,0,5);
    const collected=clamp(Number(mission.collectCount)||0,0,3);
    // The Durable Object is the recovery source after a browser reload. Rebuild
    // the local journal and interactable flags from its ordered mission state.
    state.missionStep=stage;
    state.nextSigilIndex=collected;
    state.sigils.forEach(sigil=>{sigil.found=sigil.order<=collected});
    state.scout.spoken=stage>=1;
    state.chest.opened=stage>=4||mission.completed===true;
    state.complete=mission.completed===true;state.failed=mission.failed===true||mission.outcome==='defeat';state.tacticalBattle=world?.turnBattle||state.tacticalBattle;state.tacticalMode=mission.tacticalMode===true&&!mission.completed;
    if(state.complete){const panel=$('gc2d-completion');const heading=panel?.querySelector('strong');if(heading)heading.textContent=state.failed?'Expedition failed':'Frontier expedition complete';const report=state.failed?mission.failureReport:mission.victoryReport;const party=(report?.participantCharacters||[]).map(item=>item.name).filter(Boolean).join(', ');const reward=report?.rewards?` Rewards: ${report.rewards.experience||0} XP, ${report.rewards.wood||0} wood, ${report.rewards.stone||0} stone and ${report.rewards.essence||0} essence.`:'';const extraction=report?.extraction?' Extraction confirmed at the realm scout.':'';$('gc2d-completion-text').textContent=state.failed?((report?.reason||'The party was defeated.')+(party?' Party: '+party+'.':'')+' No victory rewards were issued. Your commanders have been recovered at the field camp.'):(party?'Victory confirmed. Party: '+party+'.':'Victory confirmed. ')+(extraction||'')+reward||activeMission().reveal||'Your findings have been recorded for the Concordance.';panel.hidden=false;}
    if(Array.isArray(mission.relays))state.beacons.forEach((beacon,index)=>{beacon.active=!!mission.relays[index]});
    if(mission.trialSolved&&state.trial)state.trial.solved=true;
    if(Array.isArray(world?.enemies)){
      for(const sharedEnemy of world.enemies){
        const localEnemy=state.enemies.find(enemy=>enemy.id===sharedEnemy.id);
        if(localEnemy){localEnemy.hp=Number(sharedEnemy.hp)||0;localEnemy.defeated=!!sharedEnemy.defeated}
      }
    }
    const sharedBoss=world?.boss,localBoss=state.enemies.find(enemy=>enemy.boss);
    if(localBoss&&sharedBoss?.missionId===state.missionId){
      localBoss.hp=Number(sharedBoss.hp)||0;
      localBoss.enraged=!!sharedBoss.enraged;localBoss.phase=String(sharedBoss.phase|| (sharedBoss.enraged?'pressure':'opening'));
      if(sharedBoss.defeated)localBoss.hp=0;
    }
    state.message=state.complete?'The completed party mission was restored from the shared field record.':'Party mission restored from the shared field record.';
    updateHud();
    if(!state.complete&&state.missionStep===2&&state.enemies.every(enemy=>enemy.hp<=0))markEnemiesDefeated();
  }
  window.addEventListener('gc-v2-room-update',event=>{
    const message=event.detail?.message;
    const world=message?.world;
    if(world&&Object.hasOwn(world,'worldEvent'))state.worldEvent=world.worldEvent||null;if(world?.turnBattle)state.tacticalBattle=world.turnBattle;
    if(message?.type==='shared_world_event_state'){state.worldEvent=message.event||null;updateHud();}
    const mission=message?.mission||world?.mission;
    const attemptMissionId=state.serverAttemptMissionId||activeMission().id;
    if(message?.type==='welcome'&&state.serverAttemptId&&!mission?.completed&&(!mission?.id||mission.id===attemptMissionId))sendCoopMission('mission_start',attemptMissionId,{attemptId:state.serverAttemptId});
    if(message?.type==='welcome'&&message.player?.playerId)state.playerId=String(message.player.playerId);if(message?.playerId)state.playerId=String(message.playerId);
    if(message?.type==='tactical_battle_state'){state.tacticalBattle=message.battle||state.tacticalBattle;state.tacticalMode=message.enabled===true;updateHud();}
    if(message?.type==='tactical_mode_rejected'||message?.type==='tactical_action_rejected'){state.message=String(message.reason||'Tactical order rejected.');updateHud();}
    if(message?.type==='mission_failed'&&message.mission?.id===activeMission().id){state.failed=true;state.complete=true;state.coopMission={...message.mission};const panel=$('gc2d-completion');const heading=panel?.querySelector('strong');if(heading)heading.textContent='Expedition failed';const report=message.report||{};const party=(report.participantCharacters||[]).map(item=>item.name).filter(Boolean).join(', ');$('gc2d-completion-text').textContent=(report.reason||'The party was defeated.')+(party?' Party: '+party+'.':'')+' No victory rewards were issued. Your commanders have been recovered at the field camp.';panel.hidden=false;state.message='Mission failed. Your party was recovered at the field camp; no victory rewards were issued.';updateHud();}
    if(message?.type==='movement_authority'&&message.player){
      state.player.x=clamp(Number(message.player.x)*state.width,22,state.width-22);
      state.player.y=clamp(Number(message.player.y)*state.height,55,state.height-22);
    }
    if(message?.type==='combat_stance'){if(message.stance==='guard')state.guardUntil=Number(message.until)||0;else if(message.stance==='dodge')state.evadeUntil=Number(message.until)||0;}
    if(message?.type==='self_combat_state'){
      const previousHp=state.player.hp;state.player.hp=Math.max(0,Number(message.hp)||0);if(state.player.hp<previousHp)state.player.hitUntil=Date.now()+260;state.player.maxHp=Number(message.maxHp)||state.player.maxHp;state.downed=!!message.downed;if(!state.downed){state.guardUntil=0;state.evadeUntil=0;}
      state.message=state.downed?'You are down. A nearby ally can revive you.':(message.guarded?'Your guard absorbed part of the strike.':'The guardian struck you. Move and defend!');updateHud();
    }
    if(message?.type==='enemy_support_action'){state.message=String(message.warning||'An enemy support unit restored a nearby ally. Interrupt it or focus the support.');updateHud();}
    if(message?.type==='enemy_combo_telegraph'){window.gcPlayFieldSfx?.('telegraph');state.enemyComboTelegraph={x:Number(message.x)||.5,y:Number(message.y)||.5,radius:Number(message.radius)||.085,impactAt:Number(message.impactAt)||Date.now(),comboId:String(message.comboId||'enemy-combo'),warning:String(message.warning||'Coordinated enemy attack incoming.')};state.message=state.enemyComboTelegraph.warning;updateHud();}
    if(message?.type==='enemy_combo_resolved'){state.enemyComboTelegraph=null;state.message=String(message.warning||'Enemy combo resolved.');updateHud();}
    if(message?.type==='boss_telegraph'){window.gcPlayFieldSfx?.('telegraph');state.bossTelegraph={x:Number(message.x)||.5,y:Number(message.y)||.5,bossX:Number(message.bossX)||.5,bossY:Number(message.bossY)||.5,directionX:Number(message.directionX)||0,directionY:Number(message.directionY)||1,move:String(message.attack||'targeted-crush'),attackName:String(message.attackName||message.warning||'Guardian strike'),phase:String(message.phase||'opening'),phaseLabel:String(message.phaseLabel||'Opening'),radius:Number(message.radius)||.1,impactAt:Number(message.impactAt)||Date.now()};state.message=(message.phaseLabel?message.phaseLabel+' phase — ':'')+(message.warning||'Guardian attack incoming!');updateHud();}
    if(message?.type==='player_recovered'&&message.playerId){window.gcPlayFieldSfx?.('revive');state.message='A fallen commander has returned to the fight.';updateHud();}
    if(message?.type==='ability_used'){
      state.message=String(message.name||'Signature ability')+' struck for '+Number(message.damage||0)+' damage.';
      spawnCompanionAbilityVfx(message);window.gcPlayFieldSfx?.('attack');updateHud();
    }
    if(message?.type==='shared_world_state'&&message.ability&&message.effect){spawnCompanionAbilityVfx({effect:message.effect.id||message.effect.label,targetId:message.effect.targetId});}
    if(message?.type==='ability_rejected'){
      state.signatureReadyAt=Math.max(0,Number(message.readyAt)||0);
      state.message=String(message.reason||'Signature ability could not be used.');
      updateHud();
    }
    if(message?.type==='mission_start_rejected'){
      state.message='Your party is already on '+String(message.activeMissionId||'another mission')+'. Finish it before starting a different assignment.';
      updateHud();
    }
    if(mission?.id===activeMission().id){
      state.coopMission={...mission};
      if(message?.type==='welcome'||message?.type==='shared_world_state'||message?.type==='shared_mission_state')restoreSharedMissionState(mission,world);
      if(world?.mission?.campaignBriefing&&state.campaignBriefingMissionId!==mission.id){const briefing=world.mission.campaignBriefing;state.campaignBriefingMissionId=mission.id;state.message=[briefing.difficultyTitle||briefing.title||'Campaign operation',briefing.difficultyScenario||briefing.brief,briefing.enemyProgression,briefing.branchOperation].filter(Boolean).map(String).join(' ');}
      updateHud();
    }
    if(world?.mission?.id===activeMission().id&&Array.isArray(world.mission.relays)){state.beacons.forEach((beacon,index)=>{beacon.active=!!world.mission.relays[index]})}
    if(world?.enemies&&world.mission?.id===activeMission().id){
      for(const sharedEnemy of world.enemies){
        const localEnemy=state.enemies.find(enemy=>enemy.id===sharedEnemy.id);
        if(localEnemy){localEnemy.hp=Number(sharedEnemy.hp)||0;localEnemy.defeated=!!sharedEnemy.defeated;}
      }
      markEnemiesDefeated();
    }
    if(!world?.boss)return;
    const boss=state.enemies.find(enemy=>enemy.boss);
    if(boss&&world.boss.missionId===activeMission().id){
      boss.hp=Number(world.boss.hp)||0;
      boss.enraged=!!world.boss.enraged;
      if(world.boss.defeated){boss.hp=0;state.message='The allied commanders have defeated the shared realm guardian.';updateHud();}
      markEnemiesDefeated();
    }
  });
  function frame(now){
    const dt=Math.min(.04,(now-state.last)/1000||0);state.last=now;
    const pad=window.gc2dGamepad?.poll();state.gamepadInput=pad||null;
    if(pad?.pressed?.includes('attack'))attack();
    if(pad?.pressed?.includes('interact'))interact();
    if(pad?.pressed?.includes('ability'))signatureAbility();
    if(pad?.pressed?.includes('tonic'))consumeFieldTonic();
    if(pad?.pressed?.includes('guard'))defensiveStance('guard');
    if(pad?.pressed?.includes('dodge'))defensiveStance('dodge');
    if(pad?.pressed?.includes('revive'))reviveNearbyAlly();
    if(!state.dialogue&&!state.complete&&!state.downed)update(dt);
    state.cameraX=clamp(state.player.x-state.viewportWidth*.5,0,state.width-state.viewportWidth);
    state.cameraY=clamp(state.player.y-state.viewportHeight*.5,0,state.height-state.viewportHeight);
    const socket=window.gcV2GetWorldRoomSocket?.();
    if(socket?.readyState===1&&now-state.lastCoopSent>100){
      try{socket.send(JSON.stringify({type:'move',dx:state.dialogue||state.complete?0:state.moveX,dy:state.dialogue||state.complete?0:state.moveY,sprint:!state.dialogue&&!state.complete&&state.moveSprint}));state.lastCoopSent=now}catch{}
    }else if(state.serverAttemptId&&now-Number(state.lastSoloMovementSent||0)>200&&(state.moveX||state.moveY)&&!state.dialogue&&!state.complete&&!state.downed){
      window.gcV3TrackMovement?.({attemptId:state.serverAttemptId,dx:state.moveX,dy:state.moveY,sprint:state.moveSprint});state.lastSoloMovementSent=now;
    }
    draw();requestAnimationFrame(frame);
  }
  function setRealm(id,skipServerStart=false){
    state.realm=realmMap.has(id)?id:'verdant';
    const select=$('gc2d-realm-select');if(select)select.value=state.realm;
    const realm=realmMap.get(state.realm)||fallback;
    state.missionId=realm.missions?.[0]?.id||'';
    populateMissions();
    reset();
    state.message='Entering '+realm.name+'. Recover the three sigils and protect the frontier.';
    updateHud();if(!skipServerStart&&window.gcV2IsAuthenticated?.())startServerMission(true);
  }
  window.addEventListener('keydown',e=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
    state.keys.add(e.code);
    if(e.code==='Space'&&!e.repeat)attack();
    if(e.code==='KeyV'&&!e.repeat)signatureAbility();
    if(e.code==='KeyE'&&!e.repeat)interact();
    if(e.code==='KeyH'&&!e.repeat)consumeFieldTonic();
    if(e.code==='KeyJ'&&!e.repeat)consumeWardDraught();
    if(e.code==='KeyK'&&!e.repeat)consumeArcaneSurge();
    if(e.code==='KeyQ'&&!e.repeat)defensiveStance('guard');
    if(e.code==='KeyR'&&!e.repeat)defensiveStance('dodge');
    if(e.code==='KeyF'&&!e.repeat)reviveNearbyAlly();
  });
  window.addEventListener('keyup',e=>state.keys.delete(e.code));
  window.addEventListener('blur',()=>state.keys.clear());
  document.querySelectorAll('[data-view="field2d"]').forEach(button=>button.addEventListener('click',()=>startServerMission()));
  $('gc2d-realm-select').addEventListener('change',e=>setRealm(e.target.value));
  $('gc2d-mission-select').addEventListener('change',e=>{state.missionId=e.target.value;reset();state.message='Mission briefing: '+activeMission().brief;updateHud();startServerMission(true);});
  $('gc2d-dialogue-close').addEventListener('click',()=>{$('gc2d-dialogue').hidden=true;state.dialogue=false;});
  $('gc2d-restart').addEventListener('click',reset);
  $('gc2d-tactical-enter')?.addEventListener('click',()=>{const socket=window.gcV2GetWorldRoomSocket?.();if(socket?.readyState===1){try{socket.send(JSON.stringify({type:'tactical_mode',enabled:true}));}catch{}}});
  document.querySelectorAll('[data-tactical-action]').forEach(button=>button.addEventListener('click',()=>sendTacticalAction(button.dataset.tacticalAction)));
  $('gc2d-touch-attack').addEventListener('click',attack);
  $('gc2d-touch-ability')?.addEventListener('click',signatureAbility);
  $('gc2d-touch-tonic')?.addEventListener('click',consumeFieldTonic);
  $('gc2d-touch-ward')?.addEventListener('click',consumeWardDraught);
  $('gc2d-touch-focus')?.addEventListener('click',consumeArcaneSurge);
  $('gc2d-touch-guard')?.addEventListener('click',()=>defensiveStance('guard'));
  $('gc2d-touch-dodge')?.addEventListener('click',()=>defensiveStance('dodge'));
  $('gc2d-touch-revive')?.addEventListener('click',reviveNearbyAlly);
  document.querySelectorAll('[data-move]').forEach(button=>{
    const direction=button.dataset.move;
    button.addEventListener('pointerdown',e=>{e.preventDefault();state.touch.add(direction);button.setPointerCapture(e.pointerId);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>button.addEventListener(type,()=>state.touch.delete(direction)));
  });
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas.parentElement);else window.addEventListener('resize',resize);
  resize();setRealm('verdant');requestAnimationFrame(frame);
  window.gcV2Set2DFieldMission=function(missionId){
    const id=String(missionId||''),realmId=id.split('-')[0];
    if(!realmMap.has(realmId)||!/^((aether|verdant|pyra|tide|sky|umbra|frost|dungeon))-0[1-3]$/.test(id))return false;
    if(state.realm!==realmId)setRealm(realmId,true);
    if(!missionsForRealm().some(mission=>mission.id===id))return false;
    state.missionId=id;populateMissions();reset();
    state.message='Monthly event briefing: '+activeMission().title+'. '+activeMission().brief;
    updateHud();if(window.gcV2IsAuthenticated?.())startServerMission(true,false);return true;
  };
  window.gcV2Refresh2DPlayer=()=>updateHud();
  window.gcV2Restart2DFieldMission=()=>{reset();state.message='Co-op joined. The field assignment has been restarted so the party can share one objective sequence.';updateHud()};
    window.gcV2Get2DFieldStatus=()=>({realm:state.realm,health:state.player.hp,sigils:state.sigils.filter(s=>s.found).length,enemiesRemaining:state.enemies.filter(e=>e.hp>0).length,bossActive:state.enemies.some(e=>e.boss&&e.hp>0),bossEnraged:state.enemies.some(e=>e.boss&&e.enraged),complete:state.complete,playerId:state.playerId,tacticalMode:state.tacticalMode,tacticalActiveActor:state.tacticalBattle?.activeActorId||null,missionId:state.missionId,missionStep:state.missionStep,missionTitle:activeMission().title,missionScript:{name:missionScript().name,kind:missionScript().kind,boss:missionScript().boss,moves:missionScript().moves.map(move=>move[0])},trial:{progress:state.trial?.progress||0,solved:!!state.trial?.solved,nodeCount:state.trial?.nodes?.length||0},branch:branchKind(),baseEffects:window.gcV2GetBaseBonuses?.()||{},worldSize:{width:state.width,height:state.height},camera:{x:state.cameraX,y:state.cameraY},player:{x:state.player.x,y:state.player.y},playerAppearance:{spriteId:getActiveCharacterSpriteId(),job:String(window.gcV2GetActiveCharacter?.()?.job||'Commander'),animationStyle:({commander:'standard',vanguard:'heavy',pathfinder:'agile',spellkeeper:'arcane'})[String(window.gcV2GetActiveCharacter?.()?.job||'Commander').toLowerCase()]||'standard',atlasLoaded:!!(characterSpriteAtlas.complete&&characterSpriteAtlas.naturalWidth),jobAtlasLoaded:!!(jobCombatAtlas.complete&&jobCombatAtlas.naturalWidth)},viewport:{width:state.viewportWidth,height:state.viewportHeight},hazards:state.hazards.map(h=>h.kind),activeConsumables:{wardSeconds:Math.ceil(state.wardTimer),focusSeconds:Math.ceil(state.focusTimer)}});
})();
