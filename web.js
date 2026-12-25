/* Внутри игры на сайте: докачать остальное, пока человек играет, и сохранить всё надолго */
'use strict';
(()=>{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{});
  if(typeof screen!=='undefined'&&screen.orientation&&screen.orientation.lock) try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(e){}
  async function rest(){ try{ const L=await PACK.js('/_list'); if(!L) return; for(const i of await PACK.need(L)){ if(L.packs[i].lazy) continue; await PACK.get(L,i); await new Promise(r=>setTimeout(r,1500)); } }catch(e){ setTimeout(rest,60000); } }
  setTimeout(rest,20000); })();
