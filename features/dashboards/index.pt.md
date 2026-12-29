---
sourceHash: 3fed82dbd1bb25808e446301cecea4a75888bd64
title: "Métricas, dashboards e alertas sobre qualquer consulta"
description: "Dashboards a partir de 20 templates ou do seu próprio KQL, alertas sobre qualquer consulta, infraestrutura e um mapa de serviços, tudo guardado como YAML que você revisa num PR."
eyebrow: "Métricas e dashboards"
h1: "Dashboards e alertas sobre cada consulta"
pitch: "Monte gráficos de latência, tráfego e erros a partir dos seus logs, traces e métricas. Crie alertas sobre qualquer consulta e clique num pico para chegar às requisições por trás dele."
preview_alt: "Tráfego, latência e taxa de erros do checkout na última hora."
sections:
  - id: dashboards
    eyebrow: "Dashboards"
    title: "Comece por um template, mude o que quiser"
    lead: "20 templates cobrem Kubernetes, PostgreSQL, MySQL, Redis, nginx, RabbitMQ, Docker, o OpenTelemetry Collector e mais. Cada widget é uma consulta que você pode abrir e editar."
    bullets:
      - title: "Widgets que combinam com a pergunta"
        body: "Série temporal, estatística, top list, tabela, pizza, distribuição, heatmap, flame graph e mapa de serviços."
      - title: "Do gráfico à requisição"
        body: "Abra qualquer widget no Explorer para ver os logs e as requisições por trás da linha."
      - title: "Variáveis e visualizações salvas"
        body: "Filtre um dashboard inteiro por serviço ou ambiente e salve as visualizações que seu time confere todo dia."
    link_label: "Monte um dashboard"
  - id: monitors
    eyebrow: "Alertas"
    title: "Alertas sobre qualquer consulta"
    lead: "Qualquer consulta KQL ou widget de dashboard pode virar um monitor. Defina um limite de aviso e um de alerta, por quanto tempo ele precisa se manter e quando notificar de novo."
    bullets:
      - title: "Limites com recuperação"
        body: "Níveis de aviso, alerta e recuperação, para que um valor oscilando no limite não acione você dez vezes."
      - title: "Checks de uptime e de cron"
        body: "Sonde URLs de forma agendada e saiba quando um job noturno para de se reportar."
      - title: "Onde seu time já está"
        body: "Slack, Discord, PagerDuty, WhatsApp e e-mail, com o valor, o limite e um gráfico."
    code_label: "KQL · latência p95 do checkout em ms, por minuto"
    link_label: "Referência da linguagem de consulta"
  - id: infrastructure
    eyebrow: "Infraestrutura"
    title: "Hosts, containers e como os serviços se conectam"
    lead: "O monoscope monta um inventário a partir dos dados de OpenTelemetry que você já envia: hosts, containers, imagens e recursos do Kubernetes, mais um mapa de qual serviço chama qual."
    bullets:
      - title: "Mapa de serviços"
        body: "Taxa de requisições, erros e latência por serviço, mais os bancos de dados, filas e APIs de terceiros que eles chamam."
      - title: "Mapa de hosts e containers"
        body: "CPU e memória por host, pod e container, filtrados por cluster, namespace ou região."
      - title: "Métricas incluídas"
        body: "20 milhões de datapoints de métricas por mês vêm com o Cloud, depois US$ 1 a cada 10 milhões. Sem cobrança por host nem por métrica customizada."
    link_label: "Envie métricas com OpenTelemetry"
  - id: as-code
    eyebrow: "Como código"
    title: "Dashboards e monitores que você pode revisar"
    lead: "Exporte qualquer dashboard ou monitor como YAML, mantenha no seu repositório e aplique pelo CI. As mudanças passam por um pull request como o resto do seu código."
    bullets:
      - title: "YAML de ida e volta"
        body: "Exporte, edite, aplique. Aplicar o mesmo arquivo duas vezes não muda nada."
      - title: "Sincronizado pelo GitHub"
        body: "Conecte um repositório e as mudanças em dashboards e monitores chegam como pull requests."
      - title: "Seu agente pode editá-los"
        body: "O Claude Code e outros agentes gerenciam monitores e dashboards com a CLI e as skills do monoscope."
    code_label: "CLI do monoscope"
    link_label: "Referência da CLI"
faqs:
  - q: "Posso trazer minhas métricas do Prometheus?"
    a: "Sim. Envie pelo OpenTelemetry Collector, ou deixe o monoscope fazer o scrape dos seus endpoints do Prometheus."
  - q: "Como as métricas são cobradas?"
    a: "O Cloud inclui 20 milhões de datapoints de métricas por mês; depois disso, é US$ 1 a cada 10 milhões. Não há cobrança por host nem por métrica customizada."
  - q: "Posso trazer meus dashboards do Datadog?"
    a: "Não há importador automático. Ajudamos você a reconstruir seus principais dashboards e monitores como parte da migração do Datadog, sem custo."
  - q: "Como é um alerta?"
    a: "Ele mostra o valor, o limite ultrapassado e um gráfico, com links para a issue e o monitor. A partir daí, a consulta abre no Explorer com as requisições correspondentes."
---
