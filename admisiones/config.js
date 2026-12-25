/* Configuración de la preventa de admisiones (BORRADOR).
   Nada de esto cobra. Mientras pagoUrl siga en null, "Apartar mi cupo" abre WhatsApp
   con el mensaje listo para que la persona lo envíe. */
window.ADM = {
  // Muestra la franja "Borrador" arriba. Pasar a false el día que se publique.
  borrador: true,
  // Fecha en que se abre el simulacro completo a quienes apartaron cupo.
  fechaAcceso: '15 de febrero de 2027',
  // Precios propuestos en pesos (ver LEEME). Se muestran con formato es-CO.
  precios: { unal: 24900, udea: 24900, ambos: 39900 },
  // Mismo número de WhatsApp que ya usa mathunal.com.
  whatsapp: '573163480451',
  // Enlaces de pago (Wompi u otro) por plan. Quedan en null hasta que Luis los apruebe.
  pagoUrl: { unal: null, udea: null, ambos: null },
  // true abre el simulacro completo de 30 preguntas para todos (sin ?borrador=1).
  completoAbierto: false,
  planes: {
    unal: 'Simulacro de admisión UNAL · Matemáticas',
    udea: 'Simulacro de admisión UdeA · Razonamiento lógico',
    ambos: 'Los dos simulacros de admisión (UNAL y UdeA)'
  }
};

/* Utilidades compartidas por las dos páginas */
(function () {
  var q = new URLSearchParams(location.search);
  // ?borrador=1 es la vista previa de Luis: abre el simulacro completo y no manda eventos a GA4.
  window.ADM.vistaPrevia = q.get('borrador') === '1';
  window.ADM.pesos = function (n) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
  };
  window.ADM.track = function (nombre, params) {
    if (window.ADM.vistaPrevia) return;
    try { if (typeof window.gtag === 'function') window.gtag('event', nombre, params || {}); } catch (e) {}
  };
  window.ADM.linkPlan = function (plan, origen) {
    var url = window.ADM.pagoUrl[plan];
    if (url) return url;
    var txt = 'Hola, quiero apartar mi cupo en la preventa: ' + window.ADM.planes[plan] +
      ' (' + window.ADM.pesos(window.ADM.precios[plan]) + '). Lo vi en ' + origen + '.';
    return 'https://wa.me/' + window.ADM.whatsapp + '?text=' + encodeURIComponent(txt);
  };
  // Tema: el mismo valor que guarda mathunal.com; si no hay, el del sistema.
  window.ADM.aplicarTema = function () {
    var t = null;
    try { t = localStorage.getItem('mu-theme'); } catch (e) {}
    if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  };
  window.ADM.cambiarTema = function () {
    var nuevo = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('mu-theme', nuevo); } catch (e) {}
    document.documentElement.setAttribute('data-theme', nuevo);
  };
  window.ADM.aplicarTema();
})();
