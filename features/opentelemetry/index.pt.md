---
sourceHash: 5cdf16cd06f3c7ec735eccb6c90cdc4ee9fecf04
title: "Backend de OpenTelemetry para logs, traces e métricas"
description: "Um backend de OpenTelemetry: aponte qualquer SDK ou collector de OTel para o monoscope e busque logs, traces e métricas juntos. Sem agente proprietário. Open source."
eyebrow: "OpenTelemetry"
h1: "O backend de OpenTelemetry que guarda a requisição"
pitch: "Aponte qualquer SDK ou collector de OpenTelemetry para o monoscope e seus logs, traces e métricas chegam num só lugar, sem agente proprietário. Adicione nosso SDK e o AI SRE também lê o body de cada requisição e resposta."
sections:
  - id: collector
    eyebrow: "Collector de OpenTelemetry"
    title: "Uma mudança de exporter, nenhum agente novo"
    lead: "O monoscope recebe OTLP via gRPC e HTTP em https://otel.monoscopehq.com. Mantenha o collector, os receivers e os processors que você roda hoje, adicione um exporter e sua API key, e os dados começam a chegar."
    code_label: "otel-collector.yaml · adicione o monoscope como exporter"
    bullets:
      - title: "Qualquer linguagem"
        body: "Rust, Ruby, Scala, C++, Swift: qualquer SDK de OpenTelemetry exporta direto para o monoscope com quatro variáveis de ambiente."
      - title: "Mantenha seu pipeline"
        body: "Envie do mesmo collector para o monoscope e para o seu fornecedor atual enquanto compara os dois."
      - title: "Prometheus também"
        body: "Envie métricas do Prometheus pelo collector, ou deixe o monoscope fazer o scrape dos seus endpoints."
    link_label: "Guia de configuração do OpenTelemetry"
  - id: one-store
    eyebrow: "Um só backend"
    title: "Logs, traces e métricas, consultados juntos"
    lead: "Logs e spans compartilham uma tabela, então uma linha de log fica dentro do trace que a escreveu. As métricas são consultadas no mesmo KQL, e qualquer consulta vira um widget de dashboard ou um monitor."
    bullets:
      - title: "Cascata de trace"
        body: "Cada span de uma requisição entre serviços, com as consultas ao banco de dados, as chamadas de saída e os logs em ordem."
      - title: "Mapa de serviços"
        body: "Construído a partir dos seus spans: qual serviço chama qual, com taxa de requisições, erros e latência em cada aresta."
      - title: "Dashboards para começar"
        body: "Templates para o OpenTelemetry Collector, Kubernetes, PostgreSQL, Redis, nginx e mais."
    link_label: "Tracing distribuído"
  - id: bodies
    eyebrow: "Além do span"
    title: "Nossos SDKs acrescentam os bodies de requisição e resposta"
    lead: "Um span de OpenTelemetry puro diz que POST /v1/payments retornou 502. Nossos SDKs para Node.js, Python, Go, PHP, Java, .NET e Elixir funcionam sobre o OpenTelemetry e acrescentam os headers, o body da requisição e o body da resposta, para chamadas recebidas e para as chamadas que você faz a fornecedores."
    bullets:
      - title: "Continua sendo OpenTelemetry"
        body: "Os SDKs emitem spans e atributos padrão de OTel, então o resto da sua instrumentação continua funcionando."
      - title: "Mascarado na sua aplicação"
        body: "Liste headers e caminhos JSON como $.password, e eles são removidos antes que qualquer coisa seja enviada."
      - title: "O que o AI SRE lê"
        body: "As investigações partem da requisição e da resposta que falharam, não do nome de um span e de um status code."
    link_label: "Escolha um SDK"
  - id: quality
    eyebrow: "Qualidade da telemetria"
    title: "Rotinas que verificam sua instrumentação"
    lead: "Configurações de OpenTelemetry se desajustam com o tempo. As rotinas rodam de forma agendada e publicam no Slack quando algo precisa de correção."
    bullets:
      - title: "Telemetry gap detector"
        body: "Esta rotina sinaliza serviços que estavam ativos e pararam de enviar logs, traces ou métricas."
      - title: "Trace correlation audit"
        body: "Esta rotina encontra logs e spans que não podem ser ligados porque falta o contexto do trace."
      - title: "Telemetry quality check"
        body: "Esta rotina lista atributos de serviço, ambiente e versão ausentes ou inconsistentes, ordenados por impacto."
    link_label: "O que mais as rotinas fazem"
faqs:
  - q: "Preciso do SDK do monoscope?"
    a: "Não. Qualquer SDK ou collector de OpenTelemetry envia logs, traces e métricas. Nossos SDKs acrescentam os bodies de requisição e resposta, com mascaramento."
  - q: "Quais protocolos vocês aceitam?"
    a: "OTLP via gRPC e via HTTP, ambos em https://otel.monoscopehq.com (porta 443). Envie sua API key no atributo de resource x-api-key ou no header de mesmo nome."
  - q: "Posso enviar para o monoscope e para o meu fornecedor atual ao mesmo tempo?"
    a: "Sim. Adicione o monoscope como um segundo exporter no seu collector e compare os dois por uma ou duas semanas antes de trocar."
  - q: "Como é a cobrança?"
    a: "Por evento, não por host. Grátis até 10.000 eventos por dia; o Cloud custa US$ 29 por mês para 20 milhões de eventos, depois US$ 1 por milhão. Métricas: 20 milhões de datapoints incluídos, depois US$ 1 a cada 10 milhões."
  - q: "Posso hospedar por conta própria?"
    a: "Sim. O monoscope é open source sob AGPL. Rode nos seus próprios servidores e aponte seus collectors para ele."
---
