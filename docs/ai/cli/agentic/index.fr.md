---
sourceHash: bdc3eccfee3e16e3e5aac49ffdf23a4e2add3966
title: "Pipelines agentiques"
---

{#Agentic-Pipelines}
# Pipelines agentiques

Tout agent capable d’exécuter `bash` (Claude Code, Cursor, Cline, le vôtre) peut utiliser la CLI comme surface d’outils sans surcouche dédiée. Trois propriétés rendent cela possible :

1. **Des enveloppes JSON stables.** Chaque commande de liste renvoie `{data, pagination}`. Chaque commande d’événements renvoie `{events, count, has_more, cursor}`. Ces formes sont documentées et verrouillées par des tests d’intégration.
2. **Les erreurs du serveur sont transmises telles quelles.** Une requête KQL invalide renvoie un HTTP 400 dont le body indique la ligne et la colonne de l’erreur d’analyse. La CLI l’affiche directement sur stderr, sans boîte noire `Bad Request`.
3. **Validation côté client.** Un `--since 1xyz` ou un `--kind banana` mal formé est rejeté avec un message exploitable avant tout aller-retour réseau : l’agent n’a pas à apprendre à partir d’un 4xx.

```=html
<div class="callout">
  <i class="fa-solid fa-bolt"></i>
  <p><strong>Définissez <code>MONOSCOPE_AGENT_MODE=1</code></strong> (ou passez <code>--agent</code>) pour forcer la sortie JSON et désactiver les invites interactives. Le mode est détecté automatiquement quand <code>CI</code> ou <code>CLAUDE_CODE</code> est défini : tout skill ou pipeline lancé depuis ces outils reçoit donc déjà du JSON.</p>
</div>
```

{#The-full-pipeline}
## Le pipeline complet

Le workflow agentique de référence est **découvrir → chercher → contexte → trier**. C’est exactement la chaîne que pilote le [skill investigate](/docs/ai/cli/skills/) :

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

Chaque ligne consomme le JSON de la ligne précédente. Aucune intervention humaine au milieu.

{id="Output-envelopes-—-memorise-these"}
## Enveloppes de sortie : à retenir

| Commande | Forme |
|---|---|
| `facets [FIELD]` | `{<field_path>: [{value, count}, ...]}` |
| `events search` (et `logs`/`traces`) | `{events: [...], count, has_more, cursor}` |
| `events get` | `{events, count, has_more}` ; avec `--at`, un seul objet événement |
| `events context --summary` | `{events, count, traces: [{trace_id, services, span_count, error_count}]}` |
| `services list` | `{services: [{name, events, last_seen}], count}` |
| `<resource> list` (`issues`, `monitors`, `dashboards`, `api-keys`, `teams`, `members`, `endpoints`, `log-patterns`) | `{data: [...], pagination: {has_more, total, cursor, page, per_page}}` |
| `auth status` (mode agent) | `{authenticated, method, api_url, project}` |
| `schema` | `{fields: {<name>: {field_type, description, ...}, ...}}` |

Utilisez `.events[]` pour les réponses en forme d’événements et `.data[]` pour tout le reste, **pas** `.items[]` (c’est l’ancienne forme du serveur ; la CLI la normalise en `.data` pour rester cohérente d’une ressource à l’autre).

{#Error-contract}
## Contrat d’erreur

Un 4xx se termine avec un code non nul et le body du serveur dans le message d’erreur :

```sh
$ monoscope events search 'AND OR' --since 1h
error: HTTP 400: parse error at column 1: expected term (GET https://api.monoscope.tech/api/v1/events)

$ monoscope events search '' --since 1xyz
error: --since must match Ns|Nm|Nh|Nd|Nms (e.g. 30m, 2h, 7d); got '1xyz'

$ monoscope events search '' --kind banana --since 1h
error: --kind must be one of: log, trace, span; got 'banana'
```

Les agents peuvent se baser sur le préfixe de l’erreur (`error: HTTP 400:` ou `error: --since`) pour décider s’il faut réessayer, affiner la requête ou escalader.

{#Common-patterns}
## Patterns courants

{#Discover-before-querying}
### Découvrir avant de requêter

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
### Boucles de pagination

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
### Assertions de CI

```sh
# Fail the build if the error rate spikes
monoscope metrics query 'summarize count()' \
  --since 30m \
  --assert '< 100' \
  || (echo "::error::error spike detected" && exit 1)
```

{#Inspecting-what-the-CLI-sent}
### Inspecter ce que la CLI a envoyé

`--debug` (ou `MONOSCOPE_DEBUG=1`) affiche sur stderr l’URL de chaque requête sortante. Utile quand un agent reçoit une réponse inattendue et doit confirmer ce qu’il a demandé :

```sh
$ monoscope --debug events search '' --service web --since 1h --limit 1 2>&1 | head -2
debug: GET https://api.monoscope.tech/api/v1/events?query=resource.service.name%3D%3D%22web%22&since=1h&limit=1
{...}
```

{#Designed-to-not-regress}
## Conçu pour ne pas régresser

Chaque propriété de cette page est verrouillée par un test d’intégration dans [`test/integration/CLI/CLIE2ESpec.hs`](https://github.com/monoscope-tech/monoscope/blob/master/test/integration/CLI/CLIE2ESpec.hs). La suite exécute le vrai binaire `monoscope` contre un serveur HTTP (pointez-le vers `http://localhost:8080` en développement local) et vérifie :

- L’opérateur KQL (`==` et non `:`)
- Le développement des raccourcis `--service`/`--level`/`--kind`
- La forme de l’enveloppe `{events, count, has_more, cursor}`
- `{data, pagination}` pour chaque ressource de liste
- Les messages de validation pour `--since`, `--kind`
- Les bodies d’erreur du serveur affichés sur stderr
- La forme JSON de `auth status` en mode agent
- L’échec bruyant de `completion <unknown>`

Si un format d’échange casse, la CI casse avant la mise en production.

{#See-also}
## Voir aussi

- [Skills Claude Code](/docs/ai/cli/skills/) : des skills prêts à l’emploi qui pilotent exactement ce pipeline.
- [Serveur MCP](/docs/ai/mcp/) : les mêmes primitives via le réseau, sans installer la CLI.
- [Référence des commandes](/docs/ai/cli/commands/) : chaque commande appelée par le pipeline.
