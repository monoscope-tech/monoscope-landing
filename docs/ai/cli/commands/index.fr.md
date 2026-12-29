---
sourceHash: 3ab2553a114be4a04dd9b2f70c7e3006f5bef567
title: "Référence des commandes"
---

{#Command-Reference}
# Référence des commandes

Un tour d’horizon orienté, regroupé par cas d’usage. Chaque commande accepte `--help` pour la liste complète des options ; la référence exhaustive se trouve dans le [dépôt GitHub](https://github.com/monoscope-tech/monoscope/blob/master/docs/cli.md).

{#Global-flags}
## Options globales

| Option | Description |
|---|---|
| `--project/-p <name-or-uuid>` | Remplace le projet pour cet appel. |
| `--json` | Émet du JSON (forcé de toute façon quand stdout est redirigé). |
| `--yaml` | Émet du YAML. |
| `--table` | Force un tableau mis en forme (remplace la détection automatique pipe → JSON). |
| `--debug` | Affiche sur stderr l’URL de chaque requête sortante (aussi : `MONOSCOPE_DEBUG=1`). |

Priorité quand plusieurs sont définies : `--json` > `--yaml` > `--table`.

{#Output-modes}
## Modes de sortie

- **`table`** : par défaut sur un TTY. Rendu avec les caractères de dessin de cadres Unicode, couleurs selon la sévérité, troncature à la largeur du terminal et indication de pagination sous les listes. Gardez les couleurs dans un pipe avec `MONOSCOPE_FORCE_COLOR=1`.
- **`json`** : par défaut quand stdout est un pipe. Indenté, pratique pour les agents.
- **`yaml`** : pratique pour la configuration. Fait l’aller-retour sans perte via `apply` pour les monitors et les dashboards.

{#Logs-traces-events}
## Logs, traces, événements

`logs`, `traces` et `events` partagent le même stockage d’événements. `logs` et `traces` sont des alias de `events` avec un filtre `--kind` déjà appliqué.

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

Les longues fenêtres `--since` sur `events search` / `logs search` sont découpées automatiquement en tranches d’une heure (modifiable avec `--chunk-hours <H>`, désactivable avec `--no-chunk`) et diffusées en NDJSON. Les erreurs de passerelle (502/503/504, HTML de Cloudflare) se résument en une ligne avec une suggestion « réduire `--since` » et un retry avec délai aléatoire.

Référence des opérateurs KQL : voir la [référence du langage de requête](/docs/dashboard/dashboard-pages/query-language/) ou le [skill kql-reference](https://github.com/monoscope-tech/skills/blob/master/skills/kql-reference/SKILL.md). Utilisez `==`/`!=` (pas le `:` de Lucene) pour l’égalité, `and`/`or` pour la logique, `has` pour une recherche de sous-chaîne insensible à la casse dans les champs texte.

{#Discovery}
## Découverte

Ces deux commandes vous disent ce que contient réellement votre projet. Lancez-les *avant* d’écrire une requête, pour ne pas gaspiller d’allers-retours sur des noms de champs qui n’existent pas ou des valeurs qui ne correspondent jamais.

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
## Métriques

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

Pour les métriques OpenTelemetry, utilisez `rate(value)` ou `increase(value)` sur les counters et `last(value)`, `avg(value)` ou `max(value)` sur les gauges. Un `sum(value)` sur un counter cumulatif additionne des totaux courants et donne un nombre sans signification. Voir [Fonctions pour counters et gauges](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

{#Services}
## Services

```sh
monoscope services list                  # services active in the last 24h
monoscope services list --since 7d       # widen the window
```

{#Issues-log-patterns-monitors-dashboards}
## Issues, patterns de logs, monitors, dashboards

Toutes les commandes de liste partagent la même enveloppe, `{data: [...], pagination: {...}}`, pour que les mêmes pipelines jq fonctionnent partout.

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
## Clés d’API, équipes, membres, projet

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
## Tester un agent IA avec un dataset

Posez à votre agent chaque question d’un dataset LLM, et enregistrez les réponses comme une [expérience](/docs/dashboard/dashboard-pages/llm-agents/#Compare-Changes-with-an-Experiment) à comparer avec les exécutions précédentes. L’agent peut être écrit dans n’importe quel langage. Nécessite la version 0.6.34 ou ultérieure.

```sh
# POSTs {"input": question}; the answer is the response's "output", or its whole body
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge --url http://localhost:3000/chat

# The question on stdin, the answer on stdout
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge -- ./ask-agent

# In CI: your own check, and a failing job when fewer than 90% pass
monoscope llm-datasets run "support-questions" --name "$GIT_SHA" --check ./check.sh --fail-under 90 -- ./ask-agent
```

| Option | Ce qu’elle fait |
| --- | --- |
| `--judge` | Un modèle compare chaque réponse avec la réponse attendue. Cela utilise l’allocation IA du projet. Les cas sans réponse attendue ne sont pas vérifiés. |
| `--check COMMAND` | Une commande shell reçoit `{"input", "output", "expected_output"}` en JSON sur stdin. Le code de sortie 0 valide et 1 fait échouer ; ce qu’elle affiche est la raison. Tout autre code de sortie laisse le cas non vérifié. |
| `--fail-under PERCENT` | Sort avec le code 1 quand moins de réponses réussissent, ou quand un cas a planté ou n’a pas été vérifié. |
| `--timeout SECONDS` | Le temps d’attente pour chaque réponse. La valeur par défaut est 120. |

Sans `--judge` ni `--check`, les réponses sont enregistrées mais pas vérifiées. Connectez-vous avec `monoscope auth login` en tant que membre qui peut modifier, ou utilisez une clé d’API **Full access**.

{#Share-links}
## Liens de partage

```sh
monoscope share-link create \
  --event-id <uuid> \
  --created-at 2026-04-15T00:00:00Z \
  --type log
```

`--type` est le type d’événement : `request` (par défaut), `log` ou `span`. Utilisez celui qui correspond à l’événement que vous partagez.

Renvoie `{id, url}` : un lien en lecture seule valable 48 heures, qui s’ouvre pour tout le monde, sans compte. Utile pour les rapports d’incident et les tickets de bug.

{#CI-automation-tips}
## Conseils pour la CI et l’automatisation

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
## Voir aussi

- [Pipelines agentiques](/docs/ai/cli/agentic/) : les enveloppes JSON et la chaîne découvrir → chercher → trier.
- [Skills Claude Code](/docs/ai/cli/skills/) : des surcouches en langage courant autour de ces commandes.
- [Installation et authentification](/docs/ai/cli/install/) : variables d’environnement, complétion, configuration auto-hébergée.
