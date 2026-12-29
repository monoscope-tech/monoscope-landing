---
sourceHash: 99db6c6594e163cf6e7d99445be14a3bdbd15c34
title: Real user monitoring avec la requête backend derrière chaque page
description: "Real user monitoring : Core Web Vitals par page, erreurs navigateur, rage clicks et dead clicks, et session replay, reliés à la requête backend et à sa trace."
eyebrow: Real user monitoring
h1: Un real user monitoring qui va jusqu’au backend
pitch: 'Voyez à quelle vitesse chaque page se charge pour vos vrais utilisateurs, quels navigateurs rencontrent des erreurs et où ils cliquent de rage. Chaque page renvoie aux requêtes d’API qui la servent, donc l’AI SRE lit ce que le serveur a reçu.'
sections:
  - id: vitals
    eyebrow: Performance des pages
    title: Les Core Web Vitals de chaque page
    lead: "Un dashboard Real User Monitoring affiche les sessions, les pages vues, les erreurs navigateur et le temps de chargement P75. L’onglet Web Vitals évalue LCP, INP et CLS au P75 pour chaque page : bon, à améliorer ou mauvais."
    link_label: Ajouter le SDK navigateur
    bullets:
      - title: Les vitals par page
        body: 'LCP, INP et CLS par page avec le nombre d’échantillons, pour qu’un checkout lent ne se cache pas derrière une page d’accueil rapide.'
      - title: Le P75 dans le temps
        body: 'Voyez un indicateur bouger après une mise en production, et ouvrez la requête de l’Explorer derrière n’importe quel graphique.'
      - title: Pages principales
        body: 'Vues et temps de chargement P75 pour chaque page, triés par trafic.'
  - id: frustration
    eyebrow: Erreurs et frustration
    title: 'Erreurs navigateur, rage clicks et dead clicks deviennent des issues'
    lead: Trois clics ou plus sur un même élément en deux secondes ouvrent une issue de rage click. Un clic qui ne change rien ouvre une issue de dead click. Les erreurs navigateur sont regroupées avec les sessions et les utilisateurs qu’elles ont touchés.
    link_label: Comment fonctionnent les issues
    bullets:
      - title: Sessions et utilisateurs touchés
        body: 'Chaque erreur navigateur indique combien de sessions et d’utilisateurs identifiés elle a touchés, et quand elle a été vue pour la dernière fois.'
      - title: Les retours avec l’erreur
        body: 'Un retour utilisateur enregistré par votre application ouvre une issue, liée à l’erreur sur la même trace.'
      - title: Des alertes là où vous travaillez
        body: 'Les issues frontend vont dans Slack, Discord, PagerDuty ou par e-mail, comme toutes les autres issues.'
  - id: backend
    eyebrow: La requête derrière
    title: De la page lente à la requête lente
    lead: 'Le SDK navigateur propage la trace jusqu’à votre API, donc une page vue, le fetch qu’elle a lancé et la requête traitée par votre serveur partagent une seule trace, avec les bodies de requête et de réponse.'
    link_label: Session replay
    code_label: SDK navigateur · propager la trace jusqu’à votre API
    bullets:
      - title: 'Une seule trace, du navigateur à la base de données'
        body: 'Le clic, le fetch, le handler de l’API, la requête SQL et l’appel au fournisseur, dans une seule cascade.'
      - title: Rejouez la session
        body: 'Regardez ce que l’utilisateur a vu au moment de l’erreur, avec la console synchronisée.'
      - title: À qui c’est arrivé
        body: 'Appelez setUser et les sessions portent l’ID et l’e-mail de l’utilisateur, pour que vous puissiez répondre au ticket de support.'
  - id: audience
    eyebrow: Audience
    title: 'Pour quels navigateurs, systèmes et appareils ça casse'
    lead: 'Ventilez les sessions par navigateur, système d’exploitation et appareil, avec le taux d’erreur de chacun. Enregistrez un filtre comme Safari sur iOS, sessions avec erreurs, et rouvrez-le en un clic.'
    link_label: Voir les tarifs
    bullets:
      - title: Taux d’erreur des sessions
        body: 'La part des sessions avec une erreur, au global et par navigateur, OS et appareil.'
      - title: Masqué par défaut
        body: Les champs de saisie sont masqués dans le navigateur avant tout envoi.
      - title: Facturé à l’événement et au replay
        body: "Les pages vues et les erreurs comptent comme des événements. Cloud inclut 2 000 replays par mois, puis 1 $US par 1 000."
faqs:
  - q: "Que dois-je installer ?"
    a: 'Le SDK navigateur monoscope dans votre application web. Il envoie les pages vues, les Web Vitals, les erreurs et les session replays. Votre backend peut utiliser n’importe quel SDK OpenTelemetry.'
  - q: "Est-ce que ça ralentit mon site ?"
    a: "Le SDK envoie les données par lots. Baissez replaySampleRate si vous ne voulez des replays que pour une partie des sessions ; les pages vues, les vitals et les erreurs sont enregistrés dans tous les cas."
  - q: "Est-ce la même chose que le session replay ?"
    a: 'Le replay en est une partie. Le real user monitoring ajoute les Web Vitals, la performance des pages, les erreurs navigateur, les rage clicks et dead clicks, et la ventilation de l’audience.'
---
