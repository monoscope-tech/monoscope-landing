---
sourceHash: 3fed82dbd1bb25808e446301cecea4a75888bd64
title: "Métricas, dashboards y alertas sobre cualquier consulta"
description: "Dashboards a partir de 20 plantillas o de tu propio KQL, alertas sobre cualquier consulta, infraestructura y un mapa de servicios, todo guardado como YAML que puedes revisar en un PR."
eyebrow: "Métricas y dashboards"
h1: "Dashboards y alertas sobre cada consulta"
pitch: "Grafica la latencia, el tráfico y los errores a partir de tus logs, traces y métricas. Alerta sobre cualquier consulta y pasa con un clic de un pico a las solicitudes que lo causaron."
preview_alt: "Tráfico, latencia y tasa de errores de checkout en la última hora."
sections:
  - id: dashboards
    eyebrow: "Dashboards"
    title: "Empieza desde una plantilla y cambia lo que quieras"
    lead: "20 plantillas cubren Kubernetes, PostgreSQL, MySQL, Redis, nginx, RabbitMQ, Docker, el OpenTelemetry Collector y más. Cada widget es una consulta que puedes abrir y editar."
    bullets:
      - title: "Widgets que se ajustan a la pregunta"
        body: "Serie temporal, estadística, top list, tabla, gráfico circular, distribución, mapa de calor, flame graph y mapa de servicios."
      - title: "Del gráfico a la solicitud"
        body: "Abre cualquier widget en el Explorer para ver los logs y las solicitudes detrás de la línea."
      - title: "Variables y vistas guardadas"
        body: "Filtra un dashboard entero por servicio o entorno, y guarda las vistas que tu equipo revisa cada día."
    link_label: "Crea un dashboard"
  - id: monitors
    eyebrow: "Alertas"
    title: "Alerta sobre cualquier consulta"
    lead: "Cualquier consulta KQL o widget de dashboard puede convertirse en un monitor. Define un umbral de advertencia y uno de alerta, cuánto tiempo debe mantenerse y cuándo volver a notificar."
    bullets:
      - title: "Umbrales que se recuperan"
        body: "Niveles de advertencia, de alerta y de recuperación, para que un valor que ronda la línea no te despierte diez veces."
      - title: "Checks de uptime y de cron"
        body: "Sondea URLs de forma programada y entérate cuando un job nocturno deja de reportarse."
      - title: "Donde ya está tu equipo"
        body: "Slack, Discord, PagerDuty, WhatsApp y correo, con el valor, el umbral y un gráfico."
    code_label: "KQL · latencia p95 de checkout en ms, por minuto"
    link_label: "Referencia del lenguaje de consulta"
  - id: infrastructure
    eyebrow: "Infraestructura"
    title: "Hosts, contenedores y cómo se conectan los servicios"
    lead: "monoscope construye un inventario a partir de los datos de OpenTelemetry que ya envías: hosts, contenedores, imágenes y recursos de Kubernetes, más un mapa de qué servicio llama a cuál."
    bullets:
      - title: "Mapa de servicios"
        body: "Tasa de solicitudes, errores y latencia por servicio, más las bases de datos, colas y APIs de terceros que llaman."
      - title: "Mapa de hosts y contenedores"
        body: "CPU y memoria por host, pod y contenedor, filtrados por clúster, namespace o región."
      - title: "Métricas incluidas"
        body: "Cloud incluye 20 millones de datapoints de métricas al mes, después 1 US$ por cada 10 millones. Sin cargos por host ni por métricas personalizadas."
    link_label: "Envía métricas con OpenTelemetry"
  - id: as-code
    eyebrow: "Como código"
    title: "Dashboards y monitores que puedes revisar"
    lead: "Exporta cualquier dashboard o monitor como YAML, guárdalo en tu repo y aplícalo desde CI. Los cambios pasan por un pull request como el resto de tu código."
    bullets:
      - title: "YAML de ida y vuelta"
        body: "Exporta, edita, aplica. Aplicar el mismo archivo dos veces no cambia nada."
      - title: "Sincronizados a través de GitHub"
        body: "Conecta un repositorio y los cambios en dashboards y monitores llegan como pull requests."
      - title: "Tu agente puede editarlos"
        body: "Claude Code y otros agentes gestionan monitores y dashboards con la CLI y los skills de monoscope."
    code_label: "CLI de monoscope"
    link_label: "Referencia de la CLI"
faqs:
  - q: "¿Puedo traer mis métricas de Prometheus?"
    a: "Sí. Envíalas a través del OpenTelemetry Collector, o deja que monoscope haga scraping de tus endpoints de Prometheus."
  - q: "¿Cuánto cuestan las métricas?"
    a: "Cloud incluye 20 millones de datapoints de métricas al mes; después cuesta 1 US$ por cada 10 millones. No hay cargos por host ni por métricas personalizadas."
  - q: "¿Puedo traer mis dashboards de Datadog?"
    a: "No hay un importador automático. Te ayudamos a reconstruir tus dashboards y monitores clave como parte de la migración desde Datadog, sin costo."
  - q: "¿Cómo se ve una alerta?"
    a: "Muestra el valor, el umbral que cruzó y un gráfico, con enlaces al issue y al monitor. Desde ahí, la consulta se abre en el Explorer con las solicitudes que coinciden."
---
