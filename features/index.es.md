---
sourceHash: 725072ba6959e8c94f7ec179fec3e6cd379fba2f
title: "Producto: un AI SRE sobre una observabilidad que conserva la solicitud"
description: "monoscope guarda cada solicitud y respuesta de API junto a tus logs, traces y métricas, y su AI SRE lee ese registro para investigar y abrir la corrección."
eyebrow: Producto
h1: "El AI SRE que guarda su propia evidencia"
pitch: "monoscope guarda cada solicitud y respuesta de API, las tuyas y las de tus proveedores, junto a tus logs, traces y métricas. Su IA lee ese registro para investigar, responder en Slack y abrir la corrección."
preview_alt: "monoscope reporta en Slack un cambio incompatible en la API de un proveedor y enlaza el PR #491 y las 41 solicitudes afectadas."
sections:
  - id: error-tracking
    eyebrow: "Descubre qué está pasando · Seguimiento de errores"
    title: "Cada error, con la solicitud que lo causó"
    lead: "Las excepciones, los crashes y los patrones de log nuevos se convierten en issues, cada uno con los headers, el body y la respuesta tal como fueron. Las alertas llegan a Slack, PagerDuty o por correo antes de que un cliente te escriba."
    link_label: "Seguimiento de errores"
  - id: api-monitoring
    eyebrow: "Descubre qué está pasando · Monitoreo de APIs"
    title: "Cambios incompatibles en las APIs que sirves y en las que llamas"
    lead: "Cada llamada de entrada y de salida, con sus bodies. Cuando un proveedor elimina un campo y sigue respondiendo 200 OK, recibes un issue con las solicitudes que lo demuestran."
    link_label: "Monitoreo de APIs"
  - id: dashboards
    eyebrow: "Descubre qué está pasando · Métricas y dashboards"
    title: "Dashboards y alertas sobre cualquier consulta"
    lead: "Grafica la latencia, el tráfico y los errores a partir de logs, traces y métricas, guarda los dashboards como código en tu repositorio y pasa con un clic de un pico a las solicitudes que lo causaron."
    link_label: "Métricas y dashboards"
  - id: ai-sre
    eyebrow: "Arréglalo · AI SRE"
    title: "Un AI SRE que lee la solicitud real"
    lead: "Las rutinas revisan lo que tienes en producción de forma programada y publican lo que encuentran. La IA responde preguntas en Slack, comenta en los pull requests lo que dice el tráfico de producción y abre la corrección, todo a partir de la solicitud sin muestreo, no de un span muestreado."
    link_label: "AI SRE"
  - id: logs-and-traces
    eyebrow: "Demuéstralo · Logs y traces"
    title: "Cada log, span y solicitud, con su body"
    lead: "Busca logs, traces y llamadas a APIs en un solo explorador. Abre cualquier solicitud para ver qué se envió y qué volvió, y después el trace y los logs que la rodean."
    link_label: "Logs y traces"
  - id: session-replay
    eyebrow: "Demuéstralo · Session replay"
    title: "La pantalla del cliente y la solicitud detrás de ella"
    lead: "Reproduce la sesión en el momento en que falló, con el aviso de error y la consola, y salta a la solicitud de backend que disparó."
    link_label: "Session replay"
  - id: byob-s3
    eyebrow: "Demuéstralo · Tu propio bucket"
    title: "Tu bucket de S3 es la base de datos"
    lead: "Agrega tu propio bucket (199 US$/mes) y cada solicitud, log, span, métrica y replay se escribe allí en Delta Lake y Parquet abiertos. Retención ilimitada, consultable desde monoscope, DuckDB o cualquier cliente de Postgres."
    code_label: "duckdb · tus datos, desde tu bucket"
    link_label: "Tu propio bucket de S3"
faqs:
  - q: "¿monoscope es un AI SRE o una herramienta de observabilidad?"
    a: "Ambas cosas, en un solo producto. La parte de observabilidad guarda las solicitudes, los logs, los traces y las métricas; la IA trabaja a partir de ese registro. No hay un segundo proveedor por debajo decidiendo qué puede ver."
  - q: "¿Cuánto cuesta?"
    a: "Gratis hasta 10.000 eventos al día. Cloud cuesta 29 US$ al mes por 20 millones de eventos y después 1 US$ por millón. Los bodies de las solicitudes no suben el precio."
  - q: "¿Dónde se guardan mis datos?"
    a: "En monoscope Cloud, en EE. UU. o en la UE, en tu propio bucket de S3 o en tus propios servidores con la edición open source (AGPL 3.0)."
  - q: "¿Tienen certificación SOC 2?"
    a: "Nuestra auditoría SOC 2 Type II está en curso. Síguela en nuestro <a href=\"https://trust.inc/monoscope\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-textBrand underline underline-offset-2\">Trust Center</a>. Mientras tanto, firmamos DPA, alojamos en EE. UU. o en la UE, enmascaramos en el SDK antes de que los datos salgan de tu aplicación, y el código que maneja tus datos es open source."
  - q: "¿Tengo que reemplazar primero mis herramientas actuales?"
    a: "No. Apunta un exporter de OpenTelemetry a monoscope, ejecútalo junto a Datadog o Sentry durante una o dos semanas y compara qué detecta cada uno."
---
