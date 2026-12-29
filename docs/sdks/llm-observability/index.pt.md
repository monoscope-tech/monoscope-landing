---
sourceHash: a85a2765e56d976d8c46ef8fb7beb9c23602865d
title: Observabilidade de LLMs e agentes
ogTitle: Observabilidade de LLMs e agentes de IA com OpenTelemetry - monoscope
---

{#LLM-Agent-Observability}
# Observabilidade de LLMs e agentes

O monoscope mostra cada conversa dos seus agentes: o que o usuário pediu, cada chamada ao modelo e a ferramentas em ordem, os tokens e o custo de cada etapa, e os erros, loops e truncamentos pelo caminho. Os spans de HTTP, banco de dados e fila da mesma requisição ficam ao lado das chamadas ao modelo, em um único trace.

Ele lê OpenTelemetry padrão. Envie spans de qualquer SDK ou framework abaixo, em qualquer um dos dialetos de atributos deles, e o monoscope os mapeia para as [convenções GenAI do OpenTelemetry](https://opentelemetry.io/docs/specs/semconv/gen-ai/) assim que chegam.

```=html
<hr>
```

Quando os dados chegarem, use o [guia do produto LLM e agentes](/docs/dashboard/dashboard-pages/llm-agents/) para investigar conversas, tópicos e evals.

{#What-you-get}
## O que você recebe

- **Conversas.** Spans que compartilham `gen_ai.conversation.id` (ou `session.id`) formam uma conversa. Um trace que executou um agente, mas não tem id, é uma conversa própria.
- **Transcrição e linha do tempo.** Cada mensagem aparece uma vez, com o modelo, a latência, os tokens e o custo da chamada que a gerou. As chamadas a ferramentas mostram os argumentos, o resultado e a duração.
- **Custo.** Chamadas ao modelo com preço conhecido levam `gen_ai.usage.cost` em dólares americanos. Chamadas sem dados utilizáveis de preço ou de uso ficam sem preço. Um custo reportado pelo seu SDK ou gateway tem prioridade. Caso contrário, o monoscope estima o custo a partir do preço publicado do modelo, incluindo as tarifas de leitura e escrita de cache. Como o custo é um atributo, você pode fazer gráficos, criar alertas e agrupar por qualquer campo em [KQL](/docs/dashboard/dashboard-pages/query-language/).
- **Evals.** Cada conversa é verificada em busca de erros de ferramentas, erros do modelo, respostas truncadas, recusas por filtro de conteúdo, chamadas repetidas e idênticas a ferramentas, e chamadas que usaram pelo menos 80% da janela de contexto do modelo.
- **Ask AI.** Um clique entrega a conversa ao assistente do monoscope, que explica o que aconteceu e por quê.
- **Dashboard.** Um dashboard pronto mostra em gráficos o custo, os tokens, as chamadas, a latência e os erros de ferramentas por modelo, agente e serviço.

{#Connect-monoscope}
## Conecte o monoscope

Todas as integrações abaixo enviam OTLP ao monoscope com as mesmas quatro configurações:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="your-agent"
```

gRPC também funciona no mesmo endpoint: defina `OTEL_EXPORTER_OTLP_PROTOCOL="grpc"`. Para enviar a chave como header, defina `OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"`.

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p><b>Prompts e respostas são opt-in.</b> A maioria das instrumentações registra a contagem de tokens, mas não o texto das mensagens, até você ativar a captura de conteúdo. Sem ela, você continua tendo custo, latência, modelos e ferramentas, mas a transcrição fica vazia. Cada seção abaixo indica a opção que ativa a captura.</p>
</div>
```

{#Group-calls-into-conversations}
## Agrupe chamadas em conversas

Defina um id de conversa estável nos seus spans. Qualquer um destes funciona:

| Atributo | Definido por |
|---|---|
| `gen_ai.conversation.id` | Convenções GenAI do OpenTelemetry |
| `session.id` | OpenInference, Claude Code |
| `traceloop.association.properties.session_id` | OpenLLMetry `Traceloop.set_association_properties` |
| `ai.telemetry.metadata.sessionId` | Vercel AI SDK `experimental_telemetry.metadata` |
| `langfuse.session.id` | SDKs do Langfuse |

{#Python}
## Python

{#OpenTelemetry-GenAI-instrumentations}
### Instrumentações GenAI do OpenTelemetry

As instrumentações oficiais emitem diretamente as convenções GenAI.

```sh
pip install opentelemetry-distro opentelemetry-exporter-otlp opentelemetry-instrumentation-openai-v2
export OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
opentelemetry-instrument python app.py
```

Esses spans trazem o modelo, os tokens, o custo e as chamadas a ferramentas. As versões atuais registram o texto do prompt e da resposta apenas como eventos de log, não no span, então a transcrição fica vazia. Para ter transcrições, use OpenLLMetry ou OpenInference, abaixo, que registram o conteúdo das mensagens no span.

As instrumentações para Anthropic, Google GenAI, Vertex AI e LangChain seguem o mesmo padrão no [opentelemetry-python-contrib](https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation-genai).

{#OpenLLMetry-LangChain-LangGraph-CrewAI-LlamaIndex-Bedrock-Vertex-AI-Azure-OpenAI-and-more}
### OpenLLMetry (LangChain, LangGraph, CrewAI, LlamaIndex, Bedrock, Vertex AI, Azure OpenAI e outros)

O [OpenLLMetry](https://github.com/traceloop/openllmetry) instrumenta os SDKs de modelos e os frameworks de agentes com uma única chamada.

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

Prompts e respostas são registrados por padrão. Defina `TRACELOOP_TRACE_CONTENT=false` para desativar.

{#OpenInference-LangChain-LlamaIndex-DSPy-CrewAI-Agno-Google-ADK-OpenAI-Agents-SDK-smolagents}
### OpenInference (LangChain, LlamaIndex, DSPy, CrewAI, Agno, Google ADK, OpenAI Agents SDK, smolagents)

O [OpenInference](https://github.com/Arize-ai/openinference) tem um instrumentor por framework. Instale o do framework que você usa e aponte o SDK do OpenTelemetry para o monoscope.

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

Troque o pacote e o instrumentor pelos do seu framework, por exemplo `openinference-instrumentation-langchain` com `LangChainInstrumentor`, `openinference-instrumentation-dspy` com `DSPyInstrumentor`, `openinference-instrumentation-agno` com `AgnoInstrumentor` ou `openinference-instrumentation-google-adk` com `GoogleADKInstrumentor`. Envolva uma conversa em `using_session(conversation_id)`, de `openinference.instrumentation`, para agrupá-la.

{#Pydantic-AI}
### Pydantic AI

O Pydantic AI emite as convenções GenAI pela configuração de OpenTelemetry do Logfire. Envie os dados para o monoscope em vez do Logfire:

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
## TypeScript e JavaScript

{#Vercel-AI-SDK}
### Vercel AI SDK

Registre o OpenTelemetry (por exemplo, com `@vercel/otel` em `instrumentation.ts`) usando as variáveis acima e ative a telemetria em cada chamada:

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

Entradas e saídas são registradas por padrão. Defina `recordInputs: false` ou `recordOutputs: false` para omiti-las.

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
### Mastra e outros frameworks nativos de OpenTelemetry

O Mastra, o OpenAI Agents SDK para JavaScript e outros frameworks que exportam OpenTelemetry só precisam ter o exportador OTLP apontado para o monoscope com as variáveis acima.

{#Go-Rust-Java-NET-and-other-languages}
## Go, Rust, Java, .NET e outras linguagens

Envolva cada chamada ao modelo em um span com os atributos GenAI usando o [SDK do OpenTelemetry](/docs/sdks/opentelemetry/) da sua linguagem. Para calcular o preço de uma chamada, o monoscope só precisa da operação, do modelo e da contagem de tokens:

| Atributo | Exemplo |
|---|---|
| `gen_ai.operation.name` | `chat`, `execute_tool`, `invoke_agent`, `embeddings` |
| `gen_ai.provider.name` | `openai`, `anthropic`, `aws.bedrock`, `gcp.vertex_ai` |
| `gen_ai.request.model` | `gpt-4o`, `claude-sonnet-4-5` |
| `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens` | `1200`, `340` |
| `gen_ai.usage.cache_read.input_tokens` | `800` |
| `gen_ai.conversation.id` | `conv_8f2a` |
| `gen_ai.input.messages`, `gen_ai.output.messages` | JSON, no formato de mensagem das convenções |
| `gen_ai.tool.name`, `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` | em spans `execute_tool` |

{#Claude-Code}
## Claude Code

O Claude Code exporta logs e métricas do OpenTelemetry. Cada requisição de API, resultado de ferramenta e prompt vira um evento no monoscope, com o modelo, os tokens e o custo.

```sh
export CLAUDE_CODE_ENABLE_TELEMETRY=1
export OTEL_LOGS_EXPORTER=otlp
export OTEL_METRICS_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=grpc
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_LOG_USER_PROMPTS=1   # optional: record prompt text
```

Cada sessão do Claude Code é uma conversa, identificada por `session.id`.

{#MCP-servers-and-clients}
## Servidores e clientes MCP

Spans com os atributos MCP do OpenTelemetry (`mcp.method.name`, `mcp.session.id`) aparecem ao lado das chamadas a ferramentas que eles atendem. Se o seu framework de agentes já registra a chamada à ferramenta, os atributos MCP devem ir nesse span `execute_tool`. O `openinference-instrumentation-mcp` do OpenInference propaga o contexto de trace através da fronteira do MCP, então os spans do cliente e do servidor entram no mesmo trace.

{#Any-other-source-OTLP-over-HTTP}
## Qualquer outra fonte: OTLP sobre HTTP

Uma única chamada ao modelo, enviada com `curl`:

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
## Envie resultados de evals pelo código

Se o seu código já verifica as respostas, envie cada resultado como um evento de log OpenTelemetry. Ele aparece na aba **Evals** e na conversa que ele indica:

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

O [guia do produto](/docs/dashboard/dashboard-pages/llm-agents/#Send-Results-from-Your-Own-Code) lista todos os atributos.

{#Read-datasets-and-prompts-from-code}
## Leia datasets e prompts pelo código

As duas requisições precisam de uma API key com escopo `read` ou `full`. Uma chave `ingest` pode enviar telemetria, mas não consegue ler datasets nem prompts.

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

- Adicione `?version=3` à requisição do prompt para uma versão específica.
- Guarde o último prompt que você buscou, para que a sua aplicação continue funcionando se uma requisição falhar.
- Para rodar um dataset, abra-o e expanda **Test your agent**, ou use [`monoscope llm-datasets run`](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset). As duas opções registram o experimento.

{#Supported-dialects}
## Dialetos suportados

O monoscope lê estas famílias de atributos e as mapeia para as convenções GenAI. Os atributos originais continuam no span.

| Fonte | Reconhecido por |
|---|---|
| Convenções GenAI do OpenTelemetry (nomes atuais e obsoletos) | `gen_ai.*` |
| OpenInference | `openinference.span.kind`, `llm.*`, `input.value`, `output.value` |
| OpenLLMetry / Traceloop | `traceloop.*`, `gen_ai.prompt.N.*`, `gen_ai.completion.N.*` |
| Vercel AI SDK | `ai.*` |
| Langfuse | `langfuse.*` |
| Claude Code | eventos `claude_code.*` |
