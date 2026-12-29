---
sourceHash: 4aca06c2bc20dca77af8ace3c87612f85ac8994a
title: Traces
---

{#Traces}
# Traces

Un trace muestra una solicitud a medida que recorre tus servicios. Cada paso es un span. La vista del trace muestra cada span con su servicio, su duración y sus errores, para que veas dónde se fue el tiempo y qué llamada falló.

```=html
{% render "docs/components/shot", name: "trace", alt: "Una cascada de trace con spans de varios servicios y el tiempo que tardó cada uno" %}
```

{#Open-a-Trace}
## Abre un trace

- En el [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/), abre un evento y haz clic en **View trace**.
- En un [issue](/docs/dashboard/dashboard-pages/issues/), desplázate hasta la sección **Trace**. Muestra el trace del evento seleccionado.
- Si tienes un ID de trace, búscalo en el Explorer: `context.trace_id == "8c1ddfa3ea9877c6e79cf00c733dcd21"`.

{#Read-the-Trace}
## Lee el trace

La cabecera del trace muestra el rango de tiempo, el número de spans, el número de spans con errores y la duración total. Debajo de la cabecera, **Trace Breakdown** muestra el porcentaje del tiempo de ejecución de cada servicio.

Cuatro vistas muestran los mismos spans de distintas formas:

| Vista | Qué muestra |
|---|---|
| **Waterfall** | Cada span en un eje de tiempo, anidado bajo el span que lo llamó. |
| **Timeline** | Un flame graph de los spans. Una barra más ancha tardó más. |
| **Services** | Una lista de los spans y sus servicios. |
| **Map** | Los servicios de este trace y las llamadas entre ellos. |

Si haces zoom en una parte del trace, haz clic en **Reset Zoom** para volver a verlo entero.

Haz clic en un span para ver sus detalles y atributos.

{#Logs-in-a-Trace}
## Logs en un trace

monoscope une los logs con los spans por ID de trace e ID de span. Si tu librería de logging agrega el contexto del trace a cada línea de log, esos logs aparecen junto al span que los escribió. Si los logs y los spans no se unen, la [rutina](/docs/ai/routines/) **Trace correlation audit** puede encontrar los servicios que no envían el contexto del trace.
