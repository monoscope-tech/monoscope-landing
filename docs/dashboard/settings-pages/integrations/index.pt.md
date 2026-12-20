---
sourceHash: ae627dc3617036cbfda45b44eddcb424ed75ef8e
title: Integrações
ogTitle: Canais de alerta - E-mail, Slack, Discord, WhatsApp e PagerDuty
---

{#Integrations}
# Integrações

A página **Integrations** define para onde o monoscope envia os alertas do projeto: e-mail, Slack, Discord, WhatsApp e PagerDuty. Abra **Settings** → **Integrations**.

```=html
{% render "docs/components/shot", name: "settings-integrations", alt: "A página de integrações com os canais de e-mail, Slack, Discord, WhatsApp e PagerDuty" %}
```

Os canais desta página pertencem ao time **@everyone**, que inclui todos os membros do projeto. Para enviar alguns alertas a um grupo menor, crie um [time](/docs/dashboard/settings-pages/manage-members/#Teams) com os próprios canais.

Depois de alterar um canal, clique em **Save changes**.

{#Channels}
## Canais

| Canal | Como conectar |
|---|---|
| **Email** | Adicione os endereços de e-mail em **Recipients**. Novos membros do projeto são adicionados automaticamente. |
| **Slack** | Clique em **Connect Slack agent** e aprove o app no Slack. Depois adicione canais em **Slack channels**. Convide o app do monoscope para cada canal. Veja [Slack](/docs/integrations/slack/). |
| **Discord** | Clique em **Add to Discord** e selecione o servidor. Depois adicione canais em **Discord**. |
| **WhatsApp** | Adicione números de telefone em **Phone numbers**. |
| **PagerDuty** | No PagerDuty, abra **Services** → **Integrations** e adicione uma integração **Events API v2**. Cole a **Integration Key** dela e clique em **Connect**. |

Os apps do Slack e do Discord também permitem que o seu time faça perguntas ao [AI SRE](/docs/ai/ai-sre/) a partir de um canal.

{#Test-a-Channel}
## Teste um canal

Clique em **Test** ao lado de um canal para enviar um alerta de teste. **Test History** lista cada teste com o status, o canal, o tipo de alerta e o horário. Você pode enviar um teste a cada 60 segundos.

{#User-Identity-in-Alerts}
## Identidade do usuário nos alertas

**Include affected user identity in alerts** adiciona o nome e o e-mail do usuário, vindos da sua telemetria, aos alertas de erro no Slack. A opção vem ativada por padrão. Se os alertas deste projeto não podem conter dados pessoais, desative-a.
