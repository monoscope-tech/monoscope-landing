---
sourceHash: 5cdf16cd06f3c7ec735eccb6c90cdc4ee9fecf04
title: 'Backend OpenTelemetry pour les logs, les traces et les métriques'
description: "Un backend OpenTelemetry : pointez n’importe quel SDK ou collector OTel vers monoscope et cherchez dans les logs, les traces et les métriques ensemble. Aucun agent propriétaire. Open source."
eyebrow: OpenTelemetry
h1: Le backend OpenTelemetry qui conserve la requête
pitch: 'Pointez n’importe quel SDK ou collector OpenTelemetry vers monoscope et vos logs, traces et métriques arrivent au même endroit, sans agent propriétaire. Ajoutez notre SDK et l’AI SRE lit aussi le body de chaque requête et de chaque réponse.'
sections:
  - id: collector
    eyebrow: Collector OpenTelemetry
    title: 'Un exportateur à changer, aucun nouvel agent'
    lead: 'monoscope reçoit l’OTLP en gRPC et en HTTP sur https://otel.monoscopehq.com. Gardez le collector, les receivers et les processors que vous utilisez aujourd’hui, ajoutez un exportateur et votre clé d’API, et les données commencent à arriver.'
    link_label: Guide de configuration OpenTelemetry
    code_label: otel-collector.yaml · ajouter monoscope comme exportateur
    bullets:
      - title: N’importe quel langage
        body: "Rust, Ruby, Scala, C++, Swift : n’importe quel SDK OpenTelemetry exporte directement vers monoscope avec quatre variables d’environnement."
      - title: Gardez votre pipeline
        body: Envoyez depuis le même collector vers monoscope et votre fournisseur actuel le temps de les comparer.
      - title: Prometheus aussi
        body: 'Envoyez vos métriques Prometheus via le collector, ou laissez monoscope scraper vos endpoints.'
  - id: one-store
    eyebrow: Un seul backend
    title: 'Logs, traces et métriques, interrogés ensemble'
    lead: 'Les logs et les spans partagent une seule table, donc une ligne de log s’affiche dans la trace qui l’a écrite. Les métriques s’interrogent avec le même KQL, et n’importe quelle requête devient un widget de dashboard ou un monitor.'
    link_label: Tracing distribué
    bullets:
      - title: Cascade de trace
        body: 'Chaque span d’une requête à travers les services, avec ses requêtes en base, ses appels sortants et ses logs dans l’ordre.'
      - title: Carte des services
        body: "Construite à partir de vos spans : quel service appelle lequel, avec le débit de requêtes, les erreurs et la latence sur chaque lien."
      - title: Des dashboards pour démarrer
        body: 'Des modèles pour l’OpenTelemetry Collector, Kubernetes, PostgreSQL, Redis, nginx et d’autres.'
  - id: bodies
    eyebrow: Au-delà du span
    title: Nos SDK ajoutent les bodies de requête et de réponse
    lead: 'Un span OpenTelemetry seul indique que POST /v1/payments a renvoyé 502. Nos SDK pour Node.js, Python, Go, PHP, Java, .NET et Elixir s’appuient sur OpenTelemetry et ajoutent les en-têtes, le body de la requête et le body de la réponse, pour les appels entrants et ceux que vous faites à vos fournisseurs.'
    link_label: Choisir un SDK
    bullets:
      - title: Toujours de l’OpenTelemetry
        body: 'Les SDK émettent des spans et des attributs OTel standard, donc le reste de votre instrumentation continue de fonctionner.'
      - title: Masqués dans votre application
        body: 'Listez les en-têtes et les chemins JSON comme $.password, et ils sont retirés avant tout envoi.'
      - title: Ce que lit l’AI SRE
        body: 'Les enquêtes partent de la requête et de la réponse en échec, pas d’un nom de span et d’un code de statut.'
  - id: quality
    eyebrow: Qualité de la télémétrie
    title: Des routines qui vérifient votre instrumentation
    lead: Les configurations OpenTelemetry dérivent. Les routines tournent à intervalles réguliers et publient dans Slack quand quelque chose doit être corrigé.
    link_label: Ce que font aussi les routines
    bullets:
      - title: Telemetry gap detector
        body: 'Cette routine signale les services qui étaient actifs et ont cessé d’envoyer des logs, des traces ou des métriques.'
      - title: Trace correlation audit
        body: Cette routine trouve les logs et les spans qui ne peuvent pas être reliés parce que le contexte de trace manque.
      - title: Telemetry quality check
        body: 'Cette routine liste les attributs de service, d’environnement et de version manquants ou incohérents, classés par impact.'
faqs:
  - q: "Ai-je besoin du SDK monoscope ?"
    a: 'Non. N’importe quel SDK ou collector OpenTelemetry envoie logs, traces et métriques. Nos SDK ajoutent les bodies de requête et de réponse, avec masquage.'
  - q: "Quels protocoles acceptez-vous ?"
    a: 'L’OTLP en gRPC et en HTTP, tous deux sur https://otel.monoscopehq.com (port 443). Envoyez votre clé d’API comme attribut de ressource ou en-tête x-api-key.'
  - q: "Puis-je envoyer vers monoscope et mon fournisseur actuel en même temps ?"
    a: Oui. Ajoutez monoscope comme second exportateur dans votre collector et comparez les deux pendant une ou deux semaines avant de basculer.
  - q: "Comment est-ce facturé ?"
    a: "À l’événement, pas à l’hôte. Gratuit jusqu’à 10 000 événements par jour ; Cloud coûte 29 $US par mois pour 20 millions d’événements, puis 1 $US par million. Métriques : 20 M de points inclus, puis 1 $US par 10 M."
  - q: "Puis-je l’auto-héberger ?"
    a: Oui. monoscope est open source sous AGPL. Faites-le tourner sur vos propres serveurs et pointez vos collectors vers lui.
---
