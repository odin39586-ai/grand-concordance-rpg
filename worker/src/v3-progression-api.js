import { getV3RankProgress, createV3SpecialistOffer, resolveV3SpecialistOffer, V3_RANK_REWARDS } from "./v3-ranks.js";

const json = (data, status, headers) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});

export async function handleV3Progression(request, env, url, user, headers) {
  if ((url.pathname === "/api/v3/progression" && request.method === "GET") || (url.pathname === "/api/v3/progression/rewards/claim" && request.method === "POST")) {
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

    await env.DB.prepare(
      "INSERT OR IGNORE INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at) VALUES(?,?,0,1,?)"
    ).bind(user.id, identity.branch, now).run();

    let offer = await env.DB.prepare(
      "SELECT campaign,branch,offered_at,expires_at,status,accepted_at FROM v3_specialist_offers WHERE user_id=?"
    ).bind(user.id).first();

    // The Light specialist is fully named in the approved specification.
    // The Dark specialist remains gated until its distinct branch identity is approved.
    if (!offer && progress.rank >= 47 && identity.campaign === "light") {
      const created = createV3SpecialistOffer({
        worldRank: 47,
        campaign: "light",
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
      }, now).status
    } : {
      status: identity.campaign === "dark" && progress.rank >= 47 ? "design-pending" : "unavailable",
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
          xp: Number(branchProgress?.xp || 0),
          rank: Number(branchProgress?.branch_rank || 1)
        },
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

    const update = await env.DB.prepare(
      "UPDATE v3_specialist_offers SET status='accepted',accepted_at=? WHERE user_id=? AND status='offered' AND expires_at>?"
    ).bind(now, user.id, now).run();
    if (!update.meta?.changes) return json({ error: "The offer changed in another session. Refresh your progression." }, 409, headers);
    return json({ ok: true, status: "accepted", branch: offer.branch, acceptedAt: now }, 200, headers);
  }

  return null;
}
