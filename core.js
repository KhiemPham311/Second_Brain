// ---------- helpers ----------
const $=i=>document.getElementById(i),P={},A={},C={},I={},F={},UI={};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d||1)};
const today=()=>iso(new Date()),addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)},diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const dow=s=>(D(s).getDay()+6)%7,monday=s=>addD(s,-dow(s)),weekOf=s=>[0,1,2,3,4,5,6].map(i=>addD(monday(s),i)),addM=(ym,n)=>{const[y,m]=ym.split('-').map(Number);return iso(new Date(y,m-1+n,1)).slice(0,7)};
const fmt=(s,o)=>s?D(s).toLocaleDateString('en-GB',o||{day:'numeric',month:'short'}):'',long={weekday:'long',day:'numeric',month:'long'},DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const by=(k,r=1)=>(a,b)=>((a[k]||'')>(b[k]||'')?1:(a[k]||'')<(b[k]||'')?-1:0)*r,sum=(a,f)=>a.reduce((x,y)=>x+(+f(y)||0),0),plural=(n,w)=>n+' '+w+(n===1?'':'s');
const until=s=>{const n=diff(today(),s);return n===0?'today':n===1?'tomorrow':n<0?plural(-n,'day')+' ago':'in '+plural(n,'day')};
const ic=(p,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const IC={check:'M5 12.5l4.500 4.500L19 7.500',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',x:'M6 6l12 12M18 6L6 18',today:'M3 5h18v14H3zM3 10h18M3 14.500h18M9 5v14',inbox:'M4 13l2.500-8h11l2.500 8v6H4zM4 13h5l1.500 3h3l1.500-3h5',calendar:'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5',goals:'M6 21V4h12l-3 4 3 4H6',projects:'M3 6h7l2 2h9v11H3z',studio:'M3 9h18v11H3zM3 9l2-5 16 2-.500 3M9 4.500L7.500 9M14 5L12.500 9',clients:'M4 8h16v11H4zM9 8V5h6v3M4 13h16',library:'M4 5h16v14H4zM4 15l5-5 5 5 2.500-2.500L20 16M15.500 9h.01',notes:'M6 3h9l4 4v14H6zM9 11h7M9 15h7',review:'M4 12a8 8 0 1 1 2.500 5.800M4 19v-5h5M12 8v4l3 2',settings:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',more:'M5 12h.01M12 12h.01M19 12h.01'};
const chk=ic(IC.check,16).replace('stroke-width="2"','stroke-width="3.5"');
const btn=(a,l,x='',c='btn')=>`<button class="${c}" data-a="${a}" ${x}>${l}</button>`,newB=(t,l,x='',c='btn')=>btn('new',l,`data-t="${t}" ${x}`,c);
const ck=(a,on,label,x='')=>`<button class="ck" role="checkbox" aria-checked="${!!on}" aria-label="${e(label)}" data-a="${a}" ${x}><i>${chk}</i></button>`;
const chips=(n,opts,cur)=>`<div class="chips">${opts.map(o=>Array.isArray(o)?o:[o,o]).map(([v,l])=>btn('flt',e(l),`data-n="${n}" data-v="${e(v)}" aria-pressed="${v===cur}"`,'chip')).join('')}</div>`;
const bar=(v,m,k)=>`<div class="bar" ${k?`style="--k:var(--${k})"`:''}><i style="width:${m?Math.min(100,v/m*100):0}%"></i></div>`;
const step=(a,label,w)=>btn(a,ic(IC.left),`data-n="-1" aria-label="Previous ${w}"`,'ic')+`<b>${label}</b>`+btn(a,ic(IC.right),`data-n="1" aria-label="Next ${w}"`,'ic');
const qa=(t,ph,x='',k='')=>`<form class="qa" data-s="quick" data-t="${t}" ${x}><input id="qa-${t}${k}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="btn">Add</button></form>`;
const top_=(t,s,acts='')=>`<div class="top"><div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div><div class="acts">${acts}</div></div>`;
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const src=p=>typeof p==='string'&&/^a:.+\//.test(p)?photoUrl(p)||BLANK:'';
const img=(p,alt='')=>src(p)?`<img src="${e(src(p))}" data-p="${e(p)}" alt="${e(alt)}">`:'';
const web=u=>/^https?:\/\//.test(u||'')?u:'',host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(x){return''}};
const AREAS=['School','Work','Content','Life'],area=o=>{const a=o.area||get(o.project)?.area||get(o.goal)?.area||get(o.video)&&'Content';return AREAS.includes(a)?a:o.t==='video'?'Content':['job','client'].includes(o.t)?'Work':'Life'};
const dot=()=>'',lab=a=>a==='Content'?'Creative':a,AO=AREAS.map(a=>[a,lab(a)]),AP=[['School','School'],['Content','Creative'],['Life','Life'],['Work','For someone else']];
// Personal is everything of his own; For others is anything with a client, or work done for someone else
const others=o=>{if(!o||o.t==='goal'||o.t==='habit')return false;if(['client','job'].includes(o.t)||o.client||o.kind==='Client video')return true;const p=get(o.project);return p?others(p):o.t==='video'?false:area(o)==='Work'},grp=o=>others(o)?'For others':'Personal';
const opt=(k,d)=>S.get('settings')?.[k]??d,cur=()=>opt('cur','Kč'),cash=n=>(+n||0).toLocaleString('cs-CZ')+' '+e(cur());
const link=o=>o.t==='video'?'#v-'+o.id:o.t==='note'?'#n-'+o.id:o.t==='project'?'#p-'+o.id:o.t==='client'?'#c-'+o.id:'';

// ---------- toast, render ----------
let tt;function toast(m,undo){const b=$('toast');b.textContent=m;b.classList.remove('tick');if(undo){const u=document.createElement('button');u.textContent='Undo';u.onclick=()=>{undo();b.className=''};b.append(u)}b.className=undo?'on tick':'on';clearTimeout(tt);tt=setTimeout(()=>b.className='',undo?8000:3000);($('dlg').open?$('dlg'):document.body).append(b)}
function banner(){let b=$('warn');if(!saveErr){b?.remove();return}if(!b){b=document.createElement('p');b.id='warn';b.className='warn';b.setAttribute('role','alert');$('side').after(b)}b.textContent=saveErr}
const NAV=[['Dashboard',[['today','Dashboard'],['inbox','Inbox'],['focus','Focus'],['calendar','Calendar'],['notes','All notes'],['review','Weekly review'],['settings','Setup']]],['Personal',[['goals','Goals'],['habits','Habits'],['routine','Routine'],['school','School'],['videos','Videos'],['projects-personal','Projects'],['notes-personal','Notes'],['year','Year in frames']]],['For others',[['clients','Clients'],['projects','Projects'],['videos-others','Videos'],['notes-others','Notes']]],['Library',[['watch','Watchlist'],['refs','References'],['gear','Gear'],['record','Record']]]];
// old page names still work
const ALIAS={studio:'videos',youtube:'videos',films:'videos',library:'refs','projects-life':'projects-personal','projects-studio':'projects-personal','notes-life':'notes-personal','notes-studio':'notes-personal','notes-work':'notes-others'};
const wait={},later=(k,f)=>{clearTimeout(wait[k]?.t);wait[k]={f,t:setTimeout(()=>{delete wait[k];f()},450)}},flushAll=()=>{for(const k in wait){clearTimeout(wait[k].t);const f=wait[k].f;delete wait[k];f()}};
let page='today',arg='',stale=false;
function render(remote){
 if(!ready)return;flushAll();const m=$('main'),f=document.activeElement;
 if(remote&&m.contains(f)&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)){stale=true;return}stale=false;
 const keep={},sc={};m.querySelectorAll('input[id]:not([data-i]),textarea[id]:not([data-i])').forEach(x=>{if(x.value&&x.type!=='file')keep[x.id]=x.value});m.querySelectorAll('[data-keep]').forEach(x=>sc[x.dataset.keep]=[x.scrollLeft,x.scrollTop]);
 const inm=m.contains(f),fid=inm?f.id:'',sel=fid&&/text|search|area/.test(f.type)?[f.selectionStart,f.selectionEnd]:null,key=x=>['a','id','k','n','v','d'].map(k=>x.dataset[k]).join('|'),fk=inm&&!fid&&f.dataset.a?key(f):'';
 // Safari can jump to the top when the whole page is swapped: hold the height, then put the scroll back
 const top=UI.enter?-1:scrollY,hold=()=>{if(top>=0&&Math.abs(scrollY-top)>1)scrollTo(0,top)};if(top>0)m.style.minHeight=m.offsetHeight+'px';
 const sn=snap();m.classList.toggle('enter',!!UI.enter);UI.enter=false;m.innerHTML=P[page]()+pageAfter();panel();
 for(const i in keep)if($(i))$(i).value=keep[i];
 m.querySelectorAll('[data-keep]').forEach(x=>{const s=sc[x.dataset.keep];if(s)[x.scrollLeft,x.scrollTop]=s});
 if(fid&&$(fid)){$(fid).focus({preventScroll:true});if(sel)try{$(fid).setSelectionRange(...sel)}catch(x){}}else if(fk)for(const x of m.querySelectorAll('[data-a]'))if(key(x)===fk){x.focus({preventScroll:true});break}
 const here=page==='video'?(others(get(arg))?'videos-others':'videos'):page==='project'?home(get(arg)||{t:'job'})[0]:page==='client'?'clients':page==='worked'?'videos':page,n=all('item').length,a=([k,l])=>`<a href="#${k}" ${k===here?'aria-current="page"':''}>${l}${k==='inbox'&&n?` <b>${n}</b>`:k==='focus'?` <b class="fnav">${TM().began?clk(fshow(TM())):''}</b>`:''}</a>`,ls=x=>x.map(a).join(''),[dash,...groups]=NAV,g=NAV.find(x=>x[1].some(p=>p[0]===here));
 $('nav').innerHTML=`<section>${ls(dash[1].slice(0,5))}</section>${groups.map(([t,l])=>`<section><h3>${t}</h3>${ls(l)}</section>`).join('')}<section>${ls(dash[1].slice(5))}</section>`;
 m.insertAdjacentHTML('afterbegin',`<nav class="sub" aria-label="${g[0]} pages">${ls(g[1])}</nav>`);const c=m.querySelector('.sub [aria-current]');if(c)c.parentNode.scrollLeft=c.offsetLeft-60;
 const tb=NAV.map(x=>`<a href="#${x[1][0][0]}" ${x===g?'aria-current="true"':''}>${x[0]}</a>`);tb.splice(2,0,btn('omni',ic('M12 5v14M5 12h14',24),'aria-label="Capture or find"','plus'));$('tabs').innerHTML=tb.join('');
 play(sn);opaint();m.style.minHeight='';hold();if(top>0)requestAnimationFrame(hold);
}
function go(){flushAll();const h=ALIAS[location.hash.slice(1)]||location.hash.slice(1),was=page+arg;if(h.startsWith('v-')&&get(h.slice(2))?.t==='video'){page='video';arg=h.slice(2)}else if(h.startsWith('p-')&&get(h.slice(2))?.t==='project'){page='project';arg=h.slice(2)}else if(h.startsWith('c-')&&get(h.slice(2))?.t==='client'){page='client';arg=h.slice(2)}else if(h.startsWith('n-')&&get(h.slice(2))?.t==='note'){arg=h.slice(2);const g=ng(get(arg));page=page==='notes'||!g?'notes':g==='Personal'?'notes-personal':'notes-others'}else{page=P[h]&&h!=='video'&&h!=='project'&&h!=='client'?h:'today';arg=''}if(page+arg!==was){if(innerWidth<=900)UI.np=false;UI.ng=undefined;$('main').innerHTML='';scrollTo(0,0);UI.enter=true;if($('dlg').open&&!dlg)$('dlg').close()}render()}
A.shut=()=>{if(dlg)shut();else $('dlg').close()};
function modal(t,body){if($('dlg').open)A.shut();document.body.append($('toast'));$('dlg').innerHTML=`<div class="f"><div class="dh"><h2>${t}</h2>${btn('shut',ic(IC.x),'aria-label="Close"','ic')}</div>${body}</div>`;$('dlg').showModal()}

