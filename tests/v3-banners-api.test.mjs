import test from "node:test";
import assert from "node:assert/strict";
import {handleV3Banners,validateV3BannerDefinition,chooseV3BannerReward,validateV3BannerExchange,getV3BannerDuplicateShards,publishV3StarterBannerRotations,getV3SystemBannerRotations} from "../worker/src/v3-banners-api.js";
import {handleV3Guilds} from "../worker/src/v3-guilds-api.js";
import {handleV3Companions} from "../worker/src/v3-companions-api.js";
import {getV3GuildInactivitySuccessor,V3_GUILD_WARDEN_INACTIVITY_MS,V3_GUILD_SUCCESSOR_ACTIVITY_MS} from "../worker/src/v3-guilds.js";
const base={tier:"Master",category:"Characters",campaign:"light",startsAt:2000000000000,endsAt:2000001000000,publishedOdds:{"5":7000,"6":2500,"7":500},rewardPool:[{id:"light-five",stars:5,campaign:"light"},{id:"light-six",stars:6,campaign:"light"},{id:"light-seven",stars:7,campaign:"light",releaseId:"launch-event"}]};
test("banner odds use published basis points totaling exactly 10,000",()=>{assert.equal(validateV3BannerDefinition(base,1000).ok,true);assert.equal(validateV3BannerDefinition({...base,publishedOdds:{"5":70,"6":25,"7":5}},1000).ok,false);});
test("seven-star rewards are faction exclusive and release gated",()=>{assert.equal(validateV3BannerDefinition({...base,rewardPool:[...base.rewardPool.slice(0,2),{id:"shared-seven",stars:7,campaign:"shared",releaseId:"event"}]},1000).ok,false);assert.equal(validateV3BannerDefinition({...base,rewardPool:[...base.rewardPool.slice(0,2),{id:"no-release",stars:7,campaign:"light"}]},1000).ok,false);});
test("Light and Dark pools cannot cross campaign ownership",()=>{const d={...base,publishedOdds:{"6":10000},rewardPool:[{id:"dark-six",stars:6,campaign:"dark"}]};assert.equal(chooseV3BannerReward({definition:d,playerCampaign:"light",random:()=>0}).ok,false);assert.equal(chooseV3BannerReward({definition:d,playerCampaign:"dark",random:()=>0}).reward.id,"dark-six");});
test("Supreme 100-roll pity guarantees an eligible six-star reward",()=>{const d={...base,tier:"Supreme",publishedOdds:{"5":9000,"6":1000},rewardPool:[{id:"five",stars:5,campaign:"light"},{id:"six",stars:6,campaign:"light"}]};const r=chooseV3BannerReward({definition:d,playerCampaign:"light",pityCount:99,random:()=>0});assert.equal(r.reward.id,"six");assert.equal(r.pityTriggered,true);});
test("faction banners reject mixed opposing reward pools",()=>{assert.equal(validateV3BannerDefinition({...base,rewardPool:[...base.rewardPool,{id:"dark-five",stars:5,campaign:"dark"}]},1000).ok,false);});
test("Supreme definitions may include a six-star reward reserved for pity",()=>{const d={...base,tier:"Supreme",publishedOdds:{"5":9000,"6":1000},rewardPool:[{id:"five-s",stars:5,campaign:"light"},{id:"six-s",stars:6,campaign:"light"}]};assert.equal(validateV3BannerDefinition(d,1000).ok,true);});

