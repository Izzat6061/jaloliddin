'use strict';
addEventListener('beforeinstallprompt',e=>e.preventDefault());
const see=id=>{ for(const s of ['sLoad','sErr']) $(s).hidden=s!==id; }; let why='';
let alive=Date.now(), gone=false;
const said=s=>{ alive=Date.now(); if(window.DG) DG.step(s); },
fail=(k,e)=>{ if(window.DG&&(k!=='net'||navigator.onLine)) DG.fail('yuklash '+k+(e?': '+(e.name||'')+' '+(e.message||''):'')); why=k; $('err').textContent=t(k); see('sErr'); },
play=()=>{ if(gone) return; gone=true; if(!localStorage.getItem('jalal.lang')) localStorage.setItem('jalal.lang',LG); try{ sessionStorage.removeItem('sw_re'); }catch(e){} (IOS&&self===top&&SIDE())?stageOn('/jaloliddin/g/index.html'):location.replace('/jaloliddin/g/index.html'); };
async function start(){
  { const g=document.createElement('canvas').getContext('webgl2'); if(!g) return fail('old'); const x=g.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); }
  said('webgl bor');
  let ok='serviceWorker' in navigator&&'caches' in self, quick=false;
  if(ok) try{
    quick=!!await PACK.soon(PACK.js('/_ready'),6000);
    const reg=await PACK.soon(navigator.serviceWorker.register('/jaloliddin/sw.js',{scope:'/jaloliddin/',updateViaCache:'none'}),15000);
    if(reg&&reg.update) reg.update().catch(()=>{});
  }catch(e){
    if(window.DG) DG.err('xizmat: '+e.message);
    ok=quick&&!!navigator.serviceWorker.controller;
  }
  said(ok?'xizmat':'xizmatsiz');
  if(!ok) return direct();
  load(quick);
}
/* Новые файлы игры: прежние отметки о сбоях больше не в счёт, иначе телефон так и остаётся на самой слабой графике и с пропущенными программами видеочипа */
function fresh(v){ try{ if(localStorage.getItem('jalal.build')===v) return; for(const k of ['yengil','xato','iz','siz','tarix','kirdi']) localStorage.removeItem('jalal.'+k); sessionStorage.removeItem('jalal.qayt'); localStorage.setItem('jalal.build',v); }catch(e){} }
/* скачивается только то, чего ещё нет или что изменилось */
async function load(quick){
  let L;
  try{ L=await Promise.race([PACK.list(),new Promise((_,n)=>setTimeout(()=>n(new Error('slow')),quick?8000:15000))]); }
  catch(e){ if(quick) return finish(); return fail('net',e); }
  try{
    const all=await PACK.need(L), Q=all.filter(i=>L.packs[i].first);
    if(Q.length){
      see('sLoad');
      const sum=L.packs.filter(p=>p.first).reduce((s,p)=>s+p.z,0), todo=Q.reduce((s,i)=>s+L.packs[i].z,0);
      let got=quick?0:sum-todo;
      const base=quick?todo:sum, step=b=>{ got+=b; const k=Math.min(99,Math.floor(got/base*100)); $('pc').textContent=k+'%'; said('yuklash '+k+'%'); $('bar').style.width=k+'%'; };
      step(0);
      if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{});
      let next=0, bad=null;
      const line=async()=>{ while(next<Q.length&&!bad){ const i=Q[next++]; for(let a=0;;a++){ let mine=0; try{ await PACK.get(L,i,b=>{ mine+=b; step(b); }); break; }catch(e){ step(-mine); if(a>=3||e.name==='QuotaExceededError'){ bad=e; return; } await new Promise(r=>setTimeout(r,1500*(a+1))); } } } };
      await Promise.all(IOS?[line(),line()]:[line(),line(),line()]);
      if(bad) throw bad;
    }
    said('yozish');
    await PACK.put('/_list',L); await PACK.put('/_ready',L.v); fresh(L.v);
    if(Q.length) PACK.clean(L).catch(()=>{});
    await finish();
  }catch(e){ if(!gone) fail(e.name==='QuotaExceededError'?'room':'net',e); }
}
async function finish(){
  if(!await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,12000))])){ if(!gone){ gone=true; direct(); } return; }
  if(gone) return;
  if(!navigator.serviceWorker.controller){
    await new Promise(r=>{ navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}); setTimeout(r,2500); });
  }
  if(navigator.serviceWorker.controller) return play();
  /* iOS Home Screen standalone PWA first-launch: reload once so the activated SW claims control cleanly */
  try{
    if(!sessionStorage.getItem('sw_re')){ sessionStorage.setItem('sw_re','1'); location.reload(); return; }
  }catch(e){}
  if(!gone){ gone=true; direct(); }
}
$('re').onclick=()=>{ see(''); gone=false; try{ sessionStorage.removeItem('sw_re'); }catch(e){} start(); };
langs(()=>{ if(!$('sErr').hidden) $('err').textContent=t(why); });
start();