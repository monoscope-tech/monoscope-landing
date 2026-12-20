---
sourceHash: d2fe604040dbdbe1ca83d8c8b1b2250fe46b0608
title: AI SRE
ogTitle: AI SRE - Investiga incidentes con la IA de monoscope
---

{#AI-SRE}
# AI SRE

La IA de monoscope investiga tu proyecto por ti. Hazle una pregunta en lenguaje natural. Ejecuta consultas sobre tus logs, traces y métricas, lee tus issues, monitores y dashboards, y responde con la evidencia: las consultas que ejecutó, los gráficos y los eventos que respaldan cada afirmación.

```=html
{% render "docs/components/shot", name: "ai-chat", alt: "Un hilo de investigación de la IA con hallazgos por servicio, un gráfico de errores por servicio y las llamadas a herramientas que hizo la IA" %}
```

{#Start-an-Investigation}
## Inicia una investigación

Puedes preguntarle a la IA de monoscope desde varios lugares:

- Vista **Agents** de la barra lateral: haz clic en **New chat** y escribe una pregunta, por ejemplo `Why did checkout errors go up after 14:00?`.
- **Issues**: en la página de un issue, haz clic en **Investigate** para preguntar sobre ese issue, o en **Plan a fix** para obtener un plan de corrección paso a paso. Consulta [Issues](/docs/dashboard/dashboard-pages/issues/#Investigate-with-AI).
- **Explorer**: escribe una petición en el cuadro **Ask AI**. La IA escribe la consulta por ti. Consulta [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/#Write-a-Query).
- **Paleta de comandos**: pulsa `⌘K` y escribe una pregunta.
- **Slack, Discord y WhatsApp**: pregúntale a la app de monoscope en un canal. Conéctala primero en la página de [Integraciones](/docs/dashboard/settings-pages/integrations/).

Cada investigación se guarda como una conversación. Abre **Conversations** en la vista **Agents** para verlas, agrupadas en **Today**, **This week** y **Older**.

{#What-the-AI-Can-Do}
## Qué puede hacer la IA

La IA usa los mismos datos que ves en la app:

- Ejecuta consultas sobre logs, spans y métricas, y grafica los resultados.
- Lee issues, monitores, dashboards, endpoints, patrones de logs e incidentes.
- Lee los deploys recientes, para comparar el comportamiento antes y después de una versión.
- Lee tu código, si conectas un repositorio (ver abajo).
- Publica resultados en Slack.

Despliega **tool calls** debajo de una respuesta para ver cada consulta que ejecutó la IA. Usa la respuesta como punto de partida y revisa la evidencia antes de actuar.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>El uso de IA se mide y se factura a la tarifa de tu proyecto. Consulta los <a href="/pricing/">precios</a>.</p>
</div>
```

{#Turn-a-Question-into-a-Routine}
## Convierte una pregunta en una rutina

Si haces la misma pregunta todos los días, prográmala. Haz clic en **Schedule** en la parte superior de una conversación, o selecciona **Make daily routine**. La IA ejecuta entonces el prompt de forma programada y publica el resultado. Consulta [Rutinas](/docs/ai/routines/).

{#Connect-Your-Code}
## Conecta tu código

Abre **Repositories** en la barra lateral para conectar los repositorios detrás de tus servicios. Puedes conectar GitHub con la GitHub App, o GitHub, GitLab, Bitbucket y Gitea con un token de acceso. Después vincula cada servicio con su repositorio.

Con un repositorio conectado:

- **Contexto del código fuente**: la IA y la página del issue leen el código que falla a partir de las rutas de un stack trace.
- **[Revisiones de impacto en producción](/docs/ai/impact-reviews/)**: monoscope revisa el código modificado con evidencia de producción de los servicios mapeados. Activa la conexión con la GitHub App y la rutina de revisión. Las [demostraciones](/docs/ai/proofs/) pueden registrar el comportamiento en ambas revisiones.
- **Sincronización de configuración**: los dashboards se pueden guardar como archivos YAML en el repositorio. Consulta [Dashboards como código](/docs/dashboard/dashboard-pages/dashboard/#Dashboards-as-Code).

{#Use-the-AI-from-Your-Coding-Agent}
## Usa la IA desde tu agente de código

Para darle a Claude Code, Cursor u otro agente de código el mismo acceso a tu telemetría, usa la [CLI y las skills](/docs/ai/cli/) o el [servidor MCP](/docs/ai/mcp/).
