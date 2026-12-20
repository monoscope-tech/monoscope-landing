---
sourceHash: 335e3c55b07cd806515feab1336782e00d78713f
title: Votre propre bucket S3 comme base de données
description: "Chaque requête, payload, log, trace, métrique et replay écrit dans votre bucket S3 en Delta Lake et Parquet ouverts. Rétention illimitée, à partir de 199 $US/mois."
eyebrow: Votre propre bucket
h1: Votre bucket S3 devient la base de données
pitch: 'monoscope écrit chaque requête, réponse, log, trace, métrique et session replay dans votre bucket en Delta Lake et Parquet, et les interroge directement dans le bucket. Gardez-les aussi longtemps que vous le souhaitez.'
preview_alt: Des requêtes de checkout stockées et la réponse derrière un paiement en échec.
cta: Commencer maintenant
sections:
  - id: receipt
    eyebrow: La preuve
    title: 'Des mois plus tard, vous avez toujours ce que vous avez envoyé'
    lead: 'Un fournisseur a renvoyé 200 OK et n’a jamais expédié la commande. Un client avait la requête et la réponse, horodatées, dans son propre bucket, et les a portées devant un tribunal. Une rétention de trente jours les aurait supprimées.'
    link_label: Comment le bucket est organisé
    bullets:
      - title: Rétention illimitée
        body: Les données restent jusqu’à ce que vous les supprimiez. Définissez des règles de cycle de vie dans S3 si vous voulez une limite.
      - title: 'Vivant, pas une archive'
        body: 'L’Explorer, les dashboards, les monitors et l’IA interrogent les mêmes tables. Aucun job d’export, aucune réhydratation.'
      - title: 'Tout, au même endroit'
        body: "Les requêtes avec leurs bodies, les logs, les spans et les métriques en tables Delta ; les session replays en JSON rrweb."
  - id: duckdb
    eyebrow: Format ouvert
    title: Interrogez vos données avec les outils que vous avez déjà
    lead: 'Les logs, les spans et les requêtes d’API sont dans une table Delta otel_logs_and_spans, les métriques dans otel_metrics, partitionnées par projet et par date. DuckDB, Spark, Polars, Trino ou delta-rs les lisent sans étape d’export.'
    link_label: Plus d’exemples DuckDB
    code_label: duckdb · tous les appels à un fournisseur sur une journée
    bullets:
      - title: Delta Lake et Parquet
        body: 'Des formats ouverts, lisibles depuis n’importe quelle stack data. Rien à migrer si vous partez.'
      - title: Votre IA peut les lire aussi
        body: 'Branchez vos propres agents, notebooks ou entrepôt de données sur le bucket, ou utilisez le serveur MCP et la CLI monoscope.'
      - title: N’importe quel stockage compatible S3
        body: 'AWS S3, Cloudflare R2, MinIO, DigitalOcean Spaces, Backblaze B2 ou OVH.'
  - id: sql
    eyebrow: SQL Postgres
    title: Ou connectez-vous comme à Postgres
    lead: 'Si vous préférez ne pas utiliser DuckDB, interrogez les mêmes tables via le protocole réseau de Postgres. Elles sont servies par TimeFusion, la base de données open source sur laquelle tourne monoscope, donc psql et n’importe quel driver Postgres fonctionnent.'
    link_label: TimeFusion sur GitHub
    code_label: psql · les mêmes données depuis n’importe quel client Postgres
    bullets:
      - title: Des pistes d’audit pour vos clients
        body: 'Montrez à vos propres clients ce qu’ils ont envoyé et ce qui est revenu, à partir des requêtes que monoscope stocke déjà.'
      - title: Des dashboards d’activité dans votre produit
        body: Alimentez les graphiques destinés à vos clients avec les mêmes tables que vos ingénieurs utilisent pour déboguer.
      - title: Open source en dessous
        body: 'TimeFusion est sur GitHub sous licence MIT. Lisez le code qui stocke vos données, ou faites-le tourner vous-même.'
  - id: setup
    eyebrow: Configuration
    title: Quatre champs et une politique IAM
    lead: 'Créez un bucket et un utilisateur IAM avec les droits list, get et put. Collez la clé d’accès, le secret, la région et le nom du bucket dans les paramètres, et monoscope vérifie la connexion avant d’enregistrer.'
    link_label: Guide de configuration
    bullets:
      - title: 'Vos clés, vos règles'
        body: 'Vous contrôlez l’accès, le chiffrement et le cycle de vie dans votre propre compte cloud.'
      - title: Partez quand vous voulez
        body: Retirez le bucket dans les paramètres et monoscope arrête d’y écrire. Tout ce qui s’y trouve déjà y reste.
      - title: "199 $US par mois"
        body: "L’offre Cloud avec votre propre bucket commence à 199 $US par mois. Le stockage vous est facturé directement par votre fournisseur cloud."
faqs:
  - q: "Est-ce un export ou une sauvegarde ?"
    a: Ni l’un ni l’autre. Votre bucket est l’endroit où monoscope stocke les données du projet et d’où il les lit. Les nouveaux événements arrivent dans les tables Delta en quelques minutes.
  - q: "Qui paie le stockage ?"
    a: "Vous, directement à AWS ou au fournisseur qui héberge le bucket. L’offre monoscope commence à 199 $US par mois."
  - q: "Que deviennent mes données si je résilie ?"
    a: Elles restent dans votre bucket en Delta Lake et Parquet. Vous pouvez continuer à les interroger avec DuckDB ou n’importe quel lecteur Delta.
  - q: "Est-ce que ça aide pour la résidence des données ?"
    a: Oui. Choisissez la région du bucket et les données y restent. Nous signons aussi un accord de traitement des données conforme au RGPD. Nous n’avons pas encore SOC 2 ni ISO 27001.
  - q: "Puis-je plutôt auto-héberger ?"
    a: 'Oui. monoscope est open source sous AGPL 3.0, et la Community Edition peut tourner gratuitement sur vos propres serveurs.'
---
