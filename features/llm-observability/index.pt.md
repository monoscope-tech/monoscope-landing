---
sourceHash: 1d5990a3662773baa6627dbd070c2ddbb1ac2809
title: "Observabilidade de LLM para agentes, com o custo de cada chamada"
description: "Observabilidade de LLM sobre OpenTelemetry: o monoscope agrupa chamadas de modelo e de ferramentas em conversas, calcula o preço de cada chamada e sinaliza erros, loops e respostas truncadas."
eyebrow: "Observabilidade de LLM"
h1: "Cada conversa do agente, com o custo de cada etapa"
pitch: "O monoscope transforma os spans de GenAI que seus agentes emitem em conversas: cada chamada de modelo e de ferramenta em ordem, com tokens, latência e custo, ao lado dos spans HTTP e de banco de dados da requisição."
sections:
  - id: conversations
    eyebrow: "Conversas"
    title: "Leia o que o agente fez, chamada por chamada"
    lead: "Spans que compartilham um id de conversa viram uma só conversa. A transcrição mostra cada mensagem uma vez, com o modelo, a latência, os tokens e o custo da chamada que a produziu, e cada chamada de ferramenta com os argumentos, o resultado e a duração."
    bullets:
      - title: "Filtre por agente, modelo ou sinalização"
        body: "A lista de conversas mostra agentes, modelos, tokens, custo e evals que falharam em cada conversa no intervalo de tempo."
      - title: "O resto da requisição"
        body: "O botão Open trace mostra os spans HTTP, de banco de dados e de fila ao redor das chamadas de modelo, numa só cascata."
      - title: "Pergunte ao AI SRE"
        body: "Um clique entrega a conversa ao AI SRE, que explica o que o usuário queria, onde o agente errou e o que fez o custo subir."
    link_label: "Investigue uma conversa"
  - id: cost
    eyebrow: "Tokens e custo"
    title: "Quanto custou cada chamada de modelo, em dólares"
    lead: "Um custo informado pelo seu SDK ou gateway tem prioridade. Caso contrário, o monoscope calcula o preço da chamada a partir das tarifas publicadas de mais de 1.000 modelos, incluindo tokens de leitura e escrita de cache, e grava o valor em gen_ai.usage.cost."
    bullets:
      - title: "O custo é um atributo"
        body: "O custo funciona em qualquer gráfico, agrupamento ou monitor, por serviço, modelo ou usuário, com o mesmo KQL de qualquer outro campo."
      - title: "Um dashboard para começar"
        body: "O dashboard LLM & Agents mostra em gráficos custo, tokens, chamadas de modelo, latência e taxa de erros por modelo, serviço e usuário."
      - title: "Chamadas sem preço são contadas"
        body: "Uma chamada sem dados de modelo ou de uso aproveitáveis fica sem preço, e o total informa quantas chamadas ficaram de fora."
    code_label: "KQL · gasto com LLM por serviço"
    link_label: "Referência da linguagem de consulta"
  - id: evals
    eyebrow: "Evals"
    title: "Loops, truncamentos e ferramentas com falha, sinalizados"
    lead: "O monoscope verifica cada conversa em busca de seis padrões de falha: erros de ferramenta, erros de modelo, respostas cortadas no limite de tokens, paradas por filtro de conteúdo, a mesma ferramenta chamada com os mesmos argumentos várias vezes e chamadas que usaram 80% ou mais da janela de contexto."
    bullets:
      - title: "Evals que você descreve"
        body: "Escreva em palavras simples o que procurar, como um usuário repetindo um pedido depois de uma resposta errada. Um modelo verifica cada conversa e sinaliza as que correspondem."
      - title: "Tópicos"
        body: "Pedidos iniciais parecidos são agrupados, então você compara erros, tokens e custo dentro de um mesmo tipo de tarefa."
      - title: "As suas próprias verificações também contam"
        body: "Envie resultados do seu próprio código como eventos OpenTelemetry, ou avalie uma conversa como Good ou Bad. Cada eval mostra a taxa de aprovação e as conversas que sinalizou."
    link_label: "Evals e tópicos"
  - id: setup
    eyebrow: "Configuração"
    title: "A instrumentação que você já usa"
    lead: "O monoscope lê spans de GenAI do OpenTelemetry e mapeia atributos de OpenInference, OpenLLMetry, Vercel AI SDK, Langfuse e Claude Code para as convenções de GenAI na chegada. Os atributos originais continuam no span."
    bullets:
      - title: "Frameworks de Python e TypeScript"
        body: "LangChain, LangGraph, LlamaIndex, CrewAI, DSPy, Pydantic AI, o OpenAI Agents SDK, Mastra e outros, pelas instrumentações de OpenTelemetry de cada um."
      - title: "Qualquer outra linguagem"
        body: "Um span com a operação, o modelo e as contagens de tokens basta para calcular o preço de uma chamada, a partir de qualquer SDK de OpenTelemetry."
      - title: "Captura de prompts opcional"
        body: "A maioria das instrumentações registra tokens, mas não o texto das mensagens, até você ativar a captura de conteúdo. Sem ela, você ainda tem custo, latência, modelos e ferramentas."
    code_label: "Ambiente · envie OTLP para o monoscope"
    link_label: "Instrumente seu agente"
faqs:
  - q: "Por que a transcrição está vazia?"
    a: "A instrumentação não está registrando o conteúdo das mensagens. As instrumentações oficiais de GenAI do OpenTelemetry hoje gravam prompts e completions como eventos de log, não no span, então a transcrição fica vazia. OpenLLMetry, OpenInference e o Vercel AI SDK registram o conteúdo no span."
  - q: "Como o monoscope agrupa chamadas numa conversa?"
    a: "Por um id compartilhado: gen_ai.conversation.id, session.id ou o id de sessão que o OpenLLMetry, o Vercel AI SDK ou o Langfuse definem. Um trace que rodou um agente sem id vira uma conversa própria."
  - q: "O custo é igual à fatura do meu provedor?"
    a: "Nem sempre. Um custo informado é usado como está, e uma estimativa usa os preços publicados dos modelos e as contagens de tokens registradas. Chamadas sem preço e dados de uso parciais fazem com que o total possa ficar abaixo da fatura."
  - q: "Posso monitorar o Claude Code?"
    a: "Sim. O Claude Code exporta logs e métricas de OpenTelemetry, e cada sessão aparece como uma conversa com as chamadas de modelo, os tokens e o custo."
---
