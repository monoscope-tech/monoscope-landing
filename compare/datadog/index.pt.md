---
sourceHash: 1e1892fc48974acc2bfdf2f6b5e56a8c81ba22cc
title: monoscope vs Datadog
description: O monoscope mantém cada requisição e resposta sem amostragem, dá ao seu AI SRE o payload completo e cobra por evento, não por host. Uma comparação com fontes contra o Datadog.
headline: Um AI SRE que lê a requisição, sem uma fatura por host
lead: O Datadog faz amostragem dos traces e não guarda os bodies de requisição nem de resposta por padrão, então a IA dele trabalha com evidências parciais. O monoscope mantém cada requisição e resposta, investiga com elas e abre a correção, por US$ 1 por milhão de eventos.
table_title: O que você recebe e quanto custa
checked: outubro de 2026
them:
  - { s: part, t: "Não por padrão; os traces de APM são amostrados" }
  - { s: part, t: "Não consta na documentação pública" }
  - { s: part, t: "Não por padrão" }
  - { s: part, t: "Bits AI, cobrado em créditos de IA" }
  - { list: ["US$ 15/host Infrastructure", "US$ 31/host APM com Infrastructure", "US$ 36/host APM standalone", "US$ 0,10/GB de logs ingeridos", "US$ 2,50/mi de logs indexados (30 dias)", "US$ 2,65/mil replays"] }
  - { s: no, t: "Não" }
  - { s: part, t: "Só logs, com log archives ou BYOC Logs" }
  - { s: yes, t: "Logs, traces, métricas, erros, RUM e replay, além de infraestrutura e segurança" }
fit_mono:
  - Você quer um AI SRE que veja a requisição e a resposta completas, não um span amostrado
  - Sua fatura cresce com hosts, índices de logs e métricas customizadas, e você quer um preço único por evento
  - Você precisa da telemetria no seu próprio bucket ou nos seus próprios servidores, em formato aberto
fit_them:
  - Você monitora uma infraestrutura grande (redes, bancos de dados, segurança em nuvem) com um só fornecedor
  - Você depende de integrações específicas do Datadog em torno das quais o seu time já construiu seus fluxos
price_title: Quanto o tracing custa por mês
price_unit: Hosts / spans
price_lead: "Cada host envia traces o mês inteiro. Comparamos o monoscope Cloud só com a cobrança por host de APM, antes de qualquer excedente de uso. Retenção e recursos variam."
volumes:
  - ["5 / 10 mi", "US$ 29", "US$ 180 (6,2×)"]
  - ["25 / 20 mi", "US$ 29", "US$ 900 (31,0×)"]
  - ["50 / 50 mi", "US$ 59", "US$ 1.800 (30,5×)"]
price_note: "O Datadog APM standalone custa US$ 36 por host com tracing por mês, com cobrança anual. O Infrastructure Monitoring é opcional. O monoscope inclui 20 mi de spans por US$ 29 e depois US$ 1 por milhão adicional. Os múltiplos comparam a cobrança por host com a fatura do monoscope. Preços verificados em 14 de dezembro de 2026."
sources:
  - { t: "Preços do APM standalone no FAQ de APM", url: "https://www.datadoghq.com/pricing/?product=apm" }
  - { t: "Preços de tabela: Infrastructure Pro, APM, logs, métricas customizadas, RUM e Session Replay", url: "https://www.datadoghq.com/pricing/list/" }
  - { t: "Amostragem padrão de traces (o Agent mira 10 traces por segundo)", url: "https://docs.datadoghq.com/tracing/trace_pipeline/ingestion_mechanisms/" }
  - { t: "A captura de payload é opcional e documentada para chamadas a serviços da AWS", url: "https://docs.datadoghq.com/tracing/guide/aws_payload_tagging/" }
  - { t: "As investigações do Bits AI são cobradas em créditos de IA", url: "https://www.datadoghq.com/pricing/?product=ai-credits" }
  - { t: "Log archives no S3, Azure ou GCS", url: "https://docs.datadoghq.com/logs/log_configuration/archives/" }
  - { t: "O BYOC Logs guarda os logs no seu próprio armazenamento de objetos", url: "https://docs.datadoghq.com/cloudprem/introduction" }
---
