---
sourceHash: 6d909b17a5e52c1f09e134c2d0052eccdaa61181
title: Tracing distribué avec la requête et la réponse sur chaque span
description: "Tracing distribué sur OpenTelemetry : suivez une requête à travers chaque service, avec ses logs, ses requêtes SQL, ses appels aux fournisseurs et ses bodies de requête et de réponse."
eyebrow: Tracing distribué
h1: Un tracing distribué qui conserve le body de la requête
pitch: 'Suivez une requête à travers chaque service dans une cascade, avec ses logs, ses requêtes SQL et ses appels sortants. Les bodies restent sur la trace, donc l’AI SRE lit ce qui a été envoyé, pas un nom de span.'
sections:
  - id: waterfall
    eyebrow: 'Une requête, tous les services'
    title: Voyez où sont passées les 9 secondes
    lead: "Ouvrez n’importe quelle ligne de log ou requête et cliquez sur View trace. L’en-tête affiche le nombre de spans, les spans en erreur et la durée totale ; Trace Breakdown montre la part du temps de chaque service."
    link_label: Comment lire une trace
    bullets:
      - title: Quatre vues des mêmes spans
        body: 'Une cascade, une timeline en flame graph, une liste par service et une carte des appels entre services.'
      - title: Les logs à côté de leur span
        body: 'Les logs qui portent le contexte de trace s’affichent à côté du span qui les a écrits, dans l’ordre.'
      - title: Depuis une issue aussi
        body: 'Chaque issue affiche la trace de l’événement que vous consultez, donc l’erreur et son parcours tiennent sur un seul écran.'
  - id: bodies
    eyebrow: Le payload
    title: Le span dit 502. Le body dit pourquoi.
    lead: 'Avec nos SDK, les spans des requêtes entrantes et des appels sortants portent leurs en-têtes, leur body de requête et leur body de réponse. Le fournisseur qui a répondu 200 avec un tracking_id vide apparaît dans la trace, avec la réponse qu’il a envoyée.'
    link_label: Surveiller les API que vous appelez
    bullets:
      - title: Entrant et sortant
        body: 'Vos propres endpoints et les API de paiement, de livraison et de KYC que vous appelez, sur la même trace.'
      - title: Conservés sur Cloud
        body: Chaque span que vous envoyez est conservé 30 jours. La trace de mardi dernier dont vous avez besoin est toujours complète.
      - title: Masqués avant de partir
        body: 'Les en-têtes et les chemins JSON que vous listez, comme $.card.number, sont retirés dans votre application.'
  - id: map
    eyebrow: Carte des services
    title: 'Quel service appelle lequel, et lequel est en échec'
    lead: "monoscope dessine la carte à partir de vos spans : chaque service, base de données, file d’attente et API tierce, avec le débit de requêtes, le taux d’erreur et la latence sur chaque nœud. Un groupe de dépendances en erreur est signalé."
    link_label: Ce que vérifient les routines
    bullets:
      - title: Construite à partir du trafic
        body: Aucun catalogue de services à maintenir. Un nouveau service apparaît dès qu’il envoie son premier span.
      - title: Les dépendances qui se dégradent
        body: 'La routine Dependency degradation digest nomme les appels en aval qui ont ralenti ou commencé à échouer, et qui les appelle.'
      - title: 'Le contexte cassé, retrouvé'
        body: La routine Trace correlation audit trouve les services dont les logs et les spans ne peuvent pas être reliés.
  - id: send
    eyebrow: OpenTelemetry
    title: Envoyez des traces depuis n’importe quel SDK OpenTelemetry
    lead: 'Définissez l’endpoint OTLP et votre clé d’API, et les spans arrivent. Nos SDK pour Node.js, Python, Go, PHP, Java, .NET et Elixir ajoutent en plus les bodies de requête et de réponse.'
    link_label: monoscope comme backend OpenTelemetry
    code_label: Environnement · n’importe quel SDK OpenTelemetry
faqs:
  - q: "Les traces sont-elles échantillonnées ?"
    a: "Pas sur Cloud. Chaque span que vous envoyez est conservé 30 jours. L’offre gratuite couvre 10 000 événements par jour."
  - q: "Comment les traces sont-elles facturées ?"
    a: "Chaque span est un événement. Gratuit jusqu’à 10 000 événements par jour ; Cloud coûte 29 $US par mois pour 20 millions d’événements, puis 1 $US par million. Les bodies ne s’ajoutent pas au compte."
  - q: "Dois-je remplacer ma configuration de tracing ?"
    a: 'Non. Si vous exportez déjà en OpenTelemetry, ajoutez monoscope comme exportateur dans votre collector et faites-le tourner à côté de votre outil actuel.'
  - q: "Puis-je retrouver une trace par son ID ?"
    a: 'Oui. Filtrez l’Explorer sur context.trace_id, ou ouvrez la trace depuis n’importe quelle ligne de log ou issue.'
  - q: "Puis-je partager une trace avec quelqu’un hors de l’équipe ?"
    a: 'Oui. Un lien en lecture seule vers la requête s’ouvre pour n’importe qui pendant 48 heures, sans compte.'
---
