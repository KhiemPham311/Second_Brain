// ---------- Focus: a timer for one task. The running timer is an item too, so it carries over to the phone and survives a reload ----------
const TM=()=>get('timer')||{},fel=t=>(t.acc||0)+(t.run?Math.max(0,Date.now()-t.run):0),FL=[15,25,45,60,90];
const fpref=(k,v)=>{let o={};try{o=JSON.parse(localStorage.getItem('sb-focus'))||{}}catch(x){}if(v!==undefined){o[k]=v;try{localStorage.setItem('sb-focus',JSON.stringify(o))}catch(x){}}return{awake:true,sound:true,note:false,len:25,...o}[k]};
const hm=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''),clk=ms=>{const s=Math.max(0,Math.round(ms/1000)),h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s/60)%60):pad(Math.floor(s/60)))+':'+pad(s%60)};
const fshow=t=>t.len?Math.ceil(Math.max(0,t.len*6e4-fel(t))/1000)*1000:Math.floor(fel(t)/1000)*1000,fsum=f=>sum(all('focus',f),x=>x.min),fname=t=>t.brk?'Break':get(t.task)?.title||t.title||'';
const planned=o=>{if(!o?.start||!o.end)return 0;const m=s=>{const[a,b]=s.split(':');return a*60+ +b};return Math.max(0,m(o.end)-m(o.start))};

// staying awake: the browser only allows this while the app can be seen, so it is asked for again each time it comes back
// it also stays awake for as long as the Record page is open
let ov=null;const stay=()=>!!TM().run&&fpref('awake')||page==='record'||!!ov?.wake;
let wl=null,wlb=false;async function awake(){const on=stay()&&!document.hidden&&'wakeLock'in navigator;if(!on){const w=wl;wl=null;w?.release().catch(()=>{})}else if(!wl&&!wlb){wlb=true;try{const w=await navigator.wakeLock.request('screen');wl=w;w.addEventListener('release',()=>{if(wl===w)wl=null;fnote()})}catch(x){}wlb=false;if(!stay()){wl?.release().catch(()=>{});wl=null}}fnote()}
const fnote=()=>{const n=$('fawake');if(n)n.textContent=!stay()?'':!('wakeLock'in navigator)?'This browser cannot keep the screen awake.':wl?'Your screen stays on while this window is visible.':'Your screen can turn off right now.'};

// the sound is booked ahead, because browsers slow down timers in the background
let ac=null,bell=null,bellAt=0;
function ring(at){const g=ac.createGain();g.gain.value=0;g.connect(ac.destination);const o=[659,880,1319].map((f,i)=>{const x=ac.createOscillator();x.frequency.value=f;x.connect(g);x.start(at+i*.18);x.stop(at+2.6);return x});g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.16,at+.03);g.gain.exponentialRampToValueAtTime(.001,at+2.5);return()=>{try{g.disconnect();o.forEach(x=>x.stop())}catch(x){}}}
function book(){if(bell){bell();bell=null}const t=TM();if(!ac||!t.run||!t.len||!fpref('sound'))return;bellAt=ac.currentTime+Math.max(0,t.len*6e4-fel(t))/1000;bell=ring(bellAt)}
function sound(){try{ac=ac||new AudioContext();if(ac.state!=='running')ac.resume().then(book);book()}catch(x){}}
document.addEventListener('pointerdown',()=>{if(ready&&TM().run&&!bell)sound()});
const tell=(h,b)=>{if(!fpref('note')||!('Notification'in window)||Notification.permission!=='granted')return;const o={body:b,icon:'icons/icon-192.png',tag:'focus'};navigator.serviceWorker?.ready.then(r=>r.showNotification(h,o)).catch(()=>{try{new Notification(h,o)}catch(x){}})};

