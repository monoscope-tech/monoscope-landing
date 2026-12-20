---
sourceHash: 9e8ebd3a2510f3710ced76b99ef660703b9b9391
title: Monitoring d’API pour les API que vous exposez et celles que vous appelez
description: "Monitoring d’API pour les appels entrants et sortants : chaque requête et chaque réponse conservée avec ses bodies complets, et les changements cassants signalés dans vos API et celles de vos fournisseurs."
eyebrow: Monitoring d’API
h1: Monitoring d’API pour ce que vous avez envoyé et ce qu’ils ont répondu
pitch: 'Chaque requête et chaque réponse, celles que vos clients vous envoient et celles que vous envoyez à vos fournisseurs, conservées avec leurs bodies complets. Quand un champ change, vous le savez en premier. Quand un partenaire conteste, vous lui montrez.'
preview_alt: Des endpoints d’API et leurs schémas de requête et de réponse.
sections:
  - id: both-ways
    eyebrow: Entrant et sortant
    title: 'Vos endpoints et ceux de vos fournisseurs, côte à côte'
    lead: 'La plupart des outils de monitoring d’API s’arrêtent à vos propres routes. monoscope enregistre aussi les appels que votre application fait aux prestataires de paiement, aux partenaires logistiques et aux fournisseurs de KYC, avec la requête que vous avez envoyée et la réponse qu’ils ont renvoyée.'
    link_label: Surveiller les appels sortants
    bullets:
      - title: Un catalogue construit à partir du trafic
        body: 'Chaque endpoint que vous exposez, regroupé par hôte et par service, avec ses champs, sa latence et son taux d’erreur. Rien à déclarer à l’avance.'
      - title: Chaque hôte que vous appelez
        body: "Les hôtes sortants ont le même catalogue : quels services les appellent, à quelle fréquence, avec quelle lenteur et à quelle fréquence ils échouent."
      - title: 'Bodies complets, à chaque appel'
        body: 'En-têtes, body de la requête et body de la réponse pour chaque appel, reliés à la trace et aux logs qui l’entourent. Les bodies n’alourdissent pas le prix.'
  - id: changes
    eyebrow: Changements cassants
    title: 'Sachez quand une API change de format, avant vos clients'
    lead: 'Un fournisseur retire tracking_id. Son API renvoie toujours 200 OK, rien ne lève d’exception et les traces restent vertes. monoscope compare chaque réponse au format qu’il a appris, et signale le champ manquant avec les requêtes qui le montrent.'
    link_label: Comment fonctionne la détection des changements
    bullets:
      - title: 'Champs ajoutés, supprimés ou retypés'
        body: 'Chaque changement indique le chemin du champ, l’ancien type et le nouveau, et il est classé cassant, incrémental ou sans risque.'
      - title: Dans des API qui ne sont pas les vôtres
        body: 'La même vérification s’applique aux réponses des fournisseurs, donc leur changement vous arrive sous forme d’issue dès la première réponse qui le montre.'
      - title: Nouveaux endpoints et nouveaux formats
        body: 'Une route que personne n’a documentée, ou un champ passé d’un nombre à une chaîne, apparaît dès sa première occurrence.'
      - title: Vos propres déploiements aussi
        body: 'Un déploiement qui renomme un champ encore lu par votre application mobile est détecté dans la réponse, avant les avis sur l’App Store.'
  - id: proof
    eyebrow: La preuve
    title: 'Quand quelqu’un conteste, montrez-lui la requête'
    lead: 'Un client a poursuivi un fournisseur en justice. Le fournisseur avait accusé réception de chaque requête avec un 200 et n’avait jamais fait le travail. Les requêtes stockées, avec ce qui avait été envoyé et ce qui était revenu, à la milliseconde près, constituaient tout le dossier.'
    link_label: Votre propre bucket S3
    code_label: 'duckdb · tous les appels à un fournisseur sur une journée, depuis votre bucket'
    bullets:
      - title: Le support identifie le partenaire
        body: "« Notre support technique a pu voir via APItoolkit quel partenaire d’intégration tiers était en cause. » Joshua Chinemezum, CEO de Platnova."
      - title: Partagez l’appel exact
        body: Envoyez à un partenaire un lien vers la requête et la réponse au lieu de les décrire. Toute personne qui a le lien peut les consulter pendant 48 heures.
      - title: Gardez-les aussi longtemps que nécessaire
        body: "30 jours sur Cloud. Ajoutez votre propre bucket S3 (199 $US/mois) pour une rétention illimitée en Delta Lake et Parquet ouverts."
faqs:
  - q: "Comment les appels sortants sont-ils enregistrés ?"
    a: 'Nos SDK enveloppent les clients HTTP qu’utilise votre application, comme Axios en Node.js, et enregistrent chaque appel avec sa requête et sa réponse. OpenTelemetry seul enregistre l’appel comme un span, sans les bodies.'
  - q: "Les bodies de requête coûtent-ils plus cher ?"
    a: "Non. Une requête compte comme un événement, quelle que soit sa taille. Gratuit jusqu’à 10 000 événements par jour, puis 29 $US par mois pour 20 millions d’événements et 1 $US par million au-delà."
  - q: "Et les champs sensibles ?"
    a: Listez les en-têtes et les chemins JSON comme $.card.number dans la configuration du SDK. Ils sont masqués dans votre application avant tout envoi.
  - q: "Combien de temps les requêtes sont-elles conservées ?"
    a: '30 jours sur Cloud. Avec votre propre bucket S3, aussi longtemps que vous gardez le bucket, en Delta Lake et Parquet ouverts que vous pouvez interroger avec DuckDB ou en SQL compatible Postgres.'
  - q: "Peut-il surveiller les API tierces et les webhooks dont nous dépendons ?"
    a: "Oui, pour les appels que fait votre application : nos SDK enregistrent chaque appel sortant avec sa requête et sa réponse, et signalent une réponse de fournisseur qui change de format. Les webhooks entrants sont des requêtes vers votre API, donc ils sont enregistrés comme les autres."
  - q: "Est-ce que ça remplace Treblle ou les analytics d’une API gateway ?"
    a: "Ça couvre la partie API et ajoute le reste : logs, traces, métriques, session replay et une IA qui enquête à partir des requêtes stockées. Les gateways voient les appels entrants, pas les appels que votre application fait vers l’extérieur."
---
