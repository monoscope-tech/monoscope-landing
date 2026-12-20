---
sourceHash: 2999bd381615467ca06abd36e66ad75baea166f4
title: AI SRE pour l’analyse de cause racine à partir de la vraie requête
description: 'Un AI SRE qui trouve la cause racine à partir de la requête et de la réponse complètes, ouvre le correctif en pull request, vérifie les PR face à la production et répond dans Slack.'
eyebrow: AI SRE
h1: Un AI SRE qui lit la vraie requête
pitch: 'Il enquête avec la requête et la réponse en échec sous les yeux, vérifie la production à intervalles réguliers, répond dans Slack et ouvre le correctif. Aucun second outil en dessous ne décide de ce qu’il a le droit de voir.'
preview_alt: 'monoscope signale dans Slack un changement cassant dans l’API d’un fournisseur, avec des liens vers la PR #491 et les 41 requêtes concernées.'
sections:
  - id: evidence
    eyebrow: Pourquoi il voit juste
    title: Les autres AI SRE lisent ce qu’un autre outil a gardé
    lead: 'Une couche d’IA posée sur Datadog ou Sentry voit des spans échantillonnés et des messages d’erreur. monoscope conserve lui-même chaque requête et chaque réponse, donc son IA part du payload en échec, de la trace qui l’entoure et du déploiement qui l’a précédé.'
    bullets:
      - title: 'La requête en échec, en entier'
        body: 'En-têtes, body et réponse de l’appel en échec, dans votre API ou celle d’un fournisseur, plus chaque appel similaire autour.'
      - title: Votre code au commit qui tournait
        body: 'Il lit le code source autour de la stack frame à la révision déployée, vos runbooks et vos déploiements GitHub récents.'
      - title: Les épisodes précédents du même problème
        body: 'Les récurrences retombent sur la même issue, et monoscope retrouve les incidents passés liés avant de supposer une nouvelle cause.'
  - id: routines
    eyebrow: Routines
    title: Vérifie la production selon le planning que vous fixez
    lead: "Une routine, c’est une instruction et un planning : toutes les 30 minutes, chaque matin à 09:00, chaque lundi. Elle interroge vos logs, traces, métriques et requêtes stockées, puis publie ce qu’elle a trouvé dans Slack ou dans le chat IA, ou reste silencieuse quand rien ne mérite d’être signalé."
    link_label: Comment fonctionnent les routines
    bullets:
      - title: 18 modèles pour commencer
        body: 'Daily operations briefing, Error regression radar, Dependency degradation digest, On-call handoff. Installez-en un et modifiez les instructions.'
      - title: 'Chaque nouvelle version, comparée'
        body: Deployment regression review compare les erreurs et la latence avant et après chaque déploiement.
      - title: Trouve ce que rien ne surveille
        body: Telemetry gap detector signale les services devenus silencieux. Alert quality review nomme les symptômes qu’aucun monitor n’a détectés et les monitors qui ne font que du bruit.
      - title: Ne publie que quand c’est utile
        body: 'Réglez une routine pour publier à chaque exécution, ou seulement quand elle a un résultat. Chacune cite les requêtes et les enregistrements sur lesquels elle s’appuie.'
  - id: fix
    eyebrow: De l’incident à la pull request
    title: De la requête en échec à un correctif que vous pouvez relire
    lead: 'Quand une issue s’ouvre, l’IA lit la requête qui l’a déclenchée, évalue la gravité et rédige la cause racine. Puis elle ouvre une pull request avec le correctif et y lie la requête qui le prouve.'
    bullets:
      - title: La gravité avant même d’ouvrir l’issue
        body: 'Les nouvelles erreurs reçoivent une cause racine et une catégorie. Les changements d’API sont classés critiques ou sans risque, avec le nombre de champs cassants.'
      - title: Une issue par problème
        body: 'Les erreurs reçoivent une empreinte, donc un bug qui touche des milliers de requêtes reste une seule issue. Un monitor qui se déclenche à nouveau rouvre son ancienne issue, historique compris.'
      - title: Rien n’est mergé tout seul
        body: Les correctifs arrivent sous forme de pull requests. Votre relecture et votre CI décident de ce qui part en production.
  - id: review
    eyebrow: Avant le merge
    title: 'Chaque pull request, vérifiée face à la production'
    lead: "Liez un dépôt GitHub et monoscope commente chaque pull request ouverte avec ce que le trafic réel dit des lignes modifiées : combien de requêtes les ont atteintes, combien ont échoué et quoi vérifier ensuite."
    bullets:
      - title: Rattaché aux lignes modifiées
        body: 'Les constats pointent vers un fichier et une ligne du diff, avec le nombre d’événements et d’erreurs en production.'
      - title: Dit quand il ne peut pas savoir
        body: 'Si le code modifié n’a encore reçu aucun trafic, le verdict indique une couverture inconnue.'
      - title: 'Consultatif, par dépôt'
        body: Les revues ne bloquent jamais un merge. Activez-les dépôt par dépôt et choisissez si les preuves s’affichent sur GitHub.
    github_review:
      title: Simplifier le handler de webhook Acme
      finding: "La nouvelle garde sort immédiatement quand <code>tracking_id</code> est absent, ce qui était le cas de 3 % des réponses d’acme-logistics cette semaine."
      verdict: À vérifier
      next_check: Rejouez une de ces réponses sur cette branche.
  - id: slack
    eyebrow: Dans Slack
    title: Posez-lui n’importe quelle question sur la production
    lead: "« Des commandes sont bloquées depuis ce matin. Acme a changé quelque chose ? » monoscope répond dans le fil à partir de vos logs, traces, métriques, requêtes stockées et déploiements, avec un graphique et des liens vers les requêtes utilisées. Les questions suivantes gardent le contexte."
    bullets:
      - title: Part de l’alerte
        body: 'Répondez dans le fil d’une alerte et il enquête sur cet incident, avec des preuves déjà centrées sur cet incident.'
      - title: Montre son raisonnement
        body: Une checklist de progression dans le fil affiche chaque requête au moment où elle s’exécute. Arrêtez l’enquête quand vous voulez.
      - title: Réservé aux membres de votre projet
        body: 'Les identités Slack sont liées aux comptes monoscope, et chaque question est vérifiée par rapport aux membres du projet.'
  - id: agents
    eyebrow: Votre agent de code
    title: Donnez les mêmes données de production à Claude Code et à Cursor
    lead: 'Un serveur MCP hébergé, une CLI conçue pour les agents et des skills Claude Code open source. Votre agent demande ce qui a cassé et récupère la requête et la réponse stockées, pas une supposition tirée du code.'
    link_label: Connecter votre agent
    code_label: terminal
    bullets:
      - title: Serveur MCP hébergé
        body: 'Une cinquantaine d’outils pour Claude Desktop, Cursor ou vos propres agents. Rien à installer.'
      - title: Une CLI qui répond en JSON
        body: 'Un seul binaire. Quand la sortie passe par un pipe, elle bascule en JSON au format stable, pour que scripts et agents analysent toujours la même chose.'
      - title: Skills Claude Code
        body: 'Enquêter sur un incident, trier les alertes d’astreinte, gérer les monitors et ajouter de l’instrumentation, dans Claude Code ou Codex.'