test("Diamond banner exchanges unlock at Rank 5 and use deliberately high tier-specific rates",()=>{
 assert.deepEqual(["Classic","Supreme","Master"].map(tier=>validateV3BannerExchange({tier,amount:10,worldRank:5,requestId:"exchange_request_001"}).diamondsPerGem),[10,25,50]);
 assert.equal(validateV3BannerExchange({tier:"Classic",amount:10,worldRank:5,requestId:"exchange_request_001"}).diamondsSpent,100);
 assert.equal(validateV3BannerExchange({tier:"Supreme",amount:10,worldRank:5,requestId:"exchange_request_001"}).diamondsSpent,250);
 assert.equal(validateV3BannerExchange({tier:"Master",amount:10,worldRank:5,requestId:"exchange_request_001"}).diamondsSpent,500);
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

// Re-run the complete schedule contract against the current seasonal calendar.
test("starter banner publisher creates limited Light and Dark category rotations with event-gated seven-stars",async()=>{
 const now=Date.UTC(2026,11,20),existingRows=[],batches=[]; // isolated snapshots emulate D1 query results
 const DB={
  prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},
   async all(){return {results:sql.includes("FROM v3_banner_definitions")?existingRows.slice():[]};},
   async first(){return null;},
   async run(){return {meta:{changes:1}};}
  };return q;},
  async batch(items){
   batches.push(items);
   for(const item of items)if(item.sql.includes("INSERT OR IGNORE INTO v3_banner_definitions"))existingRows.push({banner_id:item.args[0],tier:item.args[1],category:item.args[2],campaign:item.args[3],starts_at:item.args[5],ends_at:item.args[6],published_odds_json:item.args[7],reward_pool_json:item.args[8]});
   return items.map(()=>({meta:{changes:1}}));
  }
 };
 const user={id:"moderator-user",username:"Moderator"};
 const result=await publishV3StarterBannerRotations({DB},user,now);
 assert.equal(result.scheduledEvents,12);
 assert.ok(result.createdBanners>=270);
 assert.equal(result.createdBanners,existingRows.length);
 assert.ok(existingRows.filter(row=>row.tier==="Classic").length>=100);
 assert.ok(existingRows.filter(row=>row.tier==="Supreme").length>=100);
 assert.ok(existingRows.filter(row=>row.tier==="Master").length>=50);
 assert.ok(batches.some(batch=>batch.some(item=>item.sql.includes("INSERT OR IGNORE INTO v3_named_events"))));
 assert.equal(new Set(existingRows.map(row=>row.banner_id)).size,existingRows.length);
 for(const campaign of ["light","dark"])for(const category of ["Characters","Weapons","Tools","Armour","Pets"])for(const tier of ["Classic","Supreme","Master"]){
  assert.ok(existingRows.some(row=>row.campaign===campaign&&row.category===category&&row.tier===tier),campaign+" "+category+" "+tier+" rotation missing");
 }
 const master=existingRows.find(row=>row.tier==="Master");
 const pool=JSON.parse(master.reward_pool_json);
 const seven=pool.find(item=>item.stars===7);
 assert.ok(seven?.releaseId);
 assert.equal(seven.campaign,master.campaign);
 assert.ok(JSON.parse(master.published_odds_json)["7"]>0);
 const classic=existingRows.find(row=>row.tier==="Classic");
 assert.deepEqual([...new Set(JSON.parse(classic.reward_pool_json).map(item=>item.stars))].sort(),[1,2,3]);
 const supreme=existingRows.find(row=>row.tier==="Supreme");
 assert.ok(JSON.parse(supreme.reward_pool_json).some(item=>item.stars===6));
 assert.notEqual(JSON.parse(classic.reward_pool_json)[0].id,JSON.parse(supreme.reward_pool_json)[0].id,"different tiers must not share reward IDs");
 const repeated=await publishV3StarterBannerRotations({DB},user,now);
 assert.equal(repeated.createdBanners,0,"re-running the publisher must not create overlapping duplicate rotations");
});
test("starter banner publishing is restricted to moderators or the configured Founder",async()=>{
 let batchCalled=false;
 const DB={prepare(sql){const q={bind(){return q;},async first(){return null;},async all(){return {results:[]};}};return q;},async batch(){batchCalled=true;return [];}};
 const request=new Request("https://game.test/api/v3/banners/publish-starter-rotations",{method:"POST"});
 const response=await handleV3Banners(request,{DB},new URL(request.url),{id:"ordinary-player",username:"Player",email:"player@example.test"},{});
 assert.equal(response.status,403);
 assert.equal(batchCalled,false);
});

