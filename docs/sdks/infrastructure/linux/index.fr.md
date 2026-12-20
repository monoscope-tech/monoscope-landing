---
sourceHash: 72a9b26f704d2d259718b3e49c5f164eff7c179c
title: "Intégrer monoscope sous Linux"
ogTitle: "Intégrer monoscope sur des systèmes Linux grâce à l’OpenTelemetry Collector"
---


{#Integrating-monoscope-on-Linux}
# Intégrer monoscope sous Linux

Ce guide explique comment intégrer monoscope aux applications qui tournent sous Linux avec l’OpenTelemetry Collector, pour une surveillance au niveau de l’infrastructure sans modifier le code.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

- Un serveur Linux (Ubuntu, Debian, CentOS, etc.)
- Un accès root ou sudo
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Installing-the-OpenTelemetry-Collector}
## Installer l’OpenTelemetry Collector

Pour surveiller des applications sous Linux, nous recommandons de déployer l’OpenTelemetry Collector comme service autonome.

{#Option-1-Using-Prebuilt-Binaries}
### Option 1 : avec les binaires précompilés

1. Téléchargez le package OpenTelemetry Collector Contrib (qui inclut des receivers et des processors supplémentaires) :

```bash
# Check the releases page for the latest version and your CPU architecture.
OTELCOL_VERSION=0.163.2
wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v${OTELCOL_VERSION}/otelcol-contrib_${OTELCOL_VERSION}_linux_amd64.tar.gz
tar -xzf otelcol-contrib_${OTELCOL_VERSION}_linux_amd64.tar.gz
sudo mv otelcol-contrib /usr/local/bin/
```

2. Créez un fichier de configuration dans `/etc/otel-collector-config.yaml` :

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

Remplacez `YOUR_API_KEY` par la clé de votre projet monoscope.

3. Créez un service systemd pour le collector :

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

4. Démarrez et activez le service :

```bash
sudo systemctl daemon-reload
sudo systemctl enable otel-collector
sudo systemctl start otel-collector
```

{#Option-2-Using-Docker}
### Option 2 : avec Docker

Si vous préférez Docker :

1. Créez un répertoire pour la configuration de votre collector :

```bash
mkdir -p ~/otel-collector
cd ~/otel-collector
```

2. Créez le fichier `otel-collector-config.yaml` avec la configuration ci-dessus. Ajoutez `root_path: /hostfs` sous `host_metrics` pour que le collector lise les métriques de l’hôte et non celles du conteneur.

3. Créez un fichier `docker-compose.yml` :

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

4. Démarrez le collector :

```bash
docker compose up -d
```

{#Monitoring-Web-Servers}
## Surveiller les serveurs web

{#Nginx-Monitoring}
### Surveillance de Nginx

Pour surveiller Nginx sans modifier le code :

1. Configurez Nginx pour écrire les access logs au format JSON en modifiant `/etc/nginx/nginx.conf` :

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

2. Ajoutez à votre configuration OpenTelemetry un receiver pour l’access log. Retirez `/var/log/nginx/*.log` du premier receiver `file_log`, et ajoutez `file_log/nginx` au pipeline `logs` :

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

3. Redémarrez Nginx et l’OpenTelemetry Collector :

```bash
sudo systemctl restart nginx
sudo systemctl restart otel-collector
```

{#Apache-Monitoring}
### Surveillance d’Apache

Pour surveiller Apache sans modifier le code :

1. Configurez Apache pour écrire des access logs en JSON. Ajoutez ces lignes à `/etc/apache2/apache2.conf` :

{% raw %}
```
LogFormat "{ \"time\":\"%{%Y-%m-%dT%H:%M:%S%z}t\", \"client\":\"%a\", \"request\":\"%r\", \"status\":%>s, \"bytes\":%B, \"duration\":%D, \"referer\":\"%{Referer}i\", \"user_agent\":\"%{User-agent}i\" }" json_combined
CustomLog ${APACHE_LOG_DIR}/access.log json_combined
```
{% endraw %}

2. Ajoutez un receiver `file_log/apache` sur le modèle de celui de Nginx, avec `/var/log/apache2/access.log` dans `include`. Le `%z` d’Apache écrit les décalages horaires sous la forme `+0000` : utilisez donc le format `'2006-01-02T15:04:05-0700'`.

3. Redémarrez Apache et l’OpenTelemetry Collector :

```bash
sudo systemctl restart apache2
sudo systemctl restart otel-collector
```

{#Monitoring-Databases-on-Linux}
## Surveiller les bases de données sous Linux

Pour surveiller les bases de données qui tournent sur votre serveur Linux sans modifier le code :

1. Ajoutez des receivers propres à chaque base de données à la configuration de votre OpenTelemetry Collector :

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

Ajoutez ensuite `postgresql` et `mysql` à la liste `receivers` du pipeline `metrics`.

2. Ajoutez une variable d’environnement pour le mot de passe de la base de données :

```bash
sudo mkdir -p /etc/systemd/system/otel-collector.service.d
sudo tee /etc/systemd/system/otel-collector.service.d/override.conf > /dev/null << 'EOF'
[Service]
Environment="POSTGRES_PASSWORD=your-postgres-password"
Environment="MYSQL_PASSWORD=your-mysql-password"
EOF
```

3. Rechargez et redémarrez le collector :

```bash
sudo systemctl daemon-reload
sudo systemctl restart otel-collector
```

{#Monitoring-API-Traffic-with-tcpdump-and-the-Collector}
## Surveiller le trafic d’API avec tcpdump et le collector

Pour une surveillance avancée du trafic d’API sans modifier le code :

1. Installez tcpdump :

```bash
sudo apt-get update && sudo apt-get install -y tcpdump
```

2. Créez un script qui capture le trafic HTTP et le transmet au collector :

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

3. Rendez le script exécutable et configurez-le comme service :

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
## Vérifier la configuration

Une fois l’OpenTelemetry Collector configuré :

1. Vérifiez l’état du collector :
   ```bash
   sudo systemctl status otel-collector
   ```

2. Consultez les logs du collector :
   ```bash
   sudo journalctl -u otel-collector
   ```

3. Vérifiez dans votre dashboard monoscope que les données de télémétrie arrivent

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope à partir des métriques système et des performances des API
- Créez des dashboards personnalisés pour corréler les métriques système avec les performances des API
- Déployez le collector sur plusieurs serveurs pour surveiller l’ensemble du cluster
- Servez-vous des données de monoscope pour optimiser les performances de vos serveurs et de vos API
