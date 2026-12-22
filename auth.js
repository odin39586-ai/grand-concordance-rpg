/* Grand Concordance account gate. Configure the Worker URL in API_BASE after deployment. */
(() => {
  const API_BASE = location.hostname === 'gc-rpg-dev.grandconcordance.workers.dev' ? location.origin : 'https://gc-rpg.grandconcordance.workers.dev';
  const tokenKey = "gcSessionToken";
  const app = document.querySelector(".app-shell");
  if (!app) return;
  app.hidden = true;
  const style = document.createElement("style");
  style.textContent = `
    #gc-auth{min-height:100vh;display:grid;place-items:center;padding:24px;position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(180deg,#244b78 0%,#18365b 38%,#101e36 72%,#0b1425 100%);color:#e9edf4;font-family:Inter,system-ui,sans-serif}
    #gc-auth:before,#gc-auth:after{content:"";position:absolute;inset:-12%;z-index:-1;pointer-events:none}
    #gc-auth:before{background:radial-gradient(ellipse at 18% 24%,#9dc8ee55 0 7%,transparent 27%),radial-gradient(ellipse at 78% 18%,#f0d69c44 0 5%,transparent 22%),linear-gradient(165deg,transparent 0 48%,#102744 48.2% 61%,transparent 61.2%),linear-gradient(195deg,transparent 0 56%,#0b1a31 56.2% 73%,transparent 73.2%);animation:gc-cinematic-pan 34s ease-in-out infinite alternate}
    #gc-auth:after{background:radial-gradient(ellipse at 52% 60%,#7fb5e322,transparent 40%),linear-gradient(90deg,transparent,#a8c8e10b 48%,transparent);animation:gc-cinematic-light 16s ease-in-out infinite alternate}
    @keyframes gc-cinematic-pan{from{transform:translate3d(-2%,0,0) scale(1)}to{transform:translate3d(2%,-1.5%,0) scale(1.06)}}
    @keyframes gc-cinematic-light{from{opacity:.35;filter:blur(0)}to{opacity:.9;filter:blur(8px)}}
    @media(prefers-reduced-motion:reduce){#gc-auth:before,#gc-auth:after{animation:none}}
    #gc-auth .auth-card{width:min(100%,460px);padding:30px;background:#101d30eF;border:1px solid #8ca9c777;border-radius:14px;box-shadow:0 18px 50px #02071199;backdrop-filter:blur(12px)}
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
  gate.innerHTML = `<svg class="gc-auth-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="gc-auth-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a9c9e5" stop-opacity=".3"/><stop offset="1" stop-color="#18314d" stop-opacity=".05"/></linearGradient>
      <linearGradient id="gc-auth-castle" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d5e4ef" stop-opacity=".68"/><stop offset="1" stop-color="#7899b7" stop-opacity=".25"/></linearGradient>
      <radialGradient id="gc-auth-magic"><stop stop-color="#f5dca3" stop-opacity=".8"/><stop offset="1" stop-color="#f5dca3" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#gc-auth-sky)"/>
    <g class="gc-auth-clouds" fill="#dceafa" opacity=".16"><path d="M-80 240 Q40 150 170 225 Q250 120 350 220 Q470 190 520 270 L-80 300Z"/><path d="M850 190 Q950 105 1060 190 Q1150 90 1260 180 Q1380 130 1510 230 L1510 290 850 270Z"/></g>
    <path d="M0 590 L180 390 320 520 500 330 720 560 930 360 1120 540 1290 390 1440 560 1440 900 0 900Z" fill="#102944" opacity=".48"/>
    <g class="gc-auth-fortress" fill="url(#gc-auth-castle)" opacity=".6">
      <path d="M870 610V430H925V385H960V430H1000V350H1042V430H1095V390H1132V430H1195V610Z"/>
      <path d="M900 430V390H920V430M1005 350V310H1028V350M1100 390V350H1124V390" fill="none" stroke="#e4eef7" stroke-width="8"/>
      <path d="M950 610V520Q1035 435 1120 520V610Z" fill="#18314b" opacity=".7"/>
      <path d="M975 480V452H990V480M1080 480V452H1095V480" fill="#f1d59b" opacity=".55"/>
    </g>
    <g class="gc-auth-dragon" fill="#09192d" opacity=".72">
      <path d="M250 310 Q330 260 410 300 Q465 290 500 250 Q485 320 430 340 Q390 385 315 355 Q280 350 250 310Z"/>
      <path class="gc-auth-wing" d="M355 305 Q310 210 235 185 Q265 265 290 330 Q330 360 355 305Z"/>
      <path d="M420 312 Q500 220 570 220 Q535 280 465 340Z"/>
      <path d="M490 295 L555 270 L525 310Z"/>
      <path d="M285 342 L245 390 L320 370Z"/>
    </g>
    <g class="gc-auth-airship" fill="#d7e6f2" stroke="#172d47" stroke-width="5" opacity=".72">
      <path d="M930 260 Q1030 215 1135 260 L1100 280 H965Z"/>
      <path d="M985 260V205H1080V260M1015 205V180H1050V205" fill="#a9c5dc"/>
      <path d="M1032 180L1050 155L1068 180Z" fill="#d9c18c" stroke="none"/>
      <path d="M955 280L920 300L1115 300L1090 280Z" fill="#516f8e"/>
      <path d="M1038 280V300" stroke="#d9c18c" stroke-width="4"/>
    </g>
    <g class="gc-auth-warship" fill="#152b43" stroke="#b9cfe0" stroke-width="3" opacity=".8">
      <path d="M80 615L335 615L295 655H125Z"/>
      <path d="M195 615V490M260 615V520" fill="none" stroke-width="7"/>
      <path d="M190 500L105 585H190Z" fill="#d9e6ef"/>
      <path d="M205 505L285 585H205Z" fill="#c5d7e7"/>
      <path d="M255 530L310 590H255Z" fill="#d9e6ef"/>
      <path d="M130 655L150 670H280L295 655Z" fill="#b58e61" stroke="none"/>
    </g>
    <g class="gc-auth-soldiers" fill="#0a1c31" opacity=".82">
      <path d="M575 670l12-35 12 35h-7v32h-10v-32zM615 675l10-29 10 29h-6v27h-9v-27zM660 671l12-34 12 34h-7v31h-10v-31z"/>
      <path d="M585 644l-12-18 7-4 14 15M625 650l15-18 6 5-14 19M670 643l-10-20 8-4 12 19" fill="none" stroke="#d9c18c" stroke-width="5"/>
    </g>
    <g class="gc-auth-spell" fill="none" stroke="#f1d59b" stroke-width="5" stroke-linecap="round" opacity=".8">
      <path d="M730 520Q780 430 860 460T980 400"/>
      <path d="M755 540Q820 470 900 500" stroke="#9bc7ef" stroke-width="3"/>
      <circle cx="855" cy="460" r="32" stroke-dasharray="7 12"/>
    </g>
    <g class="gc-auth-glow"><circle cx="720" cy="430" r="170" fill="url(#gc-auth-magic)"/><circle cx="1190" cy="360" r="110" fill="url(#gc-auth-magic)"/></g>
    <g fill="#f4d99c" opacity=".72"><circle class="gc-auth-spark spark-one" cx="650" cy="350" r="4"/><circle class="gc-auth-spark spark-two" cx="760" cy="290" r="3"/><circle class="gc-auth-spark spark-three" cx="1110" cy="460" r="4"/><circle class="gc-auth-spark spark-four" cx="550" cy="500" r="2"/></g>
    <path d="M0 700 Q230 610 430 720 T850 700 T1250 690 T1600 720 V900 H0Z" fill="#0b1a2d" opacity=".82"/>
  </svg><div class="auth-card">
    <div class="eyebrow">THE SEVEN REALMS · ACCOUNT ACCESS</div>
    <div class="fine">A living view of the realms · Your journey begins here</div>
    <h1>The Grand Concordance</h1>
    <p>Sign in to access your Commander profile. New players can create an account using a username, email address, and password.</p>
    <p class="fine">Your email address is your account identifier. No verification emails or confirmation links are sent.</p>
    <div id="gc-auth-fields">
      <label for="gc-username">Username</label><input id="gc-username" autocomplete="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9]+(_[A-Za-z0-9]+)?" placeholder="3–24 letters or numbers; optional underscore"><p class="fine" id="gc-username-help">Use 3–24 letters and numbers, with at most one underscore between characters.</p>
      <label for="gc-email">Email address</label><input id="gc-email" type="text" inputmode="email" autocomplete="email" placeholder="you@example.com">
      <label for="gc-password">Password</label><input id="gc-password" type="password" autocomplete="new-password" minlength="10" placeholder="At least 10 characters">
      <div id="gc-founder-code-wrap" hidden><label for="gc-founder-code">One-time Founder setup code</label><input id="gc-founder-code" type="password" autocomplete="off" maxlength="256" placeholder="Founder setup code"><p class="fine">Required only when creating the protected Founder account. Ordinary players never need this code.</p></div>
    </div>
    <div class="auth-actions"><button id="gc-submit">Create account</button><button class="secondary" id="gc-toggle">I already have an account</button></div>
    <div class="status" id="gc-status" role="status" aria-live="polite"></div>
    <details id="gc-unlock-panel" class="gc-unlock-panel"><summary>Locked out? Request an account unlock</summary><p class="fine">Unlock requests are reviewed by game staff. Never include your password, authenticator code, recovery code or other secret.</p><label for="gc-unlock-identifier">Account email, username or account ID</label><input id="gc-unlock-identifier" autocomplete="username" maxlength="254"><label for="gc-unlock-reason">Why do you need an unlock?</label><textarea id="gc-unlock-reason" rows="3" maxlength="1000" placeholder="Explain what happened (10–1,000 characters)."></textarea><div class="auth-actions"><button class="secondary" id="gc-unlock-submit" type="button">Submit unlock request</button></div><div class="status" id="gc-unlock-status" role="status" aria-live="polite"></div></details>
    <p class="fine">Your password is sent securely to the game service and stored as a salted password hash, never as plain text. Do not reuse a password from another site.</p>
  </div>`;
  document.body.prepend(gate);
  let mode = "register";
  const status = gate.querySelector("#gc-status");
  const submit = gate.querySelector("#gc-submit");
  const toggle = gate.querySelector("#gc-toggle");
  const username = gate.querySelector("#gc-username");
  const email = gate.querySelector("#gc-email");
  email.type = "email"; email.inputMode = "email";
  const password = gate.querySelector("#gc-password");
  const founderCodeWrap = gate.querySelector("#gc-founder-code-wrap");
  const founderCode = gate.querySelector("#gc-founder-code");
  const updateFounderCodeVisibility = () => { const show=mode==="register"&&username.value.trim()==="OJ_Founder"; founderCodeWrap.hidden=!show; if(!show)founderCode.value=""; };
  const setStatus = (message) => { status.textContent = message; };
  const validateUsernameLocally = () => {
    const value = username.value.normalize("NFKC").trim();
    const compact = value.toLowerCase().replace(/[^a-z0-9]/g, "");
    const reserved = ["founder","admin","administrator","staff","moderator","support"];
    const founderException = value === "OJ_Founder" &&
      email.value.trim().toLowerCase() === "odin39586@gmail.com";
    const valid = /^[A-Za-z0-9]+(?:_[A-Za-z0-9]+)?$/.test(value) &&
      value.length >= 3 && value.length <= 24 &&
      (founderException || !reserved.some(term => compact.includes(term)));
    const help = gate.querySelector("#gc-username-help");
    if (help) help.textContent = valid
      ? "Username format looks good. Availability is confirmed securely when you create the account."
      : "Use 3–24 letters and numbers, at most one underscore between characters, and no staff or founder terms.";
    return valid;
  };
  username.addEventListener("blur", () => { if (mode === "register" && username.value.trim()) validateUsernameLocally(); });
  username.addEventListener("input", updateFounderCodeVisibility);
  email.addEventListener("input", updateFounderCodeVisibility);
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
      if (authSeasonTimer) clearTimeout(authSeasonTimer);
      gate.remove();
      app.hidden = false;
      window.dispatchEvent(new Event("gc-authenticated"));
    } catch (error) {
      localStorage.removeItem(tokenKey);
      setStatus(error.message);
    }
  };
  let authSeasonTimer = null;
  const updateAuthSeasonalTheme = () => {
    const utcNow = new Date();
    gate.dataset.season = ["winter","winter","spring","spring","spring","summer","summer","summer","autumn","autumn","autumn","winter"][utcNow.getUTCMonth()];
    gate.dataset.seasonal = String(utcNow.getUTCDate() >= 16);
  };
  const scheduleAuthSeasonalRefresh = () => {
    if (!gate.isConnected) return;
    if (authSeasonTimer) clearTimeout(authSeasonTimer);
    const now = new Date();
    const nextUtcMidnight = Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1,0,0,5);
    authSeasonTimer = setTimeout(() => { if (!gate.isConnected) return; updateAuthSeasonalTheme(); scheduleAuthSeasonalRefresh(); },Math.max(1000,nextUtcMidnight-Date.now()));
  };
  updateAuthSeasonalTheme();
  scheduleAuthSeasonalRefresh();
  document.addEventListener("visibilitychange",() => { if (!document.hidden && gate.isConnected) { updateAuthSeasonalTheme(); scheduleAuthSeasonalRefresh(); } });
  const savedToken = localStorage.getItem(tokenKey);
  if (savedToken) enterGame(savedToken);
  toggle.addEventListener("click", () => {
    mode = mode === "register" ? "login" : "register";
    submit.textContent = mode === "register" ? "Create account" : "Sign in";
    toggle.textContent = mode === "register" ? "I already have an account" : "Create a new account";
    username.closest("label")?.remove();
    username.style.display = mode === "register" ? "" : "none";
    username.previousElementSibling.style.display = mode === "register" ? "" : "none";
    email.previousElementSibling.textContent = mode === "register" ? "Email address" : "Email, username or account ID";
    email.type = mode === "register" ? "email" : "text";
    email.inputMode = mode === "register" ? "email" : "text";
    email.placeholder = mode === "register" ? "you@example.com" : "Enter your email, username or account ID";
    password.autocomplete = mode === "register" ? "new-password" : "current-password";
    updateFounderCodeVisibility();
    setStatus("");
  });
  const unlockSubmit=gate.querySelector("#gc-unlock-submit");
  unlockSubmit?.addEventListener("click",async()=>{
    const identifier=String(gate.querySelector("#gc-unlock-identifier")?.value||"").trim();
    const reason=String(gate.querySelector("#gc-unlock-reason")?.value||"").trim();
    const feedback=gate.querySelector("#gc-unlock-status");
    if(identifier.length<3||reason.length<10){feedback.textContent="Enter your account identifier and a reason of at least 10 characters.";return}
    unlockSubmit.disabled=true;feedback.textContent="Submitting your request for staff review…";
    try{const result=await request("/api/account/unlock-request",{identifier,reason});feedback.textContent=result.message||"Your unlock request has been submitted for staff review.";gate.querySelector("#gc-unlock-reason").value="";}
    catch(error){feedback.textContent=error.message||"The unlock request could not be submitted."}
    finally{unlockSubmit.disabled=false}
  });
  submit.addEventListener("click", async () => {
    const mail = email.value.trim();
    const pass = password.value;
    if (!mail || !pass || (mode === "register" && !username.value.trim())) return setStatus("Please complete all required fields.");
    if (mode === "register" && !validateUsernameLocally()) return setStatus("Please choose a username that follows the displayed rules.");
    if (mode === "register" && pass.length < 10) return setStatus("Use a password with at least 10 characters.");
    submit.disabled = true;
    setStatus("Connecting to the account service…");
    try {
      const data = await request(mode === "register" ? "/api/register" : "/api/login",
        mode === "register" ? {username:username.value.trim(),email:mail,password:pass,...(username.value.trim()==="OJ_Founder"?{founderBootstrapCode:founderCode.value}:{})} : {identity:mail,password:pass});
      await enterGame(data.token);
    } catch (error) {
      setStatus(error.message + " If the service has not been deployed yet, the administrator must finish the Cloudflare setup.");
      if(error.status===429||/temporarily locked|five unsuccessful/i.test(error.message||"")){
        const panel=gate.querySelector("#gc-unlock-panel"),field=gate.querySelector("#gc-unlock-identifier");
        if(panel)panel.open=true;if(field)field.value=mail;
      }
    } finally { submit.disabled = false; }
  });
})();