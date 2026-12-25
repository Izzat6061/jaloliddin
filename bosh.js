'use strict';
if(APP) location.replace('/jaloliddin/app/');
if('serviceWorker' in navigator) navigator.serviceWorker.register('/jaloliddin/sw.js').catch(()=>{});
/* кнопка: на Android ставит сразу, на iPhone показывает два нажатия, внутри Telegram переводит в настоящий браузер */
let ask=null, st='inst'; const B=[$('go'),$('go2')], show=k=>{ st=k; for(const b of B) b.dataset.t=k; words(); };
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); ask=e; show('inst'); ready(true); }); addEventListener('appinstalled',()=>{ ask=null; $('and').close(); show('open'); });
/* Chrome разрешает установку не сразу: пока ждём, показываем путь через меню браузера */
const ready=k=>{ $('ast').hidden=k; $('ain').hidden=!k; };
const put=async()=>{ const e=ask; ask=null; e.prompt(); const r=await e.userChoice; ready(false); if(r.outcome==='accepted'){ $('and').close(); show('open'); } };
const INSIDE=/; wv\)|Telegram|Instagram|FBAN|FBAV|Line\//.test(UA), OTHER=/YaBrowser|MiuiBrowser|OPR\/|UCBrowser|Firefox|HuaweiBrowser|VivoBrowser|HeyTap/.test(UA);
if(AND){ if(INSIDE||OTHER) show('chrome'); const got=()=>{ if(!ask) show('open'); };
  if(navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a=>a.length&&got()).catch(()=>{}); }
for(const b of B) b.onclick=async()=>{
  if(IOS){ $('isaf').hidden=/Safari\//.test(UA)&&!INSIDE; const v=+(UA.match(/Version\/(\d+)/)||[])[1]||0; $('is1').dataset.t=v>=26?'s1n':'s1'; $('is2').hidden=v>0; for(const e of document.querySelectorAll('.n26')) e.hidden=v<26; $('str').toggleAttribute('hidden',!v||INSIDE); $('str').style.setProperty('--x',v>=26?'85.5%':'50%'); words(); return $('ios').showModal(); }
  if(ask) return put();
  if(st==='chrome'){ location.href='intent://'+location.host+'/#Intent;scheme=https;package=com.android.chrome;end'; return; }
  if(AND){ if(st==='open') return void(location.href='/jaloliddin/app/'); ready(false); return $('and').showModal(); } show('phone'); };
$('ain').onclick=()=>ask&&put(); $('aok').onclick=()=>$('and').close(); $('and').onclick=e=>{ if(e.target===$('and')) $('and').close(); };
$('ok').onclick=()=>$('ios').close(); $('ios').onclick=e=>{ if(e.target===$('ios')) $('ios').close(); };
langs();
