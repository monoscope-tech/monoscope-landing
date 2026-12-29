---
sourceHash: 1e1892fc48974acc2bfdf2f6b5e56a8c81ba22cc
title: monoscope vs Datadog
description: "monoscope conserve chaque requête et chaque réponse sans échantillonnage, donne à son AI SRE le payload complet et facture à l’événement, pas à l’hôte. Un comparatif sourcé avec Datadog."
headline: Un AI SRE qui lit la requête, sans facture à l’hôte
lead: "Datadog échantillonne les traces et ne stocke pas les bodies de requête ni de réponse par défaut : son IA travaille donc sur des preuves partielles. monoscope conserve chaque requête et chaque réponse, enquête avec elles et ouvre le correctif, pour 1 $US par million d’événements."
table_title: Ce que vous obtenez, et ce que ça coûte
checked: octobre 2026
them:
  - { s: part, t: "Pas par défaut ; les traces APM sont échantillonnées" }
  - { s: part, t: "Absent de la documentation publique" }
  - { s: part, t: "Pas par défaut" }
  - { s: part, t: "Bits AI, facturé en crédits IA" }
  - { list: ["15 $US/hôte Infrastructure", "31 $US/hôte APM avec Infrastructure", "36 $US/hôte APM autonome", "0,10 $US/Go de logs ingérés", "2,50 $US/M de logs indexés (30 jours)", "2,65 $US/1 000 replays"] }
  - { s: no, t: "Non" }
  - { s: part, t: "Logs uniquement, avec les log archives ou BYOC Logs" }
  - { s: yes, t: "Logs, traces, métriques, erreurs, RUM et replay, plus l’infrastructure et la sécurité" }
fit_mono:
  - Vous voulez un AI SRE qui voit la requête et la réponse complètes, pas un span échantillonné
  - Votre facture augmente avec les hôtes, les index de logs et les métriques personnalisées, et vous voulez un prix unique par événement
  - Vous avez besoin de votre télémétrie dans votre propre bucket ou sur vos propres serveurs, dans un format ouvert
fit_them:
  - Vous surveillez une vaste infrastructure (réseaux, bases de données, sécurité cloud) avec un seul fournisseur
  - Vous dépendez d’intégrations propres à Datadog autour desquelles votre équipe a déjà construit ses processus
price_title: Ce que coûte le tracing chaque mois
price_unit: Hôtes / spans
price_lead: "Chaque hôte envoie des traces tout le mois. Nous comparons monoscope Cloud aux seuls frais par hôte APM, avant tout dépassement d’usage. La rétention et les fonctionnalités varient."
volumes:
  - ["5 / 10 M", "29 $US", "180 $US (6,2×)"]
  - ["25 / 20 M", "29 $US", "900 $US (31,0×)"]
  - ["50 / 50 M", "59 $US", "1 800 $US (30,5×)"]
price_note: "Datadog APM autonome coûte 36 $US par hôte tracé et par mois, en facturation annuelle. Infrastructure Monitoring est optionnel. monoscope inclut 20 M de spans pour 29 $US, puis 1 $US par million supplémentaire. Les multiples comparent les frais par hôte à la facture monoscope. Prix vérifiés le 14 décembre 2026."
sources:
  - { t: "Tarif d’APM autonome dans la FAQ APM", url: "https://www.datadoghq.com/pricing/?product=apm" }
  - { t: "Prix catalogue : Infrastructure Pro, APM, logs, métriques personnalisées, RUM et Session Replay", url: "https://www.datadoghq.com/pricing/list/" }
  - { t: "Échantillonnage des traces par défaut (l’Agent vise 10 traces par seconde)", url: "https://docs.datadoghq.com/tracing/trace_pipeline/ingestion_mechanisms/" }
  - { t: "La capture des payloads est optionnelle et documentée pour les appels aux services AWS", url: "https://docs.datadoghq.com/tracing/guide/aws_payload_tagging/" }
  - { t: "Les enquêtes Bits AI sont facturées en crédits IA", url: "https://www.datadoghq.com/pricing/?product=ai-credits" }
  - { t: "Log archives vers S3, Azure ou GCS", url: "https://docs.datadoghq.com/logs/log_configuration/archives/" }
  - { t: "BYOC Logs stocke les logs dans votre propre stockage objet", url: "https://docs.datadoghq.com/cloudprem/introduction" }
---
