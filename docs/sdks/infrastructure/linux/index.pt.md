---
sourceHash: 72a9b26f704d2d259718b3e49c5f164eff7c179c
title: Integrando o monoscope no Linux
ogTitle: Como integrar o monoscope em sistemas Linux usando o OpenTelemetry Collector
---

{#Integrating-monoscope-on-Linux}
# Integrando o monoscope no Linux

Este guia mostra como integrar o monoscope a aplicações que rodam em sistemas Linux usando o OpenTelemetry Collector, para monitorar no nível da infraestrutura sem precisar mudar o código.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

- Servidor Linux (Ubuntu, Debian, CentOS etc.)
- Acesso root ou sudo
- Um projeto no monoscope e a API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Installing-the-OpenTelemetry-Collector}
## Instalando o OpenTelemetry Collector

A abordagem recomendada para monitorar aplicações em Linux é rodar o OpenTelemetry Collector como serviço independente.

{#Option-1-Using-Prebuilt-Binaries}
### Opção 1: usando binários pré-compilados

1. Baixe o pacote OpenTelemetry Collector Contrib (que inclui receivers e processors adicionais):

```bash
# Check the releases page for the latest version and your CPU architecture.
OTELCOL_VERSION=0.163.2
wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v${OTELCOL_VERSION}/otelcol-contrib_${OTELCOL_VERSION}_linux_amd64.tar.gz
tar -xzf otelcol-contrib_${OTELCOL_VERSION}_linux_amd64.tar.gz
sudo mv otelcol-contrib /usr/local/bin/
```

2. Crie um arquivo de configuração em `/etc/otel-collector-config.yaml`:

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

Substitua `YOUR_API_KEY` pela chave real do seu projeto no monoscope.

3. Crie um serviço systemd para o collector:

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

4. Inicie e ative o serviço:

```bash
sudo systemctl daemon-reload
sudo systemctl enable otel-collector
sudo systemctl start otel-collector
```

{#Option-2-Using-Docker}
### Opção 2: usando Docker

Se você prefere usar Docker:

1. Crie um diretório para a configuração do collector:

```bash
mkdir -p ~/otel-collector
cd ~/otel-collector
```

2. Crie o arquivo `otel-collector-config.yaml` com a configuração acima. Adicione `root_path: /hostfs` em `host_metrics` para que o collector leia as métricas do host, e não as do container.

3. Crie um arquivo `docker-compose.yml`:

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

4. Inicie o collector:

```bash
docker compose up -d
```

{#Monitoring-Web-Servers}
## Monitorando servidores web

{#Nginx-Monitoring}
### Monitoramento do Nginx

Para monitorar o Nginx sem mudanças no código:

1. Configure o Nginx para gerar os access logs em formato JSON editando `/etc/nginx/nginx.conf`:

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

2. Adicione à sua configuração do OpenTelemetry um receiver para o access log. Remova `/var/log/nginx/*.log` do primeiro receiver `file_log` e adicione `file_log/nginx` ao pipeline `logs`:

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

3. Reinicie o Nginx e o OpenTelemetry Collector:

```bash
sudo systemctl restart nginx
sudo systemctl restart otel-collector
```

{#Apache-Monitoring}
### Monitoramento do Apache

Para monitorar o Apache sem mudanças no código:

1. Configure o Apache para escrever os access logs em JSON. Adicione estas linhas a `/etc/apache2/apache2.conf`:

{% raw %}
```
LogFormat "{ \"time\":\"%{%Y-%m-%dT%H:%M:%S%z}t\", \"client\":\"%a\", \"request\":\"%r\", \"status\":%>s, \"bytes\":%B, \"duration\":%D, \"referer\":\"%{Referer}i\", \"user_agent\":\"%{User-agent}i\" }" json_combined
CustomLog ${APACHE_LOG_DIR}/access.log json_combined
```
{% endraw %}

2. Adicione um receiver `file_log/apache` como o do Nginx, com `/var/log/apache2/access.log` em `include`. O `%z` do Apache escreve os offsets como `+0000`, então use o layout `'2006-01-02T15:04:05-0700'`.

3. Reinicie o Apache e o OpenTelemetry Collector:

```bash
sudo systemctl restart apache2
sudo systemctl restart otel-collector
```

{#Monitoring-Databases-on-Linux}
## Monitorando bancos de dados no Linux

Para monitorar bancos de dados que rodam no seu servidor Linux sem mudanças no código:

1. Adicione receivers específicos de banco de dados à configuração do seu OpenTelemetry Collector:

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

Depois adicione `postgresql` e `mysql` à lista `receivers` do pipeline `metrics`.

2. Adicione uma variável de ambiente para a senha do banco de dados:

```bash
sudo mkdir -p /etc/systemd/system/otel-collector.service.d
sudo tee /etc/systemd/system/otel-collector.service.d/override.conf > /dev/null << 'EOF'
[Service]
Environment="POSTGRES_PASSWORD=your-postgres-password"
Environment="MYSQL_PASSWORD=your-mysql-password"
EOF
```

3. Recarregue e reinicie o collector:

```bash
sudo systemctl daemon-reload
sudo systemctl restart otel-collector
```

{#Monitoring-API-Traffic-with-tcpdump-and-the-Collector}
## Monitorando o tráfego de API com tcpdump e o collector

Para um monitoramento avançado do tráfego de API sem mudanças no código:

1. Instale o tcpdump:

```bash
sudo apt-get update && sudo apt-get install -y tcpdump
```

2. Crie um script para capturar o tráfego HTTP e encaminhá-lo ao collector:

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

3. Torne o script executável e configure-o como serviço:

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
## Verificando a configuração

Depois de configurar o OpenTelemetry Collector:

1. Confira o status do collector:
   ```bash
   sudo systemctl status otel-collector
   ```

2. Veja os logs do collector:
   ```bash
   sudo journalctl -u otel-collector
   ```

3. Confirme no seu dashboard do monoscope que os dados de telemetria estão chegando

{#Next-Steps}
## Próximos passos

- Configure alertas no monoscope com base em métricas do sistema e no desempenho das APIs
- Monte dashboards personalizados para correlacionar métricas do sistema com o desempenho das APIs
- Faça o deploy do collector em vários servidores para monitorar o cluster inteiro
- Use os dados do monoscope para otimizar o desempenho do seu servidor e das suas APIs
