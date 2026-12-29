/* Внутри игры на сайте: докачать остальное, автообновление, автопоиск и мгновенное восстановление сохранения без перезагрузки */
'use strict';
(()=>{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{});
  if(typeof screen!=='undefined'&&screen.orientation&&screen.orientation.lock) try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(e){}
  addEventListener('beforeinstallprompt',e=>e.preventDefault());

  /* Автоматическое зеркалирование сохранения в IndexedDB + CacheStorage + автопоиск при входе */
  const idbOpen=()=>new Promise((ok,no)=>{ try{ const r=indexedDB.open('jaloliddin_save',1); r.onupgradeneeded=()=>r.result.createObjectStore('s'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); }catch(e){ no(e); } });
  const idbPut=async v=>{ try{ const d=await idbOpen(); await new Promise((ok,no)=>{ const tx=d.transaction('s','readwrite'); tx.objectStore('s').put(v,'main'); tx.oncomplete=()=>ok(); tx.onerror=()=>no(tx.error); }); }catch(e){} };
  const idbGet=async()=>{ try{ const d=await idbOpen(); return await new Promise(ok=>{ const r=d.transaction('s').objectStore('s').get('main'); r.onsuccess=()=>ok(typeof r.result==='string'?r.result:null); r.onerror=()=>ok(null); }); }catch(e){ return null; } };

  window.__saveBackup=async function(json){
    if(!json||typeof json!=='string') return;
    idbPut(json);
    if('caches' in self) try{ const c=await caches.open('game'); await c.put('/_save',new Response(json,{headers:{'content-type':'application/json'}})); }catch(e){}
  };

  window.__autoRestoreSave=async function(){
    if(typeof SAVE_KEY==='undefined'||typeof loadState!=='function') return false;
    /* Если сохранение уже есть в localStorage — зеркалируем его в резерв и всё готово */
    const cur=localStorage.getItem(SAVE_KEY);
    if(cur&&loadState()){ window.__saveBackup(cur); return true; }
    /* Иначе автоматически ищем старое сохранение: старые ключи localStorage -> CacheStorage -> IndexedDB */
    const candidates=[];
    try{
      for(const k of ['jalal-save','jalal1-save','jalal_save','jalal2_save']){ const v=localStorage.getItem(k); if(v&&v.length>40) candidates.push(v); }
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if(!k||k===SAVE_KEY||!/save|jalal/i.test(k)) continue;
        const v=localStorage.getItem(k);
        if(v&&v.length>120&&v.includes('"cities"')&&v.includes('"army"')) candidates.push(v);
      }
    }catch(e){}
    if('caches' in self) try{
      const c=await caches.open('game'), r=await c.match('/_save');
      if(r){ const v=await r.text(); if(v&&v.length>40) candidates.push(v); }
    }catch(e){}
    const idbV=await idbGet();
    if(idbV&&idbV.length>40) candidates.push(idbV);

    for(const raw of candidates){
      try{
        let o=JSON.parse(raw);
        if(o&&o.game==='jaloliddin'&&o.save) o=o.save;
        if(!o||!o.cities||!o.army) continue;
        const s=JSON.stringify(o);
        localStorage.setItem(SAVE_KEY,s);
        if(loadState()){
          window.__saveBackup(s);
          if(typeof toast==='function') try{ toast(typeof LANG!=='undefined'&&LANG==='ru'?'Сохранение найдено и восстановлено!':typeof LANG!=='undefined'&&LANG==='en'?'Saved game automatically restored!':'Eski saqlangan o‘yin avtomatik tiklandi!'); }catch(e){}
          return true;
        }
      }catch(e){}
    }
    if(!cur) try{ localStorage.removeItem(SAVE_KEY); }catch(e){}
    return false;
  };

  /* Автоматическое обновление на iPhone/PWA: при входе и возврате из фона проверяем list.json и применяем сразу */
  let chkAt=0, updating=false;
  async function autoUpdate(){ if(updating||Date.now()-chkAt<45000||typeof PACK==='undefined'||!('caches' in self)) return; chkAt=Date.now();
    try{ const cur=await PACK.js('/_ready'), L=await PACK.soon(PACK.list(),7000); if(!L||!L.v||!cur||L.v===cur||sessionStorage.getItem('afs_upd')===L.v) return;
      updating=true; const need=(await PACK.need(L)).filter(i=>L.packs[i].first);
      for(const i of need) await PACK.get(L,i);
      await PACK.put('/_list',L); await PACK.put('/_ready',L.v); PACK.clean(L).catch(()=>{});
      sessionStorage.setItem('afs_upd',L.v);
      if(typeof mode!=='undefined'&&mode==='play'&&typeof save==='function') try{ save(); }catch(e){}
      try{ localStorage.removeItem('jalal.iz'); }catch(e){}
      if(typeof toast==='function') try{ toast(typeof LANG!=='undefined'&&LANG==='ru'?'Обновление установлено…':typeof LANG!=='undefined'&&LANG==='en'?'Update installed…':'Yangilanish o‘rnatildi…'); }catch(e){}
      setTimeout(()=>location.reload(),650);
    }catch(e){ updating=false; } }
  setTimeout(autoUpdate,2500);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) autoUpdate(); });
  addEventListener('pageshow',e=>{ if(e.persisted) autoUpdate(); });

  /* остальное докачивает служба в отдельном потоке, по одной пачке, с передышкой; игра этого не чувствует */
  const ask=i=>new Promise((ok,no)=>{ const w=navigator.serviceWorker.controller; if(!w) return no(new Error('sw')); const c=new MessageChannel(), t=setTimeout(()=>no(new Error('slow')),180000); c.port1.onmessage=e=>{ clearTimeout(t); e.data.ok?ok():no(new Error(e.data.err)); }; w.postMessage({pack:i},[c.port2]); });
  async function rest(){ try{ const L=await PACK.js('/_list'); if(!L) return; for(const i of await PACK.need(L)){ if(L.packs[i].lazy) continue; await ask(i); await new Promise(r=>setTimeout(r,4000)); } }catch(e){ setTimeout(rest,60000); } }
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1; let calm=0; const when=()=>{ if(!ios||(calm=typeof mode!=='undefined'&&mode==='play'&&!ENTER?calm+1:0)>4) return rest(); setTimeout(when,5000); }; setTimeout(when,ios?5000:15000); })();

