---
sourceHash: dbb16f3fa5d6b7b58038bd40ddace7de62b7e438
title: Slack
ogTitle: Integración con Slack - Alertas e investigaciones con IA en Slack
---

{#Slack}
# Slack

La app de monoscope para Slack publica en Slack las alertas y los resúmenes de incidentes de tu proyecto, y responde preguntas sobre tus logs, traces y errores donde tu equipo ya conversa.

```=html
<div class="flex items-center gap-3 mt-6 mb-8 flex-wrap not-prose">
  <a href="https://app.monoscope.tech" class="btn btn-primary sm:w-48" target="_blank" rel="noopener noreferrer">Empieza</a>
  <a href="mailto:hello@monoscope.tech" class="btn btn-secondary sm:w-48">Contacta con soporte</a>
</div>
```

{#Install-the-App}
## Instala la app

La app se instala desde un proyecto de monoscope. Necesitas una cuenta de monoscope y acceso de admin al proyecto.

1. Inicia sesión en [app.monoscope.tech](https://app.monoscope.tech).
2. Abre **Settings** → **Integrations**.
3. Haz clic en **Connect Slack agent**.
4. En Slack, selecciona el canal para las alertas y haz clic en **Allow**.
5. De vuelta en monoscope, agrega más canales en **Slack channels** y haz clic en **Save changes**.
6. En Slack, invita a `@Monoscope` a cada canal, por ejemplo con `/invite @Monoscope`.

Para enviar las alertas de un proyecto a otro canal, ejecuta `/monoscope-here` en ese canal. Debes ser admin del proyecto.

Para probarla sin tus propios datos, un admin del proyecto puede conectar Slack al [proyecto de demo público](https://app.monoscope.tech/p/00000000-0000-0000-0000-000000000000/).

{#Screenshots}
## Capturas de pantalla

```=html
<div class="space-y-8">
  <figure>
    <img src="/assets/img/integrations/slack/alerts.png" alt="Un canal de Slack con alertas de monoscope: un TypeError nuevo con su stack trace y su gráfico de errores, una alerta de monitor de latencia p95 y un mensaje de resolución" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Alertas en un canal</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/mention-thread.png" alt="Una pregunta a @Monoscope en un canal, respondida en su hilo con el endpoint que falla, el error, la causa probable y enlaces al issue y al trace" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Una respuesta en un hilo</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/assistant-pane.png" alt="El panel del asistente de Monoscope con prompts sugeridos y una respuesta que lista los endpoints más lentos" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>El panel de asistente</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/slash-commands.png" alt="La confirmación de /monoscope-here en un canal y, después, una pregunta con /monoscope respondida con un gráfico de errores" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Comandos de barra</figcaption>
  </figure>
</div>
```

{#What-the-App-Does}
## Qué hace la app

- **Alertas e incidentes.** Publica alertas y resúmenes de incidentes en los canales que elijas.
- **Responde preguntas.** Menciona a `@Monoscope` en un canal o un hilo, envíale un mensaje directo o ábrela en el panel de asistente de Slack. Investiga tus logs, traces y errores y responde en el hilo. Consulta [AI SRE](/docs/ai/ai-sre/).
- **Comandos de barra.** `/monoscope` le hace a monoscope una pregunta sobre tu proyecto. `/monoscope-here` vincula el canal actual con tu proyecto para recibir alertas.

{#Link-Your-Slack-Account}
### Vincula tu cuenta de Slack

monoscope solo responde a las personas que son miembros del proyecto. La primera vez que mencionas la app o le envías un mensaje, te envía un enlace privado. Ábrelo, inicia sesión en monoscope y elige un proyecto. El enlace funciona una sola vez y caduca a los 15 minutos. Cada respuesta usa tu acceso actual al proyecto.

{#Search-Earlier-Slack-Discussion}
### Busca conversaciones anteriores en Slack

Con tu consentimiento, monoscope puede buscar en los mensajes de Slack que tú puedes ver, para citar conversaciones anteriores durante una investigación. Usa el servidor MCP de Slack y está desactivado por defecto.

- Para conectarlo, ejecuta `/monoscope search connect` y aprueba el acceso de lectura en Slack.
- monoscope usa tu propio acceso a Slack, así que solo ve lo que tú puedes ver. Con este acceso no puede publicar ni editar mensajes.
- Para desconectarlo, ejecuta `/monoscope search disconnect`. Si revocas el acceso en Slack, monoscope elimina tu token guardado.

{#Permissions}
## Permisos

{#Bot-Scopes}
### Scopes del bot

| Scope | Por qué lo necesita monoscope |
|---|---|
| `app_mentions:read` | Ver los mensajes que mencionan a `@Monoscope`, para poder responderlos. |
| `assistant:write` | Funcionar en el panel de asistente de Slack y mostrar su estado mientras investiga. |
| `channels:history`, `groups:history` | Leer el hilo en el que preguntas, para que una pregunta de seguimiento tenga su contexto. |
| `im:history`, `mpim:history` | Leer los mensajes directos y de grupo enviados a monoscope. |
| `channels:read`, `groups:read`, `im:read`, `mpim:read` | Listar los canales para que elijas a dónde van las alertas, y comprobar de dónde vino un mensaje. |
| `chat:write` | Publicar alertas, resúmenes de incidentes y respuestas. |
| `chat:write.public` | Publicar alertas en los canales públicos que elijas. |
| `commands` | Agregar los comandos `/monoscope` y `/monoscope-here`. |
| `incoming-webhook` | Publicar alertas en el canal que seleccionas durante la instalación. |

{#User-Scopes}
### Scopes de usuario

monoscope solo los solicita cuando un usuario vincula su cuenta de Slack o conecta la búsqueda de Slack.

| Scope | Por qué lo necesita monoscope |
|---|---|
| `channels:history`, `groups:history`, `im:history`, `mpim:history` | Leer los hilos que puedes ver, para citarlos en tu investigación. |
| `search:read.public`, `search:read.private`, `search:read.im`, `search:read.mpim` | Buscar en los mensajes que puedes ver, para encontrar conversaciones anteriores. |
| `openid`, `profile` | Identificar qué usuario de Slack está vinculando su cuenta. |

{#Data-Handling}
## Tratamiento de los datos

monoscope guarda:

- **La conexión con el workspace:** el ID y el nombre del workspace, el token del bot, los IDs y nombres de los canales de alertas, la URL del incoming webhook y los scopes concedidos.
- **Eventos de Slack:** los eventos que Slack envía a la app, incluidos los mensajes de los canales de los que la app es miembro. monoscope solo actúa sobre menciones, mensajes directos, comandos e hilos en los que ya está investigando.
- **Vínculos de cuentas:** tu ID de usuario de Slack y el ID del workspace, vinculados a tu usuario y proyecto de monoscope.
- **Investigaciones:** la pregunta, la respuesta y la evidencia, guardadas como una conversación en el proyecto.
- **Acceso a la búsqueda de Slack:** tu token personal de Slack, cifrado, solo si conectas la búsqueda de Slack.

Para responder una pregunta, monoscope envía la pregunta, su hilo y los datos del proyecto que encuentra a un proveedor de modelos de IA (consulta [Subencargados](/privacy-policy/#Sub-processors-and-Data-Sharing)). Las alertas pueden incluir nombres de usuario y correos de tu telemetría; para desactivarlo, consulta [Identidad del usuario en las alertas](/docs/dashboard/settings-pages/integrations/#User-Identity-in-Alerts).

monoscope no usa tus datos ni los datos de Slack para entrenar modelos de IA, y no vende tus datos. Para la retención y la eliminación, consulta la [Política de privacidad](/privacy-policy/).

{#Uninstall}
## Desinstala la app

Haz una de estas dos cosas:

- En Slack, abre **Settings & administration** → **Manage apps**, selecciona **Monoscope**, abre **Configuration** y haz clic en **Remove App**.
- En monoscope, abre **Settings** → **Integrations** y haz clic en **Disconnect** junto a Slack. Esto elimina la conexión guardada con el workspace.

Para eliminar otros datos guardados, escribe a [hello@monoscope.tech](mailto:hello@monoscope.tech).

{#Support}
## Soporte

Escribe a [hello@monoscope.tech](mailto:hello@monoscope.tech). No necesitas una cuenta de monoscope para contactarnos.
