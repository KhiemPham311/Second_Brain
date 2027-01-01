// ---------- Script and shot list as a PDF, in screenplay format on A4 ----------
let kit_;
const b64=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);const a=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
const pdfLib=async()=>{if(!window.jspdf)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/jspdf.js';s.onload=ok;s.onerror=no;document.head.append(s)})};
const pdfKit=()=>kit_??=(async()=>{await pdfLib();return Promise.all(['courier','courier-bold','fallback','fallback-bold'].map(n=>b64('fonts/'+n+'.ttf')))})().catch(x=>{kit_=null;throw x});
async function makePdf(v,o){
 const f=await pdfKit(),d=new window.jspdf.jsPDF({unit:'pt',format:'a4',compress:true}),W=595.28,H=841.89,CW=7.2,LH=15,top=76,bot=H-72;
 [['c','normal'],['c','bold'],['x','normal'],['x','bold']].forEach(([n,s],i)=>{d.addFileToVFS(i+'.ttf',f[i]);d.addFont(i+'.ttf',n,s)});
 const M={};for(const n of['c','x'])for(const s of['normal','bold']){d.setFont(n,s);M[n+s]=d.getFont().metadata}
 const has=(n,s,w)=>[...w].every(c=>M[n+s].characterToGlyph(c.codePointAt(0)));
 let y=top,pg=0,num=0;const page=(count=true)=>{if(pg++)d.addPage();y=top;if(count){num++;if(num>1){d.setFont('c','normal');d.setFontSize(12);d.text(num+'.',W-72,48,{align:'right'})}}};
 // one line of text; words that Courier Prime cannot draw (Vietnamese, arrows) use the second font, same width
 const line=(cs,x,size=12)=>{const cw=CW*size/12;d.setFontSize(size);let i=0;while(i<cs.length){if(cs[i].c===' '){i++;continue}let j=i;while(j<cs.length&&cs[j].c!==' '&&cs[j].b===cs[i].b)j++;let w=cs.slice(i,j).map(q=>q.c).join('');const s=cs[i].b?'bold':'normal',n=has('c',s,w)?'c':'x';if(n==='x')w=[...w].map(c=>has('x',s,c)?c:'?').join('');d.setFont(n,s);d.text(w,x+i*cw,y);i=j}};
 const chars=(t,b=false)=>[...String(t).normalize('NFC').replace(/\t/g,'    ').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'')].map(c=>({c,b}));
 const wrap=(cs,n)=>{const out=[];let s=0;while(cs.length-s>n){let k=s+n;while(k>s&&cs[k].c!==' ')k--;if(k===s)k=s+n;out.push(cs.slice(s,k));s=k;while(cs[s]?.c===' ')s++}out.push(cs.slice(s));return out};
 const need=h=>{if(y+h>bot+LH)page()};
 const flow=(cs,x,n,lh=LH)=>{for(const l of wrap(cs,n)){need(lh);line(l,x);y+=lh}};
 if(o.title){page(false);y=H*.34;for(const l of wrap(chars(v.title.toUpperCase(),true),30)){line(l,W/2-l.length*CW*18/12/2,18);y+=26}
  if(o.by){y+=18;for(const t of['written by',o.by]){const l=chars(t);line(l,W/2-l.length*CW/2);y+=22}}y=H-84;line(chars(fmt(today(),{day:'numeric',month:'long',year:'numeric'})),108);if(v.kind){const k=chars(v.kind);line(k,W-72-k.length*CW)}}
 if(o.script){page();if(!o.title){flow(chars(v.title,true),108,57);y+=LH}
  let txt=String(v.script||'').replace(/\r/g,'');if(!o.marks)txt=txt.replace(/^[ \t]*(\[[^\]\n]*\][ \t]*)+$/gm,'').replace(/\n{3,}/g,'\n\n').trim();for(const p of txt.split('\n')){let b=false;let cs=[];for(const q of chars(p)){if(q.c==='[')b=true;cs.push({c:q.c,b});if(q.c===']')b=false}
   if(!o.marks){cs=chars(p.replace(/\[[^\]]*\]/g,' ').replace(/ {2,}/g,' ').replace(/ ([.,!?])/g,'$1').trim());if(!cs.length&&p.trim())continue}
   if(cs.length)flow(cs,108,57);else y+=LH}}
 if(o.shots){page();flow(chars('Shot list',true),72,62);y+=6;(v.shots||[]).forEach((s,i)=>{const rows=wrap(chars(s.x),52),m=[s.size,s.move,s.place].filter(Boolean).join(', ');need(rows.length*LH+(m?LH:0)+10);d.setLineWidth(.8);d.rect(72,y-9.500,10,10);if(s.d){d.line(74,y-4.500,76.500,y-2);d.line(76.500,y-2,80.500,y-8)}line(chars(String(i+1)),94);rows.forEach(l=>{line(l,122);y+=LH});if(m){d.setTextColor(95);for(const l of wrap(chars(m),52)){line(l,122);y+=LH}d.setTextColor(0)}y+=9})}
 d.setProperties({title:v.title});return d.output('blob')}
