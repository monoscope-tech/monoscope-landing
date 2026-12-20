---
sourceHash: 962af39d7736e0a96f4ab57d369c67e163c629f9
title: Lenguaje de consultas
---

{#Query-Language-Reference}
# Referencia del lenguaje de consultas

monoscope usa un subconjunto de Kusto Query Language (KQL) para buscar y agregar logs, traces y métricas. El mismo dialecto funciona en el Explorer, los widgets de dashboards, los monitores de alertas, la [CLI](/docs/ai/cli/commands/) y el [servidor MCP](/docs/ai/mcp/).

Para investigaciones completas, empieza por el [recetario de consultas](/docs/dashboard/dashboard-pages/query-cookbook/).

Una consulta es una fuente de datos opcional, una expresión de filtro y cero o más operadores de pipe. Cada pipe (`|`) pasa su salida al siguiente paso.

```kql
[source] [filter_expression] [| pipe_operator]...
```

```kql
spans
| where attributes.http.request.method == "GET" and attributes.http.response.status_code >= 400
| summarize count() by attributes.http.response.status_code
| sort by count_ desc
| take 10
```

{#Data-Sources}
## Fuentes de datos

| Fuente | Alias | Descripción |
|---|---|---|
| Spans y logs | `spans`, `otlp_logs_and_spans` | Logs y spans de OpenTelemetry. Es la fuente predeterminada cuando no se indica ninguna. |
| Métricas | `metrics`, `telemetry.metrics` | Puntos de métricas de series de tiempo (`metric_name`, `value`, `attributes.*`, `resource.*`). |

{#Filter-Operators}
## Operadores de filtro

| Operador | Descripción | Ejemplo |
|---|---|---|
| `==`, `!=` | Igual, distinto | `attributes.http.response.status_code != 200` |
| `>`, `<`, `>=`, `<=` | Comparación numérica | `duration > 1s` |
| `has`, `!has` | Contiene una subcadena (sin distinguir mayúsculas, igual que `contains`) | `body has "timeout"` |
| `contains`, `!contains` | Contiene una subcadena (sin distinguir mayúsculas) | `attributes.url.path contains "/api"` |
| `startswith`, `!startswith` | Empieza por una cadena | `resource.service.name startswith "payment-"` |
| `endswith`, `!endswith` | Termina en una cadena | `attributes.url.path endswith ".json"` |
| `matches regex` | Regex entre comillas, distingue mayúsculas | `name matches regex "^GET /Cart$"` |
| `matches`, `=~` | Regex entre barras, sin distinguir mayúsculas | `body =~ /^ERROR:.*/` |
| `in`, `!in` | El valor (no) está en una lista | `attributes.http.request.method in ("GET", "POST")` |
| `has_any`, `has_all` | Contiene alguna / todas las palabras | `body has_any ["error", "critical"]` |
| `and`, `or`, `()` | Operadores lógicos (también `AND`, `OR`) y agrupación | `(attributes.http.response.status_code >= 500) or (duration > 5s)` |

La precedencia es `()`, después `and` y después `or`. Usa `==` para igualdad, no el `:` de Lucene.

{#Free-Text-Search}
### Búsqueda de texto libre

Una cadena entre comillas por sí sola busca en los campos de mensaje que lee una persona: `body`, `status_message` y `name`. La búsqueda no distingue mayúsculas. Una palabra sin comillas es un nombre de campo, no un término de búsqueda. Una búsqueda de varias palabras encuentra las palabras en orden, con signos de puntuación o espacios entre ellas. Por ejemplo, `"hello world"` también encuentra `hello-world`.

```kql
"deadlock"                       // the message contains "deadlock"
"deadlock" "retry"               // the message contains both words
"try restarting transaction"     // the words in this order
"deadlock" and resource.service.name == "api"
```

{#Pipe-Operators}
## Operadores de pipe

| Operador | Sintaxis | Descripción |
|---|---|---|
| `where` | `where condition` | Filtra filas. |
| `summarize` | `summarize agg [, agg...] [by field, ...]` | Agrega, opcionalmente agrupando. |
| `extend` | `extend name = expr [, ...]` | Agrega columnas calculadas y conserva las existentes. |
| `project` | `project name = expr [, ...]` | Conserva solo las expresiones con nombre. Escribe cada entrada como `name = expression`. |
| `sort by` / `order by` | `sort by field desc` | Ordena los resultados (`asc` o `desc`). |
| `take` / `limit` | `take N` | Limita el número de filas. |

```kql
| summarize avg(duration), max(duration) by resource.service.name, name
| extend duration_ms = round(duration / 1000000, 2)
| project service = resource.service.name, http_status = attributes.http.response.status_code
```

{#Aggregation-Functions}
## Funciones de agregación

{#Basic-Aggregations}
### Agregaciones básicas

| Función | Descripción |
|---|---|
| `count()`, `count(field)` | Número de filas, o de valores no nulos |
| `sum(field)`, `avg(field)`, `min(field)`, `max(field)` | Suma, media, mínimo, máximo |
| `median(field)`, `stdev(field)` | Mediana, desviación estándar |
| `range(field)` | `max - min` |
| `countif(condition)` | Filas en las que la condición es verdadera |
| `dcount(field [, accuracy])` | Conteo aproximado de valores distintos (indicador de precisión 0-4) |

{#Percentiles}
### Percentiles

| Función | Descripción |
|---|---|
| `p50(field)`, `p75`, `p90`, `p95`, `p99`, `p100` | Percentiles fijos |
| `percentile(field, N)` | Percentil N |
| `percentiles(field, N1, N2, ...)` | Varios percentiles a la vez |

Usa `percentile` o `percentiles` para hacer aritmética dentro de un argumento. Las funciones abreviadas fijas como `p95` aceptan un campo. Por ejemplo, usa `percentiles(duration / 1000000, 50, 95, 99)` para milisegundos. Los percentiles son aproximados.

{#Counter-and-Gauge-Functions}
### Funciones para counters y gauges

Los puntos de métricas necesitan agregaciones distintas según el tipo de métrica. Estas funciones son para la fuente `metrics`.

| Función | Úsala para | Resultado por intervalo de tiempo |
|---|---|---|
| `rate(value)` | Counters | Tasa por segundo |
| `increase(value)` | Counters | Cuántos hubo en el intervalo |
| `last(value)` | Gauges | El último valor del intervalo |
| `rateif(value, predicate)` | Counters | `rate(value)` solo de las series que coinciden |
| `increaseif(value, predicate)` | Counters | `increase(value)` solo de las series que coinciden |
| `lastif(value, predicate)` | Gauges | `last(value)` solo de las series que coinciden |

**`rate(value)`** es una tasa por segundo que entiende los counters.

- Primero se calcula por serie. Una serie es un nombre de métrica con un conjunto completo de atributos. Después, las tasas por serie se suman en los grupos de `by`.
- En los counters acumulativos, toma la diferencia entre puntos consecutivos y la divide entre los segundos transcurridos. Si el valor baja, el counter se reinició (por ejemplo, al reiniciar un proceso), y el nuevo valor cuenta como la diferencia. Esto coincide con Prometheus.
- En los counters con temporalidad delta, es la suma de los deltas dividida entre el ancho del intervalo en segundos.
- Un punto acumulativo puede usar un punto anterior de hasta cinco minutos antes del rango de tiempo. Los datos dispersos sin un punto anterior limitan el aumento observado.
- Algunos gráficos de counters por intervalos usan rollups de cinco minutos. Los incrementos posteriores a un reinicio dentro de una celda pueden aparecer en la celda siguiente. Varios reinicios en una celda pueden perder la ejecución intermedia.
- No tiene sentido para gauges.

**`increase(value)`** usa las mismas diferencias por serie con detección de reinicios, sumadas por intervalo. Responde a "cuántos hubo en este intervalo". Una estadística sobre `increase(value)` muestra el total de la ventana de tiempo seleccionada.

**`last(value)`** toma el punto más reciente de cada serie en un intervalo y después suma esos valores dentro de cada grupo. Filtra a una sola serie o agrupa por sus atributos identificadores para ver valores separados. Úsalo para gauges como la memoria en bytes, la profundidad de una cola o porcentajes de presión. Una estadística sobre `last(value)` muestra el valor más reciente, no una suma de intervalos.

**`rateif`, `increaseif` y `lastif`** reciben un predicado que selecciona qué series se suman para ese agregado. Cada serie sigue calculando sus diferencias a partir de sus propios puntos, así que dos de estos agregados se pueden dividir entre sí. Escribe el predicado sobre columnas que son iguales en todos los puntos de una serie: `metric_name`, `attributes.*` o `resource.*`. No filtres por `value` ni por `timestamp` en el predicado. Mantén el `where` lo bastante amplio para incluir todas las series que usan los agregados. Una división entre 0 da 0.

```kql
// Rollup hit rate in percent: hits / (hits + misses)
metrics
| where metric_name in ("rollup.hits", "rollup.misses")
| summarize hits = rateif(value, metric_name == "rollup.hits"), total = rate(value) by bin_auto(timestamp)
| extend hit_pct = 100.0 * hits / total

// The same ratio as one expression
metrics
| where metric_name in ("rollup.hits", "rollup.misses")
| summarize 100.0 * rateif(value, metric_name == "rollup.hits") / rate(value) by bin_auto(timestamp)

// Memory in use as a percent of the limit (two gauges)
metrics
| where metric_name in ("memory.used_bytes", "memory.limit_bytes")
| summarize 100.0 * lastif(value, metric_name == "memory.used_bytes") / lastif(value, metric_name == "memory.limit_bytes") by bin_auto(timestamp)
```

Un `extend` después de un `summarize` calcula a partir de los agregados con nombre. La columna calculada es la serie que muestra un gráfico de series de tiempo. Un monitor alerta sobre el mayor de todos los agregados, así que, para un monitor, escribe una proporción como único agregado (la forma de una sola expresión).

Elige la agregación según el tipo de métrica de OpenTelemetry:

| Tipo de métrica | Usa | No uses |
|---|---|---|
| Counter (OTel Sum, monótono) | `rate(value)`, `increase(value)` | `sum(value)` o `range(value)` sobre los valores acumulados crudos |
| Gauge | `last(value)`, `avg(value)`, `max(value)` | `rate`, `increase` |
| Una proporción de counters o de gauges | `rateif(value, …) / rate(value)`, `lastif(value, …) / lastif(value, …)` | Proporciones con `sum(value)` de valores acumulados |
| Histograma | `percentile`, `percentiles`, `p50` ... `p99` | |

```kql
// Requests per second
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp)

// Requests per second, one series per route and status code
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route, attributes.http.response.status_code

// Requests per interval
metrics | where metric_name == "http.server.request.count" | summarize increase(value) by bin_auto(timestamp)

// Current memory use
metrics | where metric_name == "process.memory.usage" | summarize last(value) by bin_auto(timestamp)
```

{#Scalar-Functions}
## Funciones escalares

| Función | Descripción | Ejemplo |
|---|---|---|
| `strcat(s1, s2, ...)` | Concatena cadenas | `strcat(attributes.http.request.method, " ", attributes.url.path)` |
| `coalesce(v1, v2, ...)` | Primer valor no nulo | `coalesce(attributes.user.id, "anonymous")` |
| `iff(cond, then, else)`, `iif` | Si-entonces-si no | `iff(attributes.http.response.status_code >= 400, "error", "ok")` |
| `isnull(v)`, `isnotnull(v)` | El valor (no) es nulo | `isnotnull(attributes.user.id)` |
| `isempty(v)`, `isnotempty(v)` | El valor (no) es nulo o una cadena vacía | `isnotempty(attributes.exception.type)` |
| `case(p1, v1, ..., else)` | Condicional de varias ramas | `case(attributes.http.response.status_code >= 500, "5xx", attributes.http.response.status_code >= 400, "4xx", "ok")` |
| `tofloat`, `todouble` | Convierte a float | `tofloat(errors) / tofloat(total)` |
| `toint`, `tolong` | Convierte a entero | `toint(duration / 1000000)` |
| `tostring` | Convierte a texto | `tostring(status_code)` |
| `tobool` | Convierte a booleano | `tobool(attributes.cache.hit)` |
| `round(value, decimals)` | Redondea a N decimales | `round(error_rate, 2)` |

{#Time-Functions}
## Funciones de tiempo

| Función | Descripción | Ejemplo |
|---|---|---|
| `now()` | Hora actual | `timestamp <= now()` |
| `ago(span)` | Tiempo relativo a ahora | `timestamp >= ago(1h)` |
| `bin(timestamp, span)` | Intervalos de tiempo de ancho fijo | `summarize count() by bin(timestamp, 5m)` |
| `bin_auto(timestamp)` | Ancho de intervalo elegido según el rango de tiempo de la consulta | `summarize count() by bin_auto(timestamp)` |
| `log_bin(value)` | Intervalos logarítmicos para distribuciones y mapas de calor | `summarize count() by bin_auto(timestamp), log_bin(duration)` |

Los intervalos de tiempo usan `ns`, `us`, `ms`, `s`, `m`, `h`, `d`, `w`, por ejemplo `ago(7d)`.

`bin_auto` elige estos anchos:

| Rango de tiempo | Ancho del intervalo |
|---|---|
| Hasta 2 minutos | 1 segundo |
| De 2 a 5 minutos | 5 segundos |
| De 5 a 15 minutos | 10 segundos |
| De 15 minutos a 1 hora | 30 segundos |
| De 1 a 6 horas | 1 minuto |
| De 6 a 14 horas | 5 minutos |
| De 14 a 48 horas | 10 minutos |
| De 2 a 7 días | 1 hora |
| De 7 a 30 días | 6 horas |
| Más de 30 días | 1 día |

En una consulta de series de tiempo, cada columna después del intervalo de tiempo en `by` es una clave de agrupación: `summarize ... by bin_auto(timestamp), a, b` dibuja una serie por cada combinación de `a` y `b`.

{#Field-References}
## Referencias a campos

| Forma | Ejemplo |
|---|---|
| Campo de primer nivel | `duration > 1s` |
| JSON anidado | `request_body.user.id == "12345"` |
| Índice de array | `errors[0].message has "timeout"` |
| Cualquier elemento del array | `errors[*].type == "ValidationError"` |
| Atributo de OpenTelemetry | `attributes.http.request.method == "POST"` |
| Atributo de recurso | `resource.service.name == "payment-service"` |
| Contexto del trace | `context.trace_id == "abc123def456"` |

Los valores pueden ser cadenas (`"GET"` o `'GET'`), números, `true`/`false`, `null`, listas, duraciones (`5m`) y regex (`/pattern/`).

{#Units-and-Error-Fields}
## Unidades y campos de error

`duration` está en nanosegundos. Usa literales de duración para evitar errores de unidades:

```kql
duration > 1s
| project name = name, duration_ms = duration / 1000000
| take 20
```

`duration > 1000` significa más de 1.000 nanosegundos, no 1.000 milisegundos.

Los códigos de respuesta HTTP y el estado del span son campos distintos:

| Campo | Significado | Ejemplo |
|---|---|---|
| `attributes.http.response.status_code` | Estado HTTP numérico | `attributes.http.response.status_code >= 500` |
| `status_code` | Estado del span de OpenTelemetry, como `ERROR` | `status_code == "ERROR"` |
| `level` | Severidad del log normalizada | `level == "ERROR"` |
| `errors` | Indicador de error en los resultados del Explorer | `errors == true` |

Usa el atributo HTTP para consultas de tasa de errores HTTP. El filtro `errors == true` incluye el payload de error en los spans y las señales de severidad de error o de excepción en los logs. `errors != null`, en cambio, se refiere al payload guardado.

{#Filter-Aggregate-Results}
## Filtra resultados agregados

Un `where` después de `summarize` filtra el resultado agrupado. Ponle nombre al agregado y usa ese nombre:

```kql
resource.service.name == "checkout-api"
| summarize requests = count() by attributes.http.route
| where requests > 100
| sort by requests desc
```

Un filtro antes de `summarize` cambia las filas que se cuentan. Un filtro después selecciona grupos. Para calcular un porcentaje de fallos, mantén las solicitudes exitosas en el denominador de entrada.

{#Field-Discovery-and-Query-Errors}
## Descubrimiento de campos y errores de consulta

Abre la pestaña **Raw data** o **Attributes** de un evento para encontrar campos y tipos. En la CLI, usa `monoscope schema` y `monoscope facets resource.service.name`.

El parser comprueba las raíces de los campos contra la fuente seleccionada. Por ejemplo, `metric_name` pertenece a `metrics`. Una raíz mal escrita devuelve un error de consulta con su ubicación. Los atributos arbitrarios de la aplicación van bajo `attributes.*` o `resource.*`.

Un resultado vacío significa que ninguna fila coincidió dentro del alcance seleccionado. Un error de sintaxis o de campo no demuestra que no existan eventos coincidentes.

{#Named-Aggregations}
## Agregaciones con nombre

Ponle nombre a un resultado con `alias=function(...)`. Sin alias, la columna recibe un nombre predeterminado: `count()` es `count_`, `countif(...)` es `countif_`, y las demás funciones usan `function_field`, por ejemplo `avg_duration` o `p95_duration`.

```kql
| summarize total=count(), errors=countif(attributes.http.response.status_code >= 400), p99_latency=p99(duration) by resource.service.name
```

{#Examples}
## Ejemplos

```kql
// Error rate by service over the last day
timestamp >= ago(24h)
| summarize total=count(), errors=countif(attributes.http.response.status_code >= 400), error_rate=round(countif(attributes.http.response.status_code >= 400) * 100.0 / count(), 2) by resource.service.name
| sort by error_rate desc

// Top error messages
attributes.http.response.status_code >= 500
| summarize count() by body
| sort by count_ desc
| take 10

// Latency percentiles in milliseconds over time
timestamp >= ago(6h)
| summarize percentiles(duration / 1000000, 50, 90, 95, 99) by bin(timestamp, 5m)

// Unique users per day
timestamp >= ago(7d)
| summarize unique_users=dcount(attributes.user.id) by bin(timestamp, 1d)

// Request rate per route
metrics
| where metric_name == "http.server.request.count"
| summarize rate(value) by bin_auto(timestamp), attributes.http.route
```

{#Limitations}
## Limitaciones

- No hay `join`, `union`, subconsultas, `let`, `mv-expand` ni `render`. La visualización se elige en el widget, no en la consulta.
- Las comparaciones normales con valores que faltan no coinciden. Usa `isnull(field)` o `field == null` para encontrar valores que faltan. Usa `coalesce(field, default)` para valores predeterminados. Las agregaciones omiten los valores nulos.
- Las cadenas no se convierten en números. Escribe `attributes.http.response.status_code == 200`, no `attributes.http.response.status_code == "200"`.
- Selecciona un rango de tiempo acotado y usa `take` mientras exploras. `has` y `contains` hacen ambos una búsqueda de subcadenas sin distinguir mayúsculas.
