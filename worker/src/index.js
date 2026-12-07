const corsHeaders = (origin, env) => {
  const allowed = (env.ALLOWED_ORIGIN || "https://gc-rpg.grandconcordance.workers.dev").split(",").map(x => x.trim());
  return { "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0], "Access-Control-Allow-Methods":"GET,POST,PUT,OPTIONS", "Access-Control-Allow-Headers":"Content-Type,Authorization", "Vary":"Origin" };
};
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const randomToken = () => b64(crypto.getRandomValues(new Uint8Array(32)));
async function hashToken(token) { return b64(await crypto.subtle.digest("SHA-256",enc.encode(token))); }
async function passwordHash(password, salt) {
  const material = await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(atob(salt.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)),iterations:310000,hash:"SHA-256"},material,256);
  return b64(bits);
}
async function sessionUser(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i,"");
  if (!token) return null;
  const row = await env.DB.prepare("SELECT users.id, users.username, users.email, users.created_at FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?").bind(await hashToken(token),Date.now()).first();
  return row || null;
}
export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  const headers = corsHeaders(origin,env);
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  const url = new URL(request.url);
  try {
   if (url.pathname === "/api/health" && request.method === "GET") return json({ok:true,service:"Grand Concordance account service"},200,headers);
   if (url.pathname === "/api/register" && request.method === "POST") {
    const body = await request.json();
    const username = String(body.username||"").trim();
    const email = String(body.email||"").trim().toLowerCase();
    const password = String(body.password||"");
    if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return json({error:"Username must be 3–24 characters using letters, numbers, or underscores."},400,headers);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return json({error:"Enter a valid email address."},400,headers);
    if (password.length<10 || password.length>128) return json({error:"Password must be 10–128 characters."},400,headers);
    const salt = randomToken();
    const digest = await passwordHash(password,salt);
    const id = crypto.randomUUID();
    try {
      await env.DB.prepare("INSERT INTO users (id,username,email,password_hash,password_salt,created_at) VALUES (?,?,?,?,?,?)").bind(id,username,email,digest,salt,Date.now()).run();
    } catch (e) { return json({error:"That username or email is already registered."},409,headers); }
    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").bind(await hashToken(token),id,Date.now()+604800000).run();
    return json({token,user:{id,username,email}},201,headers);
   }
   if (url.pathname === "/api/login" && request.method === "POST") {
    const body = await request.json();
    const email = String(body.email||"").trim().toLowerCase();
    const password = String(body.password||"");
    const user = await env.DB.prepare("SELECT id,username,email,password_hash,password_salt FROM users WHERE email=?").bind(email).first();
    if (!user || await passwordHash(password,user.password_salt) !== user.password_hash) return json({error:"Email or password is incorrect."},401,headers);
    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").bind(await hashToken(token),user.id,Date.now()+604800000).run();
    return json({token,user:{id:user.id,username:user.username,email:user.email}},200,headers);
   }
   if (url.pathname === "/api/me" && request.method === "GET") {
    const user = await sessionUser(request,env);
    return user ? json({user},200,headers) : json({error:"Your session has expired. Please sign in again."},401,headers);
   }
   if (url.pathname === "/api/save" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const row = await env.DB.prepare("SELECT save_json, updated_at FROM player_saves WHERE user_id=?").bind(user.id).first();
    return json({save:row ? JSON.parse(row.save_json) : null,updatedAt:row ? row.updated_at : null},200,headers);
   }
   if (url.pathname === "/api/save" && request.method === "PUT") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json();
    if (!body || !body.save || typeof body.save !== "object" || Array.isArray(body.save)) return json({error:"Invalid save data."},400,headers);
    const saveJson = JSON.stringify(body.save);
    if (saveJson.length > 250000) return json({error:"Save data is too large."},413,headers);
    const now = Date.now();
    await env.DB.prepare("INSERT INTO player_saves (user_id,save_json,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET save_json=excluded.save_json, updated_at=excluded.updated_at").bind(user.id,saveJson,now).run();
    return json({ok:true,updatedAt:now},200,headers);
   }
   if (url.pathname === "/api/logout" && request.method === "POST") {
    const token = (request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await hashToken(token)).run();
    return json({ok:true},200,headers);
   }
   if (url.pathname.startsWith("/api/")) return json({error:"Not found."},404,headers);
   return env.ASSETS.fetch(request);
  } catch (error) {
   console.error("Grand Concordance API error:", error?.stack || error?.message || String(error));
   return json({error:"The account service encountered a server error."},500,headers);
  }
 }
};