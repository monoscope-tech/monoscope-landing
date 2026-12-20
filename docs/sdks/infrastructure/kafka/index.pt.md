---
sourceHash: ec8f8182f86fe2f7a74e508831571fcbd201cc17
title: Integrando o monoscope com Kafka
ogTitle: Como monitorar producers e consumers Kafka com o monoscope usando o OpenTelemetry Collector
---

{#Integrating-monoscope-with-Kafka}
# Integrando o monoscope com Kafka

Este guia mostra como integrar o monoscope ao Kafka usando o OpenTelemetry Collector, para monitorar no nível da infraestrutura sem precisar mudar o código dos seus producers e consumers Kafka.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

- Cluster Apache Kafka
- OpenTelemetry Collector Contrib, versão 0.140 ou mais recente
- Um projeto no monoscope e a API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Monitoring-Kafka-with-OpenTelemetry-Collector}
## Monitorando o Kafka com o OpenTelemetry Collector

{#1-Deploying-the-OpenTelemetry-Collector-for-Kafka}
### 1. Fazendo o deploy do OpenTelemetry Collector para o Kafka

O OpenTelemetry Collector pode rodar junto com o seu cluster Kafka para coletar métricas, logs e traces sem mudanças no código da sua aplicação.

{#Option-1-Using-Docker}
#### Opção 1: usando Docker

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
#### Opção 2: deploy no Kubernetes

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
### 2. Configurando o OpenTelemetry Collector para o Kafka

Crie um arquivo `otel-collector-config.yaml` com a seguinte configuração:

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

Defina `MONOSCOPE_API_KEY` no ambiente do collector. Versões do collector anteriores à 0.140 usam os nomes antigos dos componentes: `kafkametrics`, `filelog`, `resourcedetection` e `otlp`.

{#3-Expose-Broker-JMX-Metrics}
### 3. Exponha as métricas JMX dos brokers

O collector não tem receiver JMX. Use o [Prometheus JMX exporter](https://github.com/prometheus/jmx_exporter){target="_blank" rel="noopener noreferrer"} como Java agent em cada broker. O collector então faz o scrape dele na porta 7071.

1. Baixe o `jmx_prometheus_javaagent.jar` na página de releases do JMX exporter.
2. Baixe o arquivo de regras do Kafka `kafka-2_0_0.yml` da pasta `examples` do mesmo repositório.
3. Adicione o agent às opções da JVM do broker e reinicie o broker:

```sh
KAFKA_OPTS="-javaagent:/opt/jmx_exporter/jmx_prometheus_javaagent.jar=7071:/opt/jmx_exporter/kafka-2_0_0.yml"
```

4. Confirme que `curl http://kafka:7071/metrics` retorna métricas.

{#Monitoring-Kafka-Connect}
## Monitorando o Kafka Connect

Para monitorar a infraestrutura do Kafka Connect sem mudanças no código:

1. Adicione um receiver de métricas do Kafka Connect à configuração do seu collector:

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

2. Ative as métricas do Prometheus no Kafka Connect adicionando estas propriedades à configuração do worker do Kafka Connect:

```properties
# Kafka Connect configuration
metric.reporters=org.apache.kafka.common.metrics.JmxReporter
```

{#Monitoring-Kafka-Streams-Applications}
## Monitorando aplicações Kafka Streams

Para aplicações Kafka Streams, adicione o seguinte à configuração do seu collector:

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
## Monitorando o Schema Registry

Para monitorar o Confluent Schema Registry:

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
## Monitorando aplicações cliente do Kafka sem mudanças no código

Para monitorar producers e consumers Kafka sem modificar o código da aplicação, você pode usar o OpenTelemetry Collector com os interceptors adequados:

1. Ative as métricas da JVM nas opções da JVM da sua aplicação:

```bash
-javaagent:/path/to/jmx_prometheus_javaagent.jar=8080:/path/to/kafka_client_config.yaml
```

2. Adicione um scraper do Prometheus à configuração do seu collector:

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
## Verificando a configuração

Depois de configurar o OpenTelemetry Collector com a sua infraestrutura Kafka:

1. Confira se o collector está rodando e consegue se conectar ao Kafka:
   ```bash
   docker logs otel-collector
   # or
   kubectl logs -l app=otel-collector
   ```

2. Confirme que as métricas estão sendo coletadas verificando o endpoint de métricas:
   ```bash
   curl http://localhost:8888/metrics
   ```

3. Veja no seu dashboard do monoscope as métricas e os logs do Kafka, incluindo:
   - Métricas dos brokers (taxas de mensagens, bytes de entrada/saída, contagem de partições)
   - Métricas de lag dos consumers
   - Status da replicação
   - Taxas e tipos de erro

{#Key-Kafka-Metrics-to-Monitor}
## Principais métricas do Kafka para monitorar

O OpenTelemetry Collector captura estas métricas importantes do Kafka:

- **Métricas dos brokers**: uso de CPU, uso de memória, taxa de requisições, throughput de rede
- **Métricas dos tópicos**: taxa de mensagens recebidas, taxa de bytes de entrada/saída, requisições de produce/fetch que falharam
- **Métricas dos consumers**: lag dos consumers, taxa de commit de offsets, taxa de entrada/saída do grupo
- **Métricas dos producers**: taxa de envio de registros, taxa de erros, tamanho dos batches
- **Métricas do Zookeeper**: requisições pendentes, contagem de watches, latência

{#Next-Steps}
## Próximos passos

- Configure alertas no monoscope com base em limites de desempenho do Kafka
- Crie dashboards personalizados para acompanhar a saúde do seu cluster Kafka
- Correlacione problemas de desempenho do Kafka com o desempenho das APIs da aplicação
- Configure o monitoramento de outros componentes do ecossistema Kafka
