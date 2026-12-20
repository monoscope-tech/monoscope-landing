---
sourceHash: 1f051dad14bbea60d287207138e18160a816d786
title: Dashboards
ogTitle: Dashboards - Gráficos, plantillas y dashboards como código
---

{#Dashboards}
# Dashboards

Un dashboard es una página de gráficos, tablas y estadísticas que ejecutan consultas sobre tus logs, spans y métricas. Cada proyecto empieza con dashboards integrados, y puedes agregar los tuyos. Abre **Dashboards** en la barra lateral.

```=html
{% render "docs/components/shot", name: "dashboard-overview", alt: "El dashboard Overview con tráfico, latencia P95, tasa de errores y una tabla del estado de los servicios" %}
```

{#Built-in-Dashboards}
## Dashboards integrados

- **Overview** muestra las señales doradas del proyecto: tráfico, latencia P95, tasa de errores y puntuación Apdex. También tiene una tabla **Services Health** y pestañas para **Service**, **Logs**, **Databases** e **Infra**.
- **Endpoint Analytics** muestra el tráfico, la latencia y los códigos de estado de cada endpoint.
- **Real User Monitoring** muestra vistas de página, errores del navegador, web vitals y sesiones del [SDK de navegador](/docs/sdks/Javascript/browser/).

```=html
{% render "docs/components/shot", name: "dashboard-service", alt: "Un dashboard de servicio con gráficos de tráfico, latencia y códigos de estado" %}
```

Usa los filtros de la parte superior de un dashboard, como **Service**, para acotar todos los widgets a la vez. Haz clic en **Save view** para guardar un conjunto de filtros.

Los dashboards integrados son de solo lectura y siguen las plantillas incluidas. Selecciona **Duplicate to edit** para crear un dashboard que puedas modificar.

{#Create-a-Dashboard}
## Crea un dashboard

1. En la página **Dashboards**, haz clic en **New Dashboard**.
2. Selecciona **Find a template** para partir de una plantilla, o **Blank dashboard** para empezar en blanco.
3. Haz clic en **Add widget**. Escribe una [consulta](/docs/dashboard/dashboard-pages/query-language/), selecciona el tipo de widget y ponle un nombre.

Las plantillas incluyen PostgreSQL, MySQL, Redis, RabbitMQ, Elasticsearch, Kubernetes, Docker, Nginx, Apache, HAProxy, el OpenTelemetry Collector, métricas de host y más.

Los tipos de widget incluyen series de tiempo (barras, líneas o una estadística con gráfico), estadística, tabla, top list, distribución, mapa de calor, gráfico circular, tree map, embudo, mapa geográfico, flame graph, service map, logs y una lista de issues. Un widget **group** contiene otros widgets.

{#Choose-How-a-Metric-Stat-Summarizes-Time}
## Elige cómo una estadística de métrica resume el tiempo

En un widget `timeseries_stat`, ajusta `summarize_by` a la consulta:

| Agregado de la consulta | `summarize_by` | Resultado |
|---|---|---|
| `increase(value)` | `sum` | Aumento total en el rango seleccionado. |
| `rate(value)` | `mean` o `max` | Tasa media o máxima en el rango seleccionado. |
| `last(value)` | `last` | Último valor entre los intervalos de tiempo. |

No apliques `summarize_by: rate` a una consulta que ya usa `rate(value)`. Eso divide la tasa otra vez. Consulta la [referencia de funciones de métricas](/docs/dashboard/dashboard-pages/query-language/).

{#Alert-from-a-Widget}
## Alertas desde un widget

Cada widget puede tener un monitor. Abre el menú del widget y haz clic en **Set up a monitor**. El monitor usa la consulta del widget. Selecciona **Show threshold lines** para dibujar en el gráfico los umbrales de alerta y de advertencia. Consulta [Monitores](/docs/dashboard/dashboard-pages/monitors/).

{#Dashboards-as-Code}
## Dashboards como código

Los dashboards personalizados tienen una representación en YAML. Haz clic en **Edit YAML** para editarla en el navegador, o usa **Export** e **Import** para mover un dashboard entre proyectos.

```yaml
title: Checkout
refresh_interval: 60s
widgets:
  - type: timeseries
    title: Requests by status code
    query: resource.service.name == "checkout" | summarize count(*) by bin_auto(timestamp), attributes.http.response.status_code
    unit: reqs
    layout: { w: 6, h: 4 }
  - type: stat
    title: Errors
    query: resource.service.name == "checkout" and level == "ERROR" | summarize count(*)
    layout: { w: 3, h: 2 }
```

Un dashboard también puede tener `tabs` y `variables`. Una variable agrega un filtro en la parte superior del dashboard, y las consultas de los widgets pueden usar su valor.

Para guardar los dashboards en Git, abre **Repositories**, selecciona un repositorio y configura **Configuration sync**. Asigna cada dashboard personalizado al repositorio que contiene su archivo. Cada repositorio mantiene su propia rama, carpeta y estado de sincronización. Después, monoscope gestiona los dashboards en una carpeta del repositorio mediante pull requests. Los agentes de código también pueden crear y modificar dashboards con la [CLI](/docs/ai/cli/) o el [servidor MCP](/docs/ai/mcp/) (`apply_dashboard`).
