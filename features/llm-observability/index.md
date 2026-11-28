---
# Shots: llm-conversations (hero) and llm-conversation, captured 2026-11-28 from the past3 project (monoscope's own agents); the 'talstack' service name is masked as 'checkout-api'. The art reuses page-ai-sre.webp until a dedicated strip exists.
# NOTE: The secondary hero link points to the setup docs (docs:) because it wasn't confirmed that the demo project has GenAI data.
# Verified: "Ask AI about this conversation" posts to the app-wide AI dock (src/Pages/LLM.hs askAi_), which the founder confirmed is the AI SRE (2026-11-28).
# Verified: dialect mapping onto OTel GenAI at ingest for OpenInference, OpenLLMetry/Traceloop, Vercel AI SDK, Langfuse, Claude Code (monoscope src/Pkg/GenAI.hs header, markers);
# cost = SDK-reported gen_ai.usage.cost, else estimated from a LiteLLM-derived price table of 1,000+ models with cache-read/write rates (Pkg/GenAI.hs prices, lookupPrice, estimateCost);
# six built-in signals Tool error, Model error, Truncated, Filtered, Repeated tool call, Context >=80% (src/Pages/LLM.hs Signal, signalLabel); custom judged signals and topics (LLM.hs Judged, llmSignalPostH, topicsOf);
# LLM & Agents dashboard with cost by model/service/user, tokens, latency (static/public/dashboards/llm-observability.yaml); conversation grouping and content capture (docs/sdks/llm-observability).
title: "LLM observability for agents, with cost per call"
description: "LLM observability on OpenTelemetry: monoscope groups model and tool calls into conversations, prices each call, and flags errors, loops and truncated replies."
eyebrow: "LLM observability"
tone: violet
h1: "Every agent conversation, with the cost of each step"
pitch: "monoscope turns the GenAI spans your agents emit into conversations: each model call and tool call in order, with tokens, latency and cost, beside the HTTP and database spans of the request."
docs: /docs/sdks/llm-observability/
hero_shot: llm-conversations
hero_frame: "app.monoscope.tech / llm"
art: page-ai-sre.webp
sections:
  - id: conversations
    icon: align-left
    tone: violet
    eyebrow: "Conversations"
    title: "Read what the agent did, call by call"
    lead: "Spans that share a conversation id become one conversation. The transcript shows each message once, with the model, latency, tokens and cost of the call that produced it, and each tool call with its arguments, result and duration."
    bullets:
      - title: "Filter by agent, model or signal"
        icon: search
        body: "The conversation list shows agents, models, tokens, cost and signals for each conversation in the time range."
      - title: "The rest of the request"
        icon: activity
        body: "The Open trace button shows the HTTP, database and queue spans around the model calls, in one waterfall."
      - title: "Ask the AI SRE"
        icon: zap
        body: "One click hands the conversation to the AI SRE, which explains what the user wanted, where the agent went wrong and what drove the cost."
    shot: llm-conversation
    frame: "app.monoscope.tech / llm / conversation"
    link: /docs/dashboard/dashboard-pages/llm-agents/
    link_label: "Investigate a conversation"
  - id: cost
    icon: dollar-sign
    tone: success
    eyebrow: "Tokens and cost"
    title: "What each model call cost, in dollars"
    lead: "A cost your SDK or gateway reports wins. Otherwise monoscope prices the call from the published rates of more than 1,000 models, including cache-read and cache-write tokens, and writes it to gen_ai.usage.cost."
    bullets:
      - title: "Cost is an attribute"
        icon: chart-line
        body: "The cost works in any chart, group-by or monitor, by service, model or user, with the same KQL as every other field."
      - title: "A dashboard to start from"
        icon: pie-chart
        body: "The LLM & Agents dashboard charts cost, tokens, model calls, latency and error rate by model, service and user."
      - title: "Unpriced calls are counted"
        icon: eye
        body: "A call without usable model or usage data stays unpriced, and the total says how many calls it leaves out."
    code_label: "KQL · LLM spend per service"
    code_class: nohighlight
    code: |
      isnotnull(attributes.gen_ai.usage.cost)
      | summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
      | sort by cost_usd desc
    link: /docs/dashboard/dashboard-pages/query-language/
    link_label: "Query language reference"
  - id: signals
    icon: bug
    tone: warning
    eyebrow: "Signals"
    title: "Loops, truncations and failed tools, flagged"
    lead: "monoscope checks every conversation for six failure patterns: tool errors, model errors, replies cut off at the token limit, content-filter stops, the same tool called with the same arguments again and again, and calls that used 80% or more of the context window."
    bullets:
      - title: "Signals you describe"
        icon: star
        body: "A custom signal is a plain description, such as a user repeating a request after a wrong answer. A model judges conversations against it and records its reason."
      - title: "Topics"
        icon: grid
        body: "Similar opening requests are grouped, so you compare errors, tokens and cost across one kind of task."
      - title: "Match rates you can check"
        icon: bar-chart
        body: "Each custom signal shows how many judged conversations matched, with the judge's reason on every match."
    link: /docs/dashboard/dashboard-pages/llm-agents/
    link_label: "Signals and topics"
  - id: setup
    icon: plug
    tone: brand
    eyebrow: "Setup"
    title: "The instrumentation you already use"
    lead: "monoscope reads OpenTelemetry GenAI spans and maps OpenInference, OpenLLMetry, Vercel AI SDK, Langfuse and Claude Code attributes onto the GenAI conventions when they arrive. The original attributes stay on the span."
    bullets:
      - title: "Python and TypeScript frameworks"
        icon: code
        body: "LangChain, LangGraph, LlamaIndex, CrewAI, DSPy, Pydantic AI, the OpenAI Agents SDK, Mastra and more, through their OpenTelemetry instrumentations."
      - title: "Any other language"
        icon: grid
        body: "A span with the operation, model and token counts is enough to price a call, from any OpenTelemetry SDK."
      - title: "Prompts are opt-in"
        icon: eye
        body: "Most instrumentations record tokens but not message text until you turn on content capture. Without it you still get cost, latency, models and tools."
    code_label: "Environment · send OTLP to monoscope"
    code_class: language-bash
    code: |
      OTEL_EXPORTER_OTLP_ENDPOINT="http://otelcol.monoscope.tech:4318"
      OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
      OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
      OTEL_SERVICE_NAME="support-agent"
    link: /docs/sdks/llm-observability/
    link_label: "Instrument your agent"
faqs:
  - q: "Why is the transcript empty?"
    a: "The instrumentation isn't recording message content. The official OpenTelemetry GenAI instrumentations currently write prompts and completions as log events, not on the span, so the transcript stays empty. OpenLLMetry, OpenInference and the Vercel AI SDK record content on the span."
  - q: "How does monoscope group calls into a conversation?"
    a: "By a shared id: gen_ai.conversation.id, session.id, or the session id that OpenLLMetry, the Vercel AI SDK or Langfuse sets. A trace that ran an agent without an id is its own conversation."
  - q: "Is the cost the same as my provider bill?"
    a: "Not always. A reported cost is used as is, and an estimate uses published model prices and the recorded token counts. Unpriced calls and partial usage data mean the total can be lower than the bill."
  - q: "Can I monitor Claude Code?"
    a: "Yes. Claude Code exports OpenTelemetry logs and metrics, and each session appears as one conversation with its model calls, tokens and cost."
related: [distributed-tracing, ai-sre, dashboards]
---
