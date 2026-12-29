---
sourceHash: 382ae22409ae608b40b80fa48e140ed74ef0dce3
title: "Stockage"
ogTitle: "Configurer votre propre bucket S3 - monoscope"
---

{#Storage-Your-Own-S3-Bucket}
# Stockage : votre propre bucket S3

Connectez votre propre bucket S3 ou compatible S3, et monoscope l’utilise comme base de données de votre projet. Chaque payload de requête et de réponse, log, span, métrique et session replay est écrit dans votre bucket, et monoscope l’interroge depuis cet emplacement.

Les données sont stockées sous forme de tables [Delta Lake](https://delta.io/) ouvertes, composées de fichiers Parquet. Le bucket vous appartient : vous contrôlez l’accès, le chiffrement et la rétention, et vous pouvez interroger les données directement avec DuckDB, Spark, Polars ou votre propre code.

Votre propre bucket correspond à une offre payante à 199 $US/mois, à la place de l’offre Cloud à 29 $US. Voir les [tarifs](/pricing/).

{#Why-Use-Your-Own-S3-Bucket}
## Pourquoi utiliser votre propre bucket S3 ?

- **Souveraineté des données** : toutes les données restent dans votre propre infrastructure
- **Conformité** : respectez les exigences du RGPD, de HIPAA et de résidence des données
- **Rétention illimitée** : conservez les données aussi longtemps que nécessaire, par exemple pour régler un litige avec un fournisseur des mois plus tard
- **Format ouvert** : Delta Lake et Parquet, lisibles par tout outil qui les prend en charge. Aucune étape d’export et aucune dépendance à un fournisseur
- **Construire dessus** : alimentez des pistes d’audit ou des dashboards d’activité pour vos propres clients à partir des mêmes données
- **Optimisation des coûts** : utilisez votre infrastructure de stockage existante ou votre fournisseur préféré

{#Supported-Providers}
## Fournisseurs pris en charge

monoscope fonctionne avec AWS S3 et tout stockage objet compatible S3 :

- **AWS S3** (prise en charge native)
- **MinIO** (auto-hébergé)
- **DigitalOcean Spaces**
- **Cloudflare R2**
- **Backblaze B2**
- **Tout stockage compatible S3**

{#Required-IAM-Permissions}
## Permissions IAM requises

Créez une politique IAM avec les permissions suivantes pour votre bucket S3 :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetObject",
        "s3:PutObject",
        "s3:CreateBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-bucket-name",
        "arn:aws:s3:::your-bucket-name/*"
      ]
    }
  ]
}
```

Remplacez `your-bucket-name` par le nom réel de votre bucket.

{#Configuration-Fields}
## Champs de configuration

Ouvrez **Settings** → **Storage** dans votre projet. Un éditeur du projet peut configurer le stockage.

| Champ | Obligatoire | Description |
|-------|----------|-------------|
| Access Key ID | Oui | Votre clé d’accès AWS/S3 |
| Secret Access Key | Oui | Votre clé secrète AWS/S3 |
| Region | Oui | Région S3 (par exemple `us-east-1`, `eu-west-1`) |
| Bucket Name | Oui | Nom de votre bucket S3 |
| Custom Endpoint | Non | URL de l’endpoint pour les fournisseurs compatibles S3 |

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Le champ <b>Custom Endpoint</b> n’est nécessaire que pour les fournisseurs compatibles S3 autres qu’AWS, comme MinIO ou DigitalOcean Spaces.</p>
</div>
```

{#Setup-Guide-for-AWS-S3}
## Guide de configuration pour AWS S3

{#Step-1-Create-an-S3-Bucket}
### Étape 1 : créer un bucket S3

1. Allez dans la [console AWS S3](https://s3.console.aws.amazon.com/)
2. Cliquez sur **Create bucket**
3. Saisissez un nom de bucket unique
4. Sélectionnez la région de votre choix
5. Gardez les autres paramètres par défaut ou configurez-les selon vos besoins
6. Cliquez sur **Create bucket**

{#Step-2-Create-an-IAM-User}
### Étape 2 : créer un utilisateur IAM

1. Allez dans la [console IAM](https://console.aws.amazon.com/iam/)
2. Cliquez sur **Users** → **Create user**
3. Saisissez un nom d’utilisateur (par exemple `monoscope-s3-user`)
4. Cliquez sur **Next**
5. Sélectionnez **Attach policies directly**
6. Cliquez sur **Create policy** et collez la politique JSON ci-dessus
7. Associez la politique à l’utilisateur
8. Cliquez sur **Create user**

{#Step-3-Generate-Access-Keys}
### Étape 3 : générer les clés d’accès

1. Sélectionnez l’utilisateur que vous venez de créer
2. Allez dans l’onglet **Security credentials**
3. Cliquez sur **Create access key**
4. Sélectionnez **Third-party service**
5. Copiez l’**Access Key ID** et la **Secret Access Key**

```=html
<div class="callout">
  <i class="fa-solid fa-circle-exclamation"></i>
  <p><b>Important :</b> conservez votre clé d’accès secrète en lieu sûr. Vous ne pourrez plus l’afficher après cette étape.</p>
</div>
```

{#Step-4-Configure-in-Monoscope}
### Étape 4 : configurer dans monoscope

1. Allez dans votre projet sur monoscope
2. Ouvrez **Settings** → **Storage**
3. Saisissez vos identifiants :
   - Access Key ID
   - Secret Access Key
   - Region (par exemple `us-east-1`)
   - Bucket Name
4. Cliquez sur **Validate & Save**

monoscope vérifie qu’il peut joindre le bucket avant d’enregistrer la configuration. Si la vérification réussit, la page affiche **Connected**.

{#Setup-for-Other-Providers}
## Configuration pour d’autres fournisseurs

{#MinIO}
### MinIO

Pour MinIO, utilisez le champ **Custom Endpoint** :

- **Endpoint** : l’URL de votre serveur MinIO (par exemple `https://minio.example.com`)
- **Region** : en général `us-east-1` (ou selon votre configuration)
- **Access Key / Secret Key** : vos identifiants MinIO

{#DigitalOcean-Spaces}
### DigitalOcean Spaces

- **Endpoint** : `https://<region>.digitaloceanspaces.com` (par exemple `https://nyc3.digitaloceanspaces.com`)
- **Region** : la région de vos Spaces (par exemple `nyc3`)
- **Access Key / Secret Key** : à générer dans les paramètres d’API de DigitalOcean

{#Cloudflare-R2}
### Cloudflare R2

- **Endpoint** : `https://<account-id>.r2.cloudflarestorage.com`
- **Region** : `auto`
- **Access Key / Secret Key** : générez des jetons d’API R2 dans le dashboard Cloudflare

{#Data-Storage-Format}
## Format de stockage des données

Les logs, les spans et les requêtes d’API (y compris les payloads de requête et de réponse) sont écrits dans la table Delta `otel_logs_and_spans`. Les métriques sont écrites dans `otel_metrics`. Les deux tables sont partitionnées par `project_id` et `date` :

```text
s3://your-bucket/timefusion/otel_logs_and_spans/project_id=<project-id>/date=2026-09-27/*.parquet
s3://your-bucket/timefusion/otel_metrics/project_id=<project-id>/date=2026-09-27/*.parquet
```

Les session replays sont stockés dans le même bucket sous forme de fichiers JSON (`{session-id}.json`), chacun contenant un tableau d’événements [rrweb](https://github.com/rrweb-io/rrweb).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Filtrez toujours sur <code>project_id</code> et <code>date</code>. Ce sont les colonnes de partition : filtrer dessus permet à la requête d’ignorer tous les fichiers hors de cette plage.</p>
</div>
```

{#Query-Your-Data-With-DuckDB}
## Interroger vos données avec DuckDB

Comme les tables sont au format Delta Lake standard, l’extension `delta` de [DuckDB](https://duckdb.org/) les lit avec les paramètres par défaut. Lancez `duckdb` et chargez vos identifiants AWS :

```sql
INSTALL delta;
LOAD delta;
CREATE SECRET (TYPE s3, PROVIDER credential_chain);
```

Compter les erreurs serveur par route sur les 7 derniers jours :

```sql
SELECT attributes___http___route AS route,
       count(*) AS errors
FROM delta_scan('s3://your-bucket/timefusion/otel_logs_and_spans')
WHERE project_id = '<project-id>'
  AND date >= current_date - 7
  AND attributes___http___response___status_code >= 500
GROUP BY route
ORDER BY errors DESC;
```

Lister chaque appel de votre service à l’API d’un fournisseur un jour donné, avec le code de statut renvoyé. C’est l’enregistrement dont vous avez besoin quand un fournisseur a accusé réception d’une requête sans jamais y donner suite :

```sql
SELECT timestamp,
       attributes___http___request___method AS method,
       attributes___url___full AS url,
       attributes___http___response___status_code AS status
FROM delta_scan('s3://your-bucket/timefusion/otel_logs_and_spans')
WHERE project_id = '<project-id>'
  AND date = DATE '2026-09-27'
  AND attributes___server___address = 'api.supplier.com'
ORDER BY timestamp;
```

Les mêmes tables fonctionnent avec n’importe quel lecteur Delta Lake, comme Spark, Polars, `delta-rs` pour Python et Rust, ou Trino.

{#Connection-Status}
## Statut de la connexion

Le statut en haut de la page **Storage** affiche :

- **Connected** : le bucket est accessible et prêt à l’emploi
- **Not connected** : vérifiez vos identifiants ou les permissions du bucket

{#Removing-S3-Configuration}
## Supprimer la configuration S3

Pour revenir au stockage par défaut de monoscope :

1. Ouvrez **Settings** → **Storage**
2. Cliquez sur **Remove bucket**
3. Confirmez la suppression

Les données déjà présentes dans votre bucket S3 restent intactes, mais monoscope cesse d’y écrire de nouvelles données.