// ---------- what each kind of thing has; one form serves them all ----------
const STG=['Idea','Script','Prep','Shoot','Edit','Publish','Out'],JST=['Lead','Quoted','Booked','Shooting','Editing','Delivered','Paid'],YT=['YouTube video','Vlog','Reel or Short'],FM=['Short film','Spec ad','Client video','Music video'],VK=[...YT,...FM],GK=['Camera','Lens','Audio','Light','Support','Filter','Storage','Bag','Other'],RK=['Shot','Edit','Sound','Story','Location','Colour','Other'];
const T={
 item:{n:'Capture',f:[['title','Thought','area',1],['link','Link','text']]},
 task:{n:'Task',f:[['title','What needs doing','text',1],['date','Day','date',,'h'],['prio','Priority','sel',[['','Normal'],['1','Top priority']],'h'],['start','From','time',,'h'],['end','To','time',,'h'],['goal','Moves this goal','ref','goal'],['project','Part of project','ref','project'],['step','Step','step'],['area','Area','sel',[['','From its goal or project'],...AO]],['notes','Notes','area']]},
 event:{n:'Event',f:[['title','What is it','text',1],['kind','Kind','sel',['Event','Exam','Deadline','Class','Trip'],'h'],['area','Area','sel',AP,'h'],['date','Day','date',1,'h'],['to','Last day, if longer','date',,'h'],['start','Starts','time',,'h'],['end','Ends','time',,'h'],['repeat','Repeats','sel',[['','Never'],['weekly','Every week'],['monthly','Every month'],['yearly','Every year']],'h'],['until','Repeat until','date',,'h'],['place','Place','text'],['project','Part of project','ref','project'],['notes','Notes','area']]},
 goal:{n:'Goal',f:[['title','Goal','text',1],['area','Area','sel',AO,'h'],['by','By when','date',,'h'],['why','Why it matters','area'],['steps','Milestones','list'],['done','Reached','chk']]},
 habit:{n:'Habit',f:[['title','Habit','text',1],['goal','Days a week','num',,'h',5],['place','Where','text',,'h'],['cue','After what? Something you already do, like: I make coffee','text'],['tiny','Two-minute version for bad days, like: read one page','text'],['who','Who it makes you, like: someone who makes films','text']]},
 project:{n:'Project',f:[['title','Project','text',1],['area','Area','sel',AP,'h'],['status','Status','sel',['Active','Waiting','Someday','Finished'],'h'],['from','Started','date',,'h'],['due','Finish by','date',,'h'],['client','For client','mk','client'],['goal','Moves this goal','ref','goal'],['link','Link','text'],['notes','Notes','area']]},
 video:{n:'Video',f:[['title','Working title','text',1],['kind','Kind','sel',VK,'h'],['stage','Stage','sel',STG,'h'],['shoot','Shoot day','date',,'h'],['date','Publish on','date',,'h'],['project','Part of project','ref','project'],['hook','The idea in one line','area'],['photo','Key frame','photo']]},
 job:{n:'Client job',f:[['title','Job','text',1],['client','Client','mk','client'],['project','Part of project','ref','project'],['stage','Stage','sel',JST,'h'],['price','Price','num',,'h'],['shoot','Shoot day','date',,'h'],['date','Deliver by','date',,'h'],['dl','What you deliver','list'],['notes','Brief and notes','area']]},
 client:{n:'Client',f:[['title','Name','text',1],['contact','Contact','text'],['link','Website or profile','text'],['notes','Notes','area']]},
 ref:{n:'Reference',f:[['title','What caught your eye','text',1],['link','Link','text'],['photo','Frame or photo','photo'],['kind','Kind','sel',RK],['notes','What to steal from it','area']]},
 gear:{n:'Gear',f:[['title','Name','text',1],['kind','Kind','sel',GK,'h'],['own','Status','sel',['Have it','Want it'],'h'],['price','Price','num',,'h'],['link','Link','text',,'h'],['notes','Notes','area']]},
 film:{n:'Film',f:[['title','Film or series','text',1],['by','Director','text',,'h'],['year','Year','num',,'h'],['status','Status','sel',['To watch','Watched'],'h'],['rate','Your rating out of 10','num',,'h'],['photo','A frame you love','photo'],['link','Link','text'],['notes','What to learn from it','area']]},
 note:{n:'Note',f:[]}};
