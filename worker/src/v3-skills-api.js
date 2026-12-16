import { V3_UNLOCKABLE_MOVE_CATALOG, getV3BaseMoves, validateV3SkillUnlock } from "./v3-skills.js";
import { V3_CHARACTER_TYPES, V3_TYPE_MATCHUPS, getV3SpeciesTyping } from "./v3-affinities.js";
import { getV3SpeciesFamily, getV3LineageId } from "./v3-equipment.js";

const json = (data,status,headers) => new Response(JSON.stringify(data),{
  status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}
});
const parseJson = value => { try { return JSON.parse(value||"{}"); } catch { return {}; } };

async function loadCharacter(env,userId,slot) {
  const row=await env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(userId,slot).first();
  return row ? parseJson(row.character_json) : null;
}

export async function handleV3Skills(request,env,url,user,headers) {
  if(url.pathname==="/api/v3/skills"&&request.method==="GET") {
    const slot=Number(url.searchParams.get("slot")||1);
    if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
    const character=await loadCharacter(env,user.id,slot);
    if(!character)return json({error:"That character slot does not exist."},404,headers);
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v3_skill_wallets(user_id,personal_points,world_points,updated_at) VALUES(?,0,0,?)").bind(user.id,now).run();
    const [wallet,personal,world]=await Promise.all([
      env.DB.prepare("SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?").bind(user.id).first(),
      env.DB.prepare("SELECT skill_id,unlocked_at FROM v3_character_skill_unlocks WHERE user_id=? AND slot=? ORDER BY unlocked_at,skill_id").bind(user.id,slot).all(),
      env.DB.prepare("SELECT skill_id,unlocked_at FROM v3_world_skill_unlocks WHERE user_id=? ORDER BY unlocked_at,skill_id").bind(user.id).all()
    ]);
    const family=getV3SpeciesFamily(character);
    const lineageId=getV3LineageId(character);
    const baseMoves=getV3BaseMoves({speciesFamily:family,lineage:lineageId});
    const typing=getV3SpeciesTyping(family);
    return json({ok:true,slot,speciesFamily:family,lineageId,baseMoves,typing,
      typingDisciplines:V3_CHARACTER_TYPES,typingMatchups:V3_TYPE_MATCHUPS,
      wallet:{personalPoints:Number(wallet?.personal_points)||0,worldPoints:Number(wallet?.world_points)||0},
      personalUnlocks:personal.results||[],worldUnlocks:world.results||[],catalogue:V3_UNLOCKABLE_MOVE_CATALOG},200,headers);
  }
  if(url.pathname==="/api/v3/skills/unlock"&&request.method==="POST") {
    const body=await request.json().catch(()=>({}));
    const moveId=String(body?.skillId||"").slice(0,80);
    const move=V3_UNLOCKABLE_MOVE_CATALOG.find(entry=>entry.id===moveId);
    if(!move)return json({error:"Unknown skill."},400,headers);
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v3_skill_wallets(user_id,personal_points,world_points,updated_at) VALUES(?,0,0,?)").bind(user.id,now).run();
    let slot=null,characterMoves=[],unlockedMoves=[],pool="world",lineageId=null;
    if(!move.world) {
      slot=Number(body?.slot||1);
      if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
      const character=await loadCharacter(env,user.id,slot);
      if(!character)return json({error:"That character slot does not exist."},404,headers);
      lineageId=getV3LineageId(character);
      characterMoves=getV3BaseMoves({speciesFamily:getV3SpeciesFamily(character),lineage:lineageId});
      const current=await env.DB.prepare("SELECT skill_id FROM v3_character_skill_unlocks WHERE user_id=? AND slot=?").bind(user.id,slot).all();
      unlockedMoves=(current.results||[]).map(row=>row.skill_id);
      pool="personal";
    } else {
      const current=await env.DB.prepare("SELECT skill_id FROM v3_world_skill_unlocks WHERE user_id=?").bind(user.id).all();
      unlockedMoves=(current.results||[]).map(row=>row.skill_id);
    }
    const wallet=await env.DB.prepare("SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?").bind(user.id).first();
    const points=Number(pool==="personal"?wallet?.personal_points:wallet?.world_points)||0;
    const validation=validateV3SkillUnlock({moveId,availablePoints:points,unlockedMoves,characterMoves,lineage:lineageId||"human-hybrid"});
    if(!validation.ok)return json({error:validation.error,cost:validation.cost||move.cost},409,headers);
    const column=pool==="personal"?"personal_points":"world_points";
    const insertStatement=pool==="personal"
      ? env.DB.prepare("INSERT INTO v3_character_skill_unlocks(user_id,slot,skill_id,unlocked_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_skill_wallets WHERE user_id=? AND personal_points>=?) AND NOT EXISTS(SELECT 1 FROM v3_character_skill_unlocks WHERE user_id=? AND slot=? AND skill_id=?)").bind(user.id,slot,moveId,now,user.id,move.cost,user.id,slot,moveId)
      : env.DB.prepare("INSERT INTO v3_world_skill_unlocks(user_id,skill_id,unlocked_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM v3_skill_wallets WHERE user_id=? AND world_points>=?) AND NOT EXISTS(SELECT 1 FROM v3_world_skill_unlocks WHERE user_id=? AND skill_id=?)").bind(user.id,moveId,now,user.id,move.cost,user.id,moveId);
    const settlement=await env.DB.batch([
      insertStatement,
      env.DB.prepare("UPDATE v3_skill_wallets SET "+column+"="+column+"-?,updated_at=? WHERE user_id=? AND "+column+">=? AND changes()=1").bind(move.cost,now,user.id,move.cost)
    ]);
    if(!settlement[0]?.meta?.changes||!settlement[1]?.meta?.changes)
      return json({error:"The skill was already unlocked or the point balance changed. Refresh and try again."},409,headers);
    const latest=await env.DB.prepare("SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?").bind(user.id).first();
    return json({ok:true,unlocked:moveId,pool,slot,wallet:{
      personalPoints:Number(latest?.personal_points)||0,worldPoints:Number(latest?.world_points)||0
    }},200,headers);
  }
  if(url.pathname==="/api/v3/battle-reports"&&request.method==="GET") {
    const limit=Math.max(1,Math.min(30,Number(url.searchParams.get("limit"))||10));
    const before=Number(url.searchParams.get("before")||0);
    const rows=await env.DB.prepare("SELECT report_id,report_json,created_at FROM v3_battle_reports WHERE user_id=? AND (?=0 OR created_at<?) ORDER BY created_at DESC LIMIT ?")
      .bind(user.id,before,before,limit).all();
    return json({ok:true,reports:(rows.results||[]).map(row=>({reportId:row.report_id,createdAt:Number(row.created_at),report:parseJson(row.report_json)}))},200,headers);
  }
  return null;
}
