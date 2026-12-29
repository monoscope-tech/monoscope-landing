---
sourceHash: 72a9b26f704d2d259718b3e49c5f164eff7c179c
title: Integra monoscope en Linux
ogTitle: Cómo integrar monoscope en sistemas Linux mediante el OpenTelemetry Collector
---

{#Integrating-monoscope-on-Linux}
# Integra monoscope en Linux

Esta guía explica cómo integrar monoscope con aplicaciones que se ejecutan en sistemas Linux mediante el OpenTelemetry Collector, para monitorear a nivel de infraestructura sin cambios en el código.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

- Un servidor Linux (Ubuntu, Debian, CentOS, etc.)
- Acceso como root o con sudo
- Un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Installing-the-OpenTelemetry-Collector}
## Instala el OpenTelemetry Collector

La forma recomendada de monitorear aplicaciones en Linux es desplegar el OpenTelemetry Collector como servicio independiente.

{#Option-1-Using-Prebuilt-Binaries}
### Opción 1: con binarios precompilados

1. Descarga el paquete OpenTelemetry Collector Contrib (que incluye receivers y processors adicionales):

```bash
# Check the releases page for the latest version and your CPU architecture.
OTELCOL_VERSION=0.163.2
wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v${OTELCOL_VERSION}/otelcol-contrib_${OTELCOL_VERSION}_linux_amd64.tar.gz
tar -xzf otelcol-contrib_${OTELCOL_VERSION}_linux_amd64.tar.gz
sudo mv otelcol-contrib /usr/local/bin/
```

2. Crea un archivo de configuración en `/etc/otel-collector-config.yaml`:

```yaml
receivers:
  # Collect Linux system metrics
  host_metrics:
    collection_interval: 30s
    scrapers:
      cpu:
      disk:
      filesystem:
      load:
      memory:
      network:
      paging:
      process:
        include:
          match_type: strict
          names:
            - httpd
            - nginx
            - node
            - python
            - java
  
  # Collect Linux logs
  file_log:
    include:
      - /var/log/nginx/*.log
      - /var/log/apache2/*.log
      - /var/log/syslog
      - /var/log/messages
    start_at: beginning
    include_file_path: true
    # Merge indented continuation lines (stack traces, multi-line errors)
    # into the preceding entry. ^\S = "first character is non-whitespace
    # = new entry"; whitespace-prefixed lines are continuations. Tighten
    # to a per-source regex if your apps log indented content legitimately.
    multiline:
      line_start_pattern: '^\S'
    operators:
      # Parses Nginx error log lines. Lines in other formats pass through unparsed.
      - type: regex_parser
        on_error: send_quiet
        regex: '^(?P<time>\d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2}) \[(?P<level>\w+)\] (?P<message>.*)$'
        timestamp:
          parse_from: time
          layout: {% raw %}'%Y/%m/%d %H:%M:%S'{% endraw %}
        severity:
          parse_from: level
  
  # Collect from TCP/HTTP endpoints
  tcplog:
    listen_address: "0.0.0.0:54525"
    operators:
      - type: json_parser
  
  # OTLP receiver for any instrumented services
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
    limit_mib: 1000
    spike_limit_mib: 200
  resource_detection:
    detectors: [env, system]
    override: false
  resource:
    attributes:
      - key: x-api-key
        value: YOUR_API_KEY
        action: upsert
      - key: service.name
        value: linux-server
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
      receivers: [host_metrics, otlp]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
    logs:
      receivers: [file_log, tcplog, otlp]
      processors: [memory_limiter, batch, resource_detection, resource]
      exporters: [otlp_grpc]
```

Reemplaza `YOUR_API_KEY` por la clave real de tu proyecto de monoscope.

3. Crea un servicio de systemd para el collector:

```bash
sudo tee /etc/systemd/system/otel-collector.service > /dev/null << 'EOF'
[Unit]
Description=OpenTelemetry Collector
After=network.target

[Service]
ExecStart=/usr/local/bin/otelcol-contrib --config=/etc/otel-collector-config.yaml
Restart=always
User=root
Group=root

[Install]
WantedBy=multi-user.target
EOF
```

4. Arranca y habilita el servicio:

```bash
sudo systemctl daemon-reload
sudo systemctl enable otel-collector
sudo systemctl start otel-collector
```

{#Option-2-Using-Docker}
### Opción 2: con Docker

Si prefieres usar Docker:

1. Crea un directorio para la configuración de tu collector:

```bash
mkdir -p ~/otel-collector
cd ~/otel-collector
```

2. Crea el archivo `otel-collector-config.yaml` con la configuración de arriba. Añade `root_path: /hostfs` dentro de `host_metrics` para que el collector lea las métricas del host y no las del contenedor.

3. Crea un archivo `docker-compose.yml`:

```yaml
services:
  otel-collector:
    image: otel/opentelemetry-collector-contrib:latest
    command: ["--config=/etc/otel-collector-config.yaml"]
    user: "0"  # needed to read host log files
    volumes:
      - ./otel-collector-config.yaml:/etc/otel-collector-config.yaml
      - /var/log:/var/log:ro
      - /:/hostfs:ro  # host filesystem for host_metrics
    ports:
      - "4317:4317"   # OTLP gRPC
      - "4318:4318"   # OTLP HTTP
      - "54525:54525" # TCP logs
    restart: unless-stopped
```

4. Arranca el collector:

```bash
docker compose up -d
```

{#Monitoring-Web-Servers}
## Monitorea servidores web

{#Nginx-Monitoring}
### Monitoreo de Nginx

Para monitorear Nginx sin cambios en el código:

1. Configura Nginx para que escriba los access logs en formato JSON editando `/etc/nginx/nginx.conf`:

```
http {
    # ... other config
    
    log_format json_combined escape=json
        '{'
        '"time":"$time_iso8601",'
        '"remote_addr":"$remote_addr",'
        '"remote_user":"$remote_user",'
        '"request":"$request",'
        '"status":$status,'
        '"body_bytes_sent":$body_bytes_sent,'
        '"request_time":$request_time,'
        '"http_referrer":"$http_referer",'
        '"http_user_agent":"$http_user_agent"'
        '}';
    
    access_log /var/log/nginx/access.log json_combined;
    
    # ... other config
}
```

2. Añade un receiver para el access log a tu configuración de OpenTelemetry. Quita `/var/log/nginx/*.log` del primer receiver `file_log` y añade `file_log/nginx` al pipeline de `logs`:

```yaml
receivers:
  file_log/nginx:
    include:
      - /var/log/nginx/access.log
    include_file_path: true
    operators:
      - type: json_parser
        timestamp:
          parse_from: attributes.time
          layout_type: gotime
          layout: '2006-01-02T15:04:05Z07:00'
      # Split "GET /users/1 HTTP/1.1" into method and path.
      - type: regex_parser
        parse_from: attributes.request
        regex: '^(?P<method>\S+) (?P<path>\S+)'
      - type: move
        from: attributes.method
        to: attributes["http.request.method"]
      - type: move
        from: attributes.path
        to: attributes["url.path"]
      - type: move
        from: attributes.status
        to: attributes["http.response.status_code"]
```

3. Reinicia Nginx y el OpenTelemetry Collector:

```bash
sudo systemctl restart nginx
sudo systemctl restart otel-collector
```

{#Apache-Monitoring}
### Monitoreo de Apache

Para monitorear Apache sin cambios en el código:

1. Configura Apache para que escriba access logs en JSON. Añade estas líneas a `/etc/apache2/apache2.conf`:

{% raw %}
```
LogFormat "{ \"time\":\"%{%Y-%m-%dT%H:%M:%S%z}t\", \"client\":\"%a\", \"request\":\"%r\", \"status\":%>s, \"bytes\":%B, \"duration\":%D, \"referer\":\"%{Referer}i\", \"user_agent\":\"%{User-agent}i\" }" json_combined
CustomLog ${APACHE_LOG_DIR}/access.log json_combined
```
{% endraw %}

2. Añade un receiver `file_log/apache` como el de Nginx, con `/var/log/apache2/access.log` en `include`. El `%z` de Apache escribe los offsets como `+0000`, así que usa el layout `'2006-01-02T15:04:05-0700'`.

3. Reinicia Apache y el OpenTelemetry Collector:

```bash
sudo systemctl restart apache2
sudo systemctl restart otel-collector
```

{#Monitoring-Databases-on-Linux}
## Monitorea bases de datos en Linux

Para monitorear las bases de datos que se ejecutan en tu servidor Linux sin cambios en el código:

1. Añade receivers específicos de bases de datos a la configuración de tu OpenTelemetry Collector:

```yaml
receivers:
  # ... other receivers
  
  # PostgreSQL monitoring
  postgresql:
    endpoint: localhost:5432
    transport: tcp
    username: postgres
    password: ${env:POSTGRES_PASSWORD}
    databases: [postgres]
    collection_interval: 30s
    tls:
      insecure: true  # remove if your server requires TLS
  
  # MySQL monitoring
  mysql:
    endpoint: localhost:3306
    username: root
    password: ${env:MYSQL_PASSWORD}
    collection_interval: 30s
```

Después añade `postgresql` y `mysql` a la lista `receivers` del pipeline de `metrics`.

2. Añade una variable de entorno para la contraseña de la base de datos:

```bash
sudo mkdir -p /etc/systemd/system/otel-collector.service.d
sudo tee /etc/systemd/system/otel-collector.service.d/override.conf > /dev/null << 'EOF'
[Service]
Environment="POSTGRES_PASSWORD=your-postgres-password"
Environment="MYSQL_PASSWORD=your-mysql-password"
EOF
```

3. Recarga y reinicia el collector:

```bash
sudo systemctl daemon-reload
sudo systemctl restart otel-collector
```

{#Monitoring-API-Traffic-with-tcpdump-and-the-Collector}
## Monitorea el tráfico de API con tcpdump y el collector

Para un monitoreo avanzado del tráfico de API sin cambios en el código:

1. Instala tcpdump:

```bash
sudo apt-get update && sudo apt-get install -y tcpdump
```

2. Crea un script que capture el tráfico HTTP y lo reenvíe al collector:

```bash
#!/bin/bash
# /usr/local/bin/api-capture.sh

# Capture plain-HTTP traffic on port 80 and send it to the collector.
# HTTPS traffic on port 443 is encrypted, so tcpdump cannot read it.
tcpdump -i any -A -nn -s0 'tcp port 80' 2>/dev/null | \
while read line; do
  if [[ $line == *"HTTP"* ]]; then
    timestamp=$(date -u +"%Y-%m-%dT%H:%M:%S.%3NZ")
    # Construct a JSON object with the timestamp and HTTP data
    echo "{ \"timestamp\":\"$timestamp\", \"http_data\":\"$line\" }" | \
    nc -w1 localhost 54525
  fi
done
```

3. Haz el script ejecutable y configúralo como servicio:

```bash
chmod +x /usr/local/bin/api-capture.sh

sudo tee /etc/systemd/system/api-capture.service > /dev/null << 'EOF'
[Unit]
Description=API Traffic Capture
After=network.target

[Service]
ExecStart=/usr/local/bin/api-capture.sh
Restart=always
User=root
Group=root

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable api-capture
sudo systemctl start api-capture
```

{#Verifying-the-Setup}
## Verifica la configuración

Después de configurar el OpenTelemetry Collector:

1. Revisa el estado del collector:
   ```bash
   sudo systemctl status otel-collector
   ```

2. Consulta los logs del collector:
   ```bash
   sudo journalctl -u otel-collector
   ```

3. Comprueba en tu dashboard de monoscope que se están recibiendo los datos de telemetría

{#Next-Steps}
## Próximos pasos

- Configura alertas en monoscope basadas en métricas del sistema y en el rendimiento de tus APIs
- Configura dashboards personalizados para correlacionar las métricas del sistema con el rendimiento de tus APIs
- Despliega el collector en varios servidores para monitorear todo el clúster
- Usa lo que te muestra monoscope para optimizar el rendimiento de tus servidores y tus APIs
