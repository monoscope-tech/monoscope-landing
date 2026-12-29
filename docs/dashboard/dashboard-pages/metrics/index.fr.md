---
sourceHash: 7e6641a4eda2b2788a3b877ea58cc694e0cdea75
title: "Métriques et carte des services"
ogTitle: "Explorateur de métriques et carte des services"
---

{#Metrics-and-Service-Map}
# Métriques et carte des services

Les onglets **Metrics** et **Service Map** se trouvent dans l’[Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/). Metrics affiche chaque métrique que reçoit votre projet. Service Map montre quels services appellent lesquels, avec le taux d’erreur, la latence et le trafic de chacun.

{#Metrics}
## Métriques

```=html
{% render "docs/components/shot", name: "metrics", alt: "L’explorateur de métriques avec un graphique par métrique, les graphiques étant regroupés par nom de métrique" %}
```

Les métriques proviennent des SDK OpenTelemetry et de l’OpenTelemetry Collector, ou de vos endpoints Prometheus. Pour collecter un endpoint Prometheus, voir [Prometheus](/docs/dashboard/settings-pages/prometheus/).

La page affiche un graphique pour chaque métrique qui a envoyé des données au cours des 7 derniers jours. Pour trouver une métrique :

- Tapez une partie de son nom dans **Search metrics**.
- Sélectionnez un service dans **All Services**.
- Sélectionnez un préfixe, comme `http` ou `k8s`, dans **All metric groups**.

Basculez **Metric view** entre **Charts** et **Table**. Utilisez **Group by** sous un graphique pour le découper en une série par valeur d’un attribut.

Cliquez sur une métrique pour ouvrir son détail :

- **Dimensions** : les attributs de la métrique. Sélectionnez-en un pour découper le graphique.
- **Exemplars** : les traces dans lesquelles la métrique a enregistré un point de données, les plus lentes d’abord.
- **Related metrics** : les métriques au nom proche ou aux mêmes dimensions.

Pour afficher une métrique sur un dashboard ou créer une alerte dessus, écrivez une requête sur la source `metrics`. Utilisez `rate()` ou `increase()` pour les counters et `last()` pour les gauges :

```kql
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route
```

Voir [Fonctions pour counters et gauges](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

{#Service-Map}
## Carte des services

La carte des services dessine vos services de gauche à droite, dans le sens où circulent les requêtes. monoscope la construit à partir de vos traces : aucune configuration n’est nécessaire.

- Chaque nœud affiche le taux d’erreur, la latence et les requêtes par seconde d’un service.
- Un **Instrumented service** envoie sa propre télémétrie. Une **Uninstrumented dependency**, comme une base de données ou une API tierce, n’est visible que dans les spans des services qui l’appellent.
- Des couleurs signalent les services en **Elevated errors (1%+)** et en **Failing (5%+)**.

Utilisez **Filter services** et le sélecteur **Env** pour afficher une partie de la carte.
