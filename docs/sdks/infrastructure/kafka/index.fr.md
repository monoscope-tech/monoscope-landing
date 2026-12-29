---
sourceHash: ec8f8182f86fe2f7a74e508831571fcbd201cc17
title: "Intégrer monoscope avec Kafka"
ogTitle: "Surveiller les producers et consumers Kafka avec monoscope et l’OpenTelemetry Collector"
---


{#Integrating-monoscope-with-Kafka}
# Intégrer monoscope avec Kafka

Ce guide montre comment intégrer monoscope à Kafka avec l’OpenTelemetry Collector, pour une surveillance au niveau de l’infrastructure sans modifier le code de vos producers et consumers Kafka.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

- Un cluster Apache Kafka
- OpenTelemetry Collector Contrib, version 0.140 ou ultérieure
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Monitoring-Kafka-with-OpenTelemetry-Collector}
## Surveiller Kafka avec l’OpenTelemetry Collector

{#1-Deploying-the-OpenTelemetry-Collector-for-Kafka}
### 1. Déployer l’OpenTelemetry Collector pour Kafka

L’OpenTelemetry Collector peut être déployé à côté de votre cluster Kafka pour collecter métriques, logs et traces sans modifier le code de vos applications.

{#Option-1-Using-Docker}
#### Option 1 : avec Docker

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
#### Option 2 : déploiement Kubernetes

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
### 2. Configurer l’OpenTelemetry Collector pour Kafka

Créez un fichier `otel-collector-config.yaml` avec la configuration suivante :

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

Définissez `MONOSCOPE_API_KEY` dans l’environnement du collector. Les versions du collector antérieures à 0.140 utilisent les anciens noms de composants : `kafkametrics`, `filelog`, `resourcedetection` et `otlp`.

{#3-Expose-Broker-JMX-Metrics}
### 3. Exposer les métriques JMX des brokers

Le collector n’a pas de receiver JMX. Utilisez le [Prometheus JMX exporter](https://github.com/prometheus/jmx_exporter){target="_blank" rel="noopener noreferrer"} comme agent Java sur chaque broker. Le collector le scrape ensuite sur le port 7071.

1. Téléchargez `jmx_prometheus_javaagent.jar` depuis la page des releases du JMX exporter.
2. Téléchargez le fichier de règles Kafka `kafka-2_0_0.yml` dans le dossier `examples` du même dépôt.
3. Ajoutez l’agent aux options JVM du broker, puis redémarrez le broker :

```sh
KAFKA_OPTS="-javaagent:/opt/jmx_exporter/jmx_prometheus_javaagent.jar=7071:/opt/jmx_exporter/kafka-2_0_0.yml"
```

4. Vérifiez que `curl http://kafka:7071/metrics` renvoie des métriques.

{#Monitoring-Kafka-Connect}
## Surveiller Kafka Connect

Pour surveiller l’infrastructure Kafka Connect sans modifier le code :

1. Ajoutez un receiver de métriques Kafka Connect à la configuration de votre collector :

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

2. Activez les métriques Prometheus dans Kafka Connect en ajoutant ces propriétés à la configuration de votre worker Kafka Connect :

```properties
# Kafka Connect configuration
metric.reporters=org.apache.kafka.common.metrics.JmxReporter
```

{#Monitoring-Kafka-Streams-Applications}
## Surveiller les applications Kafka Streams

Pour les applications Kafka Streams, ajoutez ceci à la configuration de votre collector :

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
## Surveiller Schema Registry

Pour surveiller Confluent Schema Registry :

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
## Surveiller les applications clientes Kafka sans modifier le code

Pour surveiller les producers et consumers Kafka sans modifier le code de l’application, vous pouvez utiliser l’OpenTelemetry Collector avec les intercepteurs appropriés :

1. Activez les métriques JVM dans les options JVM de votre application :

```bash
-javaagent:/path/to/jmx_prometheus_javaagent.jar=8080:/path/to/kafka_client_config.yaml
```

2. Ajoutez un scraper Prometheus à la configuration de votre collector :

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
## Vérifier la configuration

Une fois l’OpenTelemetry Collector configuré avec votre infrastructure Kafka :

1. Vérifiez que le collector tourne et peut se connecter à Kafka :
   ```bash
   docker logs otel-collector
   # or
   kubectl logs -l app=otel-collector
   ```

2. Vérifiez que les métriques sont collectées en interrogeant l’endpoint de métriques :
   ```bash
   curl http://localhost:8888/metrics
   ```

3. Ouvrez votre dashboard monoscope pour voir les métriques et les logs Kafka, notamment :
   - Les métriques des brokers (débit de messages, octets entrants et sortants, nombre de partitions)
   - Les métriques de lag des consumers
   - L’état de la réplication
   - Les taux et types d’erreurs

{#Key-Kafka-Metrics-to-Monitor}
## Métriques Kafka clés à surveiller

L’OpenTelemetry Collector capture ces métriques Kafka importantes :

- **Métriques des brokers** : utilisation CPU, utilisation mémoire, débit de requêtes, débit réseau
- **Métriques des topics** : débit de messages entrants, débit d’octets entrants et sortants, requêtes produce/fetch en échec
- **Métriques des consumers** : lag des consumers, débit de commit des offsets, débit de join/leave
- **Métriques des producers** : débit d’envoi des records, taux d’erreur, taille des batchs
- **Métriques Zookeeper** : requêtes en attente, nombre de watches, latence

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope à partir de seuils de performance Kafka
- Créez des dashboards personnalisés pour suivre la santé de votre cluster Kafka
- Corrélez les problèmes de performance Kafka avec les performances des API de vos applications
- Mettez en place la surveillance d’autres composants de l’écosystème Kafka
