/* Local-only theme selection for MathUNAL's standalone teacher module. */
(()=>{
'use strict';
const html=document.documentElement,themes=['dark','gray','black','light'];
const getTheme=()=>{try{const t=localStorage.getItem('mu-theme');return themes.includes(t)?t:'dark'}catch{return 'dark'}};
html.classList.add('mu27-subpage');html.dataset.theme=getTheme();
document.addEventListener('DOMContentLoaded',()=>{
 document.body.dataset.mu27Module='docentes';
 const menu=document.querySelector('.mu27-menu'),gear=document.querySelector('.mu27-gear'),buttons=[...document.querySelectorAll('[data-theme-choice]')];
 function apply(t,persist=false){if(!themes.includes(t))t='dark';html.dataset.theme=t;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===t)));if(persist)try{localStorage.setItem('mu-theme',t)}catch{}}
 buttons.forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.themeChoice,true);gear.open=false;gear.querySelector('summary').focus()}));
 apply(getTheme());
 document.querySelectorAll('[data-language-choice]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.languageChoice===window.MULocale.lang));b.onclick=()=>{try{localStorage.setItem('mu-lang',b.dataset.languageChoice)}catch{}location.reload()}});
 window.addEventListener('storage',e=>{if(e.key==='mu-theme')apply(getTheme())});
 [menu,gear].forEach(d=>d.addEventListener('toggle',()=>{if(d.open)(d===menu?gear:menu).open=false}));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;if(!gear.contains(e.target))gear.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=gear.open?gear:menu.open?menu:null;if(d){d.open=false;d.querySelector('summary').focus()}}});
});
})();
