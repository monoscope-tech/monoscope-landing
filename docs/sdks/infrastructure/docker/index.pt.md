---
sourceHash: 7789fe32123fb215973ba4eea3be379fdbc71590
title: Integrando o monoscope com Docker
ogTitle: Como integrar o monoscope com Docker usando o OpenTelemetry Collector
---

{#Integrating-monoscope-with-Docker}
# Integrando o monoscope com Docker

Este guia explica como integrar o monoscope a containers Docker usando o OpenTelemetry Collector, para monitorar APIs e ter observabilidade no nível da infraestrutura.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

- Docker e Docker Compose
- Um projeto no monoscope e a API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Integration-with-OpenTelemetry-Collector-in-Docker}
## Integração com o OpenTelemetry Collector no Docker

A abordagem recomendada para monitorar aplicações no Docker é usar o OpenTelemetry Collector como sidecar ou como serviço dedicado. Essa abordagem no nível da infraestrutura dispensa mudanças no código das suas aplicações.

{#Setting-Up-the-OpenTelemetry-Collector}
### Configurando o OpenTelemetry Collector

Crie um arquivo `docker-compose.yml` que inclua o OpenTelemetry Collector e os serviços da sua aplicação:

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
### Configurando o OpenTelemetry Collector

Crie um arquivo `otel-collector-config.yaml`:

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
### Montando o socket do Docker para monitorar os containers

O collector lê as estatísticas dos containers pelo socket do Docker e os logs dos containers em `/var/lib/docker/containers`. O arquivo Compose acima monta os dois em modo somente leitura. Se você roda o collector de outra forma, monte os mesmos dois caminhos.

{#Using-Auto-Instrumentation-with-the-Collector}
## Usando auto-instrumentação com o collector

Aplicações que suportam a auto-instrumentação do OpenTelemetry podem ser configuradas para enviar telemetria ao collector sem mudanças no código:

{#Java-Applications}
### Aplicações Java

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
### Aplicações Node.js

Antes, instale `@opentelemetry/api` e `@opentelemetry/auto-instrumentations-node` na imagem da aplicação.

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
## Monitorando vários serviços

Um collector cobre todos os containers do host. O `docker_stats` reporta cada container com o seu `container.name` e `container.image.name`. As labels listadas em `container_labels_to_metric_labels` também são copiadas para as métricas:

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
## Verificando a configuração

Depois de iniciar a sua stack do Docker Compose:

1. Confira os logs do collector para garantir que a configuração está correta:
   ```bash
   docker logs otel-collector
   ```

2. Envie um pouco de tráfego de teste para as suas aplicações

3. Confirme no seu dashboard do monoscope que os dados de telemetria estão chegando

{#Next-Steps}
## Próximos passos

- Configure alertas no monoscope com base em métricas de infraestrutura
- Configure receivers adicionais no collector para outras fontes de dados
- Use labels do Docker para organizar e categorizar os seus serviços e encontrá-los mais fácil
- Explore os processors do OpenTelemetry Collector para filtrar e enriquecer os dados de telemetria
