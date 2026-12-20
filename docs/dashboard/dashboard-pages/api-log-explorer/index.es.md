---
sourceHash: c90bf691eebf045a1c24b69abba96d67e05c5c5f
title: Explorer
ogTitle: Explorer - Busca logs, spans y solicitudes
---

{#Explorer}
# Explorer

En el Explorer buscas cada log, span y solicitud que envían tus servicios. Con el SDK del framework y la captura de bodies activada, una solicitud HTTP puede incluir sus headers y los bodies de la solicitud y la respuesta. Abre la solicitud para inspeccionar los datos capturados. Abre **Explorer** en la barra lateral.

```=html
{% render "docs/components/shot", name: "log-explorer", alt: "El Explorer con una barra de consulta, un gráfico de conteo de eventos, un gráfico de latencia y una lista de logs y spans" %}
```

El Explorer tiene cuatro pestañas en la parte superior:

- **Events**: busca y grafica logs y spans. Es lo que describe esta página.
- **Live Tail**: mira cómo llegan los nuevos logs y spans a medida que se envían. Puedes filtrar por servicio y entorno, y elegir **Logs**, **Spans** o **Logs & spans**.
- **Metrics**: consulta [Métricas y Service Map](/docs/dashboard/dashboard-pages/metrics/).
- **Service Map**: consulta [Métricas y Service Map](/docs/dashboard/dashboard-pages/metrics/#Service-Map).

Usa el selector **All services** y el selector de rango de tiempo arriba a la derecha para definir el alcance. Cada consulta, gráfico y faceta de la página usa este alcance.

{#Write-a-Query}
## Escribe una consulta

Escribe una consulta en la barra de consultas y pulsa **Enter**, o haz clic en el botón de búsqueda. Las consultas usan el [lenguaje de consultas](/docs/dashboard/dashboard-pages/query-language/) de monoscope, un subconjunto de KQL:

```kql
resource.service.name == "checkout" and attributes.http.response.status_code >= 500
```

Para recetas de investigación completas, consulta el [recetario de consultas](/docs/dashboard/dashboard-pages/query-cookbook/).

Si no conoces los nombres de los campos, escribe lo que quieres en lenguaje natural en el cuadro **Ask AI**, por ejemplo `errors from checkout in the last hour`. monoscope completa por ti la consulta, el rango de tiempo y la visualización.

La fila bajo la barra de consultas te da atajos:

- Los chips **Try:** ejecutan consultas comunes, como **Show errors**, **Show 5xx responses** y **Show slow requests (>1s)**.
- **Query library** tiene tres pestañas. **Popular** lista las consultas que tu equipo ejecuta a menudo, **Saved** lista las consultas con nombre y **Recent** lista tus últimas consultas.
- El botón de guardar junto a la barra de consultas guarda la consulta actual con un nombre. Las consultas guardadas son visibles para tu equipo.
- El filtro de spans junto a la barra de consultas selecciona **All spans**, **Root spans** o **Service entry spans**.

{#Choose-a-Visualization}
## Elige una visualización

Las pestañas bajo la barra de consultas cambian cómo se muestran los resultados:

| Pestaña | Qué muestra |
|---|---|
| **Logs** | La lista de eventos que coinciden, con un gráfico de conteo de eventos y un gráfico de latencia encima. |
| **Bar**, **Line** | Un gráfico de los resultados de la consulta en el tiempo. |
| **Patterns** | Mensajes de log similares agrupados en patrones, con un conteo para cada uno. |
| **Sessions** | Sesiones del navegador. Consulta [Session Replay](/docs/dashboard/dashboard-pages/session-replay/). |

Para graficar una serie por servicio, agrega un paso `summarize` a la consulta:

```kql
level == "ERROR" | summarize count() by bin_auto(timestamp), resource.service.name
```

Selecciona **Hide timeline** para ocultar los gráficos. Selecciona **Create monitor** para convertir la consulta actual en un [monitor](/docs/dashboard/dashboard-pages/monitors/).

{#Filter-with-Facets}
## Filtra con facetas

El panel de la izquierda lista los valores más comunes de los campos útiles, con un conteo para cada uno. Los grupos incluyen **Common Filters** (servicio, nombre de operación, nivel de log, código de estado), **HTTP**, **Database**, **Errors & Exceptions**, **User & Session** y **Resource**. Selecciona un valor para agregarlo a la consulta.

En los resultados, haz clic derecho en el valor de un campo para abrir más acciones: **Filter by**, **Exclude**, **Group by**, **Show patterns for**, **Add column for** y acciones de copia. Usa **Options** encima de la lista para cambiar las columnas, y **Tree** o **List** para mostrar los spans anidados bajo sus padres o como una lista plana.

{#Inspect-an-Event}
## Inspecciona un evento

Haz clic en una fila para abrir el evento. Para una solicitud HTTP, las pestañas muestran la solicitud y la respuesta completas:

```=html
{% render "docs/components/shot", name: "log-explorer-request", alt: "Una solicitud abierta en el Explorer con pestañas de atributos, headers, body de la solicitud y body de la respuesta" %}
```

- **Attributes**, **Headers** y **Params**: los atributos de OpenTelemetry, los headers HTTP y los parámetros de la query.
- **Req Body** y **Res Body**: los bodies de la solicitud y de la respuesta.
- **Stack trace**: aparece cuando el evento tiene una excepción.
- **Raw data**: el evento como JSON.

Los botones de la cabecera del evento hacen lo siguiente:

- **View trace** abre el trace completo. Consulta [Traces](/docs/dashboard/dashboard-pages/traces/).
- **Copy as curl** copia un comando `curl` que vuelve a enviar la misma solicitud.
- **Share link** crea un enlace que cualquiera puede abrir sin una cuenta de monoscope. El enlace caduca a las 48 horas.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Los bodies de solicitud y respuesta solo se guardan si tu SDK los envía. Para eliminar los campos sensibles antes de que salgan de tus servidores, configura el enmascaramiento en tu SDK. Consulta las <a href="/docs/sdks/">guías de SDK</a>.</p>
</div>
```
