---
sourceHash: 954f10b3d0a1f0ec7c8ad2834c54f6d57a0245a2
title: "Gestión de logs con la solicitud detrás de cada línea"
description: "Gestión de logs sobre OpenTelemetry: busca en los logs en lenguaje natural o con KQL, ve la solicitud y el trace detrás de cada línea, y recibe un issue cuando aparece un patrón nuevo."
eyebrow: Gestión de logs
h1: "Gestión de logs con la solicitud detrás de cada línea"
pitch: "Recoge, busca y alerta sobre los logs de cada servicio, a 1 US$ por millón de eventos. Cada línea enlaza a la solicitud y al trace que la escribieron, así que el AI SRE lee el payload."
sections:
  - id: context
    eyebrow: "Contexto"
    title: "Abre la solicitud detrás de cualquier línea de log"
    lead: "\"payment failed for order 8812\" te dice que algo se rompió. En monoscope, esa misma fila abre la solicitud que la escribió: los headers y el body que recibió tu API, la respuesta que envió y el trace que la rodea."
    bullets:
      - title: "Logs unidos a traces"
        body: "Los logs que llevan un trace ID aparecen dentro de ese trace, junto al span que los escribió y las llamadas a la base de datos y a proveedores que lo rodean."
      - title: "Bodies de solicitud y respuesta"
        body: "Con nuestros SDK, la solicitud entrante y cada llamada saliente conservan sus bodies. Los bodies no suben el precio."
      - title: "Lo que lee el AI SRE"
        body: "Cuando se abre un issue, la IA parte de esas líneas de log, esa solicitud y ese trace, así que su informe cita lo que pasó."
    link_label: "Logs y traces en el Explorer"
  - id: search
    eyebrow: "Análisis de logs"
    title: "Pregunta en lenguaje natural o escribe la consulta"
    lead: "Escribe \"solicitudes que tardaron más de 1 segundo\" y monoscope escribe duration > 1s. Léela, cámbiala, guárdala. Los facets de servicio, nivel y código de estado muestran los conteos antes de que hagas clic."
    bullets:
      - title: "Patrones, no 40.000 líneas"
        body: "Las líneas parecidas se agrupan en patrones con un contador, así que la nueva destaca."
      - title: "Live tail"
        body: "Sigue los logs nuevos a medida que llegan, filtrados por la consulta que ya estás ejecutando."
      - title: "Una sola consulta en todas partes"
        body: "El mismo KQL funciona en el Explorer, los dashboards, los monitores, la CLI y el servidor MCP."
    code_label: "KQL · logs de error por servicio, última hora"
    link_label: "Referencia del lenguaje de consulta"
  - id: monitoring
    eyebrow: "Monitoreo de logs"
    title: "Los patrones nuevos y los picos abren un issue"
    lead: "No tienes que saber sobre qué línea de log alertar. Un patrón de mensaje que monoscope no había visto, o uno cuya tasa se dispara frente a su línea base, se convierte en un issue con líneas de ejemplo y las solicitudes detrás de ellas."
    bullets:
      - title: "Sin reglas para empezar"
        body: "Los patrones nuevos y los cambios de tasa se detectan a partir de tu tráfico, por servicio."
      - title: "Monitores sobre cualquier consulta de logs"
        body: "Agrega umbrales a cualquier consulta y envía las alertas a Slack, Discord, PagerDuty, WhatsApp o por correo."
      - title: "El ruido, ya localizado"
        body: "La rutina Noisy log sources ordena los servicios y mensajes que generan más volumen evitable, con los cambios de nivel de log que conviene hacer."
    link_label: "Cómo funcionan los issues"
  - id: collect
    eyebrow: "Logging centralizado"
    title: "Cada servicio, host y pod, a través de OpenTelemetry"
    lead: "Envía logs desde cualquier SDK de OpenTelemetry, o apunta un collector a tus archivos de log, tus pods de Kubernetes y syslog. No hay ningún agente propietario que instalar."
    bullets:
      - title: "Logs de aplicación"
        body: "Nuestros SDK para Node.js, Python, Go, PHP, Java, .NET y Elixir, o cualquier SDK de OpenTelemetry."
      - title: "Archivos, pods y syslog"
        body: "El receiver filelog del collector lee /var/log, los logs de los pods de Kubernetes y los access logs de nginx o Apache."
      - title: "Precio por evento"
        body: "Gratis hasta 10.000 eventos al día. Cloud cuesta 29 US$ al mes por 20 millones de eventos y después 1 US$ por millón, con 30 días de retención."
    link_label: "Recoge logs de tu infraestructura"
faqs:
  - q: "¿Qué cuenta como evento?"
    a: "Una línea de log, un span o una solicitud de API es un evento, sea cual sea su tamaño. Los bodies de solicitud y respuesta no cuentan aparte."
  - q: "¿Necesito el SDK de monoscope para enviar logs?"
    a: "No. Cualquier SDK o collector de OpenTelemetry sirve. Nuestros SDK agregan los bodies de solicitud y respuesta y enmascaran los campos que listes antes de que algo salga de tu aplicación."
  - q: "¿Puede reemplazar nuestro stack ELK o Splunk?"
    a: "Para logs de aplicación e infraestructura, sí: búsqueda, patrones, dashboards, monitores y live tail. Primero ejecuta ambos lado a lado durante una o dos semanas, y te ayudamos a mover tus búsquedas guardadas y tus alertas."
  - q: "¿Se conserva cada log?"
    a: "En Cloud, cada log que envías se conserva durante 30 días. El plan gratuito cubre 10.000 eventos al día."
  - q: "¿Puedo autoalojarlo?"
    a: "Sí. monoscope es open source bajo AGPL, y puedes ejecutarlo en tus propios servidores."
---
