---
sourceHash: 6d909b17a5e52c1f09e134c2d0052eccdaa61181
title: "Tracing distribuído com a requisição e a resposta em cada span"
description: "Tracing distribuído sobre OpenTelemetry: siga uma requisição por todos os serviços, com os logs, as consultas, as chamadas a fornecedores e os bodies de requisição e resposta."
eyebrow: "Tracing distribuído"
h1: "Tracing distribuído que guarda o body da requisição"
pitch: "Siga uma requisição por todos os serviços numa cascata, com os logs, as consultas e as chamadas de saída. Os bodies ficam no trace, então o AI SRE lê o que foi enviado, não o nome de um span."
sections:
  - id: waterfall
    eyebrow: "Uma requisição, todos os serviços"
    title: "Veja para onde foram os 9 segundos"
    lead: "Abra qualquer linha de log ou requisição e clique em View trace. O cabeçalho mostra o número de spans, os spans com erro e a duração total; o Trace Breakdown mostra a fatia do tempo de cada serviço."
    bullets:
      - title: "Quatro visões dos mesmos spans"
        body: "Cascata, uma linha do tempo em flame graph, uma lista por serviço e um mapa das chamadas entre serviços."
      - title: "Logs ao lado do seu span"
        body: "Os logs que carregam o contexto do trace aparecem ao lado do span que os escreveu, em ordem."
      - title: "A partir de uma issue também"
        body: "Cada issue mostra o trace do evento que você está vendo, então o erro e o caminho dele ficam numa só tela."
    link_label: "Como ler um trace"
  - id: bodies
    eyebrow: "O payload"
    title: "O span diz 502. O body diz por quê."
    lead: "Com os nossos SDKs, os spans de requisições recebidas e de chamadas de saída carregam os headers, o body da requisição e o body da resposta. O fornecedor que respondeu 200 com um tracking_id vazio aparece no trace, com a resposta que enviou."
    bullets:
      - title: "Entrada e saída"
        body: "Seus próprios endpoints e as APIs de pagamento, frete e KYC que você chama, no mesmo trace."
      - title: "Guardado no Cloud"
        body: "Cada span que você envia fica guardado por 30 dias. O trace de terça passada de que você precisa continua completo."
      - title: "Mascarado antes de sair"
        body: "Headers e caminhos JSON que você listar, como $.card.number, são removidos dentro da sua aplicação."
    link_label: "Monitore as APIs que você chama"
  - id: map
    eyebrow: "Mapa de serviços"
    title: "Qual serviço chama qual, e qual está falhando"
    lead: "O monoscope desenha o mapa a partir dos seus spans: cada serviço, banco de dados, fila e API de terceiros, com taxa de requisições, taxa de erros e latência em cada nó. Um grupo de dependências com erros fica marcado."
    bullets:
      - title: "Construído a partir do tráfego"
        body: "Nenhum catálogo de serviços para manter. Um serviço novo aparece na primeira vez que envia um span."
      - title: "Dependências que se degradam"
        body: "A rotina Dependency degradation digest aponta chamadas downstream que ficaram mais lentas ou começaram a falhar, e quem as chama."
      - title: "Contexto quebrado, encontrado"
        body: "A rotina Trace correlation audit encontra serviços cujos logs e spans não podem ser ligados."
    link_label: "O que as rotinas verificam"
  - id: send
    eyebrow: "OpenTelemetry"
    title: "Envie traces de qualquer SDK de OpenTelemetry"
    lead: "Defina o endpoint OTLP e sua API key, e os spans chegam. Nossos SDKs para Node.js, Python, Go, PHP, Java, .NET e Elixir acrescentam os bodies de requisição e resposta."
    code_label: "Ambiente · qualquer SDK de OpenTelemetry"
    link_label: "O monoscope como seu backend de OpenTelemetry"
faqs:
  - q: "Os traces são amostrados?"
    a: "Não no Cloud. Cada span que você envia fica guardado por 30 dias. O plano grátis cobre 10.000 eventos por dia."
  - q: "Como os traces são cobrados?"
    a: "Cada span é um evento. Grátis até 10.000 eventos por dia; o Cloud custa US$ 29 por mês para 20 milhões de eventos, depois US$ 1 por milhão. Os bodies não entram na contagem."
  - q: "Preciso substituir minha configuração de tracing?"
    a: "Não. Se você já exporta OpenTelemetry, adicione o monoscope como exporter no seu collector e rode-o ao lado da sua ferramenta atual."
  - q: "Posso encontrar um trace pelo ID?"
    a: "Sim. Filtre o Explorer por context.trace_id, ou abra o trace a partir de qualquer linha de log ou issue."
  - q: "Posso compartilhar um trace com alguém de fora do time?"
    a: "Sim. Um link somente leitura para a requisição abre para qualquer pessoa por 48 horas, sem precisar de conta."
---
