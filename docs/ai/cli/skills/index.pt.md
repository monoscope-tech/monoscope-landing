---
sourceHash: a72b268b947ec035cb75d5368ac3a60ce32a2ab4
title: Skills para o Claude Code
---

{#Claude-Code-Skills}
# Skills para o Claude Code

Cinco skills prontas para usar que transformam pedidos em linguagem natural em
chamadas bem formadas da CLI. Uma
[skill](https://docs.claude.com/en/docs/claude-code/skills) é um pacote
nomeado de instruções com acesso ao shell, que o Claude Code carrega sob
demanda: quando o seu pedido corresponde à descrição da skill, o Claude
aplica o roteiro dela.

```=html
<div class="callout">
  <i class="fa-solid fa-lightbulb"></i>
  <p>As skills são <strong>wrappers finos</strong> em volta da CLI <code>monoscope</code>: nenhuma API key separada, nenhum runtime extra. Se a CLI funciona, as skills funcionam. Prefere conectar as ferramentas pela rede? Use o <a href="/docs/ai/mcp/">servidor MCP</a>.</p>
</div>
```

{#Available-skills}
## Skills disponíveis

| Skill | É ativada por | O que faz |
|---|---|---|
| **investigate** | "investigue os erros 500", "dê uma olhada nos erros do payment-api", "o que aconteceu às 10:34?" | Roda a cadeia descobrir → buscar → contexto → triagem. Usa `facets` para encontrar serviços e valores, `logs search` para aprofundar e `events context --summary` para trazer a janela ao redor. |
| **triage** | "faça uma varredura de plantão", "dê ack nas issues barulhentas de X", "limpe a fila de alertas" | Revisa issues abertas, padrões de log e monitores. Reconhece, arquiva, silencia ou resolve com a granularidade certa. |
| **manage** | "me avise quando os erros do checkout passarem de 50", "crie um dashboard para o serviço de pagamentos", "adicione um widget" | Cria e altera monitores e dashboards como código com a CLI, para que você possa mantê-los no controle de versão. |
| **instrument** | "adicione tracing a este app", "envie meus logs para o monoscope", "configure o OpenTelemetry" | Adiciona o OpenTelemetry à sua aplicação e configura o exporter para enviar traces, logs e métricas ao monoscope. |
| **kql-reference** | Sempre que outra skill precisa escrever KQL | Referência de operadores e funções do dialeto KQL do monoscope (também disponível neste site como a [referência da linguagem de consulta](/docs/dashboard/dashboard-pages/query-language/)). Raramente é chamada diretamente: as outras skills a usam para montar consultas. |

As skills são open source e ficam em
[github.com/monoscope-tech/skills](https://github.com/monoscope-tech/skills).

{#Install}
## Instalação

{#Claude-Code}
### Claude Code

```sh
# Add the marketplace once
claude plugin marketplace add monoscope-tech/skills

# Install
claude plugin install monoscope-skills@monoscope-skills
```

Reinicie o Claude Code. As skills são ativadas automaticamente quando fazem sentido, sem
precisar chamá-las explicitamente.

{#Cursor-Cline-Copilot-and-other-agents}
### Cursor, Cline, Copilot e outros agentes

```sh
npx skills add monoscope-tech/skills
```

Isso coloca os arquivos das skills no diretório `.claude/skills/` do seu projeto
(ou equivalente), para que qualquer ferramenta que leia esse formato os encontre.

{#Prerequisites}
## Pré-requisitos

As skills pressupõem que o binário `monoscope` está no seu `PATH` e que você está
autenticado:

```sh
curl https://monoscopehq.com/install.sh | sh
export MONOSCOPE_API_KEY=<your-api-key>
export MONOSCOPE_PROJECT=<your-project-uuid>
monoscope auth status   # should report authenticated
```

Na primeira vez que uma skill roda, ela lê essas variáveis de ambiente (ou recorre a
`~/.config/monoscope/config.yaml` e `~/.config/monoscope/tokens.json`).

{#Usage-examples}
## Exemplos de uso

{#Investigate}
### Investigate

```
> Investigate the 500 errors in checkout-api over the last hour.

[Claude runs:]
  monoscope facets resource.service.name --top 5
  monoscope logs search 'attributes.http.response.status_code == 500' \
    --service checkout-api --since 1h --first --id-only
  monoscope events get <id>
  monoscope events context --at <timestamp> --window 5m --summary

[Then summarises:]
  - 47 errors in the last hour, all from checkout-api
  - Started at 10:34 after the deploy at 10:32 (correlated trace IDs span
    payments and inventory)
  - Likely cause: connection pool exhaustion in payments — 3 traces show
    `attributes.db.client.connections.usage` jumping from 12 → 100
```

{#Triage}
### Triage

```
> Do an on-call sweep for the past day.

[Claude runs:]
  monoscope issues list --status open
  monoscope log-patterns list --per-page 30
  monoscope monitors list

[Then bulk-acks the noisy ones, flags the surprising ones for review,
 and produces a summary the team can paste into Slack.]
```

{#Custom-skill}
### Skill personalizada

As skills incluídas são um ponto de partida. Você pode escrever as suas: elas são
arquivos markdown com uma `description` no frontmatter, que o Claude usa para
fazer a correspondência. Veja os [exemplos de SKILL.md](https://github.com/monoscope-tech/skills/tree/master/skills)
para conhecer o formato.

{#Pointing-at-a-self-hosted-server}
## Apontando para um servidor self-hosted

Defina `MONOSCOPE_API_URL`:

```sh
export MONOSCOPE_API_URL=http://monoscope.internal:8080
```

As skills herdam as variáveis de ambiente, então os mesmos fluxos de investigate/triage rodam
sem mudanças na sua instância privada.

{#See-also}
## Veja também

- [Pipelines agênticos](/docs/ai/cli/agentic/): o contrato de envelopes JSON em que as skills se apoiam.
- [Referência de comandos](/docs/ai/cli/commands/): todos os comandos que as skills podem chamar.
- [Servidor MCP](/docs/ai/mcp/): conecte qualquer agente pela rede em vez de usar a CLI local.