let dlg=null;
const lrow=(k,d,t,id='')=>`<div class="lr"><input type="checkbox" aria-label="Done" ${d?'checked':''} style="width:20px;height:20px;accent-color:var(--ink)"><input value="${e(t)}" data-l="${k}" aria-label="List item" placeholder="Add one more">${btn('lrm',ic(IC.x,16),'type="button" aria-label="Remove"','ic')}</div>`;
const pfield=v=>`<div class="pf">${img(v)}<span class="btn alt fb">${v?'Change':'Choose a photo'}<input type="file" accept="image/*" data-c="pf" aria-label="Choose a photo"></span>${v?btn('pfx','Remove','type="button"','lnk'):''}</div>`;
function field([k,l,t,o,h,dv],v){v=v??dv??'';const i='f-'+k,L=x=>`<label class="fl">${l}${x}</label>`;
 if(t==='area')return L(`<textarea id="${i}">${e(v)}</textarea>`);
 if(t==='sel')return L(`<select id="${i}">${o.map(x=>{const a=Array.isArray(x)?x:[x,x];return`<option value="${e(a[0])}" ${a[0]===v?'selected':''}>${e(a[1])}</option>`}).join('')}</select>`);
 if(t==='ref'){const a=all(o,x=>x.id===v||!(x.done||x.status==='Finished'));return a.length?L(`<select id="${i}"><option value="">None</option>${a.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${e(x.title)}</option>`).join('')}</select>`):''}
 if(t==='step'){const a=get(dlg.was.project)?.steps||[];return a.length?L(`<select id="${i}"><option value="">None</option>${a.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${e(x.x)}</option>`).join('')}</select>`):''}
 if(t==='mk')return L(`<input id="${i}" list="${i}-l" value="${e(get(v)?.title??v)}" placeholder="Pick one or type a new name" autocomplete="off"><datalist id="${i}-l">${all(o).map(x=>`<option value="${e(x.title)}">`).join('')}</datalist>`);
 if(t==='list')return`<div class="fl" data-list="${k}"><span>${l}</span><div>${[...(v||[]),{x:''}].map(r=>lrow(k,r.d,r.x)).join('')}</div></div>`;
 if(t==='photo')return`<div class="fl"><span>${l}</span>${pfield(v)}</div>`;
 if(t==='chk')return`<label style="display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" id="${i}" ${v?'checked':''} style="width:20px;height:20px;accent-color:var(--ink)">${l}</label>`;
 return L(`<input id="${i}" type="${{text:'text',date:'date',time:'time',num:'number'}[t]}" ${t==='num'?'min="0" step="any" inputmode="decimal"':''} value="${e(v)}" autocomplete="off">`)}
