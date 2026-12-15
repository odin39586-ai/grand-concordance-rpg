import test from "node:test";
import assert from "node:assert/strict";
import { canApproveEvidence, canAccessEvidenceCase, ROLE_GROUPS, ROLE_LABELS, canManageRole, canAssignRole, branchOf, rank, readBearerToken, watchRemainingMs, evidenceReviewStatus, canViewPlayerReports, canUpdatePlayerReport, isFounderIdentity, canRequestTermination, canDecidePersonnelCase, canResolveFlaggedEvidence, staffBadgeStatus } from "../worker/src/staff-system.js";

test("all requested staff ranks are present and uniquely labelled", () => {
  assert.equal(ROLE_GROUPS.moderation.length, 7);
  assert.equal(ROLE_GROUPS.administration.length, 7);
  assert.deepEqual(ROLE_GROUPS.executive, [
    "chief_executive_moderator",
    "chief_executive_administrator",
    "chief_executive_of_staff",
    "head_of_game_direction",
    "founder"
  ]);
  for (const role of [...ROLE_GROUPS.moderation, ...ROLE_GROUPS.administration, ...ROLE_GROUPS.executive]) {
    assert.ok(ROLE_LABELS[role], `Missing label for ${role}`);
  }
});

test("Chief Executive of Staff can appoint only the two branch executives", () => {
  assert.equal(canManageRole("chief_executive_of_staff", "chief_executive_moderator"), true);
  assert.equal(canManageRole("chief_executive_of_staff", "chief_executive_administrator"), true);
  assert.equal(canManageRole("chief_executive_of_staff", "head_of_game_direction"), false);
  assert.equal(canManageRole("chief_executive_of_staff", "moderation_head"), false);
  assert.equal(canManageRole("chief_executive_of_staff", "founder"), false);
});

test("Head of Game Direction manages every lower position but not itself or Founder", () => {
  for (const role of [...ROLE_GROUPS.moderation, ...ROLE_GROUPS.administration, "chief_executive_moderator", "chief_executive_administrator", "chief_executive_of_staff"]) {
    assert.equal(canManageRole("head_of_game_direction", role), true, role);
  }
  assert.equal(canManageRole("head_of_game_direction", "head_of_game_direction"), false);
  assert.equal(canManageRole("head_of_game_direction", "founder"), false);
});

test("branch heads appoint within their own branch only", () => {
  assert.equal(canManageRole("moderation_head", "moderator"), true);
  assert.equal(canManageRole("moderation_head", "administration_head"), false);
  assert.equal(canManageRole("administration_head", "administrator"), true);
  assert.equal(canManageRole("administration_head", "moderation_head"), false);
});

test("branch and rank helpers preserve separate branch ladders", () => {
  assert.equal(branchOf("senior_moderator"), "moderation");
  assert.equal(branchOf("senior_administrator"), "administration");
  assert.equal(branchOf("founder"), "executive");
  assert.ok(rank("moderation_head") > rank("moderator"));
  assert.ok(rank("administration_head") > rank("administrator"));
});

test("staff authentication correctly extracts bearer tokens", () => {
  const request = value => new Request("https://example.test/api/staff/me", {
    headers: value === null ? {} : { Authorization: value }
  });
  assert.equal(readBearerToken(request("Bearer abc123")), "abc123");
  assert.equal(readBearerToken(request("bearer   token-value  ")), "token-value");
  assert.equal(readBearerToken(request(null)), "");
  assert.equal(readBearerToken(request("Basic abc123")), "");
  assert.equal(readBearerToken(request("Bearer token value")), "");
  assert.equal(readBearerToken(request("Bearer")), "");
});


test("Founder is reserved for the configured Founder account and cannot be appointed", () => {
  assert.equal(canManageRole("founder", "founder"), true);
  assert.equal(canAssignRole("founder", "founder"), false);
  assert.equal(canAssignRole("head_of_game_direction", "founder"), false);
  assert.equal(canAssignRole("founder", "head_of_game_direction"), true);
});

test("Surveillance Watch remains restrictive while off duty and pauses only its timer", () => {
  const now = 100000;
  assert.equal(watchRemainingMs(null, now), 0);
  assert.equal(watchRemainingMs({ remaining_ms: 30000, started_at: 80000, paused: 0 }, now), 10000);
  assert.equal(watchRemainingMs({ remaining_ms: 30000, started_at: 80000, paused: 1 }, now), 30000);
  assert.equal(watchRemainingMs({ remaining_ms: 30000, started_at: 80000, paused: 0 }, 120000), 0);
});


test("punishment logs flag missing evidence for executive review", () => {
  for (const action of ["warn","kick","timeout","timeban","ban","staff_suspension","staff_termination","staff_termination_request"]) {
    assert.equal(evidenceReviewStatus(action,""),"missing_evidence");
    assert.equal(evidenceReviewStatus(action,"case-file-123"),"pending");
  }
  assert.equal(evidenceReviewStatus("staff_role_assigned",""),"pending");
  assert.equal(evidenceReviewStatus("surveillance_watch",""),"pending");
});


