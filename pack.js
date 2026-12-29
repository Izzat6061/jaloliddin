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

/* Автоматический мост сохранений Safari <-> Экран «Домой» (iOS PWA): сжатые cookie + URL hash fallback */
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  window.SAVE_BRIDGE=(()=>{
    const KEY='jalal2-save', CHUNK=3000, MAXC=2;
    let lastHash='';
    const b64u=u=>{ let s=''; for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
    const u64b=s=>{ const p=s.replace(/-/g,'+').replace(/_/g,'/'), b=atob(p+'==='.slice((p.length+3)%4)), o=new Uint8Array(b.length); for(let i=0;i<b.length;i++) o[i]=b.charCodeAt(i); return o; };
    const rnd=v=>typeof v==='number'&&isFinite(v)&&Math.floor(v)!==v?Math.round(v*10)/10:v;
    const compact=(raw,trimNews)=>{
      let o=typeof raw==='string'?JSON.parse(raw):raw;
      if(o&&o.game==='jaloliddin'&&o.save) o=o.save;
      if(!o||!o.cities||!o.army) return null;
      const c=JSON.parse(JSON.stringify(o,(k,v)=>k==='live'?undefined:rnd(v)));
      if(Array.isArray(c.news)) c.news=trimNews?[]:c.news.slice(0,10);
      return JSON.stringify(c);
    };
    async function gz(str){
      const bytes=new TextEncoder().encode(str);
      if(typeof CompressionStream==='undefined') return null;
      const cs=new CompressionStream('gzip'), w=cs.writable.getWriter();
      w.write(bytes).catch(()=>{}); w.close().catch(()=>{});
      const buf=await new Response(cs.readable).arrayBuffer();
      return 'g.'+b64u(new Uint8Array(buf));
    }
    async function pack(raw){
      try{
        let s=compact(raw,false); if(!s) return null;
        let out=await gz(s);
        if(out&&out.length>CHUNK*MAXC){ s=compact(raw,true); out=await gz(s); }
        if(out&&out.length<=CHUNK*MAXC) return out;
        if(!out){ const j='j.'+encodeURIComponent(s); if(j.length<=CHUNK*MAXC) return j; }
      }catch(e){}
      return null;
    }
    async function unpack(str){
      if(!str||typeof str!=='string') return null;
      try{
        let txt=null;
        if(str.startsWith('g.')){ const u=await PACK.unzip(u64b(str.slice(2))); txt=new TextDecoder().decode(u); }
        else if(str.startsWith('j.')){ txt=decodeURIComponent(str.slice(2)); }
        if(!txt) return null;
        const o=JSON.parse(txt);
        return o&&o.cities&&o.army?JSON.stringify(o):null;
      }catch(e){ return null; }
    }
    const ckAttr=()=>'; path=/jaloliddin; max-age=31536000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
    function writeCookie(packed){
      if(!packed||packed.length>CHUNK*MAXC) return false;
      try{
        const n=Math.ceil(packed.length/CHUNK), a=ckAttr();
        for(let i=0;i<n;i++) document.cookie='jal_s'+i+'='+packed.slice(i*CHUNK,(i+1)*CHUNK)+a;
        for(let i=n;i<MAXC;i++) document.cookie='jal_s'+i+'=; path=/jaloliddin; max-age=0; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
        document.cookie='jal_s_n='+n+a;
        return true;
      }catch(e){ return false; }
    }
    function readCookie(){
      try{
        const m={};
        for(const p of document.cookie.split(';')){ const i=p.indexOf('='); if(i>0) m[p.slice(0,i).trim()]=p.slice(i+1).trim(); }
        const n=parseInt(m.jal_s_n,10);
        if(!n||n<1||n>MAXC) return null;
        let out='';
        for(let i=0;i<n;i++){ if(!m['jal_s'+i]) return null; out+=m['jal_s'+i]; }
        return out;
      }catch(e){ return null; }
    }
    function readHash(){
      try{
        const h=location.hash||'';
        const m=h.match(/[#&]s=([gj]\.[A-Za-z0-9._%-]+)/);
        return m?m[1]:null;
      }catch(e){ return null; }
    }
    async function sync(raw){
      if(!raw||typeof raw!=='string'||raw.length<40) return false;
      const sig=raw.length+':'+raw.slice(0,64)+':'+raw.slice(-64);
      if(sig===lastHash) return true;
      const p=await pack(raw);
      if(!p) return false;
      lastHash=sig;
      return writeCookie(p);
    }
    async function restore(){
      const h=readHash();
      if(h){
        const j=await unpack(h);
        if(j){ try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} return j; }
      }
      const c=readCookie();
      if(c){
        const j=await unpack(c);
        if(j) return j;
      }
      return null;
    }
    async function preRestoreToLocal(){
      try{
        const cur=localStorage.getItem(KEY);
        if(cur&&cur.length>40){
          try{ const o=JSON.parse(cur); if(o&&o.cities&&o.army){ await sync(cur); return true; } }catch(e){}
        }
        const got=await restore();
        if(got){
          localStorage.setItem(KEY,got);
          await sync(got);
          return true;
        }
      }catch(e){}
      return false;
    }
    return {pack,unpack,writeCookie,readCookie,sync,restore,preRestoreToLocal};
  })();
}
