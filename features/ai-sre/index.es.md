---
sourceHash: 2999bd381615467ca06abd36e66ad75baea166f4
title: "AI SRE para el análisis de causa raíz a partir de la solicitud real"
description: "Un AI SRE que encuentra la causa raíz a partir de la solicitud y la respuesta completas, abre la corrección como pull request, revisa los PRs contra producción y responde en Slack."
eyebrow: AI SRE
h1: "Un AI SRE que lee la solicitud real"
pitch: "Investiga con la solicitud y la respuesta que fallaron delante, revisa lo que tienes en producción de forma programada, responde en Slack y abre la corrección. Sin una segunda herramienta por debajo decidiendo qué puede ver."
preview_alt: "monoscope reporta en Slack un cambio incompatible en la API de un proveedor y enlaza el PR #491 y las 41 solicitudes afectadas."
sections:
  - id: evidence
    eyebrow: "Por qué acierta"
    title: "Otros AI SRE leen lo que guardó otra herramienta"
    lead: "Una capa de IA sobre Datadog o Sentry ve spans muestreados y mensajes de error. monoscope guarda cada solicitud y respuesta por sí mismo, así que su IA parte del payload que falló, el trace que lo rodea y el deploy anterior."
    bullets:
      - title: "La solicitud que falló, completa"
        body: "Headers, body y respuesta de la llamada que falló, en tu API o en la de un proveedor, más cada llamada similar a su alrededor."
      - title: "Tu código en el commit que se ejecutó"
        body: "Lee el código fuente alrededor del stack frame en la revisión desplegada, tus runbooks y los deployments recientes de GitHub."
      - title: "Episodios anteriores del mismo problema"
        body: "Las recurrencias caen en el mismo issue, y monoscope trae los incidentes pasados relacionados antes de suponer una causa nueva."
  - id: routines
    eyebrow: "Rutinas"
    title: "Revisa lo que tienes en producción con la frecuencia que definas"
    lead: "Una rutina es una instrucción y una frecuencia: cada 30 minutos, cada mañana a las 09:00, cada lunes. Consulta tus logs, traces, métricas y solicitudes guardadas, y después publica lo que encontró en Slack o en el chat de IA, o no dice nada cuando no hay nada que reportar."
    bullets:
      - title: "18 plantillas para empezar"
        body: "Daily operations briefing, Error regression radar, Dependency degradation digest, On-call handoff. Instala una y edita las instrucciones."
      - title: "Cada versión nueva, comparada"
        body: "Deployment regression review compara los errores y la latencia antes y después de cada deploy."
      - title: "Encuentra lo que nadie vigila"
        body: "Telemetry gap detector señala los servicios que dejaron de reportar. Alert quality review nombra los síntomas que ningún monitor detectó y los monitores que solo hacen ruido."
      - title: "Reporta solo cuando importa"
        body: "Configura una rutina para publicar en cada ejecución o solo cuando tenga un hallazgo. Cada una cita las consultas y los registros en los que se basa."
    link_label: "Cómo funcionan las rutinas"
  - id: fix
    eyebrow: "Del incidente al pull request"
    title: "De la solicitud que falló a una corrección que puedes revisar"
    lead: "Cuando se abre un issue, la IA lee la solicitud que lo disparó, evalúa la severidad y escribe la causa raíz. Después abre un pull request con la corrección y enlaza la solicitud que lo demuestra."
    bullets:
      - title: "La severidad antes de abrirlo"
        body: "Los errores nuevos reciben una causa raíz y una categoría. Los cambios de API se clasifican como críticos o seguros, con los campos incompatibles contados."
      - title: "Un issue por problema"
        body: "Los errores reciben un fingerprint, así que un bug que afecta a miles de solicitudes es un solo issue. Un monitor que vuelve a dispararse reabre su issue anterior, con su historial."
      - title: "Nada se mergea solo"
        body: "Las correcciones llegan como pull requests. Tu revisión y tu CI deciden qué se publica."
  - id: review
    eyebrow: "Antes del merge"
    title: "Cada pull request, revisado contra producción"
    lead: "Vincula un repositorio de GitHub y monoscope comenta en cada pull request abierto lo que dice el tráfico real sobre las líneas que cambia: cuántas solicitudes pasan por ellas, cuántas fallaron y qué revisar después."
    github_review:
      title: Simplifica el handler de webhooks de Acme
      verdict: Vale la pena revisarlo
      finding: "La nueva validación retorna antes de tiempo cuando falta <code>tracking_id</code>, un campo que faltaba en el 3% de las respuestas de acme-logistics esta semana."
      next_check: Reproduce una de esas respuestas contra esta rama.
    bullets:
      - title: "Ligado a las líneas que cambiaron"
        body: "Los hallazgos apuntan a un archivo y una línea del diff, con conteos de eventos y errores de producción."
      - title: "Dice cuando no puede saberlo"
        body: "Si el código que cambió todavía no tiene tráfico, el veredicto dice que la cobertura es desconocida."
      - title: "Consultivo, por repositorio"
        body: "Las revisiones nunca bloquean un merge. Actívalas por repositorio y elige si la evidencia se muestra en GitHub."
  - id: slack
    eyebrow: "En Slack"
    title: "Pregúntale cualquier cosa sobre producción"
    lead: "\"Los pedidos están atascados desde esta mañana. ¿Acme cambió algo?\" monoscope responde en el hilo a partir de tus logs, traces, métricas, solicitudes guardadas y deploys, con un gráfico y enlaces a las solicitudes que usó. Las preguntas de seguimiento conservan el contexto."
    bullets:
      - title: "Empieza desde la alerta"
        body: "Responde en el hilo de una alerta y la IA investiga ese incidente, con la evidencia ya acotada a él."
      - title: "Muestra su razonamiento"
        body: "Una lista de progreso en el hilo muestra cada consulta mientras se ejecuta. Detenla en cualquier momento."
      - title: "Solo para los miembros de tu proyecto"
        body: "Las identidades de Slack se vinculan a cuentas de monoscope, y cada pregunta se verifica contra la membresía del proyecto."
  - id: agents
    eyebrow: "Tu agente de código"
    title: "Dale a Claude Code y a Cursor los mismos datos de producción"
    lead: "Un servidor MCP alojado, una CLI hecha para agentes y skills open source para Claude Code. Tu agente pregunta qué se rompió y recibe la solicitud y la respuesta guardadas, no una suposición a partir del código."
    code_label: "terminal"
    bullets:
      - title: "Servidor MCP alojado"
        body: "Unas 50 herramientas para Claude Desktop, Cursor o tus propios agentes. Nada que instalar."
      - title: "Una CLI que responde en JSON"
        body: "Un solo binario. Cuando la salida va a un pipe, cambia a JSON con una forma estable, así que los scripts y los agentes leen siempre lo mismo."
      - title: "Skills para Claude Code"
        body: "Investiga un incidente, clasifica alertas de guardia, gestiona monitores y agrega instrumentación, en Claude Code o Codex."
    link_label: "Conecta tu agente"
