---
sourceHash: 954f10b3d0a1f0ec7c8ad2834c54f6d57a0245a2
title: "Gestão de logs com a requisição por trás de cada linha"
description: "Gestão de logs sobre OpenTelemetry: busque logs em linguagem natural ou KQL, veja a requisição e o trace por trás de cada linha e receba uma issue quando surgir um padrão novo."
eyebrow: "Gestão de logs"
h1: "Gestão de logs com a requisição por trás de cada linha"
pitch: "Colete, busque e crie alertas sobre logs de todos os serviços, a US$ 1 por milhão de eventos. Cada linha leva à requisição e ao trace que a geraram, então o AI SRE lê o payload."
sections:
  - id: context
    eyebrow: "Contexto"
    title: "Abra a requisição por trás de qualquer linha de log"
    lead: "\"payment failed for order 8812\" diz que algo quebrou. No monoscope, a mesma linha abre a requisição que a gerou: os headers e o body que sua API recebeu, a resposta que ela enviou e o trace ao redor."
    bullets:
      - title: "Logs ligados aos traces"
        body: "Logs que carregam um trace ID ficam dentro daquele trace, ao lado do span que os escreveu e das chamadas ao banco de dados e a fornecedores ao redor."
      - title: "Bodies de requisição e resposta"
        body: "Com os nossos SDKs, a requisição recebida e cada chamada de saída mantêm os bodies. Os bodies não aumentam o preço."
      - title: "O que o AI SRE lê"
        body: "Quando uma issue é aberta, a IA parte daquelas linhas de log, daquela requisição e daquele trace, então o relatório dela cita o que aconteceu."
    link_label: "Logs e traces no Explorer"
  - id: search
    eyebrow: "Análise de logs"
    title: "Pergunte em linguagem natural, ou escreva a consulta"
    lead: "Digite \"requisições que levaram mais de 1 segundo\" e o monoscope escreve duration > 1s. Leia, altere, salve. Facetas de serviço, nível e status code mostram as contagens antes de você clicar."
    bullets:
      - title: "Padrões, não 40.000 linhas"
        body: "Linhas parecidas são agrupadas em padrões com uma contagem, então o padrão novo se destaca."
      - title: "Live tail"
        body: "Acompanhe os logs novos à medida que chegam, filtrados pela consulta que você já está rodando."
      - title: "Uma consulta em todo lugar"
        body: "O mesmo KQL roda no Explorer, nos dashboards, nos monitores, na CLI e no servidor MCP."
    code_label: "KQL · logs de erro por serviço, última hora"
    link_label: "Referência da linguagem de consulta"
  - id: monitoring
    eyebrow: "Monitoramento de logs"
    title: "Padrões novos e picos abrem uma issue"
    lead: "Você não precisa saber sobre qual linha de log criar alerta. Um padrão de mensagem que o monoscope nunca viu, ou um cuja taxa salta em relação à linha de base, vira uma issue com linhas de exemplo e as requisições por trás delas."
    bullets:
      - title: "Nenhuma regra para começar"
        body: "Padrões novos e mudanças de taxa são detectados a partir do seu tráfego, por serviço."
      - title: "Monitores sobre qualquer consulta de logs"
        body: "Adicione limites a qualquer consulta e envie os alertas para Slack, Discord, PagerDuty, WhatsApp ou e-mail."
      - title: "O ruído, encontrado para você"
        body: "A rotina Noisy log sources classifica os serviços e as mensagens que geram mais volume evitável, com as mudanças de nível de log a fazer."
    link_label: "Como as issues funcionam"
  - id: collect
    eyebrow: "Logs centralizados"
    title: "Cada serviço, host e pod, via OpenTelemetry"
    lead: "Envie logs de qualquer SDK de OpenTelemetry, ou aponte um collector para seus arquivos de log, pods do Kubernetes e syslog. Não há agente proprietário para instalar."
    bullets:
      - title: "Logs de aplicação"
        body: "Nossos SDKs para Node.js, Python, Go, PHP, Java, .NET e Elixir, ou qualquer SDK de OpenTelemetry."
      - title: "Arquivos, pods e syslog"
        body: "O receiver filelog do collector lê /var/log, logs de pods do Kubernetes e access logs do nginx ou do Apache."
      - title: "Cobrança por evento"
        body: "Grátis até 10.000 eventos por dia. O Cloud custa US$ 29 por mês para 20 milhões de eventos, depois US$ 1 por milhão, com 30 dias de retenção."
    link_label: "Colete logs da sua infraestrutura"
faqs:
  - q: "O que conta como evento?"
    a: "Uma linha de log, um span ou uma requisição de API é um evento, seja qual for o tamanho. Os bodies de requisição e resposta não contam a mais."
  - q: "Preciso do SDK de vocês para enviar logs?"
    a: "Não. Qualquer SDK ou collector de OpenTelemetry funciona. Nossos SDKs acrescentam os bodies de requisição e resposta e mascaram os campos que você listar antes que qualquer coisa saia da sua aplicação."
  - q: "Ele pode substituir nossa stack ELK ou o Splunk?"
    a: "Para logs de aplicação e de infraestrutura, sim: busca, padrões, dashboards, monitores e live tail. Rode os dois lado a lado por uma ou duas semanas antes, e ajudamos você a migrar suas buscas salvas e seus alertas."
  - q: "Todos os logs ficam guardados?"
    a: "No Cloud, cada log que você envia fica guardado por 30 dias. O plano grátis cobre 10.000 eventos por dia."
  - q: "Posso hospedar por conta própria?"
    a: "Sim. O monoscope é open source sob AGPL, e você pode rodá-lo nos seus próprios servidores."
---
