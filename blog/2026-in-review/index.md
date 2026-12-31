---
title: "2026 in Monoscope"
featured_image: commits.png
ogImage: https://monoscopehq.com/blog/2026-in-review/commits.png
date: 2026-12-31T12:00:00+00:00
description: "3,243 commits, 1,192 merged pull requests and 2,326 GitHub stars. Watch Monoscope open a fix, show what changed on screen, and flag an attempted refund outside the return window."
author: anthony
category: company
---

We made [3,243 commits](https://github.com/monoscope-tech/monoscope/commits/master/?since=2026-01-01&until=2026-12-31) and merged [1,192 pull requests](https://github.com/monoscope-tech/monoscope/pulls?q=is%3Apr+is%3Amerged+merged%3A2026-01-01..2026-12-31) in the main Monoscope repo this year. September was our busiest month, with 687 commits.

[Monoscope on GitHub](https://github.com/monoscope-tech/monoscope) grew to 2,326 stars. Of the people who've starred the repo, 1,932 did it this year. Thank you.

My favorite part of reviewing a PR now is that I can press play.

## Auto Prove

Take a PR that says team members can now open the People page. I'd like to see someone sign in as a member and open it.

Auto Prove runs the change and posts the evidence on GitHub. For a UI change, you can watch a recording or compare screenshots side by side. For a slow endpoint, you can compare timings on the same request before and after the patch.

![Monoscope's GitHub bot compares the People page, API responses, performance and CLI output before and after a change.](/events/changelog-live-2026-12/proofs.gif)

## Autofix and Auto Improve

In our demo store, a shopper clicks Place Order and gets a JSON error. The [trace tells a different story](/blog/a-shopper-clicked-place-order/). The shipping service failed to return a quote, and the browser tried to parse a plain-text error as JSON.

Autofix follows the issue back through the trace to the code and opens a pull request for review. Auto Improve looks for recurring problems in production, like a slow query that runs on every checkout. It can benchmark a proposed fix and put the results in the PR.

![A shipping error becomes an issue and a fix PR, followed by four proposed improvements from a weekly run.](/events/changelog-live-2026-12/autofix.gif)

## An MCP Server and a CLI

You can now ask your coding agent, “What happened in the five minutes around a checkout error?” Our [MCP server](/docs/ai/mcp/) lets it search production logs and inspect traces from your editor.

If you're already in a terminal, here's how to get the ID of a checkout error from the past hour with the [Monoscope CLI](/docs/ai/cli/).

```sh
monoscope logs search 'severity.text=="error"' \
  --service checkout-api --since 1h --first --id-only
```

## LLM Observability and Evals

“I bought this 45 days ago, can I get my money back?”

Our demo support agent answered the question. It also tried to issue a refund outside the return window. One eval passed, another flagged the policy violation, and the trace shows exactly where the refund tool failed.

![A support agent calls get_order and create_refund. The evals flag a tool error and a refund policy violation.](/assets/img/product/llm-conversation-dark.webp)

You can [save that conversation as a test case](/features/llm-observability/), change the prompt and run it again. You can also set an alert for the next time the agent breaks the policy.

## Smarter Alerts and Error Grouping

One of the stranger bugs we fixed this year was [a monitor that could keep itself firing](https://github.com/monoscope-tech/monoscope/pull/1360). Its own alert matched the query it was watching. Even after the original error stopped, the monitor kept finding fresh evidence of trouble. We now exclude alert events from monitor counts.

We also [fixed how we group HTTP errors](https://github.com/monoscope-tech/monoscope/pull/1016). A library put the entire exception, including the request ID, into the error type. Every retry looked like a new issue. Now those failures land in one issue, and you can still inspect each request.

## Faster Queries on S3

One way we sped up [TimeFusion](https://github.com/monoscope-tech/timefusion), our storage engine, was to read less from S3. We now [record when data arrived in each file](https://github.com/monoscope-tech/timefusion/pull/515). When you check usage for the last hour, the engine can skip files outside that window.

![Query latency over an hour. The orange p99 line is mostly between 150 and 300 ms, with brief spikes up to 589 ms.](/blog/2026-in-review/query-latency.png)

That's an hour of queries over the PostgreSQL wire protocol. The orange line is p99. It stayed under 500 ms for most of the hour and peaked at 589 ms.

We use Monoscope to watch TimeFusion itself. In the bottom left, the red line shows about 1,200 rows coming in every second. The yellow spikes show TimeFusion writing batches to storage roughly every five minutes. During this hour, the engine reported zero restarts and query p95 stayed below 212 ms.

![TimeFusion dashboard showing steady ingestion, periodic flushes, zero restarts and query p95 below 212 ms.](/blog/2026-in-review/timefusion.png)

Thanks for building with us. Happy New Year! 🥂