faqs:
  - q: "¿La IA hace cambios en producción por su cuenta?"
    a: "No. Las correcciones llegan como pull requests que pasan por tu revisión y tu CI. Las rutinas no pueden actuar a menos que permitas acciones para esa rutina, y sus revisiones de pull requests son solo comentarios. Tu revisión y tu CI deciden qué se publica."
  - q: "¿Qué lee que otros AI SRE no leen?"
    a: "Los bodies de solicitud y respuesta de tus llamadas a APIs y de las llamadas que haces a proveedores, guardados en Cloud sin muestreo, junto a logs, traces y métricas. Las capas de IA que funcionan sobre Datadog o Sentry solo ven lo que esas herramientas guardaron."
  - q: "¿Esto es AIOps o análisis de causa raíz con IA?"
    a: "Hace la parte de la causa raíz. Cada error nuevo recibe una causa raíz escrita y una categoría, y cada investigación cita las solicitudes, traces, logs y deploys que usó. Después abre un pull request con la corrección. No reemplaza tu proceso de incidentes; le da evidencia."
  - q: "¿Necesito el SDK de monoscope o basta con OpenTelemetry?"
    a: "Cualquier exporter de OpenTelemetry sirve para logs, traces y métricas. Los bodies de solicitud y respuesta vienen de los SDK de monoscope, que enmascaran los campos que listas antes de que algo salga de tu aplicación."
  - q: "¿Puede leer nuestro código?"
    a: "Solo los repositorios que vincules. Lee el código fuente en el commit exacto que se desplegó, tus runbooks y tus deployments de GitHub, así que su respuesta coincide con el código que se ejecutó."
  - q: "¿Tengo que dejar Datadog primero?"
    a: "No. Ejecuta monoscope a su lado durante una o dos semanas y compara qué detecta cada uno. Te ayudamos a mover exporters, dashboards y monitores cuando estés listo."
---
