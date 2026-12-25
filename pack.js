/* Игра приходит пачками и раскладывается в память телефона по файлам. Общее для страницы, игры и службы. */
'use strict';
const PACK=(()=>{ const N='game', open=()=>caches.open(N), js=async k=>{ const r=await (await open()).match(k); return r?r.json():null; }, put=async(k,v)=>(await open()).put(k,new Response(JSON.stringify(v),{headers:{'content-type':'application/json'}}));
  const list=async()=>{ const r=await fetch('/jaloliddin/p/list.json',{cache:'no-store'}); if(!r.ok) throw Object.assign(new Error('list'),{status:r.status}); return r.json(); };
  /* пачка i: скачать, распаковать, разложить */
  async function get(L,i,step){ const p=L.packs[i], r=await fetch('/jaloliddin/p/'+p.f); if(!r.ok) throw Object.assign(new Error('pack'),{status:r.status});
    const count=new TransformStream({transform(b,c){ if(step) step(b.byteLength); c.enqueue(b); }}), all=await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).blob();
    const n=new DataView(await all.slice(0,4).arrayBuffer()).getUint32(0), head=JSON.parse(await all.slice(4,4+n).text()), c=await open(); let at=4+n; const jobs=[];
    for(const [f,size,type] of head){ jobs.push([f,all.slice(at,at+size,type),type]); at+=size; } if(at!==all.size) throw new Error('size');
    for(let k=0;k<jobs.length;k+=8) await Promise.all(jobs.slice(k,k+8).map(([f,b,type])=>c.put('/jaloliddin/g/'+f,new Response(b,{headers:{'content-type':type,'content-length':String(b.size)}})))); await put('/_pk/'+p.k,p.h); }
  const need=async L=>{ const c=await open(), o=[]; for(let i=0;i<L.packs.length;i++){ const r=await c.match('/_pk/'+L.packs[i].k); if(!r||await r.json()!==L.packs[i].h) o.push(i); } return o; };
  /* чего больше нет в игре — убрать */
  async function clean(L){ const c=await open(); for(const q of await c.keys()){ const u=new URL(q.url).pathname; if(u.startsWith('/jaloliddin/g/')&&!(decodeURIComponent(u.slice('/jaloliddin/g/'.length)) in L.m)) await c.delete(q); } }
  return {open,js,put,list,get,need,clean,del:async k=>(await open()).delete(k)}; })();