/* Сохранение и восстановление из файла: мгновенно без reload (никакого чёрного экрана на iOS!) */
(()=>{ if(typeof settingsSheet!=='function'||typeof SAVE_KEY==='undefined') return;
  const WMAP={
    uz:{h:'O‘yinni faylga saqlash',a:'Saqlash',b:'Qaytarish',ok:'Fayl saqlandi',restored:'Ma’lumotlar muvaffaqiyatli tiklandi!',ask:'Hozirgi o‘yin o‘rniga fayldagi o‘yin qo‘yilsinmi?',no:'Bu fayl to‘g‘ri kelmaydi'},
    ru:{h:'Сохранить игру в файл',a:'Сохранить',b:'Вернуть',ok:'Файл в «Загрузках»',restored:'Сохранение успешно восстановлено!',ask:'Заменить текущую игру игрой из файла?',no:'Этот файл не подходит'},
    en:{h:'Save the game to a file',a:'Save',b:'Restore',ok:'Saved to Downloads',restored:'Game data restored!',ask:'Replace the current game with the one from the file?',no:'This file does not fit'},
    tr:{h:'Oyunu dosyaya kaydet',a:'Kaydet',b:'Geri yükle',ok:'Dosya kaydedildi',restored:'Kayıt geri yüklendi!',ask:'Mevcut oyun dosyadaki kayıtla değiştirilsin mi?',no:'Bu dosya uyumlu değil'},
    fa:{h:'ذخیره بازی در فایل',a:'ذخیره',b:'بازیابی',ok:'فایل ذخیره شد',restored:'ذخیره بازیابی شد!',ask:'بازی فعلی با فایل جایگزین شود؟',no:'این فایل معتبر نیست'}
  };
  const getW=()=>WMAP[typeof LANG!=='undefined'?LANG:'uz']||WMAP.uz;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1, get=()=>localStorage.getItem(SAVE_KEY);

  async function toFile(say){
    const W=getW();
    if(typeof mode!=='undefined'&&mode==='play'&&typeof save==='function') save();
    const v=get(); if(!v) return;
    const d=new Date(), z=n=>String(n).padStart(2,'0'), name=`Jaloliddin-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.txt`, f=new File([JSON.stringify({game:'jaloliddin',v:1,save:JSON.parse(v)})],name,{type:'text/plain'});
    if(ios&&navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); }catch(e){} return; }
    const u=URL.createObjectURL(f), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); say(W.ok);
  }

  function fromFile(say){
    const W=getW();
    const i=document.createElement('input'); i.type='file'; i.accept='.txt,.json,text/plain,application/json'; i.style.cssText='position:fixed;left:-99px;opacity:0'; document.body.appendChild(i);
    i.onchange=async()=>{
      const f=i.files[0]; i.remove(); if(!f) return;
      const old=get(); let obj=null;
      try{
        if(f.size<2e7){
          const parsed=JSON.parse(await f.text());
          if(parsed&&parsed.game==='jaloliddin'&&parsed.save) obj=parsed.save;
          else if(parsed&&parsed.cities&&parsed.army) obj=parsed;
        }
      }catch(e){}
      if(!obj||!obj.cities||!obj.army) return say(W.no);
      if(old&&!confirm(W.ask)) return;
      const was=mode; mode='title';
      try{
        localStorage.removeItem('jalal.iz');
        localStorage.removeItem('jalal.yengil');
        localStorage.setItem(SAVE_KEY,JSON.stringify(obj));
      }catch(e){}
      const repaired=loadState();
      if(!repaired){
        if(old) localStorage.setItem(SAVE_KEY,old); else localStorage.removeItem(SAVE_KEY);
        mode=was; return say(W.no);
      }
      /* Сохраняем уже мигрированное состояние (с WS=12, безопасной позицией и всеми городами) */
      try{
        const clean=JSON.stringify(repaired,(k,val)=>k==='live'?undefined:val);
        localStorage.setItem(SAVE_KEY,clean);
        if(typeof window.__saveBackup==='function') window.__saveBackup(clean);
      }catch(e){}
      /* Мгновенный вход без location.reload() — нет потери WebGL и чёрного экрана на iOS! */
      if(typeof closeSheet==='function') closeSheet();
      if(typeof toast==='function') toast(W.restored);
      if(typeof enterGame==='function'){
        try{ await enterGame(true,repaired.who); return; }catch(e){ console.error(e); }
      }
      if(typeof showTitle==='function') showTitle();
    };
    i.click();
  }

  const old=settingsSheet;
  window.settingsSheet=function(body){
    old(body);
    const W=getW();
    const row=document.createElement('div'), h=document.createElement('b'), g=document.createElement('div'), n=document.createElement('div');
    row.className='row col'; g.className='seg'; n.className='hint'; h.textContent=W.h;
    const say=x=>{ n.textContent=x; };
    for(const [t,fn,on] of [[W.a,toFile,(typeof mode!=='undefined'&&mode==='play')||!!get()],[W.b,fromFile,true]]){
      const b=document.createElement('button'); b.type='button'; b.textContent=t; b.disabled=!on; if(!on) b.style.opacity=.45;
      b.onclick=()=>{ if(typeof sfx!=='undefined'&&sfx.tap) sfx.tap(); fn(say); };
      g.appendChild(b);
    }
    row.append(h,g,n);
    body.insertBefore(row,body.children[1]||null);
  };
})();

/* Замок поворота на айфоне: экран «поверните телефон» сам не уйдёт никогда. Кнопка переоткрывает игру в рамке, лежащей на боку (app/direct.js) */
(()=>{ const box=document.getElementById('rotate'), ios=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  if(!box||!ios||self!==top) return;
  const W={uz:'Burilmayaptimi? Shunday o‘ynash',ru:'Не поворачивается? Играть так',en:'Not turning? Play like this'};
  const b=document.createElement('button'), s=document.createElement('span');
  b.type='button'; b.id='bSide'; b.className='gem sm gold'; s.textContent=W[typeof LANG!=='undefined'?LANG:'uz']||W.en; b.appendChild(s);
  b.onclick=()=>{
    if(typeof mode!=='undefined'&&mode==='play'&&typeof save==='function') try{ save(); }catch(e){}
    try{ localStorage.setItem('jalal.bok','1'); }catch(e){ return; }
    location.replace('/jaloliddin/app/');
  };
  box.appendChild(b); })();
