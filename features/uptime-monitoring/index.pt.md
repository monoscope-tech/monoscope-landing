---
sourceHash: 062d8043d45c72281cb429f6df87865efaffce23
title: "Monitoramento de uptime, monitores de cron e páginas de status"
description: "Monitoramento de uptime para suas URLs e APIs: o monoscope as sonda de forma agendada, alerta sobre indisponibilidade e cron jobs que não rodaram, e publica uma página de status."
eyebrow: "Monitoramento de uptime"
h1: "Checks de uptime, com a sondagem que falhou"
pitch: "O monoscope faz requisições às suas URLs de forma agendada, verifica o status code e o body, e abre uma issue quando duas sondagens seguidas falham. Cada sondagem é um span que você pode consultar."
sections:
  - id: checks
    eyebrow: "Checks de uptime"
    title: "Uma sondagem que verifica a resposta, não só a porta"
    lead: "Cada check de uptime envia o método, os headers e o body que você definir para uma URL HTTP ou HTTPS pública. Uma sondagem passa quando o status code bate e a resposta contém o texto que você espera."
    bullets:
      - title: "A cada 1, 5, 15 ou 60 minutos"
        body: "O intervalo é definido por check. Pausar um check mantém o histórico dele."
      - title: "Duas falhas, uma issue"
        body: "Uma sondagem com falha é só uma oscilação. Duas seguidas abrem uma issue de indisponibilidade, e a próxima sondagem bem-sucedida a resolve."
      - title: "Das localizações que você escolher"
        body: "Por padrão, os checks rodam a partir da região do deployment, ou de qualquer localização de sondagem que tenha um worker."
    link_label: "Adicione um check de uptime"
  - id: probes
    eyebrow: "Cada sondagem, guardada"
    title: "Sondagens são telemetria, como as suas requisições"
    lead: "Cada sondagem chega ao seu projeto como um span do serviço monoscope-uptime, com status code, duração, região e motivo da falha. O dashboard Uptime & cron mostra tudo em gráficos, e o Explorer consulta as sondagens como qualquer outro span."
    bullets:
      - title: "Tempo de resposta por região"
        body: "Tempos de resposta P50, P95 e P99, status codes e taxa de falhas, divididos por localização de sondagem."
      - title: "90 dias de relance"
        body: "Uma barra por dia para cada check, com os dias que tiveram falhas e quantas sondagens falharam."
      - title: "O motivo da falha"
        body: "Uma requisição que nunca terminou, um status inesperado ou um texto ausente no body, registrado no span."
    code_label: "KQL · sondagens de uptime com falha, por região"
    link_label: "Referência da linguagem de consulta"
  - id: cron
    eyebrow: "Monitores de cron"
    title: "O job noturno que não rodou"
    lead: "Um monitor de cron espera um check-in do seu job em intervalos definidos. O job envia um span ou um log chamado cron.checkin, e uma execução perdida ou uma execução que reporta erro abre uma issue."
    bullets:
      - title: "Agendas de 5 minutos a uma semana"
        body: "Cada monitor tem um intervalo de execução e um período de tolerância de 5 minutos, 15 minutos ou uma hora."
      - title: "Dois atributos para enviar"
        body: "monitor.slug dá nome ao monitor e monitor.status diz ok ou error. Qualquer SDK de OpenTelemetry pode enviá-los."
      - title: "O mesmo caminho de alerta"
        body: "Execuções perdidas notificam os mesmos times e canais que os seus outros monitores."
    code_label: "Node.js · faça o check-in no fim de um job"
    link_label: "Configure um monitor de cron"
  - id: alerts
    eyebrow: "Alertas e páginas de status"
    title: "Primeiro o seu time, depois os seus clientes"
    lead: "Os alertas de indisponibilidade vão para os times que você escolher, no Slack, Discord, PagerDuty, WhatsApp ou e-mail. Uma página de status mostra os mesmos checks aos seus clientes, com o histórico de uptime e os incidentes recentes."
    bullets:
      - title: "Monitores de consulta também"
        body: "Monitores de consulta vigiam qualquer resultado de KQL, com limites de aviso, alerta e recuperação e notificações repetidas em intervalos de 10 minutos a 24 horas."
      - title: "Páginas públicas ou internas"
        body: "Uma página de status pública fica em /status/your-slug. Uma interna fica visível só para os membros do projeto."
      - title: "Componentes que você escolhe"
        body: "Cada página de status lista os checks de uptime e os monitores de cron que você adicionar a ela, com a saúde de cada um ao longo do tempo."
    link_label: "Publique uma página de status"
faqs:
  - q: "O que conta como fora do ar?"
    a: "Uma sondagem falha quando a requisição não termina, o status code não é o esperado ou o body não contém o texto que você definiu. Duas sondagens seguidas com falha abrem uma issue de indisponibilidade."
  - q: "Posso verificar um endpoint de API que precisa de token?"
    a: "Sim. Cada check pode enviar o próprio método, headers e body, então um POST com header Authorization funciona. A URL precisa estar acessível pela internet pública."
  - q: "Posso procurar texto numa resposta HEAD?"
    a: "Não. Uma resposta HEAD não tem body, então use GET quando o check precisar de Response contains."
  - q: "Para onde vão os alertas de indisponibilidade?"
    a: "Para os times que você escolher no check, pelos canais de Slack, Discord, PagerDuty, WhatsApp ou e-mail deles. O alerta também abre uma issue, e a issue se resolve quando o check se recupera."
---
