---
sourceHash: a274091ee7b2bfdbfceb2da33078ae82f0f5ecd4
title: LLM y agentes
ogTitle: Investiga conversaciones de agentes, costos y señales
---

{#LLM-and-Agents}
# LLM y agentes

Abre **LLM & Agents** para inspeccionar las llamadas al modelo y el uso de herramientas a lo largo de una conversación de un agente. monoscope agrupa la telemetría GenAI compatible en conversaciones y muestra transcripciones, costo, tokens y señales de fallo.

Primero, [instrumenta tu aplicación](/docs/sdks/llm-observability/). La guía de configuración cubre los frameworks compatibles, los identificadores de conversación y las opciones de captura de contenido.

{#Find-a-Conversation}
## Encuentra una conversación

La pestaña **Conversations** muestra los agentes, modelos, tiempos, uso de tokens, costo y señales de cada conversación. Selecciona un rango de tiempo y filtra por **Agent**, **Model** o **Signal**. Usa el campo de búsqueda para acotar la lista.

Los spans con un identificador de conversación compartido van juntos. Sin identificador de conversación, el trace de un agente aparece como una conversación propia. Mantén los identificadores estables entre turnos.

Una conversación sin el texto del prompt capturado puede usar como título su primera llamada a herramienta o el nombre del agente. Una conversación sin título no significa necesariamente que falte telemetría.

{#Inspect-a-Conversation}
## Inspecciona una conversación

Abre una fila para leer la transcripción y la línea de tiempo. El detalle muestra:

- **Cost:** el total de las llamadas al modelo con precio, con el número de llamadas sin precio.
- **Tokens:** los conteos de entrada, salida y caché disponibles.
- **Model calls:** el número de llamadas de inferencia y su latencia.
- **Tool calls:** el uso de herramientas, su duración y sus fallos.
- **Signals:** el comportamiento detectado o evaluado, con su explicación.

Usa **Open trace** para inspeccionar los spans relacionados de HTTP, base de datos y colas. Usa **Spans in Explorer** para la telemetría subyacente. **Ask AI** inicia una investigación con la conversación como contexto.

{#Read-Cost-and-Token-Totals}
## Lee los totales de costo y tokens

El costo reportado por el SDK tiene prioridad. Si no lo hay, monoscope puede estimar el costo a partir del precio del modelo y el uso de tokens registrado, incluidos los conteos de caché disponibles.

Una llamada sin precio no tiene un costo reportado ni estimado utilizable. Un total parcial no equivale a la factura completa del proveedor. Comprueba que la instrumentación registra los campos de modelo y de uso antes de comparar costos.

Para un gráfico por servicios o modelos, abre **LLM calls** o usa el [lenguaje de consultas](/docs/dashboard/dashboard-pages/query-language/). Por ejemplo:

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

Esta consulta cuenta solo las llamadas con un atributo de costo. Mantén el rango de tiempo coherente con la lista de conversaciones.

{#Built-in-Signals}
## Señales integradas

La pestaña **Signals** incluye estas comprobaciones integradas:

| Señal | Qué indica |
|---|---|
| **Tool error** | Una llamada a herramienta fallida. |
| **Model error** | Una llamada al modelo fallida. |
| **Truncated** | Una respuesta se detuvo en el límite de tokens de salida. |
| **Filtered** | Una respuesta se detuvo por el filtrado de contenido. |
| **Repeated tool call** | La misma herramienta se ejecutó con los mismos argumentos al menos tres veces. |
| **Context ≥80%** | Una llamada usó al menos el 80% de la ventana de contexto del modelo. |

Haz clic en una señal para abrir las conversaciones que coinciden. Lee las llamadas una a una antes de decidir si el comportamiento necesita un cambio. Las llamadas repetidas pueden ser intencionales, y el truncamiento puede depender del límite de salida solicitado.

{#Create-a-Custom-Signal}
## Crea una señal personalizada

Usa una señal personalizada para comportamientos que requieren interpretación, como un usuario que repite una petición después de una respuesta incorrecta.

1. Abre **Signals** y despliega **New signal**.
2. Escribe un **Name**.
3. Describe **What to look for** en términos observables.
4. Haz clic en **Create and judge today's conversations**.
5. Lee las conversaciones que coinciden y los motivos del evaluador.

Por ejemplo:

```text
The user says the answer is wrong, repeats the same request after a failed response,
or abandons the task after the agent fails to complete it.
```

La tabla muestra **Matched**, **Match rate** y **Judged**. La tasa de coincidencia usa las conversaciones evaluadas como denominador. No implica que se hayan evaluado todas las conversaciones históricas.

Usa **Judge new conversations now** para pedir otra evaluación. Las evaluaciones personalizadas dependen del contenido capturado y de la interpretación del modelo. Revisa sus motivos antes de actuar sobre el resultado.

{#Group-Conversations-by-Topic}
## Agrupa conversaciones por tema

La pestaña **Topics** agrupa peticiones iniciales similares. Abre un tema para inspeccionar sus conversaciones y comparar sus errores, tokens y costo.

Un tema agrupa peticiones relacionadas. No demuestra que todas las conversaciones tengan el mismo resultado o la misma causa raíz.

{#Missing-Content-or-Calls}
## Falta contenido o faltan llamadas

- Si no aparecen conversaciones, amplía el rango de tiempo y revisa los filtros de servicio.
- Si aparecen llamadas sin transcripción, activa la opción de captura de contenido de la instrumentación donde esté disponible.
- Si los turnos se dividen en conversaciones separadas, revisa el identificador de conversación de cada span.
- Si falta el costo, revisa los nombres de los modelos, el uso de tokens y los atributos de costo reportados.

Consulta [Instrumentación de LLM](/docs/sdks/llm-observability/) y [solución de problemas de integración](/docs/sdks/troubleshooting/) para los detalles de configuración.
