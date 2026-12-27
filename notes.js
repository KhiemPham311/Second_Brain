// ---------- Notes everywhere: a panel beside any page, and notes kept on pages and items ----------
const pageName=k=>NAV.flatMap(g=>g[1]).find(p=>p[0]===k)?.[1]||'',onName=k=>!k?'':pageName(k)||get(k)?.title||'';
const notesOn=k=>all('note',n=>n.on===k).sort((a,b)=>(b.u||0)-(a.u||0));
const nrow=(n,where)=>`<div class="row" data-fk="n-${n.id}"><button class="t" data-a="open" data-id="${n.id}">${e(n.title||plain(n.body).slice(0,60)||'Untitled')}${(n.title&&n.body)||where&&ng(n)?`<small>${[where&&ng(n),n.title?e(gist(n)):''].filter(Boolean).join(': ')}</small>`:''}</button></div>`;
// a note belongs to Life, Work or Studio: chosen by hand, or taken from what it is about
const GR=['Personal','For others'],GM={Life:'Personal',Studio:'Personal',Work:'For others',Personal:'Personal','For others':'For others'},gin=k=>{const p=NAV.find(g=>g[1].some(x=>x[0]===k))?.[0];return GR.includes(p)?p:''},ng=n=>!n?'':GM[n.grp]||gin(ALIAS[n.on]||n.on)||(get(n.on)?grp(get(n.on)):'');
const pgG=()=>({'notes-personal':'Personal','notes-others':'For others'}[page]||''),curG=()=>['video','project','client'].includes(page)?grp(get(arg)||{}):gin(page),selG=()=>UI.ng??curG(),isN=()=>page.startsWith('notes'),NN={Personal:'Personal notes','For others':'Notes for others','':'All notes'};
const gpick=n=>`<div class="chips" role="group" aria-label="Belongs to">${GR.map(g=>btn('ngrp',g,`data-id="${n.id}" data-v="${g}" aria-pressed="${ng(n)===g}"`,'chip')).join('')}</div>`;
A.ngrp=el=>{put(el.dataset.id,{grp:el.dataset.v},true);isN()?go():render()};A.nsel=el=>{UI.ng=el.dataset.v;render()};
const pageAfter=()=>{const o=get(arg);if(!o||!['video','project','client'].includes(page))return'';const l=notesOn(arg);return`<section class="p pn"><header><h2>Notes on this ${page==='project'?'project':page==='client'?'client':FM.includes(o.kind)?'film':'video'}</h2></header>${l.map(n=>nrow(n)).join('')}${comeBack(o)}${qa('note','Write a note',`data-on="${arg}" data-grp="${grp(o)}"`)}</section>`};
function openNote(id){if(isN()){location.hash='n-'+id;return}UI.np=true;UI.nid=id;render()}
A.np=()=>{if(isN())return $('nbody')?.focus();UI.np=!UI.np;if(!UI.np)UI.nid='';render();if(UI.np)($('np-new')||$('nbody'))?.focus()};
A.npback=()=>{UI.nid='';render()};
A.npnew=()=>{const n=add('note',{title:'',body:'',grp:selG()},true);UI.nid=n.id;render();$('nbody').focus()};
A.npfull=()=>{const i=UI.nid;UI.np=false;UI.nid='';location.hash=i?'n-'+i:'notes'};
A.npdel=()=>{const i=UI.nid;UI.nid='';del(i)};
A.where=el=>{const k=el.dataset.v;if(pageName(k))location.hash=k;else{const o=get(k);if(o)link(o)?location.hash=link(o).slice(1):openForm(o.t,o.id)}};
F.npadd=()=>{const i=$('np-new'),v=i.value.trim();if(!v)return A.npnew();i.value='';add('note',{title:v,body:'',grp:selG()})};
// notes about something that has a form: save the form first, then open the note
A.nabout=el=>{const id=dlg.id,n=el.dataset.v;F.form();if(dlg)return;openNote(n||add('note',{title:'',body:'',on:id},true).id);setTimeout(()=>$('nbody')?.focus(),60)};
const formNotes=id=>`<div class="fl"><span>Linked notes</span>${notesOn(id).map(n=>btn('nabout',e(n.title||plain(n.body).slice(0,50)||'Untitled'),`type="button" data-v="${n.id}" style="color:var(--ink);font-size:16px"`,'lnk')).join('')}${btn('nabout','Write a note about this','type="button"','lnk')}</div>`;
const nplist=()=>{const q=(UI.npq||'').toLowerCase(),g=selG(),l=all('note').filter(n=>(!g||ng(n)===g)&&(!q||(n.title+' '+n.body).toLowerCase().includes(q))).sort((a,b)=>!!b.pin-!!a.pin||(b.u||0)-(a.u||0)).slice(0,60);return l.map(n=>nrow(n,!g)).join('')||`<p class="empty">${q?'No notes found.':'No notes here yet.'}</p>`};
I.npq=el=>{UI.npq=el.value;$('npl').innerHTML=nplist()};
function panel(){
 const p=$('np'),on=!!UI.np&&!isN(),f=document.activeElement;document.body.classList.toggle('np',on);p.hidden=!on;if(!on){p.innerHTML='';return}
 const n=get(UI.nid);if(UI.nid&&!n)UI.nid='';
 if(p.contains(f)&&/INPUT|TEXTAREA/.test(f.tagName)&&p.dataset.v===(UI.nid||'')){if($('npl'))$('npl').innerHTML=nplist();return}
 const fid=p.contains(f)?f.id:'',st=p.scrollTop,same=p.dataset.v===(UI.nid||'');p.dataset.v=UI.nid||'';
 p.innerHTML=n?`<div class="dh">${btn('npback','All notes','','lnk')}<span class="acts">${btn('npfull','Full page','','lnk')}${btn('np',ic(IC.x),'aria-label="Close notes"','ic')}</span></div><textarea rows="1" class="ttl" id="ntitle" data-i="fld" data-c="ntitle" data-id="${n.id}" data-k="title" data-old="${e(n.title)}" placeholder="Title" aria-label="Note title">${e(n.title)}</textarea><textarea id="nbody" data-i="nb" data-id="${n.id}" data-k="body" placeholder="Write anything" aria-label="Note text">${e(n.body)}</textarea>${btn('mk','Highlight line or selection','','lnk')}<div class="chips" id="nsug"></div>${gpick(n)}${btn('npdel','Delete','','lnk')}`
 :`<div class="dh"><h2>Notes</h2>${btn('np',ic(IC.x),'aria-label="Close notes"','ic')}</div><div class="chips">${[...GR,''].map(g=>btn('nsel',g||'All',`data-v="${g}" aria-pressed="${g===selG()}"`,'chip')).join('')}</div><form class="qa cap" data-s="npadd"><input id="np-new" placeholder="${{Personal:'New personal note','For others':'New note for others'}[selG()]||'New note'}" aria-label="New note" autocomplete="off"><button class="btn">Add</button></form>${btn('npnew','Start a longer note','','lnk')}<input id="npq" data-i="npq" value="${e(UI.npq)}" placeholder="Search notes" aria-label="Search notes"><div id="npl">${nplist()}</div>`;
 if(same)p.scrollTop=st;if(fid&&$(fid))$(fid).focus({preventScroll:true})}
