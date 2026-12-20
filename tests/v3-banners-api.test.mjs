import test from "node:test";
import assert from "node:assert/strict";
import {handleV3Banners,validateV3BannerDefinition,chooseV3BannerReward,validateV3BannerExchange,getV3BannerDuplicateShards,getV3SystemBannerRotations} from "../worker/src/v3-banners-api.js";
import {handleV3Guilds} from "../worker/src/v3-guilds-api.js";
import {handleV3Companions} from "../worker/src/v3-companions-api.js";
import {getV3GuildPositionCaps,validateV3GuildDutyAssignment,validateV3GuildTreasuryAction,getV3GuildInactivitySuccessor,V3_GUILD_OFFICER_RANKS,V3_GUILD_SENIOR_LEADERSHIP_SIZE,V3_GUILD_WARDEN_INACTIVITY_MS,V3_GUILD_SUCCESSOR_ACTIVITY_MS} from "../worker/src/v3-guilds.js";
import {V3_BANNER_TIERS,V3_BANNER_CATEGORIES} from "../worker/src/v3-collection.js";
const base={tier:"Master",category:"Characters",campaign:"light",startsAt:2000000000000,endsAt:2000001000000,publishedOdds:{"5":7000,"6":2500,"7":500},rewardPool:[{id:"light-five",stars:5,campaign:"light"},{id:"light-six",stars:6,campaign:"light"},{id:"light-seven",stars:7,campaign:"light",releaseId:"launch-event"}]};
test("banner odds use published basis points totaling exactly 10,000",()=>{assert.equal(validateV3BannerDefinition(base,1000).ok,true);assert.equal(validateV3BannerDefinition({...base,publishedOdds:{"5":70,"6":25,"7":5}},1000).ok,false);});
test("seven-star rewards are faction exclusive and release gated",()=>{assert.equal(validateV3BannerDefinition({...base,rewardPool:[...base.rewardPool.slice(0,2),{id:"shared-seven",stars:7,campaign:"shared",releaseId:"event"}]},1000).ok,false);assert.equal(validateV3BannerDefinition({...base,rewardPool:[...base.rewardPool.slice(0,2),{id:"no-release",stars:7,campaign:"light"}]},1000).ok,false);});
test("Light and Dark pools cannot cross campaign ownership",()=>{const d={...base,publishedOdds:{"6":10000},rewardPool:[{id:"dark-six",stars:6,campaign:"dark"}]};assert.equal(chooseV3BannerReward({definition:d,playerCampaign:"light",random:()=>0}).ok,false);assert.equal(chooseV3BannerReward({definition:d,playerCampaign:"dark",random:()=>0}).reward.id,"dark-six");});
test("Supreme 100-roll pity guarantees an eligible six-star reward",()=>{const d={...base,tier:"Supreme",publishedOdds:{"5":9000,"6":1000},rewardPool:[{id:"five",stars:5,campaign:"light"},{id:"six",stars:6,campaign:"light"}]};const r=chooseV3BannerReward({definition:d,playerCampaign:"light",pityCount:99,random:()=>0});assert.equal(r.reward.id,"six");assert.equal(r.pityTriggered,true);});
test("faction banners reject mixed opposing reward pools",()=>{assert.equal(validateV3BannerDefinition({...base,rewardPool:[...base.rewardPool,{id:"dark-five",stars:5,campaign:"dark"}]},1000).ok,false);});
test("Supreme definitions may include a six-star reward reserved for pity",()=>{const d={...base,tier:"Supreme",publishedOdds:{"5":9000,"6":1000},rewardPool:[{id:"five-s",stars:5,campaign:"light"},{id:"six-s",stars:6,campaign:"light"}]};assert.equal(validateV3BannerDefinition(d,1000).ok,true);});

