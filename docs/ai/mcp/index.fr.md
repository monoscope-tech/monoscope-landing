---
sourceHash: ae389f6891966c814aaea01368aa8207ef3453dd
title: "Serveur MCP"
---

{#monoscope-MCP-Server}
# Serveur MCP monoscope

monoscope fournit un serveur [Model Context Protocol](https://modelcontextprotocol.io) hébergé à l’adresse `https://api.monoscope.tech/api/v1/mcp`. Tout client compatible MCP (Claude Code, Claude Desktop, Cursor, Cline, OpenAI Agents SDK, clients sur mesure) peut lui parler directement. Pas de CLI à installer, pas de SDK, pas de processus séparé.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p>Un seul endpoint JSON-RPC, des outils dérivés automatiquement de notre API REST publique, plus quelques outils de workflow écrits à la main (<code>analyze_issue</code>, <code>find_error_patterns</code>, <code>search_events_nl</code>). La même clé d’API que pour l’API REST et la CLI.</p>
</div>
```

{#What-you-get}
## Ce que vous obtenez

- **Outils REST** : chaque opération de l’API publique devient un outil MCP qui commence par un verbe : `list_monitors`, `get_monitor`, `mute_monitor`, `search_events`, `apply_dashboard`, `whoami`, `get_schema`, etc. Lancez `tools/list` pour obtenir la liste à jour. Les nouveaux endpoints deviennent automatiquement des outils MCP ; un renommage ne demande pas de nouvelle version du serveur.
- **Outils de workflow** : des actions groupées qui combinent plusieurs appels internes en un seul verbe pratique pour les agents :
  - `find_error_patterns` : les principaux patterns de logs établis, classés par volume sur l’heure en cours. Pour répondre à « qu’est-ce qui explose en ce moment » sans écrire de requête.
  - `search_events_nl` : traduit une description en langage courant en requête KQL (renvoie la requête, que l’agent exécute via `search_events`).
  - `analyze_issue` : récupère une issue et renvoie à la fois le payload et un diagnostic généré par un LLM (cause probable / signaux / étapes suivantes).
- **Connexion OAuth** : ajoutez l’URL à Claude, ChatGPT, Cursor, VS Code ou tout client MCP, connectez-vous à monoscope et choisissez un projet ou tous vos projets. Aucune clé à copier. Les agents sans interface peuvent toujours envoyer une clé d’API de projet à la place.

{#Quick-start}
## Démarrage rapide

L’URL du serveur est `https://api.monoscope.tech/api/v1/mcp`. Les clients qui prennent en charge les serveurs MCP distants découvrent seuls le parcours de connexion : vous approuvez la connexion sur une page de consentement monoscope et choisissez un projet, ou **All my projects**. La connexion agit avec votre rôle dans chaque projet : l’assistant d’un lecteur peut lire, mais ne peut rien modifier.

{#Claude-claudeai-Desktop-mobile}
### Claude (claude.ai, Desktop, mobile)

**Settings → Connectors → Add custom connector**, collez l’URL, puis **Connect** et connectez-vous.

{#Claude-Code}
### Claude Code

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp
```

Lancez `/mcp`, choisissez `monoscope` et authentifiez-vous. Posez ensuite vos questions en langage courant : `which services have the most errors right now?`, `mute the high-CPU alert for an hour`, `analyze issue 9f2c3d…`.

{#ChatGPT}
### ChatGPT

**Settings → Apps → Advanced settings**, activez **Developer mode**, puis **Create app** : collez l’URL et choisissez **OAuth**.

{#Cursor-VS-Code-Windsurf-Gemini-CLI-and-others}
### Cursor, VS Code, Windsurf, Gemini CLI et autres

Ajoutez l’URL comme serveur distant (Streamable HTTP). Pour Cursor, `~/.cursor/mcp.json` :

```json
{
  "mcpServers": {
    "monoscope": { "url": "https://api.monoscope.tech/api/v1/mcp" }
  }
}
```

VS Code : `code --add-mcp '{"name":"monoscope","type":"http","url":"https://api.monoscope.tech/api/v1/mcp"}'`. Gemini CLI : `gemini mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp`.

{#Several-projects-or-accounts}
### Plusieurs projets ou comptes

Choisissez **All my projects** sur la page de consentement pour atteindre tous les projets dont vous êtes membre, y compris ceux que vous rejoindrez plus tard. Nommez le projet dans votre demande : `errors in checkout-prod over the last hour`. Chaque outil prend alors un paramètre `project` obligatoire, un nom ou un id. `list_projects` montre ce que la connexion atteint.

Si certains projets appartiennent à un autre compte monoscope, ajoutez ce compte à la même connexion :

1. Demandez à votre assistant d’ajouter un autre compte monoscope. Il appelle `add_account` et vous donne une page et un code. Le code est valable 15 minutes.
2. Ouvrez la page et choisissez **Use a different account** pour vous connecter avec l’autre adresse e-mail.
3. Saisissez le code et approuvez.

N’approuvez qu’un code que vous avez demandé : quiconque utilise la connexion obtient les accès de ce compte. Pour retirer un compte, connectez-vous avec lui et ouvrez **Linked assistants** dans le menu utilisateur, puis **Remove**. Déconnecter l’assistant met fin à l’accès pour tous les comptes.

Une connexion créée pour un seul projet reste liée à ce projet. Pour changer, reconnectez-vous et choisissez **All my projects**.

{#With-an-API-key-CI-background-agents}
### Avec une clé d’API (CI, agents en arrière-plan)

Les clients qui ne peuvent pas ouvrir de navigateur envoient une clé d’API de projet à la place. Créez-en une dans **Settings → API Keys** ou avec `monoscope api-keys create` :

```sh
claude mcp add --transport http monoscope https://api.monoscope.tech/api/v1/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

Dans un `.mcp.json` partagé, référencez `${MONOSCOPE_API_KEY}` dans l’en-tête pour que chaque personne utilise sa propre clé.

{#Verifying-with-curl}
## Vérifier avec curl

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
## Catalogue des outils

{#Telemetry}
### Télémétrie

| Outil | Description |
|---|---|
| `search_events` | Recherche d’événements au format KQL (body POST, accepte les longues requêtes). |
| `list_events` | Comme `search_events`, mais avec une requête encodée dans l’URL (limitée aux requêtes courtes). |
| `query_metrics` | Exécute une requête de métriques avec des agrégations `summarize`/`bin_auto`. Utilisez `rate`/`increase` pour les counters et `last` pour les gauges ([référence](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions)). |
| `get_schema` | Renvoie le schéma de télémétrie (noms de colonnes, types, descriptions). |
| `list_facets` | Renvoie les valeurs les plus fréquentes d’un champ d’événement sur une fenêtre de temps. |

{#Monitors}
### Monitors

| Outil | Description |
|---|---|
| `list_monitors` / `get_monitor` | Lecture. |
| `create_monitor` / `update_monitor` / `patch_monitor` / `delete_monitor` | CRUD. |
| `mute_monitor` / `unmute_monitor` / `resolve_monitor` / `toggle_monitor_active` | Cycle de vie. |
| `bulk_monitors` | Action groupée sur une liste d’ids. |

{#Dashboards}
### Dashboards

| Outil | Description |
|---|---|
| `list_dashboards` / `get_dashboard` / `get_dashboard_yaml` | Lecture. |
| `create_dashboard` / `apply_dashboard` / `update_dashboard` / `patch_dashboard` / `delete_dashboard` | CRUD ; `apply_dashboard` fait un upsert par `file_path` et est idempotent. |
| `duplicate_dashboard` / `star_dashboard` / `unstar_dashboard` | Cycle de vie. |
| `upsert_dashboard_widget` / `delete_dashboard_widget` / `reorder_dashboard_widgets` | Gestion des widgets. |

{#Issues-endpoints-log-patterns}
### Issues, endpoints, patterns de logs

| Outil | Description |
|---|---|
| `list_issues` / `get_issue` / `ack_issue` / `unack_issue` / `archive_issue` / `unarchive_issue` / `bulk_issues` | Tri des issues. |
| `list_endpoints` / `get_endpoint` | Découverte des endpoints d’API. |
| `list_log_patterns` / `get_log_pattern` / `ack_log_pattern` / `bulk_log_patterns` | Tri des patterns de logs. |

{#Project-teams-members-keys}
### Projet, équipes, membres, clés

| Outil | Description |
|---|---|
| `whoami` | L’identité authentifiée et le projet associé. |
| `list_projects` | Les projets que cette connexion atteint. Uniquement sur une connexion **All my projects**. |
| `add_account` | Obtenir une page et un code qui ajoutent un autre compte monoscope. Uniquement sur une connexion **All my projects**. |
| `get_project` / `patch_project` | Lecture et mise à jour partielle du projet. |
| `list_teams` / `get_team` / `create_team` / `update_team` / `patch_team` / `delete_team` / `bulk_teams` | CRUD des équipes. |
| `list_members` / `get_member` / `add_member` / `patch_member` / `remove_member` | CRUD des membres. |
| `list_api_keys` / `get_api_key` / `create_api_key` / `activate_api_key` / `deactivate_api_key` / `delete_api_key` | Gestion des clés d’API. |

{#Workflow-tools}
### Outils de workflow

| Outil | Ce qu’il fait |
|---|---|
| `find_error_patterns` | Les principaux patterns de logs établis, triés par nombre d’événements sur l’heure en cours. Un seul appel pour voir « ce qui explose ». |
| `search_events_nl` | Langage courant → KQL via le LLM. Renvoie la requête et une courte explication ; l’agent l’exécute via `search_events`. |
| `analyze_issue` | Récupère une issue et demande au LLM un diagnostic structuré (cause probable, signaux clés, étapes suivantes). Un appel au LLM par invocation. |

{#Naming-convention}
## Convention de nommage

snake_case commençant par un verbe partout : `list_X`, `get_X`, `create_X`, `<action>_<resource>` (par ex. `mute_monitor`). Pas de placeholders `{id}` dans les noms d’outils : ils se trouvent dans `inputSchema`. C’est la convention suivie par les serveurs MCP de Sentry, Grafana, Datadog et Honeycomb.

{#Tool-result-envelope}
## Enveloppe des résultats d’outils

Chaque appel d’outil renvoie l’enveloppe MCP standard :

```json
{
  "content": [{"type": "text", "text": "<JSON or message>"}],
  "isError": false,
  "structuredContent": { ... }
}
```

- `content` : texte de repli (le body JSON ou un message d’erreur). Toujours présent.
- `isError` : `true` quand le handler sous-jacent a renvoyé un statut hors 2xx (ou que l’outil de workflow a signalé un problème). Jamais levé comme erreur JSON-RPC, pour que l’agent puisse y réagir.
- `structuredContent` : le résultat JSON analysé, quand la réponse était du JSON. Utilisez-le pour un traitement typé.

{#Auth-project-scoping-and-security}
## Authentification, périmètre du projet et sécurité

- **OAuth 2.1** avec PKCE et enregistrement dynamique des clients. La découverte suit la spécification d’autorisation MCP : une requête non authentifiée reçoit un `401` avec un en-tête `WWW-Authenticate` qui pointe vers `/.well-known/oauth-protected-resource`.
- Chaque connexion approuvée atteint le seul projet que vous avez choisi, ou tous les vôtres si vous avez choisi **All my projects**, et agit avec votre rôle actuel dans chacun. Votre retrait d’un projet, ou un changement de rôle, prend effet dès l’appel suivant. Les jetons d’accès durent une heure et sont renouvelés automatiquement ; une connexion inutilisée expire au bout de 30 jours.
- Les **clés d’API** restent prises en charge : `Authorization: Bearer <key>`, limitées au projet de la clé. Utilisez des clés par utilisateur ; ne partagez jamais une clé en clair dans une configuration d’équipe.
- La route MCP ne s’expose **pas** elle-même comme outil : un agent ne peut donc pas appeler `/api/v1/mcp` de manière récursive depuis un appel d’outil.
- Server card : `https://api.monoscope.tech/api/v1/mcp/server-card`.

{#See-also}
## Voir aussi

- [Référence de l’API](/docs/api-reference/) : les mêmes opérations en HTTP brut.
- [CLI et agents](/docs/ai/cli/) : accès depuis le terminal à la même interface.
- [Skills Claude Code](/docs/ai/cli/skills/) : des skills en langage courant qui pilotent la CLI, en complément du serveur MCP.
