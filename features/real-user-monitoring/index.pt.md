---
sourceHash: 99db6c6594e163cf6e7d99445be14a3bdbd15c34
title: "Monitoramento de usuários reais com a requisição de backend por trás de cada página"
description: "Monitoramento de usuários reais: Core Web Vitals por página, erros de navegador, rage clicks e dead clicks, e session replay, ligados à requisição de backend e ao trace dela."
eyebrow: "Monitoramento de usuários reais"
h1: "Monitoramento de usuários reais que chega até o backend"
pitch: "Veja a velocidade de carregamento de cada página para usuários reais, quais navegadores encontram erros e onde as pessoas fazem rage click. Cada página leva às requisições de API por trás dela, então o AI SRE lê o que o servidor recebeu."
sections:
  - id: vitals
    eyebrow: "Performance das páginas"
    title: "Core Web Vitals para cada página"
    lead: "Um dashboard de Real User Monitoring mostra sessões, page views, erros de navegador e o carregamento de página no P75. A aba Web Vitals classifica LCP, INP e CLS no P75 de cada página como bom, precisa melhorar ou ruim."
    bullets:
      - title: "Vitals por página"
        body: "LCP, INP e CLS por página, com o número de amostras, para que um checkout lento não se esconda atrás de uma página inicial rápida."
      - title: "P75 ao longo do tempo"
        body: "Veja como um vital muda depois de um release e abra no Explorer a consulta por trás de qualquer gráfico."
      - title: "Páginas principais"
        body: "Visualizações e tempo de carregamento no P75 de cada página, ordenados por tráfego."
    link_label: "Adicione o SDK de navegador"
  - id: frustration
    eyebrow: "Erros e frustração"
    title: "Erros de navegador, rage clicks e dead clicks viram issues"
    lead: "Três ou mais cliques no mesmo elemento em dois segundos abrem uma issue de rage click. Um clique que não muda nada abre uma issue de dead click. Os erros de navegador são agrupados com as sessões e os usuários que atingiram."
    bullets:
      - title: "Sessões e usuários afetados"
        body: "Cada erro de navegador mostra quantas sessões e usuários identificados ele atingiu, e quando foi visto pela última vez."
      - title: "Feedback junto com o erro"
        body: "O feedback que sua aplicação registra abre uma issue, ligada ao erro no mesmo trace."
      - title: "Alertas onde você trabalha"
        body: "Issues de frontend vão para Slack, Discord, PagerDuty ou e-mail como qualquer outra issue."
    link_label: "Como as issues funcionam"
  - id: backend
    eyebrow: "A requisição por trás"
    title: "Da página lenta à requisição lenta"
    lead: "O SDK de navegador propaga o trace até a sua API, então um page view, o fetch que ele fez e a requisição que seu servidor processou compartilham um só trace, com os bodies de requisição e resposta."
    code_label: "SDK de navegador · propague o trace até a sua API"
    bullets:
      - title: "Um trace, do navegador ao banco de dados"
        body: "O clique, o fetch, o handler da API, a consulta SQL e a chamada ao fornecedor, numa só cascata."
      - title: "Reproduza a sessão"
        body: "Veja o que o usuário viu no momento do erro, com o console sincronizado."
      - title: "Com quem aconteceu"
        body: "Chame setUser e as sessões carregam o ID e o e-mail do usuário, para você responder ao ticket de suporte."
    link_label: "Session replay"
  - id: audience
    eyebrow: "Público"
    title: "Os navegadores, sistemas e dispositivos em que algo quebra"
    lead: "Divida as sessões por navegador, sistema operacional e dispositivo, com a taxa de erros de cada um. Salve um filtro como Safari no iOS, sessões com erros, e reabra com um clique."
    bullets:
      - title: "Taxa de erros por sessão"
        body: "A fração de sessões com erro, no geral e por navegador, sistema operacional e dispositivo."
      - title: "Mascarado por padrão"
        body: "Os campos de entrada são mascarados no navegador antes que qualquer coisa seja enviada."
      - title: "Cobrança por evento e por replay"
        body: "Page views e erros contam como eventos. O Cloud inclui 2.000 replays por mês, depois US$ 1 a cada 1.000."
    link_label: "Ver preços"
faqs:
  - q: "O que preciso instalar?"
    a: "O SDK de navegador do monoscope na sua aplicação web. Ele envia page views, Web Vitals, erros e session replays. Seu backend pode usar qualquer SDK de OpenTelemetry."
  - q: "Ele deixa meu site mais lento?"
    a: "O SDK envia os dados em lotes. Reduza o replaySampleRate se quiser replays só de uma parte das sessões; page views, vitals e erros são registrados de qualquer forma."
  - q: "Isso é o mesmo que session replay?"
    a: "O replay é uma parte. O monitoramento de usuários reais acrescenta Web Vitals, performance de páginas, erros de navegador, rage clicks e dead clicks, e divisões por público."
---
