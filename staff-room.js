(() => {
  const API = location.hostname.endsWith(".workers.dev") ? location.origin : "https://gc-rpg.grandconcordance.workers.dev";
  const token = () => localStorage.getItem("gcSessionToken") || "";
  let accessCode = "";
  let current = null;
  let channel = "world";
  let chatPoll = null;
  const style = document.createElement("style");
  style.textContent = `
    .gc-staff-overlay{position:fixed;inset:0;z-index:9999;background:radial-gradient(ellipse at 50% -20%,#263b55,#08111d 70%);color:#e9edf4;font:14px Inter,system-ui,sans-serif;overflow:auto;padding:clamp(12px,3vw,32px)}
    .gc-staff-shell{max-width:1280px;margin:auto;border:1px solid #8d7548;border-radius:16px;background:#0c1725ee;box-shadow:0 24px 80px #000b;min-height:calc(100vh - 64px);padding:22px}
    .gc-staff-top{display:flex;justify-content:space-between;gap:16px;align-items:center;border-bottom:1px solid #34465b;padding-bottom:18px}
    .gc-staff-kicker{font-size:10px;letter-spacing:.2em;color:#d4b477}.gc-staff-shell h2{font:600 28px Georgia,serif;color:#f0d69c;margin:5px 0}.gc-staff-shell h3{font:600 17px Georgia,serif;color:#f0d69c;margin:0 0 12px}
    .gc-staff-muted{color:#9aadc1;font-size:12px;line-height:1.5}.gc-staff-actions,.gc-staff-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
    .gc-staff-shell button,.gc-staff-shell input,.gc-staff-shell select,.gc-staff-shell textarea{font:inherit;border-radius:7px;border:1px solid #40536a;background:#101f31;color:#edf2f8;padding:10px}
    .gc-staff-shell button{cursor:pointer;background:#263c55}.gc-staff-shell button.primary{background:#b9975b;color:#111b27;font-weight:700;border-color:#d7bd86}.gc-staff-shell button:disabled{opacity:.5;cursor:not-allowed}
    .gc-staff-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-top:16px}.gc-staff-panel{background:#101e2e;border:1px solid #2d4056;border-radius:10px;padding:16px;min-width:0}
    .gc-staff-panel label{display:block;color:#b7c5d4;font-size:11px;margin:10px 0 5px}.gc-staff-panel input,.gc-staff-panel select,.gc-staff-panel textarea{width:100%;box-sizing:border-box}.gc-staff-panel textarea{min-height:76px;resize:vertical}
    .gc-staff-status{color:#e5c98e;min-height:20px;font-size:12px;margin:10px 0}.gc-staff-feed{max-height:310px;overflow:auto;border-top:1px solid #304257}.gc-staff-message,.gc-staff-log{padding:10px 2px;border-bottom:1px solid #2b3c50;font-size:12px;line-height:1.5}.gc-staff-message strong{color:#e6c88f}.gc-staff-tabs button[aria-pressed=true]{background:#b9975b;color:#101a25}.gc-staff-code{max-width:440px;margin:10vh auto;padding:28px;background:#111e2e;border:1px solid #9c804e;border-radius:14px}
    .gc-staff-code input{width:100%;box-sizing:border-box;margin:10px 0}.gc-staff-code button{margin-right:8px}.gc-staff-close{background:#442f32!important}.gc-staff-role{color:#e5c98e;font-size:12px}.gc-staff-lock{color:#d6a4a4}
    @media(max-width:600px){.gc-staff-shell{padding:14px}.gc-staff-top{align-items:flex-start;flex-direction:column}.gc-staff-overlay{padding:8px}}
  `;
  document.head.appendChild(style);
  const overlay = document.createElement("div");
  overlay.className = "gc-staff-overlay";
  overlay.hidden = true;
  document.body.appendChild(overlay);
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function api(path,body){
    const res=await fetch(API+path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token(),"X-Staff-Access-Code":accessCode},body:body?JSON.stringify(body):undefined});
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.error||"Staff service request failed.");
    return data;
  }
  async function uploadEvidence(caseId,file){
    const form=new FormData();form.append("caseId",caseId);form.append("file",file);
    const res=await fetch(API+"/api/staff/evidence/upload",{method:"POST",headers:{"Authorization":"Bearer "+token(),"X-Staff-Access-Code":accessCode},body:form});
    const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||"Evidence upload failed.");return data;
  }
  function showCode(){
    overlay.hidden=false;
    overlay.innerHTML=`<div class="gc-staff-code"><div class="gc-staff-kicker">SECURE PERSONNEL ACCESS</div><h2>Command Room</h2><p class="gc-staff-muted">Enter the staff-room access code. Your signed-in account must also have an assigned staff rank.</p><label for="gc-staff-code-input">Room access code</label><input id="gc-staff-code-input" type="password" autocomplete="off" maxlength="160"><p class="gc-staff-status" id="gc-staff-code-status" role="status"></p><button class="primary" id="gc-staff-enter">Authenticate</button><button class="gc-staff-close" id="gc-staff-cancel">Cancel</button></div>`;
    overlay.querySelector("#gc-staff-cancel").onclick=close;
    overlay.querySelector("#gc-staff-enter").onclick=async()=>{
      accessCode=overlay.querySelector("#gc-staff-code-input").value;
      const status=overlay.querySelector("#gc-staff-code-status");status.textContent="Verifying credentials…";
      try{current=await api("/api/staff/me");renderRoom()}catch(e){accessCode="";status.textContent=e.message}
    };
  }
  function close(){if(chatPoll){clearInterval(chatPoll);chatPoll=null}overlay.hidden=true;overlay.innerHTML="";accessCode="";current=null}
  const roleOptions=["trainee_moderator","moderator","senior_moderator","moderation_supervisor","moderation_hr","moderation_asst_head","moderation_head","trainee_administrator","administrator","senior_administrator","administration_supervisor","administration_hr","administration_asst_head","administration_head","chief_executive_moderator","chief_executive_administrator","chief_executive_of_staff","head_of_game_direction"];
  const roleLabels={"trainee_moderator":"Trainee Moderator","moderator":"Moderator","senior_moderator":"Senior Moderator","moderation_supervisor":"Moderation Supervisor","moderation_hr":"Moderation HR","moderation_asst_head":"Moderation Assistant Head","moderation_head":"Moderation Head","trainee_administrator":"Trainee Administrator","administrator":"Administrator","senior_administrator":"Senior Administrator","administration_supervisor":"Administration Supervisor","administration_hr":"Administration HR","administration_asst_head":"Administration Assistant Head","administration_head":"Administration Head","chief_executive_moderator":"Chief Executive Moderator","chief_executive_administrator":"Chief Executive Administrator","chief_executive_of_staff":"Chief Executive of Staff","head_of_game_direction":"Head of Game Direction"};
  function renderRoom(){
    const channels=current.channels;
    overlay.innerHTML=`<div class="gc-staff-shell"><header class="gc-staff-top"><div><div class="gc-staff-kicker">GRAND CONCORDANCE · SECURE PERSONNEL NETWORK</div><h2>Staff Command Room</h2><div class="gc-staff-role">${esc(current.user.roleLabel)} · ${esc(current.user.username)} · ${esc(current.user.branch)}</div></div><div class="gc-staff-actions"><button id="gc-staff-refresh">Refresh</button><button class="gc-staff-close" id="gc-staff-exit">Exit room</button></div></header>
    <p class="gc-staff-muted">All actions are checked by the game server and recorded in the staff audit trail. Staff access is separate from player badges.</p>
    <div class="gc-staff-tabs" id="gc-staff-channels">${channels.map(c=>`<button data-channel="${c}" aria-pressed="${c===channel}">${c[0].toUpperCase()+c.slice(1)} channel</button>`).join("")}${current.user.branch==="moderation"||current.user.branch==="executive"?'<button data-panel="reports">Player reports</button>':""}<button data-panel="logs">Punishment logs</button><button data-panel="appeals">Appeals</button>${current.user.branch==="executive"?'<button data-panel="personnel-cases">Termination cases</button>':""}${["founder","head_of_game_direction"].includes(current.user.role)?'<button data-panel="flagged-evidence">Flagged evidence</button>':""}<button data-panel="management">Personnel</button></div>
    <div id="gc-staff-content"></div><p class="gc-staff-status" id="gc-staff-status" role="status" aria-live="polite"></p></div>`;
    overlay.querySelector("#gc-staff-exit").onclick=close;
    overlay.querySelector("#gc-staff-refresh").onclick=()=>renderChannel();
    overlay.querySelectorAll("[data-channel]").forEach(b=>b.onclick=()=>{channel=b.dataset.channel;overlay.querySelectorAll("[data-channel]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderChannel()});
    overlay.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>renderPanel(b.dataset.panel));
    renderChannel();
  }
  function status(message){const el=overlay.querySelector("#gc-staff-status");if(el)el.textContent=message}
  async function renderChannel(){
    if(chatPoll){clearInterval(chatPoll);chatPoll=null}
    const root=overlay.querySelector("#gc-staff-content");if(!root)return;
    root.innerHTML=`<div class="gc-staff-grid"><section class="gc-staff-panel"><h3>${channel[0].toUpperCase()+channel.slice(1)} staff channel</h3><div class="gc-staff-feed" id="gc-staff-feed">Loading messages…</div><label for="gc-staff-message">Message</label><textarea id="gc-staff-message" maxlength="1000" placeholder="Write a staff-only message"></textarea><button class="primary" id="gc-staff-send">Send message</button></section><section class="gc-staff-panel"><h3>Duty status & surveillance</h3><p class="gc-staff-muted">If you are placed on Surveillance Watch, player reports, warnings, kicks and bans are disabled by the staff service while your watch is active. Off-duty pauses the watch timer.</p><button id="gc-staff-duty">Toggle off-duty / on-duty</button><p class="gc-staff-muted">${current.watch?("Watch active · "+Math.ceil(current.watch.remainingMs/60000)+" min remaining"):"No active watch recorded."}</p></section></div>`;
    const refreshFeed=async()=>{try{const data=await api("/api/staff/chat?channel="+channel);const feed=root.querySelector("#gc-staff-feed");if(!feed)return;const wasNearBottom=feed.scrollHeight-feed.scrollTop-feed.clientHeight<48;feed.innerHTML=data.messages.map(m=>`<div class="gc-staff-message"><strong>${esc(m.username)}</strong> · ${new Date(m.created_at).toLocaleString()}<br>${esc(m.message)}</div>`).join("")||"No messages yet.";if(wasNearBottom)feed.scrollTop=feed.scrollHeight}catch(e){status(e.message)}};
    await refreshFeed();
    chatPoll=setInterval(refreshFeed,5000);
    root.querySelector("#gc-staff-send").onclick=async()=>{const message=root.querySelector("#gc-staff-message").value.trim();try{await api("/api/staff/chat",{channel,message});root.querySelector("#gc-staff-message").value="";await refreshFeed()}catch(e){status(e.message)}};
    root.querySelector("#gc-staff-duty").onclick=async()=>{try{const off=!current.watch?.paused;const result=await api("/api/staff/duty",{offDuty:off});status(result.paused?"Your watch timer is paused.":"You are back on duty; your watch timer has resumed.");current.watch=result.paused?{paused:true,remainingMs:result.remainingMs}:{paused:false,remainingMs:result.remainingMs};renderChannel()}catch(e){status(e.message)}};
  }
  async function renderPanel(panel){
    if(chatPoll){clearInterval(chatPoll);chatPoll=null}
    const root=overlay.querySelector("#gc-staff-content");if(!root)return;
    if(panel==="management"){
      root.innerHTML=`<div class="gc-staff-grid"><section class="gc-staff-panel"><h3>Assign staff rank</h3><label>Player username</label><input id="gc-staff-target" maxlength="24"><label>New rank</label><select id="gc-staff-role">${roleOptions.map(r=>`<option value="${r}">${roleLabels[r]}</option>`).join("")}</select><button class="primary" id="gc-staff-assign">Assign rank</button><button class="gc-staff-close" id="gc-staff-remove">Remove staff rank</button></section><section class="gc-staff-panel"><h3>Surveillance Watch</h3><label>Staff username</label><input id="gc-watch-target" maxlength="24"><label>Duration</label><select id="gc-watch-minutes"><option>5</option><option>10</option><option>30</option><option>40</option></select><label>Reason</label><textarea id="gc-watch-reason" maxlength="500"></textarea><button class="primary" id="gc-watch-submit">Place on watch</button></section><section class="gc-staff-panel"><h3>Player moderation</h3><p class="gc-staff-muted">Moderation-branch staff only. A current Surveillance Watch blocks these actions.</p><label>Player username</label><input id="gc-punish-target" maxlength="24"><label>Action</label><select id="gc-punish-action"><option value="warn">Warning</option><option value="kick">Kick</option><option value="timeout">Timeout (minutes)</option><option value="timeban">Timeban (days)</option><option value="ban">Permanent ban</option></select><label>Duration (only for timeout / timeban)</label><input id="gc-punish-duration" type="number" min="1" max="1440" value="10"><label>Reason</label><textarea id="gc-punish-reason" maxlength="500"></textarea><label>Evidence reference / notes</label><textarea id="gc-punish-evidence" maxlength="2000"></textarea><button class="primary" id="gc-punish-submit">Apply punishment</button></section><section class="gc-staff-panel"><h3>Staff discipline / investigation</h3><label>Lower-ranked staff username</label><input id="gc-case-target" maxlength="24"><label>Request</label><select id="gc-case-kind"><option value="demotion">Request demotion</option><option value="suspension">Request / impose suspension</option><option value="termination">Request termination</option></select><label>Suspension duration in hours (HR+ only)</label><input id="gc-case-hours" type="number" min="1" max="168" value="24"><label>Reason / investigation summary</label><textarea id="gc-case-reason" maxlength="500"></textarea><label>Evidence reference (optional)</label><textarea id="gc-case-evidence" maxlength="1000"></textarea><label>Attach evidence files (JPG, PNG, WEBP, GIF, MP4, WEBM, PDF, TXT, CSV, DOC, DOCX · max 50 MB each)</label><input id="gc-case-files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf,text/plain,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"><p class="gc-staff-muted">Files are private and linked to the termination case after it is created.</p><button class="primary" id="gc-case-submit">Submit personnel action</button></section>${current.user.role==="founder"?`<section class="gc-staff-panel"><h3>Email address restrictions</h3><p class="gc-staff-muted">Founder-only. A banned email cannot create an account or sign in, and active sessions using it are ended immediately. Email addresses are not ownership-verified.</p><label>Email address</label><input id="gc-email-ban-target" type="email" maxlength="254" placeholder="player@example.com"><label>Reason</label><textarea id="gc-email-ban-reason" maxlength="500" placeholder="Reason for restricting this email"></textarea><button class="primary" id="gc-email-ban-submit">Ban email address</button><div class="gc-staff-feed" id="gc-email-ban-list">Loading email restrictions…</div></section><section class="gc-staff-panel"><h3>Permanent account bans</h3><p class="gc-staff-muted">Founder-only account removal. A permanent account ban blocks that player regardless of which email address or network they use, and revokes all active sessions.</p><label>Player username</label><input id="gc-account-ban-user" maxlength="24" placeholder="Player username"><label>Reason</label><textarea id="gc-account-ban-reason" maxlength="500" placeholder="Reason for permanently banning this account"></textarea><button class="primary" id="gc-account-ban-submit">Permanently ban account</button><div class="gc-staff-feed" id="gc-account-ban-list">Loading banned accounts…</div></section><section class="gc-staff-panel"><h3>IP address restrictions</h3><p class="gc-staff-muted">Founder-only. Login IPs are recorded from Cloudflare's connecting-IP header. Banning an IP blocks sign-in, registration and authenticated play from that network. Shared networks may affect multiple players.</p><label>Find a player's recorded IPs</label><input id="gc-ip-history-user" maxlength="24" placeholder="Player username"><button id="gc-ip-history-load">Load IP history</button><div class="gc-staff-feed" id="gc-ip-history-list">No IP history loaded.</div><label>IP address to ban</label><input id="gc-ip-ban-target" maxlength="45" placeholder="IPv4 or IPv6 address"><label>Reason</label><textarea id="gc-ip-ban-reason" maxlength="500" placeholder="Reason for restricting this network"></textarea><button class="primary" id="gc-ip-ban-submit">Ban IP address</button><div class="gc-staff-feed" id="gc-ip-ban-list">Loading IP restrictions…</div></section>`:""}<section class="gc-staff-panel"><h3>Account unlock requests</h3><p class="gc-staff-muted">Review temporary login-lockout requests. Approving clears the failed-login counter; it does not bypass account bans or other restrictions.</p><button id="gc-unlock-queue-refresh">Refresh queue</button><div class="gc-staff-feed" id="gc-unlock-queue">Loading unlock requests…</div></section></div>`;
      const refreshUnlockQueue=async()=>{
        const list=root.querySelector("#gc-unlock-queue");if(!list)return;
        try{
          const data=await api("/api/staff/account-unlock-requests");
          list.innerHTML=(data.requests||[]).map(item=>`<article class="gc-staff-log"><strong>${esc(item.identifier)}</strong><br>${esc(item.reason)}<br><small>${new Date(item.created_at).toLocaleString()}</small><div class="gc-staff-actions"><button class="primary" data-unlock-review="approve" data-unlock-id="${esc(item.request_id)}">Approve and unlock</button><button data-unlock-review="reject" data-unlock-id="${esc(item.request_id)}">Reject</button></div></article>`).join("")||"No open unlock requests.";
          list.querySelectorAll("[data-unlock-review]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api("/api/staff/account-unlock-requests/review",{requestId:button.dataset.unlockId,decision:button.dataset.unlockReview});status(button.dataset.unlockReview==="approve"?"Login lockout cleared after review.":"Unlock request rejected.");await refreshUnlockQueue()}catch(error){status(error.message);button.disabled=false}});
        }catch(error){list.textContent=error.message}
      };
      root.querySelector("#gc-unlock-queue-refresh")?.addEventListener("click",refreshUnlockQueue);
      refreshUnlockQueue();
      root.querySelector("#gc-staff-assign").onclick=async()=>{try{const d=await api("/api/staff/assign",{username:root.querySelector("#gc-staff-target").value,role:root.querySelector("#gc-staff-role").value});status("Assigned "+d.username+" as "+d.roleLabel)}catch(e){status(e.message)}};
      root.querySelector("#gc-staff-remove").onclick=async()=>{try{const d=await api("/api/staff/remove",{username:root.querySelector("#gc-staff-target").value});status("Removed staff rank from "+d.username)}catch(e){status(e.message)}};
      root.querySelector("#gc-watch-submit").onclick=async()=>{try{const d=await api("/api/staff/watch",{username:root.querySelector("#gc-watch-target").value,minutes:Number(root.querySelector("#gc-watch-minutes").value),reason:root.querySelector("#gc-watch-reason").value});status("Surveillance Watch placed on "+d.username)}catch(e){status(e.message)}};
      root.querySelector("#gc-punish-submit").onclick=async()=>{try{const d=await api("/api/staff/punish",{username:root.querySelector("#gc-punish-target").value,action:root.querySelector("#gc-punish-action").value,minutes:Number(root.querySelector("#gc-punish-duration").value),days:Number(root.querySelector("#gc-punish-duration").value),reason:root.querySelector("#gc-punish-reason").value,evidence:root.querySelector("#gc-punish-evidence").value});status("Recorded "+d.action+" for "+d.username+(d.evidenceMissing?" · evidence missing; executive review required":""))}catch(e){status(e.message)}};
      if(current.user.role==="founder"){
        const refreshEmailBans=async()=>{
          const list=root.querySelector("#gc-email-ban-list");if(!list)return;
          try{
            const data=await api("/api/admin/email-bans");
            list.innerHTML=data.bans.map(item=>`<article class="gc-staff-log"><strong>${esc(item.email)}</strong><br>${esc(item.reason)}<br><button data-email-unban="${esc(item.email)}">Remove email ban</button></article>`).join("")||"No email addresses are restricted.";
            list.querySelectorAll("[data-email-unban]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api("/api/admin/email-unban",{email:button.dataset.emailUnban});status("Email restriction removed.");await refreshEmailBans()}catch(error){status(error.message);button.disabled=false}});
          }catch(error){list.textContent=error.message}
        };
        root.querySelector("#gc-email-ban-submit").onclick=async()=>{
          const button=root.querySelector("#gc-email-ban-submit");
          button.disabled=true;
          try{
            const email=root.querySelector("#gc-email-ban-target").value.trim();
            const reason=root.querySelector("#gc-email-ban-reason").value.trim();
            const data=await api("/api/admin/email-ban",{email,reason});
            status("Email address restricted. "+data.accountsAffected+" existing account(s) signed out.");
            root.querySelector("#gc-email-ban-target").value="";
            root.querySelector("#gc-email-ban-reason").value="";
            await refreshEmailBans();
          }catch(error){status(error.message)}
          finally{button.disabled=false}
        };
        const refreshAccountBans=async()=>{
          const list=root.querySelector("#gc-account-ban-list");if(!list)return;
          try{
            const data=await api("/api/admin/users"),banned=data.users.filter(item=>item.banned);
            list.innerHTML=banned.map(item=>`<article class="gc-staff-log"><strong>${esc(item.username)}</strong><br>${esc(item.banReason||"Permanent account ban")}<br><button data-account-unban="${esc(item.username)}">Lift account ban</button></article>`).join("")||"No permanently banned accounts.";
            list.querySelectorAll("[data-account-unban]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api("/api/admin/unban",{username:button.dataset.accountUnban});status("Account ban lifted.");await refreshAccountBans()}catch(error){status(error.message);button.disabled=false}});
          }catch(error){list.textContent=error.message}
        };
        root.querySelector("#gc-account-ban-submit").onclick=async()=>{
          const button=root.querySelector("#gc-account-ban-submit");
          button.disabled=true;
          try{
            const username=root.querySelector("#gc-account-ban-user").value.trim(),reason=root.querySelector("#gc-account-ban-reason").value.trim();
            const data=await api("/api/admin/ban",{username,reason});
            status("Permanent account ban applied to "+data.username+". All active sessions were revoked.");
            root.querySelector("#gc-account-ban-user").value="";
            root.querySelector("#gc-account-ban-reason").value="";
            await refreshAccountBans();
          }catch(error){status(error.message)}
          finally{button.disabled=false}
        };
        const refreshIpBans=async()=>{
          const list=root.querySelector("#gc-ip-ban-list");if(!list)return;
          try{
            const data=await api("/api/admin/ip-bans");
            list.innerHTML=data.bans.map(item=>`<article class="gc-staff-log"><strong>${esc(item.ip_address)}</strong><br>${esc(item.reason)}<br><button data-ip-unban="${esc(item.ip_address)}">Remove IP ban</button></article>`).join("")||"No IP addresses are restricted.";
            list.querySelectorAll("[data-ip-unban]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api("/api/admin/ip-unban",{ipAddress:button.dataset.ipUnban});status("IP restriction removed.");await refreshIpBans()}catch(error){status(error.message);button.disabled=false}});
          }catch(error){list.textContent=error.message}
        };
        root.querySelector("#gc-ip-history-load").onclick=async()=>{
          const username=root.querySelector("#gc-ip-history-user").value.trim(),list=root.querySelector("#gc-ip-history-list");
          try{
            const data=await api("/api/admin/ip-history?username="+encodeURIComponent(username));
            list.innerHTML=data.addresses.map(item=>`<article class="gc-staff-log"><strong>${esc(item.ip_address)}</strong><br>Last seen: ${new Date(item.last_seen).toLocaleString()}<br><button data-use-ip="${esc(item.ip_address)}">Use this IP in ban form</button></article>`).join("")||"No recorded IP addresses for this account.";
            list.querySelectorAll("[data-use-ip]").forEach(button=>button.onclick=()=>{root.querySelector("#gc-ip-ban-target").value=button.dataset.useIp;status("IP address copied into the ban form. Review it before applying the ban.")});
          }catch(error){list.textContent=error.message}
        };
        root.querySelector("#gc-ip-ban-submit").onclick=async()=>{
          const button=root.querySelector("#gc-ip-ban-submit");
          button.disabled=true;
          try{
            const ipAddress=root.querySelector("#gc-ip-ban-target").value.trim(),reason=root.querySelector("#gc-ip-ban-reason").value.trim();
            const data=await api("/api/admin/ip-ban",{ipAddress,reason});
            status("IP address restricted. "+data.accountsSeen+" account(s) have used this address.");
            root.querySelector("#gc-ip-ban-target").value="";
            root.querySelector("#gc-ip-ban-reason").value="";
            await refreshIpBans();
          }catch(error){status(error.message)}
          finally{button.disabled=false}
        };
        await Promise.all([refreshEmailBans(),refreshAccountBans(),refreshIpBans()]);
      }
      root.querySelector("#gc-case-submit").onclick=async()=>{try{const kind=root.querySelector("#gc-case-kind").value;const payload={username:root.querySelector("#gc-case-target").value,reason:root.querySelector("#gc-case-reason").value,evidence:root.querySelector("#gc-case-evidence").value};const d=kind==="termination"?await api("/api/staff/personnel-case",payload):await api("/api/staff/personnel-request",{...payload,kind,hours:Number(root.querySelector("#gc-case-hours").value)});if(kind==="termination"){const files=Array.from(root.querySelector("#gc-case-files").files||[]);for(const file of files)await uploadEvidence(d.caseId,file);status("Termination case submitted"+(files.length?" with "+files.length+" evidence file(s).":"."))}else status(d.action==="suspended"?"Staff suspension applied to "+d.username:"Personnel request recorded for "+d.username)}catch(e){status(e.message)}};
    }else if(panel==="logs"){
      const loadLogs=async(branch)=>{try{const d=await api("/api/staff/logs?branch="+branch);root.innerHTML=`<section class="gc-staff-panel"><h3>${branch[0].toUpperCase()+branch.slice(1)} punishment logs</h3><div class="gc-staff-tabs"><button data-log-branch="moderation">Moderation</button><button data-log-branch="administration">Administration</button><button data-log-branch="executive">Executive</button></div><div class="gc-staff-feed">${d.logs.map(l=>`<div class="gc-staff-log"><strong>${esc(l.action)}</strong> · ${new Date(l.created_at).toLocaleString()} · ${esc(l.review_status||"pending")}<br>Actor: ${esc(l.actor)} · Target: ${esc(l.target||"—")}<br>${esc(l.reason)}<br>${l.evidence?("Evidence: "+esc(l.evidence)):'<span class="gc-staff-lock">Evidence missing · Executive review required</span>'}${current.user.branch==="executive"||current.user.role==="founder"||current.user.role==="head_of_game_direction"?`<br><button data-approve-log="${l.id}">Approve log</button>`:""}</div>`).join("")||"No logs recorded."}</div></section>`;root.querySelectorAll("[data-log-branch]").forEach(b=>b.onclick=()=>loadLogs(b.dataset.logBranch));root.querySelectorAll("[data-approve-log]").forEach(b=>b.onclick=async()=>{try{await api("/api/staff/log/approve",{logId:b.dataset.approveLog});status("Log approved.");loadLogs(branch)}catch(e){status(e.message)}})}catch(e){root.innerHTML=`<section class="gc-staff-panel">${esc(e.message)}</section>`}};loadLogs("moderation");
    }else if(panel==="appeals"){
      try{const d=await api("/api/staff/appeals");root.innerHTML=`<section class="gc-staff-panel"><h3>Executive appeals queue</h3>${d.appeals.map(a=>`<article class="gc-staff-log"><strong>${esc(a.appellant)}</strong> · ${esc(a.action)} · ${esc(a.branch)}<p>${esc(a.statement)}</p><button data-appeal="${a.id}" data-decision="upheld">Uphold action</button> <button data-appeal="${a.id}" data-decision="overturned">Overturn action</button></article>`).join("")||"No pending appeals."}</section>`;root.querySelectorAll("[data-appeal]").forEach(b=>b.onclick=async()=>{try{await api("/api/staff/appeal/decision",{appealId:b.dataset.appeal,decision:b.dataset.decision});renderPanel("appeals")}catch(e){status(e.message)}})}catch(e){root.innerHTML=`<section class="gc-staff-panel">${esc(e.message)}</section>`}
    }else if(panel==="personnel-cases"){
      try{
        const data=await api("/api/staff/personnel-cases");
        root.innerHTML=`<section class="gc-staff-panel"><h3>Executive termination review</h3><p class="gc-staff-muted">Review private attachments. Evidence approval is limited to the Chief Executive of Staff, Head of Game Direction and Founder. Approving evidence deletes its file; rejecting evidence flags it for Founder and Head of Game Direction investigation without deleting it.</p><div class="gc-staff-feed">${data.cases.map(item=>`<article class="gc-staff-log"><strong>${esc(item.target)}</strong> · ${esc(item.branch)} · ${new Date(item.created_at).toLocaleString()}<p>Requested by: ${esc(item.requested_by)}</p><p>${esc(item.reason)}</p>${item.evidence_ref?`<p>Evidence reference: ${esc(item.evidence_ref)}</p>`:""}<div data-evidence-list="${item.id}">Loading private evidence…</div><label>Decision note</label><textarea data-case-note="${item.id}" maxlength="1000"></textarea><button data-case-decision="approved" data-case-id="${item.id}">Approve termination</button> <button data-case-decision="rejected" data-case-id="${item.id}">Reject case</button></article>`).join("")||"No pending personnel cases."}</div></section>`;
        for(const item of data.cases){
          const slot=root.querySelector('[data-evidence-list="'+item.id+'"]');
          try{const evidenceData=await api("/api/staff/evidence?caseId="+encodeURIComponent(item.id));slot.innerHTML=evidenceData.evidence.map(e=>`<div class="gc-staff-log"><strong>${esc(e.file_name)}</strong> · ${Math.ceil(e.byte_size/1024)} KB · ${esc(e.status)} · uploaded by ${esc(e.uploaded_by)}${e.signedUrl?`<p><a href="${esc(e.signedUrl)}" target="_blank" rel="noopener noreferrer">Open private evidence (5-minute link)</a></p>`:"<p>File no longer available; audit record retained.</p>"}${e.status==="pending"&&["chief_executive_of_staff","head_of_game_direction","founder"].includes(current.user.role)?`<button data-evidence-decision="approved" data-evidence-id="${e.id}">Approve & delete file</button> <button data-evidence-decision="rejected" data-evidence-id="${e.id}">Reject & flag for investigation</button>`:""}</div>`).join("")||"No file attachments have been uploaded for this case.";}catch(error){slot.textContent=error.message}
        }
        root.querySelectorAll("[data-evidence-decision]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api("/api/staff/evidence/decision",{evidenceId:button.dataset.evidenceId,decision:button.dataset.evidenceDecision});status(button.dataset.evidenceDecision==="approved"?"Evidence approved; stored file deleted.":"Evidence rejected and flagged for Founder / Head of Game Direction review; file retained.");renderPanel("personnel-cases")}catch(error){status(error.message);button.disabled=false}});
        root.querySelectorAll("[data-case-decision]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api("/api/staff/personnel-case/decision",{caseId:button.dataset.caseId,decision:button.dataset.caseDecision,note:root.querySelector('[data-case-note="'+button.dataset.caseId+'"]').value});status(button.dataset.caseDecision==="approved"?"Staff position terminated; player account preserved.":"Termination request rejected.");renderPanel("personnel-cases")}catch(error){status(error.message);button.disabled=false}});
      }catch(error){root.innerHTML=`<section class="gc-staff-panel">${esc(error.message)}</section>`}
    }else if(panel==="flagged-evidence"){
      try{
        const data=await api("/api/staff/evidence/flagged");
        root.innerHTML=`<section class="gc-staff-panel"><h3>Flagged evidence investigations</h3><p class="gc-staff-muted">Restricted to the Founder and Head of Game Direction. Dismiss deletes the file and closes the flag. Accept requires a written investigation report and places the staff member on temporary leave.</p><div class="gc-staff-feed">${data.flagged.map(item=>`<article class="gc-staff-log"><strong>${esc(item.staff_member)}</strong> · Flagged evidence · ${new Date(item.reviewed_at||item.created_at).toLocaleString()}<p>File: ${esc(item.file_name)} · ${Math.ceil(item.byte_size/1024)} KB · Uploaded by ${esc(item.uploaded_by)}</p>${item.signedUrl?`<p><a href="${esc(item.signedUrl)}" target="_blank" rel="noopener noreferrer">Open private evidence (5-minute link)</a></p>`:"<p>Private file link unavailable.</p>"}<label>Investigation summary report (required to Accept)</label><textarea data-flag-summary="${item.id}" maxlength="3000" minlength="30" placeholder="Document the findings, evidence assessment, and reason for the decision."></textarea><label>Temporary leave duration</label><select data-flag-days="${item.id}"><option value="1">1 day</option><option value="7">1 week</option><option value="30">1 month (30 days)</option></select><button data-flag-action="accept" data-flag-id="${item.id}">Accept evidence & impose leave</button> <button data-flag-action="dismiss" data-flag-id="${item.id}">Dismiss evidence & delete</button></article>`).join("")||"No flagged evidence awaiting a decision."}</div></section>`;
        root.querySelectorAll("[data-flag-action]").forEach(button=>button.onclick=async()=>{button.disabled=true;try{const id=button.dataset.flagId,action=button.dataset.flagAction,summary=root.querySelector('[data-flag-summary="'+id+'"]').value,leaveDays=Number(root.querySelector('[data-flag-days="'+id+'"]').value);await api("/api/staff/evidence/flagged/decision",{evidenceId:id,action,summary,leaveDays});status(action==="accept"?"Investigation report submitted; staff member placed on "+(leaveDays===1?"1 day":leaveDays===7?"1 week":"1 month")+" leave. Evidence file deleted.":"Flag dismissed; evidence file deleted.");renderPanel("flagged-evidence")}catch(error){status(error.message);button.disabled=false}});
      }catch(error){root.innerHTML=`<section class="gc-staff-panel">${esc(error.message)}</section>`}
    }else if(panel==="reports"){
      try{
        const data=await api("/api/staff/reports");
        root.innerHTML=`<section class="gc-staff-panel"><h3>Player report queue</h3><p class="gc-staff-muted">Review player-submitted reports. Moderation supervisors and executives can resolve or dismiss cases; other eligible Moderation staff can claim a report for review.</p><div class="gc-staff-feed">${data.reports.map(report=>`<article class="gc-staff-log"><strong>${esc(report.category)}</strong> · ${esc(report.status)} · ${new Date(report.created_at).toLocaleString()}<p>Reporter: ${esc(report.reporter)} · Reported player: ${esc(report.reported)} · Assigned: ${esc(report.assigned_to||"Unassigned")}</p><p>${esc(report.details)}</p>${report.evidence_ref?'<p>Evidence reference: '+esc(report.evidence_ref)+'</p>':""}${report.resolution?'<p>Resolution: '+esc(report.resolution)+'</p>':""}<label>Status</label><select data-report-status="${report.id}"><option value="in_review" ${report.status==="in_review"?"selected":""}>In review / assign to me</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select><label>Resolution note</label><textarea data-report-resolution="${report.id}" maxlength="1000" placeholder="Required when resolving or dismissing"></textarea><button data-report-save="${report.id}">Update report</button></article>`).join("")||"No player reports are waiting for review."}</div></section>`;
        root.querySelectorAll("[data-report-save]").forEach(button=>button.onclick=async()=>{
          const id=button.dataset.reportSave,nextStatus=root.querySelector('[data-report-status="'+id+'"]').value,resolution=root.querySelector('[data-report-resolution="'+id+'"]').value;
          button.disabled=true;
          try{await api("/api/staff/report/update",{reportId:id,status:nextStatus,resolution});status("Report updated.");renderPanel("reports")}
          catch(error){status(error.message);button.disabled=false}
        });
      }catch(error){root.innerHTML=`<section class="gc-staff-panel">${esc(error.message)}</section>`}
    }
  }
  async function installAppeals(){
    const profile=document.querySelector("#view-profile");
    if(!profile)return;
    let panel=profile.querySelector("#gc-player-appeals");
    if(!panel){panel=document.createElement("section");panel.className="panel";panel.id="gc-player-appeals";
    panel.innerHTML=`<div class="gc-staff-kicker">PLAYER RIGHTS</div><h3>Appeal a punishment</h3><p class="gc-staff-muted">You may appeal a warning, kick, timeout, timeban, ban or staff suspension recorded against your account. Appeals are reviewed by the appropriate executive.</p><label for="gc-player-appeal-select">Punishment</label><select id="gc-player-appeal-select"><option value="">Loading your punishment history…</option></select><label for="gc-player-appeal-text">Your appeal</label><textarea id="gc-player-appeal-text" maxlength="2000" placeholder="Explain why you believe this action should be reviewed."></textarea><button class="primary" id="gc-player-appeal-submit">Submit appeal</button><p class="gc-staff-status" id="gc-player-appeal-status" role="status"></p>`;
    profile.appendChild(panel);}
    try{
      const d=await api("/api/staff/my-punishments");
      const select=panel.querySelector("#gc-player-appeal-select");
      select.innerHTML=d.punishments.map(p=>`<option value="${esc(p.id)}">${esc(p.action)} · ${new Date(p.created_at).toLocaleString()} · ${esc(p.reason)}</option>`).join("")||'<option value="">No punishments available to appeal</option>';
      panel.querySelector("#gc-player-appeal-submit").disabled=!d.punishments.length;
      panel.querySelector("#gc-player-appeal-submit").onclick=async()=>{
        const status=panel.querySelector("#gc-player-appeal-status");
        try{await api("/api/staff/appeal",{logId:select.value,statement:panel.querySelector("#gc-player-appeal-text").value});status.textContent="Your appeal has been submitted for executive review."}
        catch(e){status.textContent=e.message}
      };
    }catch(e){panel.querySelector("#gc-player-appeal-status").textContent=e.message}
  }
  async function installReports(){
    const profile=document.querySelector("#view-profile");
    if(!profile)return;
    let panel=profile.querySelector("#gc-player-report");
    if(!panel){
      panel=document.createElement("section");panel.className="panel";panel.id="gc-player-report";
      panel.innerHTML=`<div class="gc-staff-kicker">COMMUNITY SAFETY</div><h3>Report a player</h3><p class="gc-staff-muted">Send a report to the Moderation team. Include clear details and, if available, a reference to relevant evidence. Do not submit passwords or private account information.</p><label for="gc-player-report-target">Player username</label><input id="gc-player-report-target" maxlength="24"><label for="gc-player-report-category">Report category</label><select id="gc-player-report-category"><option value="harassment">Harassment</option><option value="cheating">Cheating</option><option value="exploiting">Exploiting</option><option value="abuse">Abuse</option><option value="other">Other</option></select><label for="gc-player-report-details">What happened?</label><textarea id="gc-player-report-details" maxlength="2000" placeholder="Describe what happened (20–2000 characters)."></textarea><label for="gc-player-report-evidence">Evidence reference (optional)</label><input id="gc-player-report-evidence" maxlength="500" placeholder="A link or short reference; file uploads are not enabled yet"><button class="primary" id="gc-player-report-submit">Submit player report</button><p class="gc-staff-status" id="gc-player-report-status" role="status"></p>`;
      profile.appendChild(panel);
    }
    panel.querySelector("#gc-player-report-submit").onclick=async()=>{
      const status=panel.querySelector("#gc-player-report-status"),button=panel.querySelector("#gc-player-report-submit");
      button.disabled=true;
      try{
        const result=await api("/api/report",{username:panel.querySelector("#gc-player-report-target").value,category:panel.querySelector("#gc-player-report-category").value,details:panel.querySelector("#gc-player-report-details").value,evidenceRef:panel.querySelector("#gc-player-report-evidence").value});
        status.textContent="Report submitted securely. Reference: "+result.reportId;
        panel.querySelector("#gc-player-report-details").value="";
      }catch(error){status.textContent=error.message}
      finally{button.disabled=false}
    };
  }
  function install(){
    const nav=document.querySelector("#mainNav");if(!nav||nav.querySelector('[data-staff-room]'))return;
    const b=document.createElement("button");b.className="nav-item";b.type="button";b.dataset.staffRoom="true";b.innerHTML="<span>⌘</span> Staff Command Room";b.addEventListener("click",showCode);nav.appendChild(b);
  }
  install();
  installAppeals();
  installReports();
  window.addEventListener("gc-authenticated",()=>{install();installAppeals();installReports()});
})();