test("Diamond banner exchanges unlock at Rank 5 and use a deterministic 1:1 rate",()=>{
 assert.equal(validateV3BannerExchange({tier:"Classic",amount:10,worldRank:5,requestId:"exchange_request_001"}).diamondsSpent,10);
 assert.equal(validateV3BannerExchange({tier:"Master",amount:1,worldRank:4,requestId:"exchange_request_001"}).ok,false);
 assert.equal(validateV3BannerExchange({tier:"Master",amount:101,worldRank:5,requestId:"exchange_request_001"}).ok,false);
});
test("duplicate banner rewards convert rarity into a fixed shard amount",()=>{
 assert.equal(getV3BannerDuplicateShards(1),5);
 assert.equal(getV3BannerDuplicateShards(7),35);
 assert.equal(getV3BannerDuplicateShards(8),0);
});
function guildDb({recentMessages=0,member={guild_id:"guild-1",enlisted_rank:"Guild's Chief Sentinel",officer_rank:"Guild Warden",name:"Concord",level:3,experience:0,gold_balance:0,founder_user_id:"warden"}}={}){
 return {prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_guild_members m JOIN v3_guilds"))return q.args[0]==="warden"?member:null;
  if(sql.includes("COUNT(*) AS count FROM v3_guild_messages"))return {count:recentMessages};
  if(sql.includes("SELECT id FROM users"))return {id:q.args[0]};
  return null;
 },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;}};
}
test("guild chat accepts messages and enforces the hourly rate limit",async()=>{
 const makeRequest=()=>new Request("https://game.test/api/v3/guilds/messages/send",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({message:"The western gate needs more guards."})});
 const req=makeRequest(),response=await handleV3Guilds(req,{DB:guildDb()},new URL(req.url),{id:"warden",username:"Warden"},{});
 assert.equal(response.status,201);
 const limitedRequest=makeRequest(),limited=await handleV3Guilds(limitedRequest,{DB:guildDb({recentMessages:20})},new URL(limitedRequest.url),{id:"warden",username:"Warden"},{});
 assert.equal(limited.status,429);
});
test("guild invitations require an officer",async()=>{
 const req=new Request("https://game.test/api/v3/guilds/invite",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({userId:"new-player"})});
 const response=await handleV3Guilds(req,{DB:guildDb()},new URL(req.url),{id:"warden",username:"Warden"},{});
 assert.equal(response.status,201);
 const enlisted=guildDb({member:{guild_id:"guild-1",enlisted_rank:"Entry Men",officer_rank:null,name:"Concord",level:1,founder_user_id:"warden"}});
 const denied=await handleV3Guilds(req,{DB:enlisted},new URL(req.url),{id:"warden",username:"Warden"},{});
 assert.equal(denied.status,403);
});

function companionDb({slot=2}={}){
 return {prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_companion_collection WHERE user_id=? AND companion_id=?"))return {companion_id:"ember-fox",character_json:JSON.stringify({id:"ember-fox",name:"Ember Fox",kind:"Magical Creature",variant:"Celestial Fox",campaign:"dark"}),campaign:"dark",stars:5};
  if(sql.includes("FROM v2_character_roster WHERE user_id=? AND slot=?"))return slot===q.args[1]?{slot}:null;
  return null;
 },async all(){return {results:[]};},async run(){return {meta:{changes:1}};}};return q;},async batch(statements){return statements.map(()=>({meta:{changes:1}}));}};
}
test("gacha companions can be assigned to unlocked companion slots without replacing the main character",async()=>{
 const request=new Request("https://game.test/api/v3/companions/assign",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",slot:2})});
 const response=await handleV3Companions(request,{DB:companionDb()},new URL(request.url),{id:"warden"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.slot,2);
 assert.equal(data.mainCharacterPreserved,true);
 assert.equal(data.identity.name,"Ember Fox");
});
test("gacha companions cannot replace the player-created main character",async()=>{
 const request=new Request("https://game.test/api/v3/companions/assign",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",slot:1})});
 const response=await handleV3Companions(request,{DB:companionDb()},new URL(request.url),{id:"warden"},{});
 assert.equal(response.status,400);
});


test("banner roll replay returns the original reward without a second wallet debit",async()=>{
 const stored={user_id:"banner-player",tier:"Supreme",category:"Characters",reward_id:"light-six",stars:6,created_at:12345};
 let walletCreated=false,batchCalled=false;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){if(sql.includes("FROM v3_banner_rolls WHERE request_id=?"))return stored;return null;},async all(){return {results:[]};},async run(){walletCreated=true;return {meta:{changes:1}};}};return q;},async batch(){batchCalled=true;return [];}};
 const url=new URL("https://game.test/api/v3/banners/roll");
 const request=new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({tier:"Supreme",category:"Characters",bannerId:"supreme-light",requestId:"banner_replay_0001"})});
 const response=await handleV3Banners(request,{DB},url,{id:"banner-player"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyRolled,true);
 assert.deepEqual(data.reward,{id:"light-six",stars:6});
 assert.equal(walletCreated,false);
 assert.equal(batchCalled,false);
});

