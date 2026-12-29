---
sourceHash: b165a7063f0cbc8b9f758d5e44660b3a04006a12
title: LLM y agentes
ogTitle: Observa conversaciones de agentes, prueba cambios y gestiona prompts
---

{#LLM-and-Agents}
# LLM y agentes

Abre **LLM & Agents** para inspeccionar las llamadas al modelo y el uso de herramientas a lo largo de una conversación de un agente. monoscope agrupa la telemetría GenAI compatible en conversaciones y muestra transcripciones, costo, tokens y lo que salió mal.

Primero, [instrumenta tu aplicación](/docs/sdks/llm-observability/). La guía de configuración cubre los frameworks compatibles, los identificadores de conversación y las opciones de captura de contenido.

{#How-the-Features-Fit-Together}
## Cómo encajan las funciones

Este ejemplo sigue una respuesta equivocada desde la conversación de un cliente hasta su corrección:

```=html
{% render "docs/components/llm-loop" %}
```

La página tiene una pestaña para cada cosa en la que trabajas:

| Cuando preguntas | Abre |
|---|---|
| ¿Qué dijo e hizo el agente, y cuánto costó? | [**Conversations**](#Find-a-Conversation) |
| ¿Qué es lo que más pide la gente? | **Conversations**, después [**By topic**](#Group-Conversations-by-Topic) |
| ¿Dónde se equivocó, y qué tan buenas son las respuestas? | [**Evals**](#Check-Conversations-with-Evals) |
| ¿Qué preguntas debe responder bien el agente siempre? | [**Datasets**](#Save-Test-Cases-in-a-Dataset) |
| ¿Mi cambio es mejor que lo que tenemos en producción? | **Datasets**, después [**Experiments**](#Compare-Changes-with-an-Experiment) |
| ¿Qué prompt está activo, y cómo le va? | [**Prompts**](#Version-Your-Prompts) |

**Los evals y los experimentos son comprobaciones distintas.** Un eval revisa conversaciones que ya ocurrieron, con clientes reales. Un experimento ejecuta tus casos de prueba guardados sobre una versión nueva antes de que la vea cualquier cliente.

{#Find-a-Conversation}
## Encuentra una conversación

```=html
{% render "docs/components/shot", name: "llm-conversations", alt: "La pestaña Conversations con los totales, gráficos de costo, filtros y los evals que marcaron cada conversación" %}
```

La pestaña **Conversations** muestra los agentes, modelos, tiempos, uso de tokens, costo y los evals que marcaron cada conversación. Selecciona un rango de tiempo y filtra por **Agent**, **Model** o **Flag**. Usa el campo de búsqueda para acotar la lista.

Los spans con un identificador de conversación compartido van juntos. Sin identificador de conversación, el trace de un agente aparece como una conversación propia. Mantén los identificadores estables entre turnos.

Una conversación sin el texto del prompt capturado puede usar como título su primera llamada a herramienta o el nombre del agente. Una conversación sin título no significa necesariamente que falte telemetría.

{#Group-Conversations-by-Topic}
### Agrupa conversaciones por tema

Cambia **Conversations** a **By topic** para agrupar peticiones iniciales similares. Abre un tema para ver sus conversaciones y comparar sus errores, tokens y costo.

Un tema agrupa peticiones relacionadas. No demuestra que todas las conversaciones tengan el mismo resultado o la misma causa raíz.

{#Inspect-a-Conversation}
## Inspecciona una conversación

```=html
{% render "docs/components/shot", name: "llm-conversation", alt: "Una conversación con su línea de tiempo de llamadas al modelo y a herramientas, y el costo de cada paso" %}
```

Abre una fila para leer la transcripción y la línea de tiempo. El detalle muestra:

- **Cost:** el total de las llamadas al modelo con precio, con el número de llamadas sin precio.
- **Tokens:** los conteos de entrada, salida y caché disponibles.
- **Model calls:** el número de llamadas de inferencia y su latencia.
- **Tool calls:** el uso de herramientas, su duración y sus fallos.
- **Evals:** qué marcó la conversación y por qué, y todos los demás resultados.

Usa **Open trace** para inspeccionar los spans relacionados de HTTP, base de datos y colas. Usa **Spans in Explorer** para la telemetría subyacente. **Ask AI** inicia una investigación con la conversación como contexto.

{#Read-Cost-and-Token-Totals}
## Lee los totales de costo y tokens

El costo reportado por el SDK tiene prioridad. Si no lo hay, monoscope puede estimar el costo a partir del precio del modelo y el uso de tokens registrado, incluidos los conteos de caché disponibles.

Una llamada sin precio no tiene un costo reportado ni estimado utilizable. Un total parcial no equivale a la factura completa del proveedor. Comprueba que la instrumentación registra los campos de modelo y de uso antes de comparar costos.

Para un gráfico por servicios o modelos, haz clic en **LLM calls** o **Dashboard** en la parte superior de la página, o usa el [lenguaje de consultas](/docs/dashboard/dashboard-pages/query-language/). Por ejemplo:

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

Esta consulta cuenta solo las llamadas con un atributo de costo. Mantén el rango de tiempo coherente con la lista de conversaciones.

{#Check-Conversations-with-Evals}
## Revisa conversaciones con evals

Un eval es una pregunta que se hace a cada conversación. "¿Falló una herramienta?" es un eval. También lo es "¿La respuesta siguió nuestra política de reembolsos?"

```=html
{% render "docs/components/shot", name: "llm-evals", alt: "La pestaña Evals con la tasa de aprobación, las conversaciones marcadas y el número de resultados de cada eval" %}
```

Un eval puede aprobar, fallar, o dar un número o una etiqueta. Un eval fallido **marca** su conversación. Haz clic en un eval para abrir las conversaciones que marcó. Un número o una etiqueta nunca marca una conversación, porque solo tú sabes qué valores son buenos.

La etiqueta junto a cada nombre muestra quién responde la pregunta:

| Origen | Úsalo para |
|---|---|
| **Built-in** | Fallos técnicos. Estos evals están siempre activos. |
| **Model** | Comportamiento que requiere criterio. Tú lo describes, y un modelo revisa cada conversación. |
| **Code** | Comprobaciones que tu propio código ya hace. |
| **People** | Tu propia opinión, con **Good** o **Bad**. |

{#Built-in-Evals}
### Evals integrados

| Eval | Marca una conversación cuando |
|---|---|
| **Tool error** | Falló una llamada a herramienta. |
| **Model error** | Falló una llamada al modelo. |
| **Truncated** | Una respuesta se detuvo en el límite de tokens de salida. |
| **Filtered** | Un filtro de contenido rechazó o cortó una respuesta. |
| **Repeated tool call** | La misma herramienta se ejecutó con los mismos argumentos al menos tres veces. |
| **Context ≥80%** | Una llamada usó al menos el 80% de la ventana de contexto del modelo. |

Lee las llamadas una a una antes de cambiar nada. Las llamadas repetidas pueden ser intencionales, y el truncamiento puede depender del límite de salida solicitado.

{#Describe-an-Eval-for-a-Model}
### Describe un eval para un modelo

1. Abre **Evals** y despliega **New eval**.
2. Elige un ejemplo, o escribe un **Name** y una descripción propia.
3. Elige cuándo marcar una conversación:
   - **Happens** es para un problema, como "El usuario repite una petición, dice que la respuesta es incorrecta o se rinde."
   - **Is not true** es para un requisito, como "La respuesta sigue nuestra política de reembolsos."
4. Haz clic en **Create eval**.

monoscope revisa primero las conversaciones de hoy y después las nuevas cada hora. Para revisar antes, haz clic en **Run now**. Cada conversación se revisa una sola vez, cuando lleva 10 minutos sin actividad, para que el agente tenga tiempo de terminar. Cuando el modelo no está seguro, la conversación no se marca.

Cada resultado de un modelo, de tu código o de una persona cuenta como un evento de tu plan. Los evals integrados no.

Un modelo solo puede leer lo que captura tu instrumentación. Abre algunas conversaciones marcadas y comprueba que estás de acuerdo con el resultado.

{#Rate-a-Conversation-Yourself}
### Califica una conversación tú mismo

Abre una conversación y pulsa **Good** o **Bad**. Puedes añadir el motivo. Si la calificas de nuevo, la nueva calificación reemplaza la anterior.

{#Send-Results-from-Your-Own-Code}
### Envía resultados desde tu propio código

Envía un evento de log de OpenTelemetry llamado `gen_ai.evaluation.result` con estos atributos:

| Atributo | Valor |
|---|---|
| `gen_ai.evaluation.name` | El nombre del eval. |
| `gen_ai.evaluation.score.label` | `pass` o `fail`, o una categoría propia. |
| `gen_ai.evaluation.score.value` | Un número, si el eval da uno. |
| `gen_ai.evaluation.explanation` | El motivo, que se muestra con el resultado. |
| `gen_ai.conversation.id` | La conversación a la que pertenece. |

{#Get-an-Alert-When-an-Eval-Fails}
### Recibe una alerta cuando falla un eval

1. Abre **Evals** y haz clic en un eval para ver las conversaciones que marcó.
2. Haz clic en **Create alert**. La consulta ya viene completa.
3. Elige a quién notificar y guarda el monitor.

Hay alertas para los evals de un modelo, de tu código o de personas. Los evals **Tool error** y **Model error** también tienen una. Los demás evals integrados no tienen alerta. Consulta [Monitors](/docs/dashboard/dashboard-pages/monitors/) para ver las opciones de alerta.

{#Save-Test-Cases-in-a-Dataset}
## Guarda casos de prueba en un dataset

Un dataset es una lista de preguntas con las respuestas que esperas. Empieza uno a partir de conversaciones reales, sobre todo las que salieron mal.

1. Abre una conversación y despliega **Save as test case**.
2. Revisa la pregunta y corrige la respuesta esperada.
3. Elige un dataset, o ponle nombre a uno nuevo, y guarda.

```=html
{% render "docs/components/shot", name: "llm-dataset", alt: "El dataset refund-policy con seis preguntas y respuestas esperadas, y dos experimentos que aprobaron el 67% y el 100% de ellas" %}
```

La pestaña **Datasets** muestra el último resultado de cada dataset y el cambio respecto a la ejecución anterior. También muestra un dataset que existe solo en tu código, si lo ejecutaste en los últimos 30 días.

Un dataset guarda hasta 1.000 casos. Guardar la misma pregunta otra vez reemplaza su respuesta esperada. Tu código puede leer los casos desde la [API](/docs/api-reference/), o puedes hacer clic en **Download JSON**.

{#Compare-Changes-with-an-Experiment}
## Compara cambios con un experimento

Un experimento es una ejecución de un dataset a través de tu agente. Ejecuta uno antes de cambiar un prompt, un modelo o una herramienta.

1. Abre el dataset y despliega **Test your agent**.
2. Copia el comando de **Command line**. Prueba un agente escrito en cualquier lenguaje, en una URL o como comando, y con `--judge` un modelo revisa cada respuesta. Consulta [todas las opciones](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset).
3. Para cambiar cómo funciona la prueba, copia en su lugar el script de **Python** o **TypeScript**, o elige **Other language** y pega el prompt en tu asistente de código. Llama a tu agente en `my_agent` e indica en `passes` cuándo una respuesta es correcta. El script necesita una API key de **Full access**, porque lee el dataset y envía el resultado.
4. Ejecútalo y abre el resultado desde el dataset, o cambia **Datasets** a **Experiments** para ver todas las ejecuciones.

Las respuestas esperadas suelen describir una respuesta correcta, como "Da un costo de envío", así que comparar por coincidencia exacta hace fallar respuestas buenas. Comprueba lo que importa, o pregúntale a un modelo.

```=html
{% render "docs/components/shot", name: "llm-experiment", alt: "Un experimento con prompt v3 comparado con prompt v2: dos casos mejoraron y la comprobación de la política subió del 67% al 100%" %}
```

monoscope compara la ejecución con la anterior del mismo dataset. Los casos que empeoraron aparecen primero. Para comparar con otra ejecución, usa **Compare with**. Un cambio en un número se muestra como una diferencia, porque un número más alto no siempre es mejor.

Tu código ejecuta el experimento y envía el resultado como spans de OpenTelemetry, así que funciona con cualquier lenguaje o biblioteca de evaluación:

| Span | Atributos |
|---|---|
| La ejecución | `gen_ai.operation.name` con el valor `experiment`, `name`, `dataset_name`, `n_cases`, `assertion_pass_rate` |
| Cada caso, como span hijo | `case_name`, `inputs`, `expected_output`, `output`, `assertions` |

`assertions` es JSON, como `{"follows policy": {"value": true}}`.

{#Version-Your-Prompts}
## Versiona tus prompts

Guarda un prompt en monoscope para cambiarlo sin hacer deploy y ver cómo rinde cada versión.

1. Abre **Prompts** y crea un prompt. Su primera versión queda activa.
2. Guarda cada cambio como una versión nueva. Una versión guardada nunca cambia.
3. Haz clic en **Make live** cuando una versión esté lista. Para volver atrás, activa de nuevo la versión anterior.

```=html
{% render "docs/components/shot", name: "llm-prompt", alt: "El prompt support-agent con la versión 2 activa, y las llamadas, la latencia, el costo y los fallos de cada versión" %}
```

Despliega **Use it in your code** para ver la solicitud que obtiene la versión activa. Tu aplicación completa las variables.

Para ver las llamadas, la latencia, el costo y los fallos de cada versión, define `gen_ai.prompt.name` y `gen_ai.prompt.version` en los spans de tus llamadas al modelo.

{#Missing-Content-or-Calls}
## Falta contenido o faltan llamadas

- Si no aparecen conversaciones, amplía el rango de tiempo y revisa los filtros de servicio.
- Si aparecen llamadas sin transcripción, activa la opción de captura de contenido de la instrumentación donde esté disponible.
- Si los turnos se dividen en conversaciones separadas, revisa el identificador de conversación de cada span.
- Si falta el costo, revisa los nombres de los modelos, el uso de tokens y los atributos de costo reportados.

Consulta [Instrumentación de LLM](/docs/sdks/llm-observability/) y [solución de problemas de integración](/docs/sdks/troubleshooting/) para los detalles de configuración.
