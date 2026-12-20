---
sourceHash: a4adb55cf17c35c0bd3692417c15cd15aad49fcc
title: Integra monoscope con PostgreSQL
ogTitle: Cómo monitorear las operaciones de bases de datos PostgreSQL con monoscope y el OpenTelemetry Collector
---

{#Integrating-monoscope-with-PostgreSQL}
# Integra monoscope con PostgreSQL

Esta guía muestra cómo integrar monoscope con bases de datos PostgreSQL mediante el OpenTelemetry Collector, para monitorear a nivel de infraestructura sin cambiar el código de tus aplicaciones.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

- Un servidor de bases de datos PostgreSQL
- OpenTelemetry Collector
- Un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Monitoring-PostgreSQL-with-OpenTelemetry-Collector}
## Monitorea PostgreSQL con el OpenTelemetry Collector

{#1-Deploy-the-OpenTelemetry-Collector}
### 1. Despliega el OpenTelemetry Collector

Puedes desplegar el OpenTelemetry Collector como contenedor sidecar, como servicio independiente o directamente en el host que ejecuta PostgreSQL.

{#Using-Docker}
#### Con Docker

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
### 2. Configura el OpenTelemetry Collector para PostgreSQL

Crea un archivo `otel-collector-config.yaml` con esta configuración:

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
### 3. Activa las funciones de monitoreo de PostgreSQL

Para obtener los datos de monitoreo más completos, configura tu servidor PostgreSQL con estos valores en `postgresql.conf`:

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

Después de cambiar estos valores, reinicia PostgreSQL:

```bash
sudo systemctl restart postgresql
```

Luego activa la extensión pg_stat_statements:

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

{#PostgreSQL-Exporter-Alternative-Approach}
## PostgreSQL Exporter (enfoque alternativo)

Si prefieres usar Prometheus y su ecosistema, puedes usar el PostgreSQL Exporter con el OpenTelemetry Collector:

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

Actualiza la configuración del collector para que haga scraping del PostgreSQL Exporter:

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
## Monitorea PostgreSQL en Kubernetes

Si ejecutas PostgreSQL en Kubernetes, puedes desplegar el OpenTelemetry Collector como sidecar o con el Operator:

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
## Monitorea consultas SQL específicas

Para monitorear consultas SQL específicas sin cambiar el código, puedes usar la extensión de auditoría de PostgreSQL:

1. Instala la extensión `pgaudit`:

```
shared_preload_libraries = 'pg_stat_statements,pgaudit'
pgaudit.log = 'all'
```

2. Actualiza el receiver file_log del collector para que procese los logs de auditoría:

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
## Verifica la configuración

Después de configurar el OpenTelemetry Collector con PostgreSQL:

1. Ejecuta algunas consultas de prueba en tu base de datos PostgreSQL

2. Revisa los logs del collector para confirmar que recibe las métricas de PostgreSQL:
   ```bash
   docker logs otel-collector
   ```

3. Abre tu dashboard de monoscope para ver las métricas de PostgreSQL, entre ellas:
   - Tiempo de ejecución de las consultas
   - Número de conexiones
   - Tasas de transacciones
   - Estadísticas de bloqueos
   - Uso de buffers

{#Key-PostgreSQL-Metrics-to-Monitor}
## Métricas clave de PostgreSQL que debes monitorear

El OpenTelemetry Collector captura estas métricas importantes de PostgreSQL:

- **Métricas de conexión**: conexiones totales, conexiones activas, conexiones inactivas
- **Métricas de transacciones**: commits, rollbacks, deadlocks
- **Métricas de consultas**: tiempo de ejecución de las consultas, filas devueltas/afectadas
- **Tamaño de la base de datos**: tamaño total, tamaño de los índices, tamaño de las tablas
- **Eficiencia de la caché**: tasa de aciertos de la caché, uso de buffers
- **Métricas de bloqueos**: transacciones en espera, tipos de bloqueo
- **Background writer**: páginas escritas, detenciones del escaneo de limpieza

{#Next-Steps}
## Próximos pasos

- Configura alertas en monoscope para las métricas críticas de PostgreSQL
- Crea dashboards personalizados para monitorear el rendimiento de la base de datos
- Correlaciona las operaciones de la base de datos con los endpoints de tu API para identificar cuellos de botella
- Configura la recolección de métricas adicionales específicas de PostgreSQL
