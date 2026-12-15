// Server-only skill-point awards for milestones whose proof is stored by trusted game systems.
export function buildV3AcademyAwardStatements(DB,{userId,attemptId,submittedAt,now=Date.now()}={}) {
  if(!userId||!attemptId||!Number.isFinite(Number(submittedAt)))return [];
  const claimId="academy-graduation:"+String(userId);
  return [
    DB.prepare("INSERT OR IGNORE INTO v3_skill_wallets(user_id,personal_points,world_points,updated_at) VALUES(?,0,0,?)").bind(userId,now),
    DB.prepare("INSERT OR IGNORE INTO v3_skill_point_claims(id,user_id,point_pool,milestone,source_id,points,created_at) SELECT ?,?,'personal','academyMilestone','academy-graduation',1,? WHERE EXISTS(SELECT 1 FROM v2_exam_attempts WHERE id=? AND user_id=? AND submitted_at=? AND passed=1 AND exam_type='academy')").bind(claimId,userId,now,attemptId,userId,submittedAt),
    DB.prepare("UPDATE v3_skill_wallets SET personal_points=personal_points+1,updated_at=? WHERE user_id=? AND changes()=1").bind(now,userId)
  ];
}
