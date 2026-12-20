---
sourceHash: f7728a98d5b12226a5183ed92cd63210bc73f151
title: Issues
ogTitle: Issues - Errores, cambios de API y alertas en una sola bandeja
---

{#Issues}
# Issues

Un issue es algo de tu proyecto que necesita que una persona lo revise: un error nuevo, un cambio en una API, un monitor que se disparó o un nuevo patrón de logs. monoscope agrupa los eventos coincidentes en un solo issue, así que 10.000 copias del mismo error forman un issue con un conteo, no 10.000 alertas. Abre **Issues** en la barra lateral.

```=html
{% render "docs/components/shot", name: "issues", alt: "La lista de issues con errores, patrones de logs y cambios de API, cada uno con su servicio, un conteo y cuándo se vio por última vez" %}
```

{#Issue-Types}
## Tipos de issue

Usa los chips encima de la lista para mostrar un tipo a la vez.

| Tipo | Qué abre un issue |
|---|---|
| **Errors** | Una excepción en tiempo de ejecución que monoscope no había visto antes, de un SDK de backend o de navegador. |
| **Alerts** | Un [monitor](/docs/dashboard/dashboard-pages/monitors/) que cruzó su umbral, un uptime check fallido o un cron job que no se ejecutó. |
| **Log patterns** | Un nuevo patrón de logs, o un patrón conocido cuya frecuencia cambió mucho. |
| **API changes** | Un endpoint nuevo, o campos agregados, eliminados o modificados en una solicitud o una respuesta. |
| **Feedback** | Comentarios que tus usuarios enviaron desde tu app. |

La pestaña **Synthetic** contiene los errores vistos solo desde navegadores automatizados, como tests end-to-end y bots. Se quedan fuera de las demás pestañas hasta que un usuario real se encuentre con el error.

Los issues de frontend, como los rage clicks, vienen del [SDK de navegador](/docs/sdks/Javascript/browser/).

{#Triage-the-List}
## Clasifica la lista

Los issues nuevos llegan a **Inbox**. Mueve cada uno a la pestaña que corresponda:

- **Acknowledge** mueve el issue a **Acknowledged**. Úsalo cuando alguien está trabajando en el issue. Puedes reconocerlo durante un tiempo determinado.
- **Archive** mueve el issue a **Archived**. Puedes archivarlo durante un tiempo determinado, o **Until it escalates**, para que el issue vuelva si empeora.
- **Resolve** cierra el issue. Si el error vuelve, monoscope te avisa de nuevo.
- **Mark as spam** mueve el ruido a **Spam**.

Selecciona varios issues para actuar sobre todos a la vez. Para combinar dos issues con la misma causa, selecciónalos y haz clic en **Merge into oldest**. Para guardar un conjunto de filtros, haz clic en **Save view**.

{#Read-an-Issue}
## Lee un issue

Haz clic en un issue para abrirlo. La página muestra el evento seleccionado y su contexto:

```=html
{% render "docs/components/shot", name: "issue-detail", alt: "Un issue abierto con el mensaje de error, su trace, etiquetas y el panel de análisis de IA" %}
```

- **Highlights** y **Contexts**: el nivel, la versión, el usuario, el runtime y los IDs de trace.
- **Error details**: el mensaje de error y el stack trace.
- **Tags**: los valores de los tags del evento, con el porcentaje de eventos de cada valor.
- **Event grouping**: por qué los eventos se agrupan en este issue. monoscope crea una huella a partir del tipo de error, el mensaje sin IDs ni números, el servicio y el nombre del span.
- **Trace** y **Logs**: el trace completo del evento seleccionado y los logs escritos durante él.
- **All events**: todos los eventos del issue.


{#Assign-Prioritize-and-Get-Notified}
## Asigna, prioriza y recibe avisos

- **Assignee**: la persona responsable del issue.
- **Priority**: **Critical**, **Warning**, **Info** o **Low**.
- **Notify**: cada cuánto te vuelve a avisar monoscope mientras el error sigue ocurriendo, desde **Every 10 min** hasta **Every 24 hrs**. Selecciona **Off** para detener estos avisos.
- **External links**: pega la URL de un issue de GitHub, GitLab, Jira o Linear para vincular el issue con tu tracker.

Los errores nuevos y los endpoints nuevos se envían a tus [canales de notificación](/docs/dashboard/settings-pages/integrations/). Para activar o desactivar estas alertas, abre **Settings** → **Project** y cambia **Runtime error alerts** y **New endpoint alerts**.

{#Investigate-with-AI}
## Investiga con IA

El panel **AI analysis** de la página del issue muestra la **Likely cause** cuando monoscope ya analizó el error. Dos botones inician una investigación con IA desde el issue:

- **Investigate** abre el panel de IA. Pregunta por la causa, el número de usuarios afectados o una corrección. La IA responde a partir de la telemetría de este issue.
- **Plan a fix** le pide a la IA un plan de corrección paso a paso, con los cambios de código y los archivos y líneas del stack trace.

Si conectas un repositorio, la IA también puede leer el código. Consulta [AI SRE](/docs/ai/ai-sre/).
