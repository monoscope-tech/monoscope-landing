---
sourceHash: 9e8ebd3a2510f3710ced76b99ef660703b9b9391
title: "Monitoreo de las APIs que sirves y de las APIs que llamas"
description: "Monitoreo de APIs para llamadas entrantes y salientes: cada solicitud y respuesta guardada con sus bodies completos, y los cambios incompatibles señalados en tus APIs y en las de tus proveedores."
eyebrow: Monitoreo de APIs
h1: "Monitoreo de APIs para lo que enviaste y lo que te respondieron"
pitch: "Cada solicitud y respuesta, las que te envían tus clientes y las que tú envías a tus proveedores, guardadas con sus bodies completos. Cuando un campo cambia, te enteras primero. Cuando un socio lo discute, se lo muestras."
preview_alt: "Endpoints de API con sus esquemas de solicitud y respuesta."
sections:
  - id: both-ways
    eyebrow: "De entrada y de salida"
    title: "Tus endpoints y los de tus proveedores, lado a lado"
    lead: "La mayoría del monitoreo de APIs se queda en tus propias rutas. monoscope también registra las llamadas que tu aplicación hace a proveedores de pagos, socios de logística y servicios de KYC, con la solicitud que enviaste y la respuesta que devolvieron."
    bullets:
      - title: "Un catálogo construido a partir del tráfico"
        body: "Cada endpoint que sirves, agrupado por host y servicio, con sus campos, su latencia y su tasa de errores. Nada que declarar de antemano."
      - title: "Cada host al que llamas"
        body: "Los hosts salientes tienen el mismo catálogo: qué servicios los llaman, con qué frecuencia, con qué lentitud y cuántas veces fallan."
      - title: "Bodies completos, en cada llamada"
        body: "Headers, body de la solicitud y body de la respuesta de cada llamada, vinculados al trace y los logs que la rodean. Los bodies no suben el precio."
    link_label: "Monitorea las llamadas salientes"
  - id: changes
    eyebrow: "Cambios incompatibles"
    title: "Entérate de cuándo una API cambia de forma, antes que tus clientes"
    lead: "Un proveedor deja de enviar tracking_id. Su API sigue respondiendo 200 OK, nada lanza una excepción y los traces siguen en verde. monoscope compara cada respuesta con la forma que aprendió y señala el campo faltante con las solicitudes que lo demuestran."
    bullets:
      - title: "Campos agregados, eliminados o con otro tipo"
        body: "Cada cambio indica la ruta del campo, el tipo anterior y el nuevo, y se clasifica como incompatible, incremental o seguro."
      - title: "En APIs que no son tuyas"
        body: "La misma revisión se aplica a las respuestas de los proveedores, así que su cambio te llega como un issue la primera vez que aparece en una respuesta."
      - title: "Endpoints y formatos nuevos"
        body: "Una ruta que nadie documentó, o un campo que pasó de número a string, aparece la primera vez que se ve."
      - title: "También tus propios deploys"
        body: "Un deploy que renombra un campo que tu app móvil todavía lee se detecta en la respuesta, antes que en las reseñas de la tienda de apps."
    link_label: "Cómo funciona la detección de cambios"
  - id: proof
    eyebrow: "El comprobante"
    title: "Cuando alguien lo discuta, muéstrale la solicitud"
    lead: "Un cliente llevó a un proveedor a juicio. El proveedor había confirmado cada solicitud con un 200 y nunca hizo el trabajo. Las solicitudes guardadas, con lo que se envió y lo que volvió al milisegundo, fueron la base del caso."
    bullets:
      - title: "Soporte identifica al socio"
        body: "\"Nuestro equipo de soporte técnico pudo ver a través de APItoolkit qué socio de integración externo era responsable.\" Joshua Chinemezum, CEO de Platnova."
      - title: "Comparte la llamada exacta"
        body: "Envíale a un socio un enlace a la solicitud y la respuesta en lugar de describirlas. Cualquiera con el enlace puede verlas durante 48 horas."
      - title: "Consérvalo todo el tiempo que necesites"
        body: "30 días en Cloud. Agrega tu propio bucket de S3 (199 US$/mes) para una retención ilimitada en Delta Lake y Parquet abiertos."
    code_label: "duckdb · cada llamada a un proveedor en un día, desde tu bucket"
    link_label: "Tu propio bucket de S3"
faqs:
  - q: "¿Cómo se registran las llamadas salientes?"
    a: "Nuestros SDK envuelven los clientes HTTP que usa tu aplicación, como Axios en Node.js, y registran cada llamada con su solicitud y su respuesta. OpenTelemetry por sí solo registra la llamada como un span, sin los bodies."
  - q: "¿Los bodies de las solicitudes cuestan extra?"
    a: "No. Una solicitud cuenta como un evento, sea cual sea su tamaño. Gratis hasta 10.000 eventos al día, después 29 US$ al mes por 20 millones de eventos y 1 US$ por millón a partir de ahí."
  - q: "¿Y los campos sensibles?"
    a: "Lista en la configuración del SDK los headers y las rutas JSON, como $.card.number. Se enmascaran en tu aplicación antes de enviar nada."
  - q: "¿Cuánto tiempo se guardan las solicitudes?"
    a: "30 días en Cloud. Con tu propio bucket de S3, todo el tiempo que conserves el bucket, en Delta Lake y Parquet abiertos que puedes consultar con DuckDB o con SQL compatible con Postgres."
  - q: "¿Puede monitorear las APIs de terceros y los webhooks de los que dependemos?"
    a: "Sí, para las llamadas que hace tu aplicación: nuestros SDK registran cada llamada saliente con su solicitud y su respuesta, y señalan cuando la respuesta de un proveedor cambia de forma. Los webhooks entrantes son solicitudes a tu API, así que se registran como cualquier otra."
  - q: "¿Esto reemplaza a Treblle o a las analíticas de un API gateway?"
    a: "Cubre la parte de APIs y agrega el resto: logs, traces, métricas, session replay y una IA que investiga a partir de las solicitudes guardadas. Los gateways ven las llamadas que entran, no las que tu aplicación hace hacia fuera."
---
