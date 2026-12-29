---
sourceHash: 6e34d71703c527e98ed427236e805b350f177ffb
title: "Recettes de requêtes"
ogTitle: "Recettes KQL pour les enquêtes en production"
---

{#Query-Cookbook}
# Recettes de requêtes

Utilisez ces recettes dans l’**Explorer**, dans les widgets de dashboard ou dans les recherches de la CLI. Remplacez les noms de services, les routes et les identifiants par des valeurs de votre projet. Voir la [référence du langage](/docs/dashboard/dashboard-pages/query-language/) pour la syntaxe et les limites.

Commencez avec une plage de temps bornée, comme la dernière heure. Les sélecteurs de temps, de service et d’environnement de l’application restreignent aussi le résultat. Si une requête ne renvoie aucune ligne, élargissez ce périmètre avant de conclure que l’événement ne s’est jamais produit.

{#Discover-Your-Data}
## Découvrir vos données

Trouver les services actifs :

```kql
| summarize events = count() by resource.service.name
| sort by events desc
```

Pour les enquêtes HTTP, examinez les types de spans, les routes et les méthodes disponibles :

```kql
resource.service.name == "checkout-api"
| summarize events = count() by kind, attributes.http.route, attributes.http.request.method
| sort by events desc
| take 30
```

Une seule requête peut produire de nombreux spans et logs. Pour compter les requêtes HTTP entrantes, filtrez sur les spans serveur qui ont une méthode HTTP. Ne comptez pas toute la trace comme autant de requêtes séparées.

{#Find-an-Error-Message}
## Trouver un message d’erreur

```kql
"deadlock" and resource.service.name == "checkout-api"
| take 20
```

Le texte libre entre guillemets cherche dans `body`, `status_message` et `name`. Cela permet de trouver une erreur de base de données enregistrée dans le statut d’un span plutôt que dans le body d’un log.

Pour tous les événements marqués comme erreurs :

```kql
resource.service.name == "checkout-api" and errors == true
| take 20
```

Ouvrez un événement et sélectionnez **View trace** pour examiner les appels qui l’entourent.

{#Measure-HTTP-Failures-Without-Losing-the-Denominator}
## Mesurer les échecs HTTP sans perdre le dénominateur

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize requests = count(), failures = countif(attributes.http.response.status_code >= 500) by bin(timestamp, 5m)
| extend failure_pct = 100.0 * failures / requests
```

Cette requête inclut les requêtes réussies dans `requests`. Filtrer sur les réponses 5xx avant `summarize` donnerait un pourcentage de 100 %.

Les attributs de statut HTTP manquants ne comptent pas comme des 5xx. Examinez les spans en erreur séparément si le service échoue avant d’envoyer une réponse.

{#Use-the-Percentage-in-a-Monitor}
### Utiliser le pourcentage dans un monitor

Un monitor compare des valeurs agrégées à ses seuils. Ne renvoyez que le pourcentage, pour que le nombre de requêtes ne puisse pas déclencher le seuil de pourcentage :

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize 100.0 * countif(attributes.http.response.status_code >= 500) / count() by bin_auto(timestamp)
```

Sélectionnez **Create monitor**, puis définissez la fenêtre d’évaluation, le planning et le seuil de pourcentage. Voir [Monitors](/docs/dashboard/dashboard-pages/monitors/).

{#Find-Slow-Routes}
## Trouver les routes lentes

```kql
resource.service.name == "checkout-api"
and kind == "server"
and isnotnull(attributes.http.request.method)
| summarize requests = count(), p95_ms = percentile(duration / 1000000, 95) by attributes.http.route
| where requests > 100
| sort by p95_ms desc
| take 10
```

Le nombre minimal de requêtes écarte les groupes à faible volume. Les percentiles sont approximatifs. Une route manquante produit un groupe sans nom. Examinez l’instrumentation plutôt que de traiter ce groupe comme un seul endpoint.

Pour ouvrir des requêtes lentes une par une :

```kql
resource.service.name == "checkout-api" and kind == "server" and duration > 1s
| sort by duration desc
| take 20
```

{#Trace-One-User-or-Tenant}
## Suivre un utilisateur ou un tenant

Ces requêtes nécessitent des [attributs d’identité envoyés par votre SDK](/docs/sdks/data-capture/) :

```kql
attributes.user.id == "user-123"
| take 50
```

```kql
attributes.tenant.id == "acme" and errors == true
| summarize events = count() by resource.service.name, name
| sort by events desc
```

Pour suivre une trace connue à travers les services, retirez le filtre de service :

```kql
context.trace_id == "REPLACE_WITH_TRACE_ID"
```

Pour trouver les événements associés à une session navigateur ou backend :

```kql
attributes.session.id == "REPLACE_WITH_SESSION_ID"
| take 100
```

L’identité d’une requête entrante n’est pas copiée automatiquement sur chaque span enfant. Ouvrez la trace de la requête pour enquêter sur les appels enfants.

{#Inspect-Captured-Payloads}
## Examiner les payloads capturés

Avec la capture des bodies activée, trouvez les requêtes dont le JSON contient une commande précise :

```kql
request_body.order.id == "order-123"
| take 20
```

Le chemin dépend de votre payload. Ouvrez d’abord **Req Body** ou **Raw data**. Un champ masqué ou non capturé ne peut pas correspondre à sa valeur d’origine. Voir [Capture des données](/docs/sdks/data-capture/).

{#Query-Metrics-by-Type}
## Requêter les métriques selon leur type

Commencez par découvrir les noms des métriques :

```kql
metrics
| summarize points = count() by metric_name
| sort by points desc
| take 30
```

Le nom d’une métrique doit correspondre exactement. Remplacez les noms de ces exemples par des métriques que votre projet émet.

{#Counter-Requests-per-Second}
### Counter : requêtes par seconde

```kql
metrics
| where metric_name == "http.server.request.count"
| summarize rate(value) by bin_auto(timestamp), resource.service.name
```

`rate` calcule les augmentations par série avant de les combiner. Utilisez `increase(value)` pour le nombre de requêtes dans chaque intervalle. N’additionnez pas les valeurs cumulatives brutes d’un counter avec `sum(value)`.

{#Gauge-Current-Memory-by-Service}
### Gauge : mémoire actuelle par service

```kql
metrics
| where metric_name == "process.memory.usage"
| summarize last(value) by bin_auto(timestamp), resource.service.name
```

`last` additionne le point le plus récent de chaque série du groupe. Pour plusieurs processus, cela affiche leur mémoire cumulée. Ajoutez des attributs de ressource dans `by` pour séparer les processus.

{#Counter-Ratio-Cache-Hit-Percentage}
### Ratio de counters : pourcentage de hits du cache

```kql
metrics
| where metric_name in ("cache.hits", "cache.misses")
| summarize 100.0 * rateif(value, metric_name == "cache.hits") / rate(value) by bin_auto(timestamp)
```

Gardez les deux noms de métriques dans l’entrée. Utilisez des prédicats de séries filtrées sur des labels stables, comme `metric_name` ou `attributes.*`. Des prédicats sur `value` ou `timestamp` faussent le calcul du counter.

{#Compare-Before-and-After-a-Release}
## Comparer avant et après une release

Utilisez le même filtre de service, la même requête et la même largeur d’intervalle pour chaque période. Définissez des plages de temps absolues autour du déploiement. Comparez ensemble le volume de requêtes, le pourcentage d’échecs HTTP et la latence.

Un changement de répartition du trafic peut modifier la latence sans régression du code. Regroupez par route ou par tenant pour vérifier cette hypothèse. Une corrélation dans le temps ne suffit pas à établir une cause.

Enregistrez une requête utile dans la **Query library**, ajoutez-la à un dashboard ou donnez-la à votre [agent de code](/docs/ai/cli/).
