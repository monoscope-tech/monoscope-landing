---
sourceHash: 6e34d71703c527e98ed427236e805b350f177ffb
title: Recetario de consultas
ogTitle: Recetas de KQL para investigar en producción
---

{#Query-Cookbook}
# Recetario de consultas

Usa estas recetas en **Explorer**, en widgets de dashboards o en búsquedas desde la CLI. Reemplaza los nombres de servicios, rutas e IDs por valores de tu proyecto. Consulta la [referencia del lenguaje](/docs/dashboard/dashboard-pages/query-language/) para la sintaxis y las limitaciones.

Empieza con un rango de tiempo acotado, como la última hora. Los selectores de tiempo, servicio y entorno de la app también restringen el resultado. Si una consulta no devuelve filas, amplía ese alcance antes de concluir que el evento nunca ocurrió.

{#Discover-Your-Data}
## Descubre tus datos

Encuentra los servicios activos:

```kql
| summarize events = count() by resource.service.name
| sort by events desc
```

Para investigaciones HTTP, revisa los tipos de span, rutas y métodos disponibles:

```kql
resource.service.name == "checkout-api"
| summarize events = count() by kind, attributes.http.route, attributes.http.request.method
| sort by events desc
| take 30
```

Una sola solicitud puede producir muchos spans y logs. Para contar las solicitudes HTTP entrantes, filtra los spans de servidor con un método HTTP. No cuentes el trace entero como solicitudes separadas.

{#Find-an-Error-Message}
## Encuentra un mensaje de error

```kql
"deadlock" and resource.service.name == "checkout-api"
| take 20
```

El texto libre entre comillas busca en `body`, `status_message` y `name`. Así puedes encontrar un error de base de datos guardado en el estado de un span en lugar de en el body de su log.

Para todos los eventos marcados como errores:

```kql
resource.service.name == "checkout-api" and errors == true
| take 20
```

Abre un evento y selecciona **View trace** para inspeccionar las llamadas a su alrededor.

{#Measure-HTTP-Failures-Without-Losing-the-Denominator}
## Mide los fallos HTTP sin perder el denominador

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize requests = count(), failures = countif(attributes.http.response.status_code >= 500) by bin(timestamp, 5m)
| extend failure_pct = 100.0 * failures / requests
```

Esta consulta incluye las solicitudes exitosas en `requests`. Filtrar las respuestas 5xx antes de `summarize` haría que el porcentaje fuera del 100%.

Los atributos de estado HTTP que faltan no cuentan como 5xx. Revisa los spans de error por separado si el servicio falla antes de enviar una respuesta.

{#Use-the-Percentage-in-a-Monitor}
### Usa el porcentaje en un monitor

Un monitor compara valores agregados con sus umbrales. Devuelve solo el porcentaje para que el número de solicitudes no pueda disparar el umbral del porcentaje:

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize 100.0 * countif(attributes.http.response.status_code >= 500) / count() by bin_auto(timestamp)
```

Selecciona **Create monitor** y define la ventana de evaluación, la programación y el umbral de porcentaje. Consulta [Monitores](/docs/dashboard/dashboard-pages/monitors/).

{#Find-Slow-Routes}
## Encuentra rutas lentas

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize requests = count(), p95_ms = percentile(duration / 1000000, 95) by attributes.http.route
| where requests > 100
| sort by p95_ms desc
| take 10
```

El número mínimo de solicitudes elimina los grupos con poco volumen. Los percentiles son aproximados. Una ruta que falta produce un grupo sin nombre. Revisa la instrumentación en lugar de tratar ese grupo como un solo endpoint.

Para abrir solicitudes lentas una a una:

```kql
resource.service.name == "checkout-api" and kind == "server" and duration > 1s
| sort by duration desc
| take 20
```

{#Trace-One-User-or-Tenant}
## Sigue a un usuario o tenant

Estas consultas requieren [atributos de identidad de tu SDK](/docs/sdks/data-capture/):

```kql
attributes.user.id == "user-123"
| take 50
```

```kql
attributes.tenant.id == "acme" and errors == true
| summarize events = count() by resource.service.name, name
| sort by events desc
```

Para seguir un trace conocido entre servicios, quita el filtro de servicio:

```kql
context.trace_id == "REPLACE_WITH_TRACE_ID"
```

Para encontrar eventos etiquetados con una sesión de navegador o de backend:

```kql
attributes.session.id == "REPLACE_WITH_SESSION_ID"
| take 100
```

La identidad de una solicitud entrante no se copia automáticamente a cada span hijo. Abre el trace de la solicitud para investigar las llamadas hijas.

{#Inspect-Captured-Payloads}
## Inspecciona payloads capturados

Con la captura de bodies activada, encuentra solicitudes cuyo JSON contiene un pedido concreto:

```kql
request_body.order.id == "order-123"
| take 20
```

La ruta depende de tu payload. Abre primero **Req Body** o **Raw data**. Un campo enmascarado o no capturado no puede coincidir con su valor original. Consulta [Captura de datos](/docs/sdks/data-capture/).

{#Query-Metrics-by-Type}
## Consulta métricas según su tipo

Primero descubre los nombres de las métricas:

```kql
metrics
| summarize points = count() by metric_name
| sort by points desc
| take 30
```

El nombre de una métrica se compara de forma exacta. Reemplaza los nombres de estos ejemplos por métricas que emita tu proyecto.

{#Counter-Requests-per-Second}
### Counter: solicitudes por segundo

```kql
metrics
| where metric_name == "http.server.request.count"
| summarize rate(value) by bin_auto(timestamp), resource.service.name
```

`rate` calcula los aumentos por serie antes de combinarlos. Usa `increase(value)` para obtener el número de solicitudes de cada intervalo. No sumes valores acumulados crudos de un counter con `sum(value)`.

{#Gauge-Current-Memory-by-Service}
### Gauge: memoria actual por servicio

```kql
metrics
| where metric_name == "process.memory.usage"
| summarize last(value) by bin_auto(timestamp), resource.service.name
```

`last` suma el punto más reciente de cada serie dentro del grupo. Con varios procesos, muestra su memoria combinada. Agrega atributos de recurso a `by` para separar los procesos.

{#Counter-Ratio-Cache-Hit-Percentage}
### Proporción de counters: porcentaje de aciertos de caché

```kql
metrics
| where metric_name in ("cache.hits", "cache.misses")
| summarize 100.0 * rateif(value, metric_name == "cache.hits") / rate(value) by bin_auto(timestamp)
```

Mantén ambos nombres de métrica en la entrada. Usa predicados de series filtradas sobre etiquetas estables, como `metric_name` o `attributes.*`. Los predicados sobre `value` o `timestamp` rompen el cálculo del counter.

{#Compare-Before-and-After-a-Release}
## Compara antes y después de una versión

Usa el mismo filtro de servicio, la misma consulta y el mismo ancho de intervalo para cada periodo. Define rangos de tiempo absolutos alrededor del deploy. Compara juntos el volumen de solicitudes, el porcentaje de fallos HTTP y la latencia.

Un cambio en la mezcla de tráfico puede cambiar la latencia sin que haya una regresión en el código. Agrupa por ruta o por tenant para investigar esa posibilidad. Una correlación temporal por sí sola no demuestra una causa.

Guarda una consulta útil en la **Query library**, agrégala a un dashboard o pásasela a tu [agente de programación](/docs/ai/cli/).
