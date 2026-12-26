---
title: LLM and Agents
ogTitle: Watch Agent Conversations, Test Changes and Manage Prompts
date: 2026-11-19
updatedDate: 2026-12-26
menuWeight: 8
---

# LLM and Agents

Open **LLM & Agents** to inspect model calls and tool use across an agent conversation. Monoscope groups compatible GenAI telemetry into conversations and shows transcripts, cost, tokens and failure signals.

First, [instrument your application](/docs/sdks/llm-observability/). The setup guide covers supported frameworks, conversation identifiers and content-capture options.

## How the Features Fit Together

This example follows one wrong answer from a customer's conversation to a fix:

```=html
{% render "docs/components/llm-loop" %}
```

Each tab answers one question:

| When you ask | Open |
|---|---|
| What did the agent say and do, and what did it cost? | [**Conversations**](#Find-a-Conversation) |
| What do people ask for most? | [**Topics**](#Group-Conversations-by-Topic) |
| Where did something go wrong? | [**Signals**](#Built-in-Signals) |
| How good are the answers, over time? | [**Scores**](#Score-Conversations) |
| Which questions must the agent always get right? | [**Datasets**](#Save-Test-Cases-in-a-Dataset) |
| Is my change better than what we run now? | [**Experiments**](#Compare-Changes-with-an-Experiment) |
| Which prompt is live, and how is it doing? | [**Prompts**](#Version-Your-Prompts) |

**Signals and experiments are different checks.** A signal looks at conversations that already happened, with real customers. An experiment runs your saved test cases on a new version before any customer sees it.

## Find a Conversation

The **Conversations** tab shows each conversation's agents, models, timing, token use, cost and signals. Select a time range, then filter by **Agent**, **Model** or **Signal**. Use the search field to narrow the list.

Spans with a shared conversation identifier belong together. Without a conversation identifier, an agent trace appears as its own conversation. Keep identifiers stable across turns.

A conversation without captured prompt text can use its first tool call or agent name as its title. An untitled conversation does not necessarily mean that telemetry is missing.

## Inspect a Conversation

```=html
{% render "docs/components/shot", name: "llm-conversation", alt: "One conversation with its timeline of model and tool calls, and the cost of each step" %}
```

Open a row to read the transcript and timeline. The detail shows:

- **Cost:** the total priced model calls, with a count of unpriced calls.
- **Tokens:** input, output and available cache counts.
- **Model calls:** the number of inference calls and their latency.
- **Tool calls:** tool use, duration and failures.
- **Signals:** detected or judged behavior, with its explanation.

Use **Open trace** to inspect the related HTTP, database and queue spans. Use **Spans in Explorer** for the underlying telemetry. **Ask AI** starts an investigation with the conversation as context.

## Read Cost and Token Totals

An SDK-reported cost takes precedence. Otherwise Monoscope can estimate cost from model pricing and recorded token usage, including available cache counts.

An unpriced call has no usable reported or estimated cost. A partial total does not establish the full provider bill. Make sure that the instrumentation records the model and usage fields before comparing costs.

For a chart across services or models, open **LLM calls** or use the [query language](/docs/dashboard/dashboard-pages/query-language/). For example:

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

This query counts only calls with a cost attribute. Keep the time range consistent with the conversation list.

## Built-in Signals

The **Signals** tab includes these built-in checks:

| Signal | What it indicates |
|---|---|
| **Tool error** | A failed tool call. |
| **Model error** | A failed model call. |
| **Truncated** | A reply stopped at the output token limit. |
| **Filtered** | A reply stopped because of content filtering. |
| **Repeated tool call** | The same tool ran with the same arguments at least three times. |
| **Context ≥80%** | A call used at least 80% of the model's context window. |

Click a signal to open matching conversations. Read the individual calls before deciding whether the behavior needs a change. Repeated calls can be intentional, and truncation can depend on the requested output limit.

## Create a Custom Signal

Use a custom signal for behavior that needs interpretation, such as a user repeating a request after an incorrect answer.

1. Open **Signals** and expand **New signal**.
2. Enter a **Name**.
3. Describe **What to look for** in observable terms.
4. Click **Create and judge today's conversations**.
5. Read the matched conversations and the judge's reasons.

For example:

```text
The user says the answer is wrong, repeats the same request after a failed response,
or abandons the task after the agent fails to complete it.
```

The table shows **Matched**, **Match rate** and **Judged**. The match rate uses judged conversations as its denominator. It does not imply that every historical conversation was evaluated.

Use **Judge new conversations now** to request another evaluation. Custom judgments depend on captured content and model interpretation. Inspect their reasons before acting on the result.

## Group Conversations by Topic

The **Topics** tab groups similar opening requests. Open a topic to inspect its conversations and compare their errors, tokens and cost.

A topic groups related requests. It does not establish that every conversation has the same outcome or root cause.

## Score Conversations

A score is a pass, a fail, a number or a label given to a conversation. Use scores to follow quality over time. The **Scores** tab groups them by name. There are three ways to give one:

- **A person.** Open a conversation and press **Good** or **Bad**.
- **A judge.** Open **Scores** and create a judge. Describe what must be true for a conversation to pass, such as "The answer follows our refund policy". A model scores each conversation after it has been quiet for 10 minutes. When the model is unsure, the conversation neither passes nor fails.
- **Your own code.** Send an OpenTelemetry log event named `gen_ai.evaluation.result` with these attributes:

| Attribute | Value |
|---|---|
| `gen_ai.evaluation.name` | The name of the check. |
| `gen_ai.evaluation.score.label` | `pass` or `fail`, or a category of your own. |
| `gen_ai.evaluation.score.value` | A number, if the check gives one. |
| `gen_ai.evaluation.explanation` | The reason, shown with the score. |
| `gen_ai.conversation.id` | The conversation it belongs to. |

A failed score flags its conversation, so you can filter for it next to the signals.

## Save Test Cases in a Dataset

A dataset is a list of questions with the answers you expect. Start one from real conversations, above all the ones that went wrong.

1. Open a conversation and expand **Save as test case**.
2. Check the question, and correct the expected answer.
3. Choose a dataset, or name a new one, and save.

```=html
{% render "docs/components/shot", name: "llm-dataset", alt: "The refund-policy dataset with six questions and expected answers, and two experiments that passed 67% and 100% of them" %}
```

A dataset holds up to 1,000 cases. Saving the same question again replaces its expected answer. Your code can read the cases from the [API](/docs/api-reference/), or you can click **Download JSON**.

## Compare Changes with an Experiment

An experiment is one run of a dataset through your agent. Run one before you change a prompt, a model or a tool.

1. Open the dataset and expand **Run it against your agent**.
2. Copy the code, and replace `my_agent` with a call to your agent.
3. Replace the exact-match check with one that fits your answers.
4. Run it, then open the result in **Experiments**.

```=html
{% render "docs/components/shot", name: "llm-experiment", alt: "An experiment on prompt v3 compared with prompt v2: two cases improved, and the policy check rose from 67% to 100%" %}
```

Monoscope compares the run with the previous one on the same dataset. Cases that got worse come first. To compare with a different run, use **Compare with**. A change in a number is shown as a difference, because a higher number is not always better.

Your code runs the experiment and sends the result as OpenTelemetry spans, so it works with any language or evaluation library:

| Span | Attributes |
|---|---|
| The run | `gen_ai.operation.name` set to `experiment`, `name`, `dataset_name`, `n_cases`, `assertion_pass_rate` |
| Each case, as a child span | `case_name`, `inputs`, `expected_output`, `output`, `assertions` |

`assertions` is JSON, such as `{"follows policy": {"value": true}}`.

## Version Your Prompts

Keep a prompt in Monoscope to change it without a deploy, and to see how each version performs.

1. Open **Prompts** and create a prompt. Its first version goes live.
2. Save each change as a new version. A saved version never changes.
3. Click **Make live** when a version is ready. To go back, make the old version live again.

```=html
{% render "docs/components/shot", name: "llm-prompt", alt: "The support-agent prompt with version 2 live, and calls, latency, cost and failures for each version" %}
```

Expand **Use it in your code** for the request that fetches the live version. Your application fills in the variables.

To see calls, latency, cost and failures for each version, set `gen_ai.prompt.name` and `gen_ai.prompt.version` on your model call spans.

## Missing Content or Calls

- If no conversations appear, widen the time range and inspect service filters.
- If calls appear without transcripts, enable the instrumentation's content-capture option where supported.
- If turns split into separate conversations, inspect the conversation identifier on each span.
- If cost is missing, inspect model names, token usage and reported cost attributes.

See [LLM instrumentation](/docs/sdks/llm-observability/) and [integration troubleshooting](/docs/sdks/troubleshooting/) for the setup details.
