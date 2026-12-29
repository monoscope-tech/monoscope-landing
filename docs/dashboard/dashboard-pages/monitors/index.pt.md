---
sourceHash: 4825ab04b7ee2799bcc5482bd4f1dece935ba69f
title: Monitores
ogTitle: Monitores - Alertas por consulta, checks de uptime e monitores de cron
---

{#Monitors}
# Monitores

Um monitor roda uma consulta em um agendamento e alerta o seu time quando o resultado passa de um limite. O monoscope também tem checks de uptime para URLs e monitores de cron para jobs agendados. Abra **Monitors** na barra lateral.

```=html
{% render "docs/components/shot", name: "monitors", alt: "A lista de monitores com a consulta, o agendamento, a última execução e os limites de cada monitor" %}
```

Use as abas **Alerts**, **Uptime**, **Cron** e **Status pages** para escolher o tipo de monitoramento.

A lista mostra a consulta de cada monitor, os times que ele notifica, o agendamento, a última execução e os limites. Um monitor acima do limite mostra **Alerting**. Use **Active** e **Inactive** na barra lateral para filtrar a lista.

{#Create-a-Monitor}
## Crie um monitor

1. Abra o [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/) e escreva uma consulta para os eventos que quer acompanhar. Um monitor que conta os erros de um serviço fica assim:

   ```kql
   resource.service.name == "checkout" and level == "ERROR" | summarize count(*) by bin_auto(timestamp)
   ```

2. Selecione **Create monitor** abaixo da barra de consulta.
3. Em **Monitor Schedule**, defina em **Execute the query** com que frequência a consulta roda e, em **Include rows from**, a janela de tempo.
4. Em **Alert when**, selecione **A chart threshold is crossed** ou **the query has any results**.
5. Em **Thresholds**, defina o **Alert threshold** e, se quiser um aviso antecipado, o **Warning threshold**. Defina **Trigger condition** como **Above threshold** ou **Below threshold**. Um monitor para queda de tráfego usa **Below threshold**.
6. Em **Notification Settings**, selecione os **Teams** que serão notificados.
7. Clique em **Create monitor**.

Você também pode adicionar um monitor a qualquer widget de dashboard. Veja [Dashboards](/docs/dashboard/dashboard-pages/dashboard/#Alert-from-a-Widget).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>No plano gratuito, um monitor roda no máximo uma vez por hora.</p>
</div>
```

{#Notification-Settings}
## Configurações de notificação

Abra **Advanced notification settings** para mudar o que o alerta diz e com que frequência ele se repete:

- **Severity**: **Info**, **Warning**, **Error** ou **Critical**.
- **Subject** e **Message**: o texto do alerta. **Message preview** mostra o resultado.
- **Renotify every**: envia o alerta de novo enquanto o monitor continua acima do limite, em intervalos de 10 minutos a 24 horas.
- **Stop after**: o número máximo de notificações repetidas.
- **Alert recovery**: defina limites de recuperação se o monitor precisar se recuperar em um valor diferente daquele em que disparou.

Os alertas vão para os canais dos times selecionados: e-mail, Slack, Discord, WhatsApp ou PagerDuty. Para configurar os canais, veja [Integrações](/docs/dashboard/settings-pages/integrations/). Cada alerta também abre ou atualiza uma [issue](/docs/dashboard/dashboard-pages/issues/).

{#Manage-Monitors}
## Gerencie os monitores

Clique em um monitor para abrir o **Monitor Overview**. Ele mostra o valor atual, os resultados da consulta e o **Execution History**. Pela lista ou pela visão geral, você pode:

- Usar **Mute** para silenciar as notificações de um monitor por um período.
- Usar **Resolve** para voltar o status de um monitor ao normal.
- Usar **Deactivate** para parar as avaliações de um monitor. **Activate** as inicia de novo.

{#Uptime-Checks}
## Checks de uptime

Um check de uptime faz uma requisição a uma URL em um intervalo. Duas falhas seguidas abrem uma issue de indisponibilidade. O próximo check bem-sucedido a resolve.

Para adicionar um check, abra **Monitors** e selecione a aba **Uptime**. Informe um **Name** e uma **URL**, selecione o intervalo em **Every**, defina o **Expected status** e clique em **Add check**.

{#Configure-the-Probe}
### Configure a sondagem

Abra um check e selecione **Settings** para configurar:

| Configuração | Finalidade |
|---|---|
| **Method** | O método HTTP a enviar. |
| **Headers** | Headers da requisição, um `Name: value` por linha. |
| **Body** | Um body para POST, PUT, PATCH ou DELETE. |
| **Expected status** | O código de resposta HTTP que conta como sucesso. |
| **Response contains** | Texto que precisa aparecer no body da resposta. |
| **Notify** | Times notificados quando o check falha e quando se recupera. |
| **Regions** | Locais de sondagem com workers disponíveis. |

Uma resposta HEAD não tem body. Use GET se o check precisar de **Response contains**. A URL precisa ser um endpoint HTTP ou HTTPS público.

Se nenhuma região for selecionada, o check roda a partir da região do deployment. Um local passa a ser selecionável quando um worker o atende.

Abra o dashboard do check para inspecionar o histórico de disponibilidade, a performance das respostas, os erros, os incidentes e os resultados individuais das sondagens. Cada sondagem também gera telemetria para investigação.

**Pause** interrompe as verificações e mantém o histórico. **Resume** volta a verificar.

{#Cron-Monitors}
## Monitores de cron

Um monitor de cron avisa você quando um job agendado não roda ou falha. Cada execução do job envia um span ou um log chamado `cron.checkin` com dois atributos:

- `monitor.slug`: o slug do monitor de cron.
- `monitor.status`: `ok` ou `error`.

Uma execução perdida ou uma execução com `error` abre uma issue. Para adicionar um monitor de cron, abra **Monitors** e selecione a aba **Cron**. Informe um **Slug** e um **Name**, selecione com que frequência o job roda em **Runs every**, selecione o período de **Grace** e clique em **Add monitor**.


{#Status-Pages}
## Páginas de status

A aba **Status pages** mostra primeiro o painel de status do próprio projeto. **Published pages** lista as páginas de status que você cria.

Para criar uma página:

1. Expanda **New status page**.
2. Informe um **Title**, um **Slug** e, se quiser, uma **Description**.
3. Selecione a **Visibility**.
4. Selecione os checks de uptime e os monitores de cron em **Components**.
5. Clique em **Create status page**.

**Public, anyone with the link** publica o painel em `/status/<slug>` no host da aplicação. **Internal, project members only** restringe o acesso aos membros do projeto. Escolha a visibilidade de acordo com o público que precisa ver os nomes dos componentes e o histórico de saúde.

Um painel mostra a saúde dos componentes, o histórico de uptime, os locais de sondagem disponíveis e os incidentes recentes. Abra uma página publicada para editá-la. Excluir a página remove a URL publicada.
