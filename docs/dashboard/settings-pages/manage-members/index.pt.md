---
sourceHash: 8112a56d5d2b91139c7871be891b1d2b8562a0a1
title: Time
ogTitle: Membros, papéis e times
---

{#Team}
# Time

A página **Team** lista as pessoas de um projeto e os times que recebem alertas. Abra **Settings** → **Team**. Um admin do projeto pode convidar membros, mudar papéis e remover membros.

{#Invite-a-Member}
## Convide um membro

1. Clique em **Invite new member**.
2. Informe o endereço de e-mail da pessoa.
3. Selecione um papel.
4. Clique em **Invite**.

| Papel | O que o membro pode fazer |
|---|---|
| **Admin** | Gerenciar o time, o faturamento e as configurações. |
| **Editor** | Criar dashboards, monitores e API keys. |
| **Viewer** | Somente leitura. |

Para mudar um papel ou remover um membro, use os controles ao lado do membro na lista.

{#Teams}
## Times

Um time é um grupo de membros com os próprios canais de notificação. Quando um [monitor](/docs/dashboard/dashboard-pages/monitors/) dispara, ele notifica os times que você selecionou para ele, então cada alerta vai para as pessoas responsáveis pelo serviço.

O time **@everyone** inclui todos os membros do projeto e usa os canais da página [Integrações](/docs/dashboard/settings-pages/integrations/).

Para criar um time:

1. Clique em **New Team**.
2. Informe um nome e um **Handle**. Um handle usa letras minúsculas, começa com uma letra e usa hifens em vez de espaços, por exemplo `payments-oncall`.
3. Adicione membros.
4. Selecione onde o time recebe alertas: e-mail, Slack, Discord, WhatsApp ou PagerDuty.
5. Salve o time.
