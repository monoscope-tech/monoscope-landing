---
sourceHash: a37166dcb9ff53e1d44c2d60777425189acd2b79
title: Servidor MCP
---

{#monoscope-MCP-Server}
# Servidor MCP do monoscope

O monoscope oferece um servidor [Model Context Protocol](https://modelcontextprotocol.io)
hospedado em `https://api.monoscope.tech/api/v1/mcp`. Qualquer cliente compatível com MCP
(Claude Code, Claude Desktop, Cursor, Cline, OpenAI Agents SDK, clientes
próprios) pode falar com ele diretamente. Sem instalar a CLI, sem SDK, sem
processo separado.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p>Um único endpoint JSON-RPC, com ferramentas derivadas automaticamente da nossa API REST pública, além de algumas ferramentas de fluxo escritas à mão (<code>analyze_issue</code>, <code>find_error_patterns</code>, <code>search_events_nl</code>). A mesma API key da API REST e da CLI.</p>
</div>
```

{#What-you-get}
## O que você recebe

- **Ferramentas REST**: cada operação da API pública vira uma ferramenta MCP nomeada com o verbo primeiro: `list_monitors`, `get_monitor`, `mute_monitor`, `search_events`, `apply_dashboard`, `whoami`, `get_schema` e outras. Rode `tools/list` para ver a lista atual. Novos endpoints viram ferramentas MCP automaticamente; renomeações não exigem uma nova release do servidor.
- **Ferramentas de fluxo**: ações que combinam várias chamadas internas em um único verbo, fácil de usar por agentes:
  - `find_error_patterns`: os principais padrões de log estabelecidos, ordenados pela contagem da hora atual. Use para responder "o que está explodindo agora" sem montar uma consulta.
  - `search_events_nl`: traduz uma descrição em linguagem natural para uma consulta KQL (retorna a consulta para o agente executar via `search_events`).
  - `analyze_issue`: busca uma issue e retorna tanto o payload quanto um diagnóstico gerado por LLM (causa provável / sinais / próximos passos).
- **Login com OAuth**: adicione a URL ao Claude, ChatGPT, Cursor, VS Code ou qualquer cliente MCP, entre no monoscope e escolha um projeto ou todos eles. Nenhuma chave para copiar. Agentes headless ainda podem enviar uma API key do projeto.

{#Quick-start}
## Início rápido

A URL do servidor é `https://api.monoscope.tech/api/v1/mcp`. Clientes que suportam servidores MCP remotos descobrem o fluxo de login sozinhos: você aprova a conexão em uma página de consentimento do monoscope e escolhe um projeto, ou **All my projects**. A conexão age com o seu papel em cada projeto, então o assistente de um viewer pode ler, mas não alterar nada.

{#Claude-claudeai-Desktop-mobile}
### Claude (claude.ai, Desktop, mobile)

**Settings → Connectors → Add custom connector**, cole a URL e depois clique em **Connect** e faça login.

{#Claude-Code}
### Claude Code

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp
```

Rode `/mcp`, escolha `monoscope` e autentique. Depois pergunte em linguagem natural: `which services have the most errors right now?`, `mute the high-CPU alert for an hour`, `analyze issue 9f2c3d…`.

{#ChatGPT}
### ChatGPT

**Settings → Apps → Advanced settings**, ative o **Developer mode** e depois **Create app**: cole a URL e escolha **OAuth**.

{#Cursor-VS-Code-Windsurf-Gemini-CLI-and-others}
### Cursor, VS Code, Windsurf, Gemini CLI e outros

Adicione a URL como um servidor remoto (Streamable HTTP). No Cursor, `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "monoscope": { "url": "https://api.monoscope.tech/api/v1/mcp" }
  }
}
```

VS Code: `code --add-mcp '{"name":"monoscope","type":"http","url":"https://api.monoscope.tech/api/v1/mcp"}'`. Gemini CLI: `gemini mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp`.

{#Several-projects-or-accounts}
### Vários projetos ou contas

Escolha **All my projects** na página de consentimento para acessar todos os projetos dos quais você faz parte, inclusive os que você entrar depois. Diga o projeto ao perguntar: `errors in checkout-prod over the last hour`. Toda ferramenta passa então a exigir um `project`, por nome ou id. `list_projects` mostra o que a conexão acessa.

Se alguns projetos pertencem a outro login do monoscope, adicione essa conta à mesma conexão:

1. Peça ao seu assistente para adicionar outra conta do monoscope. Ele chama `add_account` e te dá uma página e um código. O código vale por 15 minutos.
2. Abra a página e escolha **Use a different account** para entrar com o outro e-mail.
3. Digite o código e aprove.

Aprove só um código que você pediu: quem usa a conexão recebe o acesso dessa conta. Para tirar uma conta, entre com ela e abra **Linked assistants** no menu do usuário, depois **Remove**. Desconectar o assistente encerra o acesso de todas as contas.

Uma conexão criada para um projeto continua nesse projeto. Para trocar, reconecte e escolha **All my projects**.

{#With-an-API-key-CI-background-agents}
### Com uma API key (CI, agentes em segundo plano)

Clientes que não conseguem abrir um navegador enviam uma API key do projeto. Gere uma em **Settings → API Keys** ou com `monoscope api-keys create`:

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

Em um `.mcp.json` compartilhado, referencie `${MONOSCOPE_API_KEY}` no header para que cada pessoa use a própria chave.

{#Verifying-with-curl}
## Verificando com curl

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
## Catálogo de ferramentas

{#Telemetry}
### Telemetria

| Ferramenta | Descrição |
|---|---|
| `search_events` | Busca de eventos no formato KQL (body POST, aceita consultas longas). |
| `list_events` | Igual a `search_events`, mas com a consulta codificada na URL (limitada a consultas curtas). |
| `query_metrics` | Roda uma consulta de métricas com agregações `summarize`/`bin_auto`. Use `rate`/`increase` para counters e `last` para gauges ([referência](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions)). |
| `get_schema` | Retorna o schema de telemetria (nomes de colunas, tipos, descrições). |
| `list_facets` | Retorna os principais valores de um campo de evento em uma janela de tempo. |

{#Monitors}
### Monitores

| Ferramenta | Descrição |
|---|---|
| `list_monitors` / `get_monitor` | Leitura. |
| `create_monitor` / `update_monitor` / `patch_monitor` / `delete_monitor` | CRUD. |
| `mute_monitor` / `unmute_monitor` / `resolve_monitor` / `toggle_monitor_active` | Ciclo de vida. |
| `bulk_monitors` | Ação em lote sobre uma lista de ids. |

{#Dashboards}
### Dashboards

| Ferramenta | Descrição |
|---|---|
| `list_dashboards` / `get_dashboard` / `get_dashboard_yaml` | Leitura. |
| `create_dashboard` / `apply_dashboard` / `update_dashboard` / `patch_dashboard` / `delete_dashboard` | CRUD; `apply_dashboard` faz upsert por `file_path` e é idempotente. |
| `duplicate_dashboard` / `star_dashboard` / `unstar_dashboard` | Ciclo de vida. |
| `upsert_dashboard_widget` / `delete_dashboard_widget` / `reorder_dashboard_widgets` | Gerenciamento de widgets. |

{#Issues-endpoints-log-patterns}
### Issues, endpoints e padrões de log

| Ferramenta | Descrição |
|---|---|
| `list_issues` / `get_issue` / `ack_issue` / `unack_issue` / `archive_issue` / `unarchive_issue` / `bulk_issues` | Triagem de issues. |
| `list_endpoints` / `get_endpoint` | Descoberta de endpoints de API. |
| `list_log_patterns` / `get_log_pattern` / `ack_log_pattern` / `bulk_log_patterns` | Triagem de padrões de log. |

{#Project-teams-members-keys}
### Projeto, times, membros e chaves

| Ferramenta | Descrição |
|---|---|
| `whoami` | A identidade autenticada + o projeto do escopo. |
| `list_projects` | Os projetos que esta conexão acessa. Só em uma conexão **All my projects**. |
| `add_account` | Gera uma página e um código que adicionam outra conta do monoscope. Só em uma conexão **All my projects**. |
| `get_project` / `patch_project` | Leitura do projeto + atualização parcial. |
| `list_teams` / `get_team` / `create_team` / `update_team` / `patch_team` / `delete_team` / `bulk_teams` | CRUD de times. |
| `list_members` / `get_member` / `add_member` / `patch_member` / `remove_member` | CRUD de membros. |
| `list_api_keys` / `get_api_key` / `create_api_key` / `activate_api_key` / `deactivate_api_key` / `delete_api_key` | Gerenciamento de API keys. |

{#Workflow-tools}
### Ferramentas de fluxo

| Ferramenta | O que faz |
|---|---|
| `find_error_patterns` | Os principais padrões de log estabelecidos, ordenados pela contagem de eventos da hora atual. Uma chamada para descobrir "o que está explodindo". |
| `search_events_nl` | Linguagem natural → KQL via LLM. Retorna a consulta e uma explicação curta; o agente a executa via `search_events`. |
| `analyze_issue` | Busca uma issue e pede ao LLM um diagnóstico estruturado (causa provável, sinais principais, próximos passos). Uma chamada ao LLM por execução. |

{#Naming-convention}
## Convenção de nomes

snake_case com o verbo primeiro em todo lugar: `list_X`, `get_X`, `create_X`,
`<action>_<resource>` (por exemplo, `mute_monitor`). Nenhum placeholder `{id}` nos
nomes das ferramentas: eles ficam no `inputSchema`. Isso segue as
convenções usadas pelos servidores MCP do Sentry, do Grafana, do Datadog e do
Honeycomb.

{#Tool-result-envelope}
## Envelope de resultado das ferramentas

Toda chamada de ferramenta retorna o envelope MCP padrão:

```json
{
  "content": [{"type": "text", "text": "<JSON or message>"}],
  "isError": false,
  "structuredContent": { ... }
}
```

- `content`: fallback em texto (o body JSON ou uma mensagem de erro). Sempre
  presente.
- `isError`: `true` quando o handler subjacente retornou um status diferente de 2xx
  (ou quando a ferramenta de fluxo reportou um problema). Nunca é lançado como
  erro JSON-RPC, para que o agente possa reagir a ele.
- `structuredContent`: o resultado JSON já parseado, quando a resposta era
  JSON. Use-o para um tratamento tipado.

{#Auth-project-scoping-and-security}
## Autenticação, escopo de projeto e segurança

- **OAuth 2.1** com PKCE e registro dinâmico de clientes. A descoberta segue a especificação de autorização do MCP: uma requisição não autenticada recebe `401` com um header `WWW-Authenticate` apontando para `/.well-known/oauth-protected-resource`.
- Cada conexão aprovada acessa o projeto que você escolheu, ou todos os seus se você escolheu **All my projects**, e age com o seu papel atual em cada um. Se você for removido de um projeto ou tiver o papel alterado, isso vale a partir da próxima chamada. Os tokens de acesso duram uma hora e são renovados automaticamente; uma conexão sem uso expira depois de 30 dias.
- **API keys** continuam suportadas: `Authorization: Bearer <key>`, com escopo no projeto da chave. Use chaves por usuário; nunca compartilhe uma chave em texto puro em uma configuração do time.
- A rota MCP **não** se expõe como ferramenta, então um agente não consegue chamar `/api/v1/mcp` recursivamente de dentro de uma chamada de ferramenta.
- Server card: `https://api.monoscope.tech/api/v1/mcp/server-card`.

{#See-also}
## Veja também

- [Referência da API](/docs/api-reference/): as mesmas operações em HTTP puro.
- [CLI e agentes](/docs/ai/cli/): acesso pelo terminal à mesma interface.
- [Skills para o Claude Code](/docs/ai/cli/skills/): skills em linguagem natural que conduzem a CLI; complementares ao servidor MCP.