const ckb=(id,l,on,off)=>`<label class="row" style="cursor:pointer;${off?'opacity:.5':''}"><input type="checkbox" id="${id}" ${on&&!off?'checked':''} ${off?'disabled':''} style="width:18px;height:18px;accent-color:var(--ink)"><span class="t">${l}</span></label>`;
A.pdf=el=>{const v=get(arg),sh=el.dataset.v==='shots',ns=!String(v.script||'').trim(),nl=!(v.shots||[]).length;
 modal('Save as PDF',`<p class="mute">A4 in screenplay format, ready to share or print.</p><div>${ckb('pd-title','Title page',!sh)}${ckb('pd-script',ns?'Script (nothing written yet)':'Script',!sh,ns)}${ckb('pd-marks','Show the [shots] in the script',true,ns)}${ckb('pd-shots',nl?'Shot list (no shots yet)':'Shot list with boxes to tick',sh,nl)}</div><label class="fl">Written by<input id="pd-by" value="${e(opt('author',''))}" placeholder="Your name, for the title page" autocomplete="name"></label><p class="err" id="pd-err" role="alert" hidden></p><div class="foot">${matchMedia('(hover:hover)').matches?btn('pdfgo','Open to print','data-v="print"','lnk'):'<span></span>'}${btn('pdfgo','Save PDF')}</div>`);pdfKit().catch(()=>{})};
A.pdfgo=async el=>{const v=get(arg),g=i=>$('pd-'+i).checked,o={title:g('title'),script:g('script'),marks:g('marks'),shots:g('shots'),by:$('pd-by').value.trim()},er=$('pd-err'),bad=m=>{er.hidden=false;er.textContent=m};
 if(!o.script&&!o.shots)return bad('Choose the script, the shot list, or both.');if(o.by!==opt('author',''))put('settings',{t:'settings',author:o.by},true);
 er.hidden=true;const lb=el.textContent,pr=el.dataset.v==='print',tab=pr?open('','_blank'):null;if(pr&&!tab)return bad('Your browser blocked the new tab. Allow it, or save the PDF.');el.disabled=true;el.textContent='Making the PDF…';
 try{const b=await makePdf(v,o),name=(v.title||'script').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'video',filename=name+(o.script?'-script':'-shot-list')+'.pdf';
  if(pr)tab.location=URL.createObjectURL(b);else if(downloads)await downloads.save({filename,data:b});else if(mode==='local'){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}else throw{code:'unavailable'};
  if($('pd-err'))A.shut();toast(pr?'Opened in a new tab':'PDF saved')}
 catch(x){tab?.close();if($('pd-err')){const c=x?.code;c==='declined'?0:bad(['host_unavailable','unavailable','not_granted'].includes(c)?'Saving files does not work in this app. Open your second brain in a browser and try again.':c==='rate_limited'?'A save window is already open. Close it and try again.':'The PDF could not be made. Check your connection and try again.')}}
 if(el.isConnected){el.disabled=false;el.textContent=lb}};
