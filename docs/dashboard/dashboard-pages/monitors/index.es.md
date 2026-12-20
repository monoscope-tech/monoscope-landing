---
sourceHash: 4825ab04b7ee2799bcc5482bd4f1dece935ba69f
title: Monitores
ogTitle: Monitores - Alertas sobre consultas, uptime checks y monitores de cron
---

{#Monitors}
# Monitores

Un monitor ejecuta una consulta de forma programada y alerta a tu equipo cuando el resultado cruza un umbral. monoscope también tiene uptime checks para URLs y monitores de cron para tareas programadas. Abre **Monitors** en la barra lateral.

```=html
{% render "docs/components/shot", name: "monitors", alt: "La lista de monitores con la consulta, la programación, la última ejecución y los umbrales de cada monitor" %}
```

Usa las pestañas **Alerts**, **Uptime**, **Cron** y **Status pages** para elegir el flujo de monitoreo.

La lista muestra la consulta de cada monitor, los equipos a los que avisa, su programación, su última ejecución y sus umbrales. Un monitor que está por encima de su umbral muestra **Alerting**. Usa **Active** e **Inactive** en la barra lateral para filtrar la lista.

{#Create-a-Monitor}
## Crea un monitor

1. Abre el [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/) y escribe una consulta para los eventos que quieres vigilar. Un monitor que cuenta los errores de un servicio se ve así:

   ```kql
   resource.service.name == "checkout" and level == "ERROR" | summarize count(*) by bin_auto(timestamp)
   ```

2. Selecciona **Create monitor** bajo la barra de consultas.
3. En **Monitor Schedule**, define cada cuánto **Execute the query** y la ventana de tiempo en **Include rows from**.
4. En **Alert when**, selecciona **A chart threshold is crossed** o **the query has any results**.
5. En **Thresholds**, define el **Alert threshold** y, si quieres un aviso temprano, el **Warning threshold**. Pon **Trigger condition** en **Above threshold** o **Below threshold**. Un monitor de caída de tráfico usa **Below threshold**.
6. En **Notification Settings**, selecciona los **Teams** a los que avisar.
7. Haz clic en **Create monitor**.

También puedes agregar un monitor a cualquier widget de un dashboard. Consulta [Dashboards](/docs/dashboard/dashboard-pages/dashboard/#Alert-from-a-Widget).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>En el plan gratuito, un monitor se ejecuta como máximo una vez por hora.</p>
</div>
```

{#Notification-Settings}
## Configuración de notificaciones

Abre **Advanced notification settings** para cambiar lo que dice la alerta y cada cuánto se repite:

- **Severity**: **Info**, **Warning**, **Error** o **Critical**.
- **Subject** y **Message**: el texto de la alerta. **Message preview** muestra el resultado.
- **Renotify every**: vuelve a enviar la alerta mientras el monitor sigue por encima de su umbral, desde cada 10 minutos hasta cada 24 horas.
- **Stop after**: el número máximo de avisos repetidos.
- **Alert recovery**: define umbrales de recuperación si el monitor debe recuperarse en un valor distinto del que lo disparó.

Las alertas van a los canales de los equipos seleccionados: correo electrónico, Slack, Discord, WhatsApp o PagerDuty. Para configurar los canales, consulta [Integraciones](/docs/dashboard/settings-pages/integrations/). Cada alerta también abre o actualiza un [issue](/docs/dashboard/dashboard-pages/issues/).

{#Manage-Monitors}
## Gestiona los monitores

Haz clic en un monitor para abrir **Monitor Overview**. Muestra el valor actual, los resultados de la consulta y el **Execution History**. Desde la lista o la vista general puedes:

- Usar **Mute** para silenciar las notificaciones de un monitor durante un periodo.
- Usar **Resolve** para devolver el estado de un monitor a normal.
- Usar **Deactivate** para detener sus evaluaciones. **Activate** las reanuda.

{#Uptime-Checks}
## Uptime checks

Un uptime check pide una URL a intervalos. Dos checks fallidos seguidos abren un issue de caída. El siguiente check exitoso lo resuelve.

Para agregar un check, abre **Monitors** y selecciona la pestaña **Uptime**. Escribe un **Name** y una **URL**, selecciona el intervalo en **Every**, define el **Expected status** y haz clic en **Add check**.

{#Configure-the-Probe}
### Configura la sonda

Abre un check y selecciona **Settings** para configurar:

| Opción | Propósito |
|---|---|
| **Method** | El método HTTP que se envía. |
| **Headers** | Headers de la solicitud, un `Name: value` por línea. |
| **Body** | Un body para POST, PUT, PATCH o DELETE. |
| **Expected status** | El código de respuesta HTTP que cuenta como éxito. |
| **Response contains** | Texto que debe aparecer en el body de la respuesta. |
| **Notify** | Equipos a los que se avisa cuando el check falla y cuando se recupera. |
| **Regions** | Ubicaciones de sondeo con workers disponibles. |

Una respuesta HEAD no tiene body. Usa GET si el check necesita **Response contains**. La URL debe ser un endpoint HTTP o HTTPS público.

Si no se selecciona ninguna región, el check se ejecuta desde la región del despliegue. Una ubicación se puede seleccionar cuando un worker la atiende.

Abre el dashboard del check para ver el historial de disponibilidad, el rendimiento de las respuestas, los errores, los incidentes y los resultados de cada sondeo. Cada sondeo también genera telemetría para investigar.

**Pause** detiene los checks y conserva el historial. **Resume** los reanuda.

{#Cron-Monitors}
## Monitores de cron

Un monitor de cron te alerta cuando una tarea programada no se ejecuta o falla. Cada ejecución de la tarea envía un span o un log llamado `cron.checkin` con dos atributos:

- `monitor.slug`: el slug del monitor de cron.
- `monitor.status`: `ok` o `error`.

Una ejecución que no ocurrió o una ejecución con `error` abre un issue. Para agregar un monitor de cron, abre **Monitors** y selecciona la pestaña **Cron**. Escribe un **Slug** y un **Name**, selecciona cada cuánto se ejecuta la tarea en **Runs every**, selecciona el periodo de **Grace** y haz clic en **Add monitor**.


{#Status-Pages}
## Páginas de estado

La pestaña **Status pages** muestra primero el panel de estado del propio proyecto. **Published pages** lista las páginas de estado que creas.

Para crear una página:

1. Despliega **New status page**.
2. Escribe un **Title**, un **Slug** y, si quieres, una **Description**.
3. Selecciona **Visibility**.
4. Selecciona los uptime checks y los monitores de cron en **Components**.
5. Haz clic en **Create status page**.

**Public, anyone with the link** publica el panel en `/status/<slug>` en el host de la aplicación. **Internal, project members only** lo limita a los miembros del proyecto. Elige la visibilidad según el público que necesita ver los nombres de los componentes y el historial de salud.

Un panel muestra la salud de los componentes, el historial de uptime, las ubicaciones de sondeo disponibles y los incidentes recientes. Abre una página publicada para editarla. Al eliminar la página se elimina su URL publicada.
