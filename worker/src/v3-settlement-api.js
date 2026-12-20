import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const idPattern=/^[A-Za-z0-9_-]{12,80}$/;
const integer=(v,min,max)=>Number.isSafeInteger(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
export const V3_SETTLEMENT_MODULES=Object.freeze([
 {id:"barracks",name:"Barracks",rank:10,wood:30,stone:35,essence:8,description:"Provides quarters and supports the training-hall service."},
 {id:"infirmary",name:"Field Infirmary",rank:10,wood:20,stone:20,essence:15,description:"Provides recovery facilities and the infirmary service."},
 {id:"workshop",name:"Settlement Workshop",rank:15,wood:35,stone:20,essence:15,description:"Supports advanced projects and the trade-office service."},
 {id:"granary",name:"Granary & Stores",rank:10,wood:25,stone:15,essence:5,description:"Improves supply storage and supports the quartermaster service."},
 {id:"watchtower",name:"Watchtower",rank:15,wood:20,stone:35,essence:10,description:"Improves settlement oversight and defence."}
]);
export const V3_SETTLEMENT_DECORATIONS=Object.freeze([
 {id:"branch-banner",name:"Branch Banner",wood:8,stone:2,essence:1},
 {id:"realm-lantern",name:"Realm Lantern",wood:5,stone:4,essence:3},
 {id:"stone-fountain",name:"Stone Fountain",wood:4,stone:18,essence:5},
 {id:"training-dummy",name:"Training Dummy",wood:12,stone:4,essence:0},
 {id:"herb-planter",name:"Herb Planter",wood:8,stone:3,essence:1},
 {id:"trophy-pedestal",name:"Trophy Pedestal",wood:5,stone:12,essence:4}
]);
export const V3_SETTLEMENT_SERVICES=Object.freeze([
 {id:"quartermaster",name:"Quartermaster",module:"granary",rank:10,wood:15,stone:10,essence:2,description:"Collect a small daily wood and stone supply."},
 {id:"training-hall",name:"Training Hall",module:"barracks",rank:15,wood:20,stone:20,essence:8,description:"Earn profession experience once per day."},
 {id:"trade-office",name:"Trade Office",module:"workshop",rank:20,wood:25,stone:15,essence:12,description:"Collect a daily refined essence allowance for crafting and trade."},
 {id:"infirmary",name:"Infirmary Service",module:"infirmary",rank:15,wood:12,stone:15,essence:12,description:"Restore one owned gathering tool once per day."}
]);
export const V3_BRANCH_COMMAND_POSTS=Object.freeze({
 "Terrafort Legion":{id:"terrafort-citadel",name:"Terrafort Citadel",campaign:"light",theme:"terrafort",emblem:"🛡",doctrine:"Fortified land command, logistics and defensive readiness."},
 "Naval Defence":{id:"admiralty-fortress",name:"Admiralty Tidefort",campaign:"light",theme:"naval",emblem:"⚓",doctrine:"Coastal command, fleet coordination and maritime defence."},
 "Aerial Defence":{id:"skywatch-spire",name:"Skywatch Spire",campaign:"light",theme:"aerial",emblem:"🪶",doctrine:"Aerial reconnaissance, air-lane control and rapid response."},
 "Concordant Vanguard Corps":{id:"vanguard-command-keep",name:"Vanguard Command Keep",campaign:"light",theme:"vanguard",emblem:"⚔",doctrine:"Joint-branch command and specialist expedition planning."},
 "Dreadmarch Covenant":{id:"dreadmarch-ironhold",name:"Dreadmarch Ironhold",campaign:"dark",theme:"dreadmarch",emblem:"⚒",doctrine:"Disciplined ground command and controlled territorial pressure."},
 "Abyssal Dominion":{id:"abyssal-throne-fort",name:"Abyssal Throne-Fort",campaign:"dark",theme:"abyssal",emblem:"🌊",doctrine:"Deep-water command, coastal control and patient manoeuvre."},
 "Ebonwing Host":{id:"ebonwing-aerie",name:"Ebonwing Aerie",campaign:"dark",theme:"ebonwing",emblem:"🦅",doctrine:"High-altitude reconnaissance and fast aerial operations."},
 "Eclipse Directorate":{id:"eclipse-observatory",name:"Eclipse Observatory",campaign:"dark",theme:"eclipse",emblem:"☾",doctrine:"Intelligence coordination, strategic research and covert logistics."}
});
const MODULES=V3_SETTLEMENT_MODULES,DECORATIONS=V3_SETTLEMENT_DECORATIONS,SERVICES=V3_SETTLEMENT_SERVICES,POSTS=V3_BRANCH_COMMAND_POSTS;
async function realm(env,userId){const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();return row?.realm_id||"aether";}
async function rank(env,userId){const row=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(userId).first();return getV3RankProgress(row?.xp||0).rank;}
async function ownedPlot(env,userId,plotId){return env.DB.prepare("SELECT plot_id,realm_id FROM v3_housing_plots WHERE user_id=? AND plot_id=?").bind(userId,String(plotId)+":"+userId).first();}
async function requestReplay(env,userId,requestId){const row=await env.DB.prepare("SELECT result_json FROM v3_housing_project_requests WHERE user_id=? AND request_id=?").bind(userId,requestId).first();return row?.result_json||null;}
function costFor(module,level){const factor=Math.max(1,Number(level)||1);return {wood:module.wood*factor,stone:module.stone*factor,essence:module.essence*factor,requiredRank:module.rank+(factor-1)*10};}
export async function handleV3Settlement(request,env,url,user,headers){
 const path=url.pathname;
 const routes=["/api/v3/housing/settlement/state","/api/v3/housing/module/build","/api/v3/housing/decorations/place","/api/v3/housing/decorations/remove","/api/v3/housing/command-post/build","/api/v3/housing/command-post/upgrade","/api/v3/housing/settlement/service/unlock","/api/v3/housing/settlement/service/claim"];
 if(!routes.includes(path))return null;
 if(request.method==="GET"&&path==="/api/v3/housing/settlement/state"){
  const [identity,currentRealm,worldRank,plots,modules,decorations,commandPost,services]=await Promise.all([
   env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first(),realm(env,user.id),rank(env,user.id),
   env.DB.prepare("SELECT plot_id,realm_id,house_level FROM v3_housing_plots WHERE user_id=? ORDER BY claimed_at").bind(user.id).all(),
   env.DB.prepare("SELECT m.plot_id,m.module_id,m.level,m.updated_at FROM v3_housing_modules m JOIN v3_housing_plots p ON p.plot_id=m.plot_id WHERE p.user_id=? ORDER BY m.plot_id,m.module_id").bind(user.id).all(),
   env.DB.prepare("SELECT d.id,d.plot_id,d.decoration_id,d.x,d.y,d.rotation,d.placed_at FROM v3_housing_decorations d JOIN v3_housing_plots p ON p.plot_id=d.plot_id WHERE p.user_id=? ORDER BY d.placed_at").bind(user.id).all(),
   env.DB.prepare("SELECT plot_id,campaign,branch,blueprint_id,level,built_at FROM v3_command_posts WHERE user_id=?").bind(user.id).first(),
   env.DB.prepare("SELECT service_id,unlocked_at FROM v3_settlement_services WHERE user_id=?").bind(user.id).all()
  ]);
  const blueprint=identity?POSTS[identity.branch]||null:null,unlocked=new Set((services.results||[]).map(row=>row.service_id)),moduleSet=new Set((modules.results||[]).map(row=>row.plot_id+":"+row.module_id));
  return json({ok:true,currentRealm,worldRank,identity:identity||null,commandPostBlueprint:blueprint,commandPost:commandPost||null,ownedPlots:plots.results||[],modules:modules.results||[],decorations:decorations.results||[],moduleCatalogue:MODULES,decorationCatalogue:DECORATIONS,services:SERVICES.map(service=>({...service,unlocked:unlocked.has(service.id),moduleBuilt:(modules.results||[]).some(row=>row.module_id===service.module)})),serviceClaims:(services.results||[]),moduleKeys:[...moduleSet]},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/module/build"){
  const body=await request.json().catch(()=>({})),plotId=String(body.plotId||""),module=MODULES.find(item=>item.id===String(body.moduleId||"")),requestId=String(body.requestId||"");
  if(!module||!plotId||!idPattern.test(requestId))return json({error:"Choose a valid plot, module and unique project request ID."},400,headers);
  const prior=await requestReplay(env,user.id,requestId);if(prior)return new Response(prior,{status:200,headers});
  const plot=await ownedPlot(env,user.id,plotId);if(!plot)return json({error:"You do not own that homestead plot."},404,headers);
  if(await realm(env,user.id)!==plot.realm_id)return json({error:"Travel to this homestead's realm before building."},409,headers);
  const existing=await env.DB.prepare("SELECT level FROM v3_housing_modules WHERE plot_id=? AND module_id=?").bind(plot.plot_id,module.id).first(),level=Number(existing?.level)||0;
  if(level>=3)return json({error:"This settlement module is already at its maximum level."},409,headers);
  const cost=costFor(module,level+1),worldRank=await rank(env,user.id);
  if(worldRank<cost.requiredRank)return json({error:"Your world rank is too low for this module upgrade.",requiredRank:cost.requiredRank},403,headers);
  const now=Date.now(),nextLevel=level+1,resultData={ok:true,plotId,moduleId:module.id,level:nextLevel,cost,builtAt:now},instanceId=plot.plot_id;
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_housing_project_requests WHERE user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v3_housing_plots WHERE plot_id=? AND user_id=?) AND COALESCE((SELECT level FROM v3_housing_modules WHERE plot_id=? AND module_id=?),0)=?").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,user.id,requestId,instanceId,user.id,instanceId,module.id,level),
   env.DB.prepare("INSERT INTO v3_housing_modules(plot_id,module_id,level,updated_at) SELECT ?,?,?,? WHERE changes()=1 ON CONFLICT(plot_id,module_id) DO UPDATE SET level=excluded.level,updated_at=excluded.updated_at").bind(instanceId,module.id,nextLevel,now),
   env.DB.prepare("INSERT INTO v3_housing_project_requests(user_id,request_id,plot_id,operation,result_json,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,instanceId,"module:"+module.id,JSON.stringify(resultData),now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"You do not have enough world resources or this project has already been recorded."},409,headers);
  if(!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The module project changed in another session. Refresh and try again."},409,headers);
  return json(resultData,201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/decorations/place"){
  const body=await request.json().catch(()=>({})),plotId=String(body.plotId||""),decoration=DECORATIONS.find(item=>item.id===String(body.decorationId||"")),requestId=String(body.requestId||"");
  const x=integer(body.x,0,100),y=integer(body.y,0,100),rotation=integer(body.rotation??0,0,359);
  if(!decoration||!plotId||!idPattern.test(requestId)||x===null||y===null||rotation===null)return json({error:"Choose a valid decoration, plot, position and project request ID."},400,headers);
  const prior=await requestReplay(env,user.id,requestId);if(prior)return new Response(prior,{status:200,headers});
  const plot=await ownedPlot(env,user.id,plotId);if(!plot)return json({error:"You do not own that homestead plot."},404,headers);
  if(await realm(env,user.id)!==plot.realm_id)return json({error:"Travel to this homestead's realm before decorating."},409,headers);
  const count=await env.DB.prepare("SELECT COUNT(*) AS count FROM v3_housing_decorations WHERE plot_id=?").bind(plot.plot_id).first();
  if(Number(count?.count)>=20)return json({error:"This homestead has reached its 20-decoration placement limit."},409,headers);
  const worldRank=await rank(env,user.id);if(worldRank<10)return json({error:"Reach world rank 10 to place settlement decorations.",requiredRank:10},403,headers);
  const now=Date.now(),id="decor-"+crypto.randomUUID(),resultData={ok:true,id,plotId,decorationId:decoration.id,x,y,rotation,placedAt:now},instanceId=plot.plot_id;
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_housing_project_requests WHERE user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v3_housing_plots WHERE plot_id=? AND user_id=?) AND (SELECT COUNT(*) FROM v3_housing_decorations WHERE plot_id=?)<20").bind(decoration.wood,decoration.stone,decoration.essence,now,user.id,decoration.wood,decoration.stone,decoration.essence,user.id,requestId,instanceId,user.id,instanceId),
   env.DB.prepare("INSERT INTO v3_housing_decorations(id,plot_id,decoration_id,x,y,rotation,placed_at) SELECT ?,?,?,?,?,?,? WHERE changes()=1").bind(id,instanceId,decoration.id,x,y,rotation,now),
   env.DB.prepare("INSERT INTO v3_housing_project_requests(user_id,request_id,plot_id,operation,result_json,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,instanceId,"decoration:"+decoration.id,JSON.stringify(resultData),now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"You do not have enough world resources for this decoration."},409,headers);
  if(!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The decoration placement changed in another session."},409,headers);
  return json(resultData,201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/decorations/remove"){
  const body=await request.json().catch(()=>({})),decorationId=String(body.decorationId||"");
  const result=await env.DB.prepare("DELETE FROM v3_housing_decorations WHERE id=? AND plot_id IN (SELECT plot_id FROM v3_housing_plots WHERE user_id=?)").bind(decorationId,user.id).run();
  if(!result.meta?.changes)return json({error:"That decoration does not belong to one of your homesteads."},404,headers);
  return json({ok:true,decorationId,removed:true,refund:0},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/command-post/build"){
  const body=await request.json().catch(()=>({})),plotId=String(body.plotId||""),requestId=String(body.requestId||"");
  if(!plotId||!idPattern.test(requestId))return json({error:"Choose an owned plot and unique command-post request ID."},400,headers);
  const prior=await requestReplay(env,user.id,requestId);if(prior)return new Response(prior,{status:200,headers});
  const identity=await env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first(),blueprint=identity?POSTS[identity.branch]:null;
  if(!identity||!blueprint||blueprint.campaign!==identity.campaign)return json({error:"Your branch does not have a valid command-post charter."},409,headers);
  const plot=await ownedPlot(env,user.id,plotId);if(!plot)return json({error:"You do not own that homestead plot."},404,headers);
  if(await realm(env,user.id)!==plot.realm_id)return json({error:"Travel to your chosen command-post plot's realm before construction."},409,headers);
  const worldRank=await rank(env,user.id);if(worldRank<10)return json({error:"Reach world rank 10 to establish a command post.",requiredRank:10},403,headers);
  const existing=await env.DB.prepare("SELECT 1 AS ok FROM v3_command_posts WHERE user_id=?").bind(user.id).first();if(existing)return json({error:"Your branch command post has already been established."},409,headers);
  const now=Date.now(),cost={wood:100,stone:100,essence:40,requiredRank:10},resultData={ok:true,blueprintId:blueprint.id,name:blueprint.name,branch:identity.branch,campaign:identity.campaign,plotId,builtAt:now},instanceId=plot.plot_id;
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_command_posts WHERE user_id=?) AND NOT EXISTS(SELECT 1 FROM v3_housing_project_requests WHERE user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v3_housing_plots WHERE plot_id=? AND user_id=?)").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,user.id,user.id,requestId,instanceId,user.id),
   env.DB.prepare("INSERT INTO v3_command_posts(user_id,plot_id,campaign,branch,blueprint_id,level,built_at,updated_at) SELECT ?,?,?,?,?,1,?,? WHERE changes()=1").bind(user.id,instanceId,identity.campaign,identity.branch,blueprint.id,now,now),
   env.DB.prepare("INSERT INTO v3_housing_project_requests(user_id,request_id,plot_id,operation,result_json,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,instanceId,"command-post",JSON.stringify(resultData),now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"You need the required resources and an unclaimed command-post charter."},409,headers);
  if(!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The command post changed in another session."},409,headers);
  return json(resultData,201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/command-post/upgrade"){
  const body=await request.json().catch(()=>({})),requestId=String(body.requestId||"");
  if(!idPattern.test(requestId))return json({error:"A unique command-post project request ID is required."},400,headers);
  const prior=await requestReplay(env,user.id,requestId);if(prior)return new Response(prior,{status:200,headers});
  const post=await env.DB.prepare("SELECT c.plot_id,c.level,p.realm_id FROM v3_command_posts c JOIN v3_housing_plots p ON p.plot_id=c.plot_id WHERE c.user_id=?").bind(user.id).first();
  if(!post)return json({error:"Establish your branch command post before upgrading it."},404,headers);
  if(await realm(env,user.id)!==post.realm_id)return json({error:"Travel to your command post's realm before upgrading."},409,headers);
  const currentLevel=Number(post.level)||1;if(currentLevel>=5)return json({error:"Your command post has reached its maximum level."},409,headers);
  const cost={wood:50*currentLevel,stone:40*currentLevel,essence:20*currentLevel,requiredRank:10+currentLevel*10},worldRank=await rank(env,user.id);
  if(worldRank<cost.requiredRank)return json({error:"Your world rank is too low for this command-post upgrade.",requiredRank:cost.requiredRank},403,headers);
  const now=Date.now(),nextLevel=currentLevel+1,resultData={ok:true,level:nextLevel,cost,upgradedAt:now};
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_housing_project_requests WHERE user_id=? AND request_id=?) AND EXISTS(SELECT 1 FROM v3_command_posts WHERE user_id=? AND level=?)").bind(cost.wood,cost.stone,cost.essence,now,user.id,cost.wood,cost.stone,cost.essence,user.id,requestId,user.id,currentLevel),
   env.DB.prepare("UPDATE v3_command_posts SET level=level+1,updated_at=? WHERE user_id=? AND level=? AND changes()=1").bind(now,user.id,currentLevel),
   env.DB.prepare("INSERT INTO v3_housing_project_requests(user_id,request_id,plot_id,operation,result_json,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,post.plot_id,"command-post-upgrade",JSON.stringify(resultData),now)
  ]);
  if(!batch[0]?.meta?.changes)return json({error:"You do not have the resources or the command post changed before the upgrade."},409,headers);
  if(!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The command-post upgrade changed in another session."},409,headers);
  return json(resultData,201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/settlement/service/unlock"){
  const body=await request.json().catch(()=>({})),service=SERVICES.find(item=>item.id===String(body.serviceId||"")),plotId=String(body.plotId||"");
  if(!service||!plotId)return json({error:"Choose a valid settlement service and homestead."},400,headers);
  const plot=await ownedPlot(env,user.id,plotId);if(!plot)return json({error:"You do not own that homestead plot."},404,headers);
  if(await realm(env,user.id)!==plot.realm_id)return json({error:"Travel to the settlement before unlocking its services."},409,headers);
  const module=await env.DB.prepare("SELECT 1 AS ok FROM v3_housing_modules WHERE plot_id=? AND module_id=?").bind(plot.plot_id,service.module).first();
  if(!module)return json({error:"Build the required "+service.module+" module first."},409,headers);
  const already=await env.DB.prepare("SELECT 1 AS ok FROM v3_settlement_services WHERE user_id=? AND service_id=?").bind(user.id,service.id).first();
  if(already)return json({error:"This settlement service is already unlocked."},409,headers);
  const worldRank=await rank(env,user.id);if(worldRank<service.rank)return json({error:"Your world rank is too low for this service.",requiredRank:service.rank},403,headers);
  const now=Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  const batch=await env.DB.batch([
   env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,essence=essence-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=? AND essence>=? AND NOT EXISTS(SELECT 1 FROM v3_settlement_services WHERE user_id=? AND service_id=?)").bind(service.wood,service.stone,service.essence,now,user.id,service.wood,service.stone,service.essence,user.id,service.id),
   env.DB.prepare("INSERT OR IGNORE INTO v3_settlement_services(user_id,service_id,unlocked_at) SELECT ?,?,? WHERE changes()=1").bind(user.id,service.id,now)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes)return json({error:"You do not have enough resources or the service was already unlocked."},409,headers);
  return json({ok:true,serviceId:service.id,unlockedAt:now},201,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/housing/settlement/service/claim"){
  const body=await request.json().catch(()=>({})),service=SERVICES.find(item=>item.id===String(body.serviceId||""));
  if(!service)return json({error:"Choose a valid settlement service."},400,headers);
  const unlocked=await env.DB.prepare("SELECT 1 AS ok FROM v3_settlement_services WHERE user_id=? AND service_id=?").bind(user.id,service.id).first();
  if(!unlocked)return json({error:"Unlock this settlement service first."},403,headers);
  const day=new Date().toISOString().slice(0,10),prior=await env.DB.prepare("SELECT result_json FROM v3_settlement_service_claims WHERE user_id=? AND service_id=? AND claim_day=?").bind(user.id,service.id,day).first();
  if(prior)return new Response(prior.result_json,{status:200,headers});
  const now=Date.now(),profession=String(body.profession||""),toolId=String(body.toolId||"");
  let operation,operationArgs=[],resultData;
  if(service.id==="quartermaster"){
   operation="UPDATE v2_world_resources SET wood=wood+5,stone=stone+3,updated_at=? WHERE user_id=? AND changes()=1";operationArgs=[now,user.id];resultData={ok:true,serviceId:service.id,wood:5,stone:3,claimedAt:now};
   await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  }else if(service.id==="training-hall"){
   const professions=["Blacksmith","Enchanter","Alchemist","Artificer","Leatherworker","Herbalist","Shipwright","Architect"];if(!professions.includes(profession))return json({error:"Choose one of your eight professions."},400,headers);
   operation="INSERT INTO v3_profession_progress(user_id,profession,xp,profession_rank,updated_at) SELECT ?,?,15,1,? WHERE changes()=1 ON CONFLICT(user_id,profession) DO UPDATE SET xp=xp+15,profession_rank=MIN(100,1+CAST((xp+15)/100 AS INTEGER)),updated_at=excluded.updated_at";operationArgs=[user.id,profession,now];resultData={ok:true,serviceId:service.id,profession,xpAwarded:15,claimedAt:now};
  }else if(service.id==="infirmary"){
   const tool=await env.DB.prepare("SELECT id FROM v3_gathering_tools WHERE user_id=? AND id=?").bind(user.id,toolId).first();if(!tool)return json({error:"Choose one of your owned gathering tools."},404,headers);
   operation="UPDATE v3_gathering_tools SET durability=max_durability WHERE user_id=? AND id=? AND changes()=1";operationArgs=[user.id,toolId];resultData={ok:true,serviceId:service.id,toolId,repaired:true,claimedAt:now};
  }else{
   operation="INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?,'realm-essence','common',1,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+1,updated_at=excluded.updated_at";operationArgs=[user.id,now];resultData={ok:true,serviceId:service.id,materialId:"realm-essence",grade:"common",quantity:1,claimedAt:now};
  }
  const batch=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_settlement_service_claims(user_id,service_id,claim_day,claimed_at,result_json) VALUES(?,?,?,?,?)").bind(user.id,service.id,day,now,JSON.stringify(resultData)),
   env.DB.prepare(operation).bind(...operationArgs)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes)return json({error:"This service could not complete its daily operation."},409,headers);
  return json(resultData,201,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}
