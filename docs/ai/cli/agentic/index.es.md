---
sourceHash: bdc3eccfee3e16e3e5aac49ffdf23a4e2add3966
title: Pipelines agénticos
---

{#Agentic-Pipelines}
# Pipelines agénticos

Cualquier agente que pueda ejecutar `bash` (Claude Code, Cursor, Cline o el tuyo propio)
puede usar la CLI como herramienta sin wrappers personalizados. Tres
propiedades lo hacen posible:

1. **Envelopes JSON estables.** Cada comando de listado devuelve `{data, pagination}`. Cada comando de eventos devuelve `{events, count, has_more, cursor}`. Estas formas están documentadas y fijadas por tests de integración.
2. **Los errores del servidor se reenvían tal cual.** Una consulta KQL incorrecta devuelve un HTTP 400 cuyo body incluye la línea y la columna del error de parseo. La CLI lo muestra directamente en stderr, sin una caja negra de `Bad Request`.
3. **Validación en el cliente.** Un `--since 1xyz` o un `--kind banana` mal formados se rechazan con un mensaje accionable antes de hacer una llamada de red, así que el agente no tiene que aprender de un 4xx.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p><strong>Define <code>MONOSCOPE_AGENT_MODE=1</code></strong> (o pasa <code>--agent</code>) para forzar la salida JSON y desactivar los prompts interactivos. Se detecta automáticamente cuando se define <code>CI</code> o <code>CLAUDE_CODE</code>, así que cualquier skill o pipeline que se ejecute desde esas herramientas ya recibe JSON.</p>
</div>
```

{#The-full-pipeline}
## El pipeline completo

El flujo agéntico canónico es **descubrir → buscar → contexto → clasificar**.
Es exactamente la cadena que sigue la [skill investigate](/docs/ai/cli/skills/):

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

Cada línea consume el JSON de la línea anterior. Sin pegamento humano en medio.

{id="Output-envelopes-—-memorise-these"}
## Envelopes de salida: apréndetelos

| Comando | Forma |
|---|---|
| `facets [FIELD]` | `{<field_path>: [{value, count}, ...]}` |
| `events search` (y `logs`/`traces`) | `{events: [...], count, has_more, cursor}` |
| `events get` | `{events, count, has_more}`; con `--at`, un único objeto de evento |
| `events context --summary` | `{events, count, traces: [{trace_id, services, span_count, error_count}]}` |
| `services list` | `{services: [{name, events, last_seen}], count}` |
| `<resource> list` (`issues`, `monitors`, `dashboards`, `api-keys`, `teams`, `members`, `endpoints`, `log-patterns`) | `{data: [...], pagination: {has_more, total, cursor, page, per_page}}` |
| `auth status` (modo agente) | `{authenticated, method, api_url, project}` |
| `schema` | `{fields: {<name>: {field_type, description, ...}, ...}}` |

Usa `.events[]` para respuestas con forma de eventos y `.data[]` para todo lo demás,
**no** `.items[]` (esa es la forma heredada del servidor; la CLI la normaliza
a `.data` para que sea consistente entre recursos).

{#Error-contract}
## Contrato de errores

Un 4xx termina con código distinto de cero y el body del servidor en el mensaje de error:

```sh
$ monoscope events search 'AND OR' --since 1h
error: HTTP 400: parse error at column 1: expected term (GET https://api.monoscope.tech/api/v1/events)

$ monoscope events search '' --since 1xyz
error: --since must match Ns|Nm|Nh|Nd|Nms (e.g. 30m, 2h, 7d); got '1xyz'

$ monoscope events search '' --kind banana --since 1h
error: --kind must be one of: log, trace, span; got 'banana'
```

Los agentes pueden usar el prefijo del error (`error: HTTP 400:` frente a `error: --since`)
para decidir si reintentar, refinar la consulta o escalar.

{#Common-patterns}
## Patrones comunes

{#Discover-before-querying}
### Descubre antes de consultar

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
### Bucles de paginación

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
### Aserciones en CI

```sh
# Fail the build if the error rate spikes
monoscope metrics query 'summarize count()' \
  --since 30m \
  --assert '< 100' \
  || (echo "::error::error spike detected" && exit 1)
```

{#Inspecting-what-the-CLI-sent}
### Inspecciona lo que envió la CLI

`--debug` (o `MONOSCOPE_DEBUG=1`) imprime en stderr la URL de cada solicitud saliente.
Es útil cuando un agente recibe una respuesta inesperada y necesita confirmar qué
pidió:

```sh
$ monoscope --debug events search '' --service web --since 1h --limit 1 2>&1 | head -2
debug: GET https://api.monoscope.tech/api/v1/events?query=resource.service.name%3D%3D%22web%22&since=1h&limit=1
{...}
```

{#Designed-to-not-regress}
## Diseñado para no retroceder

Cada propiedad de esta página está fijada por un test de integración en
[`test/integration/CLI/CLIE2ESpec.hs`](https://github.com/monoscope-tech/monoscope/blob/master/test/integration/CLI/CLIE2ESpec.hs).
La suite ejecuta el binario real de `monoscope` contra un servidor HTTP (apúntalo
a `http://localhost:8080` para desarrollo local) y comprueba:

- El operador de KQL (`==`, no `:`)
- Las expansiones de los atajos `--service`/`--level`/`--kind`
- La forma del envelope `{events, count, has_more, cursor}`
- `{data, pagination}` en cada recurso de listado
- Los mensajes de validación de `--since` y `--kind`
- Los bodies de error del servidor mostrados en stderr
- La forma JSON de `auth status` en modo agente
- Que `completion <unknown>` falle de forma explícita

Si un formato de transmisión se rompe, CI falla antes de que llegue a producción.

{#See-also}
## Ver también

- [Skills de Claude Code](/docs/ai/cli/skills/): skills predefinidas que siguen exactamente este pipeline.
- [Servidor MCP](/docs/ai/mcp/): las mismas primitivas por red, sin instalar la CLI.
- [Referencia de comandos](/docs/ai/cli/commands/): cada comando que usa el pipeline.
