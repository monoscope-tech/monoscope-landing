---
sourceHash: a4adb55cf17c35c0bd3692417c15cd15aad49fcc
title: Integrando o monoscope com PostgreSQL
ogTitle: Como monitorar operações do banco PostgreSQL com o monoscope usando o OpenTelemetry Collector
---

{#Integrating-monoscope-with-PostgreSQL}
# Integrando o monoscope com PostgreSQL

Este guia mostra como integrar o monoscope a bancos PostgreSQL usando o OpenTelemetry Collector, para monitorar no nível da infraestrutura sem precisar mudar o código das suas aplicações.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

- Servidor de banco de dados PostgreSQL
- OpenTelemetry Collector
- Um projeto no monoscope e a API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Monitoring-PostgreSQL-with-OpenTelemetry-Collector}
## Monitorando o PostgreSQL com o OpenTelemetry Collector

{#1-Deploy-the-OpenTelemetry-Collector}
### 1. Faça o deploy do OpenTelemetry Collector

O OpenTelemetry Collector pode rodar como container sidecar, como serviço independente ou diretamente na máquina que executa o PostgreSQL.

{#Using-Docker}
#### Usando Docker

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
### 2. Configure o OpenTelemetry Collector para o PostgreSQL

Crie um arquivo `otel-collector-config.yaml` com a seguinte configuração:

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
### 3. Ative os recursos de monitoramento do PostgreSQL

Para obter o máximo de dados de monitoramento, configure o seu servidor PostgreSQL com estas opções no `postgresql.conf`:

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

Depois de mudar essas opções, reinicie o PostgreSQL:

```bash
sudo systemctl restart postgresql
```

Em seguida, ative a extensão pg_stat_statements:

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

{#PostgreSQL-Exporter-Alternative-Approach}
## PostgreSQL Exporter (abordagem alternativa)

Se você prefere usar o Prometheus e o ecossistema dele, pode usar o PostgreSQL Exporter com o OpenTelemetry Collector:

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

Atualize a configuração do collector para fazer o scrape do PostgreSQL exporter:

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
## Monitorando o PostgreSQL no Kubernetes

Se você roda o PostgreSQL no Kubernetes, pode fazer o deploy do OpenTelemetry Collector como sidecar ou usando o Operator:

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
## Monitorando queries SQL específicas

Para monitorar queries SQL específicas sem mudar o código, você pode usar a extensão de auditoria do PostgreSQL:

1. Instale a extensão `pgaudit`:

```
shared_preload_libraries = 'pg_stat_statements,pgaudit'
pgaudit.log = 'all'
```

2. Atualize o receiver file_log do collector para fazer o parse dos logs de auditoria:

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
## Verificando a configuração

Depois de configurar o OpenTelemetry Collector com o PostgreSQL:

1. Execute algumas queries de teste no seu banco PostgreSQL

2. Confira os logs do collector para garantir que ele está recebendo as métricas do PostgreSQL:
   ```bash
   docker logs otel-collector
   ```

3. Veja no seu dashboard do monoscope as métricas do PostgreSQL, incluindo:
   - Tempo de execução das queries
   - Contagem de conexões
   - Taxas de transações
   - Estatísticas de locks
   - Uso de buffers

{#Key-PostgreSQL-Metrics-to-Monitor}
## Principais métricas do PostgreSQL para monitorar

O OpenTelemetry Collector captura estas métricas importantes do PostgreSQL:

- **Métricas de conexão**: total de conexões, conexões ativas, conexões ociosas
- **Métricas de transação**: commits, rollbacks, deadlocks
- **Métricas de query**: tempo de execução das queries, linhas retornadas/afetadas
- **Tamanho do banco**: tamanho total, tamanho dos índices, tamanho das tabelas
- **Eficiência do cache**: taxa de acerto do cache, uso de buffers
- **Métricas de lock**: transações em espera, tipos de lock
- **Background writer**: páginas escritas, paradas de clean scan

{#Next-Steps}
## Próximos passos

- Configure alertas no monoscope para métricas críticas do PostgreSQL
- Crie dashboards personalizados para monitorar o desempenho do banco de dados
- Correlacione as operações do banco de dados com os endpoints da API para identificar gargalos
- Configure a coleta de métricas adicionais específicas do PostgreSQL
