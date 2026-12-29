/* слова сайта: узбекский, русский, английский */
'use strict';
const T={
 uz:{open:'O‘ynash',chrome:'Chrome’da ochish',safari:'Safari’da oching',load:'Yuklanmoqda',wifi:'Bir marta, 73 MB',again:'Qayta urinish',net:'Internet yo‘q',old:'Telefon juda eski',room:'Telefonda joy yetmaydi',rot:'Telefonni yonboshlatib ushlang',side:'Burilmayaptimi? Shunday o‘ynash'},
 ru:{open:'Играть',chrome:'Открыть в Chrome',safari:'Откройте в Safari',load:'Загрузка',wifi:'Один раз, 73 МБ',again:'Ещё раз',net:'Нет интернета',old:'Телефон слишком старый',room:'На телефоне мало места',rot:'Поверните телефон горизонтально',side:'Не поворачивается? Играть так'},
 en:{open:'Play',chrome:'Open in Chrome',safari:'Open in Safari',load:'Loading',wifi:'Once, 73 MB',again:'Try again',net:'No internet',old:'This phone is too old',room:'Not enough space on the phone',rot:'Turn your phone sideways',side:'Not turning? Play like this'}};
let LG=localStorage.getItem('jalal.lang'); if(!T[LG]){ const l=(navigator.language||'uz').slice(0,2); LG=T[l]?l:'uz'; }
const $=i=>document.getElementById(i), t=k=>T[LG][k]||k;
function words(){ document.documentElement.lang=LG; for(const e of document.querySelectorAll('[data-t]')) e.textContent=t(e.dataset.t); for(const b of document.querySelectorAll('[data-l]')) b.classList.toggle('on',b.dataset.l===LG); }
function langs(cb){ for(const b of document.querySelectorAll('[data-l]')) b.onclick=()=>{ LG=b.dataset.l; localStorage.setItem('jalal.lang',LG); words(); if(cb) cb(); }; words(); }
const UA=navigator.userAgent, IOS=/iP(hone|ad|od)/.test(UA)||/Mac/.test(UA)&&navigator.maxTouchPoints>1, AND=/Android/.test(UA), APP=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;