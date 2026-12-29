---
sourceHash: ec8f8182f86fe2f7a74e508831571fcbd201cc17
title: Integra monoscope con Kafka
ogTitle: Cómo monitorear productores y consumidores de Kafka con monoscope y el OpenTelemetry Collector
---

{#Integrating-monoscope-with-Kafka}
# Integra monoscope con Kafka

Esta guía muestra cómo integrar monoscope con Kafka mediante el OpenTelemetry Collector, para monitorear a nivel de infraestructura sin cambiar el código de tus productores y consumidores de Kafka.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

- Un clúster de Apache Kafka
- OpenTelemetry Collector Contrib, versión 0.140 o posterior
- Un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Monitoring-Kafka-with-OpenTelemetry-Collector}
## Monitorea Kafka con el OpenTelemetry Collector

{#1-Deploying-the-OpenTelemetry-Collector-for-Kafka}
### 1. Despliega el OpenTelemetry Collector para Kafka

Puedes desplegar el OpenTelemetry Collector junto a tu clúster de Kafka para recolectar métricas, logs y traces sin modificar el código de tu aplicación.

{#Option-1-Using-Docker}
#### Opción 1: con Docker

```yaml
services:
  # Kafka and Zookeeper services (your existing setup)
  zookeeper:
    image: confluentinc/cp-zookeeper:latest
    # ... zookeeper configuration
    
  kafka:
    image: confluentinc/cp-kafka:latest
    # ... kafka configuration
    depends_on:
      - zookeeper
      
  # OpenTelemetry Collector
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.163.2
    command: ["--config=/etc/otel-collector-config.yaml"]
    volumes:
      - ./otel-collector-config.yaml:/etc/otel-collector-config.yaml
      - kafka-logs:/var/log/kafka:ro   # the same volume the broker writes its logs to
    environment:
      - MONOSCOPE_API_KEY=YOUR_API_KEY
    ports:
      - "4317:4317"   # OTLP gRPC receiver
      - "4318:4318"   # OTLP HTTP receiver
      - "8888:8888"   # Metrics endpoint
    depends_on:
      - kafka
```

{#Option-2-Kubernetes-Deployment}
#### Opción 2: Deployment en Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: otel-collector
spec:
  replicas: 1
  selector:
    matchLabels:
      app: otel-collector
  template:
    metadata:
      labels:
        app: otel-collector
    spec:
      containers:
      - name: otel-collector
        image: otel/opentelemetry-collector-contrib:0.163.2
        args:
        - "--config=/conf/otel-collector-config.yaml"
        volumeMounts:
        - name: otel-collector-config
          mountPath: /conf
        env:
        - name: MONOSCOPE_API_KEY
          valueFrom:
            secretKeyRef:
              name: monoscope-secrets
              key: api-key
      volumes:
      - name: otel-collector-config
        configMap:
          name: otel-collector-config
```

{#2-Configuring-the-OpenTelemetry-Collector-for-Kafka}
### 2. Configura el OpenTelemetry Collector para Kafka

Crea un archivo `otel-collector-config.yaml` con esta configuración:

```yaml
receivers:
  # Broker, topic and consumer-group metrics from the Kafka protocol
  kafka_metrics:
    brokers: [kafka:9092]
    collection_interval: 10s
    scrapers: [brokers, topics, consumers]
    topic_match: ".*"
    group_match: ".*"
    client_id: otel-collector

  # Broker JVM and JMX metrics, exposed by the Prometheus JMX exporter (step 3)
  prometheus:
    config:
      scrape_configs:
        - job_name: kafka-jmx
          scrape_interval: 10s
          static_configs:
            - targets: ["kafka:7071"]

  # Kafka server logs
  file_log:
    include:
      - /var/log/kafka/server.log
      - /var/log/kafka/kafka-request.log
    start_at: end
    include_file_path: true
    # Kafka writes Java stack traces across many lines. Each record starts
    # with a timestamp; every other line belongs to the record before it.
    multiline:
      line_start_pattern: '^\[?\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}'
    operators:
      - type: regex_parser
        regex: '^\[?(?P<time>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2},\d{3})\]? (?P<level>\w+) (?P<message>(?s).*)'
        timestamp:
          parse_from: attributes.time
          layout: '%Y-%m-%d %H:%M:%S,%L'
        severity:
          parse_from: attributes.level

  # OTLP from instrumented producers and consumers
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 20
  batch: {}
  resource_detection:
    detectors: [env, system]
    override: false
  resource:
    attributes:
      - key: x-api-key
        value: ${env:MONOSCOPE_API_KEY}
        action: upsert
      - key: service.name
        value: kafka-broker
        action: insert

exporters:
  otlp_grpc:
    endpoint: "otel.monoscopehq.com:443"

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, resource_detection, resource, batch]
      exporters: [otlp_grpc]
    metrics:
      receivers: [kafka_metrics, prometheus, otlp]
      processors: [memory_limiter, resource_detection, resource, batch]
      exporters: [otlp_grpc]
    logs:
      receivers: [file_log, otlp]
      processors: [memory_limiter, resource_detection, resource, batch]
      exporters: [otlp_grpc]
```

Define `MONOSCOPE_API_KEY` en el entorno del collector. Las versiones del collector anteriores a 0.140 usan los nombres antiguos de los componentes: `kafkametrics`, `filelog`, `resourcedetection` y `otlp`.

{#3-Expose-Broker-JMX-Metrics}
### 3. Expón las métricas JMX de los brokers

El collector no tiene receiver de JMX. Usa el [Prometheus JMX exporter](https://github.com/prometheus/jmx_exporter){target="_blank" rel="noopener noreferrer"} como agente de Java en cada broker. Así, el collector hace scraping de él en el puerto 7071.

1. Descarga `jmx_prometheus_javaagent.jar` de la página de releases del JMX exporter.
2. Descarga el archivo de reglas de Kafka `kafka-2_0_0.yml` de la carpeta `examples` del mismo repositorio.
3. Añade el agente a las opciones de la JVM del broker y después reinicia el broker:

```sh
KAFKA_OPTS="-javaagent:/opt/jmx_exporter/jmx_prometheus_javaagent.jar=7071:/opt/jmx_exporter/kafka-2_0_0.yml"
```

4. Comprueba que `curl http://kafka:7071/metrics` devuelve métricas.

{#Monitoring-Kafka-Connect}
## Monitorea Kafka Connect

Para monitorear la infraestructura de Kafka Connect sin cambios en el código:

1. Añade un receiver de métricas de Kafka Connect a la configuración de tu collector:

```yaml
receivers:
  # ... other receivers
  
  # Kafka Connect metrics
  prometheus:
    config:
      scrape_configs:
        - job_name: 'kafka-connect'
          scrape_interval: 10s
          static_configs:
            - targets: ['kafka-connect:8083']
          metrics_path: '/metrics'
```

2. Activa las métricas de Prometheus en Kafka Connect añadiendo estas propiedades a la configuración de tu worker de Kafka Connect:

```properties
# Kafka Connect configuration
metric.reporters=org.apache.kafka.common.metrics.JmxReporter
```

{#Monitoring-Kafka-Streams-Applications}
## Monitorea aplicaciones de Kafka Streams

Para aplicaciones de Kafka Streams, añade esto a la configuración de tu collector:

```yaml
receivers:
  # ... other receivers
  
  # Kafka Streams application metrics
  prometheus:
    config:
      scrape_configs:
        - job_name: 'kafka-streams'
          scrape_interval: 10s
          static_configs:
            - targets: ['kafka-streams-app:8080']
          metrics_path: '/actuator/prometheus'  # For Spring Boot applications
```

{#Monitoring-Schema-Registry}
## Monitorea Schema Registry

Para monitorear Confluent Schema Registry:

```yaml
receivers:
  # ... other receivers
  
  # Schema Registry metrics
  prometheus:
    config:
      scrape_configs:
        - job_name: 'schema-registry'
          scrape_interval: 10s
          static_configs:
            - targets: ['schema-registry:8081']
          metrics_path: '/metrics'
```

{#Monitoring-Kafka-Client-Applications-without-Code-Changes}
## Monitorea aplicaciones cliente de Kafka sin cambios en el código

Para monitorear productores y consumidores de Kafka sin modificar el código de la aplicación, puedes usar el OpenTelemetry Collector con los interceptores adecuados:

1. Activa las métricas de la JVM en las opciones de la JVM de tu aplicación:

```bash
-javaagent:/path/to/jmx_prometheus_javaagent.jar=8080:/path/to/kafka_client_config.yaml
```

2. Añade un scraper de Prometheus a la configuración de tu collector:

```yaml
receivers:
  # ... other receivers
  
  # Kafka client application metrics
  prometheus:
    config:
      scrape_configs:
        - job_name: 'kafka-clients'
          scrape_interval: 10s
          static_configs:
            - targets: ['kafka-producer:8080', 'kafka-consumer:8080']
```

{#Verifying-the-Setup}
## Verifica la configuración

Después de configurar el OpenTelemetry Collector con tu infraestructura de Kafka:

1. Comprueba que el collector está en ejecución y puede conectarse a Kafka:
   ```bash
   docker logs otel-collector
   # or
   kubectl logs -l app=otel-collector
   ```

2. Comprueba que se están recolectando métricas consultando el endpoint de métricas:
   ```bash
   curl http://localhost:8888/metrics
   ```

3. Abre tu dashboard de monoscope para ver las métricas y logs de Kafka, entre ellos:
   - Métricas de los brokers (tasas de mensajes, bytes de entrada/salida, número de particiones)
   - Métricas de consumer lag
   - Estado de la replicación
   - Tasas y tipos de error

{#Key-Kafka-Metrics-to-Monitor}
## Métricas clave de Kafka que debes monitorear

El OpenTelemetry Collector captura estas métricas importantes de Kafka:

- **Métricas de los brokers**: uso de CPU, uso de memoria, tasa de solicitudes, throughput de red
- **Métricas de los topics**: tasa de mensajes entrantes, tasa de bytes de entrada/salida, solicitudes de produce/fetch fallidas
- **Métricas de los consumidores**: consumer lag, tasa de commits de offsets, tasa de join/leave
- **Métricas de los productores**: tasa de envío de registros, tasa de error, tamaño de los batches
- **Métricas de Zookeeper**: solicitudes pendientes, número de watches, latencia

{#Next-Steps}
## Próximos pasos

- Configura alertas en monoscope basadas en umbrales de rendimiento de Kafka
- Crea dashboards personalizados para monitorear la salud de tu clúster de Kafka
- Correlaciona los problemas de rendimiento de Kafka con el rendimiento de las APIs de tu aplicación
- Configura el monitoreo de otros componentes del ecosistema de Kafka
