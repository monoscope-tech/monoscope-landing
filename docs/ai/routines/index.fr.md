---
sourceHash: 1b302e0e094c751cb39ae9d4d7886be860906c4a
title: "Routines"
ogTitle: "Routines - Revues IA planifiées de votre projet"
---

{#Routines}
# Routines

Une routine est une revue IA qui s’exécute selon un planning. Elle vérifie votre projet pour un type de problème, comme des erreurs revenues ou des services qui n’envoient plus de données, et publie ce qu’elle trouve. Par défaut, les routines sont en lecture seule. Ouvrez la vue **Agents** dans la barre latérale et cliquez sur **Routines**.

```=html
{% render "docs/components/shot", name: "routines", alt: "La page des routines avec les routines installées, les exécutions récentes et le catalogue des routines intégrées" %}
```

{#Reports-and-Review-Workflows}
## Rapports et workflows de revue

Les rapports hebdomadaires et quotidiens s’exécutent désormais comme des routines IA. L’ancienne URL des rapports ouvre Routines. Utilisez **Daily operations briefing** ou **Weekly reliability review** pour des synthèses planifiées, puis lisez leurs résultats dans **Recent runs**.

Les revues de pull requests utilisent la routine **Production impact review** et des déclencheurs propres à chaque dépôt. Voir [Revues d’impact en production](/docs/ai/impact-reviews/) pour la configuration et [Preuves](/docs/ai/proofs/) pour les comparaisons enregistrées.

{#Add-a-Built-in-Routine}
## Ajouter une routine intégrée

Le catalogue **Built-in routines** propose des routines prêtes à l’emploi dans six catégories. Chacune affiche son planning, son prompt et les données qu’elle utilise. Cliquez sur **Add routine** pour en installer une.

| Catégorie | Routine | Planning par défaut |
|---|---|---|
| Fiabilité | Daily operations briefing | En semaine à 09:00 |
| | Weekly reliability review | Le lundi à 09:00 |
| | Error regression radar | Toutes les heures |
| | Slow endpoint watch | Toutes les heures |
| | Traffic drop watch | Toutes les 30 minutes |
| | Dependency degradation digest | Toutes les heures |
| | Weekly SLO review | Le lundi à 09:30 |
| Qualité de la télémétrie | Telemetry gap detector | Toutes les heures |
| | Telemetry quality check | Tous les jours à 10:00 |
| | Trace correlation audit | Le lundi à 10:00 |
| Livraison | New service and endpoint digest | Tous les jours à 10:00 |
| | Deployment regression review | Tous les jours à 14:00 |
| Incidents | On-call handoff | En semaine à 17:00 |
| | Incident follow-up ledger | Tous les jours à 11:00 |
| | Alert quality review | Le lundi à 11:00 |
| Coûts | Noisy log sources | Tous les jours à 12:00 |
| | Telemetry cost watch | Tous les jours à 13:00 |
| Sécurité | Authentication failure digest | Toutes les heures |

Les heures sont exprimées dans le fuseau horaire du projet. Pour le modifier, voir [Paramètres du projet](/docs/dashboard/settings-pages/project-settings/).

Certaines routines publient un rapport à chaque exécution (**Then posts a report every run**). D’autres ne publient que lorsqu’elles trouvent quelque chose (**Then reports only when it finds something**), si bien qu’une heure calme ne fait aucun bruit.

{#Create-a-Custom-Routine}
## Créer une routine personnalisée

1. Dans la vue **Agents**, cliquez sur **New routine**.
2. Rédigez le prompt. Indiquez quoi vérifier et quoi rapporter, par exemple `Find checkout requests that took more than 2 seconds in the last hour, grouped by endpoint.`
3. Sous **Run every**, sélectionnez une heure, un jour ou une semaine, ou définissez un **Custom schedule**.
4. Cliquez sur **Save routine**.

Vous pouvez aussi transformer une conversation en routine. Cliquez sur **Schedule** en haut de la conversation, ou sélectionnez **Make daily routine**.

{#Manage-Routines}
## Gérer les routines

Les routines installées apparaissent en haut de la page **Routines**, avec leur planning et leur statut.

- **Pause** arrête le planning. **Resume** le relance.
- **Send results to Slack** publie chaque résultat dans Slack. Connectez d’abord Slack sur la page [Integrations](/docs/dashboard/settings-pages/integrations/).
- **Delete** supprime la routine.

**Recent runs** liste chaque exécution avec son statut (**Succeeded**, **Failed** ou **Timed out**) et son heure. Cliquez sur une exécution pour lire le résultat. L’usage de l’IA est mesuré et facturé au tarif de votre projet.
