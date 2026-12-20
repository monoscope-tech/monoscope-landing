---
sourceHash: 2455ec4deb530e73e766e557c9fea1a06e096f67
title: "Session replay vinculado a la solicitud que falló"
description: "Mira lo que vio el cliente y después abre la solicitud de API detrás del error. Session replay, Web Vitals y errores del navegador, con el trace del backend."
eyebrow: "Session replay"
h1: "La pantalla del cliente y la solicitud detrás de ella"
pitch: "Reproduce la pantalla del cliente en el momento en que falló, con el aviso de error y la consola. Un clic te lleva a la solicitud de backend y a su trace."
preview_alt: "Un comprador hace un pedido y aparece un error en la línea de tiempo del replay."
sections:
  - id: replay
    eyebrow: "Lo que vieron"
    title: "Deja de pedirles capturas de pantalla a tus clientes"
    lead: "“La página de pago no dejaba de cargar.” Abre el session replay y míralo: el clic, el spinner, el aviso de error. Los errores y los cambios de página están marcados en la línea de tiempo, así que saltas al momento en que falló."
    bullets:
      - title: "Errores en la línea de tiempo"
        body: "Los errores y las advertencias son marcas en la barra de reproducción. Las navegaciones entre páginas están marcadas debajo."
      - title: "La consola, sincronizada"
        body: "Los mensajes de consola y los stack traces se reproducen junto a la grabación."
      - title: "Enlace al momento"
        body: "Copia un enlace que abre el replay en el segundo exacto, para el ticket o el postmortem."
    link_label: "Agrega el SDK de navegador"
  - id: request
    eyebrow: "La solicitud detrás"
    title: "De la pantalla al servidor en un clic"
    lead: "El SDK de navegador propaga el trace a tu API, así que la llamada del navegador y la solicitud que atendió tu servidor comparten un solo trace. Un issue se abre con el replay de la sesión en la que ocurrió."
    bullets:
      - title: "El replay en el issue"
        body: "Un error en tu backend muestra la sesión del cliente justo al lado del stack trace."
      - title: "El body que lo causó"
        body: "Sigue el trace hasta los bodies de solicitud y respuesta que vieron tu servidor y sus proveedores."
      - title: "A quién le pasó"
        body: "Llama a setUser en el SDK y los replays llevan el ID y el correo del usuario."
    code_label: "SDK de navegador · propaga el trace a tu API"
    link_label: "Ver el seguimiento de errores"
  - id: rum
    eyebrow: "Monitoreo de usuarios reales"
    title: "En qué navegadores, páginas y usuarios falla"
    lead: "Un dashboard de RUM muestra las páginas vistas, los errores del navegador y los Core Web Vitals en P75. Desglosa la audiencia por navegador, sistema operativo y dispositivo para ver dónde está la tasa de errores."
    bullets:
      - title: "Core Web Vitals por página"
        body: "LCP, INP y CLS en P75 para cada página, cada uno calificado como bueno, necesita mejorar o deficiente."
      - title: "Desgloses de la audiencia"
        body: "El porcentaje de sesiones y la tasa de errores de cada navegador, sistema operativo y dispositivo, más los usuarios identificados que encontraron errores."
      - title: "Segmentos guardados"
        body: "Guarda un filtro como “Safari en iOS, sesiones con errores” y vuelve a abrirlo con un clic."
    link_label: "Configura RUM"
  - id: privacy
    eyebrow: "Privacidad y precio"
    title: "Enmascarado por defecto, con precio por replay"
    lead: "Los inputs se enmascaran antes de que nada salga del navegador. Tú eliges qué porcentaje de las sesiones grabar y pagas por los replays que conservas."
    bullets:
      - title: "Inputs enmascarados"
        body: "Los campos sensibles de los formularios se enmascaran en el navegador, antes de enviar la grabación."
      - title: "Graba una muestra, o todo"
        body: "Define replaySampleRate entre 0 y 1. Los traces y los errores se registran de todos modos."
      - title: "2.000 replays incluidos"
        body: "Cloud incluye 2.000 session replays al mes, después 1 US$ por cada 1.000."
    link_label: "Ver precios"
faqs:
  - q: "¿El session replay hace más lento mi sitio?"
    a: "El SDK registra los cambios del DOM con rrweb y los envía en lotes. Baja replaySampleRate si solo necesitas una parte de las sesiones."
  - q: "¿Puedo guardar los replays en mi propio bucket?"
    a: "Sí. En el plan con tu propio bucket, los replays se escriben en tu bucket de S3 como JSON de rrweb, junto a tus logs y traces."
  - q: "¿Necesito el SDK de navegador para el dashboard de RUM?"
    a: "Sí. El SDK de navegador envía las páginas vistas, los Web Vitals, los errores y los replays. Tu backend puede usar cualquier SDK de OpenTelemetry."
  - q: "¿En qué se diferencia de setUser y setTenant en el servidor?"
    a: "Esos adjuntan un usuario y un tenant a los spans de las solicitudes del backend. El session replay graba el navegador. Usa ambos, y un replay y las solicitudes que hizo llevan el mismo usuario."
---