test("banner roll request identifiers cannot be replayed by a different account",async()=>{
 const DB={prepare(sql){const q={sql,bind(){return q;},async first(){if(sql.includes("FROM v3_banner_rolls WHERE request_id=?"))return {user_id:"original-player",tier:"Master",category:"Tools",reward_id:"tool-six",stars:6,created_at:12345};return null;}};return q;}};
 const url=new URL("https://game.test/api/v3/banners/roll");
 const request=new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({tier:"Master",category:"Tools",bannerId:"master-tools",requestId:"banner_replay_0002"})});
 const response=await handleV3Banners(request,{DB},url,{id:"different-player"},{});
 assert.equal(response.status,409);
});


test("banner tier costs and category catalogue stay within the approved progression",()=>{
 assert.deepEqual(Object.keys(V3_BANNER_TIERS),["Classic","Supreme","Master"]);
 assert.deepEqual(V3_BANNER_CATEGORIES,["Characters","Weapons","Tools","Armour","Pets"]);
 assert.deepEqual([V3_BANNER_TIERS.Classic.cost,V3_BANNER_TIERS.Supreme.cost,V3_BANNER_TIERS.Master.cost],[5,15,30]);
 assert.equal(V3_BANNER_TIERS.Supreme.pityRolls,100);
 assert.equal(V3_BANNER_TIERS.Supreme.pityRewardStars,6);
});

test("Supreme pity triggers on the 100th consecutive unsuccessful roll, not earlier",()=>{
 const definition={tier:"Supreme",publishedOdds:{"5":9000,"6":1000},rewardPool:[{id:"five",stars:5,campaign:"light"},{id:"six",stars:6,campaign:"light"}]};
 const before=chooseV3BannerReward({definition,playerCampaign:"light",pityCount:98,random:()=>0});
 const guarantee=chooseV3BannerReward({definition,playerCampaign:"light",pityCount:99,random:()=>0});
 assert.equal(before.reward.id,"five");
 assert.equal(before.pityTriggered,false);
 assert.equal(guarantee.reward.id,"six");
 assert.equal(guarantee.pityTriggered,true);
});

test("guild officer ladder preserves exactly four senior leadership seats",()=>{
 assert.equal(V3_GUILD_SENIOR_LEADERSHIP_SIZE,4);
 const caps=getV3GuildPositionCaps(20,200);
 const senior=V3_GUILD_OFFICER_RANKS.slice(-V3_GUILD_SENIOR_LEADERSHIP_SIZE);
 assert.deepEqual(caps.officers.filter(x=>senior.includes(x.rank)).map(x=>x.cap),[1,1,1,1]);
 assert.ok(caps.officers.slice(0,-V3_GUILD_SENIOR_LEADERSHIP_SIZE).every(x=>x.cap>=1));
});

test("guild officers can delegate responsibilities to enlisted members and lower officers only",()=>{
 assert.equal(validateV3GuildDutyAssignment({duty:"training",actorRank:"Commander",targetRank:""}).ok,true);
 assert.equal(validateV3GuildDutyAssignment({duty:"training",actorRank:"Commander Senior Grade",targetRank:"Commander"}).ok,true);
 assert.equal(validateV3GuildDutyAssignment({duty:"training",actorRank:"Commander",targetRank:"Commander Senior Grade"}).ok,false);
 assert.equal(validateV3GuildDutyAssignment({duty:"training",actorRank:"Commander",targetRank:"Commander"}).ok,false);
 assert.equal(validateV3GuildDutyAssignment({duty:"unknown",actorRank:"Guild Warden",targetRank:""}).ok,false);
 assert.equal(validateV3GuildDutyAssignment({duty:"training",actorRank:null,targetRank:""}).ok,false);
});

test("guild treasury high-value actions require two distinct officer approvals",()=>{
 assert.equal(validateV3GuildTreasuryAction({actorRank:"Commander",amount:99}).ok,true);
 assert.equal(validateV3GuildTreasuryAction({actorRank:"Commander",amount:100,approvedBy:["warden-a"]}).ok,false);
 assert.equal(validateV3GuildTreasuryAction({actorRank:"Commander",amount:100,approvedBy:["warden-a","warden-a"]}).ok,false);
 assert.equal(validateV3GuildTreasuryAction({actorRank:"Commander",amount:100,approvedBy:["warden-a","warden-b"]}).ok,true);
 assert.equal(validateV3GuildTreasuryAction({actorRank:null,amount:50}).ok,false);
 assert.equal(validateV3GuildTreasuryAction({actorRank:"Guild Warden",amount:-1}).ok,false);
});


