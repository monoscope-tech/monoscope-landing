---
sourceHash: 1d5990a3662773baa6627dbd070c2ddbb1ac2809
title: "Observabilidad de LLM para agentes, con el costo de cada llamada"
description: "Observabilidad de LLM sobre OpenTelemetry: monoscope agrupa las llamadas a modelos y herramientas en conversaciones, calcula el precio de cada llamada y señala errores, bucles y respuestas truncadas."
eyebrow: "Observabilidad de LLM"
h1: "Cada conversación de un agente, con el costo de cada paso"
pitch: "monoscope convierte los spans de GenAI que emiten tus agentes en conversaciones: cada llamada al modelo y cada llamada a una herramienta en orden, con tokens, latencia y costo, junto a los spans HTTP y de base de datos de la solicitud."
sections:
  - id: conversations
    eyebrow: "Conversaciones"
    title: "Lee lo que hizo el agente, llamada por llamada"
    lead: "Los spans que comparten un id de conversación forman una sola conversación. La transcripción muestra cada mensaje una vez, con el modelo, la latencia, los tokens y el costo de la llamada que lo produjo, y cada llamada a una herramienta con sus argumentos, su resultado y su duración."
    bullets:
      - title: "Filtra por agente, modelo o marca"
        body: "La lista de conversaciones muestra los agentes, los modelos, los tokens, el costo y los evals fallidos de cada conversación en el rango de tiempo."
      - title: "El resto de la solicitud"
        body: "El botón Open trace muestra los spans HTTP, de base de datos y de colas alrededor de las llamadas al modelo, en una sola cascada."
      - title: "Pregúntale al AI SRE"
        body: "Con un clic, la conversación pasa al AI SRE, que explica qué quería el usuario, dónde se equivocó el agente y qué hizo subir el costo."
    link_label: "Investiga una conversación"
  - id: cost
    eyebrow: "Tokens y costo"
    title: "Cuánto costó cada llamada al modelo, en dólares"
    lead: "Si tu SDK o tu gateway reporta un costo, se usa ese. Si no, monoscope calcula el precio de la llamada con las tarifas publicadas de más de 1.000 modelos, incluidos los tokens de lectura y escritura de caché, y lo escribe en gen_ai.usage.cost."
    bullets:
      - title: "El costo es un atributo"
        body: "El costo funciona en cualquier gráfico, agrupación o monitor, por servicio, modelo o usuario, con el mismo KQL que cualquier otro campo."
      - title: "Un dashboard para empezar"
        body: "El dashboard LLM & Agents grafica el costo, los tokens, las llamadas al modelo, la latencia y la tasa de errores por modelo, servicio y usuario."
      - title: "Las llamadas sin precio se cuentan"
        body: "Una llamada sin datos de modelo o de uso aprovechables queda sin precio, y el total indica cuántas llamadas deja fuera."
    code_label: "KQL · gasto en LLM por servicio"
    link_label: "Referencia del lenguaje de consulta"
  - id: evals
    eyebrow: "Evals"
    title: "Bucles, truncamientos y herramientas que fallan, señalados"
    lead: "monoscope revisa cada conversación en busca de seis patrones de fallo: errores de herramientas, errores del modelo, respuestas cortadas en el límite de tokens, paradas del filtro de contenido, la misma herramienta llamada una y otra vez con los mismos argumentos, y llamadas que usaron el 80% o más de la ventana de contexto."
    bullets:
      - title: "Evals que tú describes"
        body: "Escribe qué buscar en palabras sencillas, como un usuario que repite una solicitud después de una respuesta equivocada. Un modelo revisa cada conversación y señala las que coinciden."
      - title: "Temas"
        body: "Las solicitudes iniciales parecidas se agrupan, así que comparas errores, tokens y costo dentro de un mismo tipo de tarea."
      - title: "Tus propias comprobaciones también cuentan"
        body: "Envía resultados desde tu propio código como eventos de OpenTelemetry, o califica una conversación como Good o Bad. Cada eval muestra su tasa de aprobación y las conversaciones que señaló."
    link_label: "Evals y temas"
  - id: setup
    eyebrow: "Configuración"
    title: "La instrumentación que ya usas"
    lead: "monoscope lee los spans de GenAI de OpenTelemetry y mapea los atributos de OpenInference, OpenLLMetry, Vercel AI SDK, Langfuse y Claude Code a las convenciones de GenAI cuando llegan. Los atributos originales se quedan en el span."
    bullets:
      - title: "Frameworks de Python y TypeScript"
        body: "LangChain, LangGraph, LlamaIndex, CrewAI, DSPy, Pydantic AI, el OpenAI Agents SDK, Mastra y más, a través de sus instrumentaciones de OpenTelemetry."
      - title: "Cualquier otro lenguaje"
        body: "Un span con la operación, el modelo y los conteos de tokens basta para calcular el precio de una llamada, desde cualquier SDK de OpenTelemetry."
      - title: "Los prompts son opcionales"
        body: "La mayoría de las instrumentaciones registran los tokens pero no el texto de los mensajes hasta que activas la captura de contenido. Sin ella, igual obtienes costo, latencia, modelos y herramientas."
    code_label: "Entorno · envía OTLP a monoscope"
    link_label: "Instrumenta tu agente"
faqs:
  - q: "¿Por qué la transcripción está vacía?"
    a: "La instrumentación no está registrando el contenido de los mensajes. Las instrumentaciones oficiales de GenAI de OpenTelemetry escriben hoy los prompts y las respuestas como eventos de log, no en el span, así que la transcripción queda vacía. OpenLLMetry, OpenInference y el Vercel AI SDK registran el contenido en el span."
  - q: "¿Cómo agrupa monoscope las llamadas en una conversación?"
    a: "Por un id compartido: gen_ai.conversation.id, session.id o el id de sesión que define OpenLLMetry, el Vercel AI SDK o Langfuse. Un trace que ejecutó un agente sin id es su propia conversación."
  - q: "¿El costo coincide con la factura de mi proveedor?"
    a: "No siempre. Un costo reportado se usa tal cual, y una estimación usa los precios publicados de los modelos y los conteos de tokens registrados. Las llamadas sin precio y los datos de uso parciales hacen que el total pueda ser menor que la factura."
  - q: "¿Puedo monitorear Claude Code?"
    a: "Sí. Claude Code exporta logs y métricas de OpenTelemetry, y cada sesión aparece como una conversación con sus llamadas al modelo, sus tokens y su costo."
---
