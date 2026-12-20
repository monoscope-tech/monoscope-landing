---
sourceHash: 6d909b17a5e52c1f09e134c2d0052eccdaa61181
title: "Tracing distribuido con la solicitud y la respuesta en cada span"
description: "Tracing distribuido sobre OpenTelemetry: sigue una solicitud a través de cada servicio, con sus logs, consultas, llamadas a proveedores y bodies de solicitud y respuesta."
eyebrow: Tracing distribuido
h1: "Tracing distribuido que conserva el body de la solicitud"
pitch: "Sigue una solicitud a través de cada servicio en una cascada, con sus logs, consultas y llamadas salientes. Los bodies se quedan en el trace, así que el AI SRE lee lo que se envió, no el nombre de un span."
sections:
  - id: waterfall
    eyebrow: "Una solicitud, todos los servicios"
    title: "Mira en qué se fueron los 9 segundos"
    lead: "Abre cualquier línea de log o solicitud y haz clic en View trace. El encabezado muestra el número de spans, los spans con errores y la duración total; Trace Breakdown muestra la parte del tiempo de cada servicio."
    bullets:
      - title: "Cuatro vistas de los mismos spans"
        body: "Cascada, una línea de tiempo tipo flame graph, una lista por servicio y un mapa de las llamadas entre servicios."
      - title: "Los logs junto a su span"
        body: "Los logs que llevan el contexto del trace aparecen junto al span que los escribió, en orden."
      - title: "También desde un issue"
        body: "Cada issue muestra el trace del evento que estás viendo, así que el error y su recorrido están en una sola pantalla."
    link_label: "Cómo leer un trace"
  - id: bodies
    eyebrow: "El payload"
    title: "El span dice 502. El body dice por qué."
    lead: "Con nuestros SDK, los spans de las solicitudes entrantes y de las llamadas salientes llevan sus headers, el body de la solicitud y el body de la respuesta. El proveedor que respondió 200 con un tracking_id vacío aparece en el trace, con la respuesta que envió."
    bullets:
      - title: "Entrantes y salientes"
        body: "Tus propios endpoints y las APIs de pagos, envíos y KYC que llamas, en el mismo trace."
      - title: "Guardados en Cloud"
        body: "Cada span que envías se conserva durante 30 días. El trace que necesitas del martes pasado sigue completo."
      - title: "Enmascarado antes de salir"
        body: "Los headers y las rutas JSON que listes, como $.card.number, se eliminan dentro de tu aplicación."
    link_label: "Monitorea las APIs que llamas"
  - id: map
    eyebrow: "Mapa de servicios"
    title: "Qué servicio llama a cuál, y cuál está fallando"
    lead: "monoscope dibuja el mapa a partir de tus spans: cada servicio, base de datos, cola y API de terceros, con la tasa de solicitudes, la tasa de errores y la latencia en cada nodo. Un grupo de dependencias con errores queda marcado."
    bullets:
      - title: "Construido a partir del tráfico"
        body: "Sin catálogo de servicios que mantener. Un servicio nuevo aparece la primera vez que envía un span."
      - title: "Dependencias que se degradan"
        body: "La rutina Dependency degradation digest nombra las llamadas downstream que se volvieron más lentas o empezaron a fallar, y quién las hace."
      - title: "Contexto roto, encontrado"
        body: "La rutina Trace correlation audit encuentra los servicios cuyos logs y spans no se pueden unir."
    link_label: "Qué revisan las rutinas"
  - id: send
    eyebrow: "OpenTelemetry"
    title: "Envía traces desde cualquier SDK de OpenTelemetry"
    lead: "Define el endpoint OTLP y tu API key, y los spans empiezan a llegar. Nuestros SDK para Node.js, Python, Go, PHP, Java, .NET y Elixir agregan los bodies de solicitud y respuesta."
    code_label: "Entorno · cualquier SDK de OpenTelemetry"
    link_label: "monoscope como tu backend de OpenTelemetry"
faqs:
  - q: "¿Se muestrean los traces?"
    a: "En Cloud, no. Cada span que envías se conserva durante 30 días. El plan gratuito cubre 10.000 eventos al día."
  - q: "¿Cuánto cuestan los traces?"
    a: "Cada span es un evento. Gratis hasta 10.000 eventos al día; Cloud cuesta 29 US$ al mes por 20 millones de eventos y después 1 US$ por millón. Los bodies no suman al conteo."
  - q: "¿Tengo que reemplazar mi configuración de tracing?"
    a: "No. Si ya exportas OpenTelemetry, agrega monoscope como exporter en tu collector y ejecútalo junto a tu herramienta actual."
  - q: "¿Puedo encontrar un trace por su ID?"
    a: "Sí. Filtra el Explorer por context.trace_id, o abre el trace desde cualquier línea de log o issue."
  - q: "¿Puedo compartir un trace con alguien de fuera del equipo?"
    a: "Sí. Un enlace de solo lectura a la solicitud se abre para cualquiera durante 48 horas, sin necesidad de cuenta."
---
