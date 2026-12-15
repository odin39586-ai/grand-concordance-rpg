import { V3_HOUSING_PLOTS, validateV3HousingClaim, calculateV3FarmYield } from "./v3-housing.js";
import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
async function currentRealm(env,userId){const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();return row?.realm_id||"aether";}
async function worldRank(env,userId){const row=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(userId).first();return getV3RankProgress(row?.xp||0).rank;}
export async function handleV3Housing(request,env,url,user,headers){
 if(url.pathname!=="/api/v3/housing/state"&&url.pathname!=="/api/v3/housing/claim"&&url.pathname!=="/api/v3/housing/farm/collect")return null;
 if(request.method==="GET"&&url.pathname==="/api/v3/housing/state"){
  const [realmId,rank,owned]=await Promise.all([
   currentRealm(env,user.id),worldRank(env,user.id),
   env.DB.prepare("SELECT p.plot_id,p.realm_id,p.house_id,p.claimed_at,f.level,f.stored_yield,f.last_collected_at,f.updated_at FROM v3_housing_plots p LEFT JOIN v3_farm_state f ON f.plot_id=p.plot_id WHERE p.user_id=? ORDER BY p.claimed_at").bind(user.id).all()
  ]);
  const now=Date.now();
  const ownedPlots=(owned.results||[]).map(row=>{
   const elapsed=Math.max(0,Math.min(24*3600000,now-Number(row.last_collected_at||now)));
   const projected=calculateV3FarmYield({level:row.level,elapsedMs:elapsed,storageRemaining:Math.max(0,100-Number(row.stored_yield||0))});
   return {...row,id:String(row.house_id||"").replace(/-homestead$/,""),instanceId:row.plot_id,projectedYield:projected};
  });
  const ownedIds=ownedPlots.map(item=>item.id);
  return json({ok:true,currentRealm:realmId,worldRank:rank,ownedPlots,availablePlots:V3_HOUSING_PLOTS.filter(plot=>plot.realm===realmId).map(plot=>({...plot,...validateV3HousingClaim({plotId:plot.id,realmId,worldRank:rank,ownedPlots:ownedIds})}))},200,headers);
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
