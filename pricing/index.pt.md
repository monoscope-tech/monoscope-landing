---
sourceHash: 457ef330829ef7962415e87986101001c8d502a9
title: Preços
description: Grátis até 10.000 eventos por dia. O monoscope Cloud custa US$ 29 por mês para 20 milhões de eventos e depois US$ 1 por milhão, com os bodies de requisição e resposta incluídos. Hospede a edição open source você mesmo, de graça.
plans:
  - eyebrow: Grátis
    name: Teste com tráfego real
    icon: zap
    price: Grátis
    price_note: até 10.000 eventos por dia
    bullets: ["10.000 eventos por dia", "Bodies de requisição e resposta incluídos", "1 usuário, o dono do projeto", "30 dias de logs e traces, 13 meses de métricas", "Sem cartão de crédito"]
    cta: { label: Comece grátis, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-free, event: SignUp }
  - eyebrow: monoscope Cloud
    name: Mantenha cada evento
    icon: cloud
    featured: true
    price: US$ 29
    price_unit: /mês
    price_note: inclui 20 mi de eventos, depois US$ 1 por milhão
    bullets: ["Cada evento mantido, sem amostragem", "Bodies de requisição e resposta incluídos", "20 mi de datapoints de métricas, depois US$ 1 a cada 10 mi", "2.000 session replays, depois US$ 1 a cada 1.000", "30 dias de logs e traces, 13 meses de métricas", "Sem cobrança por host ou por usuário"]
    addon: { name: "Seu próprio bucket S3", price: "US$ 199/mês", note: "Substitui a base de US$ 29. Cada evento é gravado no seu bucket como Delta Lake e Parquet abertos. Retenção ilimitada, consultável pelo monoscope, DuckDB ou Spark." }
    cta: { label: Comece agora, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-cloud, event: SignUp }
  - eyebrow: Self-hosted
    name: Rode nos seus servidores
    icon: server
    badge: Open source
    price: Grátis
    price_note: Community Edition, AGPL-3.0
    bullets: ["A plataforma inteira, open source", "Faça o deploy nos seus próprios servidores", "Os dados nunca saem da sua rede", "O Enterprise adiciona SSO, SLA e suporte prioritário, a partir de US$ 500/mês"]
    cta: { label: Ver no GitHub, href: "https://github.com/monoscope-tech/monoscope", tracking: pricing-plan-github, event: ViewContent, external: true }
plan_cols: [Grátis, Cloud, Cloud + seu bucket, Self-hosted]
# `Included` stays in English: the template matches it and renders the translated label with a check icon.
plan_rows:
  - [Eventos, 10.000 por dia, "20 mi incluídos, depois US$ 1 por milhão", "20 mi incluídos, depois US$ 1 por milhão", Ilimitados]
  - [Bodies de requisição e resposta, Included, Included, Included, Included]
  - [Datapoints de métricas, "Contam nos 10.000 por dia", "20 mi incluídos, depois US$ 1 a cada 10 mi", "20 mi incluídos, depois US$ 1 a cada 10 mi", Ilimitados]
  - [Session replays, "Contam nos 10.000 por dia", "2.000 incluídos, depois US$ 1 a cada 1.000", "2.000 incluídos, depois US$ 1 a cada 1.000", Ilimitados]
  - ["Retenção de logs, traces e replays", 30 dias, 30 dias, Ilimitada, Você decide]
  - [Retenção de métricas, 13 meses, 13 meses, Ilimitada, Você decide]
  - [Onde ficam seus dados, monoscope Cloud, monoscope Cloud, Seu bucket S3, Seus servidores]
  - [Membros do time, Só o dono do projeto, Ilimitados, Ilimitados, Ilimitados]
  - [Preço, Grátis, A partir de US$ 29/mês, A partir de US$ 199/mês, "Grátis, Enterprise a partir de US$ 500/mês"]
event_example:
  - [POST /checkout, requisição recebida, "span"]
  - [POST api.stripe.com/v1/charges, chamada de saída, "span"]
  - ["pagamento autorizado", linha de log, "log"]
  - ["pedido 8812 criado", linha de log, "log"]
faqs:
  - q: O que conta como evento?
    a: "Cada registro de log e cada span é um evento. Uma requisição HTTP recebida ou enviada é um span, e os headers, o body da requisição e o body da resposta vêm junto. Datapoints de métricas e session replays são medidos à parte: 20 mi de datapoints e 2.000 replays estão incluídos, depois US$ 1 a cada 10 mi de datapoints e US$ 1 a cada 1.000 replays. No plano Grátis, eles contam nos 10.000 eventos por dia."
  - q: Os bodies de requisição e resposta custam a mais?
    a: Não. Uma requisição com um body de resposta de 40 kB é um evento, igual a uma requisição sem body. Você nunca precisa escolher quais payloads manter para controlar a fatura.
  - q: O que acontece quando o plano Grátis passa de 10.000 eventos por dia?
    a: Guardamos uma amostra distribuída pelo resto do dia em vez de cortar no limite, e um trace mantido fica completo. Os planos pagos mantêm cada evento.
  - q: Como a fatura cresce com o uso?
    a: "US$ 29 por mês cobrem 20 milhões de eventos. Depois disso é US$ 1 por milhão, então 50 milhões de eventos por mês custam US$ 59 (US$ 29 mais US$ 30 pelos 30 milhões extras). Não há cobrança por host, por usuário ou por indexação. Use a calculadora acima para somar métricas e replays."
  - q: O que o meu próprio bucket S3 adiciona?
    a: Por US$ 199 por mês, no lugar do plano Cloud de US$ 29, cada evento é gravado no seu bucket compatível com S3 como tabelas abertas de Delta Lake e Parquet. A retenção é ilimitada, e você pode consultar os dados pelo monoscope, DuckDB, Spark ou qualquer cliente Postgres.
  - q: Posso hospedar o monoscope por conta própria de graça?
    a: Sim. A Community Edition é open source sob AGPL-3.0 e pode rodar de graça nos seus próprios servidores. O Enterprise adiciona SSO, SLA e suporte prioritário, a partir de US$ 500 por mês.
  - q: Posso trocar de plano depois?
    a: Sim, a qualquer momento. Quando você ativa seu próprio bucket, ajudamos a mover os dados existentes para ele. Se você passar a hospedar por conta própria, um engenheiro do nosso time pode ajudar na migração.
  - q: Vocês têm preço por volume?
    a: Sim, normalmente acima de 1 bilhão de eventos por mês. Escreva para <a href="mailto:hello@monoscope.tech" class="text-textBrand underline underline-offset-2">hello@monoscope.tech</a> ou <a href="https://calendar.app.google/3pKCtDyskyfYhfxC8" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">agende uma call</a> com os seus números.
  - q: Onde meus dados ficam armazenados?
    a: No monoscope Cloud, nos EUA ou na UE, você escolhe. Com seu próprio bucket, os dados ficam na sua conta. Se você hospedar por conta própria, eles nunca saem da sua rede.
  - q: Vocês têm certificação SOC 2 ou ISO 27001?
    a: Ainda não. Assinamos acordos de processamento de dados (DPAs) para o GDPR, o código que lida com seus dados é open source, e você pode manter cada evento no seu próprio bucket ou nos seus próprios servidores.
  - q: Existe desconto para startups?
    a: Sim. Startups com menos de dois anos, menos de cinco pessoas e menos de US$ 100 mil captados podem ter até US$ 10.000 de desconto no primeiro ano. <a href="https://tally.so/r/n9vVkY" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">Inscreva-se em 2 minutos</a>.
---
