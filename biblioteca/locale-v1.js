(()=>{'use strict';
const pref=window.BibliotecaPreferences,dict=window.BibliotecaEnglish;
let lang=pref.lang,theme=pref.theme;
const tr=(es,en)=>lang==='en'?(en??dict[es]??es):es;
const nodes=[],attrs=[];
const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
let n;while(n=walker.nextNode()){
 if(!n.parentElement||n.parentElement.closest('script,style,noscript,textarea'))continue;
 const raw=n.nodeValue,es=raw.trim();if(es&&Object.hasOwn(dict,es))nodes.push([n,raw,es]);
}
for(const el of document.querySelectorAll('[aria-label]:not(.mus-burger)')){const v=el.getAttribute('aria-label');if(Object.hasOwn(dict,v))attrs.push([el,'aria-label',v])}
for(const el of document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]')){const v=el.content;if(Object.hasOwn(dict,v))attrs.push([el,'content',v])}
const title=document.title,langSelect=document.querySelector('#bib-lang'),themeSelect=document.querySelector('#bib-theme');
function setLang(v,save=true){lang=v==='en'?'en':'es';document.documentElement.lang=lang;if(save)try{localStorage.setItem('mu-lang',lang)}catch{};for(const [node,raw,es] of nodes)if(node.isConnected)node.nodeValue=raw.replace(es,tr(es));for(const [el,key,es] of attrs)el.setAttribute(key,tr(es));document.title=tr(title);const og=document.querySelector('meta[property="og:locale"]');if(og)og.content=lang==='en'?'en_US':'es_CO';langSelect.value=lang;document.dispatchEvent(new CustomEvent('biblioteca:language',{detail:lang}));}
function setTheme(v,save=true){theme=pref.themes.includes(v)?v:'dark';document.documentElement.dataset.theme=theme;themeSelect.value=theme;if(save)try{localStorage.setItem('mu-theme',theme)}catch{};const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content={dark:'#060b1e',gray:'#292930',black:'#000000',light:'#F5F7FC'}[theme]}
window.BibliotecaLocale={t:tr,originalText:el=>nodes.find(([n])=>n.parentElement===el)?.[2]??el.textContent,get lang(){return lang},setLang,setTheme};
langSelect.addEventListener('change',()=>setLang(langSelect.value));themeSelect.addEventListener('change',()=>setTheme(themeSelect.value));window.addEventListener('storage',e=>{if(e.key==='mu-lang')setLang(e.newValue,false);if(e.key==='mu-theme')setTheme(e.newValue,false)});
window.addEventListener('pageshow',e=>{if(e.persisted){try{setLang(localStorage.getItem('mu-lang'),false);setTheme(localStorage.getItem('mu-theme'),false)}catch{}}});
setTheme(theme,false);setLang(lang,false);
})();
