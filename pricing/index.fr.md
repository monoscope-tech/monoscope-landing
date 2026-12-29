---
sourceHash: 457ef330829ef7962415e87986101001c8d502a9
title: Tarifs
description: "Gratuit jusqu’à 10 000 événements par jour. monoscope Cloud coûte 29 $US par mois pour 20 millions d’événements, puis 1 $US par million, bodies de requête et de réponse inclus. Auto-hébergez gratuitement l’édition open source."
plans:
  - eyebrow: Gratuit
    name: Essayez-le sur du vrai trafic
    icon: zap
    price: Gratuit
    price_note: jusqu’à 10 000 événements par jour
    bullets: ["10 000 événements par jour", "Bodies de requête et de réponse inclus", "1 utilisateur, le propriétaire du projet", "30 jours de logs et de traces, 13 mois de métriques", "Sans carte bancaire"]
    cta: { label: Démarrer gratuitement, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-free, event: SignUp }
  - eyebrow: monoscope Cloud
    name: Gardez chaque événement
    icon: cloud
    featured: true
    price: 29 $US
    price_unit: /mois
    price_note: 20 M d’événements inclus, puis 1 $US par million
    bullets: ["Chaque événement conservé, sans échantillonnage", "Bodies de requête et de réponse inclus", "20 M de points de métriques, puis 1 $US par 10 M", "2 000 session replays, puis 1 $US par 1 000", "30 jours de logs et de traces, 13 mois de métriques", "Aucun frais par hôte ni par utilisateur"]
    addon: { name: "Votre propre bucket S3", price: "199 $US/mois", note: "Remplace la base de 29 $US. Chaque événement est écrit dans votre bucket en Delta Lake et Parquet ouverts. Rétention illimitée, interrogeable depuis monoscope, DuckDB ou Spark." }
    cta: { label: Commencer maintenant, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-cloud, event: SignUp }
  - eyebrow: Auto-hébergé
    name: Sur vos serveurs
    icon: server
    badge: Open source
    price: Gratuit
    price_note: Community Edition, AGPL-3.0
    bullets: ["Toute la plateforme, en open source", "Déployez-la sur vos propres serveurs", "Les données ne quittent jamais votre réseau", "Enterprise ajoute le SSO, un SLA et un support prioritaire, à partir de 500 $US/mois"]
    cta: { label: Voir sur GitHub, href: "https://github.com/monoscope-tech/monoscope", tracking: pricing-plan-github, event: ViewContent, external: true }
plan_cols: [Gratuit, Cloud, Cloud + votre bucket, Auto-hébergé]
# `Included` stays in English: the template matches it and renders the translated label with a check icon.
plan_rows:
  - [Événements, 10 000 par jour, "20 M inclus, puis 1 $US par million", "20 M inclus, puis 1 $US par million", Illimités]
  - [Bodies de requête et de réponse, Included, Included, Included, Included]
  - [Points de métriques, "Comptent dans les 10 000 par jour", "20 M inclus, puis 1 $US par 10 M", "20 M inclus, puis 1 $US par 10 M", Illimités]
  - [Session replays, "Comptent dans les 10 000 par jour", "2 000 inclus, puis 1 $US par 1 000", "2 000 inclus, puis 1 $US par 1 000", Illimités]
  - ["Rétention des logs, traces et replays", 30 jours, 30 jours, Illimitée, Vous décidez]
  - [Rétention des métriques, 13 mois, 13 mois, Illimitée, Vous décidez]
  - [Où vivent vos données, monoscope Cloud, monoscope Cloud, Votre bucket S3, Vos serveurs]
  - [Membres de l’équipe, Propriétaire du projet uniquement, Illimités, Illimités, Illimités]
  - [Prix, Gratuit, À partir de 29 $US/mois, À partir de 199 $US/mois, "Gratuit, Enterprise à partir de 500 $US/mois"]
event_example:
  - [POST /checkout, requête entrante, "span"]
  - [POST api.stripe.com/v1/charges, appel sortant, "span"]
  - ["paiement autorisé", ligne de log, "log"]
  - ["commande 8812 créée", ligne de log, "log"]
