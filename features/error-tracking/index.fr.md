---
sourceHash: d2f9a077973fb182c7ac6cb2067902a9a7429bb1
title: Suivi et monitoring des erreurs avec la requête derrière chaque erreur
description: 'Un suivi des erreurs qui conserve la requête et la réponse exactes derrière chaque erreur, crash et réponse d’API modifiée. Alertes dans Slack, PagerDuty ou par e-mail. Open source.'
eyebrow: Suivi des erreurs
h1: Le suivi des erreurs avec la requête qui les a causées
pitch: 'Exceptions, crashs et réponses d’API modifiées deviennent des issues regroupées, chacune avec les en-têtes, le body et la réponse tels qu’ils étaient. Vous l’apprenez dans Slack avant qu’un client vous écrive.'
preview_alt: Quatre réponses HTTP 500 regroupées en une seule issue.
sections:
  - id: request
    eyebrow: La requête exacte
    title: 'Déboguez à partir de la requête, pas d’une reproduction'
    lead: 'Une stack trace vous dit où ça a cassé. La requête vous dit pourquoi. Chaque issue conserve la méthode, l’URL, les en-têtes, le body et la réponse que vous avez renvoyée, à côté de la trace et des logs de cette même requête.'
    link_label: Comment fonctionne le suivi des erreurs
    bullets:
      - title: 'Requête et réponse, telles qu’envoyées'
        body: 'Le payload qui a cassé le handler, tel que votre application l’a reçu. Les champs que vous marquez comme sensibles sont masqués dans votre application avant l’envoi.'
      - title: La trace et les logs autour
        body: 'Un clic vers la trace complète, les appels à la base de données, les appels sortants vers vos fournisseurs et chaque ligne de log de cette requête.'
      - title: Ce que le client a vu
        body: 'Si l’erreur vient d’un navigateur ou d’une app Flutter avec le replay activé, ouvrez la session et avancez jusqu’au clic qui a déclenché la requête.'
  - id: detect
    eyebrow: Aucune règle à écrire
    title: Signale ce qui est nouveau dès la première fois
    lead: 'monoscope apprend la forme de votre trafic. Une nouvelle exception, un nouvel endpoint, un champ qui disparaît d’une réponse ou un message de log qui grimpe soudain deviennent une issue, sans monitor derrière.'
    bullets:
      - title: Nouvelles erreurs et nouveaux crashs
        body: 'Exceptions serveur, erreurs navigateur, et crashs Dart et natifs des apps Flutter, chacun regroupé par empreinte.'
      - title: Des réponses qui ont changé de format
        body: 'Un champ ajouté, supprimé ou retypé, dans une API que vous exposez ou que vous appelez. Classé cassant, incrémental ou sans risque.'
      - title: Nouveaux patterns de logs et pics
        body: 'Les lignes de log sont regroupées en patterns. Un pattern jamais vu, ou un pattern dont le débit bondit, ouvre une issue.'
      - title: Une issue par problème
        body: 'Le même bug qui touche des milliers de requêtes est une seule issue, avec un compteur. Un monitor qui se déclenche à nouveau rouvre son ancienne issue.'
  - id: alerts
    eyebrow: Alertes
    title: L’alerte arrive avant le ticket de support
    lead: 'Les issues vont à l’équipe qui en est responsable, dans Slack, Discord, PagerDuty ou par e-mail, avec un lien vers la requête en échec. Répondez dans le fil Slack et l’IA enquête à partir de là.'
    link_label: Ce que l’IA fait d’une issue
    bullets:
      - title: Routées par équipe
        body: 'Chaque équipe a ses propres canaux Slack, services PagerDuty et liste d’e-mails. Coupez un canal sans perdre les autres.'
      - title: Des monitors sur n’importe quelle requête
        body: 'Créez une alerte sur une requête de logs ou un widget de dashboard, avec des seuils d’avertissement et d’alerte, une durée de maintien et un niveau de rétablissement.'
      - title: 'Acquitter, reporter, archiver'
        body: Une issue acquittée reste silencieuse. Les notifications répétées suivent l’intervalle que vous définissez et s’arrêtent après le nombre que vous choisissez.
faqs:
  - q: "En quoi est-ce différent de Sentry ?"
    a: 'Sentry montre l’exception et la trace. monoscope conserve aussi les bodies de requête et de réponse de l’appel en échec, y compris les appels que vous avez faits à vos fournisseurs, et signale les réponses d’API qui ont changé de format même quand rien n’a levé d’exception.'
  - q: "Combien coûteraient 10 millions de spans et 10 millions d’erreurs séparées ?"
    a: "Ces 20 millions d’événements coûtent 29 $US par mois sur monoscope Cloud. Sentry Team revient à environ 1 926 $US en facturation mensuelle avec les dépassements à l’usage. <a href='/pricing/?workload=25,10,10#estimate'>Comparez avec votre volume d’erreurs</a>."
  - q: "Quels langages sont pris en charge ?"
    a: 'N’importe quel SDK OpenTelemetry envoie erreurs, traces et logs. Nos SDK pour Node.js, Python, Go, PHP, Java, .NET et Elixir capturent aussi les bodies de requête et de réponse. Les SDK navigateur et Flutter ajoutent les erreurs frontend, les crashs et le session replay.'
  - q: "Comment en tenir à l’écart les mots de passe et les tokens ?"
    a: 'Listez les en-têtes et les chemins JSON à masquer, comme $.password, dans la configuration du SDK. Ils sont retirés dans votre application avant que la moindre donnée en sorte.'
  - q: "Y a-t-il de l’échantillonnage ?"
    a: "Pas sur Cloud : chaque requête, log et span que vous envoyez est conservé 30 jours. L’offre gratuite couvre 10 000 événements par jour."
  - q: "Puis-je l’auto-héberger, comme Sentry ?"
    a: 'Oui. monoscope est open source sous AGPL. Faites-le tourner sur vos propres serveurs, ou utilisez monoscope Cloud aux États-Unis ou dans l’UE.'
  - q: "Puis-je le faire tourner à côté de mon outil de suivi des erreurs actuel ?"
    a: Oui. Faites tourner les deux pendant une ou deux semaines et comparez les erreurs et les changements d’API que chacun détecte.
---
