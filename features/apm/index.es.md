---
sourceHash: 311526bd5e4cffd32c2df2c8d92648e83c668833
title: "Monitoreo del rendimiento de aplicaciones con el payload de la solicitud lenta"
description: "Monitoreo del rendimiento de aplicaciones sobre OpenTelemetry: latencia, errores y Apdex por endpoint, consultas N+1 y lentas señaladas, y el trace de la solicitud lenta."
eyebrow: APM
h1: "Monitoreo del rendimiento de aplicaciones hasta la solicitud lenta"
pitch: "Latencia, throughput, tasa de errores y Apdex para cada servicio y endpoint, a partir de tus traces de OpenTelemetry. Haz clic en un pico de p95 y el AI SRE lee la propia solicitud lenta: su trace, sus consultas y su body."
sections:
  - id: endpoints
    eyebrow: "Por endpoint"
    title: "Las señales clave de cada servicio y cada ruta"
    lead: "El dashboard Overview lee tus traces y muestra el tráfico, la latencia p95, la tasa de errores y el Apdex por servicio. Elige un servicio y cada endpoint tiene el mismo desglose."
    bullets:
      - title: "De p50 a p99"
        body: "Percentiles de latencia en el tiempo para cada endpoint, con las solicitudes por código de estado al lado."
      - title: "Apdex por servicio"
        body: "Las solicitudes de menos de 500 ms cuentan como satisfactorias y las de menos de 2 s como tolerables, así que un solo número refleja cómo lo perciben tus usuarios."
      - title: "En qué se va el tiempo"
        body: "El tiempo dedicado a cada operación downstream: la consulta SQL, la llamada a la caché, la API del proveedor."
    link_label: "Cómo funcionan los dashboards"
  - id: slow-request
    eyebrow: "La solicitud lenta"
    title: "De la línea de p95 a la solicitud que la marcó"
    lead: "Cada endpoint lista sus traces más lentos. Abre uno y ves en qué se fueron 3,4 segundos, span por span, con el body de la solicitud y de la respuesta que la hizo lenta."
    bullets:
      - title: "Cascada por solicitud"
        body: "Cada span entre servicios, con las consultas a la base de datos, los reintentos y las llamadas salientes en orden."
      - title: "El payload que fue lento"
        body: "Un carrito de 4 MB o una búsqueda con 900 filtros se ve en el body, no solo en la duración."
      - title: "Los proveedores en el mismo trace"
        body: "Las llamadas a APIs de pagos, envíos y KYC se miden y se guardan junto a tus propios spans."
    link_label: "Tracing distribuido"
  - id: database
    eyebrow: "Rendimiento de la base de datos"
    title: "Las consultas N+1 y las consultas lentas se convierten en issues"
    lead: "Cada hora, monoscope busca la misma consulta repetida dentro de una solicitud y las consultas que tardan demasiado. Cada una abre un issue con el endpoint en el que se ejecutó, cuántas veces se repitió y el tiempo que costó."
    bullets:
      - title: "Detección de N+1"
        body: "La consulta repetida, normalizada, con el span padre y el endpoint raíz que la emitió."
      - title: "Consultas lentas"
        body: "La consulta, el sistema de base de datos y la latencia que agregó, vinculadas a un trace de ejemplo."
      - title: "Un issue por consulta"
        body: "La misma consulta lenta en miles de solicitudes es un solo issue con un contador."
  - id: ai
    eyebrow: "AI SRE"
    title: "Regresiones encontradas antes de abrir el dashboard"
    lead: "Las rutinas comparan cada hora con su línea base y publican en Slack cuando algo se volvió más lento, con las consultas y los traces detrás del hallazgo. No dicen nada cuando no hay nada que reportar."
    bullets:
      - title: "Slow endpoint watch"
        body: "Endpoints cuyo p95 o p99 empeoró de forma notable respecto a lo habitual, con suficiente tráfico para ser creíble."
      - title: "Dependency degradation digest"
        body: "Servicios downstream, bases de datos y APIs que se volvieron más lentos o empezaron a fallar, y quién los llama."
      - title: "Deployment regression review"
        body: "Errores y latencia antes y después de cada nueva versión del servicio, una vez al día."
    link_label: "Cómo funciona el AI SRE"
faqs:
  - q: "¿Necesito un agente de monoscope en cada host?"
    a: "No. El APM sale de los traces de OpenTelemetry, de nuestros SDK o de cualquier SDK de OpenTelemetry. No hay agente por host ni cargo por host."
  - q: "¿Cuánto cuesta el APM?"
    a: "Monitorear 20 millones de spans en 25 hosts cuesta 29 US$ al mes en monoscope Cloud. Los cargos por host de Datadog APM independiente suman 900 US$ al mes con tarifas anuales. <a href='/pricing/?workload=25,20#estimate'>Compara tu número de hosts</a>."
  - q: "¿Se muestrean los traces?"
    a: "En Cloud, no: cada span que envías se conserva durante 30 días, así que la solicitud lenta que buscas está ahí. El plan gratuito cubre 10.000 eventos al día."
  - q: "¿Qué lenguajes son compatibles?"
    a: "Cualquier lenguaje con un SDK de OpenTelemetry. Nuestros SDK para Node.js, Python, Go, PHP, Java, .NET y Elixir también capturan los bodies de solicitud y respuesta."
  - q: "¿Cómo se compara con Datadog APM?"
    a: "Ambos te dan la latencia por servicio y por endpoint, las tasas de error y los traces. monoscope conserva los bodies de solicitud y respuesta con cada trace, cobra por evento en lugar de por host y es open source."
---
