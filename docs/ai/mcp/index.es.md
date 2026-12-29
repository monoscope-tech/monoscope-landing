---
sourceHash: a37166dcb9ff53e1d44c2d60777425189acd2b79
title: Servidor MCP
---

{#Monoscope-MCP-Server}
# Servidor MCP de monoscope

monoscope ofrece un servidor alojado de [Model Context Protocol](https://modelcontextprotocol.io)
en `https://api.monoscope.tech/api/v1/mcp`. Cualquier cliente compatible con MCP
(Claude Code, Claude Desktop, Cursor, Cline, OpenAI Agents SDK, clientes
propios) puede hablar con él directamente. Sin instalar la CLI, sin SDK, sin un
proceso aparte.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p>Un endpoint JSON-RPC, con herramientas derivadas automáticamente de nuestra API REST pública más algunas herramientas de flujo de trabajo escritas a mano (<code>analyze_issue</code>, <code>find_error_patterns</code>, <code>search_events_nl</code>). La misma API key que la API REST y la CLI.</p>
</div>
```

{#What-you-get}
## Qué obtienes

- **Herramientas REST**: cada operación de la API pública aparece como una herramienta MCP que empieza por el verbo: `list_monitors`, `get_monitor`, `mute_monitor`, `search_events`, `apply_dashboard`, `whoami`, `get_schema` y más. Ejecuta `tools/list` para ver la lista actual. Los nuevos endpoints se convierten automáticamente en herramientas MCP; los cambios de nombre no requieren una nueva versión del servidor.
- **Herramientas de flujo de trabajo**: acciones que combinan varias llamadas internas en un solo verbo fácil de usar para un agente:
  - `find_error_patterns`: los principales patrones de logs establecidos, ordenados por conteo en la hora actual. Úsala para responder "qué está fallando ahora mismo" sin escribir una consulta.
  - `search_events_nl`: traduce una descripción en lenguaje natural a una consulta KQL (devuelve la consulta para que el agente la ejecute con `search_events`).
  - `analyze_issue`: obtiene un issue y devuelve tanto el payload como un diagnóstico generado por un LLM (causa probable / señales / siguientes pasos).
- **Inicio de sesión con OAuth**: agrega la URL a Claude, ChatGPT, Cursor, VS Code o cualquier cliente MCP, inicia sesión en monoscope y elige un proyecto o todos. No hay que copiar ninguna clave. Los agentes sin interfaz pueden seguir enviando una API key del proyecto.

{#Quick-start}
## Inicio rápido

La URL del servidor es `https://api.monoscope.tech/api/v1/mcp`. Los clientes que admiten servidores MCP remotos descubren solos el flujo de inicio de sesión: apruebas la conexión en una página de consentimiento de monoscope y eliges un proyecto, o **All my projects**. La conexión actúa con tu rol en cada proyecto, así que el asistente de alguien con rol de viewer puede leer pero no cambiar nada.

{#Claude-claudeai-Desktop-mobile}
### Claude (claude.ai, Desktop, móvil)

**Settings → Connectors → Add custom connector**, pega la URL, luego **Connect** e inicia sesión.

{#Claude-Code}
### Claude Code

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp
```

Ejecuta `/mcp`, elige `monoscope` y autentícate. Después pregunta en lenguaje natural: `which services have the most errors right now?`, `mute the high-CPU alert for an hour`, `analyze issue 9f2c3d…`.

{#ChatGPT}
### ChatGPT

**Settings → Apps → Advanced settings**, activa **Developer mode** y luego **Create app**: pega la URL y elige **OAuth**.

{#Cursor-VS-Code-Windsurf-Gemini-CLI-and-others}
### Cursor, VS Code, Windsurf, Gemini CLI y otros

Agrega la URL como servidor remoto (Streamable HTTP). Para Cursor, `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "monoscope": { "url": "https://api.monoscope.tech/api/v1/mcp" }
  }
}
```

VS Code: `code --add-mcp '{"name":"monoscope","type":"http","url":"https://api.monoscope.tech/api/v1/mcp"}'`. Gemini CLI: `gemini mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp`.

{#Several-projects-or-accounts}
### Varios proyectos o cuentas

Elige **All my projects** en la página de consentimiento para acceder a todos los proyectos de los que formas parte, incluidos los que se sumen más adelante. Nombra el proyecto cuando preguntes: `errors in checkout-prod over the last hour`. Entonces cada herramienta recibe un `project` obligatorio, un nombre o un id. `list_projects` muestra a qué proyectos accede la conexión.

Si algunos proyectos pertenecen a otro inicio de sesión de monoscope, agrega esa cuenta a la misma conexión:

1. Pídele a tu asistente que agregue otra cuenta de monoscope. Llama a `add_account` y te da una página y un código. El código dura 15 minutos.
2. Abre la página y elige **Use a different account** para iniciar sesión con el otro email.
3. Escribe el código y aprueba.

Aprueba solo un código que hayas pedido tú: quien use la conexión obtiene el acceso de esa cuenta. Para quitar una cuenta, inicia sesión con ella y abre **Linked assistants** en el menú de usuario, después **Remove**. Desconectar el asistente termina el acceso de todas las cuentas.

Una conexión creada para un proyecto se queda con ese proyecto. Para cambiar, vuelve a conectar y elige **All my projects**.

{#With-an-API-key-CI-background-agents}
### Con una API key (CI, agentes en segundo plano)

Los clientes que no pueden abrir un navegador envían en su lugar una API key del proyecto. Crea una en **Settings → API Keys** o con `monoscope api-keys create`:

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

En un `.mcp.json` compartido, referencia `${MONOSCOPE_API_KEY}` en el header para que cada persona use su propia clave.

{#Verifying-with-curl}
## Verificar con curl

```sh
# List tools
curl -s -H "Authorization: Bearer $MONOSCOPE_API_KEY" \
     -H 'Content-Type: application/json' \
     -X POST https://api.monoscope.tech/api/v1/mcp \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' \
     | jq '.result.tools[].name' | head -10

# Call a tool
curl -s -H "Authorization: Bearer $MONOSCOPE_API_KEY" \
     -H 'Content-Type: application/json' \
     -X POST https://api.monoscope.tech/api/v1/mcp \
     -d '{
           "jsonrpc": "2.0",
           "id": 2,
           "method": "tools/call",
           "params": {"name": "find_error_patterns", "arguments": {"limit": 10}}
         }' \
     | jq '.result.structuredContent.patterns[0]'
```

{#Tool-catalog}
## Catálogo de herramientas

{#Telemetry}
### Telemetría

| Herramienta | Descripción |
|---|---|
| `search_events` | Búsqueda de eventos con KQL (body POST, admite consultas largas). |
| `list_events` | Igual que `search_events`, pero con la consulta codificada en la URL (limitada a consultas cortas). |
| `query_metrics` | Ejecuta una consulta de métricas con agregaciones `summarize`/`bin_auto`. Usa `rate`/`increase` para counters y `last` para gauges ([referencia](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions)). |
| `get_schema` | Devuelve el esquema de telemetría (nombres de columnas, tipos, descripciones). |
| `list_facets` | Devuelve los valores más frecuentes de un campo de evento en una ventana de tiempo. |

{#Monitors}
### Monitores

| Herramienta | Descripción |
|---|---|
| `list_monitors` / `get_monitor` | Lectura. |
| `create_monitor` / `update_monitor` / `patch_monitor` / `delete_monitor` | CRUD. |
| `mute_monitor` / `unmute_monitor` / `resolve_monitor` / `toggle_monitor_active` | Ciclo de vida. |
| `bulk_monitors` | Acción masiva sobre una lista de ids. |

{#Dashboards}
### Dashboards

| Herramienta | Descripción |
|---|---|
| `list_dashboards` / `get_dashboard` / `get_dashboard_yaml` | Lectura. |
| `create_dashboard` / `apply_dashboard` / `update_dashboard` / `patch_dashboard` / `delete_dashboard` | CRUD; `apply_dashboard` hace upsert por `file_path` y es idempotente. |
| `duplicate_dashboard` / `star_dashboard` / `unstar_dashboard` | Ciclo de vida. |
| `upsert_dashboard_widget` / `delete_dashboard_widget` / `reorder_dashboard_widgets` | Gestión de widgets. |

{#Issues-endpoints-log-patterns}
### Issues, endpoints, patrones de logs

| Herramienta | Descripción |
|---|---|
| `list_issues` / `get_issue` / `ack_issue` / `unack_issue` / `archive_issue` / `unarchive_issue` / `bulk_issues` | Clasificación de issues. |
| `list_endpoints` / `get_endpoint` | Descubrimiento de endpoints de API. |
| `list_log_patterns` / `get_log_pattern` / `ack_log_pattern` / `bulk_log_patterns` | Clasificación de patrones de logs. |

{#Project-teams-members-keys}
### Proyecto, equipos, miembros, claves

| Herramienta | Descripción |
|---|---|
| `whoami` | La identidad autenticada y el proyecto al que está limitada. |
| `list_projects` | Los proyectos a los que accede esta conexión. Solo en una conexión **All my projects**. |
| `add_account` | Obtiene una página y un código para agregar otra cuenta de monoscope. Solo en una conexión **All my projects**. |
| `get_project` / `patch_project` | Lectura y actualización parcial del proyecto. |
| `list_teams` / `get_team` / `create_team` / `update_team` / `patch_team` / `delete_team` / `bulk_teams` | CRUD de equipos. |
| `list_members` / `get_member` / `add_member` / `patch_member` / `remove_member` | CRUD de miembros. |
| `list_api_keys` / `get_api_key` / `create_api_key` / `activate_api_key` / `deactivate_api_key` / `delete_api_key` | Gestión de API keys. |

{#Workflow-tools}
### Herramientas de flujo de trabajo

| Herramienta | Qué hace |
|---|---|
| `find_error_patterns` | Los principales patrones de logs establecidos, ordenados por conteo de eventos en la hora actual. Una sola llamada para ver "qué está fallando". |
| `search_events_nl` | Lenguaje natural → KQL mediante el LLM. Devuelve la consulta y una breve explicación; el agente la ejecuta con `search_events`. |
| `analyze_issue` | Obtiene un issue y le pide al LLM un diagnóstico estructurado (causa probable, señales clave, siguientes pasos). Una llamada al LLM por invocación. |

{#Naming-convention}
## Convención de nombres

snake_case con el verbo primero en todo: `list_X`, `get_X`, `create_X`,
`<action>_<resource>` (p. ej. `mute_monitor`). Sin marcadores `{id}` en los
nombres de las herramientas: esos van en el `inputSchema`. Sigue las
convenciones de los servidores MCP de Sentry, Grafana, Datadog y
Honeycomb.

{#Tool-result-envelope}
## Envelope de resultados

Cada llamada a una herramienta devuelve el envelope estándar de MCP:

```json
{
  "content": [{"type": "text", "text": "<JSON or message>"}],
  "isError": false,
  "structuredContent": { ... }
}
```

- `content`: texto de respaldo (el body JSON o un mensaje de error). Siempre
  presente.
- `isError`: `true` cuando el handler subyacente devolvió un estado distinto de 2xx
  (o la herramienta de flujo de trabajo reportó un problema). Nunca se lanza como
  error JSON-RPC, para que el agente pueda reaccionar.
- `structuredContent`: el resultado JSON parseado cuando la respuesta era
  JSON. Úsalo para un manejo tipado.

{#Auth-project-scoping-and-security}
## Autenticación, alcance por proyecto y seguridad

- **OAuth 2.1** con PKCE y registro dinámico de clientes. El descubrimiento sigue la especificación de autorización de MCP: una solicitud sin autenticar recibe un `401` con un header `WWW-Authenticate` que apunta a `/.well-known/oauth-protected-resource`.
- Cada conexión aprobada accede al proyecto que elegiste, o a todos los tuyos si elegiste **All my projects**, y actúa con tu rol actual en cada uno. Si te quitan de un proyecto o cambia tu rol, el cambio se aplica en la siguiente llamada. Los tokens de acceso duran una hora y se renuevan automáticamente; una conexión sin uso caduca a los 30 días.
- Las **API keys** siguen siendo compatibles: `Authorization: Bearer <key>`, limitadas al proyecto de la clave. Usa claves por usuario; nunca compartas una clave en claro en una configuración de equipo.
- La ruta MCP **no** se expone a sí misma como herramienta, así que un agente no puede llamar recursivamente a `/api/v1/mcp` desde dentro de una llamada a una herramienta.
- Server card: `https://api.monoscope.tech/api/v1/mcp/server-card`.

{#See-also}
## Ver también

- [Referencia de la API](/docs/api-reference/): las mismas operaciones como HTTP directo.
- [CLI y agentes](/docs/ai/cli/): acceso desde la terminal a la misma superficie.
- [Skills de Claude Code](/docs/ai/cli/skills/): skills en lenguaje natural que usan la CLI; complementan al servidor MCP.
