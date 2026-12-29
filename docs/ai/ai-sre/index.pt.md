---
sourceHash: a4fcad75e38967e61048eef4b9f564c04a48014f
title: AI SRE
ogTitle: AI SRE - Investigue incidentes com a IA do monoscope
---

{#AI-SRE}
# AI SRE

A IA do monoscope investiga o seu projeto por você. Faça uma pergunta em linguagem natural. Ela roda consultas nos seus logs, traces e métricas, lê suas issues, monitores e dashboards e responde com as evidências: as consultas que rodou, os gráficos e os eventos que sustentam cada afirmação.

```=html
{% render "docs/components/shot", name: "ai-chat", alt: "Uma conversa de investigação da IA com conclusões para cada serviço, um gráfico de erros por serviço e as chamadas de ferramentas que a IA fez" %}
```

{#Start-an-Investigation}
## Inicie uma investigação

Você pode chamar a IA do monoscope de vários lugares:

- Visão **Agents** da barra lateral: clique em **New chat** e digite uma pergunta, por exemplo `Why did checkout errors go up after 14:00?`.
- **Issues**: na página de uma issue, clique em **Investigate** para perguntar sobre ela, ou em **Plan a fix** para receber um plano de correção passo a passo. Veja [Issues](/docs/dashboard/dashboard-pages/issues/#Investigate-with-AI).
- **Explorer**: digite um pedido na caixa **Ask AI**. A IA escreve a consulta para você. Veja [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/#Write-a-Query).
- **Paleta de comandos**: pressione `⌘K` e digite uma pergunta.
- **Slack, Discord e WhatsApp**: pergunte ao app do monoscope em um canal. Conecte-o antes na página [Integrações](/docs/dashboard/settings-pages/integrations/).

Cada investigação fica salva como uma conversa. Abra **Conversations** na visão **Agents** para vê-las, agrupadas em **Today**, **This week** e **Older**.

{#What-the-AI-Can-Do}
## O que a IA pode fazer

A IA usa os mesmos dados que você vê no app:

- Rodar consultas em logs, spans e métricas e desenhar gráficos dos resultados.
- Ler issues, monitores, dashboards, endpoints, padrões de log e incidentes.
- Ler os deploys recentes, para comparar o comportamento antes e depois de uma release.
- Ler o seu código, se você conectar um repositório (veja abaixo).
- Publicar resultados no Slack.

Expanda **tool calls** abaixo de uma resposta para ver cada consulta que a IA rodou. Use a resposta como ponto de partida e confira as evidências antes de agir com base nela.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>O uso da IA é medido e cobrado pela tarifa do seu projeto. Veja os <a href="/pricing/">preços</a>.</p>
</div>
```

{#Turn-a-Question-into-a-Routine}
## Transforme uma pergunta em rotina

Se você faz a mesma pergunta todo dia, agende-a. Clique em **Schedule** no topo de uma conversa ou selecione **Make daily routine**. A IA passa a rodar o prompt em um agendamento e publica o resultado. Veja [Rotinas](/docs/ai/routines/).

{#Connect-Your-Code}
## Conecte o seu código

Abra **Repositories** na barra lateral para conectar os repositórios por trás dos seus serviços. Você pode conectar o GitHub com o GitHub App, ou GitHub, GitLab, Bitbucket e Gitea com um token de acesso. Depois, vincule cada serviço ao seu repositório.

Com um repositório conectado:

- **Contexto do código-fonte**: a IA e a página da issue leem o código com falha a partir dos caminhos de um stack trace.
- **[Revisões de impacto em produção](/docs/ai/impact-reviews/)**: o monoscope revisa o código alterado com evidências de produção dos serviços mapeados. Ative a conexão com o GitHub App e a rotina de revisão. As [provas](/docs/ai/proofs/) podem registrar o comportamento nas duas versões.
- **Sincronização de configuração**: os dashboards podem ser mantidos como arquivos YAML no repositório. Veja [Dashboards como código](/docs/dashboard/dashboard-pages/dashboard/#Dashboards-as-Code).

{#Use-the-AI-from-Your-Coding-Agent}
## Use a IA a partir do seu agente de código

Para dar ao Claude Code, ao Cursor ou a outro agente de código o mesmo acesso à sua telemetria, use a [CLI e as skills](/docs/ai/cli/) ou o [servidor MCP](/docs/ai/mcp/).