test("default banner rotations cover all tiers and all five categories",()=>{
 const banners=getV3SystemBannerRotations(Date.UTC(2026,11,20));
 assert.equal(banners.length,18);
 assert.equal(new Set(banners.map(item=>item.bannerId)).size,18);
 for(const tier of ["Classic","Supreme","Master"])for(const category of ["Characters","Weapons","Tools","Armour","Pets"]){
  assert.equal(banners.filter(item=>item.tier===tier&&item.category===category).length,category==="Characters"?2:1);
 }
});

test("default banner odds and reward pools are complete and faction-safe",()=>{
 for(const banner of getV3SystemBannerRotations(Date.UTC(2026,11,20))){
  assert.equal(Object.values(banner.publishedOdds).reduce((sum,value)=>sum+value,0),10000);
  assert.equal(validateV3BannerDefinition(banner,banner.startsAt).ok,true,banner.bannerId);
  const rarities=new Set(banner.rewardPool.map(item=>Number(item.stars)));
  assert.deepEqual([...rarities].sort((a,b)=>a-b),Object.keys(banner.publishedOdds).map(Number).sort((a,b)=>a-b));
  if(banner.category==="Characters")assert.ok(banner.rewardPool.every(item=>item.campaign===banner.campaign));
  else assert.ok(banner.rewardPool.every(item=>item.campaign==="shared"));
 }
});

test("Light and Dark Master character pools keep distinct seven-star seasonal releases",()=>{
 const now=Date.UTC(2026,11,20),banners=getV3SystemBannerRotations(now).filter(item=>item.tier==="Master"&&item.category==="Characters");
 const light=banners.find(item=>item.campaign==="light"),dark=banners.find(item=>item.campaign==="dark");
 const lightSeven=light.rewardPool.filter(item=>item.stars===7),darkSeven=dark.rewardPool.filter(item=>item.stars===7);
 assert.equal(lightSeven.length,2);assert.equal(darkSeven.length,2);
 assert.ok(lightSeven.every(item=>item.campaign==="light"&&item.releaseId));
 assert.ok(darkSeven.every(item=>item.campaign==="dark"&&item.releaseId));
 assert.notEqual(lightSeven[0].id,darkSeven[0].id);
});


test("guild inactivity succession selects the highest active senior leader after the 90-day Warden threshold",()=>{
 const now=Date.UTC(2026,11,20),warden={userId:"warden",lastActiveAt:now-V3_GUILD_WARDEN_INACTIVITY_MS-1};
 const candidates=[
  {userId:"high",officerRank:"Guild High Commander",enlistedRank:"Master Sentinel",lastActiveAt:now-2*86400000},
  {userId:"nobel",officerRank:"Guild Nobel",enlistedRank:"Master Sentinel",lastActiveAt:now-86400000},
  {userId:"archon",officerRank:"Guild Archon",enlistedRank:"Senior Sentinel",lastActiveAt:now-5*86400000}
 ];
 assert.deepEqual(getV3GuildInactivitySuccessor({warden,candidates,now}),{previousWardenUserId:"warden",newWardenUserId:"archon",successorOfficerRank:"Guild Archon",successorEnlistedRank:"Senior Sentinel"});
});

test("guild inactivity succession requires a recently active eligible successor and preserves an active Warden",()=>{
 const now=Date.UTC(2026,11,20),activeWarden={userId:"warden",lastActiveAt:now-89*86400000};
 const candidate={userId:"archon",officerRank:"Guild Archon",enlistedRank:"Senior Sentinel",lastActiveAt:now-86400000};
 assert.equal(getV3GuildInactivitySuccessor({warden:activeWarden,candidates:[candidate],now}),null);
 assert.equal(getV3GuildInactivitySuccessor({warden:{...activeWarden,lastActiveAt:now-91*86400000},candidates:[{...candidate,lastActiveAt:now-V3_GUILD_SUCCESSOR_ACTIVITY_MS-1}],now}),null);
 assert.equal(getV3GuildInactivitySuccessor({warden:{...activeWarden,lastActiveAt:now-91*86400000},candidates:[{...candidate,officerRank:"Commander",lastActiveAt:now}],now}),null);
});
