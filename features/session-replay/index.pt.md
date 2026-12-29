---
sourceHash: 2455ec4deb530e73e766e557c9fea1a06e096f67
title: "Session replay ligado à requisição que falhou"
description: "Veja o que o cliente viu e abra a requisição de API por trás do erro. Session replay, Web Vitals e erros de navegador, com o trace do backend."
eyebrow: "Session replay"
h1: "A tela do cliente, e a requisição por trás dela"
pitch: "Reproduza a tela do cliente no momento em que quebrou, com o toast de erro e o console. Um clique leva você à requisição de backend e ao trace dela."
preview_alt: "Um cliente faz um pedido e um erro aparece na linha do tempo do replay."
sections:
  - id: replay
    eyebrow: "O que eles viram"
    title: "Pare de pedir capturas de tela aos clientes"
    lead: "“A página de pagamento ficou carregando sem parar.” Abra o session replay e assista: o clique, o spinner, o toast de erro. Erros e mudanças de página ficam marcados na linha do tempo, então você pula para o momento em que quebrou."
    bullets:
      - title: "Erros na linha do tempo"
        body: "Erros e avisos são marcas na barra de reprodução. As navegações entre páginas ficam marcadas abaixo deles."
      - title: "O console, sincronizado"
        body: "As mensagens do console e os stack traces rodam junto com a gravação."
      - title: "Link para o momento"
        body: "Copie um link que abre o replay no segundo exato, para o ticket ou o postmortem."
    link_label: "Adicione o SDK de navegador"
  - id: request
    eyebrow: "A requisição por trás"
    title: "Da tela ao servidor em um clique"
    lead: "O SDK de navegador propaga o trace até a sua API, então a chamada do navegador e a requisição que seu servidor processou compartilham um só trace. Uma issue é aberta com o replay da sessão que a encontrou."
    bullets:
      - title: "Replay na issue"
        body: "Um erro no seu backend mostra a sessão do cliente bem ao lado do stack trace."
      - title: "O body que causou o erro"
        body: "Siga o trace até os bodies de requisição e resposta que seu servidor e os fornecedores dele viram."
      - title: "Com quem aconteceu"
        body: "Chame setUser no SDK e os replays carregam o ID e o e-mail do usuário."
    code_label: "SDK de navegador · propague o trace até a sua API"
    link_label: "Veja o rastreamento de erros"
  - id: rum
    eyebrow: "Monitoramento de usuários reais"
    title: "Para quais navegadores, páginas e usuários algo quebra"
    lead: "Um dashboard de RUM mostra page views, erros de navegador e Core Web Vitals no P75. Divida o público por navegador, sistema operacional e dispositivo para ver onde está a taxa de erros."
    bullets:
      - title: "Core Web Vitals por página"
        body: "LCP, INP e CLS no P75 de cada página, cada um classificado como bom, precisa melhorar ou ruim."
      - title: "Divisões por público"
        body: "Fração das sessões e taxa de erros de cada navegador, sistema operacional e dispositivo, mais os usuários identificados que encontraram erros."
      - title: "Segmentos salvos"
        body: "Salve um filtro como “Safari no iOS, sessões com erros” e reabra com um clique."
    link_label: "Configure o RUM"
  - id: privacy
    eyebrow: "Privacidade e preço"
    title: "Mascarado por padrão, cobrado por replay"
    lead: "Os campos de entrada são mascarados antes que qualquer coisa saia do navegador. Você escolhe que fração das sessões gravar e paga pelos replays que guarda."
    bullets:
      - title: "Campos mascarados"
        body: "Campos sensíveis de formulário são mascarados no navegador, antes de a gravação ser enviada."
      - title: "Grave uma amostra, ou tudo"
        body: "Defina o replaySampleRate de 0 a 1. Traces e erros são registrados de qualquer forma."
      - title: "2.000 replays incluídos"
        body: "O Cloud inclui 2.000 session replays por mês, depois US$ 1 a cada 1.000."
    link_label: "Ver preços"
faqs:
  - q: "O session replay deixa meu site mais lento?"
    a: "O SDK grava as mudanças no DOM com rrweb e as envia em lotes. Reduza o replaySampleRate se precisar só de uma parte das sessões."
  - q: "Posso guardar os replays no meu próprio bucket?"
    a: "Sim. No plano com bucket próprio, os replays são gravados no seu bucket S3 como JSON do rrweb, ao lado dos seus logs e traces."
  - q: "Preciso do SDK de navegador para o dashboard de RUM?"
    a: "Sim. O SDK de navegador envia page views, Web Vitals, erros e replays. Seu backend pode usar qualquer SDK de OpenTelemetry."
  - q: "Qual a diferença em relação ao setUser e ao setTenant no servidor?"
    a: "Eles associam um usuário e um tenant aos spans de requisição do backend. O session replay grava o navegador. Use os dois, e um replay e as requisições que ele fez carregam o mesmo usuário."
---
