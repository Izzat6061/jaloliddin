'use strict';
if(APP) location.replace('/jaloliddin/app/');
if('serviceWorker' in navigator) navigator.serviceWorker.register('/jaloliddin/sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>e.preventDefault());   /* игра идёт прямо на сайте, браузер установку не предлагает */
langs();
