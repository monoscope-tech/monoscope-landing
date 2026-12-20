---
sourceHash: 311526bd5e4cffd32c2df2c8d92648e83c668833
title: Monitoring des performances applicatives avec le payload de la requête lente
description: "Monitoring des performances applicatives sur OpenTelemetry : latence, erreurs et Apdex par endpoint, requêtes N+1 et requêtes lentes signalées, et la trace de la requête lente."
eyebrow: APM
h1: Le monitoring des performances jusqu’à la requête lente
pitch: "Latence, débit, taux d’erreur et Apdex pour chaque service et chaque endpoint, à partir de vos traces OpenTelemetry. Cliquez sur un pic de p95 et l’AI SRE lit lui-même la requête lente : sa trace, ses requêtes SQL et son body."
sections:
  - id: endpoints
    eyebrow: Par endpoint
    title: Les signaux clés pour chaque service et chaque route
    lead: 'Le dashboard Overview lit vos traces et affiche le trafic, la latence p95, le taux d’erreur et l’Apdex par service. Choisissez un service et chaque endpoint a la même ventilation.'
    link_label: Comment fonctionnent les dashboards
    bullets:
      - title: De p50 à p99
        body: 'Les percentiles de latence dans le temps pour chaque endpoint, avec les requêtes par code de statut à côté.'
      - title: Apdex par service
        body: "Les requêtes sous 500 ms comptent comme satisfaisantes, sous 2 s comme tolérables, pour qu’un seul chiffre suive le ressenti."
      - title: Où passe le temps
        body: "Le temps passé dans chaque opération en aval : la requête SQL, l’appel au cache, l’API du fournisseur."
  - id: slow-request
    eyebrow: La requête lente
    title: De la courbe p95 à la requête qui en est responsable
    lead: 'Chaque endpoint liste ses traces les plus lentes. Ouvrez-en une et vous voyez où sont passées 3,4 secondes, span par span, avec le body de requête et de réponse qui l’a ralentie.'
    link_label: Tracing distribué
    bullets:
      - title: Une cascade par requête
        body: 'Chaque span à travers les services, avec les requêtes en base, les nouvelles tentatives et les appels sortants dans l’ordre.'
      - title: Le payload qui était lent
        body: "Un panier de 4 Mo ou une recherche avec 900 filtres apparaît dans le body, pas seulement dans la durée."
      - title: Les fournisseurs sur la même trace
        body: 'Les appels aux API de paiement, de livraison et de KYC sont chronométrés et conservés à côté de vos propres spans.'
  - id: database
    eyebrow: Performance de la base de données
    title: Les requêtes N+1 et les requêtes lentes deviennent des issues
    lead: 'Toutes les heures, monoscope cherche la même requête SQL répétée au sein d’une requête HTTP et les requêtes SQL qui prennent trop de temps. Chacune ouvre une issue avec l’endpoint sous lequel elle a tourné, le nombre de répétitions et le temps qu’elle a coûté.'
    bullets:
      - title: Détection des N+1
        body: 'La requête SQL répétée, normalisée, avec le span parent et l’endpoint racine qui l’a émise.'
      - title: Requêtes lentes
        body: 'La requête SQL, le système de base de données et la latence ajoutée, reliés à une trace d’exemple.'
      - title: Une issue par requête SQL
        body: 'La même requête lente sur des milliers de requêtes HTTP reste une seule issue, avec un compteur.'
  - id: ai
    eyebrow: AI SRE
    title: Des régressions trouvées avant même d’ouvrir le dashboard
    lead: 'Les routines comparent chaque heure à sa référence et publient dans Slack quand quelque chose a ralenti, avec les requêtes et les traces derrière le constat. Elles restent silencieuses quand rien ne mérite d’être signalé.'
    link_label: Comment fonctionne l’AI SRE
    bullets:
      - title: Slow endpoint watch
        body: "Les endpoints dont le p95 ou le p99 s’est nettement dégradé par rapport à l’habitude, avec assez de trafic pour être crédibles."
      - title: Dependency degradation digest
        body: 'Les services en aval, bases de données et API qui ont ralenti ou commencé à échouer, et qui les appelle.'
      - title: Deployment regression review
        body: 'Les erreurs et la latence avant et après chaque nouvelle version d’un service, une fois par jour.'
faqs:
  - q: "Ai-je besoin d’un agent monoscope sur chaque hôte ?"
    a: 'Non. L’APM vient des traces OpenTelemetry, de nos SDK ou de n’importe quel SDK OpenTelemetry. Pas d’agent par hôte, pas de frais par hôte.'
  - q: "Combien coûte l’APM ?"
    a: "Tracer 20 millions de spans sur 25 hôtes coûte 29 $US par mois sur monoscope Cloud. Les frais par hôte de l’APM autonome de Datadog atteignent 900 $US par mois en facturation annuelle. <a href='/pricing/?workload=25,20#estimate'>Comparez avec votre nombre d’hôtes</a>."
  - q: "Les traces sont-elles échantillonnées ?"
    a: "Pas sur Cloud : chaque span que vous envoyez est conservé 30 jours, donc la requête lente que vous cherchez est là. L’offre gratuite couvre 10 000 événements par jour."
  - q: "Quels langages sont pris en charge ?"
    a: 'Tous les langages qui ont un SDK OpenTelemetry. Nos SDK pour Node.js, Python, Go, PHP, Java, .NET et Elixir capturent aussi les bodies de requête et de réponse.'
  - q: "Comment cela se compare-t-il à Datadog APM ?"
    a: 'Les deux vous donnent la latence par service et par endpoint, les taux d’erreur et les traces. monoscope conserve les bodies de requête et de réponse avec chaque trace, facture à l’événement plutôt qu’à l’hôte, et il est open source.'
---
