// ---------- Motion: compares the page before and after each render and moves what changed ----------
const calm=matchMedia('(prefers-reduced-motion:reduce)'),EASE='cubic-bezier(.2,.8,.2,1)';
const KEYS='main [data-fk]',ckey=x=>['a','id','k','n','d','v'].map(k=>x.dataset[k]||'').join('|');
function keyed(sel,key){const m=new Map(),n={};for(const el of document.querySelectorAll(sel)){const k=key(el);n[k]=(n[k]||0)+1;m.set(k+'#'+n[k],el)}return m}
function snap(){
 if(calm.matches||UI.enter||document.hidden)return null;const r=new Map(),c=new Map();
 for(const[k,el]of keyed(KEYS,x=>x.dataset.fk)){if(r.size>160)break;const b=el.getBoundingClientRect();r.set(k,[b.left,b.top])}
 for(const[k,el]of keyed('main [role=checkbox]',ckey))c.set(k,el.getAttribute('aria-checked')==='true');
 return{r,c,b:[...document.querySelectorAll('main .bar i')].map(i=>i.style.width),s:document.querySelector('main .strip [aria-current]')?.dataset.v}}
// large screens show everything bigger (--z in web.css), so measured distances are turned back into page units
const zf=()=>{const s=$('main');return s.offsetWidth?s.getBoundingClientRect().width/s.offsetWidth:1};
function play(o){const z=zf();
 mark();document.querySelectorAll('textarea.ttl').forEach(grow);if(!o)return;
 const now=keyed(KEYS,x=>x.dataset.fk),d=new Map(),fresh=now.size-o.r.size;let i=0;
 for(const[k,el]of now){const w=o.r.get(k);if(!w)continue;const b=el.getBoundingClientRect();d.set(el,[(w[0]-b.left)/z,(w[1]-b.top)/z])}
 for(const[k,el]of now){if(++i>160)break;
  if(!d.has(el)){if(o.r.size&&fresh<6)el.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:280,easing:EASE});continue}
  let[x,y]=d.get(el);const p=el.parentElement.closest('[data-fk]');if(p&&d.has(p)){x-=d.get(p)[0];y-=d.get(p)[1]}
  if((Math.abs(x)>1||Math.abs(y)>1)&&Math.abs(y)<1600)el.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:380,easing:EASE})}
 for(const[k,el]of keyed('main [role=checkbox]',ckey))if(o.c.get(k)===false&&el.getAttribute('aria-checked')==='true'){el.classList.add('just');el.closest('.row,.step')?.classList.add('just')}
 const bars=[...document.querySelectorAll('main .bar i')];if(bars.length===o.b.length)bars.forEach((el,n)=>{if(el.style.width!==o.b[n])el.animate([{width:o.b[n]},{width:el.style.width}],{duration:600,easing:EASE})});
 const s=document.querySelector('main .strip [aria-current]');if(s&&o.s&&s.dataset.v!==o.s)s.classList.add('just')}
// the small red line that slides along the sidebar
function mark(){const m=$('mark'),a=document.querySelector('#nav [aria-current]');if(!a||!a.offsetParent){m.style.opacity=0;return}const s=$('side'),y=(a.getBoundingClientRect().top-s.getBoundingClientRect().top)/zf()+s.scrollTop+a.offsetHeight/2;if(!m.dataset.on){m.style.transition='none';m.dataset.on=1;setTimeout(()=>m.style.transition='',50)}m.style.opacity=1;m.style.transform=`translateY(${y}px)`}
// titles wrap instead of being cut off
const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
document.addEventListener('input',ev=>{if(ev.target.matches?.('textarea.ttl'))grow(ev.target)});
document.addEventListener('keydown',ev=>{const t=ev.target;
 if(t.matches?.('textarea.ttl')&&ev.key==='Enter'){ev.preventDefault();const b=t.id==='ntitle'&&$('nbody');b?b.focus():t.blur();return}
 if(['ArrowDown','ArrowUp'].includes(ev.key)&&$('qr')&&$('dlg').contains(t)){const l=[...$('qr').querySelectorAll('.t')];if(!l.length)return;ev.preventDefault();const i=l.indexOf(t)+(ev.key==='ArrowDown'?1:-1);i<0?$('q').focus():l[Math.min(i,l.length-1)].focus()}});
document.addEventListener('dragstart',ev=>{const d=ev.target.closest?.('[data-drag]');if(d)setTimeout(()=>d.classList.add('lift'),0)});
document.addEventListener('dragend',()=>document.querySelectorAll('.lift').forEach(x=>x.classList.remove('lift')));
setInterval(()=>{const c=$('clock');if(c){const t=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});if(c.textContent!==t)c.textContent=t}},2000);
addEventListener('resize',()=>{mark();document.querySelectorAll('textarea.ttl').forEach(grow)});document.fonts?.ready.then(()=>{mark();document.querySelectorAll('textarea.ttl').forEach(grow)});
// ---------- touch ----------
// on a touch screen hover colours stick after a tap, so they become "while pressed" instead
if(matchMedia('(hover:none)').matches){const fix=l=>{for(const r of l){if(r.selectorText?.includes(':hover'))try{r.selectorText=r.selectorText.replaceAll(':hover',':active')}catch(x){}if(r.cssRules?.length)fix(r.cssRules)}};const go=()=>{for(const s of document.styleSheets)try{fix(s.cssRules)}catch(x){}};document.readyState==='complete'?go():addEventListener('load',go);document.addEventListener('touchstart',()=>{},{passive:true})}
// swipe the calendar to change month
let sw=null;document.addEventListener('touchstart',ev=>{const t=ev.touches[0];sw=ev.touches.length===1&&ev.target.closest?.('.cal')?[t.clientX,t.clientY]:null},{passive:true});
document.addEventListener('touchend',ev=>{if(!sw)return;const t=ev.changedTouches[0],x=t.clientX-sw[0],y=t.clientY-sw[1];sw=null;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*2)A.mon({dataset:{n:x<0?1:-1}})},{passive:true});
