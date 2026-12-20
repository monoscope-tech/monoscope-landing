---
sourceHash: a274091ee7b2bfdbfceb2da33078ae82f0f5ecd4
title: LLM e agentes
ogTitle: Investigue conversas de agentes, custo e sinais
---

{#LLM-and-Agents}
# LLM e agentes

Abra **LLM & Agents** para inspecionar as chamadas de modelo e o uso de ferramentas ao longo de uma conversa de agente. O monoscope agrupa a telemetria GenAI compatível em conversas e mostra transcrições, custo, tokens e sinais de falha.

Primeiro, [instrumente a sua aplicação](/docs/sdks/llm-observability/). O guia de configuração cobre os frameworks suportados, os identificadores de conversa e as opções de captura de conteúdo.

{#Find-a-Conversation}
## Encontre uma conversa

A aba **Conversations** mostra os agentes, modelos, tempos, uso de tokens, custo e sinais de cada conversa. Selecione um intervalo de tempo e depois filtre por **Agent**, **Model** ou **Signal**. Use o campo de busca para restringir a lista.

Spans com um identificador de conversa em comum ficam juntos. Sem um identificador de conversa, o trace de um agente aparece como uma conversa própria. Mantenha os identificadores estáveis entre os turnos.

Uma conversa sem o texto do prompt capturado pode usar a primeira chamada de ferramenta ou o nome do agente como título. Uma conversa sem título não significa necessariamente que falta telemetria.

{#Inspect-a-Conversation}
## Inspecione uma conversa

Abra uma linha para ler a transcrição e a linha do tempo. O detalhe mostra:

- **Cost:** o total das chamadas de modelo com preço, com a contagem das chamadas sem preço.
- **Tokens:** contagens de entrada, de saída e de cache, quando disponíveis.
- **Model calls:** o número de chamadas de inferência e a latência delas.
- **Tool calls:** uso de ferramentas, duração e falhas.
- **Signals:** comportamento detectado ou avaliado, com a explicação.

Use **Open trace** para inspecionar os spans HTTP, de banco de dados e de fila relacionados. Use **Spans in Explorer** para ver a telemetria subjacente. **Ask AI** inicia uma investigação com a conversa como contexto.

{#Read-Cost-and-Token-Totals}
## Leia os totais de custo e de tokens

Um custo reportado pelo SDK tem precedência. Caso contrário, o monoscope pode estimar o custo a partir dos preços dos modelos e do uso de tokens registrado, incluindo as contagens de cache disponíveis.

Uma chamada sem preço não tem custo reportado ou estimado utilizável. Um total parcial não representa a fatura completa do provedor. Confirme que a instrumentação registra os campos de modelo e de uso antes de comparar custos.

Para um gráfico por serviço ou por modelo, abra **LLM calls** ou use a [linguagem de consulta](/docs/dashboard/dashboard-pages/query-language/). Por exemplo:

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

Esta consulta conta apenas as chamadas com um atributo de custo. Mantenha o intervalo de tempo igual ao da lista de conversas.

{#Built-in-Signals}
## Sinais prontos

A aba **Signals** inclui estas verificações prontas:

| Sinal | O que indica |
|---|---|
| **Tool error** | Uma chamada de ferramenta que falhou. |
| **Model error** | Uma chamada de modelo que falhou. |
| **Truncated** | Uma resposta parou no limite de tokens de saída. |
| **Filtered** | Uma resposta parou por causa da filtragem de conteúdo. |
| **Repeated tool call** | A mesma ferramenta rodou com os mesmos argumentos pelo menos três vezes. |
| **Context ≥80%** | Uma chamada usou pelo menos 80% da janela de contexto do modelo. |

Clique em um sinal para abrir as conversas correspondentes. Leia as chamadas individuais antes de decidir se o comportamento precisa de mudança. Chamadas repetidas podem ser intencionais, e o truncamento pode depender do limite de saída solicitado.

{#Create-a-Custom-Signal}
## Crie um sinal personalizado

Use um sinal personalizado para comportamentos que exigem interpretação, como um usuário repetindo um pedido depois de uma resposta incorreta.

1. Abra **Signals** e expanda **New signal**.
2. Informe um **Name**.
3. Descreva **What to look for** em termos observáveis.
4. Clique em **Create and judge today's conversations**.
5. Leia as conversas correspondentes e os motivos do avaliador.

Por exemplo:

```text
The user says the answer is wrong, repeats the same request after a failed response,
or abandons the task after the agent fails to complete it.
```

A tabela mostra **Matched**, **Match rate** e **Judged**. A taxa de correspondência usa as conversas avaliadas como denominador. Ela não significa que todas as conversas históricas foram avaliadas.

Use **Judge new conversations now** para pedir outra avaliação. As avaliações personalizadas dependem do conteúdo capturado e da interpretação do modelo. Confira os motivos antes de agir com base no resultado.

{#Group-Conversations-by-Topic}
## Agrupe conversas por tema

A aba **Topics** agrupa pedidos iniciais semelhantes. Abra um tema para inspecionar as conversas dele e comparar erros, tokens e custo.

Um tema agrupa pedidos relacionados. Ele não comprova que todas as conversas têm o mesmo resultado ou a mesma causa raiz.

{#Missing-Content-or-Calls}
## Conteúdo ou chamadas ausentes

- Se nenhuma conversa aparecer, amplie o intervalo de tempo e confira os filtros de serviço.
- Se as chamadas aparecerem sem transcrição, ative a opção de captura de conteúdo da instrumentação, onde houver suporte.
- Se os turnos se dividirem em conversas separadas, confira o identificador de conversa em cada span.
- Se o custo estiver ausente, confira os nomes dos modelos, o uso de tokens e os atributos de custo reportado.

Veja [Instrumentação de LLM](/docs/sdks/llm-observability/) e [solução de problemas de integração](/docs/sdks/troubleshooting/) para os detalhes de configuração.
