---
sourceHash: 239849fe13363e813e9fb1316130557098821377
title: "Una software factory que parte de producción"
description: "Dale a tus agentes de código datos de producción por MCP y la CLI, o deja que monoscope ejecute su propio ciclo: vigilar lo que tienes en producción, encontrar correcciones y abrir el pull request."
eyebrow: "Software factory"
h1: "El ciclo de calidad para tu software factory"
pitch: "Conecta monoscope a los agentes de código que ya usas para que lean lo que pasa en producción antes de escribir código. O deja que ejecute su propio ciclo: vigilar lo que tienes en producción, encontrar qué corregir y abrir el pull request."
sections:
  - id: agents
    eyebrow: "Tu factory"
    title: "Se conecta a los agentes que ya usas"
    lead: "Claude Code, Cursor, Codex, Warp o un agente que escribiste tú: apúntalo al servidor MCP alojado y podrá buscar en las solicitudes, los logs, los traces y los issues detrás del código que está a punto de cambiar. La misma API key que usan la CLI y la API REST."
    code_label: "mcpServers · Claude Code, Cursor y cualquier cliente que lea este formato"
    bullets:
      - title: "Servidor MCP alojado"
        body: "Cada operación de la API pública es una herramienta, más analyze_issue, find_error_patterns y search_events_nl. Nada que instalar ni mantener en ejecución."
      - title: "Una CLI para shells y CI"
        body: "Un solo binario. Cuando la salida va a un pipe, cambia a JSON con una forma estable, así que los agentes y los jobs de CI leen siempre lo mismo."
      - title: "Skills para Claude Code"
        body: "investigate, triage, manage, instrument y kql-reference convierten una pregunta en lenguaje natural en las llamadas correctas a la CLI."
    link_label: "Conecta tu agente"
  - id: loop
    eyebrow: "Su propio ciclo"
    title: "Vigila lo que tienes en producción y abre el pull request"
    lead: "Las rutinas se ejecutan con la frecuencia que definas y revisan el rendimiento, los errores, la telemetría y los deploys. Cuando una encuentra algo que vale la pena cambiar, monoscope escribe el cambio en tu repositorio y abre un pull request en borrador con las solicitudes que lo justifican."
    bullets:
      - title: "Endpoints lentos"
        body: "Slow endpoint watch se ejecuta cada hora y nombra los endpoints que se volvieron más lentos, con los traces detrás de ellos."
      - title: "Errores que volvieron"
        body: "Error regression radar señala los errores que reaparecieron o crecieron, agrupados en un issue por problema."
      - title: "Cada versión nueva"
        body: "Deployment regression review compara los errores y la latencia antes y después de cada deploy."
      - title: "Huecos en tu telemetría"
        body: "Telemetry gap detector encuentra los servicios que dejaron de enviar logs, traces o métricas."
    link_label: "Cómo funcionan las rutinas"
  - id: requests
    eyebrow: "Lo que piden tus usuarios"
    title: "Construye lo que piden tus usuarios"
    lead: "Pide una funcionalidad en Slack o en la app, y monoscope la convierte en trabajo de implementación en tu repositorio: lee el código en el commit desplegado, revisa cómo se usan en producción los endpoints afectados y abre un pull request para que lo revises."
    bullets:
      - title: "Desde Slack o desde la app"
        body: "Pregunta en un hilo de un canal o en el chat de IA. Las preguntas de seguimiento conservan el contexto de la solicitud."
      - title: "Dimensionado con tráfico real"
        body: "Busca las solicitudes que pasan por el código que va a cambiar, así que el plan coincide con cómo se usa el endpoint."
      - title: "El feedback se convierte en issues"
        body: "El feedback que tus usuarios envían desde dentro de tu producto llega como un issue, junto a las solicitudes que lo rodean."
  - id: review
    eyebrow: "Antes del merge"
    title: "Cada pull request, revisado contra producción"
    lead: "Lo haya escrito quien lo haya escrito, una persona, tu agente o monoscope, cada pull request abierto recibe un comentario con lo que dice el tráfico real sobre las líneas que cambia: cuántas solicitudes pasan por ellas, cuántas fallaron y qué revisar antes del merge."
    github_review:
      title: Reintenta el manejo de webhooks de Stripe ante errores 5xx
      verdict: Vale la pena revisarlo
      finding: "57 solicitudes esta semana entregaron un id de evento de Stripe que este handler ya había procesado. Un reintento aquí los ejecutaría dos veces."
      next_check: Confirma que el handler omite los ids de evento que ya procesó.
    bullets:
      - title: "Ligado a las líneas que cambiaron"
        body: "Los hallazgos apuntan a un archivo y una línea del diff, con conteos de eventos y errores de producción."
      - title: "Dice cuando no puede saberlo"
        body: "Si el código que cambió todavía no tiene tráfico, el veredicto dice que la cobertura es desconocida."
      - title: "Consultivo, por repositorio"
        body: "Las revisiones nunca bloquean un merge. Actívalas por repositorio con la GitHub App."
    link_label: "Conecta un repositorio"
  - id: memory
    eyebrow: "Feedback"
    title: "Aprende de lo que le dice tu equipo"
    lead: "Las respuestas en Slack, los comentarios en sus pull requests y las correcciones en la app van a una memoria que se guarda por proyecto. La siguiente investigación, rutina o pull request parte de lo que tu equipo ya dijo."
    bullets:
      - title: "Una memoria por proyecto"
        body: "Lo que aprende se queda con el proyecto, no con un hilo de chat."
      - title: "Desde cada canal"
        body: "Los hilos de Slack, las revisiones de GitHub y el chat de IA alimentan la misma memoria."
      - title: "Tus agentes de código también la leen"
        body: "Los agentes conectados por MCP o por la CLI reciben el mismo contexto del proyecto que usa monoscope."
faqs:
  - q: "¿Qué quieren decir con software factory?"
    a: "Una configuración en la que los agentes de código escriben, prueban y abren pull requests, y las personas revisan lo que se publica. monoscope encaja de dos formas: da a tus agentes datos de producción y ejecuta su propio ciclo, de producción a pull request."
  - q: "¿Hace merge o despliega algo por su cuenta?"
    a: "No. Sus pull requests son borradores y sus revisiones son comentarios. Tus revisores y tu CI deciden qué se mergea y qué se publica."
  - q: "¿Tengo que reemplazar los agentes de código que usamos?"
    a: "No. Sigue usando Claude Code, Cursor, Codex o tus propios agentes. Conéctalos por MCP o por la CLI con una API key del proyecto, y consultarán los mismos datos que la IA de monoscope."
  - q: "¿Qué datos de producción ven los agentes?"
    a: "Logs, traces, métricas, issues, deploys y, con nuestros SDK, los bodies de solicitud y respuesta de tus llamadas a APIs y de las llamadas que haces a proveedores, sin muestreo en los planes de pago."
  - q: "¿Puede leer nuestro código?"
    a: "Solo los repositorios que vincules. Lee el código fuente en el commit que se desplegó, así que sus cambios y revisiones coinciden con el código que se ejecutó."
---