function fstart(o){UI.fq='';put('timer',{t:'timer',task:undefined,title:undefined,brk:undefined,over:undefined,acc:0,...o,began:Date.now(),run:Date.now()});sound();ftick()}
// up: the countdown ran out by itself
function fstop(up){const t=TM();if(!t.began)return;const ms=t.len?Math.min(fel(t),t.len*6e4):fel(t),min=Math.round(ms/6e4),late=up&&fel(t)-t.len*6e4>9e4,name=fname(t);
 if(up&&bell&&ac?.state==='running'&&!late&&bellAt>ac.currentTime+.3){bell();bell=null;if(fpref('sound'))ring(ac.currentTime+.05)}else if(!up&&bell)bell();bell=null;
 if(!t.brk&&min)put('fc-'+t.began,{t:'focus',date:iso(new Date(t.began)),began:t.began,min,task:t.task,title:name||undefined},true);
 put('timer',{began:undefined,run:undefined,acc:undefined,over:t.brk||!min?undefined:min,brk:undefined,...(t.brk?{len:undefined}:{})});
 if(up){if(!late)tell(t.brk?'Break is over':'Time is up',t.brk?'Ready for the next one?':[name,min+' min'].filter(Boolean).join(', '));if(page!=='focus'||t.brk)toast(t.brk?'Break is over':'Time is up'+(name?': '+name:''))}else if(!min&&!t.brk)toast('Less than a minute, so nothing was saved');ftick()}
// after opening or waking up, give sync a moment first: the session may have been finished on another device
let ft='',fhold=Date.now()+8000;function ftick(){if(!ready)return;const t=TM(),ov=t.run&&t.len?fel(t)-t.len*6e4:-1;if(ov>=0&&!(ov>3000&&navigator.onLine&&Date.now()<fhold))return fstop(true);
 const s=t.began?clk(fshow(t)):'',c=$('fclk'),l=$('fline');if(c&&s)c.textContent=s;document.querySelectorAll('.fnav').forEach(b=>{if(b.textContent!==s)b.textContent=s});if(l&&t.began&&t.len)l.style.width=Math.min(100,fel(t)/t.len/600)+'%';
 const h=s?s+(t.run?'':' paused')+(fname(t)?', '+fname(t):''):'Second brain';if(h!==ft)document.title=ft=h;
 const k=[t.began,t.run,t.len].join();if(k!==ftick.k){ftick.k=k;if(ac)book()}if(!!wl!==(stay()&&!document.hidden))awake()}
setInterval(ftick,500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fhold=Date.now()+8000;ftick();awake()});

const fpick=()=>get(UI.ft)&&!get(UI.ft).done?get(UI.ft):null;
const frow=o=>{const m=fsum(x=>x.task===o.id),p=get(o.project)||get(o.goal)||get(o.video);return`<div class="row"><button class="t fo" data-a="fsel" data-id="${o.id}" aria-pressed="${UI.ft===o.id}">${e(o.title)}<small>${[o.date&&o.date!==today()?fmt(o.date,{weekday:'short',day:'numeric',month:'short'}):'',o.start?e(o.start)+(o.end?' to '+e(o.end):''):'',p?e(p.title):'',m?hm(m)+' so far':''].filter(Boolean).join(', ')}</small></button></div>`};
function flist(){const q=(UI.fq||'').trim().toLowerCase(),d=today(),op=all('task',o=>!o.done),h=t=>`<h3 class="mute sm" style="margin-top:14px;font-weight:400">${t}</h3>`,g=(t,l)=>l.length?h(t)+l.map(frow).join(''):'';
 if(q){const l=op.filter(o=>text(o).toLowerCase().includes(q)||(get(o.project)?.title||'').toLowerCase().includes(q)).sort((a,b)=>(a.date||'9')>(b.date||'9')?1:-1).slice(0,15);return l.length?l.map(frow).join(''):`<p class="empty">No open task called that. Press Enter to add it for today.</p>`}
 const now=op.filter(o=>o.date===d).sort(by('start')),late=op.filter(o=>o.date&&o.date<d).sort(by('date',-1)).slice(0,6),any=op.filter(o=>!o.date).reverse().slice(0,5),p=fpick(),x=p&&![...now,...late,...any].includes(p)?[p]:[];
 return g('Chosen',x)+g('Today',now)+g('Left over',late)+g('Any day',any)||'<p class="empty">No open tasks. Write one above, or just press Start.</p>'}
