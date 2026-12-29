---
sourceHash: aedb662a68ab2eb0bee172a9d33a761c48f85c18
title: Revisões de impacto em produção
ogTitle: Revise pull requests com evidências de produção
---

{#Production-Impact-Reviews}
# Revisões de impacto em produção

Uma revisão de impacto em produção liga um pull request aos serviços que ele altera. O monoscope lê o diff e a telemetria de produção e depois reporta riscos concretos de confiabilidade, performance e observabilidade. Quando uma mudança precisa de demonstração, ele também pode [registrar o comportamento nas duas versões](/docs/ai/proofs/).

Por exemplo, um pull request adiciona novas tentativas à captura de pagamentos. Uma revisão pode inspecionar o tráfego recente com timeout e identificar uma nova tentativa que muda a chave de idempotência. As observações de produção mostram com que frequência a condição relevante acontece. Uma prova local pode mostrar o que o código proposto faz nessa condição.

A revisão não pressupõe que o código proposto já esteja em produção. A telemetria ausente aparece como uma lacuna de cobertura.

{#Before-You-Start}
## Antes de começar

Você precisa de:

- Um projeto com telemetria de um serviço nomeado, como `checkout-api`.
- Um repositório no **GitHub.com**, conectado pelo **GitHub App**.
- Um mapeamento de serviço entre esse repositório e o nome do serviço na sua telemetria.
- Uma rotina **Production impact review** ativa.
- Permissão de editor no projeto para mudar as configurações de revisão ou rodar uma revisão de novo.

Conexões por token e outros hosts Git podem fornecer contexto do código-fonte e sincronização de configuração. As revisões automáticas de pull requests exigem, por enquanto, a conexão pelo App do GitHub.com.

{#Connect-a-Repository}
## Conecte um repositório

1. Abra **Repositories** na barra lateral.
2. Conecte a conta do GitHub App e selecione o repositório.
3. Abra o repositório e vincule os serviços nomeados que ele gera.
4. Em cada mapeamento, use o nome de serviço que a sua aplicação emite como `resource.service.name`.
5. Em um monorepo, mapeie cada serviço para os caminhos do código-fonte dele.

Abra o **Explorer** para confirmar que o serviço tem dados recentes:

```kql
resource.service.name == "checkout-api"
| summarize events = count() by bin(timestamp, 1d)
```

Selecione um intervalo de sete dias. Troque `checkout-api` pelo nome do seu serviço. Se nenhuma linha aparecer, corrija o nome do serviço ou a [integração](/docs/sdks/troubleshooting/) antes de contar com a cobertura da revisão.

{#Enable-Reviews}
## Ative as revisões

1. Abra o painel **Production impact reviews** do repositório.
2. Selecione **Review pull requests**.
3. Selecione **Production evidence in GitHub**.
4. Clique em **Save review settings**.
5. Abra **Manage review routine and runs**.
6. Ative ou retome a rotina **Production impact review**.

A configuração do repositório define quais pull requests disparam uma revisão:

| Configuração | Comportamento |
|---|---|
| **Ready pull requests** | Revisa pull requests abertos que não são rascunho. É o padrão. |
| **Drafts and ready pull requests** | Inclui pull requests em rascunho. |
| **Only when asked** | Espera um pedido explícito em um comentário do pull request. |

Com as revisões automáticas ativadas, novos commits disparam uma revisão da nova versão do código. Uma versão mais nova substitui uma execução anterior. O histórico de revisões identifica o commit que cada resultado cobre.

{#Request-a-Review-in-GitHub}
## Peça uma revisão no GitHub

Adicione um comentário ao pull request:

```text
@monoscope review
```

Para pedir uma demonstração gravada, use:

```text
@monoscope prove it, check the second retry after a timeout
```

`@monoscope test` também pede uma prova. Adicione um foco na mesma linha para direcionar a investigação. Os pedidos funcionam em todos os modos de disparo, inclusive **Only when asked**. Quem comenta precisa ser owner, membro ou colaborador do repositório. Comentários de bots não disparam revisões.

Um pedido de prova pede uma gravação ou uma explicação de qualquer comportamento não verificado. Ele não garante uma prova bem-sucedida.

{#Read-the-Result}
## Leia o resultado

Abra **Review history** no repositório ou leia o comentário no pull request.

| Parte | Como usar |
|---|---|
| **Claims and recordings** | Compare o comportamento descrito no pull request com o resultado gravado. Veja [Provas](/docs/ai/proofs/). |
| **Merge risk** | Leia a avaliação de alinhamento, impacto, verificação, custo de rollback e detecção de erros. A nota geral combina essas dimensões. |
| **Worth checking in production** | Inspecione cada achado em linhas alteradas, o mecanismo, a evidência de telemetria e a próxima verificação. |
| **Coverage gaps** | Identifique telemetria ausente, consultas indisponíveis ou comportamentos que a revisão não conseguiu verificar. |
| **Revision and time window** | Confirme que o commit revisado e o período de produção correspondem à sua investigação. |

A evidência de produção inicial cobre os sete dias anteriores. Volume de tráfego, sozinho, não prova um defeito. Um achado liga o código alterado a um mecanismo de falha e à telemetria relevante.

Uma revisão sem achados ainda pode ter cobertura desconhecida. Leia a seção de cobertura antes de tomar o resultado como garantia.

{#Choose-What-Appears-in-GitHub}
## Escolha o que aparece no GitHub

**Production evidence in GitHub** tem duas opções:

- **Links only**, o padrão, coloca links para as evidências no monoscope.
- **Aggregates and links** também inclui contagens de produção e o período de observação no comentário do GitHub.

Escolha a opção pensando em todas as pessoas que podem ler o repositório. As gravações de prova mostram os comandos, a saída ou o estado da aplicação exercitados durante a revisão. Use fixtures sintéticas nas receitas de prova.

As execuções de revisão e de prova usam recursos de IA medidos. Veja os [preços](/pricing/) e a visão de uso em **Repositories**.

{#Troubleshooting}
## Solução de problemas

| Sintoma | O que verificar |
|---|---|
| **Link a named service** | Adicione um mapeamento de serviço e confirme que o nome corresponde à telemetria recebida. |
| **Link source context through the GitHub App** | Uma conexão por token, sozinha, não ativa as revisões automáticas. Conecte o repositório pelo App. |
| **Activate or resume the routine** | Abra a rotina vinculada e ative-a. As configurações de disparo do repositório não substituem a ativação da rotina. |
| **Automatic reviews are unavailable** | Peça ao administrador do monoscope que conclua a configuração do worker de revisão ou do GitHub App indicada no painel. |
| Nenhuma revisão automática em um rascunho | Selecione **Drafts and ready pull requests** ou peça uma revisão com um comentário. |
| Uma execução foi substituída | Leia a execução do commit mais recente. |
| Revisão incompleta ou com falha | Leia a mensagem de falha. Depois de corrigir a causa, use **Rerun review** na versão mais recente. |
| Cobertura de produção desconhecida | Confirme que os serviços mapeados emitem os campos relevantes dentro da janela de observação. Uma consulta indisponível não é o mesmo que zero resultados. |

Para configurar o repositório e o contexto do código-fonte, veja [AI SRE](/docs/ai/ai-sre/#Connect-Your-Code). Para uma demonstração repetível de uma mudança, escreva uma [receita de prova](/docs/ai/proofs/).
