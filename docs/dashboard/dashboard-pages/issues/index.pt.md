---
sourceHash: f7728a98d5b12226a5183ed92cd63210bc73f151
title: Issues
ogTitle: Issues - Erros, mudanças de API e alertas em uma única caixa de entrada
---

{#Issues}
# Issues

Uma issue é algo no seu projeto que precisa da atenção de uma pessoa: um erro novo, uma mudança em uma API, um monitor que disparou ou um novo padrão de log. O monoscope agrupa os eventos correspondentes em uma única issue, então 10.000 cópias do mesmo erro viram uma issue com uma contagem, e não 10.000 alertas. Abra **Issues** na barra lateral.

```=html
{% render "docs/components/shot", name: "issues", alt: "A lista de issues com erros, padrões de log e mudanças de API, cada uma com um serviço, uma contagem e quando foi vista pela última vez" %}
```

{#Issue-Types}
## Tipos de issue

Use os chips acima da lista para mostrar um tipo por vez.

| Tipo | O que abre uma issue |
|---|---|
| **Errors** | Uma exceção em tempo de execução que o monoscope ainda não tinha visto, vinda de um SDK de backend ou de navegador. |
| **Alerts** | Um [monitor](/docs/dashboard/dashboard-pages/monitors/) que passou do limite, um check de uptime que falhou ou um cron job que não rodou. |
| **Log patterns** | Um novo padrão de log, ou um padrão conhecido cuja taxa mudou muito. |
| **API changes** | Um novo endpoint, ou campos adicionados, removidos ou alterados em uma requisição ou resposta. |
| **Feedback** | Feedback que os seus usuários enviaram pelo seu app. |

A aba **Synthetic** guarda erros vistos apenas em navegadores automatizados, como testes end-to-end e bots. Eles ficam fora das outras abas até que um usuário real encontre o erro.

Issues de frontend, como rage clicks, vêm do [SDK de navegador](/docs/sdks/Javascript/browser/).

{#Triage-the-List}
## Faça a triagem da lista

As issues novas chegam em **Inbox**. Mova cada uma para a aba adequada:

- **Acknowledge** move a issue para **Acknowledged**. Use quando alguém estiver trabalhando nela. Você pode marcar como reconhecida por um tempo determinado.
- **Archive** move a issue para **Archived**. Você pode arquivar por um tempo determinado, ou **Until it escalates**, para que a issue volte se piorar.
- **Resolve** fecha a issue. Se o erro voltar, o monoscope avisa você de novo.
- **Mark as spam** move o ruído para **Spam**.

Selecione várias issues para agir em todas de uma vez. Para juntar duas issues que têm a mesma causa, selecione-as e clique em **Merge into oldest**. Para salvar um conjunto de filtros, clique em **Save view**.

{#Read-an-Issue}
## Leia uma issue

Clique em uma issue para abri-la. A página mostra o evento selecionado e o contexto em volta dele:

```=html
{% render "docs/components/shot", name: "issue-detail", alt: "Uma issue aberta com a mensagem de erro, o trace, as tags e o painel de análise da IA" %}
```

- **Highlights** e **Contexts**: o nível, a release, o usuário, o runtime e os IDs de trace.
- **Error details**: a mensagem de erro e o stack trace.
- **Tags**: os valores das tags do evento, com a proporção de eventos para cada valor.
- **Event grouping**: por que os eventos entram nesta issue. O monoscope cria uma impressão digital a partir do tipo de erro, da mensagem sem IDs e números, do serviço e do nome do span.
- **Trace** e **Logs**: o trace completo do evento selecionado e os logs escritos durante ele.
- **All events**: todos os eventos da issue.


{#Assign-Prioritize-and-Get-Notified}
## Atribua, priorize e receba notificações

- **Assignee**: a pessoa responsável pela issue.
- **Priority**: **Critical**, **Warning**, **Info** ou **Low**.
- **Notify**: com que frequência o monoscope avisa você de novo enquanto o erro continua acontecendo, de **Every 10 min** a **Every 24 hrs**. Selecione **Off** para parar essas notificações.
- **External links**: cole a URL de uma issue do GitHub, GitLab, Jira ou Linear para vincular a issue ao seu tracker.

Erros novos e endpoints novos são enviados aos seus [canais de notificação](/docs/dashboard/settings-pages/integrations/). Para ativar ou desativar esses alertas, abra **Settings** → **Project** e mude **Runtime error alerts** e **New endpoint alerts**.

{#Investigate-with-AI}
## Investigue com IA

O painel **AI analysis** na página da issue mostra a **Likely cause** quando o monoscope já analisou o erro. Dois botões iniciam uma investigação da IA a partir da issue:

- **Investigate** abre o painel da IA. Pergunte sobre a causa, o número de usuários afetados ou uma correção. A IA responde com base na telemetria desta issue.
- **Plan a fix** pede à IA um plano de correção passo a passo, com as mudanças de código e os arquivos e linhas do stack trace.

Se você conectar um repositório, a IA também pode ler o código. Veja [AI SRE](/docs/ai/ai-sre/).
