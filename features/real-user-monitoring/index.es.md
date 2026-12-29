---
sourceHash: 99db6c6594e163cf6e7d99445be14a3bdbd15c34
title: "Monitoreo de usuarios reales con la solicitud de backend detrás de cada página"
description: "Monitoreo de usuarios reales: Core Web Vitals por página, errores del navegador, rage clicks y dead clicks, y session replay, vinculados a la solicitud de backend y a su trace."
eyebrow: Monitoreo de usuarios reales
h1: "Monitoreo de usuarios reales que llega hasta el backend"
pitch: "Mira cuánto tarda en cargar cada página para los usuarios reales, qué navegadores encuentran errores y dónde hacen rage clicks. Cada página enlaza a las solicitudes de API detrás de ella, así que el AI SRE lee lo que recibió el servidor."
sections:
  - id: vitals
    eyebrow: "Rendimiento de las páginas"
    title: "Core Web Vitals para cada página"
    lead: "Un dashboard de Real User Monitoring muestra las sesiones, las páginas vistas, los errores del navegador y la carga de página en P75. La pestaña Web Vitals califica LCP, INP y CLS en P75 para cada página como bueno, necesita mejorar o deficiente."
    bullets:
      - title: "Vitals por página"
        body: "LCP, INP y CLS por página con el número de muestras, para que un checkout lento no se esconda detrás de una página de inicio rápida."
      - title: "P75 en el tiempo"
        body: "Mira cómo se mueve un vital después de un release y abre la consulta del Explorer detrás de cualquier gráfico."
      - title: "Páginas principales"
        body: "Vistas y tiempo de carga en P75 de cada página, ordenadas por tráfico."
    link_label: "Agrega el SDK de navegador"
  - id: frustration
    eyebrow: "Errores y frustración"
    title: "Los errores del navegador, los rage clicks y los dead clicks se convierten en issues"
    lead: "Tres o más clics sobre un mismo elemento en menos de dos segundos abren un issue de rage click. Un clic que no cambia nada abre un issue de dead click. Los errores del navegador se agrupan con las sesiones y los usuarios a los que afectaron."
    bullets:
      - title: "Sesiones y usuarios afectados"
        body: "Cada error del navegador muestra a cuántas sesiones y usuarios identificados llegó, y cuándo se vio por última vez."
      - title: "Feedback junto al error"
        body: "El feedback que registra tu app abre un issue, vinculado al error en el mismo trace."
      - title: "Alertas donde trabajas"
        body: "Los issues de frontend van a Slack, Discord, PagerDuty o por correo como cualquier otro issue."
    link_label: "Cómo funcionan los issues"
  - id: backend
    eyebrow: "La solicitud detrás"
    title: "De la página lenta a la solicitud lenta"
    lead: "El SDK de navegador propaga el trace a tu API, así que una página vista, el fetch que hizo y la solicitud que atendió tu servidor comparten un solo trace, con los bodies de solicitud y respuesta."
    code_label: "SDK de navegador · propaga el trace a tu API"
    bullets:
      - title: "Un trace, del navegador a la base de datos"
        body: "El clic, el fetch, el handler de la API, la consulta SQL y la llamada al proveedor, en una sola cascada."
      - title: "Reproduce la sesión"
        body: "Mira lo que vio el usuario en el momento del error, con la consola sincronizada."
      - title: "A quién le pasó"
        body: "Llama a setUser y las sesiones llevan el ID y el correo del usuario, para que puedas responder el ticket de soporte."
    link_label: "Session replay"
  - id: audience
    eyebrow: "Audiencia"
    title: "En qué navegadores, sistemas y dispositivos falla"
    lead: "Desglosa las sesiones por navegador, sistema operativo y dispositivo, con la tasa de errores de cada uno. Guarda un filtro como Safari en iOS, sesiones con errores, y vuelve a abrirlo con un clic."
    bullets:
      - title: "Tasa de errores por sesión"
        body: "El porcentaje de sesiones con un error, en total y por navegador, sistema operativo y dispositivo."
      - title: "Enmascarado por defecto"
        body: "Los inputs se enmascaran en el navegador antes de enviar nada."
      - title: "Precio por evento y por replay"
        body: "Las páginas vistas y los errores cuentan como eventos. Cloud incluye 2.000 replays al mes, después 1 US$ por cada 1.000."
    link_label: "Ver precios"
faqs:
  - q: "¿Qué tengo que instalar?"
    a: "El SDK de navegador de monoscope en tu aplicación web. Envía páginas vistas, Web Vitals, errores y session replays. Tu backend puede usar cualquier SDK de OpenTelemetry."
  - q: "¿Hace más lento mi sitio?"
    a: "El SDK envía los datos en lotes. Baja replaySampleRate si solo quieres replays de una parte de las sesiones; las páginas vistas, los vitals y los errores se registran de todos modos."
  - q: "¿Es lo mismo que session replay?"
    a: "El replay es una parte. El monitoreo de usuarios reales agrega Web Vitals, rendimiento de las páginas, errores del navegador, rage clicks y dead clicks, y desgloses de la audiencia."
---
