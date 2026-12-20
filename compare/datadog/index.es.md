---
sourceHash: 1e1892fc48974acc2bfdf2f6b5e56a8c81ba22cc
title: monoscope vs Datadog
description: monoscope conserva cada solicitud y respuesta sin muestreo, le da a su AI SRE el payload completo y cobra por evento, no por host. Una comparativa con fuentes frente a Datadog.
headline: Un AI SRE que lee la solicitud, sin una factura por host
lead: Datadog muestrea los traces y no guarda los bodies de solicitud ni de respuesta por defecto, así que su IA trabaja con evidencia parcial. monoscope conserva cada solicitud y respuesta, investiga con ellas y abre la corrección, por 1 US$ por millón de eventos.
table_title: Qué obtienes y cuánto cuesta
checked: octubre de 2026
them:
  - { s: part, t: "No por defecto; los traces de APM se muestrean" }
  - { s: part, t: "No figura en la documentación pública" }
  - { s: part, t: "No por defecto" }
  - { s: part, t: "Bits AI, facturado en créditos de IA" }
  - { list: ["15 US$/host Infrastructure", "31 US$/host APM con Infrastructure", "36 US$/host APM independiente", "0,10 US$/GB de logs ingeridos", "2,50 US$/M de logs indexados (30 días)", "2,65 US$/1.000 replays"] }
  - { s: no, t: "No" }
  - { s: part, t: "Solo logs, con log archives o BYOC Logs" }
  - { s: yes, t: "Logs, traces, métricas, errores, RUM y replay, además de infraestructura y seguridad" }
fit_mono:
  - Quieres un AI SRE que vea la solicitud y la respuesta completas, no un span muestreado
  - Tu factura crece con los hosts, los índices de logs y las métricas personalizadas, y quieres un solo precio por evento
  - Necesitas tu telemetría en tu propio bucket o en tus propios servidores, en un formato abierto
fit_them:
  - Monitoreas una infraestructura grande (redes, bases de datos, seguridad en la nube) con un solo proveedor
  - Dependes de integraciones específicas de Datadog en torno a las cuales tu equipo ya construyó sus flujos
price_title: Cuánto cuesta el tracing al mes
price_unit: Hosts / spans
price_lead: "Cada host envía traces todo el mes. Comparamos monoscope Cloud solo con los cargos por host de APM, antes de cualquier excedente de uso. La retención y las funciones varían."
volumes:
  - ["5 / 10 M", "29 US$", "180 US$ (6,2×)"]
  - ["25 / 20 M", "29 US$", "900 US$ (31,0×)"]
  - ["50 / 50 M", "59 US$", "1.800 US$ (30,5×)"]
price_note: "Datadog APM independiente cuesta 36 US$ por host con tracing al mes, con facturación anual. Infrastructure Monitoring es opcional. monoscope incluye 20 M de spans por 29 US$ y después 1 US$ por cada millón adicional. Los múltiplos comparan los cargos por host con la factura de monoscope. Precios verificados el 14 de diciembre de 2026."
sources:
  - { t: "Precios de APM independiente en las preguntas frecuentes de APM", url: "https://www.datadoghq.com/pricing/?product=apm" }
  - { t: "Precios de lista: Infrastructure Pro, APM, logs, métricas personalizadas, RUM y Session Replay", url: "https://www.datadoghq.com/pricing/list/" }
  - { t: "Muestreo de traces por defecto (el Agent apunta a 10 traces por segundo)", url: "https://docs.datadoghq.com/tracing/trace_pipeline/ingestion_mechanisms/" }
  - { t: "La captura de payloads es opcional y está documentada para llamadas a servicios de AWS", url: "https://docs.datadoghq.com/tracing/guide/aws_payload_tagging/" }
  - { t: "Las investigaciones de Bits AI se facturan en créditos de IA", url: "https://www.datadoghq.com/pricing/?product=ai-credits" }
  - { t: "Log archives en S3, Azure o GCS", url: "https://docs.datadoghq.com/logs/log_configuration/archives/" }
  - { t: "BYOC Logs guarda los logs en tu propio almacenamiento de objetos", url: "https://docs.datadoghq.com/cloudprem/introduction" }
---
