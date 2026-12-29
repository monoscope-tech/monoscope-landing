---
sourceHash: 062d8043d45c72281cb429f6df87865efaffce23
title: "Monitoreo de uptime, monitores de cron y páginas de estado"
description: "Monitoreo de uptime para tus URLs y APIs: monoscope las sondea de forma programada, alerta de caídas y de cron jobs que no se ejecutaron, y publica una página de estado."
eyebrow: "Monitoreo de uptime"
h1: "Checks de uptime, con el sondeo que falló"
pitch: "monoscope hace solicitudes a tus URLs de forma programada, revisa el código de estado y el body, y abre un issue cuando fallan dos sondeos seguidos. Cada sondeo es un span que puedes consultar."
sections:
  - id: checks
    eyebrow: "Checks de uptime"
    title: "Un sondeo que revisa la respuesta, no solo el puerto"
    lead: "Cada check de uptime envía el método, los headers y el body que definas a una URL HTTP o HTTPS pública. Un sondeo pasa cuando el código de estado coincide y la respuesta contiene el texto que esperas."
    bullets:
      - title: "Cada 1, 5, 15 o 60 minutos"
        body: "El intervalo se define por check. Pausar un check conserva su historial."
      - title: "Dos fallos, un issue"
        body: "Un sondeo fallido es un fallo puntual. Dos seguidos abren un issue de caída, y el siguiente sondeo exitoso lo resuelve."
      - title: "Desde las ubicaciones que elijas"
        body: "Los checks se ejecutan por defecto desde la región del despliegue, o desde cualquier ubicación de sondeo que tenga un worker."
    link_label: "Agrega un check de uptime"
  - id: probes
    eyebrow: "Cada sondeo, conservado"
    title: "Los sondeos son telemetría, como tus solicitudes"
    lead: "Cada sondeo llega a tu proyecto como un span del servicio monoscope-uptime, con su código de estado, duración, región y motivo del fallo. El dashboard Uptime & cron los grafica, y el Explorer los consulta como cualquier otro span."
    bullets:
      - title: "Tiempo de respuesta por región"
        body: "Tiempos de respuesta P50, P95 y P99, códigos de estado y tasa de fallos, desglosados por ubicación de sondeo."
      - title: "90 días de un vistazo"
        body: "Una barra por día para cada check, con los días que tuvieron fallos y cuántos sondeos fallaron."
      - title: "El motivo del fallo"
        body: "Una solicitud que nunca terminó, un estado inesperado o un texto que falta en el body, registrado en el span."
    code_label: "KQL · sondeos de uptime fallidos, por región"
    link_label: "Referencia del lenguaje de consulta"
  - id: cron
    eyebrow: "Monitores de cron"
    title: "El job nocturno que no se ejecutó"
    lead: "Un monitor de cron espera que tu job se reporte con cierta frecuencia. El job envía un span o un log llamado cron.checkin, y una ejecución que falta o que reporta un error abre un issue."
    bullets:
      - title: "Frecuencias de 5 minutos a una semana"
        body: "Cada monitor tiene un intervalo de ejecución y un período de gracia de 5 minutos, 15 minutos o una hora."
      - title: "Dos atributos que enviar"
        body: "monitor.slug nombra el monitor y monitor.status indica ok o error. Cualquier SDK de OpenTelemetry puede enviarlos."
      - title: "La misma ruta de alertas"
        body: "Las ejecuciones que faltan notifican a los mismos equipos y canales que tus otros monitores."
    code_label: "Node.js · reporte al final de un job"
    link_label: "Configura un monitor de cron"
  - id: alerts
    eyebrow: "Alertas y páginas de estado"
    title: "Primero tu equipo, después tus clientes"
    lead: "Las alertas de caída van a los equipos que elijas, en Slack, Discord, PagerDuty, WhatsApp o por correo. Una página de estado muestra los mismos checks a tus clientes, con su historial de uptime y los incidentes recientes."
    bullets:
      - title: "También monitores de consultas"
        body: "Los monitores de consultas vigilan cualquier resultado de KQL, con umbrales de advertencia, alerta y recuperación, y notificaciones repetidas desde cada 10 minutos hasta cada 24 horas."
      - title: "Páginas públicas o internas"
        body: "Una página de estado pública vive en /status/your-slug. Una interna solo la ven los miembros del proyecto."
      - title: "Los componentes que elijas"
        body: "Cada página de estado lista los checks de uptime y los monitores de cron que le agregues, con su salud a lo largo del tiempo."
    link_label: "Publica una página de estado"
faqs:
  - q: "¿Qué cuenta como caída?"
    a: "Un sondeo falla cuando la solicitud no termina, el código de estado no es el que esperas o el body no contiene el texto que definiste. Dos sondeos fallidos seguidos abren un issue de caída."
  - q: "¿Puedo revisar un endpoint de API que necesita un token?"
    a: "Sí. Cada check puede enviar su propio método, headers y body, así que funciona un POST con un header Authorization. La URL tiene que ser accesible desde internet."
  - q: "¿Puedo buscar texto en una respuesta HEAD?"
    a: "No. Una respuesta HEAD no tiene body, así que usa GET cuando el check necesite Response contains."
  - q: "¿A dónde van las alertas de caída?"
    a: "A los equipos que elijas en el check, a través de sus canales de Slack, Discord, PagerDuty, WhatsApp o correo. La alerta también abre un issue, y el issue se resuelve cuando el check se recupera."
---
