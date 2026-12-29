---
sourceHash: f7728a98d5b12226a5183ed92cd63210bc73f151
title: "Issues"
ogTitle: "Issues - Erreurs, changements d’API et alertes dans une seule boîte de réception"
---

{#Issues}
# Issues

Une issue est un élément de votre projet qui demande l’attention de quelqu’un : une nouvelle erreur, un changement dans une API, un monitor qui s’est déclenché ou un nouveau pattern de logs. monoscope regroupe les événements correspondants dans une seule issue : 10 000 occurrences de la même erreur donnent une issue avec un compteur, pas 10 000 alertes. Ouvrez **Issues** dans la barre latérale.

```=html
{% render "docs/components/shot", name: "issues", alt: "La liste des issues avec des erreurs, des patterns de logs et des changements d’API, chacun avec un service, un compteur et la date de dernière occurrence" %}
```

{#Issue-Types}
## Types d’issues

Utilisez les puces au-dessus de la liste pour afficher un type à la fois.

| Type | Ce qui ouvre une issue |
|---|---|
| **Errors** | Une exception d’exécution que monoscope n’a jamais vue, venant d’un backend ou d’un SDK navigateur. |
| **Alerts** | Un [monitor](/docs/dashboard/dashboard-pages/monitors/) qui a franchi son seuil, un check d’uptime en échec ou un cron job manqué. |
| **Log patterns** | Un nouveau pattern de logs, ou un pattern connu dont la fréquence a beaucoup changé. |
| **API changes** | Un nouvel endpoint, ou des champs ajoutés, supprimés ou modifiés dans une requête ou une réponse. |
| **Feedback** | Les retours que vos utilisateurs ont envoyés depuis votre application. |

L’onglet **Synthetic** contient les erreurs vues uniquement depuis des navigateurs automatisés, comme les tests end-to-end et les bots. Elles restent hors des autres onglets jusqu’à ce qu’un vrai utilisateur rencontre l’erreur.

Les issues frontend, comme les rage clicks, proviennent du [SDK navigateur](/docs/sdks/Javascript/browser/).

{#Triage-the-List}
## Trier la liste

Les nouvelles issues arrivent dans **Inbox**. Déplacez chacune vers l’onglet qui convient :

- **Acknowledge** déplace l’issue vers **Acknowledged**. Utilisez-le quand quelqu’un travaille sur l’issue. Vous pouvez acquitter pour une durée donnée.
- **Archive** déplace l’issue vers **Archived**. Vous pouvez archiver pour une durée donnée, ou **Until it escalates**, pour que l’issue revienne si elle s’aggrave.
- **Resolve** ferme l’issue. Si l’erreur revient, monoscope vous prévient à nouveau.
- **Mark as spam** déplace le bruit vers **Spam**.

Sélectionnez plusieurs issues pour agir sur toutes à la fois. Pour fusionner deux issues qui ont la même cause, sélectionnez-les et cliquez sur **Merge into oldest**. Pour enregistrer un ensemble de filtres, cliquez sur **Save view**.

{#Read-an-Issue}
## Lire une issue

Cliquez sur une issue pour l’ouvrir. La page affiche l’événement sélectionné et son contexte :

```=html
{% render "docs/components/shot", name: "issue-detail", alt: "Une issue ouverte avec le message d’erreur, sa trace, ses tags et le panneau d’analyse IA" %}
```

- **Highlights** et **Contexts** : le niveau, la release, l’utilisateur, le runtime et les identifiants de trace.
- **Error details** : le message d’erreur et la stack trace.
- **Tags** : les valeurs des tags de l’événement, avec la part d’événements pour chaque valeur.
- **Event grouping** : pourquoi les événements rejoignent cette issue. monoscope calcule une empreinte à partir du type d’erreur, du message (sans les identifiants ni les nombres), du service et du nom du span.
- **Trace** et **Logs** : la trace complète de l’événement sélectionné, et les logs écrits pendant celle-ci.
- **All events** : chaque événement de l’issue.


{#Assign-Prioritize-and-Get-Notified}
## Assigner, prioriser et être notifié

- **Assignee** : la personne responsable de l’issue.
- **Priority** : **Critical**, **Warning**, **Info** ou **Low**.
- **Notify** : la fréquence à laquelle monoscope vous prévient à nouveau tant que l’erreur continue, de **Every 10 min** à **Every 24 hrs**. Sélectionnez **Off** pour arrêter ces notifications.
- **External links** : collez l’URL d’une issue GitHub, GitLab, Jira ou Linear pour relier l’issue à votre outil de suivi.

Les nouvelles erreurs et les nouveaux endpoints sont envoyés vers vos [canaux de notification](/docs/dashboard/settings-pages/integrations/). Pour activer ou désactiver ces alertes, ouvrez **Settings** → **Project** et modifiez **Runtime error alerts** et **New endpoint alerts**.

{#Investigate-with-AI}
## Enquêter avec l’IA

Le panneau **AI analysis** de la page de l’issue affiche la **Likely cause** quand monoscope a analysé l’erreur. Deux boutons lancent une enquête IA depuis l’issue :

- **Investigate** ouvre le panneau IA. Posez des questions sur la cause, le nombre d’utilisateurs touchés ou un correctif. L’IA répond à partir de la télémétrie de cette issue.
- **Plan a fix** demande à l’IA un plan de correction étape par étape, avec les modifications de code et les fichiers et lignes de la stack trace.

Si vous connectez un dépôt, l’IA peut aussi lire le code. Voir [AI SRE](/docs/ai/ai-sre/).