function openForm(t,id,defs={}){const o=id?get(id):defs;if(!o)return;if($('dlg').open)A.shut();dlg={t,id,was:o,photo:o.photo||'',fresh:[]};
 let out='',buf=[];const fl=()=>{while(buf.length)out+=buf.length>1?`<div class="two">${buf.shift()}${buf.shift()}</div>`:buf.shift()};
 for(const f of T[t].f){const x=field(f,o[f[0]]);if(!x)continue;if(f[4]==='h')buf.push(x);else{fl();out+=x}}fl();document.body.append($('toast'));
 $('dlg').innerHTML=`<form class="f" data-s="form" novalidate><div class="h"><h2>${id?T[t].n:'New '+T[t].n.toLowerCase()}</h2>${btn('shut',ic(IC.x),'type="button" aria-label="Close"','ic')}</div>${out}${id?formNotes(id):''}<p class="err" role="alert" hidden></p><div class="foot">${id?`<span class="acts">${btn('delForm','Delete','type="button"','lnk')}${t==='task'&&!o.done?btn('ffrom','Focus on this','type="button"','lnk'):''}</span>`:'<span></span>'}<button class="btn">Save</button></div></form>`;$('dlg').showModal();if(!id)$('dlg').querySelector('input:not([type=file]),textarea')?.focus()}
