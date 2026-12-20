---
sourceHash: 7789fe32123fb215973ba4eea3be379fdbc71590
title: "Intégrer monoscope avec Docker"
ogTitle: "Intégrer monoscope avec Docker grâce à l’OpenTelemetry Collector"
---


{#Integrating-monoscope-with-Docker}
# Intégrer monoscope avec Docker

Ce guide explique comment intégrer monoscope à vos conteneurs Docker avec l’OpenTelemetry Collector, pour surveiller vos API et observer votre système au niveau de l’infrastructure.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

- Docker et Docker Compose
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Integration-with-OpenTelemetry-Collector-in-Docker}
## Intégration avec l’OpenTelemetry Collector dans Docker

Pour surveiller des applications dans Docker, nous recommandons d’utiliser l’OpenTelemetry Collector comme sidecar ou comme service dédié. Cette approche au niveau de l’infrastructure évite de modifier le code de vos applications.

{#Setting-Up-the-OpenTelemetry-Collector}
### Mettre en place l’OpenTelemetry Collector

Créez un fichier `docker-compose.yml` qui inclut l’OpenTelemetry Collector et les services de votre application :

```yaml
services:
  # Your application service
  app:
    image: your-application-image
    depends_on:
      - otel-collector
    # Other application configuration...

  # OpenTelemetry Collector
  otel-collector:
    image: otel/opentelemetry-collector-contrib:latest
    container_name: otel-collector
    command: ["--config=/etc/otel-collector-config.yaml"]
    # The collector image runs as a non-root user. It needs root (or the host's
    # docker group via group_add) to read the Docker socket and container logs.
    user: "0"
    volumes:
      - ./otel-collector-config.yaml:/etc/otel-collector-config.yaml
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
    ports:
      - "4317:4317"   # OTLP gRPC receiver
      - "4318:4318"   # OTLP HTTP receiver
    environment:
      - MONOSCOPE_API_KEY=YOUR_API_KEY
```

{#Configuring-the-OpenTelemetry-Collector}
### Configurer l’OpenTelemetry Collector

Créez un fichier `otel-collector-config.yaml` :

```yaml
receivers:
  # Collect metrics from Docker containers
  docker_stats:
    endpoint: unix:///var/run/docker.sock
    collection_interval: 30s
    timeout: 20s
    # Copy these container labels onto each metric data point.
    container_labels_to_metric_labels:
      app.name: app.name
      app.version: app.version

  # Collect logs from Docker containers (json-file logging driver)
  file_log:
    include:
      - /var/lib/docker/containers/*/*-json.log
    include_file_path: true
    operators:
      # Unwrap Docker's JSON envelope: body, stream and timestamp.
      - type: container
        format: docker
        add_metadata_from_filepath: false
      # Merge stack traces and other indented continuation lines into the
      # preceding entry. A line that starts with a non-whitespace character
      # starts a new entry. Tighten this if your apps log indented content
      # that should stay separate.
      - type: recombine
        combine_field: body
        is_first_entry: body matches "^\\S"
        source_identifier: attributes["log.file.path"]

  # Standard OTLP receiver for any instrumented applications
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
    limit_mib: 4000
    spike_limit_mib: 800
  resource_detection:
    detectors: [env, docker]
    override: false
  resource:
    attributes:
      - key: x-api-key
        value: ${env:MONOSCOPE_API_KEY}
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
      receivers: [otlp, docker_stats]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
    logs:
      receivers: [otlp, file_log]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
```

{#Mounting-Docker-Socket-for-Container-Monitoring}
### Monter le socket Docker pour surveiller les conteneurs

Le collector lit les statistiques des conteneurs depuis le socket Docker et leurs logs depuis `/var/lib/docker/containers`. Le fichier Compose ci-dessus monte ces deux chemins en lecture seule. Si vous lancez le collector autrement, montez les deux mêmes chemins.

{#Using-Auto-Instrumentation-with-the-Collector}
## Utiliser l’auto-instrumentation avec le collector

Les applications qui prennent en charge l’auto-instrumentation OpenTelemetry peuvent être configurées pour envoyer leur télémétrie au collector sans modifier le code :

{#Java-Applications}
### Applications Java

```yaml
services:
  java-app:
    image: your-java-app
    environment:
      - JAVA_TOOL_OPTIONS=-javaagent:/opentelemetry-javaagent.jar
      - OTEL_TRACES_EXPORTER=otlp
      - OTEL_METRICS_EXPORTER=otlp
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317
      - OTEL_EXPORTER_OTLP_PROTOCOL=grpc
      - OTEL_SERVICE_NAME=your-service-name
    volumes:
      - ./opentelemetry-javaagent.jar:/opentelemetry-javaagent.jar
    depends_on:
      - otel-collector
```

{#Nodejs-Applications}
### Applications Node.js

Installez d’abord `@opentelemetry/api` et `@opentelemetry/auto-instrumentations-node` dans l’image de l’application.

```yaml
services:
  node-app:
    image: your-node-app
    environment:
      - NODE_OPTIONS=--require @opentelemetry/auto-instrumentations-node/register
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317
      - OTEL_EXPORTER_OTLP_PROTOCOL=grpc
      - OTEL_SERVICE_NAME=your-node-service
    depends_on:
      - otel-collector
```

{#Monitoring-Multiple-Services}
## Surveiller plusieurs services

Un seul collector couvre tous les conteneurs de l’hôte. `docker_stats` remonte chaque conteneur avec son `container.name` et son `container.image.name`. Les labels listés sous `container_labels_to_metric_labels` sont aussi copiés sur les métriques :

```yaml
services:
  api-service:
    image: your-api-service
    labels:
      app.name: api-service
      app.version: 1.0.0

  auth-service:
    image: your-auth-service
    labels:
      app.name: auth-service
      app.version: 1.0.0

  database-service:
    image: your-database-service
    labels:
      app.name: database-service
      app.version: 1.0.0

  otel-collector:
    # ... collector configuration as above
```

{#Verifying-the-Setup}
## Vérifier la configuration

Après avoir démarré votre stack Docker Compose :

1. Consultez les logs du collector pour vérifier que la configuration est correcte :
   ```bash
   docker logs otel-collector
   ```

2. Envoyez du trafic de test à vos applications

3. Vérifiez dans votre dashboard monoscope que les données de télémétrie arrivent

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope à partir des métriques d’infrastructure
- Ajoutez des receivers au collector pour d’autres sources de données
- Utilisez les labels Docker pour organiser et classer vos services
- Explorez les processors de l’OpenTelemetry Collector pour filtrer et enrichir les données de télémétrie
