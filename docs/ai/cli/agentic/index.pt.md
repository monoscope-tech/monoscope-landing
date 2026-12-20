---
sourceHash: bdc3eccfee3e16e3e5aac49ffdf23a4e2add3966
title: Pipelines agênticos
---

{#Agentic-Pipelines}
# Pipelines agênticos

Qualquer agente que consiga rodar `bash` (Claude Code, Cursor, Cline, o seu
próprio) pode usar a CLI como ferramenta, sem wrappers personalizados. Três
propriedades fazem isso funcionar:

1. **Envelopes JSON estáveis.** Todo comando de listagem retorna `{data, pagination}`. Todo comando de eventos retorna `{events, count, has_more, cursor}`. Esses formatos são documentados e travados por testes de integração.
2. **Os erros do servidor são repassados sem alteração.** Uma consulta KQL inválida retorna um HTTP 400 cujo body inclui a linha e a coluna do erro de parsing. A CLI mostra isso direto no stderr, sem uma caixa-preta `Bad Request`.
3. **Validação no cliente.** Um `--since 1xyz` ou `--kind banana` malformado é rejeitado com uma mensagem acionável antes de qualquer ida e volta pela rede. O agente não precisa aprender com um 4xx.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p><strong>Defina <code>MONOSCOPE_AGENT_MODE=1</code></strong> (ou passe <code>--agent</code>) para forçar a saída em JSON e desativar os prompts interativos. Isso é detectado automaticamente quando <code>CI</code> ou <code>CLAUDE_CODE</code> está definido, então qualquer skill ou pipeline rodado por essas ferramentas já recebe JSON.</p>
</div>
```

{#The-full-pipeline}
## O pipeline completo

O fluxo agêntico canônico é **descobrir → buscar → contexto → triagem**.
É exatamente a cadeia que a [skill investigate](/docs/ai/cli/skills/) conduz:

```sh
# 1. Discover. Facets are precomputed top-N per field — far cheaper than
#    `summarize count() by ...` and tells you which equality checks will
#    actually match data.
SVC=$(monoscope facets resource.service.name --top 1 \
        | jq -r '.["resource.service.name"][0].value')

# 2. Search. --first --id-only short-circuits "give me one id to chain".
ID=$(monoscope logs search 'severity.text=="error"' \
        --service "$SVC" --first --id-only)

# 3. Context. --summary adds a per-trace breakdown — answers "which other
#    services were impacted in the same window?".
monoscope events context --window 5m --summary \
  --at "$(monoscope events get "$ID" | jq -r '.events[0].timestamp')" \
  | jq '.traces | sort_by(-.error_count) | .[0:3]'

# 4. Triage. Acknowledge the open issues you've now formed a hypothesis for.
monoscope issues list --service "$SVC" --status open \
  | jq -r '.data[].id' | head -3 \
  | xargs -I {} monoscope issues ack {}
```

Cada linha consome o JSON da linha anterior. Nenhuma intervenção humana no meio.

{id="Output-envelopes-—-memorise-these"}
## Envelopes de saída: memorize estes

| Comando | Formato |
|---|---|
| `facets [FIELD]` | `{<field_path>: [{value, count}, ...]}` |
| `events search` (e `logs`/`traces`) | `{events: [...], count, has_more, cursor}` |
| `events get` | `{events, count, has_more}`; com `--at`, um único objeto de evento |
| `events context --summary` | `{events, count, traces: [{trace_id, services, span_count, error_count}]}` |
| `services list` | `{services: [{name, events, last_seen}], count}` |
| `<resource> list` (`issues`, `monitors`, `dashboards`, `api-keys`, `teams`, `members`, `endpoints`, `log-patterns`) | `{data: [...], pagination: {has_more, total, cursor, page, per_page}}` |
| `auth status` (modo agente) | `{authenticated, method, api_url, project}` |
| `schema` | `{fields: {<name>: {field_type, description, ...}, ...}}` |

Use `.events[]` para respostas em formato de evento e `.data[]` para todo o resto,
**não** `.items[]` (esse é o formato legado do servidor; a CLI o normaliza
para `.data` para manter a consistência entre os recursos).

{#Error-contract}
## Contrato de erros

Um 4xx sai com código diferente de zero e com o body do servidor na mensagem de erro:

```sh
$ monoscope events search 'AND OR' --since 1h
error: HTTP 400: parse error at column 1: expected term (GET https://api.monoscope.tech/api/v1/events)

$ monoscope events search '' --since 1xyz
error: --since must match Ns|Nm|Nh|Nd|Nms (e.g. 30m, 2h, 7d); got '1xyz'

$ monoscope events search '' --kind banana --since 1h
error: --kind must be one of: log, trace, span; got 'banana'
```

Os agentes podem comparar o prefixo do erro (`error: HTTP 400:` vs `error: --since`)
para decidir se tentam de novo, refinam a consulta ou escalam.

{#Common-patterns}
## Padrões comuns

{#Discover-before-querying}
### Descubra antes de consultar

```sh
# Don't guess values — ask facets first
monoscope facets attributes.http.response.status_code
# {"attributes.http.response.status_code": [
#   {"value": "200", "count": 12421},
#   {"value": "404", "count": 88},
#   {"value": "500", "count": 47}, ...
# ]}

# Now you know "500" is worth filtering for
monoscope events search 'attributes.http.response.status_code == 500' --since 1h
```

{#Pagination-loops}
### Loops de paginação

```sh
CURSOR=""
while :; do
  PAGE=$(monoscope events search "" --since 24h --limit 100 \
           ${CURSOR:+--cursor "$CURSOR"})
  echo "$PAGE" | jq -c '.events[]'
  HAS_MORE=$(echo "$PAGE" | jq -r .has_more)
  [ "$HAS_MORE" = "true" ] || break
  CURSOR=$(echo "$PAGE" | jq -r .cursor)
done
```

{#CI-assertions}
### Asserções no CI

```sh
# Fail the build if the error rate spikes
monoscope metrics query 'summarize count()' \
  --since 30m \
  --assert '< 100' \
  || (echo "::error::error spike detected" && exit 1)
```

{#Inspecting-what-the-CLI-sent}
### Inspecionando o que a CLI enviou

`--debug` (ou `MONOSCOPE_DEBUG=1`) imprime no stderr a URL de cada requisição enviada.
É útil quando um agente recebe uma resposta inesperada e precisa confirmar o que
pediu:

```sh
$ monoscope --debug events search '' --service web --since 1h --limit 1 2>&1 | head -2
debug: GET https://api.monoscope.tech/api/v1/events?query=resource.service.name%3D%3D%22web%22&since=1h&limit=1
{...}
```

{#Designed-to-not-regress}
## Feito para não regredir

Cada propriedade desta página é travada por um teste de integração em
[`test/integration/CLI/CLIE2ESpec.hs`](https://github.com/monoscope-tech/monoscope/blob/master/test/integration/CLI/CLIE2ESpec.hs).
A suíte roda o binário real do `monoscope` contra um servidor HTTP (aponte-o
para `http://localhost:8080` no desenvolvimento local) e verifica:

- O operador KQL (`==`, não `:`)
- As expansões dos atalhos `--service`/`--level`/`--kind`
- O formato do envelope `{events, count, has_more, cursor}`
- `{data, pagination}` para todo recurso de listagem
- As mensagens de validação de `--since` e `--kind`
- Os bodies de erro do servidor exibidos no stderr
- O formato JSON de `auth status` no modo agente
- `completion <unknown>` falhando de forma explícita

Se um formato de transmissão quebrar, o CI quebra antes de ir para produção.

{#See-also}
## Veja também

- [Skills para o Claude Code](/docs/ai/cli/skills/): skills prontas que conduzem exatamente este pipeline.
- [Servidor MCP](/docs/ai/mcp/): as mesmas primitivas pela rede, sem instalar a CLI.
- [Referência de comandos](/docs/ai/cli/commands/): todos os comandos que o pipeline chama.