test("configured Founder can publish the scheduled starter banner rotations",async()=>{
 let created=0;
 const DB={prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){return null;},async all(){return {results:[]};}};return q;},async batch(items){created+=items.filter(item=>item.sql.includes("INSERT OR IGNORE INTO v3_banner_definitions")).length;return items.map(()=>({meta:{changes:1}}));}};
 const request=new Request("https://game.test/api/v3/banners/publish-starter-rotations",{method:"POST"});
 const response=await handleV3Banners(request,{DB,ADMIN_EMAIL:"founder@example.test"},new URL(request.url),{id:"founder",username:"Founder",email:"founder@example.test"},{});
 const data=await response.json();
 assert.equal(response.status,201);
 assert.ok(data.createdBanners>0);
 assert.equal(created,data.createdBanners);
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

test("first-party system banner catalogue returns 18 valid tier/category/campaign rotations",()=>{
 const now=Date.UTC(2026,11,20),banners=getV3SystemBannerRotations(now);
 assert.equal(banners.length,18);
 assert.equal(new Set(banners.map(x=>x.bannerId)).size,18);
 for(const tier of ["Classic","Supreme","Master"])for(const category of ["Characters","Weapons","Tools","Armour","Pets"]){
  assert.equal(banners.filter(x=>x.tier===tier&&x.category===category).length,category==="Characters"?2:1);
 }
 for(const banner of banners)assert.equal(validateV3BannerDefinition(banner,banner.startsAt).ok,true,banner.bannerId);
});
test("Light and Dark Master seven-star pools reject the opposite campaign",()=>{
 const now=Date.UTC(2026,11,20),banners=getV3SystemBannerRotations(now);
 const light=banners.find(x=>x.tier==="Master"&&x.category==="Characters"&&x.campaign==="light");
 const dark=banners.find(x=>x.tier==="Master"&&x.category==="Characters"&&x.campaign==="dark");
 const activeReleaseIds=[light.rewardPool.find(item=>item.stars===7).releaseId];
 assert.equal(chooseV3BannerReward({definition:light,playerCampaign:"light",activeReleaseIds,random:()=>.99999}).ok,true);
 assert.equal(chooseV3BannerReward({definition:dark,playerCampaign:"light",activeReleaseIds,random:()=>.99999}).ok,false);
});

// Include first-party system-banner seeding tests in the standard gathering suite.
await import("./v3-system-banners.test.mjs");


