import {V3_BANNER_TIERS,V3_BANNER_CATEGORIES,validateV3BannerRoll,validateV3BannerRewardEligibility} from "./v3-collection.js";
import {getV3RankProgress} from "./v3-ranks.js";
import {getV3NamedEventSchedule} from "./v3-events.js";
const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=v=>{try{return JSON.parse(v||"{}")}catch{return {}}};
const side=v=>["light","dark","shared"].includes(String(v||"").toLowerCase())?String(v).toLowerCase():null;
const requestIdOk=v=>/^[A-Za-z0-9_-]{12,80}$/.test(String(v||""));
export const V3_BANNER_EXCHANGE_RATES=Object.freeze({Classic:10,Supreme:25,Master:50});
export function validateV3BannerExchange({tier,amount,worldRank,requestId}={}){
 const config=V3_BANNER_TIERS[String(tier||"")],value=Number(amount);
 if(!config||!Number.isSafeInteger(value)||value<1||value>100)return {ok:false,error:"Choose a valid banner tier and 1–100 gems."};
 if(Math.floor(Number(worldRank)||0)<5)return {ok:false,error:"Diamond exchanges unlock at World Rank 5."};
 if(!requestIdOk(requestId))return {ok:false,error:"A valid unique exchange request ID is required."};
 const diamondsPerGem=V3_BANNER_EXCHANGE_RATES[tier];
 return {ok:true,tier:String(tier),amount:value,diamondsPerGem,diamondsSpent:value*diamondsPerGem,gemColumn:tier==="Classic"?"classic_gems":tier==="Supreme"?"supreme_gems":"master_gems"};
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
function systemBannerReward(campaign,category,stars,index,windowKey,releaseId=null){
 const faction=campaign==="light"?"Argent":campaign==="dark"?"Obsidian":"Concordant";
 const stems=STARTER_CATEGORY_STEMS[category],stem=stems[index%stems.length];
 const reward={id:"system-"+campaign+"-"+category.toLowerCase()+"-"+stars+"-"+(index+1)+"-"+windowKey,name:faction+" "+STARTER_RARITY_NAMES[stars]+" "+stem,stars,campaign,category};
 if(stars===7)reward.releaseId=releaseId;
 if(category==="Characters")Object.assign(reward,{kind:index===1?"Magical Creature":"Human",variant:faction+" "+STARTER_RARITY_NAMES[stars],lineageId:campaign+"-system-lineage-"+(index+1),specialty:index===0?"Vanguard":"Arcanist"});
 if(category==="Tools")reward.toolType=["pickaxe","axe","shovel"][index%3];
 if(category==="Weapons")reward.weaponType=["blade","bow","spear"][index%3];
 if(category==="Armour")reward.armourSlot=["chest","cloak","legs"][index%3];
 if(category==="Pets")reward.creatureType=["wyrm","hound","sprite"][index%3];
 return reward;
}
function systemBannerPool(campaign,category,rarities,windowKey,releaseId=null){
 const count=category==="Characters"?2:3;
 return rarities.flatMap(stars=>Array.from({length:count},(_,index)=>systemBannerReward(campaign,category,stars,index,windowKey,stars===7?releaseId:null)));
}
export function getV3SystemBannerRotations(now=Date.now()){
 const current=new Date(now),year=current.getUTCFullYear(),day=current.getUTCDate(),month=current.getUTCMonth();
 const halfStart=Date.UTC(year,month,day<=15?1:16),halfEnd=day<=15?Date.UTC(year,month,16):Date.UTC(year,month+1,1);
 const classicStart=Math.max(now,halfStart),classicEnd=halfEnd;
 const events=[...getV3NamedEventSchedule(year),...getV3NamedEventSchedule(year+1)].filter(event=>event.endsAt>now);
 const event=events.find(item=>item.startsAt<=now&&item.endsAt>now)||events.find(item=>item.startsAt>now)||events[0];
 const masterStart=Math.max(now,event?.startsAt||now),masterEnd=event?.endsAt||Date.UTC(year+1,0,1),releaseId=event?.id||("concordance-release-"+year);
 const classicOdds={"1":6500,"2":2500,"3":1000},supremeOdds={"3":6000,"4":2500,"5":1000,"6":500};
 const masterSharedOdds={"3":4500,"4":2500,"5":1500,"6":1500},masterCharacterOdds={"3":4000,"4":2500,"5":1500,"6":1500,"7":500};
 const classicRarities=[1,2,3],supremeRarities=[3,4,5,6],masterSharedRarities=[3,4,5,6],masterCharacterRarities=[3,4,5,6,7];
 const halfKey=year+"-"+String(month+1).padStart(2,"0")+"-"+(day<=15?"01-15":"16-end");
 const result=[];
 const add=(tier,category,campaign,startsAt,endsAt,odds,rarities,key,release=null)=>{
  const title=(campaign==="light"?"Light":campaign==="dark"?"Dark":"Concordant")+" "+tier+" "+category+" · "+key;
  result.push({bannerId:"system-"+tier.toLowerCase()+"-"+category.toLowerCase()+"-"+campaign+"-"+key.replace(/[^a-z0-9-]/gi,"-"),tier,category,campaign,title,startsAt,endsAt,publishedOdds:odds,rewardPool:systemBannerPool(campaign,category,rarities,key,release),createdAt:now});
 };
 for(const tier of ["Classic","Supreme","Master"])for(const category of V3_BANNER_CATEGORIES){
  const campaigns=category==="Characters"?["light","dark"]:["shared"];
  for(const campaign of campaigns){
   if(tier==="Classic")add(tier,category,campaign,classicStart,classicEnd,classicOdds,classicRarities,halfKey);
   else if(tier==="Supreme")add(tier,category,campaign,classicStart,classicEnd,supremeOdds,supremeRarities,halfKey);
   else if(category==="Characters")add(tier,category,campaign,masterStart,masterEnd,masterCharacterOdds,masterCharacterRarities,event?.id||releaseId,releaseId);
   else add(tier,category,campaign,masterStart,masterEnd,masterSharedOdds,masterSharedRarities,event?.id||releaseId);
  }
 }
 return result;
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
async function canPublishBanners(env,user){
 if(await moderator(env,user.id))return true;
 const adminEmail=String(env.ADMIN_EMAIL||"").trim().toLowerCase();
 if(!adminEmail)return false;
 const email=String(user?.email||"").trim().toLowerCase()||(await env.DB.prepare("SELECT email FROM users WHERE id=?").bind(user.id).first())?.email?.trim().toLowerCase();
 return email===adminEmail;
}
const STARTER_CATEGORY_STEMS=Object.freeze({
 Characters:["Vanguard","Spellwarden","Sky Sentinel"],
 Weapons:["Longblade","Stormbow","Aether Spear"],
 Tools:["Starforged Pickaxe","Heartwood Axe","Runescribed Shovel"],
 Armour:["Argent Cuirass","Warden Mantle","Sentinel Greaves"],
 Pets:["Dawnwing Wyrm","Moonlit Hound","Glimmer Sprite"]
});
const STARTER_RARITY_NAMES=Object.freeze({1:"Initiate",2:"Veteran",3:"Sentinel",4:"Vanguard",5:"Exemplar",6:"Ascendant",7:"Sovereign"});
function starterReward(campaign,category,stars,index,releaseId=null,poolKey="standard"){
 const faction=campaign==="light"?"Argent":"Obsidian",stem=STARTER_CATEGORY_STEMS[category][index],id=campaign+"-"+category.toLowerCase()+"-"+stars+"-"+(index+1)+"-"+poolKey;
 const reward={id,name:faction+" "+STARTER_RARITY_NAMES[stars]+" "+stem,stars,campaign,category};
 if(stars===7)reward.releaseId=releaseId;
 if(category==="Characters")Object.assign(reward,{kind:index===2?"Magical Creature":"Human",variant:faction+" "+STARTER_RARITY_NAMES[stars],lineageId:campaign+"-banner-lineage-"+(index+1),specialty:index===0?"Vanguard":index===1?"Arcanist":"Sentinel"});
 if(category==="Tools")reward.toolType=["pickaxe","axe","shovel"][index];
 if(category==="Weapons")reward.weaponType=["blade","bow","spear"][index];
 if(category==="Armour")reward.armourSlot=["chest","cloak","legs"][index];
 if(category==="Pets")reward.creatureType=["wyrm","hound","sprite"][index];
 return reward;
}
function starterPool(campaign,category,stars,releaseId=null,poolKey="standard"){
 return stars.flatMap(rarity=>[0,1,2].map(index=>starterReward(campaign,category,rarity,index,rarity===7?releaseId:null,poolKey)));
}
function systemBannerReward(campaign,category,stars,index,windowKey,releaseId=null){
 const faction=campaign==="light"?"Argent":campaign==="dark"?"Obsidian":"Concordant";
 const stem=STARTER_CATEGORY_STEMS[category][index%3];
 const reward={id:"system-"+campaign+"-"+category.toLowerCase()+"-"+stars+"-"+(index+1)+"-"+windowKey,name:faction+" "+STARTER_RARITY_NAMES[stars]+" "+stem,stars,campaign,category};
 if(stars===7)reward.releaseId=releaseId;
 if(category==="Characters")Object.assign(reward,{kind:index===1?"Magical Creature":"Human",variant:faction+" "+STARTER_RARITY_NAMES[stars],lineageId:campaign+"-system-lineage-"+(index+1),specialty:index===0?"Vanguard":"Arcanist"});
 if(category==="Tools")reward.toolType=["pickaxe","axe","shovel"][index%3];
 if(category==="Weapons")reward.weaponType=["blade","bow","spear"][index%3];
 if(category==="Armour")reward.armourSlot=["chest","cloak","legs"][index%3];
 if(category==="Pets")reward.creatureType=["wyrm","hound","sprite"][index%3];
 return reward;
}
function systemBannerPool(campaign,category,rarities,windowKey,releaseId=null){
 const count=category==="Characters"?2:3;
 return rarities.flatMap(stars=>Array.from({length:count},(_,index)=>systemBannerReward(campaign,category,stars,index,windowKey,stars===7?releaseId:null)));
}
export function getV3SystemBannerRotations(now=Date.now()){
 const current=new Date(now),year=current.getUTCFullYear(),day=current.getUTCDate(),month=current.getUTCMonth();
 const halfStart=Date.UTC(year,month,day<=15?1:16),halfEnd=day<=15?Date.UTC(year,month,16):Date.UTC(year,month+1,1);
 const classicStart=Math.max(now,halfStart),classicEnd=halfEnd;
 const events=[...getV3NamedEventSchedule(year),...getV3NamedEventSchedule(year+1)].filter(event=>event.endsAt>now);
 const event=events.find(item=>item.startsAt<=now&&item.endsAt>now)||events.find(item=>item.startsAt>now)||events[0];
 const masterStart=Math.max(now,event?.startsAt||now),masterEnd=event?.endsAt||Date.UTC(year+1,0,1),releaseId=event?.id||("concordance-release-"+year);
 const classicOdds={"1":6500,"2":2500,"3":1000},supremeOdds={"3":6000,"4":2500,"5":1000,"6":500};
 const masterSharedOdds={"3":4500,"4":2500,"5":1500,"6":1500},masterCharacterOdds={"3":4000,"4":2500,"5":1500,"6":1500,"7":500};
 const classicRarities=[1,2,3],supremeRarities=[3,4,5,6],masterSharedRarities=[3,4,5,6],masterCharacterRarities=[3,4,5,6,7];
 const halfKey=year+"-"+String(month+1).padStart(2,"0")+"-"+(day<=15?"01-15":"16-end");
 const result=[];
 const add=(tier,category,campaign,startsAt,endsAt,odds,rarities,key,release=null)=>{
  const title=(campaign==="light"?"Light":campaign==="dark"?"Dark":"Concordant")+" "+tier+" "+category+" · "+key;
  result.push({bannerId:"system-"+tier.toLowerCase()+"-"+category.toLowerCase()+"-"+campaign+"-"+key.replace(/[^a-z0-9-]/gi,"-"),tier,category,campaign,title,startsAt,endsAt,publishedOdds:odds,rewardPool:systemBannerPool(campaign,category,rarities,key,release),createdAt:now});
 };
 for(const tier of ["Classic","Supreme","Master"])for(const category of V3_BANNER_CATEGORIES){
  const campaigns=category==="Characters"?["light","dark"]:["shared"];
  for(const campaign of campaigns){
   if(tier==="Classic")add(tier,category,campaign,classicStart,classicEnd,classicOdds,classicRarities,halfKey);
   else if(tier==="Supreme")add(tier,category,campaign,classicStart,classicEnd,supremeOdds,supremeRarities,halfKey);
   else if(category==="Characters")add(tier,category,campaign,masterStart,masterEnd,masterCharacterOdds,masterCharacterRarities,event?.id||releaseId,releaseId);
   else add(tier,category,campaign,masterStart,masterEnd,masterSharedOdds,masterSharedRarities,event?.id||releaseId);
  }
 }
 return result;
}
function bannerOverlaps(existing,tier,category,campaign,startsAt,endsAt){
 return existing.some(row=>row.tier===tier&&row.category===category&&row.campaign===campaign&&Number(row.starts_at)<endsAt&&Number(row.ends_at)>startsAt);
}
async function ensureSystemBannerRotations(env,now=Date.now()){
 const year=new Date(now).getUTCFullYear(),events=[...getV3NamedEventSchedule(year),...getV3NamedEventSchedule(year+1)].filter(event=>event.endsAt>now);
 const eventStatements=events.map(event=>env.DB.prepare("INSERT OR IGNORE INTO v3_named_events(event_id,title,starts_at,ends_at,config_json,created_at) VALUES(?,?,?,?,?,?)").bind(event.id,event.title,event.startsAt,event.endsAt,JSON.stringify({realm:event.realm,missionId:event.missionId,reward:event.reward,spectacle:event.spectacle}),now));
 const banners=getV3SystemBannerRotations(now);
 const bannerStatements=banners.map(banner=>env.DB.prepare("INSERT OR IGNORE INTO v3_banner_system_definitions(banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(banner.bannerId,banner.tier,banner.category,banner.campaign,banner.title,banner.startsAt,banner.endsAt,JSON.stringify(banner.publishedOdds),JSON.stringify(banner.rewardPool),now));
 for(let i=0;i<eventStatements.length;i+=50)await env.DB.batch(eventStatements.slice(i,i+50));
 for(let i=0;i<bannerStatements.length;i+=50)await env.DB.batch(bannerStatements.slice(i,i+50));
 return banners.length;
}
export async function publishV3StarterBannerRotations(env,user,now=Date.now()){
 const current=new Date(now),year=current.getUTCFullYear(),events=[...getV3NamedEventSchedule(year),...getV3NamedEventSchedule(year+1)].filter(event=>event.endsAt>now);
 const existing=(await env.DB.prepare("SELECT tier,category,campaign,starts_at,ends_at FROM v3_banner_definitions WHERE ends_at>? UNION ALL SELECT tier,category,campaign,starts_at,ends_at FROM v3_banner_system_definitions WHERE ends_at>?").bind(now,now).all()).results||[];
 const eventStatements=events.map(event=>env.DB.prepare("INSERT OR IGNORE INTO v3_named_events(event_id,title,starts_at,ends_at,config_json,created_at) VALUES(?,?,?,?,?,?)").bind(event.id,event.title,event.startsAt,event.endsAt,JSON.stringify({realm:event.realm,missionId:event.missionId,reward:event.reward,spectacle:event.spectacle}),now));
 const bannerStatements=[],campaigns=["light","dark"],categories=V3_BANNER_CATEGORIES;
 const add=(tier,category,campaign,title,startsAt,endsAt,odds,rewardPool,bannerId)=>{
  if(endsAt<=now||bannerOverlaps(existing,tier,category,campaign,startsAt,endsAt))return false;
  bannerStatements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_banner_definitions(banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(bannerId,tier,category,campaign,title,startsAt,endsAt,JSON.stringify(odds),JSON.stringify(rewardPool),user.id,now));
  existing.push({tier,category,campaign,starts_at:startsAt,ends_at:endsAt});
  return true;
 };
 const classicOdds={"1":6500,"2":2500,"3":1000},supremeOdds={"3":6000,"4":2500,"5":1000,"6":500};
 for(let offset=0;offset<6;offset++){
  const month=new Date(Date.UTC(year,current.getUTCMonth()+offset,1)),monthYear=month.getUTCFullYear(),monthIndex=month.getUTCMonth(),monthKey=monthYear+"-"+String(monthIndex+1).padStart(2,"0");
  const windows=[[Date.UTC(monthYear,monthIndex,1),Date.UTC(monthYear,monthIndex,16),"01-15"],[Date.UTC(monthYear,monthIndex,16),Date.UTC(monthYear,monthIndex+1,1),"16-end"]];
  for(const [rawStart,rawEnd,label] of windows){
   if(rawEnd<=now)continue;
   const startsAt=Math.max(now,rawStart),endsAt=rawEnd;
   for(const campaign of campaigns)for(const category of categories){
    const prefix=campaign==="light"?"Light":"Dark";
    add("Classic",category,campaign,prefix+" Classic "+category+" · "+monthKey+" "+label,startsAt,endsAt,classicOdds,starterPool(campaign,category,[1,2,3],null,"classic-"+monthKey+"-"+label),"starter-classic-"+campaign+"-"+category.toLowerCase()+"-"+monthKey+"-"+label);
    add("Supreme",category,campaign,prefix+" Supreme "+category+" · "+monthKey+" "+label,startsAt,endsAt,supremeOdds,starterPool(campaign,category,[3,4,5,6],null,"supreme-"+monthKey+"-"+label),"starter-supreme-"+campaign+"-"+category.toLowerCase()+"-"+monthKey+"-"+label);
   }
  }
 }
 const masterOdds={"3":4500,"4":2500,"5":1500,"6":1000,"7":500};
 for(const event of events){
  const startsAt=Math.max(now,event.startsAt),endsAt=event.endsAt;
  for(const campaign of campaigns)for(const category of categories){
   const prefix=campaign==="light"?"Light":"Dark";
   add("Master",category,campaign,prefix+" Master "+category+" · "+event.title,startsAt,endsAt,masterOdds,starterPool(campaign,category,[3,4,5,6,7],event.id,event.id),"starter-master-"+campaign+"-"+category.toLowerCase()+"-"+event.id);
  }
 }
 for(let i=0;i<eventStatements.length;i+=50)await env.DB.batch(eventStatements.slice(i,i+50));
 for(let i=0;i<bannerStatements.length;i+=50)await env.DB.batch(bannerStatements.slice(i,i+50));
 return {createdBanners:bannerStatements.length,scheduledEvents:events.length,scheduledThrough:new Date(Date.UTC(year,current.getUTCMonth()+5,1)).toISOString().slice(0,10)};
}
export async function handleV3Banners(request,env,url,user,headers){
 if(url.pathname==="/api/v3/banners"&&request.method==="GET"){
  const now=Date.now();await env.DB.prepare("INSERT OR IGNORE INTO v3_banner_wallet(user_id,updated_at) VALUES(?,?)").bind(user.id,now).run();
  if(typeof env.DB.batch==="function")await ensureSystemBannerRotations(env,now);
  const [identity,world,wallet,pity,banners,systemBanners,items]=await Promise.all([
   env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT classic_gems,supreme_gems,master_gems,diamonds,duplicate_shards FROM v3_banner_wallet WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT tier,category,pull_count FROM v3_banner_pity WHERE user_id=?").bind(user.id).all(),
   env.DB.prepare("SELECT banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json FROM v3_banner_definitions WHERE ends_at>? AND starts_at<? ORDER BY starts_at LIMIT 80").bind(now,now+45*86400000).all(),
   env.DB.prepare("SELECT banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json FROM v3_banner_system_definitions WHERE ends_at>? AND starts_at<? ORDER BY starts_at LIMIT 80").bind(now,now+45*86400000).all(),
   env.DB.prepare("SELECT item_id,category,stars,quantity,obtained_at FROM v3_collection_items WHERE user_id=? ORDER BY obtained_at DESC LIMIT 500").bind(user.id).all()
  ]);
  return json({ok:true,campaign:identity?.campaign||null,canPublish:await canPublishBanners(env,user),exchangeRates:V3_BANNER_EXCHANGE_RATES,worldRank:getV3RankProgress(world?.xp||0).rank,wallet,pity:pity.results||[],banners:[...(systemBanners.results||[]).map(b=>({...b,source:"system",startsAt:Number(b.starts_at),endsAt:Number(b.ends_at),publishedOdds:parse(b.published_odds_json),rewardPool:parse(b.reward_pool_json),available:Number(b.starts_at)<=now&&Number(b.ends_at)>now})),...(banners.results||[]).map(b=>({...b,source:"custom",startsAt:Number(b.starts_at),endsAt:Number(b.ends_at),publishedOdds:parse(b.published_odds_json),rewardPool:parse(b.reward_pool_json),available:Number(b.starts_at)<=now&&Number(b.ends_at)>now}))].sort((a,b)=>a.startsAt-b.startsAt).slice(0,100),collection:items.results||[]},200,headers);
 }
 if(url.pathname==="/api/v3/banners/publish-starter-rotations"&&request.method==="POST"){
  if(!await canPublishBanners(env,user))return json({error:"Moderator or Founder permission is required to publish starter rotations."},403,headers);
  const result=await publishV3StarterBannerRotations(env,user,Date.now());
  return json({ok:true,...result,message:result.createdBanners+" limited banner rotations published. Classic and Supreme rotate twice monthly; Master seven-star releases align with named seasonal events."},201,headers);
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
   env.DB.prepare("UPDATE v3_banner_wallet SET diamonds=diamonds-?,updated_at=? WHERE user_id=? AND diamonds>=?").bind(exchange.diamondsSpent,now,user.id,exchange.diamondsSpent),
   env.DB.prepare("INSERT INTO v3_banner_exchange_requests(request_id,user_id,tier,gem_amount,diamonds_spent,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(requestId,user.id,tier,amount,amount,now),
   env.DB.prepare("UPDATE v3_banner_wallet SET "+gem+"="+gem+"+?,updated_at=? WHERE user_id=? AND EXISTS(SELECT 1 FROM v3_banner_exchange_requests WHERE request_id=? AND user_id=?)").bind(amount,now,user.id,requestId,user.id)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"You do not have enough Diamonds to complete this exchange."},409,headers);
  const wallet=await env.DB.prepare("SELECT classic_gems,supreme_gems,master_gems,diamonds,duplicate_shards FROM v3_banner_wallet WHERE user_id=?").bind(user.id).first();
  return json({ok:true,tier,gemAmount:amount,diamondsPerGem:exchange.diamondsPerGem,diamondsSpent:exchange.diamondsSpent,wallet},201,headers);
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
   env.DB.prepare("SELECT banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json,created_at FROM v3_banner_definitions WHERE banner_id=? AND tier=? AND category=? UNION ALL SELECT banner_id,tier,category,campaign,title,starts_at,ends_at,published_odds_json,reward_pool_json,created_at FROM v3_banner_system_definitions WHERE banner_id=? AND tier=? AND category=? LIMIT 1").bind(bannerId,tier,category,bannerId,tier,category).first()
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