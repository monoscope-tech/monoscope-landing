---
sourceHash: 1f051dad14bbea60d287207138e18160a816d786
title: Dashboards
ogTitle: Dashboards - Gráficos, templates e dashboards como código
---

{#Dashboards}
# Dashboards

Um dashboard é uma página de gráficos, tabelas e estatísticas que rodam consultas nos seus logs, spans e métricas. Todo projeto começa com dashboards prontos, e você pode adicionar os seus. Abra **Dashboards** na barra lateral.

```=html
{% render "docs/components/shot", name: "dashboard-overview", alt: "O dashboard Overview com tráfego, latência P95, taxa de erros e uma tabela de saúde dos serviços" %}
```

{#Built-in-Dashboards}
## Dashboards prontos

- **Overview** mostra os sinais de ouro do projeto: tráfego, latência P95, taxa de erros e pontuação Apdex. Ele também tem uma tabela **Services Health** e abas para **Service**, **Logs**, **Databases** e **Infra**.
- **Endpoint Analytics** mostra tráfego, latência e códigos de status de cada endpoint.
- **Real User Monitoring** mostra visualizações de página, erros do navegador, web vitals e sessões vindos do [SDK de navegador](/docs/sdks/Javascript/browser/).

```=html
{% render "docs/components/shot", name: "dashboard-service", alt: "Um dashboard de serviço com gráficos de tráfego, latência e códigos de status" %}
```

Use os filtros no topo de um dashboard, como **Service**, para restringir todos os widgets ao mesmo tempo. Clique em **Save view** para guardar um conjunto de filtros.

Os dashboards prontos são somente leitura e acompanham os templates distribuídos com o produto. Selecione **Duplicate to edit** para criar um dashboard que você pode alterar.

{#Create-a-Dashboard}
## Crie um dashboard

1. Na página **Dashboards**, clique em **New Dashboard**.
2. Selecione **Find a template** para começar de um template, ou **Blank dashboard** para começar do zero.
3. Clique em **Add widget**. Escreva uma [consulta](/docs/dashboard/dashboard-pages/query-language/), selecione o tipo de widget e dê um nome a ele.

Os templates incluem PostgreSQL, MySQL, Redis, RabbitMQ, Elasticsearch, Kubernetes, Docker, Nginx, Apache, HAProxy, o OpenTelemetry Collector, métricas de host e outros.

Os tipos de widget incluem série temporal (barras, linhas ou uma estatística com gráfico), estatística, tabela, top list, distribuição, heatmap, gráfico de pizza, tree map, funil, mapa geográfico, flame graph, mapa de serviços, logs e uma lista de issues. Um widget **group** agrupa outros widgets.

{#Choose-How-a-Metric-Stat-Summarizes-Time}
## Escolha como uma estatística de métrica resume o tempo

Em um widget `timeseries_stat`, combine `summarize_by` com a consulta:

| Agregação da consulta | `summarize_by` | Resultado |
|---|---|---|
| `increase(value)` | `sum` | Aumento total no intervalo selecionado. |
| `rate(value)` | `mean` ou `max` | Taxa média ou de pico no intervalo selecionado. |
| `last(value)` | `last` | Valor mais recente entre os intervalos de tempo. |

Não aplique `summarize_by: rate` a uma consulta que já usa `rate(value)`. Isso divide a taxa de novo. Veja a [referência de funções de métricas](/docs/dashboard/dashboard-pages/query-language/).

{#Alert-from-a-Widget}
## Alertas a partir de um widget

Cada widget pode ter um monitor. Abra o menu do widget e clique em **Set up a monitor**. O monitor usa a consulta do widget. Selecione **Show threshold lines** para desenhar os limites de alerta e de aviso no gráfico. Veja [Monitores](/docs/dashboard/dashboard-pages/monitors/).

{#Dashboards-as-Code}
## Dashboards como código

Os dashboards personalizados têm uma representação em YAML. Clique em **Edit YAML** para editá-la no navegador, ou use **Export** e **Import** para mover um dashboard entre projetos.

```yaml
title: Checkout
refresh_interval: 60s
widgets:
  - type: timeseries
    title: Requests by status code
    query: resource.service.name == "checkout" | summarize count(*) by bin_auto(timestamp), attributes.http.response.status_code
    unit: reqs
    layout: { w: 6, h: 4 }
  - type: stat
    title: Errors
    query: resource.service.name == "checkout" and level == "ERROR" | summarize count(*)
    layout: { w: 3, h: 2 }
```

Um dashboard também pode ter `tabs` e `variables`. Uma variável adiciona um filtro no topo do dashboard, e as consultas dos widgets podem usar o valor dela.

Para manter dashboards no Git, abra **Repositories**, selecione um repositório e configure **Configuration sync**. Atribua cada dashboard personalizado ao repositório dono do arquivo dele. Cada repositório tem o próprio branch, a própria pasta e o próprio estado de sincronização. O monoscope passa então a gerenciar os dashboards em uma pasta do repositório por meio de pull requests. Agentes de código também podem criar e alterar dashboards com a [CLI](/docs/ai/cli/) ou o [servidor MCP](/docs/ai/mcp/) (`apply_dashboard`).
