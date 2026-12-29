---
sourceHash: 1b302e0e094c751cb39ae9d4d7886be860906c4a
title: Rutinas
ogTitle: Rutinas - Revisiones programadas de tu proyecto con IA
---

{#Routines}
# Rutinas

Una rutina es una revisión con IA que se ejecuta de forma programada. Revisa tu proyecto en busca de un tipo de problema, como errores que volvieron o servicios que dejaron de enviar datos, y publica lo que encuentra. Por defecto, las rutinas son de solo lectura. Abre la vista **Agents** en la barra lateral y haz clic en **Routines**.

```=html
{% render "docs/components/shot", name: "routines", alt: "La página de rutinas con las rutinas instaladas, las ejecuciones recientes y el catálogo de rutinas integradas" %}
```

{#Reports-and-Review-Workflows}
## Informes y flujos de revisión

Los informes semanales y diarios ahora se ejecutan como rutinas de IA. La antigua URL de Reports abre Routines. Usa **Daily operations briefing** o **Weekly reliability review** para resúmenes programados y lee sus resultados en **Recent runs**.

Las revisiones de pull requests usan la rutina **Production impact review** y disparadores específicos de cada repositorio. Consulta [Revisiones de impacto en producción](/docs/ai/impact-reviews/) para la configuración y [Demostraciones](/docs/ai/proofs/) para las comparaciones grabadas.

{#Add-a-Built-in-Routine}
## Agrega una rutina integrada

El catálogo **Built-in routines** tiene rutinas listas para usar en seis categorías. Cada una muestra su programación, su prompt y los datos que usa. Haz clic en **Add routine** para instalar una.

| Categoría | Rutina | Programación predeterminada |
|---|---|---|
| Fiabilidad | Daily operations briefing | Días laborables a las 09:00 |
| | Weekly reliability review | Lunes a las 09:00 |
| | Error regression radar | Cada hora |
| | Slow endpoint watch | Cada hora |
| | Traffic drop watch | Cada 30 minutos |
| | Dependency degradation digest | Cada hora |
| | Weekly SLO review | Lunes a las 09:30 |
| Calidad de la telemetría | Telemetry gap detector | Cada hora |
| | Telemetry quality check | Todos los días a las 10:00 |
| | Trace correlation audit | Lunes a las 10:00 |
| Entrega | New service and endpoint digest | Todos los días a las 10:00 |
| | Deployment regression review | Todos los días a las 14:00 |
| Incidentes | On-call handoff | Días laborables a las 17:00 |
| | Incident follow-up ledger | Todos los días a las 11:00 |
| | Alert quality review | Lunes a las 11:00 |
| Costo | Noisy log sources | Todos los días a las 12:00 |
| | Telemetry cost watch | Todos los días a las 13:00 |
| Seguridad | Authentication failure digest | Cada hora |

Las horas están en la zona horaria del proyecto. Para cambiarla, consulta [Configuración del proyecto](/docs/dashboard/settings-pages/project-settings/).

Algunas rutinas publican un informe en cada ejecución (**Then posts a report every run**). Otras publican solo cuando encuentran algo (**Then reports only when it finds something**), así que una hora tranquila no genera ruido.

{#Create-a-Custom-Routine}
## Crea una rutina personalizada

1. En la vista **Agents**, haz clic en **New routine**.
2. Escribe el prompt. Indica qué revisar y qué reportar, por ejemplo `Find checkout requests that took more than 2 seconds in the last hour, grouped by endpoint.`
3. En **Run every**, selecciona una hora, un día o una semana, o define un **Custom schedule**.
4. Haz clic en **Save routine**.

También puedes convertir una conversación en una rutina. Haz clic en **Schedule** en la parte superior de la conversación, o selecciona **Make daily routine**.

{#Manage-Routines}
## Gestiona las rutinas

Las rutinas instaladas aparecen en la parte superior de la página **Routines**, con su programación y su estado.

- **Pause** detiene la programación. **Resume** la vuelve a iniciar.
- **Send results to Slack** publica cada resultado en Slack. Conecta Slack primero en la página de [Integraciones](/docs/dashboard/settings-pages/integrations/).
- **Delete** elimina la rutina.

**Recent runs** lista cada ejecución con su estado (**Succeeded**, **Failed** o **Timed out**) y su hora. Haz clic en una ejecución para leer el resultado. El uso de IA se mide y se factura a la tarifa de tu proyecto.
