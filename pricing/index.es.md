---
sourceHash: 457ef330829ef7962415e87986101001c8d502a9
title: Precios
description: Gratis hasta 10.000 eventos al día. monoscope Cloud cuesta 29 US$ al mes por 20 millones de eventos y después 1 US$ por millón, con los bodies de solicitud y respuesta incluidos. Autoaloja la edición open source gratis.
plans:
  - eyebrow: Gratis
    name: Pruébalo con tráfico real
    icon: zap
    price: Gratis
    price_note: hasta 10.000 eventos al día
    bullets: ["10.000 eventos al día", "Bodies de solicitud y respuesta incluidos", "1 usuario, el dueño del proyecto", "30 días de logs y traces, 13 meses de métricas", "Sin tarjeta de crédito"]
    cta: { label: Empieza gratis, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-free, event: SignUp }
  - eyebrow: monoscope Cloud
    name: Conserva cada evento
    icon: cloud
    featured: true
    price: 29 US$
    price_unit: /mes
    price_note: incluye 20 M de eventos, después 1 US$ por millón
    bullets: ["Cada evento se conserva, sin muestreo", "Bodies de solicitud y respuesta incluidos", "20 M de datapoints de métricas, después 1 US$ por cada 10 M", "2.000 session replays, después 1 US$ por cada 1.000", "30 días de logs y traces, 13 meses de métricas", "Sin cargos por host ni por usuario"]
    addon: { name: "Tu propio bucket de S3", price: "199 US$/mes", note: "Reemplaza la base de 29 US$. Cada evento se escribe en tu bucket como Delta Lake y Parquet abiertos. Retención ilimitada, consultable desde monoscope, DuckDB o Spark." }
    cta: { label: Empieza ahora, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-cloud, event: SignUp }
  - eyebrow: Autoalojado
    name: Ejecútalo en tus servidores
    icon: server
    badge: Open source
    price: Gratis
    price_note: Community Edition, AGPL-3.0
    bullets: ["Toda la plataforma, open source", "Despliégala en tus propios servidores", "Los datos nunca salen de tu red", "Enterprise suma SSO, un SLA y soporte prioritario, desde 500 US$/mes"]
    cta: { label: Ver en GitHub, href: "https://github.com/monoscope-tech/monoscope", tracking: pricing-plan-github, event: ViewContent, external: true }
plan_cols: [Gratis, Cloud, Cloud + tu bucket, Autoalojado]
# `Included` stays in English: the template matches it and renders the translated label with a check icon.
plan_rows:
  - [Eventos, 10.000 al día, "20 M incluidos, después 1 US$ por millón", "20 M incluidos, después 1 US$ por millón", Ilimitados]
  - [Bodies de solicitud y respuesta, Included, Included, Included, Included]
  - [Datapoints de métricas, "Cuentan dentro de los 10.000 al día", "20 M incluidos, después 1 US$ por cada 10 M", "20 M incluidos, después 1 US$ por cada 10 M", Ilimitados]
  - [Session replays, "Cuentan dentro de los 10.000 al día", "2.000 incluidos, después 1 US$ por cada 1.000", "2.000 incluidos, después 1 US$ por cada 1.000", Ilimitados]
  - ["Retención de logs, traces y replays", 30 días, 30 días, Ilimitada, Tú decides]
  - [Retención de métricas, 13 meses, 13 meses, Ilimitada, Tú decides]
  - [Dónde viven tus datos, monoscope Cloud, monoscope Cloud, Tu bucket de S3, Tus servidores]
  - [Miembros del equipo, Solo el dueño del proyecto, Ilimitados, Ilimitados, Ilimitados]
  - [Precio, Gratis, Desde 29 US$/mes, Desde 199 US$/mes, "Gratis, Enterprise desde 500 US$/mes"]
event_example:
  - [POST /checkout, solicitud entrante, "span"]
  - [POST api.stripe.com/v1/charges, llamada saliente, "span"]
  - ["pago autorizado", línea de log, "log"]
  - ["pedido 8812 creado", línea de log, "log"]
faqs:
  - q: ¿Qué cuenta como evento?
    a: "Cada registro de log y cada span es un evento. Una solicitud HTTP entrante o saliente es un span, y sus headers, su body de solicitud y su body de respuesta vienen incluidos. Los datapoints de métricas y los session replays se miden aparte: 20 M de datapoints y 2.000 replays están incluidos, después 1 US$ por cada 10 M de datapoints y 1 US$ por cada 1.000 replays. En el plan Gratis cuentan dentro de los 10.000 eventos al día."
  - q: ¿Los bodies de solicitud y respuesta cuestan extra?
    a: No. Una solicitud con un body de respuesta de 40 kB es un evento, igual que una solicitud sin body. Nunca tienes que elegir qué payloads conservar para controlar la factura.
  - q: ¿Qué pasa cuando el plan Gratis supera los 10.000 eventos al día?
    a: Guardamos una muestra repartida durante el resto del día en lugar de cortar en el límite, y un trace conservado se mantiene completo. Los planes de pago conservan cada evento.
  - q: ¿Cómo crece la factura con el uso?
    a: "29 US$ al mes cubren 20 millones de eventos. Después es 1 US$ por millón, así que 50 millones de eventos al mes cuestan 59 US$ (29 US$ más 30 US$ por los 30 millones extra). No hay cargos por host, por usuario ni por indexación. Usa la calculadora de arriba para sumar métricas y replays."
  - q: ¿Qué agrega mi propio bucket de S3?
    a: Por 199 US$ al mes, en lugar del plan Cloud de 29 US$, cada evento se escribe en tu bucket compatible con S3 como tablas abiertas de Delta Lake y Parquet. La retención es ilimitada y puedes consultar los datos desde monoscope, DuckDB, Spark o cualquier cliente de Postgres.
  - q: ¿Puedo autoalojar monoscope gratis?
    a: Sí. La Community Edition es open source bajo AGPL-3.0 y es gratis en tus propios servidores. Enterprise suma SSO, un SLA y soporte prioritario, desde 500 US$ al mes.
  - q: ¿Puedo cambiar de plan más adelante?
    a: Sí, en cualquier momento. Cuando activas tu propio bucket, te ayudamos a mover tus datos existentes. Si pasas a autoalojar, un ingeniero de nuestro equipo puede ayudarte con la migración.
  - q: ¿Ofrecen precios por volumen?
    a: Sí, normalmente por encima de los 1.000 millones de eventos al mes. Escribe a <a href="mailto:hello@monoscope.tech" class="text-textBrand underline underline-offset-2">hello@monoscope.tech</a> o <a href="https://calendar.app.google/3pKCtDyskyfYhfxC8" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">agenda una llamada</a> con tus cifras.
  - q: ¿Dónde se guardan mis datos?
    a: En monoscope Cloud, en EE. UU. o en la UE, tú eliges. Con tu propio bucket, los datos quedan en tu cuenta. Si autoalojas, nunca salen de tu red.
  - q: ¿Tienen certificación SOC 2 o ISO 27001?
    a: Todavía no. Firmamos acuerdos de tratamiento de datos (DPA) para el RGPD, el código que maneja tus datos es open source y puedes guardar cada evento en tu propio bucket o en tus propios servidores.
  - q: ¿Hay descuento para startups?
    a: Sí. Las startups de menos de dos años, con menos de cinco personas y menos de 100.000 US$ levantados, pueden obtener hasta 10.000 US$ de descuento en su primer año. <a href="https://tally.so/r/n9vVkY" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">Solicítalo en 2 minutos</a>.
---
