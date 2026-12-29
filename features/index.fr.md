---
sourceHash: 725072ba6959e8c94f7ec179fec3e6cd379fba2f
title: "Produit : un AI SRE adossé à une observabilité qui conserve la requête"
description: 'monoscope conserve chaque requête et chaque réponse d’API à côté de vos logs, traces et métriques, et son AI SRE lit cet historique pour enquêter et ouvrir le correctif.'
eyebrow: Produit
h1: L’AI SRE qui conserve ses propres preuves
pitch: 'monoscope conserve chaque requête et chaque réponse d’API, les vôtres et celles de vos fournisseurs, à côté de vos logs, traces et métriques. Son IA lit cet historique pour enquêter, répondre dans Slack et ouvrir le correctif.'
preview_alt: 'monoscope signale dans Slack un changement cassant dans l’API d’un fournisseur, avec des liens vers la PR #491 et les 41 requêtes concernées.'
sections:
  - id: error-tracking
    eyebrow: Sachez ce qui se passe · Suivi des erreurs
    title: 'Chaque erreur, avec la requête qui l’a causée'
    lead: 'Exceptions, crashs et nouveaux patterns de logs deviennent des issues, chacune avec les en-têtes, le body et la réponse tels qu’ils étaient. Les alertes arrivent dans Slack, PagerDuty ou par e-mail avant qu’un client vous écrive.'
    link_label: Suivi des erreurs
  - id: api-monitoring
    eyebrow: Sachez ce qui se passe · Monitoring d’API
    title: Les changements cassants dans les API que vous exposez et celles que vous appelez
    lead: 'Chaque appel entrant et sortant, avec ses bodies. Quand un fournisseur retire un champ et renvoie toujours 200 OK, vous recevez une issue avec les requêtes qui le montrent.'
    link_label: Monitoring d’API
  - id: dashboards
    eyebrow: Sachez ce qui se passe · Métriques et dashboards
    title: Des dashboards et des alertes sur n’importe quelle requête
    lead: 'Tracez la latence, le trafic et les erreurs à partir des logs, des traces et des métriques, gardez vos dashboards sous forme de code dans votre dépôt, et passez d’un pic aux requêtes qui l’expliquent en un clic.'
    link_label: Métriques et dashboards
  - id: ai-sre
    eyebrow: Corrigez-le · AI SRE
    title: Un AI SRE qui lit la vraie requête
    lead: 'Des routines vérifient la production à intervalles réguliers et publient ce qu’elles trouvent. L’IA répond aux questions dans Slack, commente les pull requests avec ce que dit le trafic de production et ouvre le correctif, toujours à partir de la requête sans échantillonnage, pas d’un span échantillonné.'
    link_label: AI SRE
  - id: logs-and-traces
    eyebrow: Prouvez-le · Logs et traces
    title: 'Chaque log, chaque span et chaque requête, avec son body'
    lead: 'Cherchez dans les logs, les traces et les appels d’API depuis un seul explorateur. Ouvrez n’importe quelle requête pour voir ce qui a été envoyé et ce qui est revenu, puis la trace et les logs autour.'
    link_label: Logs et traces
  - id: session-replay
    eyebrow: Prouvez-le · Session replay
    title: 'L’écran du client, et la requête derrière'
    lead: 'Rejouez la session au moment où ça a cassé, avec le toast d’erreur et la console, puis passez directement à la requête backend qu’elle a déclenchée.'
    link_label: Session replay
  - id: byob-s3
    eyebrow: Prouvez-le · Votre propre bucket
    title: Votre bucket S3 devient la base de données
    lead: "Ajoutez votre propre bucket (199 $US/mois) et chaque requête, log, span, métrique et replay y est écrit en Delta Lake et Parquet ouverts. Rétention illimitée, interrogeable depuis monoscope, DuckDB ou n’importe quel client Postgres."
    link_label: Votre propre bucket S3
    code_label: 'duckdb · vos données, depuis votre bucket'
faqs:
  - q: "monoscope est-il un AI SRE ou un outil d’observabilité ?"
    a: "Les deux, dans un seul produit. La partie observabilité conserve les requêtes, les logs, les traces et les métriques ; l’IA travaille à partir de cet historique. Aucun second fournisseur en dessous ne décide de ce qu’elle peut voir."
  - q: "Combien ça coûte ?"
    a: "Gratuit jusqu’à 10 000 événements par jour. Cloud coûte 29 $US par mois pour 20 millions d’événements, puis 1 $US par million. Les bodies de requête n’alourdissent pas le prix."
  - q: "Où sont stockées mes données ?"
    a: 'Sur monoscope Cloud aux États-Unis ou dans l’UE, dans votre propre bucket S3, ou sur vos propres serveurs avec l’édition open source (AGPL 3.0).'
  - q: "Êtes-vous certifiés SOC 2 ?"
    a: 'Notre audit SOC 2 Type II est en cours. Suivez-le dans notre <a href="https://trust.inc/monoscope" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">Trust Center</a>. En attendant, nous signons des DPA, hébergeons aux États-Unis ou dans l’UE, masquons les données dans le SDK avant qu’elles quittent votre application, et le code qui traite vos données est open source.'
  - q: "Dois-je d’abord remplacer mes outils actuels ?"
    a: 'Non. Pointez un exporter OpenTelemetry vers monoscope, faites-le tourner à côté de Datadog ou Sentry pendant une ou deux semaines, et comparez ce que chacun détecte.'
---