function fleft(){const t=TM(),nm=e(fname(t)),big=(s,l)=>`<div id="fclk" class="fclk" role="timer">${s}</div><div class="fbar"><i id="fline" style="width:${l}%"></i></div>`;
 if(t.began)return`<p class="fwhat">${nm||'Focusing'}</p>${big(clk(fshow(t)),t.len?Math.min(100,fel(t)/t.len/600):0)}<div class="acts fa">${btn(t.run?'fpause':'fgo',t.run?'Pause':'Continue','','btn fmain')}${btn('fstop',t.brk?'End break':'Finish')}${t.task&&get(t.task)?btn('fdone','Finish and tick off','','lnk'):''}${btn('fdrop','Discard','','lnk')}</div><p id="fawake" class="mute sm"></p>`;
 if(t.over)return`<p class="fwhat">${nm||'Focus session'}</p><div class="fclk">${hm(t.over)}</div><p class="mute">Saved.</p><div class="acts fa">${t.task&&get(t.task)&&!get(t.task).done?btn('fdone','Tick off the task','','btn fmain'):''}${btn('fbreak','Take a 5 min break')}${btn('fagain','Go again')}${btn('fnew','Choose another task','','lnk')}</div>`;
 const o=fpick(),p=planned(o),len=UI.fp&&p?p:fpref('len'),own=len&&!FL.includes(len)&&!(UI.fp&&p),c=(v,l,on,x='')=>btn('flen',l,`data-v="${v}" ${x} aria-pressed="${on}"`,'chip');
 return`<p class="fwhat">${o?e(o.title):'<span class="mute">No task chosen</span>'}</p><div class="fclk">${clk(len*6e4)}</div><div class="fbar"></div><div class="chips">${c(0,'No limit',!len)}${p?c(p,'As planned, '+hm(p),!!UI.fp,'data-n="p"'):''}${FL.map(m=>c(m,m+' min',!UI.fp&&len===m)).join('')}<label class="chip fown" ${own?'data-on':''}><input id="fown" type="number" inputmode="numeric" min="1" max="600" data-i="-" data-c="flen" value="${own?len:''}" placeholder="Other" aria-label="Other length in minutes">min</label></div><div class="acts fa">${btn('fbegin','Start','','btn fmain')}</div>`}
P.focus=()=>{const d=today(),t=TM(),w=monday(d),td=fsum(x=>x.date===d),wk=fsum(x=>x.date>=w),l=all('focus',x=>x.date===d).reverse(),tg=(k,n)=>btn('ftog',n,`data-v="${k}" aria-pressed="${!!fpref(k)}"`,'chip');setTimeout(()=>{ftick();fnote()},0);
 return top_('Focus',wk?`${hm(td)} today, ${hm(wk)} this week`:'')+`<div class="side fside"><section class="ftm">${fleft()}</section><div class="stackv">${t.began?'':`<section class="p"><header><h2>What are you working on?</h2></header><form data-s="fadd"><input id="fq" data-i="fq" data-id="" value="${e(UI.fq||'')}" placeholder="Find or add a task" aria-label="Find or add a task" autocomplete="off"></form><div id="flist">${flist()}</div></section>`}
 ${l.length?`<section class="p"><header><h2>Done today</h2></header>${l.map(x=>`<div class="row"><span class="t">${e(get(x.task)?.title||x.title||'Focus session')}<small>${new Date(x.began).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</small></span><label class="fmn"><input id="m-${x.id}" type="number" inputmode="numeric" min="1" max="1440" value="${x.min}" data-i="-" data-c="fmin" data-id="${x.id}" aria-label="Minutes">min</label>${btn('rm',ic(IC.x,16),`data-id="${x.id}" aria-label="Delete this session"`,'ic')}</div>`).join('')}</section>`:''}
 <section class="p"><header><h2>While the timer runs</h2></header><div class="chips">${tg('awake','Keep the screen on')}${tg('sound','Sound at the end')}${tg('note','Notification')}</div></section></div></div>`};
