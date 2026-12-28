---
title: LLM and Agents
ogTitle: Watch Agent Conversations, Test Changes and Manage Prompts
date: 2026-11-19
updatedDate: 2026-12-26
menuWeight: 8
---

# LLM and Agents

Open **LLM & Agents** to inspect model calls and tool use across an agent conversation. Monoscope groups compatible GenAI telemetry into conversations and shows transcripts, cost, tokens and what went wrong.

First, [instrument your application](/docs/sdks/llm-observability/). The setup guide covers supported frameworks, conversation identifiers and content-capture options.

## How the Features Fit Together

This example follows one wrong answer from a customer's conversation to a fix:

```=html
{% render "docs/components/llm-loop" %}
```

The page has one tab for each thing that you work on:

| When you ask | Open |
|---|---|
| What did the agent say and do, and what did it cost? | [**Conversations**](#Find-a-Conversation) |
| What do people ask for most? | **Conversations**, then [**By topic**](#Group-Conversations-by-Topic) |
| Where did it go wrong, and how good are the answers? | [**Evals**](#Check-Conversations-with-Evals) |
| Which questions must the agent always get right? | [**Datasets**](#Save-Test-Cases-in-a-Dataset) |
| Is my change better than what we run now? | **Datasets**, then [**Experiments**](#Compare-Changes-with-an-Experiment) |
| Which prompt is live, and how is it doing? | [**Prompts**](#Version-Your-Prompts) |

**Evals and experiments are different checks.** An eval looks at conversations that already happened, with real customers. An experiment runs your saved test cases on a new version before any customer sees it.

## Find a Conversation

```=html
{% render "docs/components/shot", name: "llm-conversations", alt: "The Conversations tab with totals, cost charts, filters, and the evals that flagged each conversation" %}
```

The **Conversations** tab shows each conversation's agents, models, timing, token use, cost and the evals that flagged it. Select a time range, then filter by **Agent**, **Model** or **Flag**. Use the search field to narrow the list.

Spans with a shared conversation identifier belong together. Without a conversation identifier, an agent trace appears as its own conversation. Keep identifiers stable across turns.

A conversation without captured prompt text can use its first tool call or agent name as its title. An untitled conversation does not necessarily mean that telemetry is missing.

### Group Conversations by Topic

Switch **Conversations** to **By topic** to group similar opening requests. Open a topic to see its conversations and compare their errors, tokens and cost.

A topic groups related requests. It does not establish that every conversation has the same outcome or root cause.

## Inspect a Conversation

```=html
{% render "docs/components/shot", name: "llm-conversation", alt: "One conversation with its timeline of model and tool calls, and the cost of each step" %}
```

Open a row to read the transcript and timeline. The detail shows:

- **Cost:** the total priced model calls, with a count of unpriced calls.
- **Tokens:** input, output and available cache counts.
- **Model calls:** the number of inference calls and their latency.
- **Tool calls:** tool use, duration and failures.
- **Evals:** what flagged the conversation and why, and every other result.

Use **Open trace** to inspect the related HTTP, database and queue spans. Use **Spans in Explorer** for the underlying telemetry. **Ask AI** starts an investigation with the conversation as context.

## Read Cost and Token Totals

An SDK-reported cost takes precedence. Otherwise Monoscope can estimate cost from model pricing and recorded token usage, including available cache counts.

An unpriced call has no usable reported or estimated cost. A partial total does not establish the full provider bill. Make sure that the instrumentation records the model and usage fields before comparing costs.

For a chart across services or models, click **LLM calls** or **Dashboard** at the top of the page, or use the [query language](/docs/dashboard/dashboard-pages/query-language/). For example:

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

This query counts only calls with a cost attribute. Keep the time range consistent with the conversation list.

## Check Conversations with Evals

An eval is one question, asked of every conversation. "Did a tool fail?" is an eval. So is "Did the answer follow our refund policy?"

```=html
{% render "docs/components/shot", name: "llm-evals", alt: "The Evals tab with the pass rate, flagged conversations and number of results for each eval" %}
```

An eval can pass, fail, or give a number or a label. A failed eval **flags** its conversation. Click an eval to open the conversations that it flagged. A number or a label never flags a conversation, because only you know which values are good.

The label next to each name shows who answers the question:

| Source | Use it for |
|---|---|
| **Built-in** | Technical failures. These evals are always on. |
| **Model** | Behavior that needs judgment. You describe it, and a model checks each conversation. |
| **Code** | Checks that your own code already makes. |
| **People** | Your own opinion, with **Good** or **Bad**. |

### Built-in Evals

| Eval | Flags a conversation when |
|---|---|
| **Tool error** | A tool call failed. |
| **Model error** | A model call failed. |
| **Truncated** | A reply stopped at the output token limit. |
| **Filtered** | A content filter refused or cut a reply. |
| **Repeated tool call** | The same tool ran with the same arguments at least three times. |
| **Context ≥80%** | A call used at least 80% of the model's context window. |

Read the individual calls before you change anything. Repeated calls can be intentional, and truncation can depend on the requested output limit.

### Describe an Eval for a Model

1. Open **Evals** and expand **New eval**.
2. Choose an example, or enter a **Name** and a description of your own.
3. Choose when to flag a conversation:
   - **Happens** is for a problem, such as "The user repeats a request, says the answer is wrong, or gives up."
   - **Is not true** is for a requirement, such as "The answer follows our refund policy."
4. Click **Create eval**.

Monoscope checks today's conversations first, then new ones every hour. To check sooner, click **Run now**. Each conversation is checked once, after it has been quiet for 10 minutes, so the agent has time to finish. When the model is unsure, the conversation is not flagged.

Each result from a model, your code or a person counts as one event towards your plan. Built-in evals do not.

A model can only read what your instrumentation captures. Open some flagged conversations and make sure that you agree with the result.

### Rate a Conversation Yourself

Open a conversation and press **Good** or **Bad**. You can add the reason. If you rate it again, the new rating replaces your earlier one.

### Send Results from Your Own Code

Send an OpenTelemetry log event named `gen_ai.evaluation.result` with these attributes:

| Attribute | Value |
|---|---|
| `gen_ai.evaluation.name` | The name of the eval. |
| `gen_ai.evaluation.score.label` | `pass` or `fail`, or a category of your own. |
| `gen_ai.evaluation.score.value` | A number, if the eval gives one. |
| `gen_ai.evaluation.explanation` | The reason, shown with the result. |
| `gen_ai.conversation.id` | The conversation it belongs to. |

### Get an Alert When an Eval Fails

1. Open **Evals** and click an eval to see the conversations that it flagged.
2. Click **Create alert**. The query is already filled in.
3. Choose who to notify, and save the monitor.

An alert is available for evals from a model, your code or people. The **Tool error** and **Model error** evals have one too. The other built-in evals have no alert. See [Monitors](/docs/dashboard/dashboard-pages/monitors/) for the alert options.

## Save Test Cases in a Dataset

A dataset is a list of questions with the answers you expect. Start one from real conversations, above all the ones that went wrong.

1. Open a conversation and expand **Save as test case**.
2. Check the question, and correct the expected answer.
3. Choose a dataset, or name a new one, and save.

```=html
{% render "docs/components/shot", name: "llm-dataset", alt: "The refund-policy dataset with six questions and expected answers, and two experiments that passed 67% and 100% of them" %}
```

The **Datasets** tab shows each dataset's last result and the change from the run before. It also lists a dataset that exists only in your code, if you ran it in the last 30 days.

A dataset holds up to 1,000 cases. Saving the same question again replaces its expected answer. Your code can read the cases from the [API](/docs/api-reference/), or you can click **Download JSON**.

## Compare Changes with an Experiment

An experiment is one run of a dataset through your agent. Run one before you change a prompt, a model or a tool.

1. Open the dataset and expand **Test your agent**.
2. Copy the **Command line** command. It tests an agent written in any language, at a URL or as a command, and `--judge` has a model check each answer. See [every option](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset).
3. To change how the test works, copy the **Python** or **TypeScript** script instead, or pick **Other language** and paste the prompt into your coding assistant. Call your agent in `my_agent`, and say in `passes` when an answer is right. The script needs a **Full access** API key, because it reads the dataset and sends the result.
4. Run it, then open the result from the dataset, or switch **Datasets** to **Experiments** to see every run.

Expected answers often describe a right answer, such as "Gives a shipping cost", so comparing for an exact match fails good answers. Check for what matters, or ask a model.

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
