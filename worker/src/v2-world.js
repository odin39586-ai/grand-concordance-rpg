import { V2_CAMPAIGN_MISSIONS } from './v2-campaign.js';
/* Server-owned Version 2 mission rewards and crafting recipes.
   Clients submit identifiers only; rank gates, reward amounts and material costs live here. */
export const V2_WORLD_MISSIONS = Object.freeze({...{
  'aether-01':{realm:'aether',minRank:1,xp:80,wood:2,stone:3,essence:1},
  'aether-02':{realm:'aether',minRank:1,xp:90,wood:3,stone:2,essence:1},
  'aether-03':{realm:'aether',minRank:1,xp:120,wood:2,stone:4,essence:3},
  'verdant-01':{realm:'verdant',minRank:1,xp:100,wood:3,stone:1,essence:2},
  'verdant-02':{realm:'verdant',minRank:6,xp:110,wood:2,stone:2,essence:3},
  'verdant-03':{realm:'verdant',minRank:6,xp:140,wood:4,stone:2,essence:4},
  'pyra-01':{realm:'pyra',minRank:21,xp:150,wood:1,stone:4,essence:2},
  'pyra-02':{realm:'pyra',minRank:21,xp:160,wood:2,stone:4,essence:3},
  'pyra-03':{realm:'pyra',minRank:21,xp:190,wood:2,stone:5,essence:5},
  'tide-01':{realm:'tide',minRank:26,xp:170,wood:2,stone:2,essence:3},
  'tide-02':{realm:'tide',minRank:26,xp:180,wood:1,stone:3,essence:4},
  'tide-03':{realm:'tide',minRank:26,xp:210,wood:2,stone:4,essence:5},
  'sky-01':{realm:'sky',minRank:31,xp:190,wood:2,stone:3,essence:3},
  'sky-02':{realm:'sky',minRank:31,xp:200,wood:3,stone:2,essence:3},
  'sky-03':{realm:'sky',minRank:31,xp:230,wood:2,stone:4,essence:5},
  'umbra-01':{realm:'umbra',minRank:36,xp:210,wood:2,stone:2,essence:4},
  'umbra-02':{realm:'umbra',minRank:36,xp:220,wood:1,stone:3,essence:5},
  'umbra-03':{realm:'umbra',minRank:36,xp:250,wood:2,stone:4,essence:6},
  'frost-01':{realm:'frost',minRank:41,xp:230,wood:3,stone:3,essence:3},
  'frost-02':{realm:'frost',minRank:41,xp:250,wood:2,stone:5,essence:4},
  'frost-03':{realm:'frost',minRank:41,xp:300,wood:4,stone:5,essence:8}
},...Object.fromEntries(V2_CAMPAIGN_MISSIONS.map(mission=>[mission.id,{...mission,wood:mission.reward.wood,stone:mission.reward.stone,essence:mission.reward.essence}]))});
export const V2_CRAFT_RECIPES = Object.freeze({
  'fieldblade-ii':{name:'Concordant Fieldblade II',slot:'weapon',wood:2,stone:2,essence:1,power:18,minBaseLevel:2},
  'warden-mantle':{name:'Warden’s Reinforced Mantle',slot:'armour',wood:3,stone:1,essence:2,power:16},
  'arcane-focus':{name:'Sevenfold Arcane Focus',slot:'relic',wood:1,stone:2,essence:3,power:24},
  'thornwake-bow':{name:'Thornwake Ranger Bow',slot:'weapon',wood:4,stone:3,essence:2,power:26},
  'cinderplate':{name:'Cinderforged Plate',slot:'armour',wood:3,stone:5,essence:3,power:30},
  'tideglass-trident':{name:'Tideglass Trident',slot:'weapon',wood:2,stone:4,essence:4,power:32},
  'stormwing-longbow':{name:'Stormwing Longbow',slot:'weapon',wood:4,stone:3,essence:4,power:36},
  'umbral-lantern':{name:'Umbral Wayfinder Lantern',slot:'relic',wood:2,stone:3,essence:6,power:40},
  'frostbound-aegis':{name:'Frostbound Aegis',slot:'armour',wood:4,stone:6,essence:5,power:44},
  'crown-of-aether':{name:'Aetherion Crown Relic',slot:'relic',wood:3,stone:4,essence:8,power:48},
  'verdant-boughguard':{name:'Whisperbough Wardenplate',slot:'armour',wood:6,stone:3,essence:4,power:34},
  'pyraxis-heartforge-glaive':{name:'Heartforge Glaive',slot:'weapon',wood:3,stone:7,essence:5,power:42},
  'tidemarch-pearlward':{name:'Pearlward Reliquary',slot:'relic',wood:4,stone:4,essence:7,power:46},
  'skyrend-cloudstep-boots':{name:'Cloudstep Greaves',slot:'armour',wood:5,stone:4,essence:4,power:38},
  'umbral-nightglass-dagger':{name:'Nightglass Dagger',slot:'weapon',wood:2,stone:5,essence:8,power:50},
  'frostbound-titanplate':{name:'Titanwake Plate',slot:'armour',wood:4,stone:8,essence:7,power:56},
  'verdant-heartwood-staff':{name:'Heartwood Arcanist Staff',slot:'weapon',wood:9,stone:5,essence:9,power:62,minBaseLevel:9},
  'pyraxis-embercrown':{name:'Embercrown of the First Flame',slot:'relic',wood:5,stone:9,essence:11,power:68,minBaseLevel:10},
  'tidemarch-abyssal-mail':{name:'Abyssal Tidemarch Mail',slot:'armour',wood:8,stone:10,essence:9,power:66,minBaseLevel:10},
  'skyrend-tempest-lance':{name:'Tempestbound Lance',slot:'weapon',wood:7,stone:8,essence:12,power:72,minBaseLevel:11},
  'umbral-eclipse-mantle':{name:'Eclipse Mantle',slot:'armour',wood:6,stone:9,essence:13,power:74,minBaseLevel:11},
  'frostbound-glacier-heart':{name:'Glacierheart Relic',slot:'relic',wood:7,stone:11,essence:12,power:78,minBaseLevel:12},
  'concordance-sevenfold-circlet':{name:'Sevenfold Concordance Circlet',slot:'relic',wood:10,stone:10,essence:16,power:88,minBaseLevel:12}
});

