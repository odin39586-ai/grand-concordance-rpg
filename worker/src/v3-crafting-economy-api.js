import { getV3CraftingRecipes } from "./v3-crafting.js";

const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const STATIONS=Object.freeze([
  {id:"forge",name:"Grand Forge",realm:"aether",profession:"Blacksmith"},
  {id:"arcane-loom",name:"Arcane Loom",realm:"aether",profession:"Enchanter"},
  {id:"workbench",name:"Artificers' Workbench",realm:"aether",profession:"Artificer"},
  {id:"stone-yard",name:"Mason's Stone Yard",realm:"aether",profession:"Architect"},
  {id:"alembic",name:"Alchemist's Alembic",realm:"verdant",profession:"Alchemist"},
  {id:"tannery",name:"Leatherworker's Tannery",realm:"verdant",profession:"Leatherworker"},
  {id:"herbal-table",name:"Herbalist's Table",realm:"verdant",profession:"Herbalist"},
  {id:"shipyard",name:"Concordant Shipyard",realm:"tide",profession:"Shipwright"},
  {id:"pyra-forge",name:"Crownfire Crucible",realm:"pyra",profession:"Blacksmith"},
  {id:"sky-arcane-loom",name:"Stormglass Observatory Loom",realm:"sky",profession:"Enchanter"},
  {id:"umbra-tannery",name:"Gloamhide Tannery",realm:"umbra",profession:"Leatherworker"},
  {id:"frost-stone-yard",name:"Worldroot Stonewright Hall",realm:"frost",profession:"Architect"}
]);
const REFINE=Object.freeze([
  {id:"smelt-common-ore",station:"forge",realm:"aether",profession:"Blacksmith",rank:1,inputs:{"ore:common":2},output:{id:"ingot",grade:"common",quantity:1},xp:12},
  {id:"smelt-uncommon-ore",station:"forge",realm:"aether",profession:"Blacksmith",rank:2,inputs:{"ore:uncommon":3},output:{id:"ingot",grade:"uncommon",quantity:1},xp:18},
  {id:"mill-common-wood",station:"workbench",realm:"aether",profession:"Artificer",rank:1,inputs:{"wood:common":3},output:{id:"plank",grade:"common",quantity:2},xp:12},
  {id:"refine-common-crystal",station:"arcane-loom",realm:"aether",profession:"Enchanter",rank:1,inputs:{"crystal:common":2},output:{id:"realm-essence",grade:"common",quantity:1},xp:14},
  {id:"tan-common-hide",station:"tannery",realm:"verdant",profession:"Leatherworker",rank:1,inputs:{"hide:common":3},output:{id:"leather",grade:"common",quantity:2},xp:12},
  {id:"brew-herbal-concentrate",station:"alembic",realm:"verdant",profession:"Alchemist",rank:2,inputs:{"herb:uncommon":2,"root:common":1},output:{id:"herbal-concentrate",grade:"uncommon",quantity:1},xp:18},
  {id:"weave-sailcloth",station:"shipyard",realm:"tide",profession:"Shipwright",rank:2,inputs:{"fibre:uncommon":3,"wood:uncommon":2},output:{id:"sailcloth",grade:"uncommon",quantity:1},xp:20},
  {id:"cut-architect-stone",station:"stone-yard",realm:"aether",profession:"Architect",rank:2,inputs:{"stone:common":3},output:{id:"cut-stone",grade:"uncommon",quantity:2},xp:18},
  {id:"temper-crownfire-ingot",station:"pyra-forge",realm:"pyra",profession:"Blacksmith",rank:3,inputs:{"ore:rare":3},output:{id:"ingot",grade:"rare",quantity:1},xp:24},
  {id:"distill-stormglass-essence",station:"sky-arcane-loom",realm:"sky",profession:"Enchanter",rank:4,inputs:{"crystal:epic":2},output:{id:"realm-essence",grade:"epic",quantity:1},xp:28},
  {id:"cure-gloamwyrd-hide",station:"umbra-tannery",realm:"umbra",profession:"Leatherworker",rank:4,inputs:{"hide:epic":2},output:{id:"leather",grade:"epic",quantity:1},xp:28},
  {id:"shape-worldroot-plank",station:"frost-stone-yard",realm:"frost",profession:"Architect",rank:5,inputs:{"wood:special":1},output:{id:"plank",grade:"special",quantity:2},xp:35}
]);
const idPattern=/^[A-Za-z0-9_-]{12,80}$/;
const integer=(v,min,max)=>Number.isSafeInteger(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
const currentRealm=async(env,userId)=>{const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();return row?.realm_id||"aether";};
const professionRank=async(env,userId,profession)=>{const row=await env.DB.prepare("SELECT profession_rank FROM v3_profession_progress WHERE user_id=? AND profession=?").bind(userId,profession).first();return Number(row?.profession_rank)||1;};
function materialParts(inputs,userId,now,requestId){
 const entries=Object.entries(inputs),cases=entries.map(()=>"WHEN material_id=? AND grade=? THEN ?"),where=entries.map(()=>"((material_id=? AND grade=?) AND quantity>=?)");
 const caseArgs=entries.flatMap(([key,q])=>{const [id,grade]=key.split(":");return [id,grade,q];});
 const whereArgs=entries.flatMap(([key,q])=>{const [id,grade]=key.split(":");return [id,grade,q];});
 return {expectedChanges:entries.length,sql:"UPDATE v3_gathering_materials SET quantity=quantity-(CASE "+cases.join(" ")+" ELSE 0 END),updated_at=? WHERE user_id=? AND ("+where.join(" OR ")+") AND (SELECT COUNT(*) FROM v3_gathering_materials WHERE user_id=? AND ("+where.join(" OR ")+"))=? AND NOT EXISTS(SELECT 1 FROM v3_refining_requests WHERE user_id=? AND request_id=?)",args:[...caseArgs,now,userId,...whereArgs,userId,...whereArgs,entries.length,userId,requestId]};
}
function materialKey(id,grade){return id+":"+grade;}
export async function handleV3CraftingEconomy(request,env,url,user,headers){
 const path=url.pathname;
 const routes=["/api/v3/crafting/stations","/api/v3/crafting/station/visit","/api/v3/crafting/refine","/api/v3/crafting/market","/api/v3/crafting/market/list","/api/v3/crafting/market/buy","/api/v3/crafting/market/cancel"];
 if(!routes.includes(path))return null;
 if(request.method==="GET"&&path==="/api/v3/crafting/stations"){
  const realm=await currentRealm(env,user.id);
  const visits=await env.DB.prepare("SELECT station_id,visited_at FROM v3_crafting_station_visits WHERE user_id=?").bind(user.id).all();
  const visited=new Map((visits.results||[]).map(row=>[row.station_id,Number(row.visited_at)||0]));
  return json({ok:true,currentRealm:realm,stations:STATIONS.map(s=>({...s,visitedAt:visited.get(s.id)||0,available:s.realm===realm,visited:visited.has(s.id)})),refiningRecipes:REFINE.map(r=>({...r,stationName:STATIONS.find(s=>s.id===r.station)?.name||r.station}))},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/crafting/station/visit"){
  const body=await request.json().catch(()=>({})),station=STATIONS.find(s=>s.id===String(body.stationId||""));
  if(!station)return json({error:"Choose a known crafting station."},404,headers);
  const realm=await currentRealm(env,user.id);
  if(realm!==station.realm)return json({error:"Travel to "+station.realm+" to access this station.",requiredRealm:station.realm},403,headers);
  const now=Date.now();
  await env.DB.prepare("INSERT INTO v3_crafting_station_visits(user_id,station_id,realm_id,visited_at) VALUES(?,?,?,?) ON CONFLICT(user_id,station_id) DO UPDATE SET realm_id=excluded.realm_id,visited_at=excluded.visited_at").bind(user.id,station.id,station.realm,now).run();
  return json({ok:true,stationId:station.id,realmId:realm,visitedAt:now},201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/crafting/refine"){
  const body=await request.json().catch(()=>({})),recipe=REFINE.find(r=>r.id===String(body.recipeId||"")),requestId=String(body.requestId||"");
  if(!recipe)return json({error:"Unknown refining recipe."},404,headers);
  if(!idPattern.test(requestId))return json({error:"A unique refining request ID is required."},400,headers);
  const priorRefine=async()=>env.DB.prepare("SELECT recipe_id,result_json FROM v3_refining_requests WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
  const replayRefine=prior=>!prior?null:prior.recipe_id!==recipe.id?json({error:"This refining request ID was already used for a different recipe."},409,headers):new Response(prior.result_json,{status:200,headers});
  const prior=replayRefine(await priorRefine());
  if(prior)return prior;
  const realm=await currentRealm(env,user.id);
  if(realm!==recipe.realm)return json({error:"Travel to the correct realm before refining."},403,headers);
  const visited=await env.DB.prepare("SELECT 1 AS ok FROM v3_crafting_station_visits WHERE user_id=? AND station_id=?").bind(user.id,recipe.station).first();
  if(!visited)return json({error:"Visit the required station before refining.",requiredStation:recipe.station},403,headers);
  const rank=await professionRank(env,user.id,recipe.profession);
  if(rank<recipe.rank)return json({error:"Your profession rank is too low.",requiredRank:recipe.rank},403,headers);
  const now=Date.now(),consume=materialParts(recipe.inputs,user.id,now,requestId),resultData={ok:true,requestId,recipeId:recipe.id,output:recipe.output,profession:recipe.profession,xpAwarded:recipe.xp,refinedAt:now};
  let batch;
  try{
   batch=await env.DB.batch([
    env.DB.prepare(consume.sql).bind(...consume.args),
    env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?,?,?,?,? WHERE changes()=? ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,recipe.output.id,recipe.output.grade,recipe.output.quantity,now,consume.expectedChanges),
    env.DB.prepare("INSERT INTO v3_profession_progress(user_id,profession,xp,profession_rank,updated_at) SELECT ?,?,?,?,? WHERE changes()=1 ON CONFLICT(user_id,profession) DO UPDATE SET xp=xp+excluded.xp,profession_rank=MIN(100,1+CAST((xp+excluded.xp)/100 AS INTEGER)),updated_at=excluded.updated_at").bind(user.id,recipe.profession,recipe.xp,Math.min(100,1+Math.floor(((rank-1)*100+recipe.xp)/100)),now),
    env.DB.prepare("INSERT INTO v3_refining_requests(user_id,request_id,recipe_id,result_json,created_at) SELECT ?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,recipe.id,JSON.stringify(resultData),now)
   ]);
  }catch(error){
   const replay=replayRefine(await priorRefine());
   if(replay)return replay;
   throw error;
  }
  if(Number(batch[0]?.meta?.changes)!==consume.expectedChanges){
   const replay=replayRefine(await priorRefine());
   if(replay)return replay;
   return json({error:"You do not have enough matching materials to refine this recipe."},409,headers);
  }
  if(!batch[1]?.meta?.changes||!batch[2]?.meta?.changes||!batch[3]?.meta?.changes)return json({error:"The refining transaction could not be completed. No result was recorded."},500,headers);
  return json(resultData,201,headers);
 }
 if(request.method==="GET"&&path==="/api/v3/crafting/market"){
  const listings=await env.DB.prepare("SELECT id,seller_user_id,material_id,grade,quantity,price_wood,price_stone,price_essence,status,created_at FROM v3_crafting_market_listings WHERE status='open' AND seller_user_id<>? ORDER BY created_at DESC LIMIT 50").bind(user.id).all();
  const mine=await env.DB.prepare("SELECT id,material_id,grade,quantity,price_wood,price_stone,price_essence,status,created_at,buyer_user_id FROM v3_crafting_market_listings WHERE seller_user_id=? ORDER BY created_at DESC LIMIT 50").bind(user.id).all();
  const resources=await env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first();
  return json({ok:true,resources:resources||{wood:0,stone:0,essence:0},listings:listings.results||[],myListings:mine.results||[]},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/crafting/market/list"){
  const body=await request.json().catch(()=>({})),materialId=String(body.materialId||""),grade=String(body.grade||""),quantity=integer(body.quantity,1,100),requestId=String(body.requestId||"");
  const price={wood:integer(body.price?.wood??0,0,10000),stone:integer(body.price?.stone??0,0,10000),essence:integer(body.price?.essence??0,0,10000)};
  if(!idPattern.test(requestId))return json({error:"A unique listing request ID is required so retries cannot escrow materials twice."},400,headers);
  if(!/^[a-z0-9-]{2,40}$/.test(materialId)||!["common","uncommon","rare","epic","legendary","supreme","special"].includes(grade)||!quantity||Object.values(price).some(v=>v===null)||price.wood+price.stone+price.essence<1)return json({error:"Choose a valid material, grade, quantity and non-zero resource price."},400,headers);
  const prior=await env.DB.prepare("SELECT id,material_id,grade,quantity,price_wood,price_stone,price_essence,status FROM v3_crafting_market_listings WHERE seller_user_id=? AND request_key=?").bind(user.id,requestId).first();
  if(prior)return json({ok:true,alreadyListed:true,listing:{id:prior.id,materialId:prior.material_id,grade:prior.grade,quantity:Number(prior.quantity),price:{wood:Number(prior.price_wood),stone:Number(prior.price_stone),essence:Number(prior.price_essence)},status:prior.status}},200,headers);
  const id="market-"+crypto.randomUUID(),now=Date.now();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_gathering_materials SET quantity=quantity-?,updated_at=? WHERE user_id=? AND material_id=? AND grade=? AND quantity>=? AND NOT EXISTS(SELECT 1 FROM v3_crafting_market_listings WHERE seller_user_id=? AND request_key=?)").bind(quantity,now,user.id,materialId,grade,quantity,user.id,requestId),
   env.DB.prepare("INSERT OR IGNORE INTO v3_crafting_market_listings(id,seller_user_id,material_id,grade,quantity,price_wood,price_stone,price_essence,status,created_at,request_key) SELECT ?,?,?,?,?,?,?,?,'open',?,? WHERE changes()=1").bind(id,user.id,materialId,grade,quantity,price.wood,price.stone,price.essence,now,requestId)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes){
   const replay=await env.DB.prepare("SELECT id,material_id,grade,quantity,price_wood,price_stone,price_essence,status FROM v3_crafting_market_listings WHERE seller_user_id=? AND request_key=?").bind(user.id,requestId).first();
   if(replay)return json({ok:true,alreadyListed:true,listing:{id:replay.id,materialId:replay.material_id,grade:replay.grade,quantity:Number(replay.quantity),price:{wood:Number(replay.price_wood),stone:Number(replay.price_stone),essence:Number(replay.price_essence)},status:replay.status}},200,headers);
   return json({error:"You do not have enough of that material to list."},409,headers);
  }
  return json({ok:true,listing:{id,materialId,grade,quantity,price,status:"open"}},201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/crafting/market/buy"){
  const body=await request.json().catch(()=>({})),listingId=String(body.listingId||""),requestId=String(body.requestId||"");
  if(!/^market-[0-9a-f-]{20,60}$/i.test(listingId)||!idPattern.test(requestId))return json({error:"A valid listing and unique purchase request ID are required."},400,headers);
  const priorPurchase=async()=>env.DB.prepare("SELECT listing_id,result_json FROM v3_market_purchase_requests WHERE buyer_user_id=? AND request_id=?").bind(user.id,requestId).first();
  const replayResponse=prior=>!prior?null:prior.listing_id!==listingId?json({error:"This purchase request ID was already used for a different listing."},409,headers):new Response(prior.result_json,{status:200,headers});
  const prior=replayResponse(await priorPurchase());
  if(prior)return prior;
  const listing=await env.DB.prepare("SELECT * FROM v3_crafting_market_listings WHERE id=? AND status='open'").bind(listingId).first();
  if(!listing)return json({error:"This listing is no longer available."},404,headers);
  if(listing.seller_user_id===user.id)return json({error:"You cannot purchase your own listing."},403,headers);
  const now=Date.now(),resultData={ok:true,listingId,buyerUserId:user.id,materialId:listing.material_id,grade:listing.grade,quantity:listing.quantity,purchasedAt:now};
  const resultJson=JSON.stringify(resultData);
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(listing.seller_user_id,now).run();
  let batch;
  try{
   batch=await env.DB.batch([
    env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND EXISTS(SELECT 1 FROM v3_crafting_market_listings WHERE id=? AND status='open') AND NOT EXISTS(SELECT 1 FROM v3_market_purchase_requests WHERE buyer_user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v2_world_resources WHERE user_id=?)").bind(listing.price_wood,listing.price_stone,listing.price_essence,now,user.id,listing.price_wood,listing.price_stone,listing.price_essence,listingId,user.id,requestId,listing.seller_user_id),
    env.DB.prepare("UPDATE v3_crafting_market_listings SET status='completed',buyer_user_id=?,completed_at=? WHERE id=? AND status='open' AND changes()>0").bind(user.id,now,listingId),
    env.DB.prepare("UPDATE v2_world_resources SET wood=wood+?,stone=stone+?,essence=essence+?,updated_at=? WHERE user_id=? AND changes()>0").bind(listing.price_wood,listing.price_stone,listing.price_essence,now,listing.seller_user_id),
    env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?,?,?,?,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,listing.material_id,listing.grade,listing.quantity,now),
    env.DB.prepare("INSERT INTO v3_market_purchase_requests(buyer_user_id,request_id,listing_id,result_json,created_at) SELECT ?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,listingId,resultJson,now)
   ]);
  }catch(error){
   const replay=replayResponse(await priorPurchase());
   if(replay)return replay;
   throw error;
  }
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes){
   const replay=replayResponse(await priorPurchase());
   if(replay)return replay;
   return json({error:!batch[0]?.meta?.changes?"You do not have enough resources to purchase this listing.":"Another player purchased this listing first."},409,headers);
  }
  return json(resultData,201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/crafting/market/cancel"){
  const body=await request.json().catch(()=>({})),listingId=String(body.listingId||"");
  const row=await env.DB.prepare("SELECT material_id,grade,quantity FROM v3_crafting_market_listings WHERE id=? AND seller_user_id=? AND status='open'").bind(listingId,user.id).first();
  if(!row)return json({error:"That open listing does not belong to you."},404,headers);
  const now=Date.now();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_crafting_market_listings SET status='cancelled',completed_at=? WHERE id=? AND seller_user_id=? AND status='open'").bind(now,listingId,user.id),
   env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?,?,?,?,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,row.material_id,row.grade,row.quantity,now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"The listing changed before it could be cancelled."},409,headers);
  return json({ok:true,listingId,status:"cancelled"},200,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}
