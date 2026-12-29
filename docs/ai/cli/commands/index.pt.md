---
sourceHash: 3ab2553a114be4a04dd9b2f70c7e3006f5bef567
title: Referência de comandos
---

{#Command-Reference}
# Referência de comandos

Um tour opinativo, agrupado por caso de uso. Todo comando aceita `--help`
com a lista completa de flags; a referência exaustiva fica no
[repositório do GitHub](https://github.com/monoscope-tech/monoscope/blob/master/docs/cli.md).

{#Global-flags}
## Flags globais

| Flag | Descrição |
|---|---|
| `--project/-p <name-or-uuid>` | Sobrescreve o projeto nesta execução. |
| `--json` | Emite JSON (forçado de qualquer forma quando o stdout vai para um pipe). |
| `--yaml` | Emite YAML. |
| `--table` | Força uma tabela formatada (sobrepõe a detecção automática pipe → JSON). |
| `--debug` | Imprime no stderr a URL de cada requisição enviada (também: `MONOSCOPE_DEBUG=1`). |

Precedência quando mais de uma está definida: `--json` > `--yaml` > `--table`.

{#Output-modes}
## Modos de saída

- **`table`**: padrão em um TTY. Renderizador com caracteres Unicode de desenho de caixas,
  cores por severidade, truncamento pela largura do terminal e uma indicação de paginação
  abaixo das listagens. Mantenha as cores ao usar pipe com `MONOSCOPE_FORCE_COLOR=1`.
- **`json`**: padrão quando o stdout é um pipe. Formatado e fácil de consumir por agentes.
- **`yaml`**: bom para configuração. Faz o caminho de ida e volta sem perdas pelo `apply` para monitores e dashboards.

{#Logs-traces-events}
## Logs, traces e eventos

`logs`, `traces` e `events` compartilham o mesmo armazenamento de eventos. `logs` e `traces`
são aliases de `events` com um filtro `--kind` já aplicado.

```sh
# Bare strings are auto-rewritten to body has "..." or summary has "..."
monoscope logs search POISON_ROW_DROPPED --since 24h

# Recent errors across all services (KQL)
monoscope events search 'errors == true' --since 1h

# Service + level shorthands compose with the positional KQL query.
# --service is repeatable; --level normalises to upper-case.
monoscope logs search --service checkout-api --service worker --level error --since 30m

# Free-text search inside the body
monoscope logs search 'body has "payment failed"' --since 1h

# Absolute time range
monoscope traces search --service auth \
  --from 2026-04-01T00:00:00Z --to 2026-04-02T00:00:00Z

# Pagination via cursor
CURSOR=$(monoscope events search "" --since 1h --limit 100 | jq -r .cursor)
monoscope events search "" --since 1h --limit 100 --cursor "$CURSOR"

# "Just give me one event id to chain"
monoscope logs search 'errors == true' --first --id-only

# Trace tree
monoscope traces get <trace-id> --tree

# Project specific fields out of a single event (no jq needed)
monoscope events get <event-id> --field body --field summary
monoscope events get <event-id> --show-body   # shorthand for the line above

# Live tail with optional grep
monoscope logs tail --service api --level error --grep timeout

# Context window around a timestamp, with per-trace summary for triage
monoscope events context --at 2026-04-15T10:34:22Z --window 10m --summary
```

Janelas longas de `--since` em `events search` / `logs search` são divididas automaticamente
em fatias de 1 hora (mude com `--chunk-hours <H>`, desative com `--no-chunk`)
e transmitidas como NDJSON. Erros de gateway (502/503/504, HTML do Cloudflare) viram
uma única linha com a dica "narrow `--since`" e uma nova tentativa com jitter.

Referência de operadores KQL: veja a [referência da linguagem de consulta](/docs/dashboard/dashboard-pages/query-language/) ou a
[skill kql-reference](https://github.com/monoscope-tech/skills/blob/master/skills/kql-reference/SKILL.md).
Use `==`/`!=` (não o `:` do Lucene) para igualdade, `and`/`or` para lógica e `has` para
busca de substring sem diferenciar maiúsculas de minúsculas em campos de texto.

{#Discovery}
## Descoberta

Estes dois comandos mostram o que de fato existe no seu projeto. Rode-os
*antes* de escrever uma consulta para não desperdiçar idas e voltas com nomes de campos que
não existem ou valores que nunca batem.

```sh
# What fields do I have? (~600 in a default project — narrow with --search)
monoscope schema --search service --limit 20
monoscope schema --search http
monoscope schema -o json | jq '.fields | keys[]' | head -50

# What values does each field have? (Precomputed top-N per field.)
monoscope facets                                   # every faceted field
monoscope facets resource.service.name --top 10    # one field, top 10 values
monoscope facets severity.text                     # which levels are in use?
monoscope facets attributes.http.response.status_code   # which 4xx/5xx happen?
```

{#Metrics}
## Métricas

```sh
# Group event count by service
monoscope metrics query 'summarize count() by resource.service.name'

# p99 latency by service over the last 30 minutes
monoscope metrics query 'summarize percentile(duration, 99) by resource.service.name' --since 30m

# CI-friendly assertion: exit non-zero if condition fails
monoscope metrics query 'summarize count()' --since 30m --assert '< 1000'

# Sparkline charts (bin by 1m)
monoscope metrics chart 'summarize count() by bin(timestamp, 1m)' --since 2h
monoscope metrics chart 'summarize avg(duration) by bin(timestamp, 1m)' --watch 30s

# OpenTelemetry counters: per-second rate, one series per route
monoscope chart --source metrics 'where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route' --since 2h

# Gauges: the latest value per bin, not a sum
monoscope chart --source metrics 'where metric_name == "process.memory.usage" | summarize last(value) by bin_auto(timestamp)' --since 2h
```

Para métricas do OpenTelemetry, use `rate(value)` ou `increase(value)` em counters e
`last(value)`, `avg(value)` ou `max(value)` em gauges. Um `sum(value)` sobre um
counter cumulativo soma totais acumulados e dá um número sem sentido. Veja
[Funções de counter e gauge](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

{#Services}
## Serviços

```sh
monoscope services list                  # services active in the last 24h
monoscope services list --since 7d       # widen the window
```

{#Issues-log-patterns-monitors-dashboards}
## Issues, padrões de log, monitores e dashboards

Todos os comandos de listagem compartilham o mesmo envelope, `{data: [...], pagination: {...}}`,
então os mesmos pipelines de jq funcionam em todo lugar.

```sh
# Issues
monoscope issues list --status open --service payment-api \
  | jq '.data[] | {id, title, severity, service}'
monoscope issues get <issue-id>
monoscope issues ack <issue-id>
monoscope issues bulk acknowledge --ids id1,id2,id3

# Log patterns
monoscope log-patterns list --per-page 50 \
  | jq '.data[] | {id, frequency: .occurrence_count, sample: .pattern}'
monoscope log-patterns ack <pattern-id>
monoscope log-patterns bulk ignore --ids 1,2,3

# Monitors (CRUD + lifecycle)
monoscope monitors list
monoscope monitors create monitor.yaml
monoscope monitors apply monitors/                 # idempotent batch upsert
monoscope monitors mute <monitor-id> --for 30      # mute for 30 minutes
monoscope monitors bulk resolve --ids id1,id2

# Dashboards (CRUD + apply)
monoscope dashboards list
monoscope dashboards yaml <id> > dashboard.yaml    # round-trip
monoscope dashboards apply dashboards/             # idempotent
monoscope dashboards widget upsert <dashboard-id> widget.yaml
```

{#API-keys-teams-members-project}
## API keys, times, membros e projeto

```sh
monoscope api-keys create "ops-2026" -o json   # plaintext key shown ONCE
monoscope api-keys deactivate <id>             # soft disable
monoscope api-keys delete <id>                 # permanent

monoscope teams list
monoscope teams create team.yaml

monoscope members list
monoscope members add --email teammate@example.com --permission view
monoscope members patch <user-id> admin

monoscope me                                   # current project identity
monoscope project get
monoscope project patch patch.yaml             # subset: title, description, time_zone, ...
```

{#Test-an-AI-agent-with-a-dataset}
## Teste um agente de IA com um dataset

Faça ao seu agente cada pergunta de um dataset de LLM e registre as respostas como um [experimento](/docs/dashboard/dashboard-pages/llm-agents/#Compare-Changes-with-an-Experiment) para comparar com execuções anteriores. O agente pode ser escrito em qualquer linguagem. Requer a versão 0.6.34 ou posterior.

```sh
# POSTs {"input": question}; the answer is the response's "output", or its whole body
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge --url http://localhost:3000/chat

# The question on stdin, the answer on stdout
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge -- ./ask-agent

# In CI: your own check, and a failing job when fewer than 90% pass
monoscope llm-datasets run "support-questions" --name "$GIT_SHA" --check ./check.sh --fail-under 90 -- ./ask-agent
```

| Flag | O que faz |
| --- | --- |
| `--judge` | Um modelo compara cada resposta com a esperada. Usa a cota de IA do projeto. Casos sem resposta esperada não são verificados. |
| `--check COMMAND` | Um comando de shell recebe `{"input", "output", "expected_output"}` como JSON no stdin. Sair com 0 aprova e com 1 reprova; o que ele imprime é o motivo. Qualquer outro código de saída deixa o caso sem verificação. |
| `--fail-under PERCENT` | Sai com 1 quando menos respostas são aprovadas, ou quando algum caso travou ou não foi verificado. |
| `--timeout SECONDS` | Quanto tempo esperar por cada resposta. O padrão é 120. |

Sem `--judge` nem `--check`, as respostas são registradas, mas não verificadas. Faça login com `monoscope auth login` como um membro que pode editar, ou use uma API key com **Full access**.

{#Share-links}
## Links de compartilhamento

```sh
monoscope share-link create \
  --event-id <uuid> \
  --created-at 2026-04-15T00:00:00Z \
  --type log
```

`--type` é o tipo de evento: `request` (o padrão), `log` ou `span`. Use o que corresponde ao evento que você está compartilhando.

Retorna `{id, url}`: um link somente leitura válido por 48 horas, que abre para qualquer pessoa, sem
precisar de conta. Útil para relatórios de incidente e tickets de bug.

{#CI-automation-tips}
## Dicas para CI e automação

```sh
# Health-check style assertion in CI
monoscope metrics query 'summarize count()' --since 5m --assert '< 100' \
  || echo "error spike — failing the build"

# Apply monitors from a directory (idempotent — safe to re-run)
monoscope monitors apply .monoscope/monitors/

# Bulk acknowledge stale issues
monoscope issues list --status open --service legacy-billing \
  | jq -r '.data[].id' | head -20 | paste -sd, - \
  | xargs -I {} monoscope issues bulk acknowledge --ids {}
```

{#See-also}
## Veja também

- [Pipelines agênticos](/docs/ai/cli/agentic/): envelopes JSON e a cadeia descobrir → buscar → triagem.
- [Skills para o Claude Code](/docs/ai/cli/skills/): wrappers em linguagem natural para estes comandos.
- [Instalação e autenticação](/docs/ai/cli/install/): variáveis de ambiente, autocompletar, configuração para servidor próprio.