A.fsel=el=>{const i=el.dataset.id;UI.ft=UI.ft===i?'':i;UI.fp=0;if(TM().over)put('timer',{over:undefined},true);render()};
A.flen=el=>{const v=+el.dataset.v;UI.fp=el.dataset.n?1:0;if(!UI.fp)fpref('len',v);render()};
C.flen=el=>{if(!$('fclk'))return;const v=Math.round(+el.value);if(!(v>=1&&v<=600))return render();UI.fp=0;fpref('len',v);/* changed in place, so a click on Start right after typing still counts */$('fclk').textContent=clk(v*6e4);document.querySelectorAll('[data-a=flen]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));FL.includes(v)?el.parentNode.removeAttribute('data-on'):el.parentNode.setAttribute('data-on','')};
C.fmin=el=>{const v=Math.round(+el.value);setTimeout(()=>{if(v>=1&&v<=1440&&get(el.dataset.id))put(el.dataset.id,{min:v});else render()},0)};
I.fq=el=>{UI.fq=el.value;$('flist').innerHTML=flist()};
F.fadd=()=>{const v=$('fq').value.trim();if(!v)return;$('fq').value='';UI.fq='';const m=all('task',o=>!o.done&&o.title.toLowerCase()===v.toLowerCase())[0]||add('task',{title:v,date:today()},true);UI.ft=m.id;UI.fp=0;render()};
A.fbegin=()=>{const i=$('fown'),v=Math.round(+i?.value);if(i?.value&&v>=1&&v<=600){UI.fp=0;fpref('len',v)}const o=fpick(),p=UI.fp&&planned(o);fstart({task:o?.id,title:o?.title,len:p||fpref('len')||undefined})};
A.fpause=()=>{const t=TM();put('timer',{acc:fel(t),run:undefined});ftick()};A.fgo=()=>{put('timer',{run:Date.now()});sound();ftick()};A.fstop=()=>fstop();
A.fdone=()=>{const t=TM(),i=t.task;if(t.began)fstop();if(get(i))put(i,{done:true,at:today()},true);UI.ft='';put('timer',{over:undefined,task:undefined,title:undefined});toast('Ticked off',()=>put(i,{done:false,at:undefined}))};
A.fdrop=()=>{const o=TM(),b={task:o.task,title:o.title,len:o.len,began:o.began,acc:fel(o),brk:o.brk,over:undefined,t:'timer'};put('timer',{began:undefined,run:undefined,acc:undefined,brk:undefined,over:undefined});ftick();toast('Discarded',()=>{put('timer',{...b,run:Date.now()});ftick()})};
A.fbreak=()=>{const i=TM().task;UI.ft=i||'';fstart({len:5,brk:true})};A.fagain=()=>{const t=TM(),o=get(t.task);fstart({task:o?.id,title:t.title,len:t.len})};
A.fnew=()=>{UI.ft='';put('timer',{over:undefined,task:undefined,title:undefined})};
A.ftog=async el=>{const k=el.dataset.v,on=!fpref(k);if(k==='note'&&on){if(!('Notification'in window))return toast('This browser has no notifications. On iPhone, add the app to the Home Screen first.');if(await Notification.requestPermission()!=='granted')return toast('Notifications are blocked for this app in your browser settings.')}fpref(k,on);render();if(k==='sound')book();awake()};
A.ffrom=()=>{const id=dlg.id;F.form();if(dlg)return;if(TM().began){location.hash='focus';return toast('Finish the running session first')}UI.ft=id;UI.fp=0;if(TM().over)put('timer',{over:undefined},true);page==='focus'?render():location.hash='focus'};
B.timer=['Focus timer','focus',1,[1,2,3],()=>{const t=TM(),m=fsum(x=>x.date===today());return`<div class="row"><a class="t" href="#focus">${t.began?e(fname(t)||'Focusing')+`<small>${t.run?'Running':'Paused'}</small>`:'Start a focus session'+(m?`<small>${hm(m)} today</small>`:'')}</a></div>`}];
