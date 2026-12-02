import { handleMigration } from './migration.js';
import { createD1Bucket, StorageError } from './storage.js';
import { assets } from './assets.js';
import { readinessTemplates } from './templates.js';
import { legacySeed } from './legacy-seed.js';

const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const err = (message,status=400) => json({error:message},status);
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const s = (value,max=1000) => String(value??'').trim().slice(0,max);
const allowedStatus = new Set(['open','progress','verify','closed']);

const hex=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join('');
async function demoUser(request,env){const token=(request.headers.get('cookie')||'').match(/(?:^|;\s*)paleo_session=([a-f0-9]{64})(?:;|$)/)?.[1];if(!token)return null;return env.DB.prepare('SELECT u.* FROM demo_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(await hex(token),now()).first()}
async function demoLogin(request,env){const d=await body(request),account=s(d.account,30).toLowerCase(),password=s(d.password,100),profile=JSON.parse(env.DEMO_PROFILES_JSON||'{}')[account];if(!env.DEMO_PASSWORD||!profile||await hex('PaleoNet-demo:'+password)!==await hex('PaleoNet-demo:'+env.DEMO_PASSWORD))return err('帳號或密碼錯誤',401);const uid='demo:'+account,email=account+'@paleonet.demo';await env.DB.prepare('INSERT OR IGNORE INTO users(id,email,display_name,unit,role,created_at) VALUES(?,?,?,?,?,?)').bind(uid,email,profile[0],profile[1],profile[2],now()).run();const token=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');const expiry=new Date(Date.now()+7*86400000).toISOString();await env.DB.prepare('INSERT INTO demo_sessions VALUES(?,?,?)').bind(await hex(token),uid,expiry).run();const response=json({ok:true},200,{'set-cookie':`paleo_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`});response.headers.append('set-cookie','paleo_signed_out=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');return response}
async function userFor(request, env) {
  const demo=await demoUser(request,env);if(demo)return demo;
  if(/(?:^|;\s*)paleo_signed_out=1(?:;|$)/.test(request.headers.get('cookie')||''))return null;
  if(env.TRUST_SITES_HEADERS!=='true')return null;
  const uid = request.headers.get('oai-authenticated-user-id');
  const email = s(request.headers.get('oai-authenticated-user-email'),320).toLowerCase();
  if (!uid || !email) return null;
  let user = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(uid).first();
  if (user) return user;
  const invite = email === String(env.OWNER_EMAIL||'').trim().toLowerCase() ? {email,unit:'PM',role:'admin',display_name:env.OWNER_NAME||'Administrator'} : await env.DB.prepare('SELECT * FROM invites WHERE email=?').bind(email).first();
  if (!invite) return {pending:true,email};
  let display = request.headers.get('oai-authenticated-user-full-name');
  if (request.headers.get('oai-authenticated-user-full-name-encoding') === 'percent-encoded-utf-8') try { display=decodeURIComponent(display); } catch {}
  await env.DB.prepare('INSERT OR IGNORE INTO users(id,email,display_name,unit,role,created_at) VALUES(?,?,?,?,?,?)').bind(uid,email,s(display||invite.display_name||email,100),invite.unit,invite.role,now()).run();
  user = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(uid).first();
  await env.DB.prepare('UPDATE assignments SET assignee_id=? WHERE assignee_email=? AND assignee_id IS NULL').bind(uid,email).run();
  return user;
}
async function audit(env,user,action,type,entity,details={}) {
  await env.DB.prepare('INSERT INTO audit_events VALUES(?,?,?,?,?,?,?)').bind(id(),user.id,action,type,entity,JSON.stringify(details),now()).run();
}
async function body(request) {
  if (Number(request.headers.get('content-length')||0)>1024*1024) throw Error('內容太大');
  return request.json();
}
function originOkay(request) {
  const origin=request.headers.get('origin');
  return !origin || origin === new URL(request.url).origin;
}
async function listPosts(env,user,url) {
  const model=url.searchParams.get('model');
  const q=s(url.searchParams.get('q'),100);
  const sql=`SELECT p.*,m.code,m.color,m.season,m.factory,m.phase,m.launch_date,u.display_name author,u.unit author_unit,
    (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) comment_count,
    (SELECT COUNT(*) FROM assignments a WHERE a.post_id=p.id AND a.status!='done') pending_count
    FROM posts p JOIN models m ON m.id=p.model_id JOIN users u ON u.id=p.author_id WHERE p.source!='deleted' AND (? IS NULL OR p.model_id=?) AND (?='' OR (p.title||' '||p.body||' '||m.code||' '||m.color) LIKE '%'||?||'%')