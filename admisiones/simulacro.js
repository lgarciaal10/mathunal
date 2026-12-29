/* Motor de simulacros de admisiones (borrador).
   Lee los bancos de /admisiones/bancos/*.json, que usan el mismo esquema de EXAMS en index.html
   (tipo, texto, opciones, correcta, resumen, pasos) más "tema" y "diag".
   ?e=unal|udea  examen · ?modo=diag|completo  10 preguntas gratis o las 30 · ?borrador=1 vista previa */
(function () {
  'use strict';
  var ADM = window.ADM;
  var P = new URLSearchParams(location.search);
  var EX = P.get('e') === 'udea' ? 'udea' : 'unal';
  var MODO = P.get('modo') === 'completo' ? 'completo' : 'diag';
  var BANCO = { unal: 'bancos/admi_unal_mat.json', udea: 'bancos/admi_udea_rl.json' }[EX];
  var CLAVE = 'adm-intento-' + EX + '-' + MODO;
  var LETRAS = ['A', 'B', 'C', 'D', 'E'];
  var ICO = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>',
    mal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
    nr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>'
  };

  var $app = document.getElementById('app');
  var banco = null, est = null, tick = null;

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
  function render(node) { if (window.renderMathInElement) { try { window.renderMathInElement(node, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {} } }
  function mmss(seg) { seg = Math.max(0, Math.round(seg)); var m = Math.floor(seg / 60), s = seg % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} }
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } }
  function borrar() { try { localStorage.removeItem(CLAVE); } catch (e) {} }
  function barajar(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function nombreEx() { return EX === 'unal' ? 'UNAL · Matemáticas' : 'UdeA · Razonamiento lógico'; }

  function preguntas() {
    var todas = banco.preguntas.map(function (p, i) { p._i = i; return p; });
    return MODO === 'diag' ? todas.filter(function (p) { return p.diag; }) : todas;
  }
  function limiteSeg() { return 60 * (MODO === 'diag' ? banco.tiempoDiag : banco.tiempo); }

  /* ---------- Pantallas ---------- */
  function pantallaBloqueada() {
    document.title = 'Simulacro completo ' + nombreEx() + ' · MathUNAL';
    $app.innerHTML = '<div class="wrap narrow sim intro"><h1>El simulacro completo se abre el ' + ADM.fechaAcceso + '</h1>' +
      '<p class="lead" style="margin-top:16px">Son 30 preguntas con solución paso a paso. Quienes aparten su cupo en la preventa reciben el acceso ese día.</p>' +
      '<div class="cta-row"><a class="btn btn-p" href="./#preventa">Ver la preventa</a>' +
      '<a class="btn btn-s" href="simulacro.html?e=' + EX + '">Hacer el diagnóstico gratis</a></div></div>';
  }

  function pantallaInicio() {
    var qs = preguntas(), previo = leer();
    var esDiag = MODO === 'diag';
    document.title = (esDiag ? 'Diagnóstico gratis ' : 'Simulacro completo ') + nombreEx() + ' · MathUNAL';
    var h = '<div class="wrap narrow sim intro">' +
      '<h1>' + (esDiag ? 'Diagnóstico gratis de admisión ' : 'Simulacro completo de admisión ') + nombreEx() + '</h1>' +
      '<p class="lead" style="margin-top:16px">' + (esDiag
        ? 'Son ' + qs.length + ' preguntas originales con el formato del examen. Al entregar ves tu resultado por tema y la idea clave de cada pregunta.'
        : 'Son ' + qs.length + ' preguntas originales con el formato del examen. Al entregar ves tu resultado por tema y la solución paso a paso de cada pregunta.') + '</p>' +
      '<div class="ficha"><div class="dato">' +
      '<div><b>' + qs.length + '</b><span>preguntas</span></div>' +
      '<div><b>' + (limiteSeg() / 60) + ' min</b><span>tiempo máximo</span></div>' +
      '<div><b>' + banco.preguntas.filter(function (p, i, a) { return a.findIndex(function (x) { return x.tema === p.tema; }) === i; }).length + '</b><span>temas</span></div></div>' +
      '<p class="fuente">' + banco.nota + ' No necesitas cuenta y tus respuestas se guardan solo en este navegador.</p></div>';
    if (previo && !previo.fin) {
      var resp = previo.r.filter(function (x) { return x !== null; }).length;
      h += '<div class="cta-row"><button class="btn btn-p" id="seguir">Continuar donde ibas (' + resp + ' de ' + previo.orden.length + ' respondidas)</button>' +
        '<button class="btn btn-s" id="nuevo">Empezar de nuevo</button></div>';
    } else if (previo && previo.fin) {
      h += '<div class="cta-row"><button class="btn btn-p" id="nuevo">Empezar ' + (esDiag ? 'el diagnóstico' : 'el simulacro') + '</button>' +
        '<button class="btn btn-s" id="ver">Ver mi último resultado</button></div>';
    } else {
      h += '<div class="cta-row"><button class="btn btn-p" id="nuevo">Empezar ' + (esDiag ? 'el diagnóstico' : 'el simulacro') + '</button></div>';
    }
    h += '</div>';
    $app.innerHTML = h;
    var b;
    if ((b = document.getElementById('nuevo'))) b.onclick = function () { iniciar(); };
    if ((b = document.getElementById('seguir'))) b.onclick = function () { est = previo; pantallaPregunta(); };
    if ((b = document.getElementById('ver'))) b.onclick = function () { est = previo; pantallaResultado(); };
  }

  function iniciar() {
    var qs = preguntas();
    est = {
      orden: qs.map(function (p) { return p._i; }),
      perm: qs.map(function (p) { return barajar(p.opciones.length); }),
      r: qs.map(function () { return null; }),
      marcas: qs.map(function () { return false; }),
      act: 0, usado: 0, fin: false, inicio: Date.now()
    };
    guardar();
    ADM.track('adm_sim_inicio', { examen: EX, modo: MODO });
    pantallaPregunta();
  }

  function pararReloj() { if (tick) { clearInterval(tick); tick = null; } }
  function arrancarReloj() {
    pararReloj();
    var ult = Date.now();
    tick = setInterval(function () {
      var ahora = Date.now();
      if (!document.hidden) est.usado += (ahora - ult) / 1000;
      ult = ahora;
      var resta = limiteSeg() - est.usado;
      var r = document.getElementById('reloj');
      if (r) { r.textContent = mmss(resta); r.classList.toggle('poco', resta <= 120); }
      if (Math.round(est.usado) % 5 === 0) guardar();
      if (resta <= 0) { pararReloj(); entregar(true); }
    }, 1000);
  }

  function pantallaPregunta() {
    var i = est.act, p = banco.preguntas[est.orden[i]], perm = est.perm[i], n = est.orden.length;
    var resp = est.r.filter(function (x) { return x !== null; }).length;
    var h = '<div class="wrap narrow sim">' +
      '<div class="sim-head"><span class="prog">Pregunta <span class="num">' + (i + 1) + '</span> de <span class="num">' + n + '</span> · ' + resp + ' respondidas</span>' +
      '<span class="reloj" id="reloj" role="timer" aria-label="Tiempo restante">' + mmss(limiteSeg() - est.usado) + '</span></div>' +
      '<div class="barra" aria-hidden="true"><i style="width:' + (100 * resp / n) + '%"></i></div>' +
      '<article class="preg"><p class="tema">' + p.tema + '</p><div class="texto" id="enun">' + p.texto + '</div>' +
      '<fieldset class="ops" id="ops"><legend>Opciones de respuesta</legend>';
    perm.forEach(function (o, k) {
      var chk = est.r[i] === o ? ' checked' : '';
      h += '<label class="op"><input type="radio" name="op" value="' + o + '"' + chk + '><span class="l">' + LETRAS[k] + '</span><span>' + p.opciones[o] + '</span></label>';
    });
    h += '</fieldset></article>' +
      '<div class="nav-preg"><button class="btn btn-q" id="marcar" aria-pressed="' + est.marcas[i] + '">' + (est.marcas[i] ? 'Quitar marca' : 'Marcar para revisar') + '</button>' +
      '<div class="der"><button class="btn btn-s" id="ant"' + (i === 0 ? ' disabled' : '') + '>Anterior</button>' +
      (i < n - 1 ? '<button class="btn btn-p" id="sig">Siguiente</button>' : '<button class="btn btn-p" id="fin2">Entregar</button>') + '</div></div>' +
      '<nav class="mapa" aria-label="Ir a una pregunta">';
    for (var k = 0; k < n; k++) {
      var cls = (est.r[k] !== null ? 'resp ' : '') + (k === i ? 'act ' : '') + (est.marcas[k] ? 'marc' : '');
      h += '<button class="' + cls + '" data-ir="' + k + '" aria-label="Pregunta ' + (k + 1) + (est.r[k] !== null ? ', respondida' : ', sin responder') + (est.marcas[k] ? ', marcada' : '') + '"' + (k === i ? ' aria-current="true"' : '') + '>' + (k + 1) + '</button>';
    }
    h += '</nav><p class="leyenda"><span>Con fondo, respondida</span><span>Punto amarillo, marcada para revisar</span></p>' +
      '<div class="entregar"><button class="btn btn-s" id="fin">Entregar ' + (MODO === 'diag' ? 'diagnóstico' : 'simulacro') + '</button></div>' +
      '<dialog id="conf"><h3>¿Entregar ahora?</h3><p class="muted" id="conf-txt" style="margin-top:8px"></p>' +
      '<div class="acc"><button class="btn btn-s" id="volver">Volver a revisar</button><button class="btn btn-p" id="si">Entregar</button></div></dialog></div>';
    $app.innerHTML = h;
    render($app);
    window.scrollTo({ top: 0 });

    document.getElementById('ops').addEventListener('change', function (e) {
      est.r[i] = parseInt(e.target.value, 10); guardar();
      var b = $app.querySelector('[data-ir="' + i + '"]'); if (b) b.classList.add('resp');
      var r2 = est.r.filter(function (x) { return x !== null; }).length;
      $app.querySelector('.prog').innerHTML = 'Pregunta <span class="num">' + (i + 1) + '</span> de <span class="num">' + n + '</span> · ' + r2 + ' respondidas';
      $app.querySelector('.barra i').style.width = (100 * r2 / n) + '%';
    });
    document.getElementById('marcar').onclick = function () { est.marcas[i] = !est.marcas[i]; guardar(); pantallaPregunta(); };
    document.getElementById('ant').onclick = function () { if (i > 0) { est.act = i - 1; guardar(); pantallaPregunta(); } };
    var s = document.getElementById('sig'); if (s) s.onclick = function () { est.act = i + 1; guardar(); pantallaPregunta(); };
    Array.prototype.forEach.call($app.querySelectorAll('[data-ir]'), function (b) { b.onclick = function () { est.act = +b.getAttribute('data-ir'); guardar(); pantallaPregunta(); }; });
    var pedir = function () {
      var falt = est.r.filter(function (x) { return x === null; }).length;
      var marc = est.marcas.filter(Boolean).length;
      var t = falt ? (falt === 1 ? 'Te falta 1 pregunta' : 'Te faltan ' + falt + ' preguntas') + ' por responder.' : 'Respondiste todas las preguntas.';
      if (marc) t += ' Tienes ' + marc + (marc === 1 ? ' marcada' : ' marcadas') + ' para revisar.';
      document.getElementById('conf-txt').textContent = t + ' Después de entregar no puedes cambiar respuestas.';
      var d = document.getElementById('conf');
      if (d.showModal) d.showModal(); else if (confirm(t)) entregar(false);
    };
    document.getElementById('fin').onclick = pedir;
    var f2 = document.getElementById('fin2'); if (f2) f2.onclick = pedir;
    document.getElementById('volver').onclick = function () { document.getElementById('conf').close(); };
    document.getElementById('si').onclick = function () { document.getElementById('conf').close(); entregar(false); };
    if (!tick) arrancarReloj();
  }

  function entregar(porTiempo) {
    pararReloj();
    est.fin = true; est.porTiempo = !!porTiempo; guardar();
    var ok = 0; est.orden.forEach(function (qi, k) { if (est.r[k] === banco.preguntas[qi].correcta) ok++; });
    ADM.track('adm_sim_fin', { examen: EX, modo: MODO, aciertos: ok, total: est.orden.length, por_tiempo: est.porTiempo });
    pantallaResultado();
  }

  function pantallaResultado() {
    pararReloj();
    var n = est.orden.length, ok = 0, temas = {}, ordenTemas = [];
    est.orden.forEach(function (qi, k) {
      var p = banco.preguntas[qi], bien = est.r[k] === p.correcta;
      if (bien) ok++;
      if (!temas[p.tema]) { temas[p.tema] = { ok: 0, n: 0 }; ordenTemas.push(p.tema); }
      temas[p.tema].n++; if (bien) temas[p.tema].ok++;
    });
    var esDiag = MODO === 'diag';
    var h = '<div class="wrap narrow sim">' +
      (est.porTiempo ? '<p class="aviso" role="status" style="margin:0 0 16px">Se acabó el tiempo y el ' + (esDiag ? 'diagnóstico' : 'simulacro') + ' se entregó con lo que llevabas.</p>' : '') +
      '<h1>Tu resultado en ' + nombreEx() + '</h1>' +
      '<div class="res-top" style="margin-top:16px"><span class="grande">' + ok + '/' + n + '</span><span class="muted">respuestas correctas · usaste ' + mmss(Math.min(est.usado, limiteSeg())) + ' de ' + mmss(limiteSeg()) + ' minutos</span></div>' +
      '<h2 style="margin-top:32px">Cómo te fue por tema</h2><div class="temas">';
    ordenTemas.forEach(function (t) {
      var x = temas[t], pct = Math.round(100 * x.ok / x.n), debil = x.ok / x.n < 0.6;
      h += '<div class="tema-fila' + (debil ? ' debil' : '') + '"><span class="nom">' + t + '</span><span class="num">' + x.ok + ' de ' + x.n + '</span>' +
        '<span class="pista" aria-hidden="true"><i style="width:' + Math.max(pct, 2) + '%"></i></span></div>';
    });
    h += '</div><p class="aviso">Este resultado cuenta aciertos en preguntas de práctica. No equivale al puntaje oficial, que la universidad calcula con su propio modelo y sobre todos los componentes del examen.</p>';
    if (esDiag) {
      h += '<div class="oferta"><h2>Sigue con el simulacro completo</h2>' +
        '<p>Son ' + banco.preguntas.length + ' preguntas con la solución paso a paso de cada una. En la preventa cuesta ' + ADM.pesos(ADM.precios[EX]) + ' y el acceso se abre el ' + ADM.fechaAcceso + '. Si ese día no tienes acceso, te devolvemos todo el dinero.</p>' +
        '<div class="cta-row"><a class="btn btn-p" id="apartar" href="' + ADM.linkPlan(EX, 'el diagnóstico') + '" target="_blank" rel="noopener">Apartar mi cupo</a>' +
        '<a class="btn btn-s" href="./#preventa">Ver los planes</a></div><p class="estado" id="estado" role="status"></p></div>';
    }
    h += '<div class="rev"><h2>Revisa cada pregunta</h2>';
    est.orden.forEach(function (qi, k) {
      var p = banco.preguntas[qi], r = est.r[k], bien = r === p.correcta;
      var tipo = r === null ? 'nr' : (bien ? 'ok' : 'mal');
      var letraDe = function (o) { return LETRAS[est.perm[k].indexOf(o)]; };
      h += '<div class="rev-item"><p class="cab ' + tipo + '">' + ICO[tipo] + '<span>Pregunta ' + (k + 1) + ' · ' + (tipo === 'ok' ? 'Correcta' : tipo === 'mal' ? 'Incorrecta' : 'Sin responder') + ' · ' + p.tema + '</span></p>' +
        '<div class="texto">' + p.texto + '</div><div class="resp">' +
        (r !== null && !bien ? '<span>Tu respuesta: ' + letraDe(r) + '. ' + p.opciones[r] + '</span>' : '') +
        '<span><b>Respuesta correcta: ' + letraDe(p.correcta) + '. ' + p.opciones[p.correcta] + '</b></span></div>' +
        '<p class="idea">' + p.resumen + '</p>';
      if (!esDiag) h += '<ol>' + p.pasos.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
      h += '</div>';
    });
    h += '</div><div class="cta-row"><button class="btn btn-s" id="otra">Volver a empezar</button><a class="btn btn-q" href="./">Volver a admisiones</a></div></div>';
    $app.innerHTML = h;
    render($app);
    window.scrollTo({ top: 0 });
    var a = document.getElementById('apartar');
    if (a) a.addEventListener('click', function () {
      ADM.track('adm_oferta_click', { examen: EX, plan: EX, origen: 'resultado_diag', aciertos: ok });
      if (!ADM.pagoUrl[EX]) document.getElementById('estado').textContent = 'Se abrió WhatsApp con el mensaje listo. Tu cupo queda apartado cuando lo envíes y te respondamos.';
    });
    document.getElementById('otra').onclick = function () { borrar(); iniciar(); };
  }

  /* ---------- Arranque ---------- */
  if (MODO === 'completo' && !ADM.completoAbierto && !ADM.vistaPrevia) { pantallaBloqueada(); return; }
  $app.innerHTML = '<div class="wrap narrow sim"><p class="muted" role="status">Cargando preguntas…</p></div>';
  fetch(BANCO, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (b) {
    banco = b;
    // Si el banco cambió desde un intento guardado, ese intento ya no sirve.
    var prev = leer();
    if (prev && (!prev.orden || prev.orden.some(function (qi) { return !banco.preguntas[qi]; }))) borrar();
    pantallaInicio();
  }).catch(function () {
    $app.innerHTML = '<div class="wrap narrow sim"><p role="alert">No pudimos cargar las preguntas. Revisa tu conexión y vuelve a intentarlo.</p>' +
      '<div class="cta-row"><button class="btn btn-p" onclick="location.reload()">Reintentar</button></div></div>';
  });
  addEventListener('beforeunload', function () { if (est && !est.fin) guardar(); });
})();
