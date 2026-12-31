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

In [PR #1617](https://github.com/monoscope-tech/monoscope/pull/1617), we added a command to run an LLM dataset from the terminal. There was one detail I wanted to check before merging. When you opened the runner, was the command the first thing you saw?

Auto Prove opened the same dataset on both branches. Before the change, the runner opened on Python. Afterward, it opened on Command line, with the command ready to copy.

```=html
<style>
  .year-proof { color-scheme: dark; background: #0d1117; color: #e6edf3; border: 1px solid #30363d; border-radius: 12px; overflow: hidden; margin: 1.5rem 0; }
  .year-proof img, .year-proof video { display: block; width: 100%; margin: 0; border: 0; border-radius: 0; box-shadow: none; }
  .year-proof details { border-top: 1px solid #30363d; }
  .year-proof summary { cursor: pointer; padding: .75rem 1rem; font-size: 1rem; color: #79c0ff; }
</style>
<div class="year-proof">
  <a href="https://github.com/monoscope-tech/monoscope/pull/1617#issuecomment-8147945614"><img src="cli-proof.png" alt="Monoscope’s GitHub review shows Python selected before the change and Command line selected after it."></a>
  <details open><summary>Watch the PR · Command line opens first</summary>
    <video controls muted playsinline preload="metadata" aria-label="After the change, the dataset runner opens on Command line" poster="after.webp" src="after.mp4"></video>
  </details>
  <details><summary>Watch the original · Python opens first</summary>
    <video controls muted playsinline preload="none" aria-label="Before the change, the dataset runner opens on Python" poster="before.webp" src="before.mp4"></video>
  </details>
</div>
```

## Autofix

We also put Monoscope to work on its own error logs. A temporary failure writing a replay to storage triggered the same critical alert as a permanent failure. The replay was still queued for another attempt.

Monoscope traced the alert to the code that saves replays. Our storage client already knew which failures were worth retrying. The bot [opened PR #1435](https://github.com/monoscope-tech/monoscope/pull/1435) to use that same check when deciding how loudly to alert us.

```=html
<div class="year-proof">
  <a href="https://github.com/monoscope-tech/monoscope/pull/1435"><img loading="lazy" src="autofix.png" alt="Monoscope bot’s pull request explains the replay storage error, its cause, the patch and the failing and passing regression test."></a>
  <details><summary>See the bot’s before and after test results</summary>
    <a href="https://github.com/monoscope-tech/monoscope/pull/1435#issuecomment-7920153341"><img loading="lazy" src="replay-proof.png" alt="The regression test fails on the merge base and passes on the PR. The bot also checked that permanent failures still need attention."></a>
  </details>
  <details><summary>Watch the regression test</summary>
    <video controls muted playsinline preload="none" aria-label="Terminal recording of the replay storage regression test" src="replay.mp4"></video>
  </details>
</div>
```

We merged it. Temporary failures now log a warning. Permanent failures still get our attention.

The bot also [opened a fix for Log Explorer](https://github.com/monoscope-tech/monoscope/pull/1628#issuecomment-8182231820). Its test showed a read recovering after three failed attempts. The review also listed two cases it couldn't verify.

## Auto Improve

A page can return 200 every time and still run the same database query once per row. That's the kind of problem we wanted Monoscope to find before anyone filed an issue.

Every Monday, Auto Improve compares the last seven days of production traces and logs with the week before. It looks for one recurring problem, checks the code and reports which requests and users it affected. If you've enabled autonomous mode for both Auto Improve and Autofix, a verified finding can lead to a draft PR.

How do you check a claim like “this query is twice as fast”? We [built a benchmark runner](https://github.com/monoscope-tech/monoscope/pull/1434) that runs the same workload on both revisions. It warms each one up twice, times 15 runs and checks that the results agree. The runner measures the time independently of the agent that wrote the patch.

[![The GitHub PR that introduced fixed workloads, independent timing and correctness checks for Auto Improve.](./benchmark.png)](https://github.com/monoscope-tech/monoscope/pull/1434)

That tells us what got faster in the test. After deployment, we check the same operation in production to see whether users felt the difference.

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

## Monoscope in Person

“The problem isn’t runbooks. It’s us.” That was one of my slides this year. When an alert wakes you up at 3 a.m., how much of the runbook could a script have done before you even opened your laptop?

```=html
<style>
  .year-photos { display: grid; grid-template-columns: 1.78fr 1fr; gap: clamp(6px, 1vw, 14px); margin: 1.5rem 0; }
  .year-photos img { display: block; width: 100%; min-width: 0; height: 100%; object-fit: cover; margin: 0; border-radius: 10px; }
  .year-photos .wide { grid-column: 1 / -1; height: auto; }
  .year-photos.trio { grid-template-columns: repeat(3, 1fr); }
  .year-photos.trio img:not(.wide) { aspect-ratio: 3/4; height: auto; }
</style>
<div class="year-photos">
  <img class="wide" loading="lazy" src="runbooks.webp" alt="Anthony presenting the runbooks slide.">
  <img loading="lazy" src="bit-summit.webp" alt="Anthony pointing to Monoscope on GitHub at bit summit in Hamburg.">
  <img loading="lazy" src="speaker.webp" alt="Anthony in a striped shirt speaking into a handheld microphone on stage.">
</div>
```

In September, I ended my [bit summit](https://bit-summit.com/) talk in Hamburg by pointing everyone to [Monoscope on GitHub](https://github.com/monoscope-tech/monoscope). In October, we set up a booth at GopherCon Africa in Nairobi.

```=html
<div class="year-photos">
  <img loading="lazy" src="nairobi.webp" alt="On stage together at GopherCon Africa in Nairobi.">
  <img loading="lazy" src="booth.webp" alt="A conversation at the Monoscope booth at GopherCon Africa.">
</div>
```

Thanks to everyone who stopped by the booth, pulled up a chair after a talk or showed us how you debug production issues.

```=html
<div class="year-photos trio">
  <img class="wide" loading="lazy" src="discussion.webp" alt="Developers sitting in a circle for a discussion after the talk.">
  <img loading="lazy" src="roundtable.webp" alt="A wider view of the discussion around the coffee tables.">
  <img loading="lazy" src="audience.webp" alt="The closing slide seen from the back of the room.">
  <img loading="lazy" src="talk.webp" alt="Anthony presenting from his laptop.">
</div>
```

Thanks for building with us. Happy New Year! 🥂
