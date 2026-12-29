/* Тихая запись для айфона: последние шаги и ошибки лежат только на самом телефоне, на экране ничего не появляется и никуда не отправляется */
'use strict';
window.DG=(()=>{ const U=navigator.userAgent; if(!(/iP(hone|ad|od)/.test(U)||/Mac/.test(U)&&navigator.maxTouchPoints>1)) return null;
  const VER='4.5.0', T0=performance.now(), log=[], errs=[], fails=[], secs=[], D={g:null}; let end=0;
  const last=()=>log.length?log[log.length-1][1]:'', keep=()=>{ try{ localStorage.setItem('jalal.log',JSON.stringify({v:VER,t:Date.now(),end,log:log.slice(-60),errs,secs,fails})); }catch(e){} };
  const kind=s=>/^oyin|^ovoz/.test(s)?'oyin':/^yuklash/.test(s)?'yuklash':s;
  D.last=last;
  D.step=s=>{ if(!s||s===last()) return; if(log.length&&(s.startsWith(last()+':')||kind(s)===kind(last())&&/^(oyin|yuklash)$/.test(kind(s)))) log[log.length-1]=[log[log.length-1][0],s]; else { log.push([(performance.now()-T0)/1000,s]); if(log.length>90) log.shift(); } keep(); };
  D.err=s=>{ s=String(s).replace(/\s+/g,' ').replace(/blob:http\S+?\/[\w-]{30,}/g,'blob').slice(0,170); if(errs.includes(s)) return; errs.push(s); if(errs.length>5) errs.shift(); keep(); };
  D.fail=s=>{ s=String(s).slice(0,150); if(!fails.includes(s)) fails.push(s); if(fails.length>5) fails.shift(); keep(); };
  D.sec=s=>{ secs.push(s); if(secs.length>14) secs.shift(); keep(); };
  D.in=w=>{ w.addEventListener('error',e=>{ const q=e.target; D.err(q&&q!==w&&(q.src||q.href)?'fayl '+String(q.src||q.href).slice(-60):(e.message||'?')+' '+String(e.filename||'').split('/').pop()+':'+(e.lineno||0)); },true); w.addEventListener('unhandledrejection',e=>D.err('va’da '+(e.reason&&e.reason.message||e.reason)));
    const c=w.console; if(c) for(const k of ['error','warn']){ const f=c[k].bind(c); c[k]=(...a)=>{ f(...a); D.err(a.map(x=>x&&x.message?x.message+' '+String(x.stack||'').split('\n').slice(0,2).join(' '):String(x)).join(' ')); }; } };
  D.in(window);
  document.addEventListener('visibilitychange',()=>{ end=document.hidden?1:0; keep(); }); addEventListener('pagehide',()=>{ end=1; keep(); }); addEventListener('pageshow',e=>{ if(e.persisted){ end=0; keep(); } });
  try{ for(const k of ['jalal.eski','jalal.qulash']) localStorage.removeItem(k); }catch(e){} D.step('ochildi'); return D; })();
