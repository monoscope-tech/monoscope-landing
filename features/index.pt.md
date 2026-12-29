---
sourceHash: 725072ba6959e8c94f7ec179fec3e6cd379fba2f
title: "Produto: um AI SRE sobre uma plataforma de observabilidade que guarda a requisição"
description: "O monoscope guarda cada requisição e resposta de API ao lado dos seus logs, traces e métricas, e o AI SRE lê esse registro para investigar e abrir a correção."
eyebrow: "Produto"
h1: "O AI SRE que guarda as próprias evidências"
pitch: "O monoscope guarda cada requisição e resposta de API, as suas e as dos seus fornecedores, ao lado dos seus logs, traces e métricas. A IA lê esse registro para investigar, responder no Slack e abrir a correção."
preview_alt: "O monoscope reporta no Slack uma mudança incompatível na API de um fornecedor, com links para o PR #491 e as 41 requisições afetadas."
sections:
  - id: error-tracking
    eyebrow: "Descubra o que está acontecendo · Rastreamento de erros"
    title: "Cada erro, com a requisição que o causou"
    lead: "Exceções, crashes e novos padrões de log viram issues, cada uma com os headers, o body e a resposta exatamente como estavam. Os alertas chegam ao Slack, ao PagerDuty ou por e-mail antes que um cliente escreva."
    link_label: "Rastreamento de erros"
  - id: api-monitoring
    eyebrow: "Descubra o que está acontecendo · Monitoramento de APIs"
    title: "Mudanças incompatíveis nas APIs que você expõe e nas que você chama"
    lead: "Cada chamada de entrada e de saída, com os bodies. Quando um fornecedor remove um campo e continua retornando 200 OK, você recebe uma issue com as requisições que mostram isso."
    link_label: "Monitoramento de APIs"
  - id: dashboards
    eyebrow: "Descubra o que está acontecendo · Métricas e dashboards"
    title: "Dashboards e alertas sobre qualquer consulta"
    lead: "Monte gráficos de latência, tráfego e erros a partir de logs, traces e métricas, mantenha os dashboards como código no seu repositório e clique num pico para chegar às requisições por trás dele."
    link_label: "Métricas e dashboards"
  - id: ai-sre
    eyebrow: "Corrija · AI SRE"
    title: "Um AI SRE que lê a requisição real"
    lead: "Rotinas verificam a produção de forma agendada e publicam o que encontram. A IA responde a perguntas no Slack, comenta nos pull requests o que o tráfego de produção diz e abre a correção, tudo a partir da requisição sem amostragem, não de um span amostrado."
    link_label: "AI SRE"
  - id: logs-and-traces
    eyebrow: "Comprove · Logs e traces"
    title: "Cada log, span e requisição, com o body"
    lead: "Busque logs, traces e chamadas de API num só explorer. Abra qualquer requisição para ver o que foi enviado e o que voltou, depois o trace e os logs ao redor."
    link_label: "Logs e traces"
  - id: session-replay
    eyebrow: "Comprove · Session replay"
    title: "A tela do cliente, e a requisição por trás dela"
    lead: "Reproduza a sessão no momento em que quebrou, com o toast de erro e o console, e vá direto para a requisição de backend que ela disparou."
    link_label: "Session replay"
  - id: byob-s3
    eyebrow: "Comprove · Seu próprio bucket"
    title: "Seu bucket S3 é o banco de dados"
    lead: "Adicione seu próprio bucket (US$ 199/mês) e cada requisição, log, span, métrica e replay é gravado lá em Delta Lake e Parquet abertos. Retenção ilimitada, consultável pelo monoscope, DuckDB ou qualquer cliente Postgres."
    code_label: "duckdb · seus dados, do seu bucket"
    link_label: "Seu próprio bucket S3"
faqs:
  - q: "O monoscope é um AI SRE ou uma ferramenta de observabilidade?"
    a: "Os dois, num só produto. O lado de observabilidade guarda as requisições, logs, traces e métricas; a IA trabalha a partir desse registro. Não há um segundo fornecedor por baixo decidindo o que ela pode ver."
  - q: "Quanto custa?"
    a: "Grátis até 10.000 eventos por dia. O Cloud custa US$ 29 por mês para 20 milhões de eventos, depois US$ 1 por milhão. Os bodies das requisições não aumentam o preço."
  - q: "Onde meus dados ficam guardados?"
    a: "No monoscope Cloud, nos EUA ou na UE, no seu próprio bucket S3 ou nos seus próprios servidores com a edição open source (AGPL 3.0)."
  - q: "Vocês têm certificação SOC 2?"
    a: "Nossa auditoria SOC 2 Type II está em andamento. Acompanhe no nosso <a href=\"https://trust.inc/monoscope\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-textBrand underline underline-offset-2\">Trust Center</a>. Enquanto isso, assinamos DPAs, hospedamos nos EUA e na UE, mascaramos dados no SDK antes que saiam da sua aplicação, e o código que trata seus dados é open source."
  - q: "Preciso substituir minhas ferramentas atuais primeiro?"
    a: "Não. Aponte um exporter de OpenTelemetry para o monoscope, rode-o ao lado do Datadog ou do Sentry por uma ou duas semanas e compare o que cada um detecta."
---
