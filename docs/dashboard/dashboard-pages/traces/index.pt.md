---
sourceHash: 4aca06c2bc20dca77af8ace3c87612f85ac8994a
title: Traces
---

{#Traces}
# Traces

Um trace mostra uma requisição enquanto ela passa pelos seus serviços. Cada etapa é um span. A visualização de trace mostra cada span com o serviço, a duração e os erros, para que você veja para onde foi o tempo e qual chamada falhou.

```=html
{% render "docs/components/shot", name: "trace", alt: "Uma cascata de trace com spans de vários serviços e o tempo que cada um levou" %}
```

{#Open-a-Trace}
## Abra um trace

- No [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/), abra um evento e clique em **View trace**.
- Em uma [issue](/docs/dashboard/dashboard-pages/issues/), role até a seção **Trace**. Ela mostra o trace do evento selecionado.
- Se você tem um ID de trace, busque-o no Explorer: `context.trace_id == "8c1ddfa3ea9877c6e79cf00c733dcd21"`.

{#Read-the-Trace}
## Leia o trace

O cabeçalho do trace mostra o intervalo de tempo, o número de spans, o número de spans com erros e a duração total. Abaixo do cabeçalho, **Trace Breakdown** mostra a proporção do tempo de execução de cada serviço.

Quatro visualizações mostram os mesmos spans de formas diferentes:

| Visualização | O que mostra |
|---|---|
| **Waterfall** | Cada span em um eixo de tempo, aninhado sob o span que o chamou. |
| **Timeline** | Um flame graph dos spans. Uma barra mais larga levou mais tempo. |
| **Services** | Uma lista dos spans e dos serviços deles. |
| **Map** | Os serviços deste trace e as chamadas entre eles. |

Se você der zoom em uma parte do trace, clique em **Reset Zoom** para ver o trace inteiro de novo.

Clique em um span para ver os detalhes e atributos dele.

{#Logs-in-a-Trace}
## Logs em um trace

O monoscope liga os logs aos spans pelo ID do trace e pelo ID do span. Se a sua biblioteca de logs adiciona o contexto de trace a cada linha de log, esses logs aparecem ao lado do span que os escreveu. Se os logs e os spans não se ligam, a [rotina](/docs/ai/routines/) **Trace correlation audit** pode encontrar os serviços que não enviam o contexto de trace.
