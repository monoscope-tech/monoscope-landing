---
sourceHash: c90bf691eebf045a1c24b69abba96d67e05c5c5f
title: Explorer
ogTitle: Explorer - Busque logs, spans e requisições
---

{#Explorer}
# Explorer

O Explorer é onde você busca cada log, span e requisição que os seus serviços enviam. Com o SDK de framework e a captura de body ativados, uma requisição HTTP pode incluir os headers e os bodies de requisição e resposta. Abra a requisição para inspecionar os dados capturados. Abra **Explorer** na barra lateral.

```=html
{% render "docs/components/shot", name: "log-explorer", alt: "O Explorer com uma barra de consulta, um gráfico de contagem de eventos, um gráfico de latência e uma lista de logs e spans" %}
```

O Explorer tem quatro abas no topo:

- **Events**: busque e crie gráficos de logs e spans. É o que esta página descreve.
- **Live Tail**: acompanhe novos logs e spans chegando à medida que são enviados. Você pode filtrar por serviço e ambiente e escolher **Logs**, **Spans** ou **Logs & spans**.
- **Metrics**: veja [Métricas e mapa de serviços](/docs/dashboard/dashboard-pages/metrics/).
- **Service Map**: veja [Métricas e mapa de serviços](/docs/dashboard/dashboard-pages/metrics/#Service-Map).

Use o seletor **All services** e o seletor de intervalo de tempo no canto superior direito para definir o escopo. Toda consulta, gráfico e facet da página usa esse escopo.

{#Write-a-Query}
## Escreva uma consulta

Digite uma consulta na barra de consulta e pressione **Enter**, ou clique no botão de busca. As consultas usam a [linguagem de consulta](/docs/dashboard/dashboard-pages/query-language/) do monoscope, um subconjunto do KQL:

```kql
resource.service.name == "checkout" and attributes.http.response.status_code >= 500
```

Para receitas completas de investigação, veja o [livro de receitas de consultas](/docs/dashboard/dashboard-pages/query-cookbook/).

Se você não sabe os nomes dos campos, escreva o que quer em linguagem natural na caixa **Ask AI**, por exemplo `errors from checkout in the last hour`. O monoscope preenche a consulta, o intervalo de tempo e a visualização para você.

A linha abaixo da barra de consulta oferece atalhos:

- Os chips **Try:** rodam consultas comuns, como **Show errors**, **Show 5xx responses** e **Show slow requests (>1s)**.
- **Query library** tem três abas. **Popular** lista as consultas que o seu time roda com frequência, **Saved** lista consultas nomeadas e **Recent** lista as suas últimas consultas.
- O botão de salvar ao lado da barra de consulta salva a consulta atual com um nome. As consultas salvas ficam visíveis para o seu time.
- O filtro de spans ao lado da barra de consulta seleciona **All spans**, **Root spans** ou **Service entry spans**.

{#Choose-a-Visualization}
## Escolha uma visualização

As abas abaixo da barra de consulta mudam como os resultados aparecem:

| Aba | O que mostra |
|---|---|
| **Logs** | A lista de eventos correspondentes, com um gráfico de contagem de eventos e um gráfico de latência acima dela. |
| **Bar**, **Line** | Um gráfico dos resultados da consulta ao longo do tempo. |
| **Patterns** | Mensagens de log semelhantes agrupadas em padrões, com uma contagem para cada. |
| **Sessions** | Sessões do navegador. Veja [Session replay](/docs/dashboard/dashboard-pages/session-replay/). |

Para ter uma série no gráfico para cada serviço, adicione uma etapa `summarize` à consulta:

```kql
level == "ERROR" | summarize count() by bin_auto(timestamp), resource.service.name
```

Selecione **Hide timeline** para esconder os gráficos. Selecione **Create monitor** para transformar a consulta atual em um [monitor](/docs/dashboard/dashboard-pages/monitors/).

{#Filter-with-Facets}
## Filtre com facets

O painel à esquerda lista os valores mais comuns dos campos úteis, com uma contagem para cada. Os grupos incluem **Common Filters** (serviço, nome da operação, nível de log, código de status), **HTTP**, **Database**, **Errors & Exceptions**, **User & Session** e **Resource**. Selecione um valor para adicioná-lo à consulta.

Nos resultados, clique com o botão direito em um valor de campo para abrir mais ações: **Filter by**, **Exclude**, **Group by**, **Show patterns for**, **Add column for** e ações de cópia. Use **Options** acima da lista para mudar as colunas, e **Tree** ou **List** para mostrar os spans aninhados sob os pais ou como uma lista simples.

{#Inspect-an-Event}
## Inspecione um evento

Clique em uma linha para abrir o evento. Em uma requisição HTTP, as abas mostram a requisição e a resposta completas:

```=html
{% render "docs/components/shot", name: "log-explorer-request", alt: "Uma requisição aberta no Explorer com abas de atributos, headers, body da requisição e body da resposta" %}
```

- **Attributes**, **Headers** e **Params**: os atributos do OpenTelemetry, os headers HTTP e os parâmetros de consulta.
- **Req Body** e **Res Body**: os bodies da requisição e da resposta.
- **Stack trace**: aparece quando o evento tem uma exceção.
- **Raw data**: o evento em JSON.

Os botões no cabeçalho do evento fazem o seguinte:

- **View trace** abre o trace completo. Veja [Traces](/docs/dashboard/dashboard-pages/traces/).
- **Copy as curl** copia um comando `curl` que envia a mesma requisição de novo.
- **Share link** cria um link que qualquer pessoa pode abrir sem uma conta no monoscope. O link expira depois de 48 horas.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os bodies de requisição e resposta só são mantidos se o seu SDK os enviar. Para remover campos sensíveis antes que eles saiam dos seus servidores, configure o mascaramento no seu SDK. Veja os <a href="/docs/sdks/">guias de SDK</a>.</p>
</div>
```
