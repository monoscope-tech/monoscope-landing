---
sourceHash: c90bf691eebf045a1c24b69abba96d67e05c5c5f
title: "Explorer"
ogTitle: "Explorer - Rechercher dans les logs, les spans et les requêtes"
---

{#Explorer}
# Explorer

L’Explorer est l’endroit où vous cherchez dans chaque log, span et requête que vos services envoient. Avec le SDK de framework et la capture des bodies activée, une requête HTTP peut inclure ses en-têtes ainsi que les bodies de la requête et de la réponse. Ouvrez la requête pour examiner les données capturées. Ouvrez **Explorer** dans la barre latérale.

```=html
{% render "docs/components/shot", name: "log-explorer", alt: "L’Explorer avec une barre de requête, un graphique du nombre d’événements, un graphique de latence et une liste de logs et de spans" %}
```

L’Explorer comporte quatre onglets en haut :

- **Events** : chercher dans les logs et les spans et en tirer des graphiques. Cette page le décrit.
- **Live Tail** : voir arriver les nouveaux logs et spans au fil de l’envoi. Vous pouvez filtrer par service et par environnement, et choisir **Logs**, **Spans** ou **Logs & spans**.
- **Metrics** : voir [Métriques et carte des services](/docs/dashboard/dashboard-pages/metrics/).
- **Service Map** : voir [Métriques et carte des services](/docs/dashboard/dashboard-pages/metrics/#Service-Map).

Utilisez le sélecteur **All services** et le sélecteur de plage de temps en haut à droite pour définir le périmètre. Chaque requête, graphique et facette de la page utilise ce périmètre.

{#Write-a-Query}
## Écrire une requête

Tapez une requête dans la barre de requête et appuyez sur **Enter**, ou cliquez sur le bouton de recherche. Les requêtes utilisent le [langage de requête](/docs/dashboard/dashboard-pages/query-language/) de monoscope, un sous-ensemble de KQL :

```kql
resource.service.name == "checkout" and attributes.http.response.status_code >= 500
```

Pour des recettes d’enquête complètes, voir les [recettes de requêtes](/docs/dashboard/dashboard-pages/query-cookbook/).

Si vous ne connaissez pas les noms des champs, écrivez ce que vous voulez en langage courant dans le champ **Ask AI**, par exemple `errors from checkout in the last hour`. monoscope remplit pour vous la requête, la plage de temps et la visualisation.

La ligne sous la barre de requête propose des raccourcis :

- Les puces **Try:** lancent des requêtes courantes, comme **Show errors**, **Show 5xx responses** et **Show slow requests (>1s)**.
- **Query library** comporte trois onglets. **Popular** liste les requêtes que votre équipe lance souvent, **Saved** liste les requêtes nommées et **Recent** liste vos dernières requêtes.
- Le bouton d’enregistrement à côté de la barre de requête enregistre la requête courante sous un nom. Les requêtes enregistrées sont visibles par votre équipe.
- Le filtre de spans à côté de la barre de requête sélectionne **All spans**, **Root spans** ou **Service entry spans**.

{#Choose-a-Visualization}
## Choisir une visualisation

Les onglets sous la barre de requête changent l’affichage des résultats :

| Onglet | Ce qu’il affiche |
|---|---|
| **Logs** | La liste des événements correspondants, avec au-dessus un graphique du nombre d’événements et un graphique de latence. |
| **Bar**, **Line** | Un graphique des résultats de la requête dans le temps. |
| **Patterns** | Les messages de log similaires regroupés en patterns, avec un compteur pour chacun. |
| **Sessions** | Les sessions du navigateur. Voir [Session replay](/docs/dashboard/dashboard-pages/session-replay/). |

Pour tracer une série par service, ajoutez une étape `summarize` à la requête :

```kql
level == "ERROR" | summarize count() by bin_auto(timestamp), resource.service.name
```

Sélectionnez **Hide timeline** pour masquer les graphiques. Sélectionnez **Create monitor** pour transformer la requête courante en [monitor](/docs/dashboard/dashboard-pages/monitors/).

{#Filter-with-Facets}
## Filtrer avec les facettes

Le panneau de gauche liste les valeurs les plus courantes des champs utiles, avec un compteur pour chacune. Les groupes comprennent **Common Filters** (service, nom d’opération, niveau de log, code de statut), **HTTP**, **Database**, **Errors & Exceptions**, **User & Session** et **Resource**. Sélectionnez une valeur pour l’ajouter à la requête.

Dans les résultats, faites un clic droit sur la valeur d’un champ pour ouvrir d’autres actions : **Filter by**, **Exclude**, **Group by**, **Show patterns for**, **Add column for**, et des actions de copie. Utilisez **Options** au-dessus de la liste pour changer les colonnes, et **Tree** ou **List** pour afficher les spans imbriqués sous leurs parents ou en liste à plat.

{#Inspect-an-Event}
## Examiner un événement

Cliquez sur une ligne pour ouvrir l’événement. Pour une requête HTTP, les onglets affichent la requête et la réponse complètes :

```=html
{% render "docs/components/shot", name: "log-explorer-request", alt: "Une requête ouverte dans l’Explorer avec des onglets pour les attributs, les en-têtes, le body de la requête et le body de la réponse" %}
```

- **Attributes**, **Headers** et **Params** : les attributs OpenTelemetry, les en-têtes HTTP et les paramètres de requête.
- **Req Body** et **Res Body** : les bodies de la requête et de la réponse.
- **Stack trace** : affiché quand l’événement contient une exception.
- **Raw data** : l’événement en JSON.

Les boutons de l’en-tête de l’événement font ceci :

- **View trace** ouvre la trace complète. Voir [Traces](/docs/dashboard/dashboard-pages/traces/).
- **Copy as curl** copie une commande `curl` qui renvoie la même requête.
- **Share link** crée un lien que tout le monde peut ouvrir sans compte monoscope. Le lien expire au bout de 48 heures.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les bodies de requête et de réponse ne sont conservés que si votre SDK les envoie. Pour retirer les champs sensibles avant qu’ils quittent vos serveurs, configurez le masquage dans votre SDK. Voir les <a href="/docs/sdks/">guides des SDK</a>.</p>
</div>
```
