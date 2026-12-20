---
sourceHash: 1f051dad14bbea60d287207138e18160a816d786
title: "Dashboards"
ogTitle: "Dashboards - Graphiques, modèles et dashboards as code"
---

{#Dashboards}
# Dashboards

Un dashboard est une page de graphiques, de tableaux et de statistiques qui exécutent des requêtes sur vos logs, spans et métriques. Chaque projet démarre avec des dashboards intégrés, et vous pouvez ajouter les vôtres. Ouvrez **Dashboards** dans la barre latérale.

```=html
{% render "docs/components/shot", name: "dashboard-overview", alt: "Le dashboard Overview avec le trafic, la latence P95, le taux d’erreur et un tableau de santé des services" %}
```

{#Built-in-Dashboards}
## Dashboards intégrés

- **Overview** affiche les golden signals du projet : trafic, latence P95, taux d’erreur et score Apdex. Il comporte aussi un tableau **Services Health** et des onglets **Service**, **Logs**, **Databases** et **Infra**.
- **Endpoint Analytics** affiche le trafic, la latence et les codes de statut de chaque endpoint.
- **Real User Monitoring** affiche les pages vues, les erreurs du navigateur, les web vitals et les sessions issues du [SDK navigateur](/docs/sdks/Javascript/browser/).

```=html
{% render "docs/components/shot", name: "dashboard-service", alt: "Un dashboard de service avec des graphiques de trafic, de latence et de codes de statut" %}
```

Utilisez les filtres en haut d’un dashboard, comme **Service**, pour restreindre tous les widgets en même temps. Cliquez sur **Save view** pour conserver un ensemble de filtres.

Les dashboards intégrés sont en lecture seule et suivent les modèles fournis. Sélectionnez **Duplicate to edit** pour créer un dashboard que vous pouvez modifier.

{#Create-a-Dashboard}
## Créer un dashboard

1. Sur la page **Dashboards**, cliquez sur **New Dashboard**.
2. Sélectionnez **Find a template** pour partir d’un modèle, ou **Blank dashboard** pour partir de zéro.
3. Cliquez sur **Add widget**. Écrivez une [requête](/docs/dashboard/dashboard-pages/query-language/), sélectionnez le type de widget et donnez-lui un nom.

Les modèles couvrent PostgreSQL, MySQL, Redis, RabbitMQ, Elasticsearch, Kubernetes, Docker, Nginx, Apache, HAProxy, l’OpenTelemetry Collector, les métriques d’hôte, et d’autres.

Les types de widgets comprennent les séries temporelles (barres, lignes ou statistique avec graphique), statistique, tableau, top liste, distribution, heatmap, camembert, tree map, entonnoir, carte géographique, flame graph, carte des services, logs et liste d’issues. Un widget **group** contient d’autres widgets.

{#Choose-How-a-Metric-Stat-Summarizes-Time}
## Choisir comment une statistique de métrique résume le temps

Pour un widget `timeseries_stat`, faites correspondre `summarize_by` à la requête :

| Agrégat de la requête | `summarize_by` | Résultat |
|---|---|---|
| `increase(value)` | `sum` | Augmentation totale sur la plage sélectionnée. |
| `rate(value)` | `mean` ou `max` | Taux moyen ou maximal sur la plage sélectionnée. |
| `last(value)` | `last` | Dernière valeur sur l’ensemble des intervalles. |

N’appliquez pas `summarize_by: rate` à une requête qui utilise déjà `rate(value)` : cela divise le taux une seconde fois. Voir la [référence des fonctions de métriques](/docs/dashboard/dashboard-pages/query-language/).

{#Alert-from-a-Widget}
## Alerter depuis un widget

Chaque widget peut avoir un monitor. Ouvrez le menu du widget et cliquez sur **Set up a monitor**. Le monitor utilise la requête du widget. Sélectionnez **Show threshold lines** pour tracer les seuils d’alerte et d’avertissement sur le graphique. Voir [Monitors](/docs/dashboard/dashboard-pages/monitors/).

{#Dashboards-as-Code}
## Dashboards as code

Les dashboards personnalisés ont une représentation YAML. Cliquez sur **Edit YAML** pour la modifier dans le navigateur, ou utilisez **Export** et **Import** pour déplacer un dashboard d’un projet à l’autre.

```yaml
title: Checkout
refresh_interval: 60s
widgets:
  - type: timeseries
    title: Requests by status code
    query: resource.service.name == "checkout" | summarize count(*) by bin_auto(timestamp), attributes.http.response.status_code
    unit: reqs
    layout: { w: 6, h: 4 }
  - type: stat
    title: Errors
    query: resource.service.name == "checkout" and level == "ERROR" | summarize count(*)
    layout: { w: 3, h: 2 }
```

Un dashboard peut aussi avoir des `tabs` et des `variables`. Une variable ajoute un filtre en haut du dashboard, et les requêtes des widgets peuvent utiliser sa valeur.

Pour conserver les dashboards dans Git, ouvrez **Repositories**, sélectionnez un dépôt et configurez **Configuration sync**. Affectez chaque dashboard personnalisé au dépôt qui possède son fichier. Chaque dépôt garde sa propre branche, son dossier et son état de synchronisation. monoscope gère ensuite les dashboards dans un dossier du dépôt via des pull requests. Les agents de code peuvent aussi créer et modifier des dashboards avec la [CLI](/docs/ai/cli/) ou le [serveur MCP](/docs/ai/mcp/) (`apply_dashboard`).