function readForm(){const o={};for(const[k,,t]of T[dlg.t].f){const x=$('f-'+k);if(t==='list')o[k]=[...$('dlg').querySelectorAll(`[data-list="${k}"] .lr`)].map(r=>({x:r.querySelector('[data-l]').value.trim(),d:r.querySelector('[type=checkbox]').checked})).filter(r=>r.x);else if(t==='photo')o[k]=dlg.photo;else if(!x)o[k]=dlg.was[k]??'';else o[k]=t==='chk'?x.checked:t==='num'?(x.value===''?'':+x.value):x.value.trim()}return o}
function shut(saved){if(!dlg)return;if(!saved)dlg.fresh.forEach(dropPhoto);dlg=null;$('dlg').close();document.body.append($('toast'));$('dlg').innerHTML=''}
F.form=()=>{const o=readForm(),{t,id,was}=dlg,er=$('dlg').querySelector('.err'),bad=(k,m)=>{er.hidden=false;er.textContent=m;$('f-'+k).focus()};
 for(const[k,l,,r]of T[t].f)if(r===1&&!o[k])return bad(k,l+' is needed.');if(o.to&&o.to<o.date)return bad('to','The last day is before the first.');
 for(const[k,,ty,of]of T[t].f)if(ty==='mk'&&o[k]){const n=o[k].toLowerCase();o[k]=(all(of).find(x=>x.title.trim().toLowerCase()===n)||add(of,{title:o[k]},true)).id}if(t==='job'&&!o.client&&get(o.project)?.client)o.client=get(o.project).client;if(o.link&&!web(o.link))o.link='https://'+o.link;if(was.photo&&was.photo!==o.photo)dropPhoto(was.photo);if(t==='task'&&o.step&&!get(o.project)?.steps?.some(s=>s.id===o.step))o.step='';if(t==='goal'&&o.done&&!was.done)o.at=today();
 const nw=id||nid(),x=id?{}:Object.fromEntries(Object.entries(was).filter(([k])=>!(k in o)));shut(true);put(nw,{t,...x,...(t==='video'&&!id?blank(o.kind):{}),...o});if(!id&&(t==='video'||t==='project'||t==='client'))location.hash=t[0]+'-'+nw};
