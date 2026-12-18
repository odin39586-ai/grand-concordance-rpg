import { getV3RankProgress } from "./v3-ranks.js";
import { V2_WORLD_MISSIONS } from "./v2-world.js";
import { V3_CAMPAIGN_REALMS,getV3CampaignChapter } from "./v3-campaigns.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
export async function handleV3Campaigns(request,env,url,user,headers){
 if(url.pathname!=="/api/v3/campaigns")return null;
 if(request.method!=="GET")return json({error:"Method not allowed."},405,headers);
 const identity=await env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
 if(!identity)return json({error:"Choose your campaign and branch before viewing campaign orders."},409,headers);
 const world=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first();
 const rank=getV3RankProgress(world?.xp||0);
 const branchProgress=await env.DB.prepare("SELECT xp,branch_rank FROM v3_branch_progress WHERE user_id=? AND branch=?").bind(user.id,identity.branch).first();
 const claims=await env.DB.prepare("SELECT mission_id FROM v3_campaign_mission_claims WHERE user_id=? AND campaign=?").bind(user.id,identity.campaign).all();
 const claimed=new Set((claims.results||[]).map(row=>String(row.mission_id||"")));
 let previousChapterComplete=true;
 const chapters=V3_CAMPAIGN_REALMS.map(realm=>{
  const missionIds=Object.entries(V2_WORLD_MISSIONS).filter(([,mission])=>mission.realm===realm.id).map(([id,mission])=>mission.id||id).sort();
  const completedMissions=missionIds.filter(id=>claimed.has(id)).length;
  const completed=missionIds.length>0&&completedMissions>=missionIds.length;
  const chapter=getV3CampaignChapter({campaign:identity.campaign,branch:identity.branch,realmId:realm.id,rank:rank.rank,difficulty:rank.tier});
  const rankUnlocked=Number(rank.rank)>=Number(realm.minRank),unlocked=rankUnlocked&&previousChapterComplete;
  const nextMissionId=missionIds.find(id=>!claimed.has(id))||null;
  const nextMission=nextMissionId?V2_WORLD_MISSIONS[nextMissionId]:null;
  const unlockReason=[!rankUnlocked?"Requires World Rank "+realm.minRank+".":"",!previousChapterComplete?"Complete the previous realm chapter first.":""].filter(Boolean).join(" ");
  previousChapterComplete=completed;
  return {...chapter,unlocked,unlockReason,nextMissionId,nextMissionRank:Number(nextMission?.minRank||realm.minRank),completedMissions,totalMissions:missionIds.length,completed};
 });
 return json({campaign:{campaign:identity.campaign,branch:identity.branch,worldRank:rank.rank,worldXp:rank.xp,rankTier:rank.tier,branchProgress:{xp:Number(branchProgress?.xp||0),rank:Number(branchProgress?.branch_rank||1)},chapters,completedChapters:chapters.filter(chapter=>chapter.completed).length,totalChapters:chapters.length}},200,headers);
}
