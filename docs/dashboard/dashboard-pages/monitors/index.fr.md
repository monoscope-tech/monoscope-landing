---
sourceHash: 4825ab04b7ee2799bcc5482bd4f1dece935ba69f
title: "Monitors"
ogTitle: "Monitors - Alertes sur requête, checks d’uptime et monitors de cron"
---

{#Monitors}
# Monitors

Un monitor exécute une requête selon un planning et alerte votre équipe quand le résultat franchit un seuil. monoscope propose aussi des checks d’uptime pour les URL et des monitors de cron pour les jobs planifiés. Ouvrez **Monitors** dans la barre latérale.

```=html
{% render "docs/components/shot", name: "monitors", alt: "La liste des monitors avec, pour chacun, sa requête, son planning, sa dernière exécution et ses seuils" %}
```

Utilisez les onglets **Alerts**, **Uptime**, **Cron** et **Status pages** pour choisir le type de monitor.

La liste affiche, pour chaque monitor, sa requête, les équipes qu’il notifie, son planning, sa dernière exécution et ses seuils. Un monitor qui dépasse son seuil affiche **Alerting**. Utilisez **Active** et **Inactive** dans la barre latérale pour filtrer la liste.

{#Create-a-Monitor}
## Créer un monitor

1. Ouvrez l’[Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/) et écrivez une requête sur les événements à surveiller. Un monitor qui compte les erreurs d’un service ressemble à ceci :

   ```kql
   resource.service.name == "checkout" and level == "ERROR" | summarize count(*) by bin_auto(timestamp)
   ```

2. Sélectionnez **Create monitor** sous la barre de requête.
3. Sous **Monitor Schedule**, définissez la fréquence de **Execute the query** et la fenêtre de temps dans **Include rows from**.
4. Sous **Alert when**, sélectionnez **A chart threshold is crossed** ou **the query has any results**.
5. Sous **Thresholds**, définissez l’**Alert threshold** et, si vous voulez être prévenu plus tôt, le **Warning threshold**. Réglez **Trigger condition** sur **Above threshold** ou **Below threshold**. Un monitor de baisse de trafic utilise **Below threshold**.
6. Sous **Notification Settings**, sélectionnez les **Teams** à notifier.
7. Cliquez sur **Create monitor**.

Vous pouvez aussi ajouter un monitor à n’importe quel widget de dashboard. Voir [Dashboards](/docs/dashboard/dashboard-pages/dashboard/#Alert-from-a-Widget).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Sur l’offre gratuite, un monitor s’exécute au maximum une fois par heure.</p>
</div>
```

{#Notification-Settings}
## Paramètres de notification

Ouvrez **Advanced notification settings** pour modifier le contenu de l’alerte et sa fréquence de répétition :

- **Severity** : **Info**, **Warning**, **Error** ou **Critical**.
- **Subject** et **Message** : le texte de l’alerte. **Message preview** affiche le résultat.
- **Renotify every** : renvoie l’alerte tant que le monitor reste au-dessus de son seuil, de toutes les 10 minutes à toutes les 24 heures.
- **Stop after** : le nombre maximal de notifications répétées.
- **Alert recovery** : définissez des seuils de rétablissement si le monitor doit se rétablir à une autre valeur que celle qui l’a déclenché.

Les alertes partent vers les canaux des équipes sélectionnées : e-mail, Slack, Discord, WhatsApp ou PagerDuty. Pour configurer les canaux, voir [Intégrations](/docs/dashboard/settings-pages/integrations/). Chaque alerte ouvre ou met aussi à jour une [issue](/docs/dashboard/dashboard-pages/issues/).

{#Manage-Monitors}
## Gérer les monitors

Cliquez sur un monitor pour ouvrir **Monitor Overview**. Cette vue affiche la valeur actuelle, les résultats de la requête et l’**Execution History**. Depuis la liste ou la vue d’ensemble, vous pouvez :

- **Mute** : mettre un monitor en sourdine pour faire taire ses notifications pendant une période.
- **Resolve** : résoudre un monitor pour remettre son statut à la normale.
- **Deactivate** : désactiver un monitor pour arrêter ses évaluations. **Activate** les relance.

{#Uptime-Checks}
## Checks d’uptime

Un check d’uptime interroge une URL à intervalle régulier. Deux checks en échec d’affilée ouvrent une issue d’indisponibilité. Le check réussi suivant la résout.

Pour ajouter un check, ouvrez **Monitors** et sélectionnez l’onglet **Uptime**. Saisissez un **Name** et une **URL**, sélectionnez l’intervalle dans **Every**, définissez l’**Expected status** et cliquez sur **Add check**.

{#Configure-the-Probe}
### Configurer la sonde

Ouvrez un check et sélectionnez **Settings** pour configurer :

| Paramètre | Rôle |
|---|---|
| **Method** | La méthode HTTP à envoyer. |
| **Headers** | Les en-têtes de la requête, un `Name: value` par ligne. |
| **Body** | Un body pour POST, PUT, PATCH ou DELETE. |
| **Expected status** | Le code de réponse HTTP considéré comme un succès. |
| **Response contains** | Un texte qui doit apparaître dans le body de la réponse. |
| **Notify** | Les équipes notifiées quand le check échoue et se rétablit. |
| **Regions** | Les emplacements de sonde qui disposent de workers. |

Une réponse HEAD n’a pas de body. Utilisez GET si le check a besoin de **Response contains**. L’URL doit être un endpoint HTTP ou HTTPS public.

Si aucune région n’est sélectionnée, le check s’exécute depuis la région du déploiement. Un emplacement devient sélectionnable quand un worker le dessert.

Ouvrez le dashboard du check pour examiner l’historique de disponibilité, les performances de réponse, les erreurs, les incidents et les résultats de chaque sonde. Chaque sonde produit aussi de la télémétrie pour l’enquête.

**Pause** arrête les checks et conserve l’historique. **Resume** les relance.

{#Cron-Monitors}
## Monitors de cron

Un monitor de cron vous alerte quand un job planifié ne s’exécute pas ou échoue. Chaque exécution du job envoie un span ou un log nommé `cron.checkin` avec deux attributs :

- `monitor.slug` : le slug du monitor de cron.
- `monitor.status` : `ok` ou `error`.

Une exécution manquée ou une exécution avec `error` ouvre une issue. Pour ajouter un monitor de cron, ouvrez **Monitors** et sélectionnez l’onglet **Cron**. Saisissez un **Slug** et un **Name**, sélectionnez la fréquence du job dans **Runs every**, sélectionnez la période de **Grace** et cliquez sur **Add monitor**.


{#Status-Pages}
## Pages de statut

L’onglet **Status pages** affiche d’abord le tableau de statut du projet. **Published pages** liste les pages de statut que vous créez.

Pour créer une page :

1. Dépliez **New status page**.
2. Saisissez un **Title**, un **Slug** et, si vous le souhaitez, une **Description**.
3. Sélectionnez la **Visibility**.
4. Sélectionnez les checks d’uptime et les monitors de cron sous **Components**.
5. Cliquez sur **Create status page**.

**Public, anyone with the link** publie le tableau à l’adresse `/status/<slug>` sur l’hôte de l’application. **Internal, project members only** le réserve aux membres du projet. Choisissez la visibilité selon le public qui a besoin des noms des composants et de l’historique de santé.

Un tableau affiche la santé des composants, l’historique d’uptime, les emplacements de sonde disponibles et les incidents récents. Ouvrez une page publiée pour la modifier. Supprimer la page supprime son URL publiée.
