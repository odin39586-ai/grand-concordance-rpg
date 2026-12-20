import {V3_BANNER_TIERS,V3_BANNER_CATEGORIES,validateV3BannerRoll,validateV3BannerRewardEligibility} from "./v3-collection.js";
import {getV3RankProgress} from "./v3-ranks.js";
const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=v=>{try{return JSON.parse(v||"{}")}catch{return {}}};
const side=v=>["light","dark","shared"].includes(String(v||"").toLowerCase())?String(v).toLowerCase():null;
const requestIdOk=v=>/^[A-Za-z0-9_-]{12,80}$/.test(String(v||""));
export function validateV3BannerExchange({tier,amount,worldRank,requestId}={}){
 const config=V3_BANNER_TIERS[String(tier||"")],value=Number(amount);
 if(!config||!Number.isSafeInteger(value)||value<1||value>100)return {ok:false,error:"Choose a valid banner tier and 1–100 gems."};
 if(Math.floor(Number(worldRank)||0)<5)return {ok:false,error:"Diamond exchanges unlock at World Rank 5."};
 if(!requestIdOk(requestId))return {ok:false,error:"A valid unique exchange request ID is required."};
 return {ok:true,tier:String(tier),amount:value,diamondsSpent:value,gemColumn:tier==="Classic"?"classic_gems":tier==="Supreme"?"supreme_gems":"master_gems"};
}
export function getV3BannerDuplicateShards(stars){
 const value=Math.floor(Number(stars));
 return Number.isInteger(value)&&value>=1&&value<=7?value*5:0;
}
export function validateV3BannerDefinition(d,now=Date.now()){
 const cfg=V3_BANNER_TIERS[String(d?.tier||"")],campaign=side(d?.campaign),category=String(d?.category||"");
 const startsAt=Number(d?.startsAt),endsAt=Number(d?.endsAt),odds=d?.publishedOdds,pool=d?.rewardPool;
 if(!cfg||!campaign||!V3_BANNER_CATEGORIES.includes(category))return {ok:false,error:"Choose a valid tier, category and campaign."};
 if(!Number.isSafeInteger(startsAt)||!Number.isSafeInteger(endsAt)||startsAt<now||endsAt<=startsAt)return {ok:false,error:"Publish a valid banner window."};
 if(!odds||typeof odds!=="object"||Array.isArray(odds)||!Array.isArray(pool)||!pool.length||pool.length>200)return {ok:false,error:"Published odds and a reward pool are required."};
 const entries=Object.entries(odds);
 if(!entries.length||entries.some(([s,w])=>!/^([1-7])$/.test(s)||!Number.isInteger(w)||w<0)||entries.reduce((n,[,w])=>n+w,0)!==10000)return {ok:false,error:"Rarity odds must be integer basis points totaling 10,000."};
 const rarities=new Set(entries.filter(([,w])=>w>0).map(([s])=>Number(s))),ids=new Set();
 for(const r of pool){
  if(!r||typeof r!=="object"||!/^[A-Za-z0-9_-]{2,100}$/.test(String(r.id||""))||ids.has(r.id)||!rarities.has(Number(r.stars)))return {ok:false,error:"Each reward needs a unique ID and a rarity present in the odds."};
  ids.add(r.id);const rs=side(r.campaign),stars=Number(r.stars);
  if(!rs||!Number.isInteger(stars)||stars<cfg.minStars||(stars>cfg.maxStars&&!(d.tier==="Supreme"&&stars===cfg.pityRewardStars)))return {ok:false,error:"A reward has an invalid faction or tier rarity."};
  if(stars===7&&(rs==="shared"||!r.releaseId))return {ok:false,error:"Seven-star rewards must be faction-exclusive and tied to a named release."};
  if(campaign!=="shared"&&rs!=="shared"&&rs!==campaign)return {ok:false,error:"A banner cannot contain opposing-faction rewards."};
 }
 if([...rarities].some(stars=>!pool.some(r=>Number(r.stars)===stars)))return {ok:false,error:"Every published rarity needs at least one reward."};
 return {ok:true,definition:{tier:d.tier,category,campaign,startsAt,endsAt,publishedOdds:odds,rewardPool:pool}};
}
export function chooseV3BannerReward({definition,playerCampaign,pityCount=0,activeReleaseIds=[],random=Math.random}){
 const pool=definition.rewardPool.filter(r=>validateV3BannerRewardEligibility({playerCampaign,rewardCampaign:r.campaign,stars:r.stars,releaseActive:Number(r.stars)!==7||activeReleaseIds.includes(r.releaseId),namedEventActive:Number(r.stars)!==7}).ok);
 const pityDue=definition.tier==="Supreme"&&Number(pityCount)>=99;
 const six=pool.filter(r=>Number(r.stars)===6);
 let stars;
 if(pityDue){if(!six.length)return {ok:false,error:"No eligible six-star reward exists for this campaign's pity guarantee."};stars=6;}
 else{const roll=Math.floor(Math.max(0,Math.min(.999999999,Number(random())||0))*10000);let cursor=0;stars=0;for(const [rarity,weight] of Object.entries(definition.publishedOdds)){cursor+=weight;if(roll<cursor){stars=Number(rarity);break;}}}
 const eligible=pool.filter(r=>Number(r.stars)===stars);
 if(!eligible.length)return {ok:false,error:"No eligible reward exists at the selected rarity for this campaign."};
 return {ok:true,reward:eligible[Math.floor(Math.max(0,Math.min(.999999999,Number(random())||0))*eligible.length)],pityTriggered:pityDue};
}
async function moderator(env,id){const row=await env.DB.prepare("SELECT role FROM user_roles WHERE user_id=?").bind(id).first();return row?.role==="moderator";}
export async function handleV3Banners(request,env,url,user,headers){
 if(url.pathname==="/api/v3/banners"&&request.method==="GET"){
  const now=Date.now();await env.DB.prepare("INSERT OR IGNORE INTO v3_banner_wallet(user_id,updated_at) VALUES(?,?)").bind(user.id,now).run();
  const [identity,world,wallet,pity,banners,items]=await Promise.all([
   env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT classic_gems,supreme_gems,master_gems,diamonds,duplicate_shards FROM v3_banner_wallet WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT tier,category,pull_count FROM v3_banner_pity WHERE user_id=?").bind(user.id).all(),
   env.DB.prepare("SELECT banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json FROM v3_banner_definitions WHERE ends_at>? ORDER BY starts_at").bind(now).all(),
   env.DB.prepare("SELECT item_id,category,stars,quantity,obtained_at FROM v3_collection_items WHERE user_id=? ORDER BY obtained_at DESC LIMIT 500").bind(user.id).all()
  ]);
  return json({ok:true,campaign:identity?.campaign||null,worldRank:getV3RankProgress(world?.xp||0).rank,wallet,pity:pity.results||[],banners:(banners.results||[]).map(b=>({...b,startsAt:Number(b.starts_at),endsAt:Number(b.ends_at),publishedOdds:parse(b.published_odds_json),rewardPool:parse(b.reward_pool_json),available:Number(b.starts_at)<=now&&Number(b.ends_at)>now})),collection:items.results||[]},200,headers);
 }
 if(url.pathname==="/api/v3/banners/publish"&&request.method==="POST"){
  if(!await moderator(env,user.id))return json({error:"Moderator permission is required."},403,headers);
  const body=await request.json().catch(()=>({})),v=validateV3BannerDefinition(body);
  if(!v.ok)return json({error:v.error},400,headers);
  const d=v.definition,id=String(body.bannerId||crypto.randomUUID()).slice(0,100),title=String(body.title||"").trim().slice(0,120);
  if(!title)return json({error:"A public banner title is required."},400,headers);
  const overlap=await env.DB.prepare("SELECT banner_id FROM v3_banner_definitions WHERE tier=? AND category=? AND campaign=? AND starts_at<? AND ends_at>? AND banner_id<>?").bind(d.tier,d.category,d.campaign,d.endsAt,d.startsAt,id).first();
  if(overlap)return json({error:"This rotation overlaps an existing banner."},409,headers);
  const now=Date.now();await env.DB.prepare("INSERT INTO v3_banner_definitions(banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(banner_id) DO UPDATE SET tier=excluded.tier,category=excluded.category,campaign=excluded.campaign,title=excluded.title,starts_at=excluded.starts_at,ends_at=excluded.ends_at,published_odds_json=excluded.published_odds_json,reward_pool_json=excluded.reward_pool_json,created_by=excluded.created_by,created_at=excluded.created_at").bind(id,d.tier,d.category,d.campaign,title,d.startsAt,d.endsAt,JSON.stringify(d.publishedOdds),JSON.stringify(d.rewardPool),user.id,now).run();
  return json({ok:true,bannerId:id,title,...d},201,headers);
 }
 if(url.pathname==="/api/v3/banners/exchange"&&request.method==="POST"){
  const body=await request.json().catch(()=>({})),tier=String(body.tier||""),amount=Number(body.amount),requestId=String(body.requestId||"");
  if(!V3_BANNER_TIERS[tier]||!Number.isSafeInteger(amount)||amount<1||amount>100||!requestIdOk(requestId))return json({error:"Choose a valid banner tier, 1–100 gems, and a unique exchange request ID."},400,headers);
  const prior=await env.DB.prepare("SELECT tier,gem_amount,diamonds_spent FROM v3_banner_exchange_requests WHERE request_id=? AND user_id=?").bind(requestId,user.id).first();
  if(prior)return json({ok:true,alreadyExchanged:true,tier:prior.tier,gemAmount:Number(prior.gem_amount),diamondsSpent:Number(prior.diamonds_spent)},200,headers);
  const [world,identity]=await Promise.all([
   env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first()
  ]);
  if(!identity||!["light","dark"].includes(identity.campaign))return json({error:"Choose a Light or Dark campaign before exchanging banner gems."},409,headers);
  const exchange=validateV3BannerExchange({tier,amount,worldRank:getV3RankProgress(world?.xp||0).rank,requestId});
  if(!exchange.ok)return json({error:exchange.error},403,headers);
  await env.DB.prepare("INSERT OR IGNORE INTO v3_banner_wallet(user_id,updated_at) VALUES(?,?)").bind(user.id,Date.now()).run();
  const gem=tier==="Classic"?"classic_gems":tier==="Supreme"?"supreme_gems":"master_gems",now=Date.now();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_banner_wallet SET diamonds=diamonds-?,updated_at=? WHERE user_id=? AND diamonds>=?").bind(amount,now,user.id,amount),
   env.DB.prepare("INSERT INTO v3_banner_exchange_requests(request_id,user_id,tier,gem_amount,diamonds_spent,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(requestId,user.id,tier,amount,amount,now),
   env.DB.prepare("UPDATE v3_banner_wallet SET "+gem+"="+gem+"+?,updated_at=? WHERE user_id=? AND EXISTS(SELECT 1 FROM v3_banner_exchange_requests WHERE request_id=? AND user_id=?)").bind(amount,now,user.id,requestId,user.id)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"You do not have enough Diamonds to complete this exchange."},409,headers);
  const wallet=await env.DB.prepare("SELECT classic_gems,supreme_gems,master_gems,diamonds,duplicate_shards FROM v3_banner_wallet WHERE user_id=?").bind(user.id).first();
  return json({ok:true,tier,gemAmount:amount,diamondsSpent:amount,wallet},201,headers);
 }
 if(url.pathname==="/api/v3/banners/roll"&&request.method==="POST"){
  const body=await request.json().catch(()=>({})),tier=String(body.tier||""),category=String(body.category||""),bannerId=String(body.bannerId||""),requestId=String(body.requestId||"");
  if(!requestIdOk(requestId))return json({error:"A valid unique roll request ID is required."},400,headers);
  const prior=await env.DB.prepare("SELECT user_id,tier,category,reward_id,stars,created_at FROM v3_banner_rolls WHERE request_id=?").bind(requestId).first();
  if(prior&&prior.user_id!==user.id)return json({error:"This roll request identifier has already been used."},409,headers);
  if(prior)return json({ok:true,alreadyRolled:true,reward:{id:prior.reward_id,stars:Number(prior.stars)},tier:prior.tier,category:prior.category,createdAt:Number(prior.created_at)},200,headers);
  await env.DB.prepare("INSERT OR IGNORE INTO v3_banner_wallet(user_id,updated_at) VALUES(?,?)").bind(user.id,Date.now()).run();
  const [identity,world,banner]=await Promise.all([
   env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT * FROM v3_banner_definitions WHERE banner_id=? AND tier=? AND category=?").bind(bannerId,tier,category).first()
  ]);
  if(!identity||!["light","dark"].includes(identity.campaign))return json({error:"Complete campaign selection before summoning."},409,headers);
  const now=Date.now(),rank=getV3RankProgress(world?.xp||0).rank,odds=parse(banner?.published_odds_json),pool=parse(banner?.reward_pool_json);
  const check=validateV3BannerRoll({tier,category,worldRank:rank,available:Boolean(banner&&banner.starts_at<=now&&banner.ends_at>now),publishedOdds:odds,requestId});
  if(!check.ok)return json({error:check.error},409,headers);
  if(banner.campaign!=="shared"&&banner.campaign!==identity.campaign)return json({error:"This banner is exclusive to the opposing campaign."},403,headers);
  const [pity,events]=await Promise.all([
   env.DB.prepare("SELECT pull_count FROM v3_banner_pity WHERE user_id=? AND tier=? AND category=?").bind(user.id,tier,category).first(),
   env.DB.prepare("SELECT event_id FROM v3_named_events WHERE starts_at<=? AND ends_at>?").bind(now,now).all()
  ]);
  const chosen=chooseV3BannerReward({definition:{tier,startsAt:Number(banner.starts_at),endsAt:Number(banner.ends_at),publishedOdds:odds,rewardPool:Array.isArray(pool)?pool:[]},playerCampaign:identity.campaign,pityCount:Number(pity?.pull_count)||0,activeReleaseIds:(events.results||[]).map(e=>e.event_id),random:()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296});
  if(!chosen.ok)return json({error:chosen.error},409,headers);
  const gem=tier==="Classic"?"classic_gems":tier==="Supreme"?"supreme_gems":"master_gems",next=chosen.reward.stars>=6?0:(Number(pity?.pull_count)||0)+1;
  const duplicateShards=getV3BannerDuplicateShards(chosen.reward.stars);
  const companionCampaign=chosen.reward.campaign&&chosen.reward.campaign!=="shared"?chosen.reward.campaign:(banner.campaign==="shared"?identity.campaign:banner.campaign);
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_banner_wallet SET "+gem+"="+gem+"-?,updated_at=? WHERE user_id=? AND "+gem+">=?").bind(check.cost,now,user.id,check.cost),
   env.DB.prepare("INSERT INTO v3_banner_rolls(request_id,user_id,tier,category,reward_id,stars,created_at) SELECT ?,?,?,?,?,?,? WHERE changes()=1").bind(requestId,user.id,tier,category,chosen.reward.id,chosen.reward.stars,now),
   env.DB.prepare("INSERT INTO v3_banner_duplicate_compensation(request_id,user_id,item_id,stars,shards_awarded,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1 AND EXISTS(SELECT 1 FROM v3_collection_items WHERE user_id=? AND item_id=?)").bind(requestId,user.id,chosen.reward.id,chosen.reward.stars,duplicateShards,now,user.id,chosen.reward.id),
   env.DB.prepare("UPDATE v3_banner_wallet SET duplicate_shards=duplicate_shards+(SELECT shards_awarded FROM v3_banner_duplicate_compensation WHERE request_id=?),updated_at=? WHERE user_id=? AND EXISTS(SELECT 1 FROM v3_banner_duplicate_compensation WHERE request_id=?)").bind(requestId,now,user.id,requestId),
   env.DB.prepare("INSERT INTO v3_collection_items(user_id,item_id,category,stars,quantity,obtained_at) SELECT ?,?,?,?,1,? WHERE EXISTS(SELECT 1 FROM v3_banner_rolls WHERE request_id=?) ON CONFLICT(user_id,item_id) DO UPDATE SET quantity=quantity+1,obtained_at=excluded.obtained_at").bind(user.id,chosen.reward.id,category,chosen.reward.stars,now,requestId),
   env.DB.prepare("INSERT INTO v3_companion_collection(user_id,companion_id,character_json,campaign,stars,quantity,level,xp,evolution_stage,awakened,active_slot,obtained_at,updated_at) SELECT ?,?,?,?,?,1,1,0,0,0,NULL,?,? WHERE ?='Characters' AND EXISTS(SELECT 1 FROM v3_banner_rolls WHERE request_id=?) ON CONFLICT(user_id,companion_id) DO UPDATE SET character_json=excluded.character_json,campaign=excluded.campaign,stars=MAX(stars,excluded.stars),quantity=quantity+1,updated_at=excluded.updated_at").bind(user.id,chosen.reward.id,JSON.stringify(chosen.reward),companionCampaign,chosen.reward.stars,now,now,category,requestId),
   env.DB.prepare("INSERT INTO v3_banner_pity(user_id,tier,category,pull_count,updated_at) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_banner_rolls WHERE request_id=?) ON CONFLICT(user_id,tier,category) DO UPDATE SET pull_count=excluded.pull_count,updated_at=excluded.updated_at").bind(user.id,tier,category,next,now,requestId)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes)return json({error:"The roll could not be committed. Refresh the banner wallet."},409,headers);
  const wallet=await env.DB.prepare("SELECT classic_gems,supreme_gems,master_gems,diamonds,duplicate_shards FROM v3_banner_wallet WHERE user_id=?").bind(user.id).first();
  return json({ok:true,reward:chosen.reward,pityTriggered:chosen.pityTriggered,pityCount:next,duplicateCompensation:batch[2]?.meta?.changes?{shards:duplicateShards}:null,wallet},201,headers);
 }
 if(url.pathname.startsWith("/api/v3/banners/"))return json({error:"Method not allowed."},405,headers);
 return null;
}