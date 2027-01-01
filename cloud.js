// ---------- Sign-in, syncing and the copy kept on this device ----------
const cfg=window.BRAIN||{};let sb=null,uid='',email='',idb=null;
const userEmail=()=>email, ver=new Map(), gone=new Map(), urls=new Map(), asked=new Set();
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(x){return null}};
// device copy: docs (the items), pending (changes not sent yet), photos (files already seen)
const openDb=()=>new Promise(ok=>{let r;try{r=indexedDB.open('second-brain-app',1)}catch(x){return ok(null)}r.onupgradeneeded=()=>['docs','pending','photos'].forEach(n=>r.result.createObjectStore(n));r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)});
const tx=(stores,f,m='readwrite')=>new Promise(ok=>{if(!idb)return ok();const t=idb.transaction(stores,m),q=f(...stores.map(s=>t.objectStore(s)));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>ok()});
const keep=(id,d)=>tx(['docs'],s=>{d?s.put(d,id):s.delete(id)});
const inertAll=v=>['side','main','tabs','np'].forEach(i=>$(i).inert=v);
// what changed in each item since it was last sent. Only these fields are written, so two devices can edit the same item.
const chg=new Map(), raw=new Map(), isObj=x=>x&&typeof x==='object'&&!Array.isArray(x), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const delta=(o={},n={})=>{const c={set:{},sub:{}};for(const k of new Set([...Object.keys(o),...Object.keys(n)])){if(same(o[k],n[k]))continue;if(isObj(n[k])&&(isObj(o[k])||o[k]==null)){const was=o[k]||{},s=c.sub[k]={};for(const i of new Set([...Object.keys(was),...Object.keys(n[k])]))if(!same(was[i],n[k][i]))s[i]=n[k][i]}else c.set[k]=n[k]}return c};
const lay=(o,part)=>{const n={...o};for(const k in part)part[k]===undefined?delete n[k]:n[k]=part[k];return n};
const apply=(o,c)=>{const n=lay(o,c.set);for(const k in c.sub)n[k]=lay(isObj(n[k])?n[k]:{},c.sub[k]);return n};
const join=(a,b)=>{if(!a)return b;if(!b)return a;const c={set:{...a.set},sub:{...a.sub}};for(const k in b.set){c.set[k]=b.set[k];delete c.sub[k]}for(const k in b.sub){if(k in c.set)c.set[k]=lay(isObj(c.set[k])?c.set[k]:{},b.sub[k]);else c.sub[k]={...c.sub[k],...b.sub[k]}}return c};
function changed(id,old){dirty.add(id);const d=S.get(id);if(d){gone.delete(id);chg.set(id,join(chg.get(id),delta(old,d)))}else{gone.set(id,ver.get(id)||Date.now());chg.delete(id)}const c=chg.get(id);tx(['docs','pending'],(s,p)=>{d?s.put(d,id):s.delete(id);p.put(c||1,id)});flush(id)}
const offline=r=>r.status===0||/fetch|network|load failed|timeout/i.test(r.error?.message||'');
const denied=r=>r.status===401||r.status===403||['PGRST301','PGRST303','42501'].includes(r.error?.code);
// send one item. A save only goes through if nobody else saved in between; otherwise read theirs, lay our changes on top and try again.
async function send(id,d,c){const T=()=>sb.from('items'),swap=(doc,at)=>T().update({data:doc}).eq('user_id',uid).eq('id',id).eq('updated_at',at).select('updated_at');
 if(raw.has(id)){const r=await swap(d,raw.get(id));if(r.error)return r;if(r.data.length)return{data:r.data[0],doc:d}}
 for(let n=0;n<8;n++){if(n)await new Promise(k=>setTimeout(k,40+Math.random()*160*n));
  const r=await T().select('data,updated_at').eq('user_id',uid).eq('id',id).maybeSingle();if(r.error)return r;
  if(r.data){const doc=c?{...apply(r.data.data,c),id}:d,w=await swap(doc,r.data.updated_at);if(w.error)return w;if(w.data.length)return{data:w.data[0],doc}}
  else{const w=await T().insert({user_id:uid,id,data:d}).select('updated_at').single();if(!w.error)return{data:w.data,doc:d};if(w.error.code!=='23505')return w}}
 return{error:{message:'network busy'},status:0}}
