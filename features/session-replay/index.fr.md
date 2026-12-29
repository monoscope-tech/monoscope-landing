---
sourceHash: 2455ec4deb530e73e766e557c9fea1a06e096f67
title: Session replay relié à la requête en échec
description: 'Regardez ce que le client a vu, puis ouvrez la requête d’API derrière l’erreur. Session replay, Web Vitals et erreurs navigateur, avec la trace backend.'
eyebrow: Session replay
h1: 'L’écran du client, et la requête derrière'
pitch: 'Rejouez l’écran du client au moment où ça a cassé, avec le toast d’erreur et la console. Un clic vous amène à la requête backend et à sa trace.'
preview_alt: Un client passe commande et une erreur apparaît sur la timeline du replay.
sections:
  - id: replay
    eyebrow: Ce qu’ils ont vu
    title: Arrêtez de demander des captures d’écran à vos clients
    lead: "« La page de paiement tournait sans fin. » Ouvrez le session replay et regardez : le clic, le spinner, le toast d’erreur. Les erreurs et les changements de page sont marqués sur la timeline, donc vous allez directement au moment où ça a cassé."
    link_label: Ajouter le SDK navigateur
    bullets:
      - title: Les erreurs sur la timeline
        body: Les erreurs et les avertissements sont des repères sur la barre de lecture. Les navigations entre pages sont marquées en dessous.
      - title: 'La console, synchronisée'
        body: Les messages de la console et les stack traces défilent en même temps que l’enregistrement.
      - title: Un lien vers le moment exact
        body: 'Copiez un lien qui ouvre le replay à la seconde près, pour le ticket ou le postmortem.'
  - id: request
    eyebrow: La requête derrière
    title: De l’écran au serveur en un clic
    lead: 'Le SDK navigateur propage la trace jusqu’à votre API, donc l’appel du navigateur et la requête traitée par votre serveur partagent une seule trace. Une issue s’ouvre avec le replay de la session qui l’a rencontrée.'
    link_label: Voir le suivi des erreurs
    code_label: SDK navigateur · propager la trace jusqu’à votre API
    bullets:
      - title: Le replay sur l’issue
        body: Une erreur dans votre backend affiche la session du client à côté de la stack trace.
      - title: Le body qui l’a causée
        body: Suivez la trace jusqu’aux bodies de requête et de réponse vus par votre serveur et ses fournisseurs.
      - title: À qui c’est arrivé
        body: Appelez setUser dans le SDK et les replays portent l’ID et l’e-mail de l’utilisateur.
  - id: rum
    eyebrow: Real user monitoring
    title: 'Pour quels navigateurs, pages et utilisateurs ça casse'
    lead: 'Un dashboard RUM affiche les pages vues, les erreurs navigateur et les Core Web Vitals au P75. Ventilez l’audience par navigateur, système d’exploitation et appareil pour voir où les erreurs se concentrent.'
    link_label: Configurer le RUM
    bullets:
      - title: Core Web Vitals par page
        body: 'LCP, INP et CLS au P75 pour chaque page, chacun évalué bon, à améliorer ou mauvais.'
      - title: Ventilation de l’audience
        body: 'Part des sessions et taux d’erreur pour chaque navigateur, OS et appareil, plus les utilisateurs identifiés qui ont rencontré des erreurs.'
      - title: Segments enregistrés
        body: "Enregistrez un filtre comme « Safari sur iOS, sessions avec erreurs » et rouvrez-le en un clic."
  - id: privacy
    eyebrow: Confidentialité et prix
    title: 'Masqué par défaut, facturé au replay'
    lead: 'Les champs de saisie sont masqués avant que quoi que ce soit ne quitte le navigateur. Vous choisissez la part des sessions à enregistrer, et vous payez les replays que vous gardez.'
    link_label: Voir les tarifs
    bullets:
      - title: Champs de saisie masqués
        body: 'Les champs de formulaire sensibles sont masqués dans le navigateur, avant l’envoi de l’enregistrement.'
      - title: 'Enregistrez un échantillon, ou tout'
        body: Réglez replaySampleRate entre 0 et 1. Les traces et les erreurs sont enregistrées dans tous les cas.
      - title: "2 000 replays inclus"
        body: "Cloud inclut 2 000 session replays par mois, puis 1 $US par 1 000."
faqs:
  - q: "Le session replay ralentit-il mon site ?"
    a: Le SDK enregistre les changements du DOM avec rrweb et les envoie par lots. Baissez replaySampleRate si vous n’avez besoin que d’une partie des sessions.
  - q: "Puis-je garder les replays dans mon propre bucket ?"
    a: 'Oui. Avec l’offre qui utilise votre propre bucket, les replays sont écrits dans votre bucket S3 en JSON rrweb, à côté de vos logs et de vos traces.'
  - q: "Ai-je besoin du SDK navigateur pour le dashboard RUM ?"
    a: 'Oui. Le SDK navigateur envoie les pages vues, les Web Vitals, les erreurs et les replays. Votre backend peut utiliser n’importe quel SDK OpenTelemetry.'
  - q: "En quoi est-ce différent de setUser et setTenant côté serveur ?"
    a: 'Ces fonctions rattachent un utilisateur et un tenant aux spans des requêtes backend. Le session replay enregistre le navigateur. Utilisez les deux : un replay et les requêtes qu’il a émises portent alors le même utilisateur.'
---
