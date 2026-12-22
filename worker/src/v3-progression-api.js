import { getV3RankProgress, createV3SpecialistOffer, resolveV3SpecialistOffer, V3_RANK_REWARDS, V3_DARK_SPECIALIST_BRANCH, V3_LIGHT_SPECIALIST_BRANCH, V3_SPECIALIST_BRANCH_LORE, V3_SPECIALIST_UNLOCK_WORLD_RANK, getV3BranchRankProgress, getV3BranchAchievements } from "./v3-ranks.js";
import { gradeV3BranchExam, getV3BranchExamPublic, getV3BranchPromotionReward, gradeV3SpecialistExam, getV3SpecialistExamPublic } from "./v3-branch-exams.js";

const json = (data, status, headers) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});

export async function handleV3Progression(request, env, url, user, headers) {
  if ((url.pathname === "/api/v3/progression" && request.method === "GET") || (url.pathname === "/api/v3/progression/rewards/claim" && request.method === "POST") || (url.pathname === "/api/v3/progression/branch-exam" && request.method === "POST")) {
    const identity = await env.DB.prepare(
      "SELECT campaign,branch FROM v3_player_identity WHERE user_id=?"
    ).bind(user.id).first();
    if (!identity) return json({ error: "Choose a campaign and branch before viewing progression." }, 409, headers);

    const world = await env.DB.prepare(
      "SELECT xp FROM v2_world_progress WHERE user_id=?"
    ).bind(user.id).first();
    const progress = getV3RankProgress(world?.xp || 0);
    const now = Date.now();
    if(url.pathname==="/api/v3/progression/rewards/claim"){
      let body;try{body=await request.json();}catch{return json({error:"Invalid rank reward request."},400,headers);}
      const rank=Math.floor(Number(body?.rank));
      const reward=V3_RANK_REWARDS.find(item=>item.rank===rank);
      if(!reward)return json({error:"That rank has no milestone reward."},400,headers);
      if(progress.rank<rank)return json({error:"Reach the required world rank before claiming this reward."},403,headers);
      await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
      const results=await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO v3_rank_reward_claims(user_id,rank,claimed_at) VALUES(?,?,?)").bind(user.id,rank,now),
        env.DB.prepare("UPDATE v2_world_resources SET wood=MIN(10000,wood+?),stone=MIN(10000,stone+?),essence=MIN(10000,essence+?),updated_at=? WHERE user_id=? AND changes()=1").bind(reward.wood,reward.stone,reward.essence,now,user.id)
      ]);
      if(!results?.[0]?.meta?.changes)return json({error:"This rank milestone reward has already been claimed."},409,headers);
      return json({ok:true,claimed:true,reward,worldRank:progress.rank},200,headers);
    }
    if(url.pathname==="/api/v3/progression/branch-exam"){
      await env.DB.prepare("INSERT OR IGNORE INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,0,1,?)").bind(user.id,identity.branch,now).run();
      const current=await env.DB.prepare("SELECT xp,branch_rank FROM v3_branch_progress WHERE user_id=? AND branch=?").bind(user.id,identity.branch).first();
      const currentRank=Number(current?.branch_rank||1),nextRank=currentRank+1,requiredXp=nextRank*500;
      if(nextRank>100)return json({error:"Your branch has reached its maximum rank."},409,headers);
      const examBody=await request.json().catch(()=>null);
      if(Number(examBody?.targetRank)!==nextRank)return json({error:"This examination belongs to a different branch-rank promotion. Refresh your Career record."},409,headers);
      if(Number(current?.xp||0)<requiredXp)return json({error:"Earn "+requiredXp+" branch XP before attempting the next branch promotion."},403,headers);
      const graded=gradeV3BranchExam(identity.branch,examBody?.answers,nextRank);
      if(!graded.ok)return json({error:graded.error},400,headers);
      if(!graded.passed){await env.DB.prepare("INSERT INTO v3_branch_exam_attempts(user_id,branch,target_rank,score,total,passed,attempted_at) VALUES(?,?,?,?,?,0,?)").bind(user.id,identity.branch,nextRank,graded.correct,graded.total,now).run();return json({ok:true,passed:false,score:graded.correct,total:graded.total,required:4,message:"The branch examination was not passed. Review your doctrine and try again.",branchRank:currentRank},200,headers);}
      const reward=getV3BranchPromotionReward(identity.branch,nextRank);
      if(!reward)return json({error:"No approved promotion reward exists for this branch."},409,headers);
      await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
      const promotion=await env.DB.batch([
        env.DB.prepare("UPDATE v3_branch_progress SET branch_rank=?,updated_at=? WHERE user_id=? AND branch=? AND branch_rank=? AND xp>=?").bind(nextRank,now,user.id,identity.branch,currentRank,requiredXp),
        env.DB.prepare("UPDATE v2_world_resources SET wood=MIN(10000,wood+?),stone=MIN(10000,stone+?),essence=MIN(10000,essence+?),updated_at=? WHERE user_id=? AND changes()=1").bind(reward.wood,reward.stone,reward.essence,now,user.id)
      ]);
      if(!promotion?.[0]?.meta?.changes)return json({error:"Your branch record changed during the examination. Refresh and try again."},409,headers);
      await env.DB.prepare("INSERT INTO v3_branch_exam_attempts(user_id,branch,target_rank,score,total,passed,attempted_at) VALUES(?,?,?,?,?,1,?)").bind(user.id,identity.branch,nextRank,graded.correct,graded.total,now).run();
      return json({ok:true,passed:true,score:graded.correct,total:graded.total,branch:identity.branch,branchRank:nextRank,reward,message:"Branch promotion approved. Your new rank and branch supplies are now recorded."},200,headers);
    }

    await env.DB.prepare(
      "INSERT OR IGNORE INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,0,1,?)"
    ).bind(user.id, identity.branch, now).run();

    let offer = await env.DB.prepare(
      "SELECT campaign,branch,offered_at,expires_at,status,accepted_at FROM v3_specialist_offers WHERE user_id=?"
    ).bind(user.id).first();

    // Each campaign receives its own specialist branch at World Rank 47.
    if (!offer && progress.rank >= V3_SPECIALIST_UNLOCK_WORLD_RANK) {
      const created = createV3SpecialistOffer({
        worldRank: V3_SPECIALIST_UNLOCK_WORLD_RANK,
        campaign: identity.campaign,
        offeredAt: now
      });
      if (created) {
        await env.DB.prepare(
          "INSERT OR IGNORE INTO v3_specialist_offers(user_id,campaign,branch,offered_at,expires_at,status) VALUES(?,?,?,?,?,'offered')"
        ).bind(user.id, created.campaign, created.branch, created.offeredAt, created.expiresAt).run();
        offer = await env.DB.prepare(
          "SELECT campaign,branch,offered_at,expires_at,status,accepted_at FROM v3_specialist_offers WHERE user_id=?"
        ).bind(user.id).first();
      }
    }

    const claimedRewards=await env.DB.prepare("SELECT rank FROM v3_rank_reward_claims WHERE user_id=?").bind(user.id).all();
    const claimedRanks=new Set((claimedRewards.results||[]).map(row=>Number(row.rank)));
    const rankRewards=V3_RANK_REWARDS.map(reward=>({...reward,claimed:claimedRanks.has(reward.rank),claimable:progress.rank>=reward.rank&&!claimedRanks.has(reward.rank)}));
    const branchProgress = await env.DB.prepare(
      "SELECT branch,xp,branch_rank,updated_at FROM v3_branch_progress WHERE user_id=? AND branch=?"
    ).bind(user.id, identity.branch).first();
    const branchXp=Number(branchProgress?.xp||0),branchRank=Number(branchProgress?.branch_rank||1),nextBranchRank=branchRank+1,branchExamQuestions=getV3BranchExamPublic(identity.branch,nextBranchRank);
    const branchRankProgress=getV3BranchRankProgress(identity.branch,branchRank),branchAchievements=getV3BranchAchievements(identity.branch,branchRank);
    const branchExam={available:branchExamQuestions.length===5,eligible:branchExamQuestions.length===5&&nextBranchRank<=100&&branchXp>=nextBranchRank*500,currentRank:branchRank,nextRank:nextBranchRank,branchXp,requiredXp:nextBranchRank*500,questions:branchXp>=nextBranchRank*500?branchExamQuestions:[]};
    const examHistory=await env.DB.prepare("SELECT target_rank,score,total,passed,attempted_at FROM v3_branch_exam_attempts WHERE user_id=? AND branch=? ORDER BY attempted_at DESC LIMIT 10").bind(user.id,identity.branch).all();
    const branchExamAttempts=(examHistory.results||[]).map(row=>({targetRank:Number(row.target_rank),score:Number(row.score),total:Number(row.total),passed:row.passed===1||row.passed===true,attemptedAt:Number(row.attempted_at)}));

    const specialist = offer ? {
      ...resolveV3SpecialistOffer({
        campaign: offer.campaign,
        branch: offer.branch,
        offeredAt: Number(offer.offered_at),
        expiresAt: Number(offer.expires_at),
        acceptedAt: offer.accepted_at == null ? null : Number(offer.accepted_at),
        locked: offer.status === "locked"
      }, now),
      campaign: offer.campaign,
      branch: offer.branch,
      offeredAt: Number(offer.offered_at),
      status: offer.status === "accepted" ? "accepted" : resolveV3SpecialistOffer({
        expiresAt: Number(offer.expires_at),
        acceptedAt: offer.accepted_at,
        locked: offer.status === "locked"
      }, now).status,
      examRequired: true,
      lore: V3_SPECIALIST_BRANCH_LORE[offer.branch] || null,
      questions: offer.status === "offered" ? getV3SpecialistExamPublic(offer.branch) : []
    } : {
      status: "unavailable",
      eligible: false
    };

    // Expiry is a durable account decision, not merely a display state.
    // Persist it on read so a player cannot retain an expired offer by avoiding
    // the accept endpoint or refreshing from another device.
    if (offer?.status === "offered" && specialist.status === "locked") {
      await env.DB.prepare(
        "UPDATE v3_specialist_offers SET status='locked' WHERE user_id=? AND status='offered' AND expires_at<=?"
      ).bind(user.id, now).run();
    }

    return json({
      progression: {
        campaign: identity.campaign,
        selectedBranch: identity.branch,
        world: progress,
        branchProgress: {
          name: identity.branch,
          xp: branchXp,
          rank: branchRank,
          title: branchRankProgress.title,
          nextTitle: branchRankProgress.nextTitle,
          nextRank: branchRankProgress.nextRank,
          progressPercent: branchRankProgress.progressPercent,
          achievements: branchAchievements
        },
        branchExam,
        branchExamAttempts,
        specialist,
        rankRewards
      }
    }, 200, headers);
  }

  if (url.pathname === "/api/v3/progression/specialist/accept" && request.method === "POST") {
    const identity = await env.DB.prepare(
      "SELECT campaign,branch FROM v3_player_identity WHERE user_id=?"
    ).bind(user.id).first();
    if (!identity) return json({ error: "Choose a campaign and branch first." }, 409, headers);

    const offer = await env.DB.prepare(
      "SELECT campaign,branch,offered_at,expires_at,status,accepted_at FROM v3_specialist_offers WHERE user_id=?"
    ).bind(user.id).first();
    if (!offer || offer.campaign !== identity.campaign) {
      return json({ error: "There is no active specialist offer for this campaign." }, 409, headers);
    }
    if (offer.status === "accepted") return json({ ok: true, status: "accepted", branch: offer.branch }, 200, headers);

    const now = Date.now();
    const state = resolveV3SpecialistOffer({
      expiresAt: Number(offer.expires_at),
      acceptedAt: offer.accepted_at,
      locked: offer.status === "locked"
    }, now);
    if (!state.eligible || state.status !== "offered") {
      await env.DB.prepare(
        "UPDATE v3_specialist_offers SET status='locked' WHERE user_id=? AND status='offered' AND expires_at<=?"
      ).bind(user.id, now).run();
      return json({ error: "This specialist offer has expired and is locked until account reset.", status: "locked" }, 409, headers);
    }

    const examBody=await request.json().catch(()=>null);
    const expectedSpecialist=identity.campaign==="light"?V3_LIGHT_SPECIALIST_BRANCH:V3_DARK_SPECIALIST_BRANCH;
    if(offer.branch!==expectedSpecialist)return json({error:"This specialist offer does not match the approved campaign commission."},409,headers);
    const exam=gradeV3SpecialistExam(examBody?.answers,offer.branch);
    if(!exam.ok)return json({error:exam.error},400,headers);
    if(!exam.passed)return json({ok:true,passed:false,score:exam.correct,total:exam.total,required:4,status:"offered",message:"The specialist examination was not passed. Review your doctrine and try again."},200,headers);
    const update = await env.DB.prepare(
      "UPDATE v3_specialist_offers SET status='accepted',accepted_at=? WHERE user_id=? AND status='offered' AND expires_at>?"
    ).bind(now, user.id, now).run();
    if (!update.meta?.changes) return json({ error: "The offer changed in another session. Refresh your progression." }, 409, headers);
    return json({ ok: true, passed:true, score:exam.correct, total:exam.total, status: "accepted", branch: offer.branch, acceptedAt: now }, 200, headers);
  }

  return null;
}