export const V2_CONSUMABLE_RECIPES = Object.freeze({
  'field-tonic':{name:'Field Vitality Tonic',wood:2,stone:0,essence:1,effect:'heal',healing:35},
  'ward-draught':{name:'Warden’s Ward Draught',wood:1,stone:2,essence:2,effect:'ward',damageReduction:.35,duration:12},
  'arcane-surge':{name:'Sevenfold Arcane Surge',wood:0,stone:1,essence:3,effect:'focus',abilityDamage:.3,duration:10}
});

export const V2_SEASON_SHOP = Object.freeze({
 spring:[
  {id:"spring-whisperbloom-banner",name:"Whisperbloom Banner",kind:"banner",description:"A living standard woven from moonpetal silk.",wood:4,stone:2,essence:3},
  {id:"spring-petalwake-aura",name:"Petalwake Aura",kind:"aura",description:"A soft ring of drifting blossom light.",wood:2,stone:2,essence:5},
  {id:"spring-seed-of-renewal",name:"Seed of Renewal",kind:"relic",description:"A keepsake from the first green dawn.",wood:3,stone:4,essence:2},
  {id:"spring-moonpetal-aura",name:"Moonpetal Companion Aura",kind:"aura",description:"A soft companion halo of moonpetal lights.",wood:4,stone:3,essence:5},
  {id:"spring-heartwood-reliquary",name:"Heartwood Reliquary",kind:"relic",description:"A living fragment of the Verdant Reach archive.",wood:5,stone:5,essence:4}
 ],
 summer:[
  {id:"summer-sunspire-standard",name:"Sunspire Standard",kind:"banner",description:"A bright standard bearing the summer sun.",wood:4,stone:3,essence:3},
  {id:"summer-solar-mantle",name:"Solar Mantle",kind:"aura",description:"A warm halo of gold and ember sparks.",wood:3,stone:5,essence:2},
  {id:"summer-emberglass-sigil",name:"Emberglass Sigil",kind:"relic",description:"A polished fragment of the midsummer forge.",wood:2,stone:3,essence:5},
  {id:"summer-solar-companion-aura",name:"Solar Companion Aura",kind:"aura",description:"A radiant halo for a trusted field companion.",wood:4,stone:4,essence:5},
  {id:"summer-heartforge-relic",name:"Heartforge Reliquary",kind:"relic",description:"A tempered keepsake from the living caldera.",wood:5,stone:6,essence:5}
 ],
 autumn:[
  {id:"autumn-harvestmoon-banner",name:"Harvestmoon Banner",kind:"banner",description:"A copper-gold banner for the turning leaves.",wood:5,stone:4,essence:2},
  {id:"autumn-amberleaf-aura",name:"Amberleaf Aura",kind:"aura",description:"A slow orbit of glowing amber leaves.",wood:3,stone:2,essence:5},
  {id:"autumn-ancestor-seal",name:"Ancestor's Seal",kind:"relic",description:"A keepsake carrying old wardens' memories.",wood:4,stone:4,essence:3},
  {id:"autumn-amberwatch-aura",name:"Amberwatch Companion Aura",kind:"aura",description:"An orbit of copper leaves around a companion.",wood:4,stone:3,essence:5},
  {id:"autumn-harvest-reliquary",name:"Harvest Moon Reliquary",kind:"relic",description:"A keepsake from the autumn muster.",wood:5,stone:5,essence:4}
 ],
 winter:[
  {id:"winter-froststar-banner",name:"Froststar Banner",kind:"banner",description:"A pale standard edged with crystalline frost.",wood:3,stone:4,essence:4},
  {id:"winter-snowveil-aura",name:"Snowveil Aura",kind:"aura",description:"A quiet halo of falling winter light.",wood:2,stone:5,essence:4},
  {id:"winter-everfrost-sigil",name:"Everfrost Sigil",kind:"relic",description:"A blue-white keepsake from the frozen marches.",wood:4,stone:3,essence:5},
  {id:"winter-longwatch-aura",name:"Longwatch Companion Aura",kind:"aura",description:"A quiet ring of frostlight around a companion.",wood:4,stone:4,essence:5},
  {id:"winter-icebound-reliquary",name:"Icebound Reliquary",kind:"relic",description:"A crystal keepsake of the Long Night watch.",wood:5,stone:6,essence:5}
 ]
});
