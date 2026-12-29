---
sourceHash: 5cdf16cd06f3c7ec735eccb6c90cdc4ee9fecf04
title: "Backend de OpenTelemetry para logs, traces y métricas"
description: "Un backend de OpenTelemetry: apunta cualquier SDK o collector de OTel a monoscope y busca en logs, traces y métricas a la vez. Sin agente propietario. Open source."
eyebrow: OpenTelemetry
h1: "El backend de OpenTelemetry que conserva la solicitud"
pitch: "Apunta cualquier SDK o collector de OpenTelemetry a monoscope y tus logs, traces y métricas llegan a un solo lugar, sin agente propietario. Agrega nuestro SDK y el AI SRE también lee el body de cada solicitud y respuesta."
sections:
  - id: collector
    eyebrow: "OpenTelemetry Collector"
    title: "Un cambio de exporter, ningún agente nuevo"
    lead: "monoscope recibe OTLP por gRPC y HTTP en https://otel.monoscopehq.com. Conserva el collector, los receivers y los processors que ya usas, agrega un exporter y tu API key, y los datos empiezan a llegar."
    code_label: "otel-collector.yaml · agrega monoscope como exporter"
    bullets:
      - title: "Cualquier lenguaje"
        body: "Rust, Ruby, Scala, C++, Swift: cualquier SDK de OpenTelemetry exporta directamente a monoscope con cuatro variables de entorno."
      - title: "Conserva tu pipeline"
        body: "Envía desde el mismo collector a monoscope y a tu proveedor actual mientras los comparas."
      - title: "También Prometheus"
        body: "Envía métricas de Prometheus a través del collector, o deja que monoscope haga scraping de tus endpoints."
    link_label: "Guía de configuración de OpenTelemetry"
  - id: one-store
    eyebrow: "Un solo backend"
    title: "Logs, traces y métricas, consultados juntos"
    lead: "Los logs y los spans comparten una tabla, así que una línea de log aparece dentro del trace que la escribió. Las métricas se consultan con el mismo KQL, y cualquier consulta se convierte en un widget de dashboard o en un monitor."
    bullets:
      - title: "Cascada del trace"
        body: "Cada span de una solicitud entre servicios, con sus consultas a la base de datos, sus llamadas salientes y sus logs en orden."
      - title: "Mapa de servicios"
        body: "Construido a partir de tus spans: qué servicio llama a cuál, con la tasa de solicitudes, los errores y la latencia en cada conexión."
      - title: "Dashboards para empezar"
        body: "Plantillas para el OpenTelemetry Collector, Kubernetes, PostgreSQL, Redis, nginx y más."
    link_label: "Tracing distribuido"
  - id: bodies
    eyebrow: "Más allá del span"
    title: "Nuestros SDK agregan los bodies de solicitud y respuesta"
    lead: "Un span de OpenTelemetry por sí solo dice que POST /v1/payments devolvió 502. Nuestros SDK para Node.js, Python, Go, PHP, Java, .NET y Elixir funcionan sobre OpenTelemetry y agregan los headers, el body de la solicitud y el body de la respuesta, para las llamadas entrantes y para las que haces a proveedores."
    bullets:
      - title: "Sigue siendo OpenTelemetry"
        body: "Los SDK emiten spans y atributos estándar de OTel, así que el resto de tu instrumentación sigue funcionando."
      - title: "Enmascarado en tu aplicación"
        body: "Lista los headers y las rutas JSON, como $.password, y se eliminan antes de enviar nada."
      - title: "Lo que lee el AI SRE"
        body: "Las investigaciones parten de la solicitud y la respuesta que fallaron, no del nombre de un span y un código de estado."
    link_label: "Elige un SDK"
  - id: quality
    eyebrow: "Calidad de la telemetría"
    title: "Rutinas que revisan tu instrumentación"
    lead: "Las configuraciones de OpenTelemetry se desajustan con el tiempo. Las rutinas se ejecutan de forma programada y publican en Slack cuando algo necesita arreglo."
    bullets:
      - title: "Telemetry gap detector"
        body: "Esta rutina señala los servicios que estaban activos y dejaron de enviar logs, traces o métricas."
      - title: "Trace correlation audit"
        body: "Esta rutina encuentra logs y spans que no se pueden unir porque falta el contexto del trace."
      - title: "Telemetry quality check"
        body: "Esta rutina lista los atributos de servicio, entorno y versión que faltan o son inconsistentes, ordenados por impacto."
    link_label: "Qué más hacen las rutinas"
faqs:
  - q: "¿Necesito el SDK de monoscope?"
    a: "No. Cualquier SDK o collector de OpenTelemetry envía logs, traces y métricas. Nuestros SDK agregan los bodies de solicitud y respuesta, con enmascaramiento."
  - q: "¿Qué protocolos aceptan?"
    a: "OTLP por gRPC y por HTTP, ambos en https://otel.monoscopehq.com (puerto 443). Envía tu API key como atributo de recurso o header x-api-key."
  - q: "¿Puedo enviar a monoscope y a mi proveedor actual a la vez?"
    a: "Sí. Agrega monoscope como segundo exporter en tu collector y compara ambos durante una o dos semanas antes de cambiar."
  - q: "¿Cuánto cuesta?"
    a: "Por evento, no por host. Gratis hasta 10.000 eventos al día; Cloud cuesta 29 US$ al mes por 20 millones de eventos y después 1 US$ por millón. Métricas: 20 millones de datapoints incluidos, después 1 US$ por cada 10 millones."
  - q: "¿Puedo autoalojarlo?"
    a: "Sí. monoscope es open source bajo AGPL. Ejecútalo en tus propios servidores y apunta tus collectors a él."
---