faqs:
  - q: "L’IA modifie-t-elle la production toute seule ?"
    a: 'Non. Les correctifs arrivent sous forme de pull requests qui passent par votre relecture et votre CI. Les routines ne peuvent pas agir sauf si vous autorisez des actions pour cette routine, et ses revues de pull requests se limitent à des commentaires. Votre relecture et votre CI décident de ce qui part en production.'
  - q: "Que lit-il que les autres AI SRE ne lisent pas ?"
    a: 'Les bodies de requête et de réponse de vos appels d’API et des appels que vous faites à vos fournisseurs, conservés sans échantillonnage sur Cloud, à côté des logs, des traces et des métriques. Les couches d’IA posées sur Datadog ou Sentry ne voient que ce que ces outils ont gardé.'
  - q: "Est-ce de l’AIOps, ou de l’analyse de cause racine par IA ?"
    a: "Il prend en charge la partie cause racine. Chaque nouvelle erreur reçoit une cause racine rédigée et une catégorie, et une enquête cite les requêtes, traces, logs et déploiements utilisés. Puis il ouvre une pull request avec le correctif. Il ne remplace pas votre processus d’incident ; il lui apporte des preuves."
  - q: "Ai-je besoin de votre SDK, ou OpenTelemetry suffit-il ?"
    a: 'N’importe quel exporter OpenTelemetry fonctionne pour les logs, les traces et les métriques. Les bodies de requête et de réponse viennent des SDK monoscope, qui masquent les champs que vous listez avant que quoi que ce soit ne quitte votre application.'
  - q: "Peut-il lire notre code ?"
    a: 'Seulement les dépôts que vous liez. Il lit le code source au commit exact qui a été déployé, vos runbooks et vos déploiements GitHub, donc sa réponse correspond au code qui a tourné.'
  - q: "Dois-je d’abord quitter Datadog ?"
    a: 'Non. Faites tourner monoscope à côté pendant une ou deux semaines et comparez ce que chacun détecte. Nous vous aidons à migrer exporters, dashboards et monitors quand vous êtes prêt.'
---
