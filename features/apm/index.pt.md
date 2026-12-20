---
sourceHash: 311526bd5e4cffd32c2df2c8d92648e83c668833
title: "Monitoramento de performance de aplicações com o payload da requisição lenta"
description: "Monitoramento de performance de aplicações sobre OpenTelemetry: latência, erros e Apdex por endpoint, N+1 e consultas lentas sinalizados, e o trace da requisição lenta."
eyebrow: "APM"
h1: "Monitoramento de performance de aplicações até a requisição lenta"
pitch: "Latência, throughput, taxa de erros e Apdex para cada serviço e endpoint, a partir dos seus traces de OpenTelemetry. Clique num pico de p95 e o AI SRE lê a própria requisição lenta: o trace, as consultas e o body."
sections:
  - id: endpoints
    eyebrow: "Por endpoint"
    title: "Golden signals para cada serviço e rota"
    lead: "O dashboard Overview lê seus traces e mostra tráfego, latência p95, taxa de erros e Apdex por serviço. Escolha um serviço e cada endpoint recebe o mesmo detalhamento."
    bullets:
      - title: "De p50 a p99"
        body: "Percentis de latência ao longo do tempo para cada endpoint, com as requisições por status code ao lado."
      - title: "Apdex por serviço"
        body: "Requisições abaixo de 500 ms contam como satisfatórias, abaixo de 2 s como toleráveis, então um único número mostra como a experiência está."
      - title: "Para onde vai o tempo"
        body: "Tempo gasto em cada operação downstream: a consulta SQL, a chamada ao cache, a API do fornecedor."
    link_label: "Como os dashboards funcionam"
  - id: slow-request
    eyebrow: "A requisição lenta"
    title: "Da linha de p95 à requisição que a definiu"
    lead: "Cada endpoint lista seus traces mais lentos. Abra um e você vê para onde foram 3,4 segundos, span por span, com os bodies de requisição e resposta que a deixaram lenta."
    bullets:
      - title: "Cascata por requisição"
        body: "Cada span entre serviços, com consultas ao banco, retries e chamadas de saída em ordem."
      - title: "O payload que estava lento"
        body: "Um carrinho de 4 MB ou uma busca com 900 filtros aparece no body, não só na duração."
      - title: "Fornecedores no mesmo trace"
        body: "Chamadas a APIs de pagamento, frete e KYC são cronometradas e guardadas ao lado dos seus próprios spans."
    link_label: "Tracing distribuído"
  - id: database
    eyebrow: "Performance do banco de dados"
    title: "Consultas N+1 e consultas lentas viram issues"
    lead: "A cada hora, o monoscope procura a mesma consulta repetida dentro de uma requisição e consultas que demoram demais. Cada uma abre uma issue com o endpoint em que rodou, quantas vezes se repetiu e o tempo que custou."
    bullets:
      - title: "Detecção de N+1"
        body: "A consulta repetida, normalizada, com o span pai e o endpoint raiz que a emitiu."
      - title: "Consultas lentas"
        body: "A consulta, o sistema de banco de dados e a latência que ela adicionou, com link para um trace de exemplo."
      - title: "Uma issue por consulta"
        body: "A mesma consulta lenta em milhares de requisições é uma única issue com uma contagem."
  - id: ai
    eyebrow: "AI SRE"
    title: "Regressões encontradas antes de você abrir o dashboard"
    lead: "As rotinas comparam cada hora com a sua linha de base e publicam no Slack quando algo ficou mais lento, com as consultas e os traces por trás da descoberta. Ficam em silêncio quando não há nada relevante."
    bullets:
      - title: "Slow endpoint watch"
        body: "Endpoints cujo p95 ou p99 piorou de forma relevante em relação ao normal, com tráfego suficiente para ser confiável."
      - title: "Dependency degradation digest"
        body: "Serviços downstream, bancos de dados e APIs que ficaram mais lentos ou começaram a falhar, e quem os chama."
      - title: "Deployment regression review"
        body: "Erros e latência antes e depois de cada nova versão do serviço, uma vez por dia."
    link_label: "Como o AI SRE funciona"
faqs:
  - q: "Preciso de um agente do monoscope em cada host?"
    a: "Não. O APM vem dos traces de OpenTelemetry, dos nossos SDKs ou de qualquer SDK de OpenTelemetry. Não há agente por host nem cobrança por host."
  - q: "Como o APM é cobrado?"
    a: "Fazer tracing de 20 milhões de spans em 25 hosts custa US$ 29 por mês no monoscope Cloud. As taxas por host do Datadog APM standalone somam US$ 900 por mês com preço anual. <a href='/pricing/?workload=25,20#estimate'>Compare com o seu número de hosts</a>."
  - q: "Os traces são amostrados?"
    a: "Não no Cloud: cada span que você envia fica guardado por 30 dias, então a requisição lenta que você procura está lá. O plano grátis cobre 10.000 eventos por dia."
  - q: "Quais linguagens são suportadas?"
    a: "Qualquer linguagem com um SDK de OpenTelemetry. Nossos SDKs para Node.js, Python, Go, PHP, Java, .NET e Elixir também capturam os bodies de requisição e resposta."
  - q: "Como isso se compara ao Datadog APM?"
    a: "Os dois mostram latência por serviço e endpoint, taxas de erro e traces. O monoscope guarda os bodies de requisição e resposta com cada trace, cobra por evento em vez de por host e é open source."
---
