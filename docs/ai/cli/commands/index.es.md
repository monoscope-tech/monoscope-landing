---
sourceHash: 3ab2553a114be4a04dd9b2f70c7e3006f5bef567
title: Referencia de comandos
---

{#Command-Reference}
# Referencia de comandos

Un recorrido con criterio, agrupado por caso de uso. Cada comando admite `--help`
con la lista completa de flags; la referencia exhaustiva está en el
[repositorio de GitHub](https://github.com/monoscope-tech/monoscope/blob/master/docs/cli.md).

{#Global-flags}
## Flags globales

| Flag | Descripción |
|---|---|
| `--project/-p <name-or-uuid>` | Sobrescribe el proyecto para esta invocación. |
| `--json` | Emite JSON (se fuerza igualmente cuando stdout va a un pipe). |
| `--yaml` | Emite YAML. |
| `--table` | Fuerza una tabla formateada (anula la detección automática pipe → JSON). |
| `--debug` | Imprime en stderr la URL de cada solicitud saliente (también: `MONOSCOPE_DEBUG=1`). |

Precedencia cuando hay varios: `--json` > `--yaml` > `--table`.

{#Output-modes}
## Modos de salida

- **`table`**: el predeterminado en una TTY. Renderizador con caracteres Unicode de dibujo de cajas,
  colores por severidad, truncado al ancho de la terminal y una indicación de paginación debajo
  de los listados. Conserva los colores al usar un pipe con `MONOSCOPE_FORCE_COLOR=1`.
- **`json`**: el predeterminado cuando stdout es un pipe. Formateado y fácil de usar para agentes.
- **`yaml`**: cómodo para configuración. Hace un round-trip limpio con `apply` para monitores y dashboards.

{#Logs-traces-events}
## Logs, traces, eventos

`logs`, `traces` y `events` comparten el mismo almacén de eventos. `logs` y `traces`
son alias de `events` con un filtro `--kind` ya aplicado.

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

Las ventanas largas de `--since` en `events search` / `logs search` se dividen automáticamente
en tramos de 1 hora (cámbialo con `--chunk-hours <H>`, desactívalo con `--no-chunk`)
y se transmiten como NDJSON. Los errores del gateway (502/503/504, HTML de Cloudflare) se resumen
en una sola línea con la sugerencia de "acotar `--since`" y un reintento con jitter.

Referencia de operadores KQL: consulta la [referencia del lenguaje de consultas](/docs/dashboard/dashboard-pages/query-language/) o la
[skill kql-reference](https://github.com/monoscope-tech/skills/blob/master/skills/kql-reference/SKILL.md).
Usa `==`/`!=` (no el `:` de Lucene) para igualdad, `and`/`or` para lógica y `has` para
buscar subcadenas sin distinguir mayúsculas dentro de campos de texto.

{#Discovery}
## Descubrimiento

Estos dos comandos te dicen qué hay realmente en tu proyecto. Ejecútalos
*antes* de escribir una consulta para no desperdiciar llamadas en nombres de campos que
no existen o en valores que nunca coinciden.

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

Para métricas de OpenTelemetry, usa `rate(value)` o `increase(value)` en counters y
`last(value)`, `avg(value)` o `max(value)` en gauges. Un `sum(value)` sobre un
counter acumulativo suma totales acumulados y da un número sin sentido. Consulta
[Funciones para counters y gauges](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

{#Services}
## Servicios

```sh
monoscope services list                  # services active in the last 24h
monoscope services list --since 7d       # widen the window
```

{#Issues-log-patterns-monitors-dashboards}
## Issues, patrones de logs, monitores, dashboards

Todos los comandos de listado comparten el mismo envelope, `{data: [...], pagination: {...}}`,
así que los mismos pipelines de jq funcionan en todas partes.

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
## API keys, equipos, miembros, proyecto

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
## Prueba un agente de IA con un dataset

Hazle a tu agente cada pregunta de un dataset de LLM y registra las respuestas como un [experimento](/docs/dashboard/dashboard-pages/llm-agents/#Compare-Changes-with-an-Experiment) para compararlas con ejecuciones anteriores. El agente puede estar escrito en cualquier lenguaje. Requiere la versión 0.6.34 o posterior.

```sh
# POSTs {"input": question}; the answer is the response's "output", or its whole body
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge --url http://localhost:3000/chat

# The question on stdin, the answer on stdout
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge -- ./ask-agent

# In CI: your own check, and a failing job when fewer than 90% pass
monoscope llm-datasets run "support-questions" --name "$GIT_SHA" --check ./check.sh --fail-under 90 -- ./ask-agent
```

| Flag | Qué hace |
| --- | --- |
| `--judge` | Un modelo compara cada respuesta con la esperada. Usa la asignación de IA del proyecto. Los casos sin respuesta esperada no se revisan. |
| `--check COMMAND` | Un comando de shell recibe `{"input", "output", "expected_output"}` como JSON por stdin. Salir con 0 aprueba y con 1 falla; lo que imprime es el motivo. Cualquier otro código de salida deja el caso sin revisar. |
| `--fail-under PERCENT` | Sale con 1 cuando aprueban menos respuestas, o cuando algún caso falló al ejecutarse o no se revisó. |
| `--timeout SECONDS` | Cuánto esperar cada respuesta. El valor predeterminado es 120. |

Sin `--judge` ni `--check`, las respuestas se registran pero no se revisan. Inicia sesión con `monoscope auth login` como un miembro con permisos de edición, o usa una API key de **Full access**.

{#Share-links}
## Enlaces para compartir

```sh
monoscope share-link create \
  --event-id <uuid> \
  --created-at 2026-04-15T00:00:00Z \
  --type log
```

`--type` es el tipo de evento: `request` (el predeterminado), `log` o `span`. Usa el que corresponda al evento que compartes.

Devuelve `{id, url}`: un enlace de solo lectura válido 48 horas que cualquiera puede abrir, sin
necesidad de cuenta. Útil para informes de incidentes y tickets de bugs.

{#CI-automation-tips}
## Consejos para CI y automatización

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
## Ver también

- [Pipelines agénticos](/docs/ai/cli/agentic/): envelopes JSON y la cadena descubrir → buscar → clasificar.
- [Skills de Claude Code](/docs/ai/cli/skills/): wrappers en lenguaje natural sobre estos comandos.
- [Instalación y autenticación](/docs/ai/cli/install/): variables de entorno, autocompletado, configuración autoalojada.