A.new=el=>{const{t,a,k,n,...d}=el.dataset;openForm(t,null,{...(t==='event'?{date:UI.day||today()}:{}),...d})};
A.open=el=>{const o=get(el.dataset.id);if(!o)return;if(o.t==='note'){if($('dlg').open)A.shut();return openNote(o.id)}if(link(o)){if($('dlg').open)A.shut();location.hash=link(o).slice(1)}else openForm(o.t,o.id)};
A.delForm=()=>{const i=dlg.id;shut(true);if(page==='video'&&i===arg)location.hash=others(get(i))?'videos-others':'videos';if(page==='project'&&i===arg)location.hash=home(get(i))[0];if(page==='client'&&i===arg)location.hash='clients';del(i)};
A.lrm=el=>{const p=el.closest('.lr');if(p.parentNode.children.length>1)p.remove();else p.querySelector('[data-l]').value=''};
A.pfx=el=>{dlg.photo='';el.closest('.pf').outerHTML=pfield('')};
C.pf=async el=>{const d=dlg,f=el.files[0];if(!f)return;if(!navigator.onLine||needLogin)return toast('Adding a photo needs internet. Try again when you are online.');toast('Adding photo…');try{const p=await savePhoto(f);if(dlg!==d){dropPhoto(p);return}d.photo=p;d.fresh.push(p);$('dlg').querySelector('.pf').outerHTML=pfield(p);toast('Photo added')}catch(x){toast('That photo could not be added. Try a JPG or PNG.')}};
A.flt=el=>{const n=el.dataset.n,v=el.dataset.v,t=n==='z'&&el.closest('.tl');UI[n]=v;if(!t)return render();t.outerHTML=timeline();document.querySelector(`.tl [data-v="${v}"]`)?.focus({preventScroll:true})};
A.done=el=>{const o=get(el.dataset.id);put(o.id,{done:!o.done,at:o.done?undefined:today()})};
F.quick=f=>{const i=f.querySelector('input'),v=i.value.trim();if(!v)return;i.value='';const{t,s,...d}=f.dataset;add(t,{title:v,...d})};
// fields that save as you type
I.fld=el=>{const{id,k}=el.dataset,v=el.value;later(id+k,()=>{if(get(id))put(id,{[k]:v},true)})};
C.fld=el=>{const{id,k}=el.dataset;put(id,{[k]:el.value})};
// lists inside an item
const lst=(id,k)=>structuredClone(get(id)?.[k]||[]);
A.li=el=>{const{id,k,n}=el.dataset,l=lst(id,k);if(l[n])l[n].d=!l[n].d;put(id,{[k]:l})};
A.ldel=el=>{const{id,k,n}=el.dataset,o=lst(id,k),l=lst(id,k);l.splice(n,1);put(id,{[k]:l});toast('Removed',()=>put(id,{[k]:o}))};
I.lf=el=>{const{id,k,n,j}=el.dataset,v=el.value;later([id,k,n,j].join(),()=>{const l=lst(id,k);if(l[n]){l[n][j]=v;put(id,{[k]:l},true)}})};
F.ladd=f=>{const{id,k}=f.dataset,i=f.querySelector('input'),v=i.value.trim();if(!v)return;i.value='';const l=lst(id,k),last=l.at(-1);l.push({x:v,d:false,...(k==='shots'&&last?.place?{place:last.place}:{})});put(id,{[k]:l})};
const elist=(o,k,ph,tick=true)=>(o[k]||[]).map((s,i)=>`<div class="lr ${tick?'':'pl'}">${tick?ck('li',s.d,s.x,`data-id="${o.id}" data-k="${k}" data-n="${i}"`):''}<input id="l-${k}-${i}" data-i="lf" data-id="${o.id}" data-k="${k}" data-n="${i}" data-j="x" value="${e(s.x)}" aria-label="${ph}">${btn('ldel',ic(IC.x,16),`data-id="${o.id}" data-k="${k}" data-n="${i}" aria-label="Remove ${e(s.x)}"`,'ic')}</div>`).join('')+`<form class="qa" data-s="ladd" data-id="${o.id}" data-k="${k}"><input id="la-${k}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="btn">Add</button></form>`;