test("player report permissions remain within Moderation and executive oversight", () => {
  assert.equal(canViewPlayerReports("moderator"), true);
  assert.equal(canViewPlayerReports("moderation_head"), true);
  assert.equal(canViewPlayerReports("administrator"), false);
  assert.equal(canViewPlayerReports("chief_executive_moderator"), true);
  assert.equal(canViewPlayerReports("chief_executive_administrator"), true);
  assert.equal(canUpdatePlayerReport("trainee_moderator","in_review"), false);
  assert.equal(canUpdatePlayerReport("moderator","in_review"), true);
  assert.equal(canUpdatePlayerReport("moderator","resolved"), false);
  assert.equal(canUpdatePlayerReport("moderation_supervisor","resolved"), true);
});


test("only Founder and Head of Game Direction can resolve flagged evidence", () => {
  assert.equal(canResolveFlaggedEvidence("founder"),true);
  assert.equal(canResolveFlaggedEvidence("head_of_game_direction"),true);
  assert.equal(canResolveFlaggedEvidence("chief_executive_of_staff"),false);
  assert.equal(canResolveFlaggedEvidence("chief_executive_moderator"),false);
  assert.equal(canResolveFlaggedEvidence("chief_executive_administrator"),false);
});

test("only the exact Founder username and configured email receive the protected Founder identity", () => {
  assert.equal(isFounderIdentity({username:"OJ_Founder",email:"founder@example.test"},"Founder@example.test"),true);
  assert.equal(isFounderIdentity({username:"OrdinaryPlayer",email:"founder@example.test"},"Founder@example.test"),false);
  assert.equal(isFounderIdentity({username:"OJ_Founder",email:"other@example.test"},"Founder@example.test"),false);
  assert.equal(isFounderIdentity({username:"OJ_Founder",email:"founder@example.test"},""),false);
  assert.equal(isFounderIdentity({},"founder@example.test"),false);
});

test("termination requests are limited to lower-ranked staff in the same operational branch", () => {
  assert.equal(canRequestTermination("moderation_supervisor","moderator"),true);
  assert.equal(canRequestTermination("moderation_supervisor","trainee_moderator"),true);
  assert.equal(canRequestTermination("moderation_supervisor","moderation_head"),false);
  assert.equal(canRequestTermination("moderation_supervisor","administrator"),false);
  assert.equal(canRequestTermination("moderator","trainee_moderator"),false);
  assert.equal(canRequestTermination("chief_executive_moderator","moderation_head"),false);
});

test("personnel termination decisions follow executive branch boundaries", () => {
  assert.equal(canDecidePersonnelCase("chief_executive_moderator","moderation"),true);
  assert.equal(canDecidePersonnelCase("chief_executive_moderator","administration"),false);
  assert.equal(canDecidePersonnelCase("chief_executive_administrator","administration"),true);
  assert.equal(canDecidePersonnelCase("chief_executive_administrator","moderation"),false);
  for (const role of ["chief_executive_of_staff","head_of_game_direction","founder"]) {
    assert.equal(canDecidePersonnelCase(role,"moderation"),true);
    assert.equal(canDecidePersonnelCase(role,"administration"),true);
  }
  assert.equal(canDecidePersonnelCase("moderation_head","moderation"),false);
});


test("evidence approval is restricted to the three designated senior roles", () => {
  for (const role of ["chief_executive_of_staff","head_of_game_direction","founder"]) assert.equal(canApproveEvidence(role),true);
  for (const role of ["chief_executive_administrator","chief_executive_moderator","moderation_head","administration_head","moderator"]) assert.equal(canApproveEvidence(role),false);
});

test("evidence access is scoped to the requester, the relevant branch executives, or same-branch supervisors", () => {
  const c={requested_by:"requester",branch:"moderation"};
  assert.equal(canAccessEvidenceCase("moderator","requester",c),true);
  assert.equal(canAccessEvidenceCase("chief_executive_moderator","reviewer",c),true);
  assert.equal(canAccessEvidenceCase("chief_executive_administrator","reviewer",c),false);
  assert.equal(canAccessEvidenceCase("moderation_supervisor","supervisor",c),true);
  assert.equal(canAccessEvidenceCase("administration_supervisor","other",c),false);
});


test("staff badge is hidden during an active investigation leave and restored after expiry",async()=>{
  const fakeEnv=(leave,assignedRole)=>({
    ADMIN_EMAIL:"founder@example.test",
    DB:{
      prepare(sql){
        const result={
          run:async()=>({meta:{changes:1}}),
          first:async()=>{
            if(sql.includes("SELECT ends_at FROM staff_member_leaves"))return leave;
            if(sql.includes("SELECT id FROM staff_member_leaves"))return null;
            if(sql.includes("SELECT role FROM staff_positions"))return assignedRole?{role:assignedRole}:null;
            if(sql.includes("SELECT role FROM user_roles"))return null;
            return null;
          }
        };
        return {run:result.run,bind(){return result}};
      }
    }
  });
  const user={id:"staff-member",email:"staff@example.test"};
  const endsAt=Date.now()+86400000;
  const active=await staffBadgeStatus(user,fakeEnv({ends_at:endsAt},"moderator"));
  assert.deepEqual(active,{role:null,onLeave:true,leaveEndsAt:endsAt});
  assert.ok(active.leaveEndsAt>Date.now());
  const expired=await staffBadgeStatus(user,fakeEnv(null,"moderator"));
  assert.deepEqual(expired,{role:"moderator",onLeave:false,leaveEndsAt:null});
});
