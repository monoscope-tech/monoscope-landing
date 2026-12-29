---
sourceHash: 35b8ef1fe6e332a09348caaece8356f7852363c6
title: Logs et traces avec la requête et la réponse complètes
description: 'Chaque log, span et requête d’API dans un seul Explorer, avec les bodies de requête et de réponse, des cascades de traces, des requêtes en KQL ou en langage courant et le live tail.'
eyebrow: Logs et traces
h1: 'Chaque log, chaque span et chaque requête, avec son body'
pitch: 'Cherchez dans les logs, les traces et les appels d’API au même endroit. Ouvrez n’importe quelle requête pour voir ses en-têtes, son body et sa réponse, puis la trace et les logs autour.'
preview_alt: Logs de checkout avec une commande en échec et le body de sa réponse.
sections:
  - id: request
    eyebrow: La requête exacte
    title: Le body qu’une trace échantillonnée ne garde pas
    lead: 'Un span vous dit que POST /v1/payments a pris 3,4 secondes et renvoyé 502. Ouvrez la même ligne dans monoscope et vous obtenez le body de la requête que vous avez envoyée et le body de la réponse qui est revenue.'
    link_label: Comment fonctionne l’Explorer
    bullets:
      - title: 'En-têtes, body et réponse'
        body: 'Les requêtes entrantes et les appels que vous faites à vos fournisseurs, avec leurs bodies, exactement tels qu’ils ont été envoyés.'
      - title: Les appels aux autres API aussi
        body: 'Les appels de paiement, de logistique et de KYC s’affichent à côté de votre propre trafic, sur la même trace.'
      - title: Masqués avant de partir
        body: 'Le SDK retire dans votre application les en-têtes et les champs de body que vous listez, comme $.password.'
  - id: query
    eyebrow: Un seul langage de requête
    title: 'Demandez en langage courant, ou écrivez la requête'
    lead: 'Tapez ce que vous cherchez et monoscope écrit le KQL pour vous. Modifiez-le, ou écrivez le vôtre. La même requête s’exécute dans l’Explorer, les widgets de dashboard, les monitors, la CLI et le serveur MCP.'
    link_label: Référence du langage de requête
    code_label: KQL · erreurs serveur par service sur la dernière heure
    bullets:
      - title: 'Langage courant en entrée, KQL en sortie'
        body: "« erreurs de product-catalog depuis le déploiement » devient une requête que vous pouvez lire et modifier."
      - title: Des facettes sur chaque champ
        body: "Service, code de statut, route, hôte : cliquez sur une valeur pour filtrer, les comptes s’affichent avant même de cliquer."
      - title: "Des patterns, pas 40 000 lignes"
        body: 'Les lignes de log similaires sont regroupées en patterns, pour que le nouveau pattern ressorte.'
      - title: Requêtes enregistrées et récentes
        body: "Enregistrez les requêtes que votre équipe lance à chaque incident ; vos requêtes récentes sont gardées pour vous."
  - id: trace
    eyebrow: Traces
    title: Suivez une requête à travers chaque service
    lead: 'Ouvrez une trace pour voir chaque span dans une cascade, avec les requêtes en base, les appels sortants et les lignes de log qu’il a produits. Passez à une timeline, à une ventilation par service ou à une carte des services qu’elle a traversés.'
    link_label: En savoir plus sur les traces
    bullets:
      - title: Cascade et timeline
        body: "Où sont passées les 3,4 secondes : la requête SQL lente, la nouvelle tentative, le fournisseur qui a mis deux secondes à répondre."
      - title: Les logs dans la trace
        body: 'Chaque ligne de log écrite pendant la requête, dans l’ordre, à côté du span qui l’a écrite.'
      - title: Partagez la preuve
        body: 'Un lien en lecture seule vers la requête s’ouvre pour n’importe qui pendant 48 heures, sans compte.'
  - id: live
    eyebrow: Live tail
    title: Suivez un déploiement en direct
    lead: 'Activez le live tail et les nouveaux logs et spans arrivent en continu, filtrés par la requête que vous êtes déjà en train d’exécuter.'
    link_label: Envoyer votre télémétrie
    bullets:
      - title: Filtré en temps réel
        body: 'Suivez un service, une route ou un client, pas tout le flux.'
      - title: Construit sur OpenTelemetry
        body: 'N’importe quel SDK ou collector OpenTelemetry fonctionne, avec plus de 780 intégrations. Quitter Datadog revient à changer d’exporter.'
      - title: 'Conservé, pas échantillonné'
        body: Les offres payantes gardent chaque événement. Les bodies de requête ne comptent pas dans votre facture.
faqs:
  - q: "Échantillonnez-vous mes données ?"
    a: "Pas sur les offres payantes : chaque log, span et requête est conservé. L’offre gratuite couvre 10 000 événements par jour ; au-delà, elle garde une part du trafic répartie sur la journée, et les traces en erreur sont conservées en entier."
  - q: "Les bodies de requête et de réponse coûtent-ils plus cher ?"
    a: "Non. Un événement coûte le même prix avec ou sans son body. Cloud coûte 29 $US par mois pour 20 millions d’événements, puis 1 $US par million."
  - q: "Comment capturer les bodies ?"
    a: 'Nos SDK pour Node.js, Python, Go, PHP, Java, .NET et Elixir capturent les bodies de requête et de réponse, avec masquage. OpenTelemetry seul vous donne les logs et les traces sans les bodies.'
  - q: "Est-ce le KQL d’Azure Data Explorer ?"
    a: "C’est un sous-ensemble de KQL : where, summarize, extend, project, sort et take, avec les percentiles, les taux de compteurs et les intervalles de temps. La référence liste chaque opérateur que nous prenons en charge."
  - q: "Combien de temps les données sont-elles conservées ?"
    a: 30 jours sur les offres Gratuite et Cloud, et 13 mois pour les métriques. Connectez votre propre bucket S3 pour une rétention illimitée.
---