// ---------- one box to capture and to find ----------
const text=o=>[o.title,o.body,o.notes,o.hook,o.script,cname(o),o.why,o.link,o.place,o.next,o.by,o.t==='project'&&(o.steps||[]).map(s=>s.x).join(' ')].filter(Boolean).join(' ');
A.omni=()=>{modal('Capture or find',`<form data-s="omni"><input id="q" data-i="q" placeholder="Type a thought, a link or a search" aria-label="Type a thought, a link or a search" autocomplete="off"></form><div id="qr"><p class="mute">Press Enter to drop it in your inbox and sort it later.</p></div>`);$('q').focus()};
const split=v=>{const m=v.match(/https?:\/\/\S+/);return m?{title:v.replace(m[0],'').trim()||host(m[0])||m[0],link:m[0]}:{title:v}};
I.q=el=>{const v=el.value.trim(),q=v.toLowerCase();$('qr').innerHTML=!v?'<p class="mute">Press Enter to drop it in your inbox and sort it later.</p>':`<div class="chips" style="margin-bottom:12px">${[['item','Save to inbox'],['task','Task for today'],['video','Video idea'],['note:Personal','Personal note'],['note:For others','Note for others'],['film','Film to watch'],['ref','Reference']].map(([t,l],i)=>btn('cap',l,`data-t="${t}" ${i?'':'aria-pressed="true"'}`,'chip')).join('')}</div>`+[...S.values()].filter(o=>T[o.t]&&text(o).toLowerCase().includes(q)).sort((a,b)=>String(b.title).toLowerCase().includes(q)-String(a.title).toLowerCase().includes(q)||(b.u||0)-(a.u||0)).slice(0,20).map(o=>`<div class="row"><button class="t" data-a="open" data-id="${o.id}">${e(o.title||'Untitled')}<small>${T[o.t].n}${o.date?', '+fmt(o.date):''}${o.stage?', '+e(o.stage):''}</small></button></div>`).join('')};
function capture(t,v,kind=VK[0]){if(!v||!ready)return;const s=split(v);const ngr=t.startsWith('note:')?t.slice(5):'';if(ngr)t='note';if(t==='video')add(t,{...blank(kind),stage:'Idea',kind,...s});else if(t==='note')add(t,{title:s.title.slice(0,90),body:v.length>90||s.link?v:'',grp:ngr});else add(t,{...s,...(t==='task'?{date:today()}:t==='ref'?{kind:'Other'}:t==='film'?{status:'To watch'}:{})});toast('Saved to '+{item:'your inbox',task:'today',video:'your videos',note:({Personal:'personal notes','For others':'notes for others'}[ngr]||'your notes'),ref:'your references',film:'your watchlist'}[t])}
A.cap=el=>{const v=$('q').value.trim();A.shut();capture(el.dataset.t,v)};F.omni=()=>{const v=$('q').value.trim();if(!v)return;A.shut();capture('item',v)};
F.catch=()=>{const i=$('catch'),v=i.value.trim();i.value='';capture('item',v)};

