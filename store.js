// ---------- The items in memory. Saving, syncing and the copy on the device are in cloud.js ----------
const S=new Map(),dirty=new Set(),running=new Set(),failed=new Set();
let ready=false,saveErr='',needLogin=false,pulling=false;const mode='cloud';
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const all=(t,f)=>{const r=[];for(const d of S.values())if(d.t===t&&(!f||f(d)))r.push(d);return r.sort((a,b)=>(a.c||0)-(b.c||0))};
const get=id=>S.get(id);
function put(id,patch,quiet){if(!ready)return;const was=S.get(id),o=was||{id,c:Date.now()},n={...o,...patch,id,u:Date.now()};for(const k in n)if(n[k]===undefined)delete n[k];S.set(id,n);changed(id,was);if(!quiet)render();return n}
const add=(t,o,quiet)=>put(nid(),{t,...o},quiet);
function del(id){if(!ready)return;const o=S.get(id);if(!o)return;let undone=false;S.delete(id);changed(id);render();
 toast('Deleted',()=>{undone=true;S.set(id,o);changed(id);render()});const ph=[o.photo,...(Array.isArray(o.board)?o.board:[])].filter(x=>/^a:/.test(x||''));if(ph.length)setTimeout(()=>{if(!undone)ph.forEach(dropPhoto)},9000)}
const retry=()=>{for(const id of[...failed])if(!running.has(id)){dirty.add(id);flush(id)}};
function syncS(){const off=!navigator.onLine,wait=running.size||dirty.size;$('rec').className=saveErr?'bad':wait?'busy':'';
 $('sync').textContent=!ready?'':off?(failed.size||wait?'Offline, will sync later':'Offline'):needLogin?'Sign in to sync':failed.size?(saveErr?'Not saved yet':'Waiting to sync'):wait?'Saving…':'Saved and synced'}
const downloads={async save({filename,data}){const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)}};