function companionProgressDb({companion={companion_id:"ember-fox",campaign:"dark",stars:5,level:1,xp:0,evolution_stage:0},claim={claimed_at:123},trainingInsertChanges=1,worldXp=999999999}={}){
 const calls=[];
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  if(sql.includes("FROM v3_companion_collection WHERE user_id=? AND companion_id=?"))return companion;
  if(sql.includes("FROM v3_campaign_mission_claims"))return claim;
  if(sql.includes("FROM v2_world_progress"))return {xp:worldXp};
  return null;
 },async run(){return {meta:{changes:1}};}};return q;},async batch(items){calls.push(items.map(item=>({sql:item.sql,args:item.args})));return items.map((item,index)=>({meta:{changes:index===0?trainingInsertChanges:1}}));}};
}
test("companions gain bounded XP from a verified campaign mission exactly once",async()=>{
 const DB=companionProgressDb();
 const request=new Request("https://game.test/api/v3/companions/train",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",missionId:"umbra-guardian"})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.xpAwarded,75);
 assert.equal(data.totalXp,75);
 assert.equal(data.level,1);
 assert.equal(DB.calls.length,1);
 assert.match(DB.calls[0][0].sql,/INSERT OR IGNORE INTO v3_companion_training_claims/);
 assert.match(DB.calls[0][1].sql,/changes\(\)=1/);
});
test("companion training rejects unverified or opposing-campaign mission claims",async()=>{
 const DB=companionProgressDb({claim:null});
 const request=new Request("https://game.test/api/v3/companions/train",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",missionId:"aether-guardian"})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 assert.equal(response.status,403);
 assert.equal(DB.calls.length,0);
});
test("a companion cannot receive training twice from the same mission",async()=>{
 const DB=companionProgressDb({trainingInsertChanges:0});
 const request=new Request("https://game.test/api/v3/companions/train",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",missionId:"umbra-guardian"})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 assert.equal(response.status,409);
});
test("companion evolution consumes Essence only after rank, rarity and stage checks",async()=>{
 const DB=companionProgressDb();
 const request=new Request("https://game.test/api/v3/companions/evolve",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",expectedStage:0})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.evolutionStage,1);
 assert.equal(data.essenceSpent,50);
 assert.match(DB.calls[0][0].sql,/essence>=\?/);
 assert.match(DB.calls[0][1].sql,/changes\(\)=1/);
});
test("low-rarity companions cannot evolve",async()=>{
 const DB=companionProgressDb({companion:{companion_id:"small-ally",campaign:"light",stars:2,level:1,xp:0,evolution_stage:0}});
 const request=new Request("https://game.test/api/v3/companions/evolve",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"small-ally",expectedStage:0})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 assert.equal(response.status,403);
 assert.equal(DB.calls.length,0);
});

test("companion evolution rejects a stale stage so a retried click cannot spend Essence twice",async()=>{
 const DB=companionProgressDb({companion:{companion_id:"ember-fox",campaign:"dark",stars:5,level:10,xp:900,evolution_stage:1}});
 const request=new Request("https://game.test/api/v3/companions/evolve",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox",expectedStage:0})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 const data=await response.json();
 assert.equal(response.status,409);
 assert.equal(data.currentStage,1);
 assert.equal(DB.calls.length,0);
});
test("companion evolution requires an expected stage from the current player screen",async()=>{
 const DB=companionProgressDb();
 const request=new Request("https://game.test/api/v3/companions/evolve",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox"})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 assert.equal(response.status,400);
 assert.equal(DB.calls.length,0);
});


const bannerApiUser={id:"banner-player",username:"Banner Player"};
const bannerApiHeaders={"content-type":"application/json"};
const bannerApiNow=Date.now();
const bannerApiId="supreme-light-idempotency-test";
const bannerApiRow={banner_id:bannerApiId,tier:"Supreme",category:"Characters",campaign:"light",title:"Supreme Light Test",starts_at:bannerApiNow-1000,ends_at:bannerApiNow+3600000,published_odds_json:JSON.stringify({"3":5000,"4":3500,"5":1500}),reward_pool_json:JSON.stringify([{id:"light-three",stars:3,campaign:"light"},{id:"light-four",stars:4,campaign:"light"},{id:"light-five",stars:5,campaign:"light"},{id:"light-six",stars:6,campaign:"light"}]),created_at:bannerApiNow};
function bannerApiRequest(path,body){return new Request("https://game.test"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
function makeBannerApiDb({rollPrior=[null],exchangePrior=[null],batchError=null,pitySequence=[{pull_count:0}],batchChanges=null}={}){
 const calls=[];let rollReads=0,exchangeReads=0,pityReads=0;
 return {calls,prepare(sql){const q={sql,args:[],bind(...args){q.args=args;return q;},async first(){
  calls.push({sql,args:q.args});
  if(sql.includes("FROM v3_banner_rolls WHERE request_id=?"))return rollPrior[rollReads++]||null;
  if(sql.includes("FROM v3_banner_exchange_requests WHERE request_id=?"))return exchangePrior[exchangeReads++]||null;
  if(sql.includes("FROM v3_player_identity"))return {campaign:"light"};
  if(sql.includes("FROM v2_world_progress"))return {xp:999999999};
  if(sql.includes("FROM v3_banner_definitions"))return bannerApiRow;
  if(sql.includes("FROM v3_banner_pity"))return pitySequence[pityReads++]||{pull_count:0};
  if(sql.includes("FROM v3_banner_wallet"))return {classic_gems:100,supreme_gems:100,master_gems:100,diamonds:1000,duplicate_shards:0};
  return null;
 },async all(){calls.push({sql,args:q.args});return {results:[]};},async run(){calls.push({sql,args:q.args});return {meta:{changes:1}};}};return q;},async batch(items){calls.push(...items.map(item=>({sql:item.sql,args:item.args})));if(batchError)throw batchError;return (batchChanges||items.map(()=>1)).map(changes=>({meta:{changes}}));}};
}
const bannerRollBody={bannerId:bannerApiId,tier:"Supreme",category:"Characters",requestId:"roll_request_context_001"};
const storedBannerRoll={user_id:bannerApiUser.id,tier:"Supreme",category:"Characters",banner_id:bannerApiId,reward_id:"light-five",stars:5,created_at:123};
const bannerExchangeBody={tier:"Supreme",amount:10,requestId:"exchange_context_001"};
const storedBannerExchange={user_id:bannerApiUser.id,tier:"Supreme",gem_amount:10,diamonds_spent:250};

test("banner roll retries replay only the original banner context",async()=>{
 const DB=makeBannerApiDb({rollPrior:[storedBannerRoll]});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/roll",bannerRollBody),{DB},new URL("https://game.test/api/v3/banners/roll"),bannerApiUser,bannerApiHeaders);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyRolled,true);
 assert.equal(data.bannerId,bannerApiId);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v3_banner_wallet")),false);
});

test("banner roll request keys cannot be reused for a different banner",async()=>{
 const DB=makeBannerApiDb({rollPrior:[{...storedBannerRoll,banner_id:"different-banner"}]});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/roll",bannerRollBody),{DB},new URL("https://game.test/api/v3/banners/roll"),bannerApiUser,bannerApiHeaders);
 assert.equal(response.status,409);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v3_banner_wallet")),false);
});

test("a concurrent banner roll retry replays the committed result after a unique-key race",async()=>{
 const DB=makeBannerApiDb({rollPrior:[null,storedBannerRoll],batchError:new Error("UNIQUE constraint failed: v3_banner_rolls.request_id")});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/roll",bannerRollBody),{DB},new URL("https://game.test/api/v3/banners/roll"),bannerApiUser,bannerApiHeaders);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyRolled,true);
 assert.equal(data.bannerId,bannerApiId);
 const debit=DB.calls.find(call=>call.sql.startsWith("UPDATE v3_banner_wallet SET supreme_gems="));
 assert.match(debit.sql,/NOT EXISTS\(SELECT 1 FROM v3_banner_rolls WHERE request_id=\?\)/);
 assert.equal(debit.args[4],bannerRollBody.requestId);
 assert.equal(debit.args.at(-1),0);
 const rollInsert=DB.calls.find(call=>call.sql.startsWith("INSERT INTO v3_banner_rolls"));
 assert.match(rollInsert.sql,/banner_id/);
});

test("banner gem exchange retries must match the original tier and amount",async()=>{
 const DB=makeBannerApiDb({exchangePrior:[storedBannerExchange]});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/exchange",bannerExchangeBody),{DB},new URL("https://game.test/api/v3/banners/exchange"),bannerApiUser,bannerApiHeaders);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyExchanged,true);
 assert.equal(data.gemAmount,10);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v3_banner_wallet SET diamonds=")),false);
});

test("banner gem exchange request keys cannot be reused for a different amount",async()=>{
 const DB=makeBannerApiDb({exchangePrior:[{...storedBannerExchange,gem_amount:5,diamonds_spent:125}]});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/exchange",bannerExchangeBody),{DB},new URL("https://game.test/api/v3/banners/exchange"),bannerApiUser,bannerApiHeaders);
 assert.equal(response.status,409);
 assert.equal(DB.calls.some(call=>call.sql.startsWith("UPDATE v3_banner_wallet SET diamonds=")),false);
});

test("a concurrent banner exchange retry replays its stored result after a unique-key race",async()=>{
 const DB=makeBannerApiDb({exchangePrior:[null,storedBannerExchange],batchError:new Error("UNIQUE constraint failed: v3_banner_exchange_requests.request_id")});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/exchange",bannerExchangeBody),{DB},new URL("https://game.test/api/v3/banners/exchange"),bannerApiUser,bannerApiHeaders);
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.alreadyExchanged,true);
 const debit=DB.calls.find(call=>call.sql.startsWith("UPDATE v3_banner_wallet SET diamonds="));
 assert.match(debit.sql,/NOT EXISTS\(SELECT 1 FROM v3_banner_exchange_requests WHERE request_id=\?\)/);
 assert.equal(debit.args.at(-1),bannerExchangeBody.requestId);
});


test("concurrent banner rolls compare-and-swap pity before charging gems",async()=>{
 const DB=makeBannerApiDb({pitySequence:[{pull_count:99},{pull_count:0}],batchChanges:[0,0,0,0,0,0,0]});
 const response=await handleV3Banners(bannerApiRequest("/api/v3/banners/roll",{...bannerRollBody,requestId:"roll_pity_race_001"}),{DB},new URL("https://game.test/api/v3/banners/roll"),bannerApiUser,bannerApiHeaders);
 const data=await response.json();
 assert.equal(response.status,409);
 assert.match(data.error,/pity counter/i);
 const debit=DB.calls.find(call=>call.sql.startsWith("UPDATE v3_banner_wallet SET supreme_gems="));
 assert.ok(debit.sql.includes("COALESCE((SELECT pull_count FROM v3_banner_pity"));
 assert.equal(debit.args.at(-1),99);
});

test("a fully evolved three-star-or-higher companion awakens by consuming one duplicate copy",async()=>{
 const DB=companionProgressDb({companion:{companion_id:"ember-fox",campaign:"dark",stars:5,level:100,xp:9900,evolution_stage:3,awakened:0,quantity:2,active_slot:2}});
 const request=new Request("https://game.test/api/v3/companions/awaken",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox"})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.awakened,true);
 assert.equal(data.quantityRemaining,1);
 assert.equal(data.duplicateCopiesConsumed,1);
 assert.match(DB.calls[0][0].sql,/SET awakened=1,quantity=quantity-1/);
 assert.match(DB.calls[0][0].sql,/evolution_stage=3 AND awakened=0 AND quantity>=2/);
 assert.match(DB.calls[0][1].sql,/UPDATE v3_character_progression SET awakened=1/);
});
test("companion awakening rejects missing duplicates, incomplete evolution and low rarity",async()=>{
 const cases=[
  {stars:5,evolution_stage:3,awakened:0,quantity:1,status:409},
  {stars:5,evolution_stage:2,awakened:0,quantity:2,status:409},
  {stars:2,evolution_stage:3,awakened:0,quantity:2,status:403},
  {stars:5,evolution_stage:3,awakened:1,quantity:2,status:409}
 ];
 for(const item of cases){
  const DB=companionProgressDb({companion:{companion_id:"ember-fox",campaign:"dark",...item}});
  const request=new Request("https://game.test/api/v3/companions/awaken",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox"})});
  const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
  assert.equal(response.status,item.status);
  assert.equal(DB.calls.length,0);
 }
});
test("concurrent companion awakening cannot consume the same duplicate twice",async()=>{
 const DB=companionProgressDb({companion:{companion_id:"ember-fox",campaign:"dark",stars:5,level:100,xp:9900,evolution_stage:3,awakened:0,quantity:2,active_slot:null},trainingInsertChanges:0});
 const request=new Request("https://game.test/api/v3/companions/awaken",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({companionId:"ember-fox"})});
 const response=await handleV3Companions(request,{DB},new URL(request.url),{id:"warden"},{});
 assert.equal(response.status,409);
 assert.match((await response.json()).error,/could not be completed/i);
});