// ---------- everything with a date ----------
const occurs=(o,d)=>{if(!o.date||d<o.date||o.until&&d>o.until)return false;if(d<=(o.to||o.date))return true;return o.repeat==='weekly'?dow(d)===dow(o.date):o.repeat==='monthly'?d.slice(8)===o.date.slice(8):o.repeat==='yearly'?d.slice(5)===o.date.slice(5):false};
function onDay(d){const r=[],p=(o,title,s='',sub='')=>r.push({o,title,s,sub});for(const o of S.values())switch(o.t){
 case'event':occurs(o,d)&&p(o,(['Exam','Deadline'].includes(o.kind)?o.kind+': ':'')+o.title,o.start,[o.start&&o.start+(o.end?' to '+o.end:''),o.place,get(o.project)?.title].filter(Boolean).join(', '));break;
 case'video':o.shoot===d&&p(o,'Shoot: '+o.title);o.date===d&&p(o,'Publish: '+o.title);break;case'job':o.shoot===d&&p(o,'Shoot: '+o.title,'',cname(o));o.date===d&&p(o,'Deliver: '+o.title,'',cname(o));break;
 case'project':o.due===d&&o.status!=='Finished'&&examOf(o)?.date!==d&&p(o,'Due: '+o.title);break;case'goal':o.by===d&&!o.done&&p(o,'Goal: '+o.title)}return r.sort(by('s'))}
const evR=i=>`<div class="row"><button class="t" data-a="open" data-id="${i.o.id}">${dot(i.o)}${e(i.title)}${i.sub?`<small>${e(i.sub)}</small>`:''}</button></div>`;
const taskR=(o,noctx)=>{const c=!noctx&&(get(o.project)||get(o.goal)||get(o.video));return`<div class="row ${o.done?'done':''}" data-fk="t-${o.id}">${ck('done',o.done,o.title,`data-id="${o.id}"`)}<button class="t" data-a="open" data-id="${o.id}">${o.prio?`<b>${e(o.title)}</b>`:e(o.title)}${(m=>m?`<small>${m}</small>`:'')([noctx&&o.date?fmt(o.date):'',o.start?e(o.start)+(o.end?' to '+e(o.end):''):'',c?e([c.title,c.steps?.find?.(s=>s.id===o.step)?.x].filter(Boolean).join(': ')):''].filter(Boolean).join(', '))}</button></div>`};
const tasks=d=>all('task',o=>(o.date||'')===d).sort((a,b)=>!!a.done-!!b.done||(a.start||'99')>(b.start||'99')&&1||(a.start||'99')<(b.start||'99')&&-1||(b.prio||0)-(a.prio||0));
