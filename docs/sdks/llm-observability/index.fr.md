---
sourceHash: a85a2765e56d976d8c46ef8fb7beb9c23602865d
title: Observabilité des LLM et des agents
ogTitle: Observabilité des LLM et des agents IA avec OpenTelemetry - monoscope
---

{#LLM-Agent-Observability}
# Observabilité des LLM et des agents

monoscope montre chaque conversation de vos agents : ce que l’utilisateur a demandé, chaque appel de modèle et chaque appel d’outil dans l’ordre, les tokens et le coût de chaque étape, ainsi que les erreurs, les boucles et les troncatures en cours de route. Les spans HTTP, base de données et files de la même requête se trouvent à côté des appels de modèle, dans une seule trace.

Il lit l’OpenTelemetry standard. Envoyez des spans depuis n’importe quel SDK ou framework ci-dessous, dans n’importe lequel de leurs dialectes d’attributs : monoscope les convertit vers les [conventions GenAI d’OpenTelemetry](https://opentelemetry.io/docs/specs/semconv/gen-ai/) à leur arrivée.

```=html
<hr>
```

Une fois les données arrivées, utilisez le [guide produit LLM et agents](/docs/dashboard/dashboard-pages/llm-agents/) pour examiner les conversations, les sujets et les evals.

{#What-you-get}
## Ce que vous obtenez

- **Conversations.** Les spans qui partagent `gen_ai.conversation.id` (ou `session.id`) forment une conversation. Une trace qui a exécuté un agent sans porter d’id forme sa propre conversation.
- **Transcription et chronologie.** Chaque message apparaît une seule fois, avec le modèle, la latence, les tokens et le coût de l’appel qui l’a produit. Les appels d’outils affichent leurs arguments, leur résultat et leur durée.
- **Coût.** Les appels de modèle tarifés portent `gen_ai.usage.cost` en dollars US. Les appels sans données de prix ou d’usage exploitables restent sans prix. Un coût rapporté par votre SDK ou votre gateway prime. Sinon, monoscope l’estime à partir du prix public du modèle, tarifs de lecture et d’écriture du cache compris. Comme le coût est un attribut, vous pouvez le mettre en graphique, créer des alertes dessus et le grouper par n’importe quel champ en [KQL](/docs/dashboard/dashboard-pages/query-language/).
- **Evals.** Chaque conversation est vérifiée pour détecter les erreurs d’outils, les erreurs de modèle, les réponses tronquées, les refus du filtre de contenu, les appels d’outils identiques répétés et les appels qui ont utilisé au moins 80 % de la fenêtre de contexte du modèle.
- **Ask AI.** Un clic transmet la conversation à l’assistant de monoscope, qui explique ce qui s’est passé et pourquoi.
- **Dashboard.** Un dashboard prêt à l’emploi affiche le coût, les tokens, les appels, la latence et les erreurs d’outils par modèle, agent et service.

{#Connect-monoscope}
## Connecter monoscope

Chaque intégration ci-dessous envoie de l’OTLP à monoscope avec les mêmes quatre paramètres :

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="your-agent"
```

Le gRPC fonctionne aussi sur le même endpoint : définissez `OTEL_EXPORTER_OTLP_PROTOCOL="grpc"`. Pour envoyer la clé dans un en-tête, définissez plutôt `OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"`.

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p><b>Les prompts et les réponses sont optionnels.</b> La plupart des instrumentations enregistrent le nombre de tokens, mais pas le texte des messages tant que vous n’activez pas la capture du contenu. Sans elle, vous obtenez quand même le coût, la latence, les modèles et les outils, mais la transcription est vide. Chaque section ci-dessous indique l’option à activer.</p>
</div>
```

{#Group-calls-into-conversations}
## Regrouper les appels en conversations

Définissez un id de conversation stable sur vos spans. N’importe lequel de ces attributs convient :

| Attribut | Défini par |
|---|---|
| `gen_ai.conversation.id` | Conventions GenAI d’OpenTelemetry |
| `session.id` | OpenInference, Claude Code |
| `traceloop.association.properties.session_id` | OpenLLMetry `Traceloop.set_association_properties` |
| `ai.telemetry.metadata.sessionId` | Vercel AI SDK `experimental_telemetry.metadata` |
| `langfuse.session.id` | SDK Langfuse |

{#Python}
## Python

{#OpenTelemetry-GenAI-instrumentations}
### Instrumentations GenAI d’OpenTelemetry

Les instrumentations officielles émettent directement les conventions GenAI.

```sh
pip install opentelemetry-distro opentelemetry-exporter-otlp opentelemetry-instrumentation-openai-v2
export OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
opentelemetry-instrument python app.py
```

Ces spans portent le modèle, les tokens, le coût et les appels d’outils. Les versions actuelles n’enregistrent le texte des prompts et des complétions que sous forme d’événements de log, pas sur le span : la transcription reste donc vide. Pour les transcriptions, utilisez OpenLLMetry ou OpenInference ci-dessous, qui enregistrent le contenu des messages sur le span.

Les instrumentations pour Anthropic, Google GenAI, Vertex AI et LangChain suivent le même schéma dans [opentelemetry-python-contrib](https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation-genai).

{#OpenLLMetry-LangChain-LangGraph-CrewAI-LlamaIndex-Bedrock-Vertex-AI-Azure-OpenAI-and-more}
### OpenLLMetry (LangChain, LangGraph, CrewAI, LlamaIndex, Bedrock, Vertex AI, Azure OpenAI et d’autres)

[OpenLLMetry](https://github.com/traceloop/openllmetry) instrumente les SDK de modèles et les frameworks d’agents en un seul appel.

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

Les prompts et les complétions sont enregistrés par défaut. Définissez `TRACELOOP_TRACE_CONTENT=false` pour les désactiver.

{#OpenInference-LangChain-LlamaIndex-DSPy-CrewAI-Agno-Google-ADK-OpenAI-Agents-SDK-smolagents}
### OpenInference (LangChain, LlamaIndex, DSPy, CrewAI, Agno, Google ADK, OpenAI Agents SDK, smolagents)

[OpenInference](https://github.com/Arize-ai/openinference) fournit un instrumentor par framework. Installez celui que vous utilisez et dirigez le SDK OpenTelemetry vers monoscope.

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

Remplacez le paquet et l’instrumentor par ceux de votre framework, par exemple `openinference-instrumentation-langchain` avec `LangChainInstrumentor`, `openinference-instrumentation-dspy` avec `DSPyInstrumentor`, `openinference-instrumentation-agno` avec `AgnoInstrumentor`, ou `openinference-instrumentation-google-adk` avec `GoogleADKInstrumentor`. Enveloppez une conversation dans `using_session(conversation_id)` de `openinference.instrumentation` pour la regrouper.

{#Pydantic-AI}
### Pydantic AI

Pydantic AI émet les conventions GenAI via la configuration OpenTelemetry de Logfire. Envoyez-les à monoscope plutôt qu’à Logfire :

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
## TypeScript et JavaScript

{#Vercel-AI-SDK}
### Vercel AI SDK

Enregistrez OpenTelemetry (par exemple avec `@vercel/otel` dans `instrumentation.ts`) avec les variables ci-dessus, puis activez la télémétrie appel par appel :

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

Les entrées et les sorties sont enregistrées par défaut. Définissez `recordInputs: false` ou `recordOutputs: false` pour les omettre.

{#OpenLLMetry-for-Nodejs-OpenAI-Anthropic-LangChainjs-LlamaIndexTS-Bedrock-Vertex-AI}
### OpenLLMetry pour Node.js (OpenAI, Anthropic, LangChain.js, LlamaIndex.TS, Bedrock, Vertex AI)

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
### Mastra et les autres frameworks natifs OpenTelemetry

Pour Mastra, l’OpenAI Agents SDK pour JavaScript et les autres frameworks qui exportent de l’OpenTelemetry, il suffit de diriger leur exporter OTLP vers monoscope avec les variables ci-dessus.

{#Go-Rust-Java-NET-and-other-languages}
## Go, Rust, Java, .NET et autres langages

Enveloppez chaque appel de modèle dans un span avec les attributs GenAI, à l’aide du [SDK OpenTelemetry](/docs/sdks/opentelemetry/) de votre langage. Pour tarifer un appel, monoscope n’a besoin que de l’opération, du modèle et du nombre de tokens :

| Attribut | Exemple |
|---|---|
| `gen_ai.operation.name` | `chat`, `execute_tool`, `invoke_agent`, `embeddings` |
| `gen_ai.provider.name` | `openai`, `anthropic`, `aws.bedrock`, `gcp.vertex_ai` |
| `gen_ai.request.model` | `gpt-4o`, `claude-sonnet-4-5` |
| `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens` | `1200`, `340` |
| `gen_ai.usage.cache_read.input_tokens` | `800` |
| `gen_ai.conversation.id` | `conv_8f2a` |
| `gen_ai.input.messages`, `gen_ai.output.messages` | JSON, au format de message des conventions |
| `gen_ai.tool.name`, `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` | sur les spans `execute_tool` |

{#Claude-Code}
## Claude Code

Claude Code exporte des logs et des métriques OpenTelemetry. Chaque requête d’API, résultat d’outil et prompt devient un événement dans monoscope, avec son modèle, ses tokens et son coût.

```sh
export CLAUDE_CODE_ENABLE_TELEMETRY=1
export OTEL_LOGS_EXPORTER=otlp
export OTEL_METRICS_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=grpc
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_LOG_USER_PROMPTS=1   # optional: record prompt text
```

Chaque session Claude Code forme une conversation, identifiée par `session.id`.

{#MCP-servers-and-clients}
## Serveurs et clients MCP

Les spans qui portent les attributs MCP d’OpenTelemetry (`mcp.method.name`, `mcp.session.id`) apparaissent à côté des appels d’outils qu’ils servent. Si votre framework d’agents enregistre déjà l’appel d’outil, les attributs MCP vont sur ce span `execute_tool`. Le paquet `openinference-instrumentation-mcp` d’OpenInference propage le contexte de trace à travers la frontière MCP : les spans du client et du serveur rejoignent ainsi une seule trace.

{#Any-other-source-OTLP-over-HTTP}
## Toute autre source : OTLP en HTTP

Un seul appel de modèle, envoyé avec `curl` :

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
## Envoyer des résultats d’eval depuis le code

Si votre code vérifie déjà ses réponses, envoyez chaque résultat comme un événement de log OpenTelemetry. Il apparaît dans l’onglet **Evals** et sur la conversation qu’il nomme :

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

Le [guide produit](/docs/dashboard/dashboard-pages/llm-agents/#Send-Results-from-Your-Own-Code) liste tous les attributs.

{#Read-datasets-and-prompts-from-code}
## Lire les datasets et les prompts depuis le code

Les deux requêtes demandent une clé API de portée `read` ou `full`. Une clé `ingest` peut envoyer de la télémétrie, mais pas lire les datasets ni les prompts.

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

- Ajoutez `?version=3` à la requête du prompt pour obtenir une version précise.
- Gardez le dernier prompt récupéré, pour que votre application continue de fonctionner si une requête échoue.
- Pour exécuter un dataset, ouvrez-le et dépliez **Test your agent**, ou utilisez [`monoscope llm-datasets run`](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset). Les deux enregistrent l’expérience.

{#Supported-dialects}
## Dialectes pris en charge

monoscope lit ces familles d’attributs et les convertit vers les conventions GenAI. Les attributs d’origine restent sur le span.

| Source | Reconnue par |
|---|---|
| Conventions GenAI d’OpenTelemetry (noms actuels et obsolètes) | `gen_ai.*` |
| OpenInference | `openinference.span.kind`, `llm.*`, `input.value`, `output.value` |
| OpenLLMetry / Traceloop | `traceloop.*`, `gen_ai.prompt.N.*`, `gen_ai.completion.N.*` |
| Vercel AI SDK | `ai.*` |
| Langfuse | `langfuse.*` |
| Claude Code | événements `claude_code.*` |
