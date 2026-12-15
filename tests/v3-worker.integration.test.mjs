import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.V3_WORKER_URL || "http://127.0.0.1:8787";
const unique = "v3int" + Date.now().toString(36);
const email = unique + "@example.test";
const password = "V3IntegrationPassword!42";
let token = "";

async function api(path, {method="GET",body,auth=true}={}) {
  const headers = {"content-type":"application/json"};
  if (auth && token) headers.authorization = "Bearer " + token;
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(()=>({}));
  return {status:response.status,data};
}

test("local Worker supports secure registration, one-time campaign choice, onboarding progression and reset", async () => {
  const health = await api("/api/health",{auth:false});
  assert.equal(health.status,200);
  assert.equal(health.data.ok,true);

  const invalid = await api("/api/register",{method:"POST",auth:false,body:{username:unique+"-bad",email:"invalid-"+email,password}});
  assert.equal(invalid.status,400);

  const registered = await api("/api/register",{method:"POST",auth:false,body:{username:unique,email,password}});
  assert.equal(registered.status,201);
  assert.ok(registered.data.token);
  token = registered.data.token;

  const me = await api("/api/me");
  assert.equal(me.status,200);
  assert.equal(me.data.user.username,unique);

  const initialIdentity = await api("/api/v3/identity");
  assert.equal(initialIdentity.status,200);
  assert.equal(initialIdentity.data.identity.selected,false);

  const invalidBranch = await api("/api/v3/identity/selection",{method:"POST",body:{campaign:"dark",branch:"Terrafort Legion"}});
  assert.equal(invalidBranch.status,400);

  const selected = await api("/api/v3/identity/selection",{method:"POST",body:{campaign:"dark",branch:"Dreadmarch Covenant"}});
  assert.equal(selected.status,201);
  assert.equal(selected.data.identity.campaign,"dark");
  assert.equal(selected.data.identity.branch,"Dreadmarch Covenant");

  const duplicateSelection = await api("/api/v3/identity/selection",{method:"POST",body:{campaign:"light",branch:"Naval Defence"}});
  assert.equal(duplicateSelection.status,409);

  for (const stage of ["welcome-letter","commander-tour","academy"]) {
    const result = await api("/api/v3/identity/stage",{method:"POST",body:{stage}});
    assert.equal(result.status,200);
    assert.equal(result.data.identity.stage,stage);
  }
  const backwards = await api("/api/v3/identity/stage",{method:"POST",body:{stage:"welcome-letter"}});
  assert.equal(backwards.status,409);

  const save = await api("/api/save",{method:"PUT",body:{save:{character:{name:"Integration Test"},presentation:{sound:true}}}});
  assert.equal(save.status,200);
  const beforeReset = await api("/api/save");
  assert.equal(beforeReset.status,200);
  assert.equal(beforeReset.data.save.character.name,"Integration Test");

  const reset = await api("/api/account/reset",{method:"POST",body:{}});
  assert.equal(reset.status,200);
  assert.equal(reset.data.characterCreationRequired,true);

  const afterResetIdentity = await api("/api/v3/identity");
  assert.equal(afterResetIdentity.status,200);
  assert.equal(afterResetIdentity.data.identity.selected,false);
  const afterResetSave = await api("/api/save");
  assert.equal(afterResetSave.status,200);
  assert.equal(afterResetSave.data.save,null);

  const stillSignedIn = await api("/api/me");
  assert.equal(stillSignedIn.status,200);
  assert.equal(stillSignedIn.data.user.username,unique);
});

test("local Worker enforces case-insensitive username uniqueness without email verification delivery", async () => {
  const duplicate = await api("/api/register",{method:"POST",auth:false,body:{username:unique.toUpperCase(),email:"other-"+email,password}});
  assert.equal(duplicate.status,409);

  const removedVerificationRoute = await api("/api/v3/identity/founder-verification/start",{method:"POST",auth:false,body:{email:"odin39586@gmail.com"}});
  assert.equal(removedVerificationRoute.status,404);

  const secondSignup = await api("/api/register",{method:"POST",auth:false,body:{username:unique+"alt",email:"alt-"+email,password}});
  assert.equal(secondSignup.status,201);
  assert.ok(secondSignup.data.token);

  const founder = await api("/api/register",{method:"POST",auth:false,body:{username:"OJ_Founder",email:"odin39586@gmail.com",password}});
  assert.equal(founder.status,201);
  const playerToken=secondSignup.data.token;
  token=founder.data.token;

  const emailBan = await api("/api/admin/email-ban",{method:"POST",body:{email:"alt-"+email,reason:"Repeated account abuse"}});
  assert.equal(emailBan.status,200);
  assert.equal(emailBan.data.accountsAffected,1);

  token=playerToken;
  const blockedSession = await api("/api/me");
  assert.equal(blockedSession.status,401);

  const blockedLogin = await api("/api/login",{method:"POST",auth:false,body:{email:"alt-"+email,password}});
  assert.equal(blockedLogin.status,403);

  const blockedRegistration = await api("/api/register",{method:"POST",auth:false,body:{username:unique+"third",email:"alt-"+email,password}});
  assert.equal(blockedRegistration.status,403);

  token=founder.data.token;
  const unban = await api("/api/admin/email-unban",{method:"POST",body:{email:"alt-"+email}});
  assert.equal(unban.status,200);

  const allowedLogin = await api("/api/login",{method:"POST",auth:false,body:{email:"alt-"+email,password}});
  assert.equal(allowedLogin.status,200);
  assert.ok(allowedLogin.data.token);
});
