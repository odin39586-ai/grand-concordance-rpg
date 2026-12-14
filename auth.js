/* Grand Concordance account gate. Configure the Worker URL in API_BASE after deployment. */
(() => {
  const API_BASE = location.hostname === 'gc-rpg-dev.grandconcordance.workers.dev' ? location.origin : 'https://gc-rpg.grandconcordance.workers.dev';
  const tokenKey = "gcSessionToken";
  const app = document.querySelector(".app-shell");
  if (!app) return;
  app.hidden = true;
  const style = document.createElement("style");
  style.textContent = `
    #gc-auth{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 0%,#293b56,#0b1220 65%);color:#e9edf4;font-family:Inter,system-ui,sans-serif}
    #gc-auth .auth-card{width:min(100%,460px);padding:30px;background:#121e30;border:1px solid #66583f;border-radius:14px;box-shadow:0 18px 50px #02071188}
    #gc-auth h1{font:600 25px Georgia,serif;color:#f0d69c;margin:8px 0}
    #gc-auth p{color:#aab8c8;line-height:1.6;font-size:13px}
    #gc-auth label{display:block;color:#c8d2df;font-size:12px;margin:14px 0 6px}
    #gc-auth input{width:100%;padding:12px;border:1px solid #35465c;border-radius:7px;background:#0c1726;color:white;box-sizing:border-box}
    #gc-auth button{padding:11px 15px;border:0;border-radius:7px;background:#d9b875;color:#17202d;font-weight:700;cursor:pointer}
    #gc-auth .auth-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
    #gc-auth .secondary{background:#26384e;color:#e9edf4}
    #gc-auth .status{min-height:22px;color:#f0d69c;font-size:12px;margin-top:14px}
    #gc-auth .eyebrow{letter-spacing:.18em;color:#91a5bb;font-size:10px}
    #gc-auth .fine{font-size:11px;color:#8294aa}
  `;
  document.head.appendChild(style);
  const gate = document.createElement("section");
  gate.id = "gc-auth";
  gate.innerHTML = `<div class="auth-card">
    <div class="eyebrow">THE SEVEN REALMS · ACCOUNT ACCESS</div>
    <h1>The Grand Concordance</h1>
    <p>Sign in to access your Commander profile. New players can create an account using a username, email address, and password.</p>
    <div id="gc-auth-fields">
      <label for="gc-username">Username</label><input id="gc-username" autocomplete="username" maxlength="24" placeholder="Choose a username">
      <label for="gc-email">Email address</label><input id="gc-email" type="email" autocomplete="email" placeholder="you@example.com">
      <label for="gc-password">Password</label><input id="gc-password" type="password" autocomplete="current-password" minlength="10" placeholder="At least 10 characters">
    </div>
    <div class="auth-actions"><button id="gc-submit">Create account</button><button class="secondary" id="gc-toggle">I already have an account</button></div>
    <div class="status" id="gc-status" role="status" aria-live="polite"></div>
    <p class="fine">Your password is sent securely to the game service and stored as a salted password hash, never as plain text. Do not reuse a password from another site.</p>
  </div>`;
  document.body.prepend(gate);
  let mode = "register";
  const status = gate.querySelector("#gc-status");
  const submit = gate.querySelector("#gc-submit");
  const toggle = gate.querySelector("#gc-toggle");
  const username = gate.querySelector("#gc-username");
  const email = gate.querySelector("#gc-email");
  const password = gate.querySelector("#gc-password");
  const setStatus = (message) => { status.textContent = message; };
  const request = async (path, body, token) => {
    const response = await fetch(API_BASE + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type":"application/json", ...(token ? {Authorization:"Bearer "+token} : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "The account service could not complete that request.");
    return data;
  };
  const enterGame = async (token) => {
    try {
      await request("/api/me", null, token);
      localStorage.setItem(tokenKey, token);
      gate.remove();
      app.hidden = false;
      window.dispatchEvent(new Event("gc-authenticated"));
    } catch (error) {
      localStorage.removeItem(tokenKey);
      setStatus(error.message);
    }
  };
  const savedToken = localStorage.getItem(tokenKey);
  if (savedToken) enterGame(savedToken);
  toggle.addEventListener("click", () => {
    mode = mode === "register" ? "login" : "register";
    submit.textContent = mode === "register" ? "Create account" : "Sign in";
    toggle.textContent = mode === "register" ? "I already have an account" : "Create a new account";
    username.closest("label")?.remove();
    username.style.display = mode === "register" ? "" : "none";
    username.previousElementSibling.style.display = mode === "register" ? "" : "none";
    email.previousElementSibling.textContent = "Email address";
    password.autocomplete = mode === "register" ? "new-password" : "current-password";
    setStatus("");
  });
  submit.addEventListener("click", async () => {
    const mail = email.value.trim();
    const pass = password.value;
    if (!mail || !pass || (mode === "register" && !username.value.trim())) return setStatus("Please complete all required fields.");
    if (mode === "register" && pass.length < 10) return setStatus("Use a password with at least 10 characters.");
    submit.disabled = true;
    setStatus("Connecting to the account service…");
    try {
      const data = await request(mode === "register" ? "/api/register" : "/api/login",
        mode === "register" ? {username:username.value.trim(),email:mail,password:pass} : {email:mail,password:pass});
      await enterGame(data.token);
    } catch (error) {
      setStatus(error.message + " If the service has not been deployed yet, the administrator must finish the Cloudflare setup.");
    } finally { submit.disabled = false; }
  });
})();