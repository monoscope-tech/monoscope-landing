---
sourceHash: 30d03895f09d60f48ef88315149e0ff0f9d156a3
title: LLM e agentes
ogTitle: Acompanhe conversas de agentes, teste mudanças e gerencie prompts
---

{#LLM-and-Agents}
# LLM e agentes

Abra **LLM & Agents** para inspecionar as chamadas de modelo e o uso de ferramentas ao longo de uma conversa de agente. O monoscope agrupa a telemetria GenAI compatível em conversas e mostra transcrições, custo, tokens e o que deu errado.

Primeiro, [instrumente a sua aplicação](/docs/sdks/llm-observability/). O guia de configuração cobre os frameworks suportados, os identificadores de conversa e as opções de captura de conteúdo.

{#How-the-Features-Fit-Together}
## Como as funcionalidades se encaixam

Este exemplo acompanha uma resposta errada, da conversa de um cliente até a correção:

```=html
{% render "docs/components/llm-loop" %}
```

A página tem uma aba para cada coisa em que você trabalha:

| Quando você pergunta | Abra |
|---|---|
| O que o agente disse e fez, e quanto custou? | [**Conversations**](#Find-a-Conversation) |
| O que as pessoas mais pedem? | **Conversations**, depois [**By topic**](#Group-Conversations-by-Topic) |
| Onde deu errado, e qual a qualidade das respostas? | [**Evals**](#Check-Conversations-with-Evals) |
| Quais perguntas o agente sempre precisa acertar? | [**Datasets**](#Save-Test-Cases-in-a-Dataset) |
| A minha mudança é melhor do que o que roda hoje? | **Datasets**, depois [**Experiments**](#Compare-Changes-with-an-Experiment) |
| Qual prompt está no ar, e como ele está se saindo? | [**Prompts**](#Version-Your-Prompts) |

**Evals e experimentos são verificações diferentes.** Um eval analisa conversas que já aconteceram, com clientes reais. Um experimento roda os seus casos de teste salvos em uma nova versão antes que qualquer cliente a veja.

{#Find-a-Conversation}
## Encontre uma conversa

```=html
{% render "docs/components/shot", name: "llm-conversations", alt: "A aba Conversations com os totais, os gráficos de custo, os filtros e os evals que sinalizaram cada conversa" %}
```

A aba **Conversations** mostra os agentes, modelos, tempos, uso de tokens, custo e os evals que sinalizaram cada conversa. Selecione um intervalo de tempo e depois filtre por **Agent**, **Model** ou **Flag**. Use o campo de busca para restringir a lista.

Spans com um identificador de conversa em comum ficam juntos. Sem um identificador de conversa, o trace de um agente aparece como uma conversa própria. Mantenha os identificadores estáveis entre os turnos.

Uma conversa sem o texto do prompt capturado pode usar a primeira chamada de ferramenta ou o nome do agente como título. Uma conversa sem título não significa necessariamente que falta telemetria.

{#Group-Conversations-by-Topic}
### Agrupe conversas por tema

Mude **Conversations** para **By topic** para agrupar pedidos iniciais semelhantes. Abra um tema para ver as conversas dele e comparar erros, tokens e custo.

Um tema agrupa pedidos relacionados. Ele não comprova que todas as conversas têm o mesmo resultado ou a mesma causa raiz.

{#Inspect-a-Conversation}
## Inspecione uma conversa

```=html
{% render "docs/components/shot", name: "llm-conversation", alt: "Uma conversa com a linha do tempo das chamadas de modelo e de ferramentas, e o custo de cada etapa" %}
```

Abra uma linha para ler a transcrição e a linha do tempo. O detalhe mostra:

- **Cost:** o total das chamadas de modelo com preço, com a contagem das chamadas sem preço.
- **Tokens:** contagens de entrada, de saída e de cache, quando disponíveis.
- **Model calls:** o número de chamadas de inferência e a latência delas.
- **Tool calls:** uso de ferramentas, duração e falhas.
- **Evals:** o que sinalizou a conversa e por quê, e todos os outros resultados.

Use **Open trace** para inspecionar os spans HTTP, de banco de dados e de fila relacionados. Use **Spans in Explorer** para ver a telemetria subjacente. **Ask AI** inicia uma investigação com a conversa como contexto.

{#Read-Cost-and-Token-Totals}
## Leia os totais de custo e de tokens

Um custo reportado pelo SDK tem precedência. Caso contrário, o monoscope pode estimar o custo a partir dos preços dos modelos e do uso de tokens registrado, incluindo as contagens de cache disponíveis.

Uma chamada sem preço não tem custo reportado ou estimado utilizável. Um total parcial não representa a fatura completa do provedor. Confirme que a instrumentação registra os campos de modelo e de uso antes de comparar custos.

Para um gráfico por serviço ou por modelo, clique em **LLM calls** ou **Dashboard** no topo da página, ou use a [linguagem de consulta](/docs/dashboard/dashboard-pages/query-language/). Por exemplo:

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

Esta consulta conta apenas as chamadas com um atributo de custo. Mantenha o intervalo de tempo igual ao da lista de conversas.

{#Check-Conversations-with-Evals}
## Verifique conversas com evals

Um eval é uma pergunta, feita a cada conversa. "Alguma ferramenta falhou?" é um eval. "A resposta seguiu a nossa política de reembolso?" também.

```=html
{% render "docs/components/shot", name: "llm-evals", alt: "A aba Evals com a taxa de aprovação, as conversas sinalizadas e o número de resultados de cada eval" %}
```

Um eval pode passar, falhar ou dar um número ou um rótulo. Um eval que falha **sinaliza** a sua conversa. Clique em um eval para abrir as conversas que ele sinalizou. Um número ou um rótulo nunca sinaliza uma conversa, porque só você sabe quais valores são bons.

O rótulo ao lado de cada nome mostra quem responde à pergunta:

| Origem | Use para |
|---|---|
| **Built-in** | Falhas técnicas. Esses evals estão sempre ativos. |
| **Model** | Comportamentos que exigem julgamento. Você os descreve, e um modelo verifica cada conversa. |
| **Code** | Verificações que o seu próprio código já faz. |
| **People** | A sua própria opinião, com **Good** ou **Bad**. |

{#Built-in-Evals}
### Evals prontos

| Eval | Sinaliza uma conversa quando |
|---|---|
| **Tool error** | Uma chamada de ferramenta falhou. |
| **Model error** | Uma chamada de modelo falhou. |
| **Truncated** | Uma resposta parou no limite de tokens de saída. |
| **Filtered** | Um filtro de conteúdo recusou ou cortou uma resposta. |
| **Repeated tool call** | A mesma ferramenta rodou com os mesmos argumentos pelo menos três vezes. |
| **Context ≥80%** | Uma chamada usou pelo menos 80% da janela de contexto do modelo. |

Leia as chamadas individuais antes de mudar qualquer coisa. Chamadas repetidas podem ser intencionais, e o truncamento pode depender do limite de saída solicitado.

{#Describe-an-Eval-for-a-Model}
### Descreva um eval para um modelo

1. Abra **Evals** e expanda **New eval**.
2. Escolha um exemplo, ou informe um **Name** e uma descrição sua.
3. Escolha quando sinalizar uma conversa:
   - **Happens** é para um problema, como "O usuário repete um pedido, diz que a resposta está errada ou desiste."
   - **Is not true** é para um requisito, como "A resposta segue a nossa política de reembolso."
4. Clique em **Create eval**.

O monoscope verifica primeiro as conversas de hoje e depois as novas, a cada hora. Para verificar antes, clique em **Run now**. Cada conversa é verificada uma vez, depois de ficar 10 minutos sem atividade, para que o agente tenha tempo de terminar. Quando o modelo não tem certeza, a conversa não é sinalizada.

Cada resultado de um modelo, do seu código ou de uma pessoa conta como um evento do seu plano. Os evals prontos não contam.

Um modelo só consegue ler o que a sua instrumentação captura. Abra algumas conversas sinalizadas e confirme que você concorda com o resultado.

{#Rate-a-Conversation-Yourself}
### Avalie uma conversa você mesmo

Abra uma conversa e clique em **Good** ou **Bad**. Você pode adicionar o motivo. Se avaliar de novo, a nova avaliação substitui a anterior.

{#Send-Results-from-Your-Own-Code}
### Envie resultados do seu próprio código

Envie um evento de log OpenTelemetry chamado `gen_ai.evaluation.result` com estes atributos:

| Atributo | Valor |
|---|---|
| `gen_ai.evaluation.name` | O nome do eval. |
| `gen_ai.evaluation.score.label` | `pass` ou `fail`, ou uma categoria sua. |
| `gen_ai.evaluation.score.value` | Um número, se o eval der um. |
| `gen_ai.evaluation.explanation` | O motivo, mostrado com o resultado. |
| `gen_ai.conversation.id` | A conversa à qual ele pertence. |

{#Get-an-Alert-When-an-Eval-Fails}
### Receba um alerta quando um eval falhar

1. Abra **Evals** e clique em um eval para ver as conversas que ele sinalizou.
2. Clique em **Create alert**. A consulta já vem preenchida.
3. Escolha quem notificar e salve o monitor.

Há alerta para evals de um modelo, do seu código ou de pessoas. Os evals **Tool error** e **Model error** também têm. Os outros evals prontos não têm alerta. Veja [Monitores](/docs/dashboard/dashboard-pages/monitors/) para as opções de alerta.

{#Save-Test-Cases-in-a-Dataset}
## Salve casos de teste em um dataset

Um dataset é uma lista de perguntas com as respostas que você espera. Comece um a partir de conversas reais, principalmente as que deram errado.

1. Abra uma conversa e expanda **Save as test case**.
2. Confira a pergunta e corrija a resposta esperada.
3. Escolha um dataset, ou dê nome a um novo, e salve.

```=html
{% render "docs/components/shot", name: "llm-dataset", alt: "O dataset refund-policy com seis perguntas e respostas esperadas, e dois experimentos que aprovaram 67% e 100% delas" %}
```

A aba **Datasets** mostra o último resultado de cada dataset e a mudança em relação à execução anterior. Ela também lista um dataset que existe só no seu código, se você o rodou nos últimos 30 dias.

Um dataset comporta até 1.000 casos. Salvar a mesma pergunta de novo substitui a resposta esperada. O seu código pode ler os casos pela [API](/docs/api-reference/), ou você pode clicar em **Download JSON**.

{#Compare-Changes-with-an-Experiment}
## Compare mudanças com um experimento

Um experimento é uma execução de um dataset pelo seu agente. Rode um antes de mudar um prompt, um modelo ou uma ferramenta.

1. Abra o dataset e expanda **Test your agent**.
2. Copie o comando de **Command line**. Ele testa um agente escrito em qualquer linguagem, em uma URL ou como um comando, e `--judge` faz um modelo verificar cada resposta. Veja [todas as opções](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset).
3. Para mudar como o teste funciona, copie o script **Python** ou **TypeScript**, ou escolha **Other language** e cole o prompt no seu assistente de código. Chame o seu agente em `my_agent` e diga em `passes` quando uma resposta está certa. O script precisa de uma API key com **Full access**, porque lê o dataset e envia o resultado.
4. Rode-o e depois abra o resultado a partir do dataset, ou mude **Datasets** para **Experiments** para ver todas as execuções.

Respostas esperadas costumam descrever uma resposta certa, como "Informa um valor de frete", então comparar por igualdade exata reprova boas respostas. Verifique o que importa, ou pergunte a um modelo.

```=html
{% render "docs/components/shot", name: "llm-experiment", alt: "Um experimento com o prompt v3 comparado ao prompt v2: dois casos melhoraram, e a verificação de política subiu de 67% para 100%" %}
```

O monoscope compara a execução com a anterior no mesmo dataset. Os casos que pioraram aparecem primeiro. Para comparar com outra execução, use **Compare with**. A mudança em um número aparece como diferença, porque um número maior nem sempre é melhor.

O seu código roda o experimento e envia o resultado como spans OpenTelemetry, então funciona com qualquer linguagem ou biblioteca de avaliação:

| Span | Atributos |
|---|---|
| A execução | `gen_ai.operation.name` definido como `experiment`, `name`, `dataset_name`, `n_cases`, `assertion_pass_rate` |
| Cada caso, como span filho | `case_name`, `inputs`, `expected_output`, `output`, `assertions` |

`assertions` é JSON, como `{"follows policy": {"value": true}}`.

{#Version-Your-Prompts}
## Versione os seus prompts

Mantenha um prompt no monoscope para mudá-lo sem deploy e ver como cada versão se sai.

1. Abra **Prompts** e crie um prompt. A primeira versão entra no ar.
2. Salve cada mudança como uma nova versão. Uma versão salva nunca muda.
3. Clique em **Make live** quando uma versão estiver pronta. Para voltar, coloque a versão antiga no ar de novo.

```=html
{% render "docs/components/shot", name: "llm-prompt", alt: "O prompt support-agent com a versão 2 no ar, e chamadas, latência, custo e falhas de cada versão" %}
```

Expanda **Use it in your code** para ver a requisição que busca a versão no ar. A sua aplicação preenche as variáveis.

Para ver chamadas, latência, custo e falhas de cada versão, defina `gen_ai.prompt.name` e `gen_ai.prompt.version` nos spans das suas chamadas de modelo.

{#Missing-Content-or-Calls}
## Conteúdo ou chamadas ausentes

- Se nenhuma conversa aparecer, amplie o intervalo de tempo e confira os filtros de serviço.
- Se as chamadas aparecerem sem transcrição, ative a opção de captura de conteúdo da instrumentação, onde houver suporte.
- Se os turnos se dividirem em conversas separadas, confira o identificador de conversa em cada span.
- Se o custo estiver ausente, confira os nomes dos modelos, o uso de tokens e os atributos de custo reportado.

Veja [Instrumentação de LLM](/docs/sdks/llm-observability/) e [solução de problemas de integração](/docs/sdks/troubleshooting/) para os detalhes de configuração.
