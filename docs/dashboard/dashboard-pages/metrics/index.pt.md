---
sourceHash: 7e6641a4eda2b2788a3b877ea58cc694e0cdea75
title: Métricas e mapa de serviços
ogTitle: Explorador de métricas e mapa de serviços
---

{#Metrics-and-Service-Map}
# Métricas e mapa de serviços

As abas **Metrics** e **Service Map** ficam no [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/). Metrics mostra todas as métricas que o seu projeto recebe. Service Map mostra quais serviços chamam quais, com a taxa de erros, a latência e o tráfego de cada um.

{#Metrics}
## Métricas

```=html
{% render "docs/components/shot", name: "metrics", alt: "O explorador de métricas com um gráfico para cada métrica, agrupados pelo nome da métrica" %}
```

As métricas vêm dos SDKs do OpenTelemetry e do OpenTelemetry Collector, ou dos seus endpoints do Prometheus. Para fazer scrape de um endpoint do Prometheus, veja [Prometheus](/docs/dashboard/settings-pages/prometheus/).

A página mostra um gráfico para cada métrica que enviou dados nos últimos 7 dias. Para encontrar uma métrica:

- Digite parte do nome dela em **Search metrics**.
- Selecione um serviço em **All Services**.
- Selecione um prefixo, como `http` ou `k8s`, em **All metric groups**.

Alterne **Metric view** entre **Charts** e **Table**. Use **Group by** abaixo de um gráfico para dividi-lo em uma série para cada valor de um atributo.

Clique em uma métrica para abrir os detalhes:

- **Dimensions**: os atributos da métrica. Selecione um para dividir o gráfico.
- **Exemplars**: traces em que a métrica registrou um ponto de dados, os mais lentos primeiro.
- **Related metrics**: métricas com nome parecido ou com as mesmas dimensões.

Para colocar uma métrica em um dashboard ou criar um alerta sobre ela, escreva uma consulta na fonte `metrics`. Use `rate()` ou `increase()` para counters e `last()` para gauges:

```kql
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route
```

Veja [Funções de counter e gauge](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

{#Service-Map}
## Mapa de serviços

O mapa de serviços desenha os seus serviços da esquerda para a direita, na direção em que as requisições fluem. O monoscope o monta a partir dos seus traces, então ele não precisa de configuração.

- Cada nó mostra a taxa de erros, a latência e as requisições por segundo de um serviço.
- Um **Instrumented service** envia a própria telemetria. Uma **Uninstrumented dependency**, como um banco de dados ou uma API de terceiros, só aparece nos spans dos serviços que a chamam.
- As cores marcam os serviços com **Elevated errors (1%+)** e **Failing (5%+)**.

Use **Filter services** e o seletor **Env** para mostrar parte do mapa.