async function flush(id){
 if(running.has(id)||!sb||needLogin){if(needLogin)failed.add(id);syncS();return}
 running.add(id);syncS();
 try{while(dirty.has(id)){dirty.delete(id);const d=S.get(id),c=chg.get(id);chg.delete(id);let r;
  try{r=d?await send(id,d,c):await sb.from('items').delete().eq('user_id',uid).eq('id',id)}catch(x){r={error:x,status:0}}
  if(!r.error){failed.delete(id);if(r.data){ver.set(id,Date.parse(r.data.updated_at));raw.set(id,r.data.updated_at)}else{if(ver.has(id)&&gone.has(id))gone.set(id,ver.get(id));ver.delete(id);raw.delete(id)}
   if(r.doc&&S.has(id)&&!same(r.doc,d)){const n=chg.get(id),m=n?apply(r.doc,n):r.doc;S.set(id,m);keep(id,m);if(ready){render(true)}}
   if(!dirty.has(id))await tx(['pending'],p=>{p.delete(id)});if(saveErr&&!failed.size){saveErr='';banner()}continue}
  if(c&&S.has(id))chg.set(id,join(c,chg.get(id)));failed.add(id);if(denied(r)){signIn('Please sign in again to keep syncing.')}else if(!offline(r)){saveErr='The last change is kept on this device but could not be synced yet.';banner()}break}
 }finally{running.delete(id);syncS();catchUp()}}
// news that arrived while we were saving the same item is fetched again once things are quiet
let missed=false,cu=0;const catchUp=()=>{if(!missed)return;clearTimeout(cu);cu=setTimeout(()=>{if(running.size||dirty.size||pulling)return catchUp();missed=false;pull()},400)};
const busy=id=>dirty.has(id)||running.has(id)||failed.has(id);
function take(id,data,at){const t=Date.parse(at);if(busy(id)&&t>(ver.get(id)||0)){missed=true;return false}if(busy(id)||gone.has(id)&&t<=gone.get(id)||t<(ver.get(id)||0))return false;gone.delete(id);ver.set(id,t);raw.set(id,at);const v={...data,id};if(JSON.stringify(S.get(id))===JSON.stringify(v))return false;S.set(id,v);keep(id,v);return true}
async function pull(){
 if(pulling||!sb||needLogin)return false;pulling=true;syncS();
 try{const t0=new Map(ver),rows=[];for(let i=0;;i+=500){const r=await sb.from('items').select('id,data,updated_at').eq('user_id',uid).order('id').range(i,i+499);if(r.error){if(denied(r))signIn('Please sign in again to keep syncing.');return false}rows.push(...r.data);if(r.data.length<500)break}
  let ch=false;const seen=new Set();for(const r of rows){seen.add(r.id);if(take(r.id,r.data,r.updated_at))ch=true}
  for(const id of[...S.keys()])if(!seen.has(id)&&!busy(id)&&ver.get(id)===t0.get(id)){S.delete(id);ver.delete(id);raw.delete(id);keep(id);ch=true}
  ls('sb-synced','1');if(ready&&ch){render(true)}return true
 }catch(x){return false}finally{pulling=false;syncS();catchUp()}}
