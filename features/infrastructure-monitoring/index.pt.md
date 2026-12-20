---
sourceHash: ffd62e65b5ffea56ed34856fdef0d91d753a4d2c
title: "Monitoramento de infraestrutura para hosts, containers e Kubernetes"
description: "Monitoramento de infraestrutura sobre o OpenTelemetry Collector: o monoscope lista seus hosts, containers, imagens e recursos do Kubernetes, ao lado dos traces deles."
eyebrow: "Monitoramento de infraestrutura"
h1: "Hosts, containers e clusters, ao lado das requisições que eles atendem"
pitch: "O OpenTelemetry Collector envia métricas e logs de hosts, containers e Kubernetes. O monoscope monta um inventário a partir deles, e o mesmo projeto guarda os traces e as requisições que essas máquinas processaram."
sections:
  - id: hosts
    eyebrow: "Hosts"
    title: "Cada host, com o que roda nele"
    lead: "A página Hosts lista cada máquina com sistema operacional, CPU, memória, armazenamento, carga, uptime e containers em execução. A página de detalhe de um host mostra as métricas e os logs recentes dele."
    bullets:
      - title: "Filtros e agrupamento"
        body: "Filtros de provedor, região, sistema operacional e integração reduzem a lista, e o agrupamento a divide pelos mesmos critérios."
      - title: "Mapa de hosts"
        body: "Cada host é uma célula, colorida por uma métrica como o uso de CPU, então a máquina sobrecarregada se destaca na frota."
      - title: "Logs a um clique"
        body: "Os logs de um host abrem no Explorer, ao lado dos traces dos serviços que rodam nele."
    link_label: "Páginas de infraestrutura"
  - id: containers
    eyebrow: "Containers e Kubernetes"
    title: "Containers medidos em relação aos seus limites"
    lead: "A página Containers mostra a CPU e a memória de cada container em execução como fração do seu limite, e o número de reinicializações. A página Kubernetes lista clusters, namespaces, nós e outros recursos com o status de cada um."
    bullets:
      - title: "Uso em relação ao limite"
        body: "Quanto do limite de CPU e memória foi usado, então um pod perto do limite de memória aparece antes do OOM kill."
      - title: "Lacunas mostradas como lacunas"
        body: "Um sinal que o collector não reportou aparece como um traço, nunca como zero."
      - title: "Imagens em uso"
        body: "A página Images lista as imagens de container e as tags em execução nos seus hosts."
    link_label: "Monitore o Kubernetes"
  - id: metrics
    eyebrow: "Métricas e dashboards"
    title: "Dashboards para a stack que você roda"
    lead: "Os templates cobrem métricas de host, containers Docker, Kubernetes e o próprio OpenTelemetry Collector, além de PostgreSQL, MySQL, Redis, nginx e RabbitMQ. Cada widget é uma consulta KQL, e o explorer de métricas monta gráficos de qualquer métrica que você enviar."
    bullets:
      - title: "Host e sistema"
        body: "CPU, carga, memória, I/O de disco, sistema de arquivos, rede e paginação a partir do receiver hostmetrics."
      - title: "Saúde do Kubernetes"
        body: "Fases dos pods, disponibilidade dos workloads, uso de recursos por nó e por pod, reinicializações, rede e volumes."
      - title: "Prometheus sem collector"
        body: "O monoscope pode fazer o scrape de um endpoint /metrics a cada 1, 5, 15 ou 60 minutos, com um header de autorização e labels estáticos."
    link_label: "Faça o scrape de um endpoint do Prometheus"
  - id: setup
    eyebrow: "Configuração"
    title: "Uma configuração de collector por plataforma"
    lead: "Os guias de infraestrutura trazem uma configuração de collector para hosts Linux, Docker, Kubernetes e Kafka. Nenhuma mudança no código da aplicação, e qualquer serviço que já usa OpenTelemetry envia para o mesmo collector."
    bullets:
      - title: "Linux e Docker"
        body: "O receiver hostmetrics para a máquina, docker_stats para os containers e logs de arquivo dos dois."
      - title: "Kubernetes, dois collectors"
        body: "Um DaemonSet lê os logs dos pods e as métricas do kubelet em cada nó. Um Deployment coleta eventos e métricas do cluster uma única vez."
      - title: "Kafka"
        body: "Métricas de brokers, tópicos e consumer groups a partir do receiver kafka_metrics, métricas JMX e logs dos brokers."
    code_label: "otel-collector-config.yaml · métricas de host"
    link_label: "Guias de infraestrutura"
faqs:
  - q: "Preciso de um agente do monoscope em cada host?"
    a: "Não. O monoscope lê OpenTelemetry, então quem coleta é o OpenTelemetry Collector padrão. Não há agente do monoscope nem cobrança por host."
  - q: "Como as métricas de infraestrutura são cobradas?"
    a: "O Cloud inclui 20 milhões de datapoints de métricas por mês; depois disso, é US$ 1 a cada 10 milhões. Não há cobrança por host nem por métrica customizada."
  - q: "Existe um dashboard de Kafka?"
    a: "Não, não há template de Kafka. O guia de Kafka envia métricas de brokers, tópicos e consumer groups e logs dos brokers, sobre os quais você pode montar gráficos e alertas com KQL."
  - q: "Posso monitorar servidores numa rede privada?"
    a: "Sim. Rode o OpenTelemetry Collector dentro da rede e ele envia para o monoscope via OTLP. O scrape do Prometheus feito pelo monoscope precisa de um endpoint que ele consiga alcançar."
---
