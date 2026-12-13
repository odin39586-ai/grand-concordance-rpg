/* The Grand Concordance — authored Version 2 world bible and mission briefs.
   These are playable-content specifications; production art/audio assets are tracked separately. */
(() => {
  'use strict';
  const realms = [
    {id:'aether',name:'Aetherion Crown',capital:'Solspire',biome:'Crownlands and ancient roads',tone:'The political heart of the Concordance, where treaty halls, golden grasslands and old imperial roads surround the capital.',palette:{sky:'#9bb8c5',fog:'#9bb8c5',ground:'#8a8059',foliage:'#526c45',canopy:'#38533d',rock:'#77796a',water:'#527d8a',path:'#a58d65',accent:'#d7b75e'},landmark:'The Concordant Archive',threat:'The Oathbound',boss:'The Ashen Chancellor',base:'Crownwatch Citadel',missions:[
      {id:'aether-01',title:'The Bell That Rang Twice',act:'Act I · The Fractured Oath',brief:'A warning bell sounds from the sealed lower archive although its keeper swears the mechanism has been dismantled. Trace the signal through the old treaty vaults.',objectives:['Question Archivist Maelin at the western cloister','Find three resonance seals in the archive stacks','Defend the archive threshold from oathbound sentries','Deliver the recovered treaty fragment to Solspire'],reveal:'The same unfamiliar mark appears on treaties from all six outer realms.',reward:{wood:2,stone:3,essence:1}}, 
      {id:'aether-02',title:'A Crown Without a Voice',act:'Act I · The Fractured Oath',brief:'Envoys have stopped sending dispatches from Crownwatch Fields. Restore the signal beacons and escort the surviving courier home.',objectives:['Restore the north and south beacons','Track the missing courier across the royal road','Defeat the oathbound standard-bearer','Escort the courier to Crownwatch Citadel'],reveal:'The courier carries a map showing seven seals being deliberately weakened.',reward:{wood:3,stone:2,essence:1}},
      {id:'aether-03',title:'The Tribunal Below',act:'Act II · A Concordance Divided',brief:'An underground tribunal has reopened without its judges. Enter the buried chamber and learn who is rewriting the founding accord.',objectives:['Obtain a passage writ from the High Council','Navigate the submerged tribunal galleries','Solve the seven-emblem judgment mechanism','Confront the Ashen Chancellor'],reveal:'The Chancellor is a constructed memory, not the hand directing the conspiracy.',reward:{wood:2,stone:4,essence:3}}
    ]},
    {id:'verdant',name:'Verdant Reach',capital:'Sylvaris',biome:'Enchanted forests and living groves',tone:'Colossal trees shelter villages woven into their branches, while moonlit hollows and old roots conceal nature magic.',palette:{sky:'#9ab9a0',fog:'#9ab9a0',ground:'#536c4c',foliage:'#486b46',canopy:'#304f3c',rock:'#657066',water:'#496e70',path:'#8b795c',accent:'#83b77b'},landmark:'Elderbough Sanctuary',threat:'Rootbound Stalkers',boss:'The Thornwake Guardian',base:'Elderbough Bastion',missions:[
      {id:'verdant-01',title:'Whispers Beneath the Boughs',act:'Act I · The Living Wound',brief:'The forest paths are repeating themselves, returning patrols to the same clearing. Follow the whisperleaf trail and discover what has disturbed the old roots.',objectives:['Meet Scout Elowen at the woodland entrance','Collect three whisperleaf traces','Open the abandoned supply cache','Defeat the frontier sentinel'],reveal:'A corrupted root network is carrying commands from beyond the forest.',reward:{wood:3,stone:1,essence:2}},
      {id:'verdant-02',title:'The Watchtower That Remembered',act:'Act I · The Living Wound',brief:'An abandoned watchtower has begun projecting memories of a battle that never happened. Recover its lens and protect the nearby village.',objectives:['Speak with the Sylvaris wardens','Recover the tower lens from the upper platform','Dispel the three memory echoes','Defend the village grove from rootbound stalkers'],reveal:'The false memory depicts the same seven-seal pattern found in Aetherion.',reward:{wood:2,stone:2,essence:3}},
      {id:'verdant-03',title:'The Heartwood Oath',act:'Act II · The Living Wound',brief:'The oldest tree in Elderbough Sanctuary is falling silent. Enter its root-chamber and face the guardian bound to its wounded heart.',objectives:['Gather moonpetal, living bark and clearwater','Open the rootbound door','Restore the three heartwood runes','Defeat the Thornwake Guardian'],reveal:'The forest is not dying naturally: its life-force is being siphoned toward a hidden realm gate.',reward:{wood:4,stone:2,essence:4}}
    ]},
    {id:'pyra',name:'Pyraxis Dominion',capital:'Cindervault',biome:'Volcanic calderas and forge-cities',tone:'Black-glass ridges, rivers of distant lava and immense smithing halls define this harsh dominion of fire.',palette:{sky:'#c58a72',fog:'#c58a72',ground:'#57443e',foliage:'#6f4935',canopy:'#49332f',rock:'#65534d',water:'#8a5141',path:'#9b6a4d',accent:'#ef9b53'},landmark:'The Heartforge Caldera',threat:'Cinderbound Constructs',boss:'The Molten Covenant',base:'Cindervault Warforge',missions:[
      {id:'pyra-01',title:'Ashes on the Trade Wind',act:'Act III · The Ember Covenant',brief:'A trade road has vanished beneath fresh ash. Survey the glass fields, rescue trapped workers and identify the source of the unnatural eruption.',objectives:['Reach Emberglass Pass','Rescue two forge-workers from the ashfall','Disable the three unstable vents','Defeat the cinderbound overseer'],reveal:'The eruption was triggered by a forge-key removed from the Dominion vault.',reward:{wood:1,stone:4,essence:2}},
      {id:'pyra-02',title:'The Quiet Forge',act:'Act III · The Ember Covenant',brief:'Every master forge in Cindervault has gone cold at once. Find the missing pattern and relight the city’s ancient furnace.',objectives:['Search the abandoned smithy','Recover the master pattern','Gather emberglass and ironstone','Reignite the city furnace'],reveal:'The master pattern contains a fragment of the original Concordance seal.',reward:{wood:2,stone:4,essence:3}},
      {id:'pyra-03',title:'A Covenant in Living Fire',act:'Act IV · The Ember Covenant',brief:'Descend into the Heartforge Caldera and prevent a sentient covenant from binding the realm to a weapon of living flame.',objectives:['Cross the cooled lava bridges','Break the three furnace wards','Survive the molten guardian’s trials','Defeat the Molten Covenant'],reveal:'The weapon is designed to sever the realm-gates from one another.',reward:{wood:2,stone:5,essence:5}}
    ]},
    {id:'tide',name:'Tidemarch Expanse',capital:'Nerathis',biome:'Storm coasts and drowned kingdoms',tone:'Saltwind cliffs overlook luminous reefs, sea caves and ancient structures visible beneath the shifting tide.',palette:{sky:'#82aab9',fog:'#82aab9',ground:'#536b70',foliage:'#426b67',canopy:'#31534f',rock:'#687c83',water:'#326e86',path:'#9a8d78',accent:'#77d1d2'},landmark:'The Drowned Reliquary',threat:'Abyssal Sentinels',boss:'The Choir of the Deep',base:'Nerathis Tidehold',missions:[
      {id:'tide-01',title:'Tidebound Oaths',act:'Act V · Echoes Beneath the Tide',brief:'A coastal village has lost its protective tide-wards. Restore the wardstones before the next storm surge reaches the harbour.',objectives:['Speak with the Nerathis harbourmaster','Recover two wardstone fragments from the shore','Recalibrate the sea-gate','Repel the abyssal sentinels'],reveal:'The missing wardstone was deliberately moved into the drowned ruins.',reward:{wood:2,stone:2,essence:3}},
      {id:'tide-02',title:'The Message Below',act:'Act V · Echoes Beneath the Tide',brief:'A sealed message rises from the Drowned Reliquary. Explore the flooded halls and recover the name erased from the old sea charts.',objectives:['Obtain a pressure charm from Pearlcurrent','Navigate the flooded reliquary','Decode the tide-script tablets','Recover the missing chart name'],reveal:'The erased name belongs to a seventh gatekeeper who was removed from history.',reward:{wood:1,stone:3,essence:4}},
      {id:'tide-03',title:'The Choir of the Deep',act:'Act VI · Echoes Beneath the Tide',brief:'A song from the Leviathan Trench is drawing ships toward the abyss. Silence the source without destroying the ancient sea-wards.',objectives:['Chart a safe route to the trench','Disable the false beacon','Protect the ward-keepers during the ritual','Defeat the Choir of the Deep'],reveal:'The enemy is using the seven gates as instruments to broadcast a single command.',reward:{wood:2,stone:4,essence:5}}
    ]},
    {id:'sky',name:'Skyrend Heights',capital:'Aurelion',biome:'Storm peaks and sky-citadels',tone:'Knife-edged mountain ridges rise above a sea of clouds, linked by bridges, lift platforms and aerial fortresses.',palette:{sky:'#9cb8d0',fog:'#9cb8d0',ground:'#64717c',foliage:'#657d79',canopy:'#465e65',rock:'#8997a0',water:'#668da7',path:'#a0a7a5',accent:'#a8d8f2'},landmark:'The Tempest Bastion',threat:'Stormwing Raiders',boss:'The Thunder Regent',base:'Aurelion Sky Bastion',missions:[
      {id:'sky-01',title:'The Shattered Spires',act:'Act VII · The Storm Above',brief:'Lightning has split the high-pass beacons and stranded an aerial patrol. Restore the signal chain and guide the patrol to safety.',objectives:['Climb Thunderstep Ridge','Recover the beacon focusing crystal','Restore three storm beacons','Escort the patrol to Cloudrest Monastery'],reveal:'The storm is being focused by a device mounted inside the Tempest Bastion.',reward:{wood:2,stone:3,essence:3}},
      {id:'sky-02',title:'Wings over Aurelion',act:'Act VII · The Storm Above',brief:'Stormwing raiders have seized the lift platforms above Aurelion. Reclaim the platforms and uncover who supplied their flight harnesses.',objectives:['Secure the lower lift platform','Disable the raider signal flags','Rescue the captured engineer','Defeat the stormwing captain'],reveal:'The harnesses bear the seal of a military quartermaster who officially died years ago.',reward:{wood:3,stone:2,essence:3}},
      {id:'sky-03',title:'The Regent of Thunder',act:'Act VIII · The Storm Above',brief:'Enter the Tempest Bastion and confront the storm intelligence that has been steering the realm’s weather.',objectives:['Cross the cloudbridge gauntlet','Ground the three lightning conductors','Protect the bastion control room','Defeat the Thunder Regent'],reveal:'A hidden intelligence is coordinating attacks across all seven realms.',reward:{wood:2,stone:4,essence:5}}
    ]},
    {id:'umbra',name:'Umbral Veil',capital:'Noctharrow',biome:'Twilight forests and buried observatories',tone:'Long twilight settles over dark valleys, lantern-lit hamlets and ancient observatories where shadows move against the light.',palette:{sky:'#77758f',fog:'#77758f',ground:'#3e3b4f',foliage:'#4d465f',canopy:'#302d43',rock:'#68647b',water:'#464b6e',path:'#777087',accent:'#b7a5e8'},landmark:'The Hollow Observatory',threat:'Veilbound Shades',boss:'The Mirror Archivist',base:'Noctharrow Veilkeep',missions:[
      {id:'umbra-01',title:'Lanterns without Flame',act:'Act IX · The Veil Unmasked',brief:'Lanterns in Duskmire burn with cold light and cast shadows that do not belong to their owners. Trace the phenomenon to its source.',objectives:['Interview three Duskmire residents','Collect the cold-flame residue','Follow the false shadows into Gloamwood','Break the veilbound anchor'],reveal:'The cold flame is a projection of a memory being edited elsewhere.',reward:{wood:2,stone:2,essence:4}},
      {id:'umbra-02',title:'The Starless Observatory',act:'Act IX · The Veil Unmasked',brief:'The Hollow Observatory has recorded a constellation that does not exist. Recover the chart before the observatory seals itself.',objectives:['Find the observatory entrance','Align the three mirrored lenses','Recover the starless chart','Defeat the observatory sentinel'],reveal:'The chart points to a place between the seven realms rather than within one.',reward:{wood:1,stone:3,essence:5}},
      {id:'umbra-03',title:'The Mirror Archivist',act:'Act X · The Veil Unmasked',brief:'The Veilscar Catacombs hold records of the first Concordance. Face the archivist who has been rewriting the memory of the war.',objectives:['Collect the three original witness records','Open the sealed catacomb vault','Expose the forged history','Defeat the Mirror Archivist'],reveal:'The conflict was engineered to prevent the seven gatekeepers from ever meeting.',reward:{wood:2,stone:4,essence:6}}
    ]},
    {id:'frost',name:'Frostbound Marches',capital:'Glaciera',biome:'Glacial valleys and titan halls',tone:'Blue-white glaciers surround fortified settlements, ancient giant halls and crystal caverns beneath the northern ice.',palette:{sky:'#b8d0dc',fog:'#b8d0dc',ground:'#8297a2',foliage:'#8ba7ad',canopy:'#627d88',rock:'#a9bdc7',water:'#6e9cac',path:'#c3c8c5',accent:'#d9f5ff'},landmark:'The Titanwake Vault',threat:'Frostbound Colossi',boss:'The Titanwake Warden',base:'Glaciera Concord Bastion',missions:[
      {id:'frost-01',title:'A Debt of Ice',act:'Act XI · The Last Seal',brief:'A supply caravan is trapped beyond Whitefang Expanse. Clear a safe route through the blizzard and learn why the old watchfires have gone dark.',objectives:['Reach Frostwolf Outpost','Relight the three watchfires','Clear the icefall from the caravan route','Escort the supply party to Glaciera'],reveal:'The watchfires were extinguished by a signal sent from beneath the Titanwake Vault.',reward:{wood:3,stone:3,essence:3}},
      {id:'frost-02',title:'The Heart beneath the Glacier',act:'Act XI · The Last Seal',brief:'A pulse beneath the Shiverdeep Caverns is cracking the northern seal. Stabilize the crystal network before the glacier collapses.',objectives:['Gather three stabilizing crystals','Reach the deep cavern chamber','Repair the ancient crystal lattice','Defend the lattice from frostbound colossi'],reveal:'The northern seal is the keystone holding the other six gates in alignment.',reward:{wood:2,stone:5,essence:4}},
      {id:'frost-03',title:'The Last Gatekeeper',act:'Act XII · The Last Seal',brief:'Enter the Titanwake Vault and discover why the final gatekeeper vanished from the founding histories. The fate of the Concordance rests on the answer.',objectives:['Assemble the six recovered realm sigils','Open the Titanwake inner vault','Complete the gatekeeper’s unity trial','Defeat the Titanwake Warden'],reveal:'The seven gatekeepers must freely renew the Concordance together; no single army can command the gates.',reward:{wood:4,stone:5,essence:8}}
    ]}
  ];
  const seasons = [
    {id:'spring-awakening',name:'The Verdant Awakening',season:'Spring',story:'A sleeping world-root stirs beneath Verdant Reach and sends new life through forgotten shrines.',activities:['Restore overgrown shrines','Gather rare bloom essences','Defend travelling seed caravans'],reward:'Bloomwarden mantle and living-wood banner trim'},
    {id:'summer-convergence',name:'The Sunfire Convergence',season:'Summer',story:'The seven realm beacons align, drawing rival military branches into a shared trial of skill.',activities:['Complete branch trials','Stabilize the converging beacons','Join the seven-army field operation'],reward:'Convergence standard and radiant weapon finish'},
    {id:'autumn-remembrance',name:'The Oathkeeper Remembrance',season:'Autumn',story:'Lost names return to the Concordant Archive as the realms honour those who defended the peace.',activities:['Recover memorial inscriptions','Escort remembrance processions','Complete cooperative archive defence'],reward:'Oathkeeper ceremonial armour set'},
    {id:'winter-longwatch',name:'The Longwatch',season:'Winter',story:'A storm gathers beyond Frostbound Marches and the four branches must hold the northern frontier together.',activities:['Rekindle frontier watchfires','Defend supply convoys','Complete the ten-player Longwatch defence'],reward:'Longwatch frost-forged weapon and citadel decoration'}
  ];
  const bases = [
    {id:'terrafort',branch:'Terrafort Legion',name:'Crownwatch Citadel',focus:'Fortifications, garrisons and ground-force logistics',rooms:['Command hall','Training yard','Quartermaster','Forge and armoury','Tactical map room']},
    {id:'naval',branch:'Naval Defence',name:'Nerathis Tidehold',focus:'Fleet readiness, ship maintenance and coastal rescue',rooms:['Admiralty chamber','Harbour and drydock','Navigation room','Rescue infirmary','Tideglass workshop']},
    {id:'aerial',branch:'Aerial Defence',name:'Aurelion Sky Bastion',focus:'Aerial patrols, flight training and storm navigation',rooms:['Flight command','Landing terraces','Skycraft hangar','Weather observatory','Aerial training ring']},
    {id:'vanguard',branch:'Concordant Vanguard',name:'Glaciera Concord Bastion',focus:'Joint operations, diplomacy and realm-wide threat response',rooms:['Concordance council','Joint operations centre','Alliance quarter','Relic archive','Expedition portal']}
  ];
  // Expand the seven authored realm chapters from 3 to 20 missions each.
  // The campaign data mirrors worker/src/v2-campaign.js; keep the deterministic seed
  // and objective proof order in sync with that server-owned catalogue.
  const campaignNames={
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
  const campaignRealms=[["aether","Aetherion Crown",1,"Archivist Maelin","oathbound sentries","treaty seal","Crownwatch"],["verdant","Verdant Reach",6,"Scout Elowen","rootbound stalkers","heartwood trace","Elderbough"],["pyra","Pyraxis Dominion",21,"Forgewarden Kera","cinderbound raiders","emberglass shard","Heartforge"],["tide","Tidemarch Expanse",26,"Harbourmaster Neris","undertow raiders","tideglass marker","Nerathis"],["sky","Skyrend Heights",31,"Aerial Captain Vael","stormwing marauders","stormglass lens","Aurelion"],["umbra","Umbral Veil",36,"Lanternkeeper Sable","coldflame shades","nightglass fragment","Hollow Observatory"],["frost","Frostbound Marches",41,"Watch-Captain Haldor","rimebound colossi","frost sigil","Titanwake"]];
  const campaignKinds=['sequence','trail','timing','chain','shadow','watchfire'];
  const campaignMechanicNames={sequence:'Concordance seal sequence',trail:'Living trace pursuit',timing:'Pulse-window calibration',hold:'Ward-circle stabilization',watchfire:'Signal-fire relay',chain:'Conductor chain',disable:'Moving beacon shutdown',shadow:'True-shadow capture'};
  function campaignOrder(index){const pool=[0,1,2,3,4],out=[];let value=index;for(let size=5;size>=1;size--){let factorial=1;for(let n=2;n<size;n++)factorial*=n;const choice=Math.floor(value/factorial);value%=factorial;out.push(pool.splice(choice,1)[0]);}return out;}
  for(let ri=0;ri<campaignRealms.length;ri++){
    const [id,name,rank,npc,enemy,token,place]=campaignRealms[ri],realm=realms.find(item=>item.id===id);
    campaignNames[id].forEach((title,j)=>{
      const n=j+4,seed=(ri+1)*7919+n*104729,order=campaignOrder(ri*17+j),kind=campaignKinds[(ri*17+j)%campaignKinds.length],mechanic=campaignMechanicNames[kind];
      const nodes=[`North ${token}`,`East ${token}`,`South ${token}`,`West ${token}`,`Heart ${token}`];
      const suffix=String(n).padStart(2,'0'),boss=title+' Warden',moves=[[id+'-'+suffix+'-surge',boss+' releases a '+id+' shockwave',.68+(seed%5)*.08,1.2+(seed%5)*.12,52+(seed%4)*8,.9+(seed%4)*.08],[id+'-'+suffix+'-crush',boss+' marks the ground before a crushing strike',.62+((seed+2)%5)*.09,1.25+((seed+1)%5)*.12,48+((seed+1)%5)*8,.92+((seed+2)%4)*.08],[id+'-'+suffix+'-sweep',boss+' sweeps the field with a final arc',.82+((seed+3)%5)*.07,1.4+((seed+3)%5)*.1,64+((seed+2)%4)*8,1+((seed+1)%4)*.08]];
      realm.missions.push({id:id+'-'+suffix,title,boss,act:`${j<6?'Act I':j<12?'Act II':'Act III'} · ${name} Campaign`,brief:`${npc} requests an expedition to ${place}. ${title} follows reports of ${enemy} disturbing the frontier and stealing a ${token}. Secure the route, recover the evidence, and learn how the disturbance connects to the weakening realm seals.`,objectives:[`Meet ${npc} at the ${place} field post`,`Recover three traces from the ${enemy} trail and secure the ${token}`,`Complete the ${mechanic.toLowerCase()} field trial`,`Return the evidence to ${npc} and secure the frontier`],reveal:`The recovered ${token} bears the same seven-seal mark recorded in the Concordance Archive.`,xp:100+ri*18+j*4,reward:{wood:1+(j%3),stone:1+((j+1)%3),essence:1+((j+ri)%3)},fieldPlan:{kind,name:mechanic,moves,prompt:`${mechanic}: complete the five field marks in the order revealed by ${npc}'s reconnaissance.`,nodes,order,rate:1.8+(seed%13)/10,window:.34+(seed%4)/100,hold:1.6+(seed%9)/10,limit:16+(seed%7)}});
    });
  }
  const byId = Object.fromEntries(realms.map(r=>[r.id,r]));
  window.GC_V2_WORLDS = Object.freeze({
    realms:Object.freeze(realms), seasons:Object.freeze(seasons), bases:Object.freeze(bases),
    getRealm(id){return byId[id]||byId.verdant;},
    getMission(id){for(const realm of realms){const mission=realm.missions.find(m=>m.id===id);if(mission)return {realm,mission};}return null;}
  });
})();