async function sync(){if(!sb||needLogin)return;retry();await pull()}
let chan=null;function live(){if(chan)sb.removeChannel(chan);chan=sb.channel('items').on('postgres_changes',{event:'*',schema:'public',table:'items'},p=>{let ch=false;if(p.eventType==='DELETE'){const id=p.old?.id;if((!p.old?.user_id||p.old.user_id===uid)&&S.has(id)&&!busy(id)){S.delete(id);ver.delete(id);raw.delete(id);keep(id);ch=true}}else if(p.new?.user_id===uid&&p.new.data)ch=take(p.new.id,p.new.data,p.new.updated_at);if(ch&&ready){render(true)}}).subscribe(s=>{if(s==='SUBSCRIBED')pull()})}
// photos: private files, fetched with the login and then kept on the device
function photoUrl(p){if(urls.has(p))return urls.get(p);if(!asked.has(p)){asked.add(p);(async()=>{let b=await tx(['photos'],s=>s.get(p),'readonly');if(!b&&sb&&!needLogin){try{const r=await sb.storage.from('photos').download(p.slice(2));b=r.data;if(b)tx(['photos'],s=>{s.put(b,p)})}catch(x){}}if(!b){setTimeout(()=>asked.delete(p),15000);return}const u=URL.createObjectURL(b);urls.set(p,u);document.querySelectorAll('img[data-p]').forEach(i=>{if(i.dataset.p===p)i.src=u})})()}return''}
async function savePhoto(file){const url=URL.createObjectURL(file);let b,w;try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1500/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,im.naturalWidth*k);c.height=Math.max(1,im.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#0e0e0c';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);w=c.width/c.height;b=await new Promise(r=>c.toBlob(r,'image/jpeg',.84))}finally{URL.revokeObjectURL(url)}
 const path=uid+'/'+nid()+'.jpg',r=await sb.storage.from('photos').upload(path,b,{contentType:'image/jpeg',cacheControl:'31536000'});if(r.error)throw{upload:true};const p='a:'+path;await tx(['photos'],s=>{s.put(b,p)});urls.set(p,URL.createObjectURL(b));return p}
async function dropPhoto(p){if(!p?.startsWith?.('a:'))return;tx(['photos'],s=>{s.delete(p)});try{await sb.storage.from('photos').remove([p.slice(2)])}catch(x){}}
// sign in and out
function signIn(note){needLogin=true;$('lnote').textContent=note||'Sign in to open it.';$('lemail').value=email||'';$('login').hidden=false;inertAll(true);syncS()}
F.login=async f=>{const b=f.querySelector('button'),er=$('lerr');b.disabled=true;er.hidden=true;let r;try{r=await sb.auth.signInWithPassword({email:$('lemail').value.trim(),password:$('lpass').value})}catch(x){r={error:x}}b.disabled=false;
 if(r.error){er.hidden=false;er.textContent=/invalid login/i.test(r.error.message)?'That email and password do not match.':/fetch|network/i.test(r.error.message)?'No connection. Check your internet and try again.':'Sign-in did not work: '+r.error.message;return}
 $('lpass').value='';const u=r.data.user;if(ls('sb-uid')&&ls('sb-uid')!==u.id)await wipe();uid=u.id;email=u.email||'';ls('sb-uid',uid);ls('sb-email',email);needLogin=false;$('login').hidden=true;inertAll(false);if(ready){live();sync()}else first()};
