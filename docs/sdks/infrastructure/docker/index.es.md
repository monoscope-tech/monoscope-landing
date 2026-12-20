---
sourceHash: 7789fe32123fb215973ba4eea3be379fdbc71590
title: Integra monoscope con Docker
ogTitle: Cómo integrar monoscope con Docker mediante el OpenTelemetry Collector
---

{#Integrating-monoscope-with-Docker}
# Integra monoscope con Docker

Esta guía explica cómo integrar monoscope con contenedores Docker mediante el OpenTelemetry Collector, para monitorear APIs y tener observabilidad a nivel de infraestructura.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

- Docker y Docker Compose
- Un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Integration-with-OpenTelemetry-Collector-in-Docker}
## Integración con el OpenTelemetry Collector en Docker

La forma recomendada de monitorear aplicaciones en Docker es usar el OpenTelemetry Collector como sidecar o como servicio dedicado. Este enfoque a nivel de infraestructura evita tener que modificar el código de tus aplicaciones.

{#Setting-Up-the-OpenTelemetry-Collector}
### Configura el OpenTelemetry Collector

Crea un archivo `docker-compose.yml` que incluya el OpenTelemetry Collector y los servicios de tu aplicación:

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
### Configuración del OpenTelemetry Collector

Crea un archivo `otel-collector-config.yaml`:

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
### Monta el socket de Docker para monitorear los contenedores

El collector lee las estadísticas de los contenedores desde el socket de Docker y los logs de los contenedores desde `/var/lib/docker/containers`. El archivo de Compose de arriba monta ambos en modo de solo lectura. Si ejecutas el collector de otra forma, monta las mismas dos rutas.

{#Using-Auto-Instrumentation-with-the-Collector}
## Usa la instrumentación automática con el collector

Las aplicaciones compatibles con la instrumentación automática de OpenTelemetry se pueden configurar para enviar telemetría al collector sin cambios en el código:

{#Java-Applications}
### Aplicaciones Java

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
### Aplicaciones Node.js

Primero instala `@opentelemetry/api` y `@opentelemetry/auto-instrumentations-node` en la imagen de la aplicación.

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
## Monitorea varios servicios

Un solo collector cubre todos los contenedores del host. `docker_stats` reporta cada contenedor con su `container.name` y su `container.image.name`. Las etiquetas que aparecen en `container_labels_to_metric_labels` también se copian a las métricas:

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
## Verifica la configuración

Después de arrancar tu stack de Docker Compose:

1. Revisa los logs del collector para confirmar que la configuración es correcta:
   ```bash
   docker logs otel-collector
   ```

2. Envía algo de tráfico de prueba a tus aplicaciones

3. Comprueba en tu dashboard de monoscope que se están recibiendo los datos de telemetría

{#Next-Steps}
## Próximos pasos

- Configura alertas en monoscope basadas en métricas de infraestructura
- Configura receivers adicionales en el collector para otras fuentes de datos
- Usa etiquetas de Docker para organizar y clasificar tus servicios y verlos con más claridad
- Explora los processors del OpenTelemetry Collector para filtrar y enriquecer los datos de telemetría
