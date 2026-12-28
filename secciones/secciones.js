/* Menú de MathUNAL. Única fuente de las cinco secciones: el inicio, las páginas internas,
   la biblioteca y los módulos pintan su menú desde aquí, en computador y en celular.
   Para agregar un enlace se edita SECCIONES o MAS y se sube el ?v= en las páginas (ver README.md). */
(function(){
'use strict';

/* t y s: título y descripción, [español, inglés]. (ES) avisa que la página solo está en español.
   pendiente: existe el plan pero no la página. No se pinta en ninguna parte. */
var SECCIONES = [
  {id:'aprender', t:['Aprender','Learn'], items:[
    {url:'/#materias', t:['Materias','Subjects'], s:['Parciales, talleres y apuntes','Past exams, worksheets and notes'], ico:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'},
    {url:'/#simulacros', t:['Simulacros','Practice'], s:['Con cronómetro y calificación','Timed and graded mock exams'], ico:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'},
    {url:'/#diagnostico', t:['Diagnóstico','Diagnostic'], s:['Descubre qué repasar primero','Find out what to review first'], ico:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>'},
    {url:'/rutas-aprendizaje/', t:['Rutas de aprendizaje','Learning paths'], s:['Plan de estudio y repasos','Study plan and reviews'], ico:'<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h6a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h6"/>'},
    {url:'/biblioteca/', t:['Biblioteca','Library (ES)'], s:['Física, química, estadística y más','Physics, chemistry, statistics and more'], ico:'<path d="M4 4v16M9 4v16M14 4l5 15.5"/><path d="M4 8h5M4 16h5"/>'},
    {url:'/#hoy', t:['Pregunta del día','Question of the day'], s:['Una pregunta corta cada día','One short question every day'], ico:'<circle cx="12" cy="12" r="10"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.4-3 4M12 17.5h.01"/>'},
    {url:'/#juegos', t:['Juegos','Games'], s:['Practica jugando','Practice by playing'], ico:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><rect x="2" y="6" width="20" height="12" rx="2"/>'}
  ]},
  {id:'laboratorios', t:['Laboratorios','Labs'], items:[
    {url:'/aprender-interactivo/', t:['Práctica interactiva','Interactive practice'], s:['Cambia los datos y resuelve','Change the data and solve'], ico:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>'},
    {url:'/kinema/', pendiente:true, t:['Kinema','Kinema'], s:['Mecanismos en movimiento','Mechanisms in motion'], ico:'<circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6 16l3-9 9 2 1 7"/>'}
  ]},
  {id:'semestre', t:['Mi semestre','My semester'], items:[
    {url:'/malla/', t:['Malla de prerrequisitos','Prerequisite map (ES)'], s:['Qué puedes matricular ya','See what you can enroll in'], ico:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="9" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M9 6h3v12H9M12 12h3"/>'},
    {url:'/horario/', t:['Horario al calendario','Schedule to calendar (ES)'], s:['Pásalo a tu celular','Send it to your phone'], ico:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 10h18M8 2v4M16 2v4M12 13v5M9.5 15.5h5"/>'},
    {url:'/#calendario', t:['Calendario académico','Academic calendar'], s:['Cortes y fechas del semestre','Exam periods and key dates'], ico:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'}
  ]},
  {id:'herramientas', t:['Herramientas','Tools'], items:[
    {url:'/herramientas-academicas/', t:['Herramientas académicas','Academic tools'], s:['Notas, promedio y agenda','Grades, average and planner'], ico:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 12h.01M12 12h.01M16 12h.01M8 17h.01M12 17h.01M16 17h.01"/>'},
    {url:'/#formulas', t:['Fórmulas','Formulas'], s:['Con ejemplos paso a paso','With step-by-step examples'], ico:'<path d="M18 5V4H6l6 8-6 8h12v-1"/>'}
  ]},
  {id:'docentes', t:['Docentes','Teachers'], items:[
    {url:'/docentes/', t:['Taller para docentes','Teacher workshop'], s:['Genera guías de ejercicios','Generate exercise worksheets'], ico:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'}
  ]}
];
var MAS = {id:'mas', t:['Más','More'], items:[
  {url:'/#aportar', t:['Aportar','Contribute']},
  {url:'/#comunidad', t:['Comunidad','Community']},
  {url:'/#apoyar', t:['Apoyar el proyecto','Support us']},
  {url:'/#acerca', t:['Acerca de','About']}
]};

SECCIONES.forEach(function(s){ s.items = s.items.filter(function(i){ return !i.pendiente; }); });

/* Páginas internas del inicio que pertenecen a un enlace del menú */
var EQUIVALE = {'#materia':'#materias', '#simulacro':'#simulacros'};

var raiz = document.documentElement, app = null, panel = null, fondo = null, vuelta = null, n = 0;
var enIngles = function(){ return /^en/i.test(raiz.lang); };
var tx = function(par){ return par[enIngles() ? 1 : 0]; };
/* Dentro del inicio los enlaces van como #ancla para que no recarguen la página */
var ruta = function(url){ return app && url.indexOf('/#') === 0 ? url.slice(1) : url; };

function esActual(i){
  if(app){ var h = location.hash.split('?')[0]; return i.url === '/' + (EQUIVALE[h] || h); }
  return i.url !== '/' && i.url.indexOf('#') < 0 && location.pathname.indexOf(i.url) === 0;
}
function svg(p, w){ return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; }
function enlace(i, clase, dentro){ return '<a class="'+clase+'" href="'+ruta(i.url)+'" data-mus-url="'+i.url+'">'+dentro+'</a>'; }

function barra(){
  return SECCIONES.map(function(s){
    if(s.items.length === 1) return enlace(s.items[0], 'mus-top', tx(s.t));
    var id = 'mus-dd-' + (++n);
    return '<div class="mus-grupo"><button type="button" class="mus-top" aria-expanded="false" aria-controls="'+id+'">'+tx(s.t)+'<span class="mus-flecha" aria-hidden="true">▾</span></button>'
      + '<div class="mus-dd" id="'+id+'" hidden>' + s.items.map(function(i){
        return enlace(i, 'mus-i', '<span class="mus-ico">'+svg(i.ico, 20)+'</span><span><span class="mus-t">'+tx(i.t)+'</span><span class="mus-s">'+tx(i.s)+'</span></span>');
      }).join('') + '</div></div>';
  }).join('');
}
function grupo(s){
  var id = 'mus-h-' + (++n);
  return '<div class="mus-bloque" role="group" aria-labelledby="'+id+'"><span class="mus-h" id="'+id+'">'+tx(s.t)+'</span>'
    + s.items.map(function(i){ return enlace(i, 'mus-l', tx(i.t)); }).join('') + '</div>';
}
var PINTAR = {
  barra: barra,
  lista: function(){ return SECCIONES.map(grupo).join(''); },
  mas: function(){ return MAS.items.map(function(i){ return enlace(i, 'mus-l', tx(i.t)); }).join(''); },
  panel: function(){
    return '<button type="button" class="mus-x" aria-label="'+tx(['Cerrar menú','Close menu'])+'">'+svg('<path d="M18 6L6 18M6 6l12 12"/>', 18)+'</button>'
      + (window.openPalette ? '<button type="button" class="mus-buscar">'+svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', 16)+tx(['Buscar','Search'])+'</button>' : '')
      + SECCIONES.concat(MAS).map(grupo).join('');
  }
};

function marcar(){
  document.querySelectorAll('[data-mus-url]').forEach(function(a){
    if(esActual({url:a.getAttribute('data-mus-url')})) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('.mus-grupo').forEach(function(g){ g.classList.toggle('mus-aqui', !!g.querySelector('[aria-current]')); });
}
function pintar(){
  var lang = enIngles() ? 'en' : 'es';
  document.querySelectorAll('[data-mus]').forEach(function(h){
    if(h.getAttribute('data-mus-lang') === lang) return;
    h.innerHTML = PINTAR[h.getAttribute('data-mus')]();
    h.setAttribute('data-mus-lang', lang);
  });
  document.querySelectorAll('.mus-burger').forEach(function(b){ b.setAttribute('aria-label', tx(['Abrir menú','Open menu'])); });
  if(panel) panel.setAttribute('aria-label', tx(['Menú','Menu']));
  marcar();
}

/* ── Desplegables del computador ── */
function cerrarGrupos(salvo){
  document.querySelectorAll('.mus-grupo > button[aria-expanded="true"]').forEach(function(b){
    if(b === salvo) return;
    b.setAttribute('aria-expanded','false'); b.nextElementSibling.hidden = true;
  });
}
function abrirGrupo(b){
  cerrarGrupos(b);
  var dd = b.nextElementSibling;
  b.setAttribute('aria-expanded','true'); dd.hidden = false; dd.style.marginLeft = '';
  var r = dd.getBoundingClientRect(), sobra = r.right - raiz.clientWidth + 12;
  if(sobra > 0) dd.style.marginLeft = -sobra + 'px';
  else if(r.left < 12) dd.style.marginLeft = 12 - r.left + 'px';
}

/* ── Menú lateral del celular ── */
function crearPanel(){
  fondo = document.createElement('div'); fondo.id = 'mob-backdrop'; fondo.className = 'mus-fondo';
  panel = document.createElement('div'); panel.id = 'mob'; panel.className = 'mus-panel';
  panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('data-mus','panel');
  document.body.appendChild(fondo); document.body.appendChild(panel);
  fondo.addEventListener('click', function(){ alternar(false); });
}
function burgers(){ return document.querySelectorAll('.burger,.mus-burger'); }
function alternar(abrir, sinFoco){
  if(!panel) return;
  var estaba = panel.classList.contains('open');
  if(typeof abrir !== 'boolean') abrir = !estaba;
  if(abrir === estaba) return;
  panel.classList.toggle('open', abrir); fondo.classList.toggle('open', abrir); raiz.classList.toggle('mob-open', abrir);
  burgers().forEach(function(b){
    b.setAttribute('aria-expanded', String(abrir));
    b.setAttribute('aria-label', abrir ? tx(['Cerrar menú','Close menu']) : tx(['Abrir menú','Open menu']));
  });
  if(abrir){ vuelta = document.activeElement; panel.scrollTop = 0; enfocables()[0].focus({preventScroll:true}); }
  else if(!sinFoco && vuelta && vuelta.isConnected) vuelta.focus({preventScroll:true});
}
function enfocables(){ return [].filter.call(panel.querySelectorAll('a,button'), function(e){ return getComputedStyle(e).display !== 'none'; }); }

/* Las páginas internas del inicio (materia, fórmulas, juegos...) reciben la barra y el botón.
   El simulacro se deja como está: ahí el menú distrae y un toque saca del examen. */
function prepararInicio(){
  document.querySelectorAll('#mu-app > nav:not(#nav)').forEach(function(nav){
    if(!nav.querySelector('.mat-nav-back')) return;
    if(!nav.querySelector('.nav-links')){
      var d = document.createElement('div'); d.className = 'nav-links'; d.setAttribute('data-mus','barra');
      nav.insertBefore(d, nav.querySelector('.nav-r'));
    }
    var r = nav.querySelector('.nav-r');
    if(!r.querySelector('.burger')){
      r.insertAdjacentHTML('beforeend', '<button type="button" class="burger mus-burger" aria-expanded="false" aria-controls="mob">'+svg('<path d="M4 6h16M4 12h16M4 18h16"/>', 18)+'</button>');
      r.lastChild.addEventListener('click', function(){ alternar(); });
    }
  });
}

document.addEventListener('click', function(e){
  var b = e.target.closest('.mus-grupo > button');
  if(b){
    if(b.getAttribute('aria-expanded') === 'true') cerrarGrupos();
    else { abrirGrupo(b); if(window.closeNavMore) window.closeNavMore(); }
    return;
  }
  if(!e.target.closest('.mus-dd') || e.target.closest('a')) cerrarGrupos();
  if(!panel || !panel.contains(e.target)) return;
  if(e.target.closest('.mus-x')) alternar(false);
  else if(e.target.closest('.mus-buscar')){ alternar(false); window.openPalette(); }
  else if(e.target.closest('a')) alternar(false, true);
});
document.addEventListener('focusin', function(e){ if(!e.target.closest('.mus-grupo')) cerrarGrupos(); });
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape'){
    if(panel && panel.classList.contains('open')){ alternar(false); return; }
    var b = document.querySelector('.mus-grupo > button[aria-expanded="true"]');
    if(b){ cerrarGrupos(); b.focus(); return; }
    if(app){
      var mas = document.getElementById('nav-more-btn');
      if(mas && mas.getAttribute('aria-expanded') === 'true'){ window.closeNavMore(); mas.focus(); return; }
      var aj = document.querySelector('.settings-btn[aria-expanded="true"]');
      if(aj){ window.toggleSettings(aj); aj.focus(); }
    }
    return;
  }
  if(e.key === 'Tab' && panel && panel.classList.contains('open')){
    var f = enfocables(), i = f.indexOf(document.activeElement);
    if(e.shiftKey ? i <= 0 : (i < 0 || i === f.length - 1)){ e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    return;
  }
  if(e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  var g = e.target.closest && e.target.closest('.mus-grupo'); if(!g) return;
  e.preventDefault();
  var boton = g.querySelector('button'), op = [].slice.call(g.querySelectorAll('.mus-i')), k = op.indexOf(document.activeElement);
  if(k < 0){ abrirGrupo(boton); op[e.key === 'ArrowDown' ? 0 : op.length - 1].focus(); }
  else op[(k + (e.key === 'ArrowDown' ? 1 : -1) + op.length) % op.length].focus();
});

function iniciar(){
  app = document.getElementById('mu-app');
  if(!app) raiz.classList.add('mus-ext');
  if(app || document.querySelector('.mus-burger')) crearPanel();
  if(app){
    prepararInicio();
    new MutationObserver(function(){ prepararInicio(); pintar(); }).observe(app, {childList:true});
    window.addEventListener('hashchange', marcar); window.addEventListener('popstate', marcar);
  } else document.querySelectorAll('.mus-burger').forEach(function(b){ b.addEventListener('click', function(){ alternar(); }); });
  new MutationObserver(pintar).observe(raiz, {attributes:true, attributeFilter:['lang']});
  window.addEventListener('resize', function(){ cerrarGrupos(); if(panel && panel.classList.contains('open') && ![].some.call(burgers(), function(b){ return b.offsetParent; })) alternar(false, true); });
  pintar();
}

window.tmob = alternar;
window.MuSecciones = {
  secciones: SECCIONES, mas: MAS, alternar: alternar,
  /* Entradas para el buscador del inicio (Ctrl K) */
  paraBuscar: function(){
    return SECCIONES.concat(MAS).reduce(function(l, s){
      return l.concat(s.items.map(function(i){
        return {ico: i.ico ? svg(i.ico, 13) : '→', label:i.t[0], labelEn:i.t[1], sub:s.t[0]+(i.s?' · '+i.s[0]:''), subEn:s.t[1]+(i.s?' · '+i.s[1]:''), action:ruta(i.url)};
      }));
    }, []);
  }
};
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
