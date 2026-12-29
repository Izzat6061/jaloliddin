'use strict';
if(window.SAVE_BRIDGE) window.SAVE_BRIDGE.preRestoreToLocal().catch(()=>{});
if(APP) location.replace('/jaloliddin/app/'+(location.hash||''));
if('serviceWorker' in navigator) navigator.serviceWorker.register('/jaloliddin/sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>e.preventDefault());   /* игра идёт прямо на сайте, браузер установку не предлагает */
langs();
