---
sourceHash: a4adb55cf17c35c0bd3692417c15cd15aad49fcc
title: "Intégrer monoscope avec PostgreSQL"
ogTitle: "Surveiller les opérations de base de données PostgreSQL avec monoscope et l’OpenTelemetry Collector"
---


{#Integrating-monoscope-with-PostgreSQL}
# Intégrer monoscope avec PostgreSQL

Ce guide montre comment intégrer monoscope à vos bases de données PostgreSQL avec l’OpenTelemetry Collector, pour une surveillance au niveau de l’infrastructure sans modifier le code de vos applications.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

- Un serveur de base de données PostgreSQL
- L’OpenTelemetry Collector
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Monitoring-PostgreSQL-with-OpenTelemetry-Collector}
## Surveiller PostgreSQL avec l’OpenTelemetry Collector

{#1-Deploy-the-OpenTelemetry-Collector}
### 1. Déployer l’OpenTelemetry Collector

L’OpenTelemetry Collector peut être déployé comme conteneur sidecar, comme service autonome ou directement sur la machine hôte qui fait tourner PostgreSQL.

{#Using-Docker}
#### Avec Docker

```yaml
version: '3'
services:
  postgres:
    image: postgres:latest
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: mydatabase
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
      
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.163.2
    command: ["--config=/etc/otel-collector-config.yaml"]
    volumes:
      - ./otel-collector-config.yaml:/etc/otel-collector-config.yaml
    environment:
      - MONOSCOPE_API_KEY=YOUR_API_KEY
    depends_on:
      - postgres

volumes:
  postgres-data:
```

{#2-Configure-the-OpenTelemetry-Collector-for-PostgreSQL}
### 2. Configurer l’OpenTelemetry Collector pour PostgreSQL

Créez un fichier `otel-collector-config.yaml` avec la configuration suivante :

```yaml
receivers:
  # PostgreSQL metrics receiver
  postgresql:
    endpoint: postgres:5432
    transport: tcp
    username: postgres
    password: postgres
    databases: [mydatabase]
    collection_interval: 10s
    tls:
      insecure: true
    
  # For logs if enabled in PostgreSQL
  file_log:
    include:
      - /var/log/postgresql/*.log
    # Postgres emits multi-line entries for query plans, error contexts,
    # and statements that span lines. Anchor on the timestamp prefix;
    # every other line is a continuation.
    multiline:
      line_start_pattern: '^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}'
    operators:
      - type: regex_parser
        regex: '^(?P<time>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}.\d{3} \w+) \[(?P<pid>\d+)\] (?P<user>\w+)@(?P<database>\w+) (?P<level>\w+): (?P<message>.*)$'
        timestamp:
          parse_from: attributes.time
          layout: '%Y-%m-%d %H:%M:%S.%L %z'
        severity:
          parse_from: attributes.level
          mapping:
            error: ERROR
            warning: WARN
            info: INFO
            debug: DEBUG

  # OTLP receiver for any instrumented clients
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 20
  resource_detection:
    detectors: [env, system]
    override: false
  resource:
    attributes:
      - key: x-api-key
        value: ${env:MONOSCOPE_API_KEY}
        action: upsert
      - key: db.system
        value: postgresql
        action: upsert
      - key: service.name
        value: postgresql-database
        action: upsert

exporters:
  otlp_grpc:
    endpoint: "otel.monoscopehq.com:443"

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
    metrics:
      receivers: [postgresql, otlp]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
    logs:
      receivers: [file_log, otlp]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
```

{#3-Enable-PostgreSQL-Monitoring-Features}
### 3. Activer les fonctionnalités de surveillance de PostgreSQL

Pour obtenir le plus de données de surveillance possible, configurez votre serveur PostgreSQL avec ces paramètres dans `postgresql.conf` :

```
# Enable statistics collection
track_activities = on
track_counts = on
track_io_timing = on
track_functions = all

# Enable query statistics collection
shared_preload_libraries = 'pg_stat_statements'
pg_stat_statements.track = all
pg_stat_statements.max = 10000

# Log settings (adjust based on your needs)
log_destination = 'stderr'
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_min_duration_statement = 5000  # Log queries taking > 5s
```

Après avoir modifié ces paramètres, redémarrez PostgreSQL :

```bash
sudo systemctl restart postgresql
```

Activez ensuite l’extension pg_stat_statements :

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

{#PostgreSQL-Exporter-Alternative-Approach}
## PostgreSQL Exporter (approche alternative)

Si vous préférez Prometheus et son écosystème, vous pouvez utiliser le PostgreSQL Exporter avec l’OpenTelemetry Collector :

```yaml
version: '3'
services:
  postgres:
    image: postgres:latest
    # ... PostgreSQL configuration ...
      
  postgres-exporter:
    image: prometheuscommunity/postgres-exporter:latest
    environment:
      DATA_SOURCE_NAME: "postgresql://postgres:postgres@postgres:5432/postgres?sslmode=disable"
    ports:
      - "9187:9187"
    depends_on:
      - postgres
  
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.163.2
    command: ["--config=/etc/otel-collector-config.yaml"]
    volumes:
      - ./otel-collector-config.yaml:/etc/otel-collector-config.yaml
    depends_on:
      - postgres-exporter
```

Mettez à jour la configuration du collector pour scraper le PostgreSQL Exporter :

```yaml
receivers:
  # ... other receivers ...
  
  prometheus:
    config:
      scrape_configs:
        - job_name: 'postgres'
          scrape_interval: 10s
          static_configs:
            - targets: ['postgres-exporter:9187']
          metric_relabel_configs:
            - source_labels: [__name__]
              regex: 'pg_.*'
              action: keep

# ... rest of the collector config ...

service:
  pipelines:
    metrics:
      receivers: [prometheus, otlp]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
    # ... other pipelines ...
```

{#Monitoring-PostgreSQL-in-Kubernetes}
## Surveiller PostgreSQL dans Kubernetes

Si PostgreSQL tourne dans Kubernetes, vous pouvez déployer l’OpenTelemetry Collector comme sidecar ou via l’Operator :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:latest
        ports:
        - containerPort: 5432
        env:
        - name: POSTGRES_USER
          value: "postgres"
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: postgres-secrets
              key: password
        volumeMounts:
        - name: postgres-data
          mountPath: /var/lib/postgresql/data
      
      - name: otel-collector
        image: otel/opentelemetry-collector-contrib:0.163.2
        args:
        - "--config=/etc/otel-collector-config.yaml"
        volumeMounts:
        - name: otel-collector-config
          mountPath: /etc/otel-collector-config.yaml
          subPath: otel-collector-config.yaml
        env:
        - name: MONOSCOPE_API_KEY
          valueFrom:
            secretKeyRef:
              name: monoscope-secrets
              key: api-key
      
      volumes:
      - name: postgres-data
        persistentVolumeClaim:
          claimName: postgres-pvc
      - name: otel-collector-config
        configMap:
          name: otel-collector-config
```

{#Monitoring-Specific-SQL-Queries}
## Surveiller des requêtes SQL précises

Pour surveiller des requêtes SQL précises sans modifier le code, vous pouvez utiliser l’extension d’audit de PostgreSQL :

1. Installez l’extension `pgaudit` :

```
shared_preload_libraries = 'pg_stat_statements,pgaudit'
pgaudit.log = 'all'
```

2. Mettez à jour le receiver file_log du collector pour analyser les logs d’audit :

```yaml
file_log:
  include:
    - /var/log/postgresql/*.log
  multiline:
    line_start_pattern: '^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}'
  operators:
    - type: regex_parser
      regex: '.*AUDIT: SESSION,.*statement: (?P<statement>.*)'
      parse_to: attributes.statement
```

{#Verifying-the-Setup}
## Vérifier la configuration

Une fois l’OpenTelemetry Collector configuré avec PostgreSQL :

1. Exécutez quelques requêtes de test sur votre base PostgreSQL

2. Consultez les logs du collector pour vérifier qu’il reçoit les métriques PostgreSQL :
   ```bash
   docker logs otel-collector
   ```

3. Ouvrez votre dashboard monoscope pour voir les métriques PostgreSQL, notamment :
   - Le temps d’exécution des requêtes
   - Le nombre de connexions
   - Le débit de transactions
   - Les statistiques de verrous
   - L’utilisation des buffers

{#Key-PostgreSQL-Metrics-to-Monitor}
## Métriques PostgreSQL clés à surveiller

L’OpenTelemetry Collector capture ces métriques PostgreSQL importantes :

- **Métriques de connexion** : connexions totales, actives et inactives
- **Métriques de transaction** : commits, rollbacks, deadlocks
- **Métriques de requête** : temps d’exécution, lignes renvoyées ou modifiées
- **Taille de la base** : taille totale, taille des index, taille des tables
- **Efficacité du cache** : taux de succès du cache, utilisation des buffers
- **Métriques de verrous** : transactions en attente, types de verrous
- **Background writer** : pages écrites, arrêts de clean scan

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope pour les métriques PostgreSQL critiques
- Créez des dashboards personnalisés pour suivre les performances de la base de données
- Corrélez les opérations de base de données avec les endpoints de l’API pour repérer les goulots d’étranglement
- Configurez la collecte de métriques supplémentaires propres à PostgreSQL
