---
sourceHash: aacce861ee504f0097e4ededc953741215467ab2
title: "Catalogue d’API"
ogTitle: "Catalogue d’API - Chaque endpoint que vous servez et appelez"
---

{#API-Catalog}
# Catalogue d’API

Le catalogue d’API liste chaque hôte d’API que vos services servent ou appellent, et chaque endpoint de chaque hôte. monoscope le construit à partir de votre trafic : les nouveaux endpoints apparaissent sans configuration. Ouvrez **API Catalog** dans la barre latérale.

```=html
{% render "docs/components/shot", name: "api-catalog", alt: "Le catalogue d’API avec chaque hôte, ses événements des dernières 24 heures et un graphique d’activité" %}
```

{#Incoming-and-Outgoing}
## Entrants et sortants

- **Incoming** liste les hôtes que vos services servent, comme votre API publique.
- **Outgoing** liste les hôtes que vos services appellent, comme un prestataire de paiement ou un autre service interne.

C’est souvent dans les API sortantes qu’une panne commence. Un fournisseur modifie un champ de réponse ou ralentit, et votre service échoue. Le catalogue affiche ces appels à côté de vos propres endpoints, avec la requête et la réponse complètes de chaque appel dans l’[Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/).

Pour chaque hôte, la liste affiche les événements des dernières 24 heures, la dernière fois que l’hôte a été vu et un graphique d’activité. Triez la liste par **Most Active**, **Most recently accessed** ou **Alphabetical**. Utilisez **Logs** pour ouvrir les événements de l’hôte dans l’Explorer.

{#Endpoints}
## Endpoints

Cliquez sur un hôte pour voir ses endpoints. Chaque endpoint affiche sa méthode, son chemin, son nombre de requêtes et son activité. monoscope remplace les identifiants des chemins par des paramètres : `/users/42` et `/users/43` comptent comme un seul endpoint, `/users/{param}`.

Pour masquer un endpoint que vous n’utilisez plus, sélectionnez-le et cliquez sur **Archive**. Les endpoints archivés se trouvent dans l’onglet **Archived**, où vous pouvez les restaurer avec **Unarchive**.

Quand monoscope voit un nouvel endpoint, ou un champ ajouté, supprimé ou modifié dans une requête ou une réponse, il ouvre une [issue](/docs/dashboard/dashboard-pages/issues/) **API changes**.

{#Learned-API-Docs}
## Documentation d’API apprise

Cliquez sur **API docs** sur un hôte pour voir le document OpenAPI 3.1 que monoscope a appris à partir du trafic. Il montre chaque endpoint avec ses paramètres et le schéma des bodies de sa requête et de sa réponse.

- **Try it out** envoie une requête à l’endpoint depuis le navigateur.
- **Download openapi.yaml** télécharge le document. Vous pouvez l’importer dans Postman, en générer un client ou le committer dans votre dépôt.
