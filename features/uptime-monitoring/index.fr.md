---
sourceHash: 062d8043d45c72281cb429f6df87865efaffce23
title: 'Monitoring d’uptime, monitors de cron et pages de statut'
description: "Monitoring d’uptime pour vos URL et vos API : monoscope les sonde à intervalles réguliers, alerte en cas d’indisponibilité et de cron jobs manqués, et publie une page de statut."
eyebrow: Monitoring d’uptime
h1: 'Des checks d’uptime, avec la sonde qui a échoué'
pitch: 'monoscope interroge vos URL à intervalles réguliers, vérifie le code de statut et le body, et ouvre une issue quand deux sondes d’affilée échouent. Chaque sonde est un span que vous pouvez interroger.'
sections:
  - id: checks
    eyebrow: Checks d’uptime
    title: 'Une sonde qui vérifie la réponse, pas seulement le port'
    lead: 'Chaque check d’uptime envoie la méthode, les en-têtes et le body que vous définissez à une URL HTTP ou HTTPS publique. Une sonde réussit quand le code de statut correspond et que la réponse contient le texte attendu.'
    link_label: Ajouter un check d’uptime
    bullets:
      - title: 'Toutes les 1, 5, 15 ou 60 minutes'
        body: L’intervalle se règle check par check. Mettre un check en pause conserve son historique.
      - title: 'Deux échecs, une issue'
        body: 'Une sonde en échec, c’est un accroc. Deux d’affilée ouvrent une issue d’indisponibilité, et la sonde réussie suivante la résout.'
      - title: Depuis les emplacements que vous choisissez
        body: 'Les checks partent par défaut de la région du déploiement, ou de n’importe quel emplacement de sonde qui dispose d’un worker.'
  - id: probes
    eyebrow: 'Chaque sonde, conservée'
    title: 'Les sondes sont de la télémétrie, comme vos requêtes'
    lead: 'Chaque sonde arrive dans votre projet sous forme de span du service monoscope-uptime, avec son code de statut, sa durée, sa région et la raison de l’échec. Le dashboard Uptime & cron les trace, et l’Explorer les interroge comme n’importe quel autre span.'
    link_label: Référence du langage de requête
    code_label: 'KQL · sondes d’uptime en échec, par région'
    bullets:
      - title: Temps de réponse par région
        body: 'Temps de réponse P50, P95 et P99, codes de statut et taux d’échec, ventilés par emplacement de sonde.'
      - title: 90 jours en un coup d’œil
        body: 'Une barre par jour pour chaque check, avec les jours qui ont eu des échecs et le nombre de sondes en échec.'
      - title: La raison de l’échec
        body: 'Une requête qui n’a jamais abouti, un statut inattendu ou un texte absent du body, enregistré sur le span.'
  - id: cron
    eyebrow: Monitors de cron
    title: Le job nocturne qui n’a pas tourné
    lead: 'Un monitor de cron attend un signal de votre job selon un planning. Le job envoie un span ou un log nommé cron.checkin, et une exécution manquée ou une exécution qui signale une erreur ouvre une issue.'
    link_label: Configurer un monitor de cron
    code_label: Node.js · envoyer un signal à la fin d’un job
    bullets:
      - title: Des plannings de 5 minutes à une semaine
        body: 'Chaque monitor a un intervalle d’exécution et un délai de grâce de 5 minutes, 15 minutes ou une heure.'
      - title: Deux attributs à envoyer
        body: monitor.slug nomme le monitor et monitor.status indique ok ou error. N’importe quel SDK OpenTelemetry peut les envoyer.
      - title: Le même circuit d’alerte
        body: Les exécutions manquées notifient les mêmes équipes et les mêmes canaux que vos autres monitors.
  - id: alerts
    eyebrow: Alertes et pages de statut
    title: 'Votre équipe d’abord, vos clients ensuite'
    lead: 'Les alertes d’indisponibilité vont aux équipes que vous choisissez, sur Slack, Discord, PagerDuty, WhatsApp ou par e-mail. Une page de statut montre les mêmes checks à vos clients, avec leur historique d’uptime et les incidents récents.'
    link_label: Publier une page de statut
    bullets:
      - title: Des monitors de requête aussi
        body: 'Les monitors de requête surveillent n’importe quel résultat KQL, avec des seuils d’avertissement, d’alerte et de rétablissement et des notifications répétées de toutes les 10 minutes à toutes les 24 heures.'
      - title: Pages publiques ou internes
        body: Une page de statut publique se trouve sur /status/your-slug. Une page interne n’est visible que des membres du projet.
      - title: Les composants que vous choisissez
        body: 'Chaque page de statut liste les checks d’uptime et les monitors de cron que vous y ajoutez, avec leur état dans le temps.'
faqs:
  - q: "Qu’est-ce qui compte comme une indisponibilité ?"
    a: 'Une sonde échoue quand la requête n’aboutit pas, que le code de statut n’est pas celui attendu ou que le body ne contient pas le texte défini. Deux sondes en échec d’affilée ouvrent une issue d’indisponibilité.'
  - q: "Puis-je vérifier un endpoint d’API qui demande un jeton ?"
    a: 'Oui. Chaque check peut envoyer sa propre méthode, ses propres en-têtes et son propre body, donc un POST avec un en-tête Authorization fonctionne. L’URL doit être accessible depuis l’internet public.'
  - q: "Puis-je chercher du texte dans une réponse HEAD ?"
    a: 'Non. Une réponse HEAD n’a pas de body, donc utilisez GET quand le check a besoin de Response contains.'
  - q: "Où vont les alertes d’indisponibilité ?"
    a: 'Aux équipes que vous choisissez sur le check, via leurs canaux Slack, Discord, PagerDuty, WhatsApp ou e-mail. L’alerte ouvre aussi une issue, qui se résout quand le check se rétablit.'
---