async function wipe(){S.clear();ver.clear();raw.clear();chg.clear();gone.clear();dirty.clear();failed.clear();await tx(['docs','pending','photos'],(a,b,c)=>{a.clear();b.clear();c.clear()});['sb-synced','sb-uid','sb-email'].forEach(k=>ls(k,null));ready=false}
let sure=0;A.signout=async()=>{flushAll();retry();if((dirty.size||running.size||failed.size)&&Date.now()-sure>8000){sure=Date.now();toast('Some changes are not synced yet. Press Sign out again to leave without them.');return}try{await sb.auth.signOut({scope:'local'})}catch(x){}await wipe();location.replace(location.pathname)};
F.pass=async f=>{const a=$('np1').value,b=$('np2').value;if(a.length<10)return toast('Use at least 10 characters.');if(a!==b)return toast('The two passwords are not the same.');const r=await sb.auth.updateUser({password:a});if(r.error)return toast('Not changed: '+r.error.message);f.reset();toast('Password changed')};
// start
function start(){if(ready)return;ready=true;UI.enter=true;go();syncS()}
async function first(){$('load').textContent='Opening your second brain…';if(await pull()){start();live()}else if(!needLogin){$('load').innerHTML='It could not be reached. Check your internet.<br><br>'+btn('again','Try again')}}
A.again=()=>first();
const badKey=k=>{if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch(x){return false}};
(async()=>{
 if('serviceWorker'in navigator&&location.protocol!=='file:')updates();
 if(!/^https:\/\/[\w-]+\.supabase\.co\/?$/.test(cfg.url||'')||!cfg.key||/PASTE/.test(cfg.key)){$('load').textContent='Not set up yet. Add the project address and public key to config.js.';return}
 if(badKey(cfg.key)){$('load').textContent='Stopped: config.js holds a secret key. Replace it with the publishable key, and create a new secret key in Supabase.';return}
 sb=supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'second-brain-login',detectSessionInUrl:false}});
 idb=await openDb();uid=ls('sb-uid')||'';email=ls('sb-email')||'';
 if(!uid||!ls('second-brain-login'))return signIn();
 sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&!sure&&ls('sb-uid'))signIn('Please sign in again to keep syncing.')});
 if(ls('sb-synced')&&idb){const ks=await tx(['pending'],p=>p.getAllKeys(),'readonly')||[];const cs=await tx(['pending'],p=>p.getAll(),'readonly')||[];(await tx(['docs'],s=>s.getAll(),'readonly')||[]).forEach(d=>S.set(d.id,d));ks.forEach((k,i)=>{failed.add(k);if(!S.has(k))gone.set(k,Date.now());else chg.set(k,cs[i]?.set?cs[i]:delta({},S.get(k)))});start();live();sync()}else first();
})();
addEventListener('online',()=>{syncS();sync()});addEventListener('offline',syncS);setInterval(()=>failed.size&&retry(),20000);setInterval(()=>!document.hidden&&ready&&pull(),120000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)sync()});

// new versions: look for one when the planner is opened or comes back, then switch over when nothing is being typed
function updates(){const sw=navigator.serviceWorker;let had=!!sw.controller,due=false,last=0,reg=null;
 const swap=()=>{const f=document.activeElement;if(!due||$('dlg').open||!$('login').hidden&&$('lpass').value||/INPUT|TEXTAREA|SELECT/.test(f?.tagName)&&!document.hidden||dg)return;due=false;flushAll();setTimeout(()=>location.reload(),250)};
 const look=()=>{if(reg&&Date.now()-last>60000){last=Date.now();reg.update().catch(()=>{})}};
 sw.addEventListener('controllerchange',()=>{if(!had){had=true;return}due=true;swap()});
 sw.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;look()}).catch(()=>{});
 document.addEventListener('visibilitychange',()=>{swap();if(!document.hidden)look()});document.addEventListener('focusout',()=>setTimeout(swap,300));setInterval(()=>{swap();look()},15000)}

// Setup: throw away the saved copy of the app, never the data, and load the newest one
A.upd=async el=>{if(!navigator.onLine)return toast('You are offline. Try again with internet.');flushAll();el.disabled=true;el.textContent='Updating…';try{const r=await fetch('index.html',{cache:'reload'});if(!r.ok)throw 0;for(const k of await caches.keys())if(k.startsWith('second-brain-'))await caches.delete(k);await(await navigator.serviceWorker?.getRegistration())?.unregister();setTimeout(()=>location.reload(),300)}catch(x){el.disabled=false;el.textContent='Get the newest version';toast('The new version could not be reached. Try again in a minute.')}};
const appV=()=>{globalThis.caches?.keys().then(l=>{const v=l.filter(k=>k.startsWith('second-brain-')).pop(),n=$('appv');if(n&&v)n.textContent='Version '+v.slice(13,19)}).catch(()=>{})};
