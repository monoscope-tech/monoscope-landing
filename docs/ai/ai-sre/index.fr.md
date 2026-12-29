---
sourceHash: a4fcad75e38967e61048eef4b9f564c04a48014f
title: "AI SRE"
ogTitle: "AI SRE - Enquêter sur les incidents avec l’IA de monoscope"
---

{#AI-SRE}
# AI SRE

L’IA de monoscope enquête sur votre projet à votre place. Posez-lui une question en langage courant. Elle lance des requêtes sur vos logs, traces et métriques, lit vos issues, monitors et dashboards, puis répond avec les preuves : les requêtes qu’elle a lancées, les graphiques et les événements qui étayent chaque affirmation.

```=html
{% render "docs/components/shot", name: "ai-chat", alt: "Un fil d’enquête de l’IA avec les constats pour chaque service, un graphique des erreurs par service et les appels d’outils effectués par l’IA" %}
```

{#Start-an-Investigation}
## Lancer une enquête

Vous pouvez interroger l’IA de monoscope depuis plusieurs endroits :

- Vue **Agents** de la barre latérale : cliquez sur **New chat** et tapez une question, par exemple `Why did checkout errors go up after 14:00?`.
- **Issues** : sur la page d’une issue, cliquez sur **Investigate** pour poser une question sur cette issue, ou sur **Plan a fix** pour obtenir un plan de correction étape par étape. Voir [Issues](/docs/dashboard/dashboard-pages/issues/#Investigate-with-AI).
- **Explorer** : tapez une demande dans le champ **Ask AI**. L’IA écrit la requête pour vous. Voir [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/#Write-a-Query).
- **Palette de commandes** : appuyez sur `⌘K` et tapez une question.
- **Slack, Discord et WhatsApp** : posez la question à l’application monoscope dans un canal. Connectez-la d’abord sur la page [Integrations](/docs/dashboard/settings-pages/integrations/).

Chaque enquête est enregistrée comme une conversation. Ouvrez **Conversations** dans la vue **Agents** pour les voir, regroupées par **Today**, **This week** et **Older**.

{#What-the-AI-Can-Do}
## Ce que l’IA peut faire

L’IA utilise les mêmes données que celles que vous voyez dans l’application :

- Lancer des requêtes sur les logs, les spans et les métriques, et tracer des graphiques des résultats.
- Lire les issues, monitors, dashboards, endpoints, patterns de logs et incidents.
- Lire les déploiements récents, pour comparer le comportement avant et après une release.
- Lire votre code, si vous connectez un dépôt (voir plus bas).
- Publier les résultats dans Slack.

Dépliez **tool calls** sous une réponse pour voir chaque requête lancée par l’IA. Prenez la réponse comme point de départ et vérifiez les preuves avant d’agir.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>L’usage de l’IA est mesuré et facturé au tarif de votre projet. Voir les <a href="/pricing/">tarifs</a>.</p>
</div>
```

{#Turn-a-Question-into-a-Routine}
## Transformer une question en routine

Si vous posez la même question tous les jours, planifiez-la. Cliquez sur **Schedule** en haut d’une conversation, ou sélectionnez **Make daily routine**. L’IA exécute alors le prompt selon un planning et publie le résultat. Voir [Routines](/docs/ai/routines/).

{#Connect-Your-Code}
## Connecter votre code

Ouvrez **Repositories** dans la barre latérale pour connecter les dépôts derrière vos services. Vous pouvez connecter GitHub avec la GitHub App, ou GitHub, GitLab, Bitbucket et Gitea avec un jeton d’accès. Reliez ensuite chaque service à son dépôt.

Quand un dépôt est connecté :

- **Contexte du code source** : l’IA et la page de l’issue lisent le code en échec à partir des chemins d’une stack trace.
- **[Revues d’impact en production](/docs/ai/impact-reviews/)** : monoscope relit le code modifié avec les preuves de production des services associés. Activez la connexion GitHub App et la routine de revue. Les [preuves](/docs/ai/proofs/) peuvent enregistrer le comportement sur les deux révisions.
- **Synchronisation de la configuration** : les dashboards peuvent être conservés sous forme de fichiers YAML dans le dépôt. Voir [Dashboards as code](/docs/dashboard/dashboard-pages/dashboard/#Dashboards-as-Code).

{#Use-the-AI-from-Your-Coding-Agent}
## Utiliser l’IA depuis votre agent de code

Pour donner à Claude Code, Cursor ou un autre agent de code le même accès à votre télémétrie, utilisez la [CLI et les skills](/docs/ai/cli/) ou le [serveur MCP](/docs/ai/mcp/).
