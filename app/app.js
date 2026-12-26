'use strict';
addEventListener('beforeinstallprompt',e=>e.preventDefault());
const see=id=>{ for(const s of ['sLoad','sErr']) $(s).hidden=s!==id; }; let why='';
const fail=k=>{ why=k; $('err').textContent=t(k); see('sErr'); }, play=()=>{ if(!localStorage.getItem('jalal.lang')) localStorage.setItem('jalal.lang',LG); IOS?stageOn('/jaloliddin/g/index.html'):location.replace('/jaloliddin/g/index.html'); };
async function start(){ { const g=document.createElement('canvas').getContext('webgl2'); if(!g) return fail('old'); const x=g.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); }
  let ok='serviceWorker' in navigator&&'caches' in self, quick=false; if(ok) try{ quick=!!await PACK.js('/_ready'); await navigator.serviceWorker.register('/jaloliddin/sw.js'); }catch(e){ ok=quick&&!!navigator.serviceWorker.controller; }
  ok?load(quick):direct(); }
/* скачивается только то, чего ещё нет или что изменилось */
async function load(quick){ let L; try{ L=await Promise.race([PACK.list(),new Promise((_,n)=>setTimeout(()=>n(new Error('slow')),quick?3000:15000))]); }catch(e){ if(quick) return play(); return fail('net'); }
  try{ const all=await PACK.need(L), Q=all.filter(i=>L.packs[i].first); if(Q.length){ see('sLoad'); const sum=L.packs.filter(p=>p.first).reduce((s,p)=>s+p.z,0), todo=Q.reduce((s,i)=>s+L.packs[i].z,0); let got=quick?0:sum-todo; const base=quick?todo:sum, step=b=>{ got+=b; const k=Math.min(99,Math.floor(got/base*100)); $('pc').textContent=k+'%'; $('bar').style.width=k+'%'; }; step(0); if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{});
      let next=0, bad=null; const line=async()=>{ while(next<Q.length&&!bad){ const i=Q[next++]; for(let a=0;;a++){ let mine=0; try{ await PACK.get(L,i,b=>{ mine+=b; step(b); }); break; }catch(e){ step(-mine); if(a>=3||e.name==='QuotaExceededError'){ bad=e; return; } await new Promise(r=>setTimeout(r,1500*(a+1))); } } } }; await Promise.all(IOS?[line(),line()]:[line(),line(),line()]); if(bad) throw bad; }
    await PACK.put('/_list',L); await PACK.put('/_ready',L.v); if(Q.length) PACK.clean(L).catch(()=>{}); if(!await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,12000))])) return direct(); if(!navigator.serviceWorker.controller) await new Promise(r=>{ navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}); setTimeout(r,3000); }); navigator.serviceWorker.controller?play():direct();
  }catch(e){ fail(e.name==='QuotaExceededError'?'room':'net'); } }
$('re').onclick=()=>{ see(''); start(); }; langs(()=>{ if(!$('sErr').hidden) $('err').textContent=t(why); }); start();
