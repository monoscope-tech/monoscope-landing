---
sourceHash: 954f10b3d0a1f0ec7c8ad2834c54f6d57a0245a2
title: Gestion des logs avec la requête derrière chaque ligne
description: "Gestion des logs sur OpenTelemetry : cherchez dans les logs en langage courant ou en KQL, voyez la requête et la trace derrière chaque ligne, et recevez une issue quand un nouveau pattern apparaît."
eyebrow: Gestion des logs
h1: La gestion des logs avec la requête derrière chaque ligne
pitch: "Collectez et interrogez les logs de chaque service, et créez des alertes dessus, pour 1 $US par million d’événements. Chaque ligne renvoie à la requête et à la trace qui l’ont écrite, donc l’AI SRE lit le payload."
sections:
  - id: context
    eyebrow: Contexte
    title: Ouvrez la requête derrière n’importe quelle ligne de log
    lead: "« payment failed for order 8812 » vous dit que quelque chose a cassé. Dans monoscope, la même ligne ouvre la requête qui l’a écrite : les en-têtes et le body que votre API a reçus, la réponse qu’elle a envoyée et la trace autour."
    link_label: Logs et traces dans l’Explorer
    bullets:
      - title: Des logs reliés aux traces
        body: 'Les logs qui portent un trace ID s’affichent dans cette trace, à côté du span qui les a écrits et des appels à la base de données et aux fournisseurs autour.'
      - title: Bodies de requête et de réponse
        body: 'Avec nos SDK, la requête entrante et chaque appel sortant conservent leurs bodies. Les bodies n’alourdissent pas le prix.'
      - title: Ce que lit l’AI SRE
        body: 'Quand une issue s’ouvre, l’IA part de ces lignes de log, de cette requête et de cette trace, donc son compte rendu cite ce qui s’est passé.'
  - id: search
    eyebrow: Analyse des logs
    title: 'Demandez en langage courant, ou écrivez la requête'
    lead: "Tapez « requêtes qui ont pris plus d’une seconde » et monoscope écrit duration > 1s. Relisez la requête, modifiez-la, enregistrez-la. Les facettes sur le service, le niveau et le code de statut affichent les comptes avant que vous cliquiez."
    link_label: Référence du langage de requête
    code_label: 'KQL · logs d’erreur par service, dernière heure'
    bullets:
      - title: "Des patterns, pas 40 000 lignes"
        body: 'Les lignes similaires sont regroupées en patterns avec un compteur, pour que le nouveau pattern ressorte.'
      - title: Live tail
        body: 'Affichez les nouveaux logs en continu dès leur arrivée, filtrés par la requête que vous êtes déjà en train d’exécuter.'
      - title: Une seule requête partout
        body: 'Le même KQL s’exécute dans l’Explorer, les dashboards, les monitors, la CLI et le serveur MCP.'
  - id: monitoring
    eyebrow: Monitoring des logs
    title: Les nouveaux patterns et les pics ouvrent une issue
    lead: 'Vous n’avez pas besoin de savoir sur quelle ligne de log créer une alerte. Un pattern de message que monoscope n’a jamais vu, ou dont le débit bondit par rapport à sa référence, devient une issue avec des lignes d’exemple et les requêtes qui les expliquent.'
    link_label: Comment fonctionnent les issues
    bullets:
      - title: Aucune règle pour démarrer
        body: 'Les nouveaux patterns et les variations de débit sont détectés à partir de votre trafic, service par service.'
      - title: Des monitors sur n’importe quelle requête de logs
        body: 'Ajoutez des seuils à n’importe quelle requête et envoyez les alertes vers Slack, Discord, PagerDuty, WhatsApp ou par e-mail.'
      - title: 'Le bruit, repéré pour vous'
        body: 'La routine Noisy log sources classe les services et les messages qui produisent le plus de volume évitable, avec les changements de niveau de log à faire.'
  - id: collect
    eyebrow: Logs centralisés
    title: 'Chaque service, hôte et pod, via OpenTelemetry'
    lead: 'Envoyez des logs depuis n’importe quel SDK OpenTelemetry, ou pointez un collector vers vos fichiers de log, vos pods Kubernetes et syslog. Aucun agent propriétaire à installer.'
    link_label: Collecter les logs de votre infrastructure
    bullets:
      - title: Logs applicatifs
        body: 'Nos SDK pour Node.js, Python, Go, PHP, Java, .NET et Elixir, ou n’importe quel SDK OpenTelemetry.'
      - title: 'Fichiers, pods et syslog'
        body: 'Le receiver filelog du collector lit /var/log, les logs des pods Kubernetes et les logs d’accès nginx ou Apache.'
      - title: Facturé à l’événement
        body: "Gratuit jusqu’à 10 000 événements par jour. Cloud coûte 29 $US par mois pour 20 millions d’événements, puis 1 $US par million, avec 30 jours de rétention."
faqs:
  - q: "Qu’est-ce qui compte comme un événement ?"
    a: 'Une ligne de log, un span ou une requête d’API est un événement, quelle que soit sa taille. Les bodies de requête et de réponse ne sont pas comptés en plus.'
  - q: "Ai-je besoin de votre SDK pour envoyer des logs ?"
    a: Non. N’importe quel SDK ou collector OpenTelemetry fonctionne. Nos SDK ajoutent les bodies de requête et de réponse et masquent les champs que vous listez avant que quoi que ce soit ne quitte votre application.
  - q: "Peut-il remplacer notre stack ELK ou Splunk ?"
    a: "Pour les logs applicatifs et d’infrastructure, oui : recherche, patterns, dashboards, monitors et live tail. Faites d’abord tourner les deux en parallèle pendant une ou deux semaines, et nous vous aiderons à migrer vos recherches enregistrées et vos alertes."
  - q: "Chaque log est-il conservé ?"
    a: "Sur Cloud, chaque log que vous envoyez est conservé 30 jours. L’offre gratuite couvre 10 000 événements par jour."
  - q: "Puis-je l’auto-héberger ?"
    a: 'Oui. monoscope est open source sous AGPL, et vous pouvez le faire tourner sur vos propres serveurs.'
---
