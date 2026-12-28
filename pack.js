/* Игра приходит пачками и раскладывается в память телефона по файлам. Общее для страницы, игры и службы. */
'use strict';
/* распаковщик для старых айфонов (iOS 15 и начало 16): сам браузер там распаковывать не умеет */
async function gunzip(s){
  let p=10, b=0, k=0; const f=s[3]; if(f&4) p+=2+s[p]+(s[p+1]<<8); if(f&8) while(s[p++]); if(f&16) while(s[p++]); if(f&2) p+=2;
  const e=s.length, o=new Uint8Array((s[e-4]|s[e-3]<<8|s[e-2]<<16|s[e-1]<<24)>>>0); let n=0, brk=performance.now();
  const bits=c=>{ while(k<c){ b|=s[p++]<<k; k+=8; } const v=b&(1<<c)-1; b>>>=c; k-=c; return v; };
  const tab=L=>{ let m=0; const N=new Uint16Array(16), X=new Uint16Array(16); for(const l of L){ N[l]++; if(l>m) m=l; } N[0]=0; for(let i=1,c=0;i<16;i++){ c=c+N[i-1]<<1; X[i]=c; } const T=new Uint16Array(1<<m); for(let i=0;i<L.length;i++){ const l=L[i]; if(!l) continue; let c=X[l]++, r=0; for(let j=0;j<l;j++){ r=r<<1|c&1; c>>=1; } for(;r<T.length;r+=1<<l) T[r]=i<<4|l; } return [T,(1<<m)-1,m]; };
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0], DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX=DB.map((_,i)=>i<2?0:(i>>1)-1), OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  for(let last=0;!last;){ last=bits(1); const t=bits(2); if(t===3) throw new Error('gzip');
    if(!t){ p-=k>>3; b=k=0; const l=s[p]|s[p+1]<<8; p+=4; o.set(s.subarray(p,p+l),n); n+=l; p+=l; continue; }
    let A,B; if(t===1){ const L=new Uint8Array(288); L.fill(8,0,144); L.fill(9,144,256); L.fill(7,256,280); L.fill(8,280); A=tab(L); B=tab(new Uint8Array(30).fill(5)); }
    else { const h=bits(5)+257, d=bits(5)+1, c=bits(4)+4, C=new Uint8Array(19); for(let i=0;i<c;i++) C[OR[i]]=bits(3); const [T,M]=tab(C), L=new Uint8Array(h+d); for(let i=0;i<h+d;){ while(k<7){ b|=s[p++]<<k; k+=8; } const q=T[b&M], l=q&15, y=q>>4; b>>>=l; k-=l; if(y<16) L[i++]=y; else { const v=y===16?L[i-1]:0; let r=y===16?3+bits(2):y===17?3+bits(3):11+bits(7); while(r--) L[i++]=v; } } A=tab(L.subarray(0,h)); B=tab(L.subarray(h)); }
    const [T,M]=A, [U,V]=B;
    for(;;){ while(k<15){ b|=s[p++]<<k; k+=8; } let q=T[b&M], l=q&15, y=q>>4; b>>>=l; k-=l; if(y<256){ o[n++]=y; continue; } if(y===256) break; y-=257; let c=LB[y]+(LX[y]?bits(LX[y]):0);
      while(k<15){ b|=s[p++]<<k; k+=8; } q=U[b&V]; l=q&15; y=q>>4; b>>>=l; k-=l; let d=DB[y]; const x=DX[y]; if(x) d+=bits(x); for(let a=n-d;c--;) o[n++]=o[a++]; }
    if(performance.now()-brk>40){ await new Promise(r=>setTimeout(r,0)); brk=performance.now(); } }
  if(n!==o.length) throw new Error('gzip'); return o; }
