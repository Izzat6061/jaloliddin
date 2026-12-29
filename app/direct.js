/* Окна внутри Telegram, Instagram и других программ (и старые телефоны) не дают сайту службу. Тогда игра идёт прямо на этой странице:
   файлы лежат в памяти телефона (IndexedDB), а игра открывается в рамке на весь экран */
'use strict';
/* Игра в рамке на весь экран: в вертикальном положении показывает подсказку повернуть экран, при повороте — чистый полный экран без CSS-поворота.
   Если на телефоне включён замок поворота, экран не повернётся никогда: тогда игрок нажимает кнопку, и рамка ложится на бок */
const SIDE=()=>{ try{ return localStorage.getItem('jalal.bok')==='1'; }catch(e){ return false; } };
function stageOn(src){
  let bok=SIDE();
  const F=document.createElement('iframe'), edge=document.createElement('div'), rot=document.createElement('div');
  edge.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  rot.style.cssText='position:fixed;inset:0;z-index:20;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:28px;text-align:center;background:radial-gradient(circle at 50% 42%,#24180d,#0e0a07 72%);color:#f6dca0;font:700 22px/1.3 H,serif';
  rot.innerHTML='<svg style="width:76px;height:76px;fill:none;stroke:#e9c97c;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;animation:rotPh 2.2s ease-in-out infinite" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M18 11v2"/></svg><span>'+t('rot')+'</span><button type="button" style="width:min(100%,360px)">'+t('side')+'</button>';
  document.body.appendChild(edge); document.body.appendChild(rot);
  const fit=()=>{
    const w=innerWidth, h=innerHeight, side=h>w, turn=side&&bok, s=F.style, c=getComputedStyle(edge), P=['top','right','bottom','left'], v=P.map(k=>c.getPropertyValue('padding-'+k));
    s.width=(turn?h:w)+'px'; s.height=(turn?w:h)+'px'; s.transform=turn?'translateX('+w+'px) rotate(90deg)':'none';
    rot.style.display=side&&!turn?'flex':'none';
    const r=F.contentDocument&&F.contentDocument.documentElement;
    if(r) P.forEach((k,i)=>r.style.setProperty('--sa-'+k,v[turn?(i+1)%4:i]));
    scrollTo(0,0);
  };
  window.FIT=fit;
  F.allow='autoplay; fullscreen; web-share';
  F.style.cssText='position:fixed;left:0;top:0;border:0;z-index:9;background:#0e0a07;transform-origin:0 0';
  document.documentElement.style.cssText='overflow:hidden;overscroll-behavior:none;height:100%;height:100dvh';
  rot.querySelector('button').onclick=()=>{ bok=true; try{ localStorage.setItem('jalal.bok','1'); }catch(e){} fit(); F.contentWindow.focus(); };
  F.onload=()=>{ let at=''; try{ at=F.contentWindow.location.pathname; }catch(e){}
    if(at==='/jaloliddin/app/') return location.replace(src);   /* служба не отдала игру в рамку: открываем игру без рамки */
    fit(); F.contentWindow.focus(); };
  for(const e of ['resize','orientationchange']) addEventListener(e,()=>{ fit(); setTimeout(fit,200); setTimeout(fit,600); });
  if(self.visualViewport) visualViewport.addEventListener('resize',fit);
  if(window.DG) DG.step('ramka');
  fit(); F.src=src;
  for(const e of [...document.body.children]) if(e!==edge&&e!==rot&&e.tagName!=='SCRIPT') e.style.display='none';
  const bg=document.createElement('style'); bg.textContent='body:after{display:none!important}@keyframes rotPh{0%,20%{transform:rotate(-90deg)}55%,85%{transform:rotate(0deg)}100%{transform:rotate(-90deg)}}';
  document.head.appendChild(bg); document.body.appendChild(F); see('');
}
/* Память телефона хранит сжатые куски, чтобы не качать снова. Игра её не ждёт: молчит или не пускает — идём без неё */
const KEEP=(()=>{ let db=null, off=false; const has=new Set();   /* has — что точно лежит в памяти телефона */ const lim=(q,ms)=>PACK.soon(q,ms).catch(e=>{ if(e.message==='jim') off=true; throw e; }), rq=r=>new Promise((ok,no)=>{ r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
  const open=()=>db||(db=lim(new Promise((ok,no)=>{ const r=indexedDB.open('jaloliddin2',1); r.onupgradeneeded=()=>r.result.createObjectStore('z'); r.onsuccess=()=>ok(r.result); r.onerror=r.onblocked=()=>no(r.error||new Error('db')); }),4000).catch(()=>{ off=true; return null; }));
  const wr=(d,fn)=>new Promise((ok,no)=>{ const t=d.transaction('z','readwrite'); fn(t.objectStore('z')); t.oncomplete=()=>ok(); t.onerror=t.onabort=()=>no(t.error||new Error('db')); });
  let real=null; const lasts=d=>real||(real=lim(wr(d,s=>{ s.put(new Blob(['1']),'?'); s.delete('?'); }),2500).then(()=>true,e=>e.message==='jim'?(off=false,true):false));
  return {has, get:async(k,h)=>{ if(off) return null; const d=await open(); if(!d) return null; try{ const v=await lim(rq(d.transaction('z').objectStore('z').get(k)),6000); if(!(v&&v.h===h&&v.b)) return null; has.add(k); return new Uint8Array(v.b); }catch(e){ return null; } },
    put:async(k,h,z)=>{ if(off) return; const d=await open(); if(!d||!await lasts(d)||off) return; try{ await lim(wr(d,s=>s.put({h,b:z.buffer},k)),8000); has.add(k); }catch(e){ off=true; } },
    clean:async K=>{ if(off) return; const d=await open(); if(d) try{ const has=await lim(rq(d.transaction('z').objectStore('z').getAllKeys()),4000), old=has.filter(k=>!K.has(k)); if(old.length) await lim(wr(d,s=>old.forEach(k=>s.delete(k))),6000); }catch(e){} try{ indexedDB.deleteDatabase('jaloliddin'); }catch(e){} }}; })();
async function direct(){ let L=null; see('sLoad'); for(let a=0;a<3&&!L;a++) try{ L=await PACK.soon(PACK.list(),12000); }catch(e){ if(a===2) return fail('net',e); }
  if(typeof fresh==='function') fresh(L.v);
  let first=true; const TXT=new Map(), BLOB=new Map(), U=new Map(), busy=new Map(), txt=f=>/^(index\.html|js\/[^\/]+\.js)$/.test(f), say=(i,s)=>{ if(first&&window.DG) DG.step('yuklash '+$('pc').textContent+' '+L.packs[i].k+' '+s); };
  const read=async(i,step)=>{ const p=L.packs[i]; let z=null, u=null; step=step||(()=>{}); say(i,'xotira'); z=await KEEP.get(p.k,p.h); if(z&&z.length===p.z) try{ u=await PACK.unzip(z); step(p.z); }catch(e){ u=null; } if(!u){ z=await PACK.zip(L,i,step,s=>say(i,s)); say(i,'ochish'); u=await PACK.unzip(z); say(i,'saqlash'); await KEEP.put(p.k,p.h,z); } free(z); return PACK.split(u); };
  const pull=(i,step)=>{ if(!busy.has(i)) busy.set(i,read(i,step).then(J=>{ for(const [f,b,type] of J) txt(f)?TXT.set(f,b.slice()):BLOB.set(f,new Blob([b],{type})); if(J.length) free(new Uint8Array(J[0][1].buffer)); say(i,'tayyor'); }).catch(e=>{ busy.delete(i); throw e; })); return busy.get(i); }, need=async f=>{ const i=L.m[f]; if(i===undefined) throw new Error('404'); await pull(i); if(!BLOB.has(f)&&!TXT.has(f)){ busy.delete(i); await pull(i); } };
  try{ const Q=L.packs.map((p,i)=>i).filter(i=>L.packs[i].first), sum=Q.reduce((s,i)=>s+L.packs[i].z,0); let got=0; const step=b=>{ got+=b; const k=Math.max(0,Math.min(99,Math.floor(got/sum*100))); $('pc').textContent=k+'%'; if(window.DG) DG.step('yuklash '+k+'%'); $('bar').style.width=k+'%'; }; step(0); for(const i of Q) await pull(i,step); }catch(e){ return fail('net',e); }
  first=false; if(window.DG) DG.step('yig‘ish');
  const RX=/(?:js|art|fonts)\/[\w.\/-]+\.(?:js|jpg|png|webp|woff2)/g, str=f=>new TextDecoder().decode(TXT.get(f)), url=(f,b)=>{ if(!U.has(f)) U.set(f,URL.createObjectURL(b)); return U.get(f); };
  const file=window.FILE=async f=>{ if(U.has(f)) return U.get(f); await need(f); return url(f,TXT.has(f)?new Blob([links(str(f))],{type:'text/javascript'}):BLOB.get(f)); };
  const links=s=>s.replace(RX,n=>BLOB.has(n)?url(n,BLOB.get(n)):n), code=f=>{ const s=str(f); return (s.includes('art/')?links(s):s).replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--')+'\n//# sourceURL='+f; };
  const spare=new Map(); let dumb=false; window.DATA=async f=>{ await need(f); let b=null; if(!dumb) try{ b=await PACK.soon(BLOB.get(f).arrayBuffer(),6000); }catch(e){ dumb=true; if(window.DG) DG.err('blob '+f+' '+e.message); } if(!b){ const i=L.m[f]; if(!spare.has(i)) spare.set(i,read(i).catch(e=>{ spare.delete(i); throw e; })); b=(await spare.get(i)).find(q=>q[0]===f)[1].slice().buffer; } if(/^js\/tx\//.test(f)&&KEEP.has.has(L.packs[L.m[f]].k)) BLOB.delete(f); return {ok:true,status:200,arrayBuffer:async()=>b}; };
  try{ const ios='js/ios.js', H=str('index.html').replace(/<script src="[^"]*\/(?:pack|web)\.js"><\/script>/g,'').replace(/<script>if\(\/iP\([^<]*<script src="js\/ios\.js"><\\\/script>'\)<\/script>/,()=>IOS?'<script src="'+ios+'"></script>':'').replace(/<head>/i,()=>'<head><base href="'+location.origin+'/jaloliddin/g/"><script>('+String(()=>{ window.DATAGET=f=>parent.DATA(f); const d=Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype,'src'); Object.defineProperty(HTMLScriptElement.prototype,'src',{configurable:true,get(){ return d.get.call(this); },set(v){ if(!/^js\//.test(v)) return d.set.call(this,v); parent.FILE(v).then(u=>d.set.call(this,u),()=>this.dispatchEvent(new Event('error'))); }}); })+')()<\/script>'), P=[]; let at=0;
    for(const m of H.matchAll(/<script src="(js\/[^"]+\.js)"><\/script>/g)){ P.push([links(H.slice(at,m.index)),m[1]]); at=m.index+m[0].length; } P.push([links(H.slice(at)),'']); if(P.length<20) throw new Error('index');
    if(!localStorage.getItem('jalal.lang')) localStorage.setItem('jalal.lang',LG); let live=0, on=false;
    window.OYNA=w=>{ const id=++live, D=w.document; let k=0; on=true; if(window.DG) DG.step('oyna'); const go=()=>{ if(id!==live) return; const t=performance.now(); do{ const [h,f]=P[k++]; D.write(h+(f?'<script>'+code(f)+'<\/script>':'')); }while(k<P.length&&performance.now()-t<24); window.FIT(); if(k<P.length) setTimeout(go,0); else{ D.close(); window.FIT(); } }; go(); };
    stageOn('/jaloliddin/app/oyna.html'); setTimeout(()=>{ const F=document.querySelector('iframe'); if(!on&&F){ if(window.DG) DG.err('oyna ochilmadi'); F.srcdoc='<body><script>onload=()=>{ onload=null; setTimeout(()=>{ document.open(); parent.OYNA(self); }); }<\/script></body>'; } },9000); KEEP.clean(new Set(L.packs.map(p=>p.k))); }catch(e){ console.error(e); fail('net',e); } }