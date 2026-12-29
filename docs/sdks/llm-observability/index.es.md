---
sourceHash: a85a2765e56d976d8c46ef8fb7beb9c23602865d
title: Observabilidad de LLM y agentes
ogTitle: Observabilidad de LLM y agentes de IA con OpenTelemetry - monoscope
---

{#LLM-Agent-Observability}
# Observabilidad de LLM y agentes

monoscope muestra cada conversación de tus agentes: qué preguntó el usuario, cada llamada al modelo y a herramientas en orden, los tokens y el costo de cada paso, y los errores, bucles y respuestas truncadas por el camino. Los spans HTTP, de base de datos y de colas de la misma solicitud aparecen junto a las llamadas al modelo en un solo trace.

Lee OpenTelemetry estándar. Envía spans desde cualquiera de los SDK o frameworks de abajo, en cualquiera de sus dialectos de atributos, y monoscope los mapea a las [convenciones GenAI de OpenTelemetry](https://opentelemetry.io/docs/specs/semconv/gen-ai/) cuando llegan.

```=html
<hr>
```

Cuando lleguen los datos, usa la [guía del producto de LLM y agentes](/docs/dashboard/dashboard-pages/llm-agents/) para investigar conversaciones, temas y evals.

{#What-you-get}
## Qué obtienes

- **Conversaciones.** Los spans que comparten `gen_ai.conversation.id` (o `session.id`) forman una conversación. Un trace que ejecutó un agente pero no lleva id es una conversación por sí solo.
- **Transcripción y línea de tiempo.** Cada mensaje aparece una vez, con el modelo, la latencia, los tokens y el costo de la llamada que lo generó. Las llamadas a herramientas muestran sus argumentos, su resultado y su duración.
- **Costo.** Las llamadas al modelo con precio llevan `gen_ai.usage.cost` en dólares estadounidenses. Las llamadas sin datos de precio o de uso aprovechables quedan sin precio. Si tu SDK o tu gateway reportan un costo, se usa ese. Si no, monoscope lo estima a partir del precio publicado del modelo, incluidas las tarifas de lectura y escritura de caché. Como el costo es un atributo, puedes graficarlo, crear alertas sobre él y agruparlo por cualquier campo en [KQL](/docs/dashboard/dashboard-pages/query-language/).
- **Evals.** En cada conversación se buscan errores de herramientas, errores del modelo, respuestas truncadas, rechazos por filtro de contenido, llamadas idénticas repetidas a una herramienta y llamadas que usaron al menos el 80% de la ventana de contexto del modelo.
- **Ask AI.** Con un clic le pasas la conversación al asistente de monoscope, que explica qué pasó y por qué.
- **Dashboard.** Un dashboard ya preparado grafica el costo, los tokens, las llamadas, la latencia y los errores de herramientas por modelo, agente y servicio.

{#Connect-monoscope}
## Conecta monoscope

Todas las integraciones de abajo envían OTLP a monoscope con los mismos cuatro ajustes:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="your-agent"
```

gRPC también funciona en el mismo endpoint: define `OTEL_EXPORTER_OTLP_PROTOCOL="grpc"`. Para enviar la key como header, define `OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"`.

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p><b>Los prompts y las respuestas son opcionales.</b> La mayoría de las instrumentaciones registran el número de tokens pero no el texto de los mensajes hasta que activas la captura de contenido. Sin ella sigues teniendo costo, latencia, modelos y herramientas, pero la transcripción queda vacía. Cada sección de abajo indica qué opción activar.</p>
</div>
```

{#Group-calls-into-conversations}
## Agrupa las llamadas en conversaciones

Define un id de conversación estable en tus spans. Sirve cualquiera de estos:

| Atributo | Lo define |
|---|---|
| `gen_ai.conversation.id` | Convenciones GenAI de OpenTelemetry |
| `session.id` | OpenInference, Claude Code |
| `traceloop.association.properties.session_id` | OpenLLMetry `Traceloop.set_association_properties` |
| `ai.telemetry.metadata.sessionId` | Vercel AI SDK `experimental_telemetry.metadata` |
| `langfuse.session.id` | SDK de Langfuse |

{#Python}
## Python

{#OpenTelemetry-GenAI-instrumentations}
### Instrumentaciones GenAI de OpenTelemetry

Las instrumentaciones oficiales emiten directamente las convenciones GenAI.

```sh
pip install opentelemetry-distro opentelemetry-exporter-otlp opentelemetry-instrumentation-openai-v2
export OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
opentelemetry-instrument python app.py
```

Estos spans llevan el modelo, los tokens, el costo y las llamadas a herramientas. Las versiones actuales registran el texto del prompt y de la respuesta solo como eventos de log, no en el span, así que la transcripción queda vacía. Para tener transcripciones, usa OpenLLMetry u OpenInference (más abajo), que registran el contenido de los mensajes en el span.

Las instrumentaciones para Anthropic, Google GenAI, Vertex AI y LangChain siguen el mismo patrón en [opentelemetry-python-contrib](https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation-genai).

{#OpenLLMetry-LangChain-LangGraph-CrewAI-LlamaIndex-Bedrock-Vertex-AI-Azure-OpenAI-and-more}
### OpenLLMetry (LangChain, LangGraph, CrewAI, LlamaIndex, Bedrock, Vertex AI, Azure OpenAI y más)

[OpenLLMetry](https://github.com/traceloop/openllmetry) instrumenta los SDK de modelos y los frameworks de agentes con una sola llamada.

```sh
pip install traceloop-sdk
export TRACELOOP_BASE_URL="https://otel.monoscopehq.com"
export TRACELOOP_HEADERS="x-api-key=YOUR_API_KEY"
```

```python
from traceloop.sdk import Traceloop

Traceloop.init(app_name="your-agent")
Traceloop.set_association_properties({"session_id": conversation_id, "user_id": user_id})
```

Los prompts y las respuestas se registran de forma predeterminada. Define `TRACELOOP_TRACE_CONTENT=false` para desactivarlos.

{#OpenInference-LangChain-LlamaIndex-DSPy-CrewAI-Agno-Google-ADK-OpenAI-Agents-SDK-smolagents}
### OpenInference (LangChain, LlamaIndex, DSPy, CrewAI, Agno, Google ADK, OpenAI Agents SDK, smolagents)

[OpenInference](https://github.com/Arize-ai/openinference) tiene un instrumentor por framework. Instala el que uses y apunta el SDK de OpenTelemetry a monoscope.

```sh
pip install opentelemetry-sdk opentelemetry-exporter-otlp openinference-instrumentation-openai-agents
```

```python
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from openinference.instrumentation.openai_agents import OpenAIAgentsInstrumentor

provider = TracerProvider()
provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))  # reads the OTEL_* variables above
trace.set_tracer_provider(provider)
OpenAIAgentsInstrumentor().instrument(tracer_provider=provider)
```

Cambia el paquete y el instrumentor por los de tu framework, por ejemplo `openinference-instrumentation-langchain` con `LangChainInstrumentor`, `openinference-instrumentation-dspy` con `DSPyInstrumentor`, `openinference-instrumentation-agno` con `AgnoInstrumentor`, o `openinference-instrumentation-google-adk` con `GoogleADKInstrumentor`. Envuelve una conversación en `using_session(conversation_id)` de `openinference.instrumentation` para agruparla.

{#Pydantic-AI}
### Pydantic AI

Pydantic AI emite las convenciones GenAI a través de la configuración de OpenTelemetry de Logfire. Envíalo a monoscope en lugar de a Logfire:

```python
import logfire

logfire.configure(send_to_logfire=False)  # exports to OTEL_EXPORTER_OTLP_ENDPOINT
logfire.instrument_pydantic_ai()
```

{#Strands-Agents}
### Strands Agents

```python
from strands.telemetry import StrandsTelemetry

StrandsTelemetry().setup_otlp_exporter()  # reads the OTEL_* variables above
```

{#TypeScript-and-JavaScript}
## TypeScript y JavaScript

{#Vercel-AI-SDK}
### Vercel AI SDK

Registra OpenTelemetry (por ejemplo, con `@vercel/otel` en `instrumentation.ts`) usando las variables de arriba, y luego activa la telemetría en cada llamada:

```ts
const result = await generateText({
  model: openai('gpt-4o'),
  prompt,
  experimental_telemetry: {
    isEnabled: true,
    functionId: 'support-agent',
    metadata: { sessionId: conversationId, userId },
  },
});
```

Las entradas y salidas se registran de forma predeterminada. Define `recordInputs: false` o `recordOutputs: false` para omitirlas.

{#OpenLLMetry-for-Nodejs-OpenAI-Anthropic-LangChainjs-LlamaIndexTS-Bedrock-Vertex-AI}
### OpenLLMetry para Node.js (OpenAI, Anthropic, LangChain.js, LlamaIndex.TS, Bedrock, Vertex AI)

```sh
npm install @traceloop/node-server-sdk
```

```ts
import * as traceloop from '@traceloop/node-server-sdk';

traceloop.initialize({
  appName: 'your-agent',
  baseUrl: 'https://otel.monoscopehq.com',
  headers: { 'x-api-key': process.env.MONOSCOPE_API_KEY },
});
```

{#Mastra-and-other-OpenTelemetry-native-frameworks}
### Mastra y otros frameworks nativos de OpenTelemetry

Con Mastra, el OpenAI Agents SDK para JavaScript y otros frameworks que exportan OpenTelemetry, solo tienes que apuntar su exporter OTLP a monoscope con las variables de arriba.

{#Go-Rust-Java-NET-and-other-languages}
## Go, Rust, Java, .NET y otros lenguajes

Envuelve cada llamada al modelo en un span con los atributos GenAI usando el [SDK de OpenTelemetry](/docs/sdks/opentelemetry/) de tu lenguaje. monoscope solo necesita la operación, el modelo y el número de tokens para ponerle precio a una llamada:

| Atributo | Ejemplo |
|---|---|
| `gen_ai.operation.name` | `chat`, `execute_tool`, `invoke_agent`, `embeddings` |
| `gen_ai.provider.name` | `openai`, `anthropic`, `aws.bedrock`, `gcp.vertex_ai` |
| `gen_ai.request.model` | `gpt-4o`, `claude-sonnet-4-5` |
| `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens` | `1200`, `340` |
| `gen_ai.usage.cache_read.input_tokens` | `800` |
| `gen_ai.conversation.id` | `conv_8f2a` |
| `gen_ai.input.messages`, `gen_ai.output.messages` | JSON, en el formato de mensajes de las convenciones |
| `gen_ai.tool.name`, `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` | en los spans `execute_tool` |

{#Claude-Code}
## Claude Code

Claude Code exporta logs y métricas de OpenTelemetry. Cada solicitud a la API, resultado de herramienta y prompt se convierte en un evento en monoscope, con su modelo, sus tokens y su costo.

```sh
export CLAUDE_CODE_ENABLE_TELEMETRY=1
export OTEL_LOGS_EXPORTER=otlp
export OTEL_METRICS_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=grpc
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_LOG_USER_PROMPTS=1   # optional: record prompt text
```

Cada sesión de Claude Code es una conversación, identificada por `session.id`.

{#MCP-servers-and-clients}
## Servidores y clientes MCP

Los spans con los atributos MCP de OpenTelemetry (`mcp.method.name`, `mcp.session.id`) aparecen junto a las llamadas a herramientas que atienden. Si tu framework de agentes ya registra la llamada a la herramienta, los atributos MCP van en ese span `execute_tool`. El paquete `openinference-instrumentation-mcp` de OpenInference propaga el contexto del trace a través del límite de MCP, así que los spans del cliente y del servidor se unen en un solo trace.

{#Any-other-source-OTLP-over-HTTP}
## Cualquier otra fuente: OTLP sobre HTTP

Una sola llamada al modelo, enviada con `curl`:

```sh
curl -X POST https://otel.monoscopehq.com/v1/traces \
  -H 'Content-Type: application/json' -H 'x-api-key: YOUR_API_KEY' \
  -d '{"resourceSpans":[{"resource":{"attributes":[{"key":"service.name","value":{"stringValue":"my-agent"}}]},
       "scopeSpans":[{"spans":[{"traceId":"5b8efff798038103d269b633813fc60c","spanId":"eee19b7ec3c1b174",
         "name":"chat gpt-4o","kind":3,"startTimeUnixNano":"1763251200000000000","endTimeUnixNano":"1763251201200000000",
         "attributes":[
           {"key":"gen_ai.operation.name","value":{"stringValue":"chat"}},
           {"key":"gen_ai.request.model","value":{"stringValue":"gpt-4o"}},
           {"key":"gen_ai.usage.input_tokens","value":{"intValue":"1200"}},
           {"key":"gen_ai.usage.output_tokens","value":{"intValue":"340"}},
           {"key":"gen_ai.conversation.id","value":{"stringValue":"conv_8f2a"}}]}]}]}]}'
```

{#Send-eval-results-from-code}
## Envía resultados de evals desde el código

Si tu código ya revisa sus respuestas, envía cada resultado como un evento de log de OpenTelemetry. Aparece en la pestaña **Evals** y en la conversación que nombra:

```sh
curl -X POST https://otel.monoscopehq.com/v1/logs \
  -H 'Content-Type: application/json' -H 'x-api-key: YOUR_API_KEY' \
  -d '{"resourceLogs":[{"resource":{"attributes":[{"key":"service.name","value":{"stringValue":"my-agent"}}]},
       "scopeLogs":[{"logRecords":[{"timeUnixNano":"'"$(date +%s)"'000000000","eventName":"gen_ai.evaluation.result",
         "attributes":[
           {"key":"gen_ai.evaluation.name","value":{"stringValue":"follows refund policy"}},
           {"key":"gen_ai.evaluation.score.label","value":{"stringValue":"fail"}},
           {"key":"gen_ai.evaluation.explanation","value":{"stringValue":"Promised a refund after 30 days"}},
           {"key":"gen_ai.conversation.id","value":{"stringValue":"conv_8f2a"}}]}]}]}]}'
```

La [guía del producto](/docs/dashboard/dashboard-pages/llm-agents/#Send-Results-from-Your-Own-Code) muestra todos los atributos.

{#Read-datasets-and-prompts-from-code}
## Lee datasets y prompts desde el código

Las dos solicitudes necesitan una API key con scope `read` o `full`. Una key `ingest` puede enviar telemetría, pero no puede leer datasets ni prompts.

{% raw %}
```python
import os, httpx

api = httpx.Client(
    base_url="https://app.monoscope.tech/api/v1",
    headers={"Authorization": f"Bearer {os.environ['MONOSCOPE_API_KEY']}"},
)

cases = api.get("/llm_datasets/refund-policy").raise_for_status().json()["cases"]
prompt = api.get("/llm_prompts/support-agent").raise_for_status().json()  # the live version
system = prompt["template"].replace("{{company}}", "Acme")
```
{% endraw %}

- Añade `?version=3` a la solicitud del prompt para obtener una versión concreta.
- Guarda el último prompt que obtuviste, para que tu aplicación siga funcionando si una solicitud falla.
- Para ejecutar un dataset, ábrelo y despliega **Test your agent**, o usa [`monoscope llm-datasets run`](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset). Las dos opciones registran el experimento.

{#Supported-dialects}
## Dialectos compatibles

monoscope lee estas familias de atributos y las mapea a las convenciones GenAI. Los atributos originales se quedan en el span.

| Fuente | Se reconoce por |
|---|---|
| Convenciones GenAI de OpenTelemetry (nombres actuales y obsoletos) | `gen_ai.*` |
| OpenInference | `openinference.span.kind`, `llm.*`, `input.value`, `output.value` |
| OpenLLMetry / Traceloop | `traceloop.*`, `gen_ai.prompt.N.*`, `gen_ai.completion.N.*` |
| Vercel AI SDK | `ai.*` |
| Langfuse | `langfuse.*` |
| Claude Code | eventos `claude_code.*` |
