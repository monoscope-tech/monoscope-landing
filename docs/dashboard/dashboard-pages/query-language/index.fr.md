---
sourceHash: ef788895e26e49ca0d424a32780f4bc08e08ec90
title: "Langage de requête"
---

{#Query-Language-Reference}
# Référence du langage de requête

monoscope utilise un sous-ensemble du Kusto Query Language (KQL) pour chercher dans les logs, les traces et les métriques et pour les agréger. Le même dialecte fonctionne dans l’Explorer, les widgets de dashboard, les monitors d’alerte, la [CLI](/docs/ai/cli/commands/) et le [serveur MCP](/docs/ai/mcp/).

Pour des enquêtes complètes, commencez par les [recettes de requêtes](/docs/dashboard/dashboard-pages/query-cookbook/).

Une requête se compose d’une source de données facultative, d’une expression de filtre et de zéro ou plusieurs opérateurs de pipe. Chaque pipe (`|`) transmet sa sortie à l’étape suivante.

```kql
[source] [filter_expression] [| pipe_operator]...
```

```kql
spans
| where attributes.http.request.method == "GET" and attributes.http.response.status_code >= 400
| summarize count() by attributes.http.response.status_code
| sort by count_ desc
| take 10
```

{#Data-Sources}
## Sources de données

| Source | Alias | Description |
|---|---|---|
| Spans et logs | `spans`, `otlp_logs_and_spans` | Logs et spans OpenTelemetry. C’est la source par défaut quand aucune n’est indiquée. |
| Métriques | `metrics`, `telemetry.metrics` | Points de métriques en séries temporelles (`metric_name`, `value`, `attributes.*`, `resource.*`). |

{#Filter-Operators}
## Opérateurs de filtre

| Opérateur | Description | Exemple |
|---|---|---|
| `==`, `!=` | Égal, différent | `attributes.http.response.status_code != 200` |
| `>`, `<`, `>=`, `<=` | Comparaison numérique | `duration > 1s` |
| `has`, `!has` | Contient une sous-chaîne (insensible à la casse, comme `contains`) | `body has "timeout"` |
| `contains`, `!contains` | Contient une sous-chaîne (insensible à la casse) | `attributes.url.path contains "/api"` |
| `startswith`, `!startswith` | Commence par une chaîne | `resource.service.name startswith "payment-"` |
| `endswith`, `!endswith` | Se termine par une chaîne | `attributes.url.path endswith ".json"` |
| `matches regex` | Regex entre guillemets, sensible à la casse | `name matches regex "^GET /Cart$"` |
| `matches`, `=~` | Regex entre barres obliques, insensible à la casse | `body =~ /^ERROR:.*/` |
| `in`, `!in` | La valeur est (ou n’est pas) dans une liste | `attributes.http.request.method in ("GET", "POST")` |
| `has_any`, `has_all` | Contient l’un des mots / tous les mots | `body has_any ["error", "critical"]` |
| `and`, `or`, `()` | Opérateurs logiques (aussi `AND`, `OR`) et regroupement | `(attributes.http.response.status_code >= 500) or (duration > 5s)` |

La priorité est `()`, puis `and`, puis `or`. Utilisez `==` pour l’égalité, pas le `:` de Lucene.

{#Free-Text-Search}
### Recherche en texte libre

Une chaîne entre guillemets seule cherche dans les champs de message qu’une personne lit : `body`, `status_message` et `name`. La recherche est insensible à la casse. Un mot sans guillemets est un nom de champ, pas un terme de recherche. Une recherche de plusieurs mots trouve les mots dans l’ordre, séparés par de la ponctuation ou des espaces. Par exemple, `"hello world"` trouve aussi `hello-world`.

```kql
"deadlock"                       // the message contains "deadlock"
"deadlock" "retry"               // the message contains both words
"try restarting transaction"     // the words in this order
"deadlock" and resource.service.name == "api"
```

{#Pipe-Operators}
## Opérateurs de pipe

| Opérateur | Syntaxe | Description |
|---|---|---|
| `where` | `where condition` | Filtre les lignes. |
| `summarize` | `summarize agg [, agg...] [by field, ...]` | Agrège, avec un regroupement facultatif. |
| `extend` | `extend name = expr [, ...]` | Ajoute des colonnes calculées et garde les colonnes existantes. |
| `project` | `project name = expr [, ...]` | Ne garde que les expressions nommées. Écrivez chaque entrée sous la forme `name = expression`. |
| `sort by` / `order by` | `sort by field desc` | Trie les résultats (`asc` ou `desc`). |
| `take` / `limit` | `take N` | Limite le nombre de lignes. |

```kql
| summarize avg(duration), max(duration) by resource.service.name, name
| extend duration_ms = round(duration / 1000000, 2)
| project service = resource.service.name, http_status = attributes.http.response.status_code
```

{#Aggregation-Functions}
## Fonctions d’agrégation

{#Basic-Aggregations}
### Agrégations de base

| Fonction | Description |
|---|---|
| `count()`, `count(field)` | Nombre de lignes, ou de valeurs non nulles |
| `sum(field)`, `avg(field)`, `min(field)`, `max(field)` | Somme, moyenne, minimum, maximum |
| `median(field)`, `stdev(field)` | Médiane, écart type |
| `range(field)` | `max - min` |
| `countif(condition)` | Lignes pour lesquelles la condition est vraie |
| `dcount(field [, accuracy])` | Nombre approximatif de valeurs distinctes (indication de précision de 0 à 4) |

{#Percentiles}
### Percentiles

| Fonction | Description |
|---|---|
| `p50(field)`, `p75`, `p90`, `p95`, `p99`, `p100` | Percentiles fixes |
| `percentile(field, N)` | N-ième percentile |
| `percentiles(field, N1, N2, ...)` | Plusieurs percentiles à la fois |

Utilisez `percentile` ou `percentiles` pour faire un calcul dans un argument. Les fonctions raccourcies fixes comme `p95` acceptent un champ. Par exemple, utilisez `percentiles(duration / 1000000, 50, 95, 99)` pour des millisecondes. Les percentiles sont approximatifs.

{#Counter-and-Gauge-Functions}
### Fonctions pour counters et gauges

Les points de métriques demandent des agrégations différentes selon le type de métrique. Ces fonctions s’appliquent à la source `metrics`.

| Fonction | À utiliser pour | Résultat par intervalle de temps |
|---|---|---|
| `rate(value)` | Counters | Taux par seconde |
| `increase(value)` | Counters | Combien dans l’intervalle |
| `last(value)` | Gauges | La dernière valeur de l’intervalle |
| `rateif(value, predicate)` | Counters | `rate(value)` des seules séries correspondantes |
| `increaseif(value, predicate)` | Counters | `increase(value)` des seules séries correspondantes |
| `lastif(value, predicate)` | Gauges | `last(value)` des seules séries correspondantes |

**`rate(value)`** est un taux par seconde qui tient compte du fonctionnement des counters.

- Il est d’abord calculé par série. Une série est un nom de métrique avec un ensemble complet d’attributs. Les taux par série sont ensuite additionnés dans les groupes du `by`.
- Pour les counters cumulatifs, il prend la différence entre points consécutifs et la divise par le nombre de secondes écoulées. Si la valeur baisse, le counter a été remis à zéro (par exemple, au redémarrage d’un processus), et la nouvelle valeur compte comme la différence. C’est le comportement de Prometheus.
- Pour les counters en temporalité delta, c’est la somme des deltas divisée par la largeur de l’intervalle en secondes.
- Un point cumulatif peut s’appuyer sur un point précédent situé jusqu’à cinq minutes avant la plage de temps. Des données clairsemées sans point précédent limitent l’augmentation observée.
- Certains graphiques de counters par intervalles utilisent des agrégats de cinq minutes. Les incréments qui suivent un redémarrage dans une cellule peuvent apparaître dans la cellule suivante. Plusieurs redémarrages dans une même cellule peuvent faire perdre l’exécution intermédiaire.
- Il n’a pas de sens pour les gauges.

**`increase(value)`** utilise les mêmes différences par série, qui tiennent compte des remises à zéro, additionnées par intervalle. Il répond à « combien dans cet intervalle ». Une tuile de statistique sur `increase(value)` affiche le total pour la fenêtre de temps sélectionnée.

**`last(value)`** prend le point le plus récent de chaque série dans un intervalle, puis additionne ces valeurs au sein de chaque groupe. Filtrez sur une seule série ou regroupez par ses attributs d’identification pour voir des valeurs séparées. Utilisez-le pour les gauges comme la mémoire en octets, la profondeur d’une file d’attente ou des pourcentages de pression. Une tuile de statistique sur `last(value)` affiche la dernière valeur, pas une somme d’intervalles.

**`rateif`, `increaseif` et `lastif`** prennent un prédicat qui sélectionne les séries additionnées pour cet agrégat précis. Chaque série calcule toujours ses différences à partir de ses propres points : deux de ces agrégats peuvent donc se diviser l’un par l’autre. Écrivez le prédicat sur des colonnes identiques pour chaque point d’une série : `metric_name`, `attributes.*` ou `resource.*`. Ne filtrez pas sur `value` ou `timestamp` dans le prédicat. Gardez un `where` assez large pour inclure toutes les séries que les agrégats utilisent. Une division par 0 donne 0.

```kql
// Rollup hit rate in percent: hits / (hits + misses)
metrics
| where metric_name in ("rollup.hits", "rollup.misses")
| summarize hits = rateif(value, metric_name == "rollup.hits"), total = rate(value) by bin_auto(timestamp)
| extend hit_pct = 100.0 * hits / total

// The same ratio as one expression
metrics
| where metric_name in ("rollup.hits", "rollup.misses")
| summarize 100.0 * rateif(value, metric_name == "rollup.hits") / rate(value) by bin_auto(timestamp)

// Memory in use as a percent of the limit (two gauges)
metrics
| where metric_name in ("memory.used_bytes", "memory.limit_bytes")
| summarize 100.0 * lastif(value, metric_name == "memory.used_bytes") / lastif(value, metric_name == "memory.limit_bytes") by bin_auto(timestamp)
```

Un `extend` après un `summarize` calcule à partir des agrégats nommés. La colonne calculée est la série qu’affiche un graphique en séries temporelles. Un monitor alerte sur le plus grand de tous les agrégats : pour un monitor, écrivez donc un ratio comme agrégat unique (la forme en une seule expression).

Choisissez l’agrégation selon le type de métrique OpenTelemetry :

| Type de métrique | À utiliser | À ne pas utiliser |
|---|---|---|
| Counter (OTel Sum, monotone) | `rate(value)`, `increase(value)` | `sum(value)` ou `range(value)` sur les valeurs cumulatives brutes |
| Gauge | `last(value)`, `avg(value)`, `max(value)` | `rate`, `increase` |
| Un ratio de counters ou de gauges | `rateif(value, …) / rate(value)`, `lastif(value, …) / lastif(value, …)` | Des ratios `sum(value)` de valeurs cumulatives |
| Histogramme | `percentile`, `percentiles`, `p50` ... `p99` | |

```kql
// Requests per second
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp)

// Requests per second, one series per route and status code
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route, attributes.http.response.status_code

// Requests per interval
metrics | where metric_name == "http.server.request.count" | summarize increase(value) by bin_auto(timestamp)

// Current memory use
metrics | where metric_name == "process.memory.usage" | summarize last(value) by bin_auto(timestamp)
```

{#Scalar-Functions}
## Fonctions scalaires

| Fonction | Description | Exemple |
|---|---|---|
| `strcat(s1, s2, ...)` | Concatène des chaînes | `strcat(attributes.http.request.method, " ", attributes.url.path)` |
| `coalesce(v1, v2, ...)` | Première valeur non nulle | `coalesce(attributes.user.id, "anonymous")` |
| `iff(cond, then, else)`, `iif` | Si-alors-sinon | `iff(attributes.http.response.status_code >= 400, "error", "ok")` |
| `isnull(v)`, `isnotnull(v)` | La valeur est (ou n’est pas) nulle | `isnotnull(attributes.user.id)` |
| `isempty(v)`, `isnotempty(v)` | La valeur est (ou n’est pas) nulle ou une chaîne vide | `isnotempty(attributes.exception.type)` |
| `case(p1, v1, ..., else)` | Condition à plusieurs branches | `case(attributes.http.response.status_code >= 500, "5xx", attributes.http.response.status_code >= 400, "4xx", "ok")` |
| `tofloat`, `todouble` | Convertit en nombre à virgule flottante | `tofloat(errors) / tofloat(total)` |
| `toint`, `tolong` | Convertit en entier | `toint(duration / 1000000)` |
| `tostring` | Convertit en texte | `tostring(status_code)` |
| `tobool` | Convertit en booléen | `tobool(attributes.cache.hit)` |
| `round(value, decimals)` | Arrondit à N décimales | `round(error_rate, 2)` |

{#Time-Functions}
## Fonctions de temps

| Fonction | Description | Exemple |
|---|---|---|
| `now()` | Heure actuelle | `timestamp <= now()` |
| `ago(span)` | Heure relative à maintenant | `timestamp >= ago(1h)` |
| `bin(timestamp, span)` | Intervalles de temps de largeur fixe | `summarize count() by bin(timestamp, 5m)` |
| `bin_auto(timestamp)` | Largeur d’intervalle choisie d’après la plage de temps de la requête | `summarize count() by bin_auto(timestamp)` |
| `log_bin(value)` | Intervalles logarithmiques pour les distributions et les heatmaps | `summarize count() by bin_auto(timestamp), log_bin(duration)` |

Les durées utilisent `ns`, `us`, `ms`, `s`, `m`, `h`, `d`, `w`, par exemple `ago(7d)`.

`bin_auto` choisit ces largeurs :

| Plage de temps | Largeur d’intervalle |
|---|---|
| Jusqu’à 2 minutes | 1 seconde |
| De 2 à 5 minutes | 5 secondes |
| De 5 à 15 minutes | 10 secondes |
| De 15 minutes à 1 heure | 30 secondes |
| De 1 à 6 heures | 1 minute |
| De 6 à 14 heures | 5 minutes |
| De 14 à 48 heures | 10 minutes |
| De 2 à 7 jours | 1 heure |
| De 7 à 30 jours | 6 heures |
| Plus de 30 jours | 1 jour |

Dans une requête en séries temporelles, chaque colonne après l’intervalle de temps dans `by` est une clé de regroupement : `summarize ... by bin_auto(timestamp), a, b` trace une série pour chaque combinaison de `a` et `b`.

{#Field-References}
## Références de champs

| Forme | Exemple |
|---|---|
| Champ de premier niveau | `duration > 1s` |
| JSON imbriqué | `request_body.user.id == "12345"` |
| Index de tableau | `errors[0].message has "timeout"` |
| N’importe quel élément de tableau | `errors[*].type == "ValidationError"` |
| Attribut OpenTelemetry | `attributes.http.request.method == "POST"` |
| Attribut de ressource | `resource.service.name == "payment-service"` |
| Contexte de trace | `context.trace_id == "abc123def456"` |

Les valeurs peuvent être des chaînes (`"GET"` ou `'GET'`), des nombres, `true`/`false`, `null`, des listes, des durées (`5m`) et des regex (`/pattern/`).

{#Units-and-Error-Fields}
## Unités et champs d’erreur

`duration` est en nanosecondes. Utilisez des littéraux de durée pour éviter une erreur d’unité :

```kql
duration > 1s
| project name = name, duration_ms = duration / 1000000
| take 20
```

`duration > 1000` signifie plus de 1 000 nanosecondes, pas 1 000 millisecondes.

Les codes de réponse HTTP et le statut des spans sont des champs différents :

| Champ | Signification | Exemple |
|---|---|---|
| `attributes.http.response.status_code` | Statut HTTP numérique | `attributes.http.response.status_code >= 500` |
| `status_code` | Statut du span OpenTelemetry, comme `ERROR` | `status_code == "ERROR"` |
| `level` | Sévérité du log normalisée | `level == "ERROR"` |
| `errors` | Indicateur d’erreur dans les résultats de l’Explorer | `errors == true` |

Utilisez l’attribut HTTP pour les requêtes de taux d’erreur HTTP. Le filtre `errors == true` inclut le payload d’erreur des spans et les signaux de sévérité erreur ou d’exception des logs. `errors != null` cible plutôt le payload enregistré.

{#Filter-Aggregate-Results}
## Filtrer les résultats agrégés

Un `where` après `summarize` filtre le résultat regroupé. Nommez l’agrégat, puis utilisez ce nom :

```kql
resource.service.name == "checkout-api"
| summarize requests = count() by attributes.http.route
| where requests > 100
| sort by requests desc
```

Un filtre avant `summarize` change les lignes comptées. Un filtre après sélectionne des groupes. Pour calculer un pourcentage d’échecs, gardez les requêtes réussies dans le dénominateur en entrée.

{#Field-Discovery-and-Query-Errors}
## Découverte des champs et erreurs de requête

Ouvrez l’onglet **Raw data** ou **Attributes** d’un événement pour trouver les champs et leurs types. Dans la CLI, utilisez `monoscope schema` et `monoscope facets resource.service.name`.

L’analyseur vérifie les racines de champs par rapport à la source sélectionnée. Par exemple, `metric_name` appartient à `metrics`. Une racine mal orthographiée renvoie une erreur de requête avec sa position. Les attributs applicatifs arbitraires se placent sous `attributes.*` ou `resource.*`.

Un résultat vide signifie qu’aucune ligne ne correspond dans le périmètre sélectionné. Une erreur de syntaxe ou de champ n’établit pas qu’aucun événement correspondant n’existe.

{#Named-Aggregations}
## Agrégations nommées

Nommez un résultat avec `alias=function(...)`. Sans alias, la colonne reçoit un nom par défaut : `count()` devient `count_`, `countif(...)` devient `countif_`, et les autres fonctions utilisent `function_field`, par exemple `avg_duration` ou `p95_duration`.

```kql
| summarize total=count(), errors=countif(attributes.http.response.status_code >= 400), p99_latency=p99(duration) by resource.service.name
```

{#Examples}
## Exemples

```kql
// Error rate by service over the last day
timestamp >= ago(24h)
| summarize total=count(), errors=countif(attributes.http.response.status_code >= 400), error_rate=round(countif(attributes.http.response.status_code >= 400) * 100.0 / count(), 2) by resource.service.name
| sort by error_rate desc

// Top error messages
attributes.http.response.status_code >= 500
| summarize count() by body
| sort by count_ desc
| take 10

// Latency percentiles in milliseconds over time
timestamp >= ago(6h)
| summarize percentiles(duration / 1000000, 50, 90, 95, 99) by bin(timestamp, 5m)

// Unique users per day
timestamp >= ago(7d)
| summarize unique_users=dcount(attributes.user.id) by bin(timestamp, 1d)

// Request rate per route
metrics
| where metric_name == "http.server.request.count"
| summarize rate(value) by bin_auto(timestamp), attributes.http.route
```

{#Limitations}
## Limites

- Pas de `join`, `union`, sous-requêtes, `let`, `mv-expand` ni `render`. La visualisation se choisit dans le widget, pas dans la requête.
- Les comparaisons ordinaires avec des valeurs manquantes ne correspondent pas. Utilisez `isnull(field)` ou `field == null` pour trouver les valeurs manquantes. Utilisez `coalesce(field, default)` pour les valeurs par défaut. Les agrégations ignorent les valeurs nulles.
- Les chaînes ne sont pas converties en nombres. Écrivez `attributes.http.response.status_code == 200`, pas `attributes.http.response.status_code == "200"`.
- Sélectionnez une plage de temps bornée et utilisez `take` pendant l’exploration. `has` et `contains` font tous deux une recherche de sous-chaîne insensible à la casse.
