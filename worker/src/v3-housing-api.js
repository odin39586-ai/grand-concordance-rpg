import { V3_HOUSING_PLOTS, validateV3HousingClaim, calculateV3FarmYield, getV3HouseUpgradeCost, getV3FarmUpgradeCost } from "./v3-housing.js";
import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
async function currentRealm(env,userId){const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();return row?.realm_id||"aether";}
async function worldRank(env,userId){const row=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(userId).first();return getV3RankProgress(row?.xp||0).rank;}
export async function handleV3Housing(request,env,url,user,headers){
 if(!["/api/v3/housing/state","/api/v3/housing/claim","/api/v3/housing/farm/collect","/api/v3/housing/upgrade","/api/v3/housing/farm/upgrade"].includes(url.pathname))return null;
 if(request.method==="GET"&&url.pathname==="/api/v3/housing/state"){
  const [realmId,rank,owned,resources]=await Promise.all([
   currentRealm(env,user.id),worldRank(env,user.id),
   env.DB.prepare("SELECT p.plot_id,p.realm_id,p.house_id,p.house_level,p.claimed_at,f.level,f.stored_yield,f.last_collected_at,f.updated_at FROM v3_housing_plots p LEFT JOIN v3_farm_state f ON f.plot_id=p.plot_id WHERE p.user_id=? ORDER BY p.claimed_at").bind(user.id).all(),
   env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first()
  ]);
  const now=Date.now();
  const ownedPlots=(owned.results||[]).map(row=>{
   const elapsed=Math.max(0,Math.min(24*3600000,now-Number(row.last_collected_at||now)));
   const projected=calculateV3FarmYield({level:row.level,elapsedMs:elapsed,storageRemaining:Math.max(0,100-Number(row.stored_yield||0))});
   return {...row,id:String(row.house_id||"").replace(/-homestead$/,""),instanceId:row.plot_id,projectedYield:projected,houseUpgradeCost:getV3HouseUpgradeCost(row.house_level),farmUpgradeCost:getV3FarmUpgradeCost(row.level)};
  });
  const ownedIds=ownedPlots.map(item=>item.id);
  return json({ok:true,currentRealm:realmId,worldRank:rank,resources:resources||{wood:0,stone:0,essence:0},ownedPlots,availablePlots:V3_HOUSING_PLOTS.filter(plot=>plot.realm===realmId).map(plot=>({...plot,...validateV3HousingClaim({plotId:plot.id,realmId,worldRank:rank,ownedPlots:ownedIds})}))},200,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/housing/claim"){
  const body=await request.json().catch(()=>({}));
  const plotId=String(body?.plotId||"");
  const realmId=await currentRealm(env,user.id),rank=await worldRank(env,user.id);
  const owned=await env.DB.prepare("SELECT plot_id FROM v3_housing_plots WHERE user_id=?").bind(user.id).all();
  const validation=validateV3HousingClaim({plotId,realmId,worldRank:rank,ownedPlots:(owned.results||[]).map(row=>row.plot_id)});
  if(!validation.ok)return json({error:validation.error,requiredRank:validation.requiredRank||null},409,headers);
  const now=Date.now(),plot=validation.plot,houseId=plot.id+"-homestead",instanceId=plot.id+":"+user.id;
  const result=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_housing_plots(plot_id,user_id,realm_id,house_id,claimed_at) VALUES(?,?,?,?,?)").bind(instanceId,user.id,plot.realm,houseId,now),
   env.DB.prepare("INSERT OR IGNORE INTO v3_farm_state(plot_id,level,stored_yield,last_collected_at,updated_at) SELECT ?,1,0,?,? WHERE changes()=1").bind(instanceId,now,now)
  ]);
  if(!result[0]?.meta?.changes)return json({error:"This plot is already owned or was claimed in another session."},409,headers);
  return json({ok:true,plot:{id:plot.id,realm:plot.realm,houseId,claimedAt:now},farm:{level:1,storedYield:0}},201,headers);
 }
 if(request.method==="POST"&&(url.pathname==="/api/v3/housing/upgrade"||url.pathname==="/api/v3/housing/farm/upgrade")){
  const operation=url.pathname.endsWith("/farm/upgrade")?"farm-upgrade":"house-upgrade";
  const body=await request.json().catch(()=>({}));
  const plotId=String(body?.plotId||""),requestId=String(body?.requestId||"");
  if(!plotId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"A valid plot and unique project request ID are required."},400,headers);
  const prior=await env.DB.prepare("SELECT result_json FROM v3_housing_project_requests WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
  if(prior)return json(JSON.parse(prior.result_json),200,headers);
  const instanceId=plotId+":"+user.id;
  const row=await env.DB.prepare("SELECT p.realm_id,p.house_level,f.level AS farm_level FROM v3_housing_plots p JOIN v3_farm_state f ON f.plot_id=p.plot_id WHERE p.user_id=? AND p.plot_id=?").bind(user.id,instanceId).first();
  if(!row)return json({error:"You do not own that homestead plot."},404,headers);
  const realm=await currentRealm(env,user.id);
  if(realm!==row.realm_id)return json({error:"Travel to this homestead's realm before starting an upgrade."},409,headers);
  const rank=await worldRank(env,user.id);
  const currentLevel=operation==="farm-upgrade"?Number(row.farm_level)||1:Number(row.house_level)||1;
  const cost=operation==="farm-upgrade"?getV3FarmUpgradeCost(currentLevel):getV3HouseUpgradeCost(currentLevel);
  if(!cost)return json({error:"This homestead feature has reached its maximum level."},409,headers);
  if(rank<cost.requiredRank)return json({error:"Your world rank is too low for this upgrade.",requiredRank:cost.requiredRank},403,headers);
  const now=Date.now(),nextLevel=currentLevel+1;
  const updateSql=operation==="farm-upgrade"
   ?"UPDATE v3_farm_state SET level=level+1,updated_at=? WHERE plot_id=? AND level=? AND changes()>0"
   :"UPDATE v3_housing_plots SET house_level=house_level+1 WHERE user_id=? AND plot_id=? AND house_level=? AND changes()>0";
  const updateArgs=operation==="farm-upgrade"?[now,instanceId,currentLevel]:[user.id,instanceId,currentLevel];
  const resultData={ok:true,operation,plotId,level:nextLevel,cost,upgradedAt:now};
  const resultJson=JSON.stringify(resultData);
  const batch=await env.DB.batch([
   env.DB.prepare(operation==="farm-upgrade"?"UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_housing_project_requests WHERE user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v3_farm_state WHERE plot_id=? AND level=?)":"UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_housing_project_requests WHERE user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v3_housing_plots WHERE user_id=? AND plot_id=? AND house_level=?)").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,user.id,requestId,...(operation==="farm-upgrade"?[instanceId,currentLevel]:[user.id,instanceId,currentLevel])),
   env.DB.prepare(updateSql).bind(...updateArgs),
   env.DB.prepare("INSERT INTO v3_housing_project_requests(user_id,request_id,plot_id,operation,result_json,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,instanceId,operation,resultJson,now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"You do not have enough world resources for this upgrade."},409,headers);
  if(!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The homestead changed in another session. Refresh and try again."},409,headers);
  return json(resultData,201,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/housing/farm/collect"){
  const body=await request.json().catch(()=>({}));
  const plotId=String(body?.plotId||"");
  const row=await env.DB.prepare("SELECT f.plot_id,f.level,f.stored_yield,f.last_collected_at FROM v3_farm_state f JOIN v3_housing_plots p ON p.plot_id=f.plot_id WHERE p.user_id=? AND p.house_id=?").bind(user.id,plotId+"-homestead").first();
  if(!row)return json({error:"You do not own that farm plot."},404,headers);
  const now=Date.now(),elapsed=Math.max(0,Math.min(24*3600000,now-Number(row.last_collected_at||now)));
  const produced=calculateV3FarmYield({level:row.level,elapsedMs:elapsed,storageRemaining:Math.max(0,100-Number(row.stored_yield||0))});
  const total=Number(row.stored_yield||0)+produced;
  if(total<1)return json({error:"Your farm has no produce ready to collect yet."},409,headers);
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v3_farm_state SET stored_yield=0,last_collected_at=?,updated_at=? WHERE plot_id=? AND last_collected_at=? AND stored_yield=? AND EXISTS(SELECT 1 FROM v3_housing_plots WHERE plot_id=? AND user_id=?)").bind(now,now,row.plot_id,row.last_collected_at,row.stored_yield,row.plot_id,user.id),
   env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?,'farm-produce','common',?,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,total,now)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes)return json({error:"The farm collection changed in another session. Refresh and try again."},409,headers);
  const material=await env.DB.prepare("SELECT quantity FROM v3_gathering_materials WHERE user_id=? AND material_id='farm-produce' AND grade='common'").bind(user.id).first();
  return json({ok:true,plotId,produced,storedCollected:Number(row.stored_yield||0),totalCollected:total,inventoryQuantity:Number(material?.quantity)||total,collectedAt:now},200,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}
