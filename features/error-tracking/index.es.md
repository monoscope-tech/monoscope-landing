---
sourceHash: d2f9a077973fb182c7ac6cb2067902a9a7429bb1
title: "Seguimiento y monitoreo de errores con la solicitud detrás de cada error"
description: "Seguimiento de errores que conserva la solicitud y la respuesta exactas detrás de cada error, crash y respuesta de API que cambió. Alertas en Slack, PagerDuty o por correo. Open source."
eyebrow: Seguimiento de errores
h1: "Seguimiento de errores con la solicitud que los causó"
pitch: "Las excepciones, los crashes y las respuestas de API que cambiaron se convierten en issues agrupados, cada uno con los headers, el body y la respuesta tal como fueron. Te enteras en Slack antes de que un cliente te escriba."
preview_alt: "Cuatro respuestas HTTP 500 agrupadas en un solo issue."
sections:
  - id: request
    eyebrow: "La solicitud exacta"
    title: "Depura desde la solicitud, no desde una reproducción"
    lead: "Un stack trace te dice dónde falló. La solicitud te dice por qué. Cada issue conserva el método, la URL, los headers, el body y la respuesta que devolviste, junto al trace y los logs de esa misma solicitud."
    bullets:
      - title: "Solicitud y respuesta, tal como se enviaron"
        body: "El payload que rompió el handler, tal como lo recibió tu aplicación. Los campos que marcas como sensibles se enmascaran en tu aplicación antes de enviarse."
      - title: "El trace y los logs que la rodean"
        body: "Un clic hasta el trace completo, las llamadas a la base de datos, las llamadas salientes a proveedores y cada línea de log de esa solicitud."
      - title: "Lo que vio el cliente"
        body: "Si el error vino de un navegador o de una app de Flutter con replay activado, abre la sesión y avanza hasta el clic que disparó la solicitud."
    link_label: "Cómo funciona el seguimiento de errores"
  - id: detect
    eyebrow: "Sin reglas que escribir"
    title: "Señala lo nuevo la primera vez que ocurre"
    lead: "monoscope aprende la forma de tu tráfico. Una excepción nueva, un endpoint nuevo, un campo que desaparece de una respuesta o un mensaje de log que se dispara de golpe se convierten en un issue sin un monitor detrás."
    bullets:
      - title: "Errores y crashes nuevos"
        body: "Excepciones del servidor, errores del navegador y crashes de Dart y nativos de apps de Flutter, cada uno agrupado por fingerprint."
      - title: "Respuestas que cambiaron de forma"
        body: "Un campo agregado, eliminado o con otro tipo, en una API que sirves o en una que llamas. Clasificado como incompatible, incremental o seguro."
      - title: "Patrones de log nuevos y picos"
        body: "Las líneas de log se agrupan en patrones. Un patrón que nunca habías visto, o uno cuya tasa se dispara, abre un issue."
      - title: "Un issue por problema"
        body: "El mismo bug en miles de solicitudes es un solo issue con un contador. Un monitor que vuelve a dispararse reabre su issue anterior."
  - id: alerts
    eyebrow: "Alertas"
    title: "La alerta llega antes que el ticket de soporte"
    lead: "Los issues van al equipo responsable, en Slack, Discord, PagerDuty o por correo, con un enlace a la solicitud que falló. Responde en el hilo de Slack y la IA investiga desde ahí."
    bullets:
      - title: "Enrutadas por equipo"
        body: "Cada equipo tiene sus propios canales de Slack, servicios de PagerDuty y lista de correo. Silencia un canal sin perder los demás."
      - title: "Monitores sobre cualquier consulta"
        body: "Alerta sobre una consulta de logs o un widget de dashboard, con umbrales de advertencia y de alerta, una ventana de persistencia y un nivel de recuperación."
      - title: "Reconoce, pospón, archiva"
        body: "Un issue reconocido deja de avisar. Las notificaciones repetidas siguen el intervalo que definas y se detienen tras el número que elijas."
    link_label: "Qué hace la IA con un issue"
faqs:
  - q: "¿En qué se diferencia de Sentry?"
    a: "Sentry muestra la excepción y el trace. monoscope también conserva los bodies de solicitud y respuesta de la llamada que falló, incluidas las llamadas que hiciste a proveedores, y señala las respuestas de API que cambiaron de forma aunque nada lanzara una excepción."
  - q: "¿Cuánto costarían 10 millones de spans y 10 millones de errores aparte?"
    a: "Esos 20 millones de eventos cuestan 29 US$ al mes en monoscope Cloud. Sentry Team estima unos 1.926 US$ con facturación mensual y excedentes de pago por uso. <a href='/pricing/?workload=25,10,10#estimate'>Compara tu volumen de errores</a>."
  - q: "¿Qué lenguajes son compatibles?"
    a: "Cualquier SDK de OpenTelemetry envía errores, traces y logs. Nuestros SDK para Node.js, Python, Go, PHP, Java, .NET y Elixir también capturan los bodies de solicitud y respuesta. Los SDK de navegador y de Flutter agregan errores de frontend, crashes y session replay."
  - q: "¿Cómo dejo fuera contraseñas y tokens?"
    a: "Lista en la configuración del SDK los headers y las rutas JSON que quieres enmascarar, como $.password. Se eliminan en tu aplicación antes de que cualquier dato salga de ella."
  - q: "¿Se muestrea algo?"
    a: "En Cloud, no: cada solicitud, log y span que envías se conserva durante 30 días. El plan gratuito cubre 10.000 eventos al día."
  - q: "¿Puedo autoalojarlo, como Sentry?"
    a: "Sí. monoscope es open source bajo AGPL. Ejecútalo en tus propios servidores o usa monoscope Cloud en EE. UU. o en la UE."
  - q: "¿Puedo ejecutarlo junto a mi herramienta actual de seguimiento de errores?"
    a: "Sí. Ejecuta ambas durante una o dos semanas y compara qué errores y cambios de API detecta cada una."
---
