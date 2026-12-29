---
sourceHash: dbb16f3fa5d6b7b58038bd40ddace7de62b7e438
title: Slack
ogTitle: Integração com o Slack - Alertas e investigações da IA no Slack
---

{#Slack}
# Slack

O app do monoscope para o Slack publica no Slack os alertas e os resumos de incidentes do seu projeto e responde a perguntas sobre os seus logs, traces e erros onde o seu time já conversa.

```=html
<div class="flex items-center gap-3 mt-6 mb-8 flex-wrap not-prose">
  <a href="https://app.monoscope.tech" class="btn btn-primary sm:w-48" target="_blank" rel="noopener noreferrer">Comece agora</a>
  <a href="mailto:hello@monoscope.tech" class="btn btn-secondary sm:w-48">Fale com o suporte</a>
</div>
```

{#Install-the-App}
## Instale o app

Você instala o app a partir de um projeto do monoscope. É preciso ter uma conta no monoscope e acesso de admin ao projeto.

1. Entre em [app.monoscope.tech](https://app.monoscope.tech).
2. Abra **Settings** → **Integrations**.
3. Clique em **Connect Slack agent**.
4. No Slack, selecione o canal para os alertas e clique em **Allow**.
5. De volta ao monoscope, adicione mais canais em **Slack channels** e clique em **Save changes**.
6. No Slack, convide o `@Monoscope` para cada canal, por exemplo com `/invite @Monoscope`.

Para enviar os alertas de um projeto para outro canal, rode `/monoscope-here` nesse canal. Você precisa ser admin do projeto.

Para testar sem os seus próprios dados, um admin de projeto pode conectar o Slack ao [projeto de demonstração público](https://app.monoscope.tech/p/00000000-0000-0000-0000-000000000000/).

{#Screenshots}
## Capturas de tela

```=html
<div class="space-y-8">
  <figure>
    <img src="/assets/img/integrations/slack/alerts.png" alt="Um canal do Slack com alertas do monoscope: um novo TypeError com o stack trace e o gráfico de erros, um alerta de monitor de latência p95 e uma mensagem de resolução" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Alertas em um canal</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/mention-thread.png" alt="Uma pergunta ao @Monoscope em um canal, respondida na thread com o endpoint com falha, o erro, a causa provável e links para a issue e o trace" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Uma resposta em uma thread</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/assistant-pane.png" alt="O painel de assistente do monoscope com prompts sugeridos e uma resposta que lista os endpoints mais lentos" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>O painel de assistente</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/slash-commands.png" alt="A confirmação do /monoscope-here em um canal e, em seguida, uma pergunta com /monoscope respondida com um gráfico de erros" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Slash commands</figcaption>
  </figure>
</div>
```

{#What-the-App-Does}
## O que o app faz

- **Alertas e incidentes.** Publica alertas e resumos de incidentes nos canais que você escolher.
- **Responde a perguntas.** Mencione o `@Monoscope` em um canal ou thread, envie uma mensagem direta ou abra-o no painel de assistente do Slack. Ele investiga os seus logs, traces e erros e responde na thread. Veja [AI SRE](/docs/ai/ai-sre/).
- **Slash commands.** `/monoscope` faz uma pergunta ao monoscope sobre o seu projeto. `/monoscope-here` vincula o canal atual ao seu projeto para receber alertas.

{#Link-Your-Slack-Account}
### Vincule a sua conta do Slack

O monoscope só responde a pessoas que são membros do projeto. Na primeira vez que você menciona o app ou envia uma mensagem a ele, ele envia um link privado para você. Abra o link, entre no monoscope e escolha um projeto. O link funciona uma vez e expira em 15 minutos. Cada resposta usa o seu acesso atual ao projeto.

{#Search-Earlier-Slack-Discussion}
### Busque discussões anteriores no Slack

Com o seu consentimento, o monoscope pode buscar as mensagens do Slack que você consegue ver, para citar discussões anteriores durante uma investigação. Isso usa o servidor MCP do Slack e vem desativado por padrão.

- Para conectar, rode `/monoscope search connect` e aprove o acesso de leitura no Slack.
- O monoscope usa o seu próprio acesso ao Slack, então só vê o que você vê. Com esse acesso, ele não consegue publicar nem editar mensagens.
- Para desconectar, rode `/monoscope search disconnect`. Se você revogar o acesso no Slack, o monoscope apaga o token armazenado.

{#Permissions}
## Permissões

{#Bot-Scopes}
### Escopos do bot

| Escopo | Por que o monoscope precisa dele |
|---|---|
| `app_mentions:read` | Ver mensagens que mencionam o `@Monoscope`, para poder respondê-las. |
| `assistant:write` | Funcionar no painel de assistente do Slack e mostrar o status enquanto investiga. |
| `channels:history`, `groups:history` | Ler a thread em que você pergunta, para que as perguntas de acompanhamento tenham contexto. |
| `im:history`, `mpim:history` | Ler mensagens diretas e de grupo enviadas ao monoscope. |
| `channels:read`, `groups:read`, `im:read`, `mpim:read` | Listar os canais para você escolher para onde vão os alertas e verificar de onde veio uma mensagem. |
| `chat:write` | Publicar alertas, resumos de incidentes e respostas. |
| `chat:write.public` | Publicar alertas nos canais públicos que você escolher. |
| `commands` | Adicionar os comandos `/monoscope` e `/monoscope-here`. |
| `incoming-webhook` | Publicar alertas no canal que você seleciona durante a instalação. |

{#User-Scopes}
### Escopos de usuário

O monoscope só pede estes escopos quando um usuário vincula a conta do Slack ou conecta a busca do Slack.

| Escopo | Por que o monoscope precisa dele |
|---|---|
| `channels:history`, `groups:history`, `im:history`, `mpim:history` | Ler as threads que você consegue ver, para citá-las na sua investigação. |
| `search:read.public`, `search:read.private`, `search:read.im`, `search:read.mpim` | Buscar as mensagens que você consegue ver, para encontrar discussões anteriores. |
| `openid`, `profile` | Identificar qual usuário do Slack está vinculando a conta. |

{#Data-Handling}
## Tratamento de dados

O monoscope armazena:

- **A conexão com o workspace:** ID e nome do workspace, o token do bot, os IDs e nomes dos canais de alerta, a URL do incoming webhook e os escopos concedidos.
- **Eventos do Slack:** os eventos que o Slack envia ao app, incluindo mensagens nos canais de que o app é membro. O monoscope só age sobre menções, mensagens diretas, comandos e threads em que já está investigando.
- **Vínculos de conta:** o seu ID de usuário do Slack e o ID do workspace, vinculados ao seu usuário e ao seu projeto no monoscope.
- **Investigações:** a pergunta, a resposta e as evidências, salvas como uma conversa no projeto.
- **Acesso à busca do Slack:** o seu token pessoal do Slack, criptografado, apenas se você conectar a busca do Slack.

Para responder a uma pergunta, o monoscope envia a pergunta, a thread dela e os dados do projeto que encontra a um provedor de modelos de IA (veja [Suboperadores](/privacy-policy/#Sub-processors-and-Data-Sharing)). Os alertas podem incluir nomes e e-mails de usuários vindos da sua telemetria; para desativar isso, veja [Identidade do usuário nos alertas](/docs/dashboard/settings-pages/integrations/#User-Identity-in-Alerts).

O monoscope não usa os seus dados nem os dados do Slack para treinar modelos de IA e não vende os seus dados. Para retenção e exclusão, veja a [Política de privacidade](/privacy-policy/).

{#Uninstall}
## Desinstale

Escolha uma destas opções:

- No Slack, abra **Settings & administration** → **Manage apps**, selecione **Monoscope**, abra **Configuration** e clique em **Remove App**.
- No monoscope, abra **Settings** → **Integrations** e clique em **Disconnect** ao lado do Slack. Isso apaga a conexão armazenada com o workspace.

Para apagar outros dados armazenados, escreva para [hello@monoscope.tech](mailto:hello@monoscope.tech).

{#Support}
## Suporte

Escreva para [hello@monoscope.tech](mailto:hello@monoscope.tech). Você não precisa de uma conta no monoscope para falar com a gente.