/* отработанные байты отдают память сразу: сборщик мусора на телефоне не успевает */
const free=v=>{ const b=v&&v.buffer; if(b&&b.byteLength===v.byteLength&&b.transfer) try{ b.transfer(0); }catch(e){} };
const PACK=(()=>{ const N='game', open=()=>caches.open(N), js=async k=>{ const r=await (await open()).match(k); return r?r.json():null; }, put=async(k,v)=>(await open()).put(k,new Response(JSON.stringify(v),{headers:{'content-type':'application/json'}}));
  const list=async()=>{ const r=await fetch('/jaloliddin/p/list.json?t='+Date.now(),{cache:'no-store'}); if(!r.ok) throw Object.assign(new Error('list'),{status:r.status}); return r.json(); };
  /* пачка i: скачать, распаковать, разложить */
  async function raw(L,i,step){ const p=L.packs[i], r=await fetch('/jaloliddin/p/'+p.f,{cache:'no-store'}); if(!r.ok) throw Object.assign(new Error('pack'),{status:r.status}); let all;
    if(typeof DecompressionStream!=='undefined'&&typeof TransformStream!=='undefined'){ const count=new TransformStream({transform(b,c){ if(step) step(b.byteLength); c.enqueue(b); }}); all=await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).blob(); }
    else { const R=r.body.getReader(), z=new Uint8Array(p.z); let n=0; for(;;){ const {done,value}=await R.read(); if(done) break; if(n+value.length>z.length) throw new Error('size'); z.set(value,n); n+=value.length; if(step) step(value.length); } if(n!==p.z) throw new Error('size'); all=new Blob([await gunzip(z)]); }
    const n=new DataView(await all.slice(0,4).arrayBuffer()).getUint32(0), head=JSON.parse(await all.slice(4,4+n).text()); let at=4+n; const jobs=[];
    for(const [f,size,type] of head){ jobs.push([f,all.slice(at,at+size,type),type]); at+=size; } if(at!==all.size) throw new Error('size'); return jobs; }
  async function get(L,i,step){ const p=L.packs[i], jobs=await raw(L,i,step), c=await open();
    for(let k=0;k<jobs.length;k+=8) await Promise.all(jobs.slice(k,k+8).map(([f,b,type])=>c.put('/jaloliddin/g/'+f,new Response(b,{headers:{'content-type':type,'content-length':String(b.size)}})))); await put('/_pk/'+p.k,p.h); }
  const need=async L=>{ const c=await open(), o=[]; for(let i=0;i<L.packs.length;i++){ const r=await c.match('/_pk/'+L.packs[i].k); if(!r||await r.json()!==L.packs[i].h) o.push(i); } return o; };
  /* чего больше нет в игре — убрать */
  async function clean(L){ const c=await open(); for(const q of await c.keys()){ const u=new URL(q.url).pathname; if(u.startsWith('/jaloliddin/g/')&&!(decodeURIComponent(u.slice('/jaloliddin/g/'.length)) in L.m)) await c.delete(q); } }
  /* то же самое без службы и без Blob: байты прямо в страницу. Сеть замолчала на 15 секунд — соединение рвётся, и кусок качается дальше с того же места */
  const soon=(q,ms)=>new Promise((ok,no)=>{ const t=setTimeout(()=>no(new Error('jim')),ms); q.then(v=>{ clearTimeout(t); ok(v); },e=>{ clearTimeout(t); no(e); }); });
  async function zip(L,i,step,say){ const p=L.packs[i], z=new Uint8Array(p.z); let n=0;
    for(let a=0;;a++){ const was=n, c=new AbortController(); try{ const r=await soon(fetch('/jaloliddin/p/'+p.f,n?{signal:c.signal,cache:'no-store',headers:{Range:'bytes='+n+'-'}}:{signal:c.signal,cache:a?'reload':'force-cache'}),20000); if(!r.ok) throw Object.assign(new Error('pack'),{status:r.status}); if(n&&r.status!==206){ step(-n); n=0; }
        const put=v=>{ if(n+v.length>z.length) throw new Error('size'); z.set(v,n); n+=v.length; step(v.length); free(v); }; if(r.body&&r.body.getReader){ const R=r.body.getReader(); while(n<z.length){ const {done,value}=await soon(R.read(),15000); if(done) break; put(value); } } else put(new Uint8Array(await soon(r.arrayBuffer(),90000)));
        if(n!==z.length) throw new Error('size'); c.abort(); return z; }catch(e){ c.abort(); if(e.message==='size'&&n>=z.length){ step(-n); n=0; } if(n>was) a=0; if(a>=4) throw e; say('q'+(a+1)); await new Promise(r=>setTimeout(r,800*(a+1))); } } }
  async function unzip(z){ if(typeof DecompressionStream!=='undefined') try{ const d=new DecompressionStream('gzip'), w=d.writable.getWriter(); w.write(z).catch(()=>{}); w.close().catch(()=>{}); const R=d.readable.getReader(), e=z.length, o=new Uint8Array((z[e-4]|z[e-3]<<8|z[e-2]<<16|z[e-1]<<24)>>>0); let n=0; for(;;){ const {done,value}=await soon(R.read(),12000); if(done) break; o.set(value,n); n+=value.length; free(value); } if(n!==o.length) throw new Error('gzip'); return o; }catch(e){} return gunzip(z); }
  /* распакованная пачка по файлам: [имя, байты, вид] */
  function split(u){ const n=new DataView(u.buffer,u.byteOffset,4).getUint32(0), head=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))), J=[]; let at=4+n; for(const [f,size,type] of head){ J.push([f,u.subarray(at,at+size),type]); at+=size; } if(at!==u.length) throw new Error('size'); return J; }
  return {open,js,put,list,raw,get,need,clean,soon,zip,unzip,split,del:async k=>(await open()).delete(k)}; })();
