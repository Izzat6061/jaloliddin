/* Диагностика для айфона: выходит сама, работает без сервера и живёт снаружи игры, поэтому видит и её падение.
   Пока игра ни разу не вошла — строка с текущим шагом; при сбое — один экран для снимка */
'use strict';
window.DG=(()=>{ const U=navigator.userAgent; if(!(/iP(hone|ad|od)/.test(U)||/Mac/.test(U)&&navigator.maxTouchPoints>1)) return null;
  const VER='4.4.0', T0=performance.now(), ls=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); v===null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){} return null; }, js=k=>{ try{ return JSON.parse(ls(k)); }catch(e){ return null; } }, sec=()=>((performance.now()-T0)/1000);
  const W={uz:['Skrinshot qiling','Yuborish','Yopish'],ru:['Сделайте скриншот','Отправить','Закрыть'],en:['Take a screenshot','Send','Close']}[ls('jalal.lang')||(navigator.language||'uz').slice(0,2)]||['Skrinshot qiling','Yuborish','Yopish'];
  const D={g:null}, log=[], errs=[], fails=[], secs=[]; if(ls('jalal.ver')!==VER) ls('jalal.qulash',null); let end=0, at=performance.now(), open=false, live=ls('jalal.kirdi')!=='1'||ls('jalal.ver')!==VER, fps=0, fn=0, played=0, disk='', stuck='';
  /* что было до этого: прошлое открытие могло оборваться, а старая версия — оставить свою причину */
  const old=js('jalal.log'); if(ls('jalal.ver')&&ls('jalal.ver')!==VER&&ls('jalal.xato')) ls('jalal.eski',(ls('jalal.ver')+': '+(js('jalal.tarix')||[ls('jalal.xato')]).join(' > ')+' /'+(ls('jalal.yengil')||0)).slice(0,220));
  const last=()=>log.length?log[log.length-1][1]:'', keep=()=>ls('jalal.log',JSON.stringify({v:VER,t:Date.now(),end,log:log.slice(-60),errs,secs}));
  /* ---------- телефон ---------- */
  const m=(r,d)=>(U.match(r)||[0,d])[1], sw=Math.min(screen.width,screen.height), sh=Math.max(screen.width,screen.height), dpr=devicePixelRatio;
  const TEL={'320x568@2':'SE-1','375x667@2':'8/SE2/SE3','414x736@3':'8 Plus','375x812@3':'X/XS/11Pro/12-13mini','414x896@2':'XR/11','414x896@3':'XSMax/11ProMax','390x844@3':'12/13/14','428x926@3':'12-13ProMax/14Plus','393x852@3':'14Pro/15/16','430x932@3':'15ProMax/16Plus','402x874@3':'16Pro/17','420x912@3':'Air','440x956@3':'16-17ProMax'}[sw+'x'+sh+'@'+dpr]||'';
  const oyna=window.TelegramWebviewProxy||window.TelegramWebview?'Telegram':m(/(Instagram|FBAN|FBAV|CriOS|YaBrowser|FxiOS|GSA|OPiOS|EdgiOS)/,'')||(/Version\//.test(U)?'Safari':'ichki oyna'), app=navigator.standalone===true?' (ekrandan)':'';
  let tez=0; { const a=performance.now(); let x=1; for(let i=1;i<2e6;i++) x=Math.sin(x*i)+1; tez=Math.round((performance.now()-a)*10)/10+(x>9?1:0); }
  if(navigator.storage&&navigator.storage.estimate) navigator.storage.estimate().then(e=>{ disk=Math.round(e.usage/1e6)+'/'+Math.round(e.quota/1e6)+' MB'; draw(); }).catch(()=>{});
  /* ---------- вид ---------- */
  const font='ui-monospace,Menlo,monospace'; let P=null, C=null, B=null, H=null;
  const mk=(t,css,to,s)=>{ const e=document.createElement(t); e.style.cssText=css; if(s) e.textContent=s; to.appendChild(e); return e; };
  function text(){ let g=''; try{ g=D.g?D.g():''; }catch(e){} const Q=js('jalal.tarix')||[], L=[];
    L.push('iOS '+m(/OS (\d+[_\d]*)/,'?').replace(/_/g,'.')+' · '+oyna+app+' '+m(/Version\/([\d.]+)/,''), 'iPhone '+TEL+' · '+sw+'x'+sh+'@'+dpr+' · '+innerWidth+'x'+innerHeight, 'yadro '+(navigator.hardwareConcurrency||'?')+' · tezlik '+tez+' ms · '+fps+' k/s · '+(navigator.language||''), 'xotira '+(disk||'?')+' · xizmat '+(!navigator.serviceWorker?'yo‘q':navigator.serviceWorker.controller?'bor':'tayyor emas')+' · net '+(navigator.onLine?1:0));
    if(g) L.push(g); if(Q.length) L.push('TARIX: '+Q.join(' > ')); const z=ls('jalal.siz'); if(z||ls('jalal.ovoz')==='0') L.push('siz '+z+' · ovoz '+ls('jalal.ovoz')); if(ls('jalal.eski')) L.push('ESKI '+ls('jalal.eski')); if(errs.length) L.push('XATO: '+errs.join('\n')); if(D.was) L.push('OLDINGI: '+D.was); if(secs.length) L.push('SONIYA: '+secs.join(' | '));
    L.push('YO‘L: '+log.map(([t,s])=>t.toFixed(1)+' '+s).join(' · ')); return L.join('\n'); }
  function draw(){ if(!document.body) return;
    if(live&&!P){ P=mk('div','position:fixed;z-index:20;pointer-events:none;max-width:88vmin;padding:3px 8px;border-radius:6px;background:#000b;color:#cfe8d8;font:10px/1.35 '+font+';text-align:center;white-space:pre-line;word-break:break-word',document.body); }
    if(P){ P.style.display=live&&!open?'':'none'; P.textContent=VER+' · '+Math.floor(sec())+' s · '+last()+(errs.length?'\n'+errs[errs.length-1].slice(0,90):''); const side=innerHeight>innerWidth&&document.querySelector('iframe'), s=P.style; s.left=side?'calc(100% - 4px - env(safe-area-inset-right,0px))':'50%'; s.top=side?'50%':'calc(4px + env(safe-area-inset-top,0px))'; s.transformOrigin='0 0'; s.width='max-content'; s.transform=side?'rotate(90deg) translateX(-50%)':'translateX(-50%)'; }
    if(!open){ if(C) C.style.display='none'; return; }
    if(!C){ C=mk('div','position:fixed;inset:0;z-index:30;background:#050403;color:#f4ead2;box-sizing:border-box;display:flex;flex-direction:column;gap:7px;padding:calc(8px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px));touch-action:auto',document.body);
      mk('div','font:700 19px/1.2 '+font+';color:#ffd27a',C,W[0]); H=mk('div','font:700 15px/1.25 '+font+';color:#ff7b66;word-break:break-word;white-space:pre-wrap',C); B=mk('div','flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text',C);
      const R=mk('div','display:flex;gap:10px',C), b='flex:1;min-height:44px;border-radius:9px;font:700 16px/1 '+font+';border:1px solid #b9822f;'; mk('button',b+'background:#b9822f;color:#1c1206',R,W[1]).onclick=()=>send(); mk('button',b+'background:#1d150c;color:#ffe3a0',R,W[2]).onclick=()=>{ open=false; draw(); }; }
    C.style.display='flex'; H.textContent=VER+' · '+(fails.length?fails.slice(-3).join('\n'):'OK')+(fails.length&&played?'\n→ '+last():''); B.textContent=text(); for(let f=12;f>=7;f-=.5){ B.style.font=f+'px/1.38 '+font; if(B.scrollHeight<=B.clientHeight+1) break; } }
  const send=()=>{ const s=H.textContent+'\n'+text(), tg=()=>window.open('https://t.me/share/url?url='+encodeURIComponent(location.origin+'/jaloliddin/')+'&text='+encodeURIComponent(s.slice(0,1800)),'_blank'); navigator.share?navigator.share({text:s}).catch(e=>{ if(e.name!=='AbortError') tg(); }):tg(); };
  /* ---------- что приходит от сайта и игры ---------- */
  const kind=s=>/^oyin|^ovoz/.test(s)?'oyin':/^yuklash/.test(s)?'yuklash':s;
  D.step=s=>{ if(!s||s===last()) return; at=performance.now(); if(log.length&&(s.startsWith(last()+':')||kind(s)===kind(last())&&/^(oyin|yuklash)$/.test(kind(s)))) log[log.length-1]=[log[log.length-1][0],s]; else { log.push([sec(),s]); if(log.length>90) log.shift(); } if(kind(s)==='oyin'&&!played) played=performance.now(); keep(); if(live||open) draw(); };
  D.err=s=>{ s=String(s).replace(/\s+/g,' ').replace(/blob:http\S+?\/[\w-]{30,}/g,'blob').slice(0,170); if(errs.includes(s)) return; errs.push(s); if(errs.length>5) errs.shift(); keep(); draw(); };
  /* игра сначала сама открывается заново, уже легче; экран для снимка — только если это не помогло или помочь уже нельзя */
  D.fail=(s,hard)=>{ s=String(s).slice(0,150); if(!fails.includes(s)) fails.push(s); const n=(+ls('jalal.qulash')||0)+1; ls('jalal.qulash',String(n)); live=true; played=0; if(hard||n>2||/^(yuklash|qotdi|WebGL)/.test(s)) open=true; keep(); draw(); };
  /* последние секунды игры: кадры, память видеочипа, что строилось */
  D.sec=s=>{ secs.push(s); if(secs.length>14) secs.shift(); keep(); if(open) draw(); };
  D.open=()=>{ open=true; draw(); }; D.last=last;
  /* ошибки самой игры: файл не открылся, код упал */
  D.in=w=>{ w.addEventListener('error',e=>{ const q=e.target; D.err(q&&q!==w&&(q.src||q.href)?'fayl '+String(q.src||q.href).slice(-60):(e.message||'?')+' '+String(e.filename||'').split('/').pop()+':'+(e.lineno||0)); },true); w.addEventListener('unhandledrejection',e=>D.err('va’da '+(e.reason&&e.reason.message||e.reason)));
    const c=w.console; if(c) for(const k of ['error','warn']){ const f=c[k].bind(c); c[k]=(...a)=>{ f(...a); D.err(a.map(x=>x&&x.message?x.message+' '+String(x.stack||'').split('\n').slice(0,2).join(' '):String(x)).join(' ')); }; } };
  D.in(window);
  const away=()=>{ end=document.hidden?1:0; at=performance.now(); keep(); }; document.addEventListener('visibilitychange',away); addEventListener('pagehide',()=>{ end=1; keep(); }); addEventListener('pageshow',e=>{ if(e.persisted){ end=0; keep(); } });
  const tick=t=>{ if(!live&&!open) return void setTimeout(()=>requestAnimationFrame(tick),1000); fn++; if(t-(tick.t||0)>1000){ fps=tick.t?Math.round(fn*1000/(t-tick.t)):0; tick.t=t; fn=0; if(!open) draw(); } requestAnimationFrame(tick); };
  /* шаг не меняется слишком долго — это тоже ответ; после 30 секунд спокойной игры строка убирается */
  setInterval(()=>{ if(document.hidden){ at=performance.now(); return; } const s=last(); if(!/^(menyu|oyin|ovoz|rasm)/.test(s)&&performance.now()-at>45000&&stuck!==s){ stuck=s; D.fail('qotdi: '+s); } if(played&&performance.now()-played>30000){ if(ls('jalal.qulash')) ls('jalal.qulash',null); if(live&&!open){ live=false; draw(); } } },1000);
  D.step('ochildi'); if(old&&!old.end&&old.log&&old.log.length&&Date.now()-old.t<864e5&&old.v===VER){ const s=old.log[old.log.length-1][1]; D.was=old.log.slice(-22).map(([t,s])=>t.toFixed(1)+' '+s).join(' · ')+(old.secs&&old.secs.length?' [ '+old.secs.slice(-6).join(' | ')+' ]':'')+(old.errs.length?' | '+old.errs.join(' | '):''); D.fail('Safari yopdi: '+s); }
  addEventListener('resize',()=>setTimeout(draw,300)); document.addEventListener('DOMContentLoaded',draw); requestAnimationFrame(tick); return D; })();