faqs:
  - q: "Qu’est-ce qui compte comme un événement ?"
    a: "Chaque enregistrement de log et chaque span est un événement. Une requête HTTP entrante ou sortante est un span, avec ses en-têtes, son body de requête et son body de réponse. Les points de métriques et les session replays sont facturés à part : 20 M de points et 2 000 replays sont inclus, puis 1 $US par 10 M de points et 1 $US par 1 000 replays. Sur l’offre Gratuite, ils comptent dans les 10 000 événements par jour."
  - q: "Les bodies de requête et de réponse coûtent-ils plus cher ?"
    a: "Non. Une requête avec un body de réponse de 40 Ko est un événement, comme une requête sans body. Vous n’avez jamais à choisir quels payloads garder pour maîtriser la facture."
  - q: "Que se passe-t-il quand vous dépassez 10 000 événements par jour sur l’offre Gratuite ?"
    a: "Nous gardons un échantillon réparti sur le reste de la journée au lieu de couper à la limite, et une trace conservée reste complète. Les offres payantes gardent chaque événement."
  - q: "Comment la facture évolue-t-elle avec l’usage ?"
    a: "29 $US par mois couvrent 20 millions d’événements. Au-delà, c’est 1 $US par million : 50 millions d’événements par mois coûtent 59 $US (29 $US plus 30 $US pour les 30 millions supplémentaires). Aucun frais par hôte, par utilisateur ni d’indexation. Utilisez le simulateur ci-dessus pour ajouter métriques et replays."
  - q: "Qu’apporte mon propre bucket S3 ?"
    a: "Pour 199 $US par mois, à la place de l’offre Cloud à 29 $US, chaque événement est écrit dans votre bucket compatible S3 sous forme de tables ouvertes Delta Lake et Parquet. La rétention est illimitée, et vous pouvez interroger les données depuis monoscope, DuckDB, Spark ou n’importe quel client Postgres."
  - q: "Puis-je auto-héberger monoscope gratuitement ?"
    a: "Oui. La Community Edition est open source sous AGPL-3.0 et gratuite sur vos propres serveurs. Enterprise ajoute le SSO, un SLA et un support prioritaire, à partir de 500 $US par mois."
  - q: "Puis-je changer d’offre plus tard ?"
    a: "Oui, à tout moment. Quand vous activez votre propre bucket, nous vous aidons à y déplacer vos données existantes. Si vous passez à l’auto-hébergement, un ingénieur de notre équipe peut vous aider à migrer."
  - q: "Proposez-vous des tarifs dégressifs ?"
    a: "Oui, en général au-delà d’un milliard d’événements par mois. Écrivez à <a href=\"mailto:hello@monoscope.tech\" class=\"text-textBrand underline underline-offset-2\">hello@monoscope.tech</a> ou <a href=\"https://calendar.app.google/3pKCtDyskyfYhfxC8\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-textBrand underline underline-offset-2\">réservez un appel</a> avec vos chiffres."
  - q: "Où sont stockées mes données ?"
    a: "Sur monoscope Cloud, aux États-Unis ou dans l’UE, au choix. Avec votre propre bucket, les données restent dans votre compte. En auto-hébergement, elles ne quittent jamais votre réseau."
  - q: "Êtes-vous certifiés SOC 2 ou ISO 27001 ?"
    a: "Pas encore. Nous signons des accords de traitement des données (DPA) pour le RGPD, le code qui traite vos données est open source, et vous pouvez garder chaque événement dans votre propre bucket ou sur vos propres serveurs."
  - q: "Y a-t-il une remise pour les startups ?"
    a: "Oui. Les startups de moins de deux ans, de moins de cinq personnes et ayant levé moins de 100 000 $US peuvent obtenir jusqu’à 10 000 $US de remise sur leur première année. <a href=\"https://tally.so/r/n9vVkY\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-textBrand underline underline-offset-2\">Candidatez en 2 minutes</a>."
---
