---
title: MCP Server
date: 2026-05-03
updatedDate: 2026-12-28
faLogo: plug
menuWeight: 4
hideToc: false
---

# Monoscope MCP Server

Monoscope ships a hosted [Model Context Protocol](https://modelcontextprotocol.io)
server at `https://api.monoscope.tech/api/v1/mcp`. Any MCP-aware client —
Claude Code, Claude Desktop, Cursor, Cline, OpenAI Agents SDK, custom
clients — can talk to it directly. No CLI install, no SDK, no separate
process.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p>One JSON-RPC endpoint, tools auto-derived from our public REST API plus a few hand-written workflow tools (<code>analyze_issue</code>, <code>find_error_patterns</code>, <code>search_events_nl</code>). Same API key as the REST API and the CLI.</p>
</div>
```

## What you get

- **REST tools** — every operation in the public API surfaces as a verb-first MCP tool: `list_monitors`, `get_monitor`, `mute_monitor`, `search_events`, `apply_dashboard`, `whoami`, `get_schema`, and more. Run `tools/list` for the current list. New endpoints become MCP tools automatically; renames don't require a server release.
- **Workflow tools** — bundled actions that combine several internal calls into one agent-friendly verb:
  - `find_error_patterns` — top established log patterns ranked by current-hour count. Use to answer "what is blowing up right now" without crafting a query.
  - `search_events_nl` — translate a natural-language description into a KQL query (returns the query for the agent to execute via `search_events`).
  - `analyze_issue` — fetch an issue and return both the payload and an LLM-generated diagnosis (probable cause / signals / next steps).
- **Sign in with OAuth** — add the URL to Claude, ChatGPT, Cursor, VS Code or any MCP client, sign in to Monoscope and pick one project or all of them. No key to copy. Headless agents can still send a project API key instead.

## Quick start

The server URL is `https://api.monoscope.tech/api/v1/mcp`. Clients that support remote MCP servers discover the sign-in flow on their own: you approve the connection on a Monoscope consent page and choose one project, or **All my projects**. The connection acts with your role in each project, so a viewer's assistant can read but not change anything.

### Claude (claude.ai, Desktop, mobile)

**Settings → Connectors → Add custom connector**, paste the URL, then **Connect** and sign in.

### Claude Code

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp
```

Run `/mcp`, pick `monoscope` and authenticate. Then ask in natural language: `which services have the most errors right now?`, `mute the high-CPU alert for an hour`, `analyze issue 9f2c3d…`.

### ChatGPT

**Settings → Apps → Advanced settings**, enable **Developer mode**, then **Create app**: paste the URL and choose **OAuth**.

### Cursor, VS Code, Windsurf, Gemini CLI and others

Add the URL as a remote (Streamable HTTP) server. For Cursor, `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "monoscope": { "url": "https://api.monoscope.tech/api/v1/mcp" }
  }
}
```

VS Code: `code --add-mcp '{"name":"monoscope","type":"http","url":"https://api.monoscope.tech/api/v1/mcp"}'`. Gemini CLI: `gemini mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp`.

### Several projects or accounts

Pick **All my projects** on the consent page to reach every project you belong to, including ones you join later. Name the project when you ask: `errors in checkout-prod over the last hour`. Every tool then takes a required `project`, a name or an id. `list_projects` shows what the connection reaches.

If some projects belong to another Monoscope login, add that account to the same connection:

1. Ask your assistant to add another Monoscope account. It calls `add_account` and gives you a page and a code. The code lasts 15 minutes.
2. Open the page and choose **Use a different account** to sign in with the other email.
3. Enter the code and approve.

Approve only a code you asked for: whoever uses the connection gets that account's access. To take an account back out, sign in with it and open **Linked assistants** in the user menu, then **Remove**. Disconnecting the assistant ends access for every account.

A connection made for one project stays with that project. To switch, reconnect and pick **All my projects**.

### With an API key (CI, background agents)

Clients that cannot open a browser send a project API key instead. Mint one at **Settings → API Keys** or with `monoscope api-keys create`:

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

In a shared `.mcp.json`, reference `${MONOSCOPE_API_KEY}` in the header so each person uses their own key.

## Verifying with curl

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

## Tool catalog

### Telemetry

| Tool | Description |
|---|---|
| `search_events` | KQL-shaped event search (POST body — supports long queries). |
| `list_events` | Same as `search_events` but URL-encoded query (limited to short queries). |
| `query_metrics` | Run a metrics query with `summarize`/`bin_auto` aggregations. Use `rate`/`increase` for counters and `last` for gauges ([reference](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions)). |
| `get_schema` | Returns the telemetry schema (column names, types, descriptions). |
| `list_facets` | Return the top values for a given event field over a time window. |

### Monitors

| Tool | Description |
|---|---|
| `list_monitors` / `get_monitor` | Read. |
| `create_monitor` / `update_monitor` / `patch_monitor` / `delete_monitor` | CRUD. |
| `mute_monitor` / `unmute_monitor` / `resolve_monitor` / `toggle_monitor_active` | Lifecycle. |
| `bulk_monitors` | Bulk action over a list of ids. |

### Dashboards

| Tool | Description |
|---|---|
| `list_dashboards` / `get_dashboard` / `get_dashboard_yaml` | Read. |
| `create_dashboard` / `apply_dashboard` / `update_dashboard` / `patch_dashboard` / `delete_dashboard` | CRUD; `apply_dashboard` upserts by `file_path` and is idempotent. |
| `duplicate_dashboard` / `star_dashboard` / `unstar_dashboard` | Lifecycle. |
| `upsert_dashboard_widget` / `delete_dashboard_widget` / `reorder_dashboard_widgets` | Widget management. |

### Issues, endpoints, log patterns

| Tool | Description |
|---|---|
| `list_issues` / `get_issue` / `ack_issue` / `unack_issue` / `archive_issue` / `unarchive_issue` / `bulk_issues` | Issue triage. |
| `list_endpoints` / `get_endpoint` | API endpoint discovery. |
| `list_log_patterns` / `get_log_pattern` / `ack_log_pattern` / `bulk_log_patterns` | Log-pattern triage. |

### Project, teams, members, keys

| Tool | Description |
|---|---|
| `whoami` | The authenticated identity + scoped project. |
| `list_projects` | The projects this connection reaches. Only on an **All my projects** connection. |
| `add_account` | Get a page and code that add another Monoscope account. Only on an **All my projects** connection. |
| `get_project` / `patch_project` | Project read + partial update. |
| `list_teams` / `get_team` / `create_team` / `update_team` / `patch_team` / `delete_team` / `bulk_teams` | Teams CRUD. |
| `list_members` / `get_member` / `add_member` / `patch_member` / `remove_member` | Members CRUD. |
| `list_api_keys` / `get_api_key` / `create_api_key` / `activate_api_key` / `deactivate_api_key` / `delete_api_key` | API key management. |

### Workflow tools

| Tool | What it does |
|---|---|
| `find_error_patterns` | Top established log patterns sorted by current-hour event count. One call to surface "what's blowing up". |
| `search_events_nl` | Natural-language → KQL via the LLM. Returns the query and a short explanation; the agent runs it via `search_events`. |
| `analyze_issue` | Fetch an issue and ask the LLM for a structured diagnosis (probable cause, key signals, next steps). One LLM call per invocation. |

## Naming convention

Verb-first snake_case throughout: `list_X`, `get_X`, `create_X`,
`<action>_<resource>` (e.g. `mute_monitor`). No `{id}` placeholders in
tool names — those live in the `inputSchema`. This matches the
conventions used by Sentry, Grafana, Datadog, and Honeycomb's MCP
servers.

## Tool result envelope

Every tool call returns the standard MCP envelope:

```json
{
  "content": [{"type": "text", "text": "<JSON or message>"}],
  "isError": false,
  "structuredContent": { ... }
}
```

- `content` — text fallback (the JSON body or an error message). Always
  present.
- `isError` — `true` when the underlying handler returned a non-2xx
  status (or the workflow tool reported a problem). Never raised as a
  JSON-RPC error so the agent can react to it.
- `structuredContent` — the parsed JSON result when the response was
  JSON. Use this for typed handling.

## Auth, project scoping, and security

- **OAuth 2.1** with PKCE and dynamic client registration. Discovery follows the MCP authorization spec: an unauthenticated request gets `401` with a `WWW-Authenticate` header pointing at `/.well-known/oauth-protected-resource`.
- Each approved connection reaches the one project you chose, or all of yours if you picked **All my projects**, and acts with your current role in each. Removing you from a project, or a role change, takes effect on the next call. Access tokens last an hour and are refreshed automatically; an unused connection lapses after 30 days.
- **API keys** remain supported: `Authorization: Bearer <key>`, scoped to the key's project. Use per-user keys; never share a raw key in a team config.
- The MCP route does **not** expose itself as a tool, so an agent cannot recursively call `/api/v1/mcp` from inside a tool call.
- Server card: `https://api.monoscope.tech/api/v1/mcp/server-card`.

## See also

- [API Reference](/docs/api-reference/) — the same operations as raw HTTP.
- [CLI & Agents](/docs/ai/cli/) — terminal access to the same surface.
- [Claude Code Skills](/docs/ai/cli/skills/) — natural-language skills that drive the CLI; complementary to the MCP server.
