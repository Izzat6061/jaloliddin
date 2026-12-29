/* Внутри игры на сайте: докачать остальное, пока человек играет, и сохранить всё надолго */
'use strict';
(()=>{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{});
  if(typeof screen!=='undefined'&&screen.orientation&&screen.orientation.lock) try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(e){}
  addEventListener('beforeinstallprompt',e=>e.preventDefault());
  /* остальное докачивает служба в отдельном потоке, по одной пачке, с передышкой; игра этого не чувствует */
  const ask=i=>new Promise((ok,no)=>{ const w=navigator.serviceWorker.controller; if(!w) return no(new Error('sw')); const c=new MessageChannel(), t=setTimeout(()=>no(new Error('slow')),180000); c.port1.onmessage=e=>{ clearTimeout(t); e.data.ok?ok():no(new Error(e.data.err)); }; w.postMessage({pack:i},[c.port2]); });
  async function rest(){ try{ const L=await PACK.js('/_list'); if(!L) return; for(const i of await PACK.need(L)){ if(L.packs[i].lazy) continue; await ask(i); await new Promise(r=>setTimeout(r,4000)); } }catch(e){ setTimeout(rest,60000); } }
  /* на айфоне докачка ждёт, пока игра войдёт и постоит спокойно: вход забирает всю память */
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1; let calm=0; const when=()=>{ if(!ios||(calm=typeof mode!=='undefined'&&mode==='play'&&!ENTER?calm+1:0)>4) return rest(); setTimeout(when,5000); }; setTimeout(when,ios?5000:15000); })();
/* Сохранение в файл: очистка браузера его не трогает. Две кнопки в настройках игры */
(()=>{ if(typeof settingsSheet!=='function'||typeof SAVE_KEY==='undefined') return;
  const W={uz:{h:'O‘yinni faylga saqlash',a:'Saqlash',b:'Qaytarish',ok:'Fayl «Yuklab olishlar»da',ask:'Hozirgi o‘yin o‘rniga fayldagi o‘yin qo‘yilsinmi?',no:'Bu fayl to‘g‘ri kelmaydi'},ru:{h:'Сохранить игру в файл',a:'Сохранить',b:'Вернуть',ok:'Файл в «Загрузках»',ask:'Заменить текущую игру игрой из файла?',no:'Этот файл не подходит'},en:{h:'Save the game to a file',a:'Save',b:'Restore',ok:'The file is in Downloads',ask:'Replace the current game with the one from the file?',no:'This file does not fit'}}[LANG];
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1, get=()=>localStorage.getItem(SAVE_KEY); let note='';
  async function toFile(say){ if(mode==='play') save(); const v=get(); if(!v) return; const d=new Date(), z=n=>String(n).padStart(2,'0'), name=`Jaloliddin-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.txt`, f=new File([JSON.stringify({game:'jaloliddin',v:1,save:JSON.parse(v)})],name,{type:'text/plain'});
    if(ios&&navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); }catch(e){} return; }
    const u=URL.createObjectURL(f), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); say(W.ok); }
  function fromFile(say){ const i=document.createElement('input'); i.type='file'; i.accept='.txt,text/plain'; i.style.cssText='position:fixed;left:-99px;opacity:0'; document.body.appendChild(i);
    i.onchange=async()=>{ const f=i.files[0]; i.remove(); if(!f) return; const old=get(); let v=null; try{ if(f.size<2e7){ const o=JSON.parse(await f.text()); if(o&&o.game==='jaloliddin'&&o.save) v=JSON.stringify(o.save); } }catch(e){}
      if(!v) return say(W.no); if(old&&!confirm(W.ask)) return; const was=mode; mode='title'; localStorage.setItem(SAVE_KEY,v);   /* пока mode не play, игра не запишет поверх */
      if(!loadState()){ if(old) localStorage.setItem(SAVE_KEY,old); else localStorage.removeItem(SAVE_KEY); mode=was; return say(W.no); } sessionStorage.setItem('afs','1'); location.reload(); }; i.click(); }
  const old=settingsSheet; window.settingsSheet=function(body){ old(body); const row=document.createElement('div'), h=document.createElement('b'), g=document.createElement('div'), n=document.createElement('div'); row.className='row col'; g.className='seg'; n.className='hint'; h.textContent=W.h; const say=x=>{ n.textContent=x; };
    for(const [t,fn,on] of [[W.a,toFile,mode==='play'||!!get()],[W.b,fromFile,true]]){ const b=document.createElement('button'); b.type='button'; b.textContent=t; b.disabled=!on; if(!on) b.style.opacity=.45; b.onclick=()=>{ sfx.tap(); fn(say); }; g.appendChild(b); } row.append(h,g,n); body.insertBefore(row,body.children[1]||null); }; })();
