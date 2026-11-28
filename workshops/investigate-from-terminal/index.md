---
title: "Investigate a Production Error from Your Terminal · monoscope workshop"
headline: "Investigate a Production Error from Your Terminal"
description: "You install the monoscope CLI, log in, and follow one error from a service-level count to its trace, the events around it and the open issue behind it."
layout: default/workshop.liquid
date: 2026-11-28
level: Beginner
duration: "25 min"
topics: [CLI, KQL, Debugging]
prereqs:
  - "A monoscope project that receives data. The Node.js workshop sets one up."
  - "macOS or Linux, x86_64 or arm64"
  - "jq, for the steps that read JSON output"
outcomes:
  - "Installed and authenticated the monoscope CLI"
  - "Found the noisy service and its errors with facets and KQL searches"
  - "Read one error's full trace and the 5 minutes of events around it"
  - "Acknowledged the related issue and made a share link for your team"
docs:
  - { label: "Install and authenticate", href: "/docs/ai/cli/install/" }
  - { label: "Command reference", href: "/docs/ai/cli/commands/" }
  - { label: "Agentic pipelines", href: "/docs/ai/cli/agentic/" }
  - { label: "Query language", href: "/docs/dashboard/dashboard-pages/query-language/" }
---

When a service starts failing, the first questions are always the same: which service, which requests, since when, and what else broke at the same time. The monoscope CLI answers each one with a single command, prints a table on your terminal and JSON when piped, so you can chain the answers without opening a browser. In this workshop you follow one error from a count to its root cause.

## 1. Install the CLI

The install script detects your platform, checks the SHA256 checksum and puts the binary in `~/.local/bin`:

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope --version
```

Re-run the same command later to upgrade. Details: [Install](/docs/ai/cli/install/#Install).

## 2. Log In and Pick a Project

The browser login asks you to approve a device code, then saves a session token:

```sh
monoscope auth login
monoscope auth status
```

`auth status` shows which project the CLI uses. To change it, set the project UUID:

```sh
monoscope config set project <project-uuid>
```

For CI or any shell without a browser, use an API key from **Settings → API Keys** instead:

```sh
export MONOSCOPE_API_KEY=<api-key>
export MONOSCOPE_PROJECT=<project-uuid>
monoscope auth status
```

Details: [Authenticate](/docs/ai/cli/install/#Authenticate) and [environment variables](/docs/ai/cli/install/#Environment-variables).

## 3. Seed an Error to Follow

If your project already has errors, skip this step. Otherwise, send one error log so that every command below has something to find:

```sh
monoscope send-event -m "payment failed: card declined" \
  --level error --service checkout-api -t order:ord_8812
```

The seeded log gives `logs search` something to find, but it has no trace or HTTP status and may not open an issue. For steps 6 and 7, use a real error, such as the `GET /orders/:id` route from the [Node.js workshop](/workshops/first-trace-nodejs/). In the steps below, replace `checkout-api` with the service you investigate.

## 4. Find the Service That Is Failing

Start with what exists, not with a guess. `facets` returns the precomputed top values of a field, which is faster than a `summarize` and tells you which values a filter will match:

```sh
monoscope services list
monoscope facets resource.service.name --top 5
monoscope facets attributes.http.response.status_code
```

If `500` shows in the status codes, it is worth a filter. If a field you expect is missing, search the schema:

```sh
monoscope schema --search http
```

Details: [Discovery](/docs/ai/cli/commands/#Discovery).

## 5. Search for the Errors

Searches take a positional KQL query. `--service` and `--level` are shorthands that add the service and severity filters:

```sh
# Error logs from one service in the last hour
monoscope logs search --service checkout-api --level error --since 1h

# Free text inside the log body
monoscope logs search 'body has "payment failed"' --since 1h

# HTTP 500s across every service
monoscope events search 'attributes.http.response.status_code == 500' --since 1h
```

KQL uses `==` and `!=` for equality, not Lucene's `:`. Always bound a search with `--since` or `--from` and `--to`.

To chain the next command, take the ID of the first match:

```sh
ID=$(monoscope logs search --service checkout-api --level error --since 1h --first --id-only)
monoscope events get "$ID"
```

Details: [Logs, traces, events](/docs/ai/cli/commands/#Logs-traces-events) and the [query language](/docs/dashboard/dashboard-pages/query-language/).

## 6. Read the Trace and the Window Around It

If the event has a trace ID, print every span of that trace. On a terminal, `--tree` draws a waterfall, one row per span:

```sh
monoscope traces get <trace-id> --tree
```

Then pull the 5 minutes around the error. `--summary` adds one row per trace with its services, span count and error count, which shows what else failed at the same time:

```sh
monoscope events context --window 5m --summary \
  --at "$(monoscope events get "$ID" | jq -r '.events[0].timestamp')"
```

To check the blast radius over time, chart the errors per minute:

```sh
monoscope metrics chart 'errors == true | summarize count() by bin(timestamp, 1m)' --since 2h
```

## 7. Check and Acknowledge the Issue

monoscope groups matching errors into one issue. List the open issues for the service, read one, and acknowledge it so your team knows someone is on it:

```sh
monoscope issues list --status open --service checkout-api \
  | jq '.data[] | {id, title, severity, service}'
monoscope issues get <issue-id>
monoscope issues ack <issue-id>
```

Every list command returns `{data: [...], pagination: {...}}`, so the same `jq` filters work for issues, monitors and log patterns.

Details: [Issues, log patterns, monitors, dashboards](/docs/ai/cli/commands/#Issues-log-patterns-monitors-dashboards).

## 8. Share the Evidence

Make a read-only link to the event for the incident channel or the bug ticket. Anyone can open it without an account for 48 hours:

```sh
monoscope share-link create \
  --event-id <event-id> \
  --created-at <event-timestamp> \
  --type log
```

The command returns `{id, url}`. To hand the whole investigation to Claude Code instead, install the monoscope skills and ask it to `investigate the errors in checkout-api over the last hour`. The [investigate skill](/docs/ai/cli/skills/) runs the same commands you ran here.

## What You Built

You now have an authenticated CLI and a repeatable chain: discover with `facets`, search with KQL, read the trace and the window around it, then act on the issue. Each step consumes the previous step's JSON, so the same chain runs in a shell script, a CI job or a coding agent.

## Next Steps

- [Give your coding agent production context with MCP](/workshops/coding-agent-mcp/), with no CLI install.
- [From KQL query to dashboard and alert](/workshops/kql-queries-to-dashboards/): turn the queries from this workshop into charts and monitors.
- [Set up the AI SRE and your first routine](/workshops/routines-and-ai-sre/).
- [Send your first trace from a Node.js API](/workshops/first-trace-nodejs/), if your project has no data yet.
