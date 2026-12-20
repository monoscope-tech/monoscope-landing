---
sourceHash: 3fed82dbd1bb25808e446301cecea4a75888bd64
title: 'Métriques, dashboards et alertes sur n’importe quelle requête'
description: 'Des dashboards issus de 20 modèles ou de votre propre KQL, des alertes sur n’importe quelle requête, l’infrastructure et une carte des services, le tout conservé en YAML que vous pouvez relire dans une PR.'
eyebrow: Métriques et dashboards
h1: Des dashboards et des alertes sur chaque requête
pitch: 'Tracez la latence, le trafic et les erreurs à partir de vos logs, traces et métriques. Créez une alerte sur n’importe quelle requête, et passez d’un pic aux requêtes qui l’expliquent en un clic.'
preview_alt: 'Volume de requêtes, latence et taux d’erreur du checkout sur la dernière heure.'
sections:
  - id: dashboards
    eyebrow: Dashboards
    title: 'Partez d’un modèle, modifiez tout'
    lead: '20 modèles couvrent Kubernetes, PostgreSQL, MySQL, Redis, nginx, RabbitMQ, Docker, l’OpenTelemetry Collector et d’autres. Chaque widget est une requête que vous pouvez ouvrir et modifier.'
    link_label: Construire un dashboard
    bullets:
      - title: Des widgets adaptés à la question
        body: 'Série temporelle, statistique, top, tableau, camembert, distribution, heatmap, flame graph et carte des services.'
      - title: Du graphique à la requête
        body: Ouvrez n’importe quel widget dans l’Explorer pour voir les logs et les requêtes derrière la courbe.
      - title: Variables et vues enregistrées
        body: 'Filtrez tout un dashboard par service ou par environnement, et enregistrez les vues que votre équipe consulte chaque jour.'
  - id: monitors
    eyebrow: Alertes
    title: Une alerte sur n’importe quelle requête
    lead: 'N’importe quelle requête KQL ou n’importe quel widget de dashboard peut devenir un monitor. Définissez un seuil d’avertissement et un seuil d’alerte, la durée pendant laquelle il doit être dépassé, et quand notifier à nouveau.'
    link_label: Référence du langage de requête
    code_label: 'KQL · latence p95 du checkout en ms, par minute'
    bullets:
      - title: Des seuils avec rétablissement
        body: 'Des niveaux d’avertissement, d’alerte et de rétablissement, pour qu’une valeur qui oscille autour du seuil ne vous réveille pas dix fois.'
      - title: Checks d’uptime et de cron
        body: 'Sondez des URL à intervalles réguliers, et sachez quand un job nocturne cesse de se signaler.'
      - title: Là où votre équipe se trouve déjà
        body: 'Slack, Discord, PagerDuty, WhatsApp et e-mail, avec la valeur, le seuil et un graphique.'
  - id: infrastructure
    eyebrow: Infrastructure
    title: 'Hôtes, conteneurs et liens entre services'
    lead: "monoscope construit un inventaire à partir des données OpenTelemetry que vous envoyez déjà : hôtes, conteneurs, images et ressources Kubernetes, plus une carte des services qui s’appellent entre eux."
    link_label: Envoyer des métriques avec OpenTelemetry
    bullets:
      - title: Carte des services
        body: 'Débit de requêtes, erreurs et latence par service, plus les bases de données, les files d’attente et les API tierces qu’ils appellent.'
      - title: Carte des hôtes et conteneurs
        body: 'CPU et mémoire par hôte, pod et conteneur, filtrés par cluster, namespace ou région.'
      - title: Métriques incluses
        body: "20 M de points de métriques par mois sont inclus avec Cloud, puis 1 $US par 10 M. Aucun frais par hôte ni par métrique personnalisée."
  - id: as-code
    eyebrow: En tant que code
    title: Des dashboards et des monitors que vous pouvez relire
    lead: 'Exportez n’importe quel dashboard ou monitor en YAML, gardez-le dans votre dépôt et appliquez-le depuis la CI. Les modifications passent par une pull request, comme le reste de votre code.'
    link_label: Référence de la CLI
    code_label: CLI monoscope
    bullets:
      - title: Un YAML aller-retour
        body: 'Exportez, modifiez, appliquez. Appliquer deux fois le même fichier ne change rien.'
      - title: Synchronisé via GitHub
        body: Connectez un dépôt et les modifications de dashboards et de monitors arrivent sous forme de pull requests.
      - title: Votre agent peut les modifier
        body: Claude Code et d’autres agents gèrent les monitors et les dashboards avec la CLI et les skills monoscope.
faqs:
  - q: "Puis-je apporter mes métriques Prometheus ?"
    a: 'Oui. Envoyez-les via l’OpenTelemetry Collector, ou laissez monoscope scraper vos endpoints Prometheus.'
  - q: "Comment les métriques sont-elles facturées ?"
    a: "Cloud inclut 20 M de points de métriques par mois ; au-delà, c’est 1 $US par 10 M. Aucun frais par hôte ni par métrique personnalisée."
  - q: "Puis-je migrer mes dashboards Datadog ?"
    a: Il n’y a pas d’import automatique. Nous vous aidons gratuitement à reconstruire vos principaux dashboards et monitors dans le cadre de votre migration depuis Datadog.
  - q: "À quoi ressemble une alerte ?"
    a: 'Elle affiche la valeur, le seuil franchi et un graphique, avec des liens vers l’issue et le monitor. De là, la requête s’ouvre dans l’Explorer avec les requêtes correspondantes.'
---
