---
sourceHash: 239849fe13363e813e9fb1316130557098821377
title: Une software factory qui part de la production
description: "Donnez à vos agents de code les données de production via MCP et la CLI, ou laissez monoscope exécuter sa propre boucle : surveiller la production, trouver les correctifs, ouvrir la pull request."
eyebrow: Software factory
h1: La boucle qualité de votre software factory
pitch: "Branchez monoscope sur les agents de code que vous utilisez déjà, pour qu’ils lisent la production avant d’écrire du code. Ou laissez-le exécuter sa propre boucle : surveiller la production, trouver quoi corriger, ouvrir la pull request."
sections:
  - id: agents
    eyebrow: Votre software factory
    title: Branchez-vous sur les agents que vous utilisez déjà
    lead: "Claude Code, Cursor, Codex, Warp ou un agent que vous avez écrit vous-même : pointez-le vers le serveur MCP hébergé et il peut chercher dans les requêtes, logs, traces et issues derrière le code qu’il s’apprête à modifier. La même clé d’API que la CLI et l’API REST."
    link_label: Connecter votre agent
    code_label: 'mcpServers · Claude Code, Cursor et tout client qui lit ce format'
    bullets:
      - title: Serveur MCP hébergé
        body: 'Chaque opération de l’API publique est un outil, plus analyze_issue, find_error_patterns et search_events_nl. Rien à installer ni à maintenir en marche.'
      - title: Une CLI pour les shells et la CI
        body: 'Un seul binaire. Quand la sortie passe par un pipe, elle bascule en JSON au format stable, pour que les agents et les jobs de CI analysent toujours la même chose.'
      - title: Des skills pour Claude Code
        body: 'investigate, triage, manage, instrument et kql-reference transforment une question en langage courant en appels CLI adaptés.'
  - id: loop
    eyebrow: Sa propre boucle
    title: Surveille la production et ouvre la pull request
    lead: 'Les routines s’exécutent selon le planning que vous fixez et vérifient les performances, les erreurs, la télémétrie et les déploiements. Quand l’une d’elles trouve quelque chose qui mérite d’être changé, monoscope écrit la modification sur votre dépôt et ouvre une pull request en brouillon avec les requêtes qui la justifient.'
    link_label: Comment fonctionnent les routines
    bullets:
      - title: Endpoints lents
        body: 'Slow endpoint watch tourne toutes les heures et nomme les endpoints qui ont ralenti, avec les traces correspondantes.'
      - title: Les erreurs qui reviennent
        body: 'Error regression radar signale les erreurs qui sont revenues ou ont augmenté, regroupées en une issue par problème.'
      - title: Chaque nouvelle version
        body: Deployment regression review compare les erreurs et la latence avant et après chaque déploiement.
      - title: Les trous dans votre télémétrie
        body: 'Telemetry gap detector trouve les services qui ont cessé d’envoyer des logs, des traces ou des métriques.'
  - id: requests
    eyebrow: Ce que demandent les utilisateurs
    title: Construit ce que vos utilisateurs demandent
    lead: "Demandez une fonctionnalité dans Slack ou dans l’application, et monoscope la transforme en travail d’implémentation sur votre dépôt : il lit le code au commit déployé, vérifie comment les endpoints concernés sont utilisés en production et ouvre une pull request que vous relirez."
    bullets:
      - title: Depuis Slack ou l’application
        body: Demandez dans un fil de canal ou dans le chat IA. Les questions suivantes gardent le contexte de la demande.
      - title: Calibré sur le trafic réel
        body: 'Il retrouve les requêtes qui atteignent le code qu’il modifie, pour que le plan corresponde à l’usage réel de l’endpoint.'
      - title: Les retours deviennent des issues
        body: 'Les retours que vos utilisateurs envoient depuis votre produit arrivent sous forme d’issue, à côté des requêtes qui les entourent.'
  - id: review
    eyebrow: Avant le merge
    title: 'Chaque pull request, vérifiée face à la production'
    lead: "Quel qu’en soit l’auteur, une personne, votre agent ou monoscope, chaque pull request ouverte reçoit un commentaire avec ce que le trafic réel dit des lignes modifiées : combien de requêtes les ont atteintes, combien ont échoué et quoi vérifier avant de merger."
    link_label: Connecter un dépôt
    bullets:
      - title: Rattaché aux lignes modifiées
        body: 'Les constats pointent vers un fichier et une ligne du diff, avec le nombre d’événements et d’erreurs en production.'
      - title: Dit quand il ne peut pas savoir
        body: 'Si le code modifié n’a encore reçu aucun trafic, le verdict indique une couverture inconnue.'
      - title: 'Consultatif, par dépôt'
        body: Les revues ne bloquent jamais un merge. Activez-les dépôt par dépôt avec la GitHub App.
    github_review:
      title: Relancer le traitement des webhooks Stripe en cas de 5xx
      finding: 'Cette semaine, 57 requêtes ont transmis un id d’événement Stripe que ce handler avait déjà traité. Une nouvelle tentative ici les exécuterait deux fois.'
      verdict: À vérifier
      next_check: Confirmez que le handler ignore les id d’événement qu’il a déjà traités.
  - id: memory
    eyebrow: Retours
    title: Apprend de ce que votre équipe lui dit
    lead: 'Les réponses dans Slack, les commentaires sur ses pull requests et les corrections dans l’application alimentent une mémoire conservée par projet. La prochaine enquête, routine ou pull request part de ce que votre équipe a déjà dit.'
    bullets:
      - title: Une mémoire par projet
        body: 'Ce qu’il apprend reste avec le projet, pas avec un seul fil de discussion.'
      - title: Depuis chaque canal
        body: 'Les fils Slack, les revues GitHub et le chat IA alimentent tous la même mémoire.'
      - title: Vos agents de code la lisent aussi
        body: Les agents connectés via MCP ou la CLI reçoivent le même contexte de projet que celui qu’utilise monoscope.
faqs:
  - q: "Qu’entendez-vous par software factory ?"
    a: "Une organisation où des agents de code écrivent, testent et ouvrent des pull requests, et où des personnes relisent ce qui part en production. monoscope s’y intègre de deux façons : il donne à vos agents les données de production, et il exécute sa propre boucle, de la production à la pull request."
  - q: "Est-ce qu’il merge ou déploie quoi que ce soit tout seul ?"
    a: Non. Ses pull requests sont des brouillons et ses revues des commentaires. Vos relecteurs et votre CI décident de ce qui est mergé et mis en production.
  - q: "Dois-je remplacer les agents de code que nous utilisons ?"
    a: 'Non. Gardez Claude Code, Cursor, Codex ou vos propres agents. Connectez-les via MCP ou la CLI avec une clé d’API de projet, et ils interrogent les mêmes données que l’IA de monoscope.'
  - q: "Quelles données de production les agents voient-ils ?"
    a: 'Logs, traces, métriques, issues, déploiements et, avec nos SDK, les bodies de requête et de réponse de vos appels d’API et des appels que vous faites à vos fournisseurs, sans échantillonnage sur les offres payantes.'
  - q: "Peut-il lire notre code ?"
    a: 'Seulement les dépôts que vous liez. Il lit le code source au commit qui a été déployé, donc ses modifications et ses revues correspondent au code qui a tourné.'
---
