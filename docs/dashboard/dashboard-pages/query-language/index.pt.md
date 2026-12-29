---
sourceHash: 962af39d7736e0a96f4ab57d369c67e163c629f9
title: Linguagem de consulta
---

{#Query-Language-Reference}
# Referência da linguagem de consulta

O monoscope usa um subconjunto da Kusto Query Language (KQL) para buscar e agregar logs, traces e métricas. O mesmo dialeto roda no Explorer, nos widgets de dashboard, nos monitores de alerta, na [CLI](/docs/ai/cli/commands/) e no [servidor MCP](/docs/ai/mcp/).

Para investigações completas, comece pelo [livro de receitas de consultas](/docs/dashboard/dashboard-pages/query-cookbook/).

Uma consulta é uma fonte de dados opcional, uma expressão de filtro e zero ou mais operadores de pipe. Cada pipe (`|`) passa a saída para a etapa seguinte.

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
## Fontes de dados

| Fonte | Aliases | Descrição |
|---|---|---|
| Spans e logs | `spans`, `otlp_logs_and_spans` | Logs e spans do OpenTelemetry. É o padrão quando nenhuma fonte é informada. |
| Métricas | `metrics`, `telemetry.metrics` | Pontos de métricas em série temporal (`metric_name`, `value`, `attributes.*`, `resource.*`). |

{#Filter-Operators}
## Operadores de filtro

| Operador | Descrição | Exemplo |
|---|---|---|
| `==`, `!=` | Igual, diferente | `attributes.http.response.status_code != 200` |
| `>`, `<`, `>=`, `<=` | Comparação numérica | `duration > 1s` |
| `has`, `!has` | Contém uma substring (sem diferenciar maiúsculas de minúsculas, igual a `contains`) | `body has "timeout"` |
| `contains`, `!contains` | Contém uma substring (sem diferenciar maiúsculas de minúsculas) | `attributes.url.path contains "/api"` |
| `startswith`, `!startswith` | Começa com uma string | `resource.service.name startswith "payment-"` |
| `endswith`, `!endswith` | Termina com uma string | `attributes.url.path endswith ".json"` |
| `matches regex` | Regex entre aspas, diferencia maiúsculas de minúsculas | `name matches regex "^GET /Cart$"` |
| `matches`, `=~` | Regex entre barras, sem diferenciar maiúsculas de minúsculas | `body =~ /^ERROR:.*/` |
| `in`, `!in` | O valor (não) está em uma lista | `attributes.http.request.method in ("GET", "POST")` |
| `has_any`, `has_all` | Contém alguma / todas as palavras | `body has_any ["error", "critical"]` |
| `and`, `or`, `()` | Operadores lógicos (também `AND`, `OR`) e agrupamento | `(attributes.http.response.status_code >= 500) or (duration > 5s)` |

A precedência é `()`, depois `and`, depois `or`. Use `==` para igualdade, não o `:` do Lucene.

{#Free-Text-Search}
### Busca de texto livre

Uma string entre aspas sozinha busca nos campos de mensagem que uma pessoa lê: `body`, `status_message` e `name`. A busca não diferencia maiúsculas de minúsculas. Uma palavra sem aspas é um nome de campo, não um termo de busca. Uma busca com várias palavras encontra as palavras na ordem, com pontuação ou espaços entre elas. Por exemplo, `"hello world"` também encontra `hello-world`.

```kql
"deadlock"                       // the message contains "deadlock"
"deadlock" "retry"               // the message contains both words
"try restarting transaction"     // the words in this order
"deadlock" and resource.service.name == "api"
```

{#Pipe-Operators}
## Operadores de pipe

| Operador | Sintaxe | Descrição |
|---|---|---|
| `where` | `where condition` | Filtra linhas. |
| `summarize` | `summarize agg [, agg...] [by field, ...]` | Agrega, com agrupamento opcional. |
| `extend` | `extend name = expr [, ...]` | Adiciona colunas calculadas e mantém as existentes. |
| `project` | `project name = expr [, ...]` | Mantém apenas as expressões nomeadas. Escreva cada entrada como `name = expression`. |
| `sort by` / `order by` | `sort by field desc` | Ordena os resultados (`asc` ou `desc`). |
| `take` / `limit` | `take N` | Limita o número de linhas. |

```kql
| summarize avg(duration), max(duration) by resource.service.name, name
| extend duration_ms = round(duration / 1000000, 2)
| project service = resource.service.name, http_status = attributes.http.response.status_code
```

{#Aggregation-Functions}
## Funções de agregação

{#Basic-Aggregations}
### Agregações básicas

| Função | Descrição |
|---|---|
| `count()`, `count(field)` | Número de linhas, ou de valores não nulos |
| `sum(field)`, `avg(field)`, `min(field)`, `max(field)` | Soma, média, mínimo, máximo |
| `median(field)`, `stdev(field)` | Mediana, desvio padrão |
| `range(field)` | `max - min` |
| `countif(condition)` | Linhas em que a condição é verdadeira |
| `dcount(field [, accuracy])` | Contagem aproximada de valores distintos (dica de precisão de 0 a 4) |

{#Percentiles}
### Percentis

| Função | Descrição |
|---|---|
| `p50(field)`, `p75`, `p90`, `p95`, `p99`, `p100` | Percentis fixos |
| `percentile(field, N)` | N-ésimo percentil |
| `percentiles(field, N1, N2, ...)` | Vários percentis de uma vez |

Use `percentile` ou `percentiles` para fazer contas dentro de um argumento. As funções abreviadas fixas, como `p95`, aceitam um campo. Por exemplo, use `percentiles(duration / 1000000, 50, 95, 99)` para milissegundos. Os percentis são aproximados.

{#Counter-and-Gauge-Functions}
### Funções de counter e gauge

Pontos de métricas precisam de agregações diferentes conforme o tipo da métrica. Estas funções são para a fonte `metrics`.

| Função | Use para | Resultado por intervalo de tempo |
|---|---|---|
| `rate(value)` | Counters | Taxa por segundo |
| `increase(value)` | Counters | Quantos no intervalo |
| `last(value)` | Gauges | O último valor no intervalo |
| `rateif(value, predicate)` | Counters | `rate(value)` apenas das séries que correspondem |
| `increaseif(value, predicate)` | Counters | `increase(value)` apenas das séries que correspondem |
| `lastif(value, predicate)` | Gauges | `last(value)` apenas das séries que correspondem |

**`rate(value)`** é uma taxa por segundo que entende counters.

- Ela é calculada primeiro por série. Uma série é um nome de métrica com um conjunto completo de atributos. As taxas por série são depois somadas nos grupos do `by`.
- Em counters cumulativos, ela calcula a diferença entre pontos consecutivos e divide pelos segundos decorridos. Se o valor cai, o counter foi reiniciado (por exemplo, quando um processo reinicia), e o novo valor conta como a diferença. Isso é igual ao Prometheus.
- Em counters com temporalidade delta, é a soma dos deltas dividida pela largura do intervalo em segundos.
- Um ponto cumulativo pode usar um ponto anterior de até cinco minutos antes do intervalo de tempo. Dados esparsos sem um ponto anterior limitam o aumento observado.
- Alguns gráficos de counters em intervalos usam rollups de cinco minutos. Incrementos depois de uma reinicialização dentro de uma célula podem aparecer na célula seguinte. Várias reinicializações em uma mesma célula podem perder a execução intermediária.
- Ela não faz sentido para gauges.

**`increase(value)`** usa as mesmas diferenças por série, cientes de reinicializações, somadas por intervalo. Ela responde "quantos neste intervalo". Um bloco de estatística sobre `increase(value)` mostra o total da janela de tempo selecionada.

**`last(value)`** pega o ponto mais recente de cada série em um intervalo e depois soma esses valores dentro de cada grupo. Filtre uma única série ou agrupe pelos atributos que a identificam para ver valores separados. Use para gauges como memória em bytes, profundidade de fila ou porcentagens de pressão. Um bloco de estatística sobre `last(value)` mostra o valor mais recente, não uma soma de intervalos.

**`rateif`, `increaseif` e `lastif`** recebem um predicado que seleciona quais séries são somadas naquela agregação. Cada série continua calculando as diferenças a partir dos próprios pontos, então duas dessas agregações podem ser divididas uma pela outra. Escreva o predicado sobre colunas que são iguais em todos os pontos de uma série: `metric_name`, `attributes.*` ou `resource.*`. Não filtre por `value` ou `timestamp` no predicado. Mantenha o `where` amplo o bastante para incluir todas as séries que as agregações usam. Uma divisão por 0 dá 0.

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

Um `extend` depois de um `summarize` calcula a partir das agregações nomeadas. A coluna calculada é a série que um gráfico de série temporal mostra. Um monitor alerta sobre a maior de todas as agregações, então escreva uma proporção para um monitor como a única agregação (a forma em uma só expressão).

Escolha a agregação pelo tipo de métrica do OpenTelemetry:

| Tipo de métrica | Use | Não use |
|---|---|---|
| Counter (OTel Sum, monotônico) | `rate(value)`, `increase(value)` | `sum(value)` ou `range(value)` sobre os valores cumulativos brutos |
| Gauge | `last(value)`, `avg(value)`, `max(value)` | `rate`, `increase` |
| Uma proporção entre counters ou entre gauges | `rateif(value, …) / rate(value)`, `lastif(value, …) / lastif(value, …)` | Proporções com `sum(value)` de valores cumulativos |
| Histogram | `percentile`, `percentiles`, `p50` ... `p99` | |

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
## Funções escalares

| Função | Descrição | Exemplo |
|---|---|---|
| `strcat(s1, s2, ...)` | Concatena strings | `strcat(attributes.http.request.method, " ", attributes.url.path)` |
| `coalesce(v1, v2, ...)` | Primeiro valor não nulo | `coalesce(attributes.user.id, "anonymous")` |
| `iff(cond, then, else)`, `iif` | Se-então-senão | `iff(attributes.http.response.status_code >= 400, "error", "ok")` |
| `isnull(v)`, `isnotnull(v)` | O valor (não) é nulo | `isnotnull(attributes.user.id)` |
| `isempty(v)`, `isnotempty(v)` | O valor (não) é nulo ou uma string vazia | `isnotempty(attributes.exception.type)` |
| `case(p1, v1, ..., else)` | Condicional com vários ramos | `case(attributes.http.response.status_code >= 500, "5xx", attributes.http.response.status_code >= 400, "4xx", "ok")` |
| `tofloat`, `todouble` | Converte para float | `tofloat(errors) / tofloat(total)` |
| `toint`, `tolong` | Converte para inteiro | `toint(duration / 1000000)` |
| `tostring` | Converte para texto | `tostring(status_code)` |
| `tobool` | Converte para booleano | `tobool(attributes.cache.hit)` |
| `round(value, decimals)` | Arredonda para N casas decimais | `round(error_rate, 2)` |

{#Time-Functions}
## Funções de tempo

| Função | Descrição | Exemplo |
|---|---|---|
| `now()` | Hora atual | `timestamp <= now()` |
| `ago(span)` | Tempo relativo a agora | `timestamp >= ago(1h)` |
| `bin(timestamp, span)` | Intervalos de tempo de largura fixa | `summarize count() by bin(timestamp, 5m)` |
| `bin_auto(timestamp)` | Largura do intervalo escolhida a partir do intervalo de tempo da consulta | `summarize count() by bin_auto(timestamp)` |
| `log_bin(value)` | Intervalos logarítmicos para distribuições e heatmaps | `summarize count() by bin_auto(timestamp), log_bin(duration)` |

Durações usam `ns`, `us`, `ms`, `s`, `m`, `h`, `d`, `w`, por exemplo `ago(7d)`.

O `bin_auto` escolhe estas larguras:

| Intervalo de tempo | Largura do intervalo |
|---|---|
| Até 2 minutos | 1 segundo |
| 2 a 5 minutos | 5 segundos |
| 5 a 15 minutos | 10 segundos |
| 15 minutos a 1 hora | 30 segundos |
| 1 a 6 horas | 1 minuto |
| 6 a 14 horas | 5 minutos |
| 14 a 48 horas | 10 minutos |
| 2 a 7 dias | 1 hora |
| 7 a 30 dias | 6 horas |
| Mais de 30 dias | 1 dia |

Em uma consulta de série temporal, toda coluna depois do intervalo de tempo no `by` é uma chave de agrupamento: `summarize ... by bin_auto(timestamp), a, b` desenha uma série para cada combinação de `a` e `b`.

{#Field-References}
## Referências de campos

| Forma | Exemplo |
|---|---|
| Campo de nível superior | `duration > 1s` |
| JSON aninhado | `request_body.user.id == "12345"` |
| Índice de array | `errors[0].message has "timeout"` |
| Qualquer elemento do array | `errors[*].type == "ValidationError"` |
| Atributo do OpenTelemetry | `attributes.http.request.method == "POST"` |
| Atributo de recurso | `resource.service.name == "payment-service"` |
| Contexto de trace | `context.trace_id == "abc123def456"` |

Os valores podem ser strings (`"GET"` ou `'GET'`), números, `true`/`false`, `null`, listas, durações (`5m`) e regexes (`/pattern/`).

{#Units-and-Error-Fields}
## Unidades e campos de erro

`duration` é em nanossegundos. Use literais de duração para evitar um erro de unidade:

```kql
duration > 1s
| project name = name, duration_ms = duration / 1000000
| take 20
```

`duration > 1000` significa mais de 1.000 nanossegundos, não 1.000 milissegundos.

Os códigos de resposta HTTP e o status do span são campos diferentes:

| Campo | Significado | Exemplo |
|---|---|---|
| `attributes.http.response.status_code` | Status HTTP numérico | `attributes.http.response.status_code >= 500` |
| `status_code` | Status do span no OpenTelemetry, como `ERROR` | `status_code == "ERROR"` |
| `level` | Severidade de log normalizada | `level == "ERROR"` |
| `errors` | Indicador de erro nos resultados do Explorer | `errors == true` |

Use o atributo HTTP em consultas de taxa de erros HTTP. O filtro `errors == true` inclui o payload de erro nos spans e os sinais de severidade de erro ou de exceção nos logs. `errors != null` se refere ao payload armazenado.

{#Filter-Aggregate-Results}
## Filtre resultados agregados

Um `where` depois do `summarize` filtra o resultado agrupado. Dê um nome à agregação e depois use esse nome:

```kql
resource.service.name == "checkout-api"
| summarize requests = count() by attributes.http.route
| where requests > 100
| sort by requests desc
```

Um filtro antes do `summarize` muda as linhas contadas. Um filtro depois dele seleciona grupos. Para calcular uma porcentagem de falhas, mantenha as requisições bem-sucedidas no denominador da entrada.

{#Field-Discovery-and-Query-Errors}
## Descoberta de campos e erros de consulta

Abra a aba **Raw data** ou **Attributes** de um evento para encontrar campos e tipos. Na CLI, use `monoscope schema` e `monoscope facets resource.service.name`.

O parser verifica as raízes dos campos em relação à fonte selecionada. Por exemplo, `metric_name` pertence a `metrics`. Uma raiz escrita errada retorna um erro de consulta com a localização dele. Atributos arbitrários da aplicação ficam em `attributes.*` ou `resource.*`.

Um resultado vazio significa que nenhuma linha correspondeu dentro do escopo selecionado. Um erro de sintaxe ou de campo não comprova que não existem eventos correspondentes.

{#Named-Aggregations}
## Agregações nomeadas

Dê um nome a um resultado com `alias=function(...)`. Sem alias, a coluna recebe um nome padrão: `count()` vira `count_`, `countif(...)` vira `countif_` e as outras funções usam `function_field`, por exemplo `avg_duration` ou `p95_duration`.

```kql
| summarize total=count(), errors=countif(attributes.http.response.status_code >= 400), p99_latency=p99(duration) by resource.service.name
```

{#Examples}
## Exemplos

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
## Limitações

- Sem `join`, `union`, subconsultas, `let`, `mv-expand` ou `render`. A visualização é escolhida no widget, não na consulta.
- Comparações comuns com valores ausentes não dão correspondência. Use `isnull(field)` ou `field == null` para encontrar valores ausentes. Use `coalesce(field, default)` para valores padrão. As agregações ignoram valores nulos.
- Strings não são convertidas em números. Escreva `attributes.http.response.status_code == 200`, não `attributes.http.response.status_code == "200"`.
- Selecione um intervalo de tempo limitado e use `take` enquanto explora. `has` e `contains` fazem correspondência de substring sem diferenciar maiúsculas de minúsculas.
