// Configuración de la malla (/malla/) y del horario (/horario/). Las dos páginas leen este archivo.
// Si dejas un campo vacío, esa función se esconde.
window.APP_CONFIG = {
  APP_NAME: 'Rumbo',            // nombre visible de la malla
  HOME_URL: '/',
  MALLA_URL: '/malla/',
  HORARIO_URL: '/horario/',
  TERMINOS_URL: '',             // los términos propios siguen en borrador, sin revisión legal
  PRIVACIDAD_URL: '/#privacidad',

  // Pénsum de respaldo para quien nunca abrió la malla. Vacío = no se asume ninguna carrera.
  PENSUM_URL: '',
  CONTACTO_URL: '',             // 'mailto:...' o enlace de WhatsApp

  // Servidor opcional para leer capturas con IA y recibir reportes. Apagado.
  AI_URL: '',
  REPORT_URL: '',

  // Reportes de un dato malo en un plan. 'mailto:...' o formulario. Vacío = copia el reporte.
  MALLA_REPORT_URL: '',
  ANALYTICS_URL: ''
};
