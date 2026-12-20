---
sourceHash: 6e34d71703c527e98ed427236e805b350f177ffb
title: Livro de receitas de consultas
ogTitle: Receitas de KQL para investigações em produção
---

{#Query-Cookbook}
# Livro de receitas de consultas

Use estas receitas no **Explorer**, em widgets de dashboard ou em buscas pela CLI. Troque os nomes de serviços, rotas e IDs pelos valores do seu projeto. Veja a [referência da linguagem](/docs/dashboard/dashboard-pages/query-language/) para a sintaxe e as limitações.

Comece com um intervalo de tempo limitado, como a última hora. Os seletores de tempo, serviço e ambiente do app também restringem o resultado. Se uma consulta não retornar linhas, amplie esse escopo antes de concluir que o evento nunca aconteceu.

{#Discover-Your-Data}
## Descubra os seus dados

Encontre os serviços ativos:

```kql
| summarize events = count() by resource.service.name
| sort by events desc
```

Em investigações de HTTP, inspecione os tipos de span, as rotas e os métodos disponíveis:

```kql
resource.service.name == "checkout-api"
| summarize events = count() by kind, attributes.http.route, attributes.http.request.method
| sort by events desc
| take 30
```

Uma única requisição pode gerar muitos spans e logs. Para contar as requisições HTTP de entrada, filtre os spans de servidor com um método HTTP. Não conte o trace inteiro como requisições separadas.

{#Find-an-Error-Message}
## Encontre uma mensagem de erro

```kql
"deadlock" and resource.service.name == "checkout-api"
| take 20
```

Texto livre entre aspas busca em `body`, `status_message` e `name`. Isso pode encontrar um erro de banco de dados armazenado no status de um span, e não no body do log.

Para todos os eventos marcados como erro:

```kql
resource.service.name == "checkout-api" and errors == true
| take 20
```

Abra um evento e selecione **View trace** para inspecionar as chamadas em volta dele.

{#Measure-HTTP-Failures-Without-Losing-the-Denominator}
## Meça as falhas HTTP sem perder o denominador

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize requests = count(), failures = countif(attributes.http.response.status_code >= 500) by bin(timestamp, 5m)
| extend failure_pct = 100.0 * failures / requests
```

Esta consulta inclui as requisições bem-sucedidas em `requests`. Filtrar as respostas 5xx antes do `summarize` deixaria a porcentagem em 100%.

Atributos de status HTTP ausentes não contam como 5xx. Inspecione os spans de erro separadamente se o serviço falhar antes de enviar uma resposta.

{#Use-the-Percentage-in-a-Monitor}
### Use a porcentagem em um monitor

Um monitor compara valores agregados com os limites dele. Retorne apenas a porcentagem, para que a contagem de requisições não dispare o limite de porcentagem:

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize 100.0 * countif(attributes.http.response.status_code >= 500) / count() by bin_auto(timestamp)
```

Selecione **Create monitor** e depois defina a janela de avaliação, o agendamento e o limite de porcentagem. Veja [Monitores](/docs/dashboard/dashboard-pages/monitors/).

{#Find-Slow-Routes}
## Encontre rotas lentas

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize requests = count(), p95_ms = percentile(duration / 1000000, 95) by attributes.http.route
| where requests > 100
| sort by p95_ms desc
| take 10
```

A contagem mínima de requisições remove grupos de baixo volume. Os percentis são aproximados. Uma rota ausente gera um grupo sem nome. Inspecione a instrumentação em vez de tratar esse grupo como um único endpoint.

Para abrir requisições lentas individuais:

```kql
resource.service.name == "checkout-api" and kind == "server" and duration > 1s
| sort by duration desc
| take 20
```

{#Trace-One-User-or-Tenant}
## Rastreie um usuário ou tenant

Estas consultas exigem [atributos de identidade do seu SDK](/docs/sdks/data-capture/):

```kql
attributes.user.id == "user-123"
| take 50
```

```kql
attributes.tenant.id == "acme" and errors == true
| summarize events = count() by resource.service.name, name
| sort by events desc
```

Para seguir um trace conhecido entre serviços, remova o filtro de serviço:

```kql
context.trace_id == "REPLACE_WITH_TRACE_ID"
```

Para encontrar eventos marcados com uma sessão do navegador ou do backend:

```kql
attributes.session.id == "REPLACE_WITH_SESSION_ID"
| take 100
```

A identidade em uma requisição de entrada não é copiada automaticamente para cada span filho. Abra o trace da requisição para investigar as chamadas filhas.

{#Inspect-Captured-Payloads}
## Inspecione payloads capturados

Com a captura de body ativada, encontre requisições cujo JSON contém um pedido específico:

```kql
request_body.order.id == "order-123"
| take 20
```

O caminho depende do seu payload. Abra **Req Body** ou **Raw data** primeiro. Um campo mascarado ou não capturado não pode corresponder ao valor original. Veja [Captura de dados](/docs/sdks/data-capture/).

{#Query-Metrics-by-Type}
## Consulte métricas por tipo

Primeiro, descubra os nomes das métricas:

```kql
metrics
| summarize points = count() by metric_name
| sort by points desc
| take 30
```

O nome de uma métrica precisa ser exato. Troque os nomes destes exemplos pelas métricas que o seu projeto emite.

{#Counter-Requests-per-Second}
### Counter: requisições por segundo

```kql
metrics
| where metric_name == "http.server.request.count"
| summarize rate(value) by bin_auto(timestamp), resource.service.name
```

`rate` calcula os aumentos por série antes de combiná-las. Use `increase(value)` para o número de requisições em cada intervalo. Não some valores brutos de counters cumulativos com `sum(value)`.

{#Gauge-Current-Memory-by-Service}
### Gauge: memória atual por serviço

```kql
metrics
| where metric_name == "process.memory.usage"
| summarize last(value) by bin_auto(timestamp), resource.service.name
```

`last` soma o ponto mais recente de cada série dentro do grupo. Com vários processos, isso mostra a memória combinada deles. Adicione atributos de recurso ao `by` para separar os processos.

{#Counter-Ratio-Cache-Hit-Percentage}
### Proporção entre counters: porcentagem de acertos de cache

```kql
metrics
| where metric_name in ("cache.hits", "cache.misses")
| summarize 100.0 * rateif(value, metric_name == "cache.hits") / rate(value) by bin_auto(timestamp)
```

Mantenha os dois nomes de métrica na entrada. Use predicados de série filtrada em labels estáveis, como `metric_name` ou `attributes.*`. Predicados sobre `value` ou `timestamp` quebram o cálculo do counter.

{#Compare-Before-and-After-a-Release}
## Compare antes e depois de uma release

Use o mesmo filtro de serviço, a mesma consulta e a mesma largura de intervalo em cada período. Defina intervalos de tempo absolutos em volta do deploy. Compare juntos o volume de requisições, a porcentagem de falhas HTTP e a latência.

Uma mudança no mix de tráfego pode mudar a latência sem nenhuma regressão no código. Agrupe por rota ou por tenant para investigar essa possibilidade. Uma correlação temporal, sozinha, não comprova uma causa.

Salve uma consulta útil na **Query library**, adicione-a a um dashboard ou entregue-a ao seu [agente de código](/docs/ai/cli/).
