---
sourceHash: 7e6641a4eda2b2788a3b877ea58cc694e0cdea75
title: Métricas y Service Map
ogTitle: Explorador de métricas y Service Map
---

{#Metrics-and-Service-Map}
# Métricas y Service Map

Las pestañas **Metrics** y **Service Map** están en el [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/). Metrics muestra cada métrica que recibe tu proyecto. Service Map muestra qué servicios llaman a cuáles, con la tasa de errores, la latencia y el tráfico de cada uno.

{#Metrics}
## Métricas

```=html
{% render "docs/components/shot", name: "metrics", alt: "El explorador de métricas con un gráfico por métrica, agrupado por nombre de métrica" %}
```

Las métricas vienen de los SDK de OpenTelemetry y del OpenTelemetry Collector, o de tus endpoints de Prometheus. Para hacer scraping de un endpoint de Prometheus, consulta [Prometheus](/docs/dashboard/settings-pages/prometheus/).

La página muestra un gráfico por cada métrica que envió datos en los últimos 7 días. Para encontrar una métrica:

- Escribe parte de su nombre en **Search metrics**.
- Selecciona un servicio en **All Services**.
- Selecciona un prefijo, como `http` o `k8s`, en **All metric groups**.

Cambia **Metric view** entre **Charts** y **Table**. Usa **Group by** debajo de un gráfico para dividirlo en una serie por cada valor de un atributo.

Haz clic en una métrica para abrir sus detalles:

- **Dimensions**: los atributos de la métrica. Selecciona uno para dividir el gráfico.
- **Exemplars**: traces en los que la métrica registró un punto de datos, los más lentos primero.
- **Related metrics**: métricas con un nombre similar o las mismas dimensiones.

Para graficar una métrica en un dashboard o crear una alerta sobre ella, escribe una consulta sobre la fuente `metrics`. Usa `rate()` o `increase()` para counters y `last()` para gauges:

```kql
metrics | where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route
```

Consulta [Funciones para counters y gauges](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

{#Service-Map}
## Service Map

El service map dibuja tus servicios de izquierda a derecha en la dirección en que fluyen las solicitudes. monoscope lo construye a partir de tus traces, así que no necesita configuración.

- Cada nodo muestra la tasa de errores, la latencia y las solicitudes por segundo de un servicio.
- Un **Instrumented service** envía su propia telemetría. Una **Uninstrumented dependency**, como una base de datos o una API de terceros, solo se ve en los spans de los servicios que la llaman.
- Los colores marcan los servicios con **Elevated errors (1%+)** y **Failing (5%+)**.

Usa **Filter services** y el selector **Env** para mostrar parte del mapa.
