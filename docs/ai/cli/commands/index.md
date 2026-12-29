---
title: Command Reference
date: 2026-05-02
updatedDate: 2026-12-28
faLogo: keyboard
menuWeight: 2
---

# Command Reference

An opinionated tour grouped by use case. Every command supports `--help`
for the complete flag list; the exhaustive reference lives in the
[GitHub repo](https://github.com/monoscope-tech/monoscope/blob/master/docs/cli.md).

## Global flags

| Flag | Description |
|---|---|
| `--project/-p <name-or-uuid>` | Override the project for this invocation. |
| `--json` | Emit JSON (forced anyway when stdout is piped). |
| `--yaml` | Emit YAML. |
| `--table` | Force pretty-printed table (overrides pipe → JSON auto-detect). |
| `--debug` | Print every outgoing request URL to stderr (also: `MONOSCOPE_DEBUG=1`). |

Precedence when multiple are set: `--json` > `--yaml` > `--table`.

## Output modes

- **`table`** — default on a TTY. Unicode box-drawing renderer with
  severity colouring, terminal-width truncation, and a pagination cue under list
  output. Keep colours when piping with `MONOSCOPE_FORCE_COLOR=1`.
- **`json`** — default when stdout is a pipe. Pretty-printed, agent-friendly.
- **`yaml`** — config-friendly. Round-trips cleanly through `apply` for monitors and dashboards.

## Logs, traces, events

`logs`, `traces`, and `events` share the same event store. `logs` and `traces`
are aliases for `events` with a `--kind` filter pre-applied.

```sh
# Bare strings are auto-rewritten to body has "..." or summary has "..."
monoscope logs search POISON_ROW_DROPPED --since 24h

# Recent errors across all services (KQL)
monoscope events search 'errors == true' --since 1h

# Service + level shorthands compose with the positional KQL query.
# --service is repeatable; --level normalises to upper-case.
monoscope logs search --service checkout-api --service worker --level error --since 30m

# Free-text search inside the body
monoscope logs search 'body has "payment failed"' --since 1h

# Absolute time range
monoscope traces search --service auth \
  --from 2026-04-01T00:00:00Z --to 2026-04-02T00:00:00Z

# Pagination via cursor
CURSOR=$(monoscope events search "" --since 1h --limit 100 | jq -r .cursor)
monoscope events search "" --since 1h --limit 100 --cursor "$CURSOR"

# "Just give me one event id to chain"
monoscope logs search 'errors == true' --first --id-only

# Trace tree
monoscope traces get <trace-id> --tree

# Project specific fields out of a single event (no jq needed)
monoscope events get <event-id> --field body --field summary
monoscope events get <event-id> --show-body   # shorthand for the line above

# Live tail with optional grep
monoscope logs tail --service api --level error --grep timeout

# Context window around a timestamp, with per-trace summary for triage
monoscope events context --at 2026-04-15T10:34:22Z --window 10m --summary
```

Long `--since` windows on `events search` / `logs search` are auto-chunked
into 1-hour slices (override with `--chunk-hours <H>`, disable with `--no-chunk`)
and streamed as NDJSON. Gateway errors (502/503/504, Cloudflare HTML) collapse
into a one-liner with a "narrow `--since`" hint and one jittered retry.

KQL operator reference: see the [query language reference](/docs/dashboard/dashboard-pages/query-language/) or the
[kql-reference skill](https://github.com/monoscope-tech/skills/blob/master/skills/kql-reference/SKILL.md).
Use `==`/`!=` (not Lucene `:`) for equality, `and`/`or` for logical, `has` for
case-insensitive substring search inside text fields.

## Discovery

These two commands tell you what's actually in your project — run them
*before* writing a query so you don't waste round-trips on field names that
don't exist or values that never match.

```sh
# What fields do I have? (~600 in a default project — narrow with --search)
monoscope schema --search service --limit 20
monoscope schema --search http
monoscope schema -o json | jq '.fields | keys[]' | head -50

# What values does each field have? (Precomputed top-N per field.)
monoscope facets                                   # every faceted field
monoscope facets resource.service.name --top 10    # one field, top 10 values
monoscope facets severity.text                     # which levels are in use?
monoscope facets attributes.http.response.status_code   # which 4xx/5xx happen?
```

## Metrics

```sh
# Group event count by service
monoscope metrics query 'summarize count() by resource.service.name'

# p99 latency by service over the last 30 minutes
monoscope metrics query 'summarize percentile(duration, 99) by resource.service.name' --since 30m

# CI-friendly assertion: exit non-zero if condition fails
monoscope metrics query 'summarize count()' --since 30m --assert '< 1000'

# Sparkline charts (bin by 1m)
monoscope metrics chart 'summarize count() by bin(timestamp, 1m)' --since 2h
monoscope metrics chart 'summarize avg(duration) by bin(timestamp, 1m)' --watch 30s

# OpenTelemetry counters: per-second rate, one series per route
monoscope chart --source metrics 'where metric_name == "http.server.request.count" | summarize rate(value) by bin_auto(timestamp), attributes.http.route' --since 2h

# Gauges: the latest value per bin, not a sum
monoscope chart --source metrics 'where metric_name == "process.memory.usage" | summarize last(value) by bin_auto(timestamp)' --since 2h
```

For OpenTelemetry metrics, use `rate(value)` or `increase(value)` on counters and
`last(value)`, `avg(value)` or `max(value)` on gauges. A `sum(value)` over a
cumulative counter adds up running totals and gives a meaningless number. See
[Counter and Gauge Functions](/docs/dashboard/dashboard-pages/query-language/#Counter-and-Gauge-Functions).

## Services

```sh
monoscope services list                  # services active in the last 24h
monoscope services list --since 7d       # widen the window
```

## Issues, log patterns, monitors, dashboards

All list commands share a uniform envelope — `{data: [...], pagination: {...}}` —
so the same jq pipelines work everywhere.

```sh
# Issues
monoscope issues list --status open --service payment-api \
  | jq '.data[] | {id, title, severity, service}'
monoscope issues get <issue-id>
monoscope issues ack <issue-id>
monoscope issues bulk acknowledge --ids id1,id2,id3

# Log patterns
monoscope log-patterns list --per-page 50 \
  | jq '.data[] | {id, frequency: .occurrence_count, sample: .pattern}'
monoscope log-patterns ack <pattern-id>
monoscope log-patterns bulk ignore --ids 1,2,3

# Monitors (CRUD + lifecycle)
monoscope monitors list
monoscope monitors create monitor.yaml
monoscope monitors apply monitors/                 # idempotent batch upsert
monoscope monitors mute <monitor-id> --for 30      # mute for 30 minutes
monoscope monitors bulk resolve --ids id1,id2

# Dashboards (CRUD + apply)
monoscope dashboards list
monoscope dashboards yaml <id> > dashboard.yaml    # round-trip
monoscope dashboards apply dashboards/             # idempotent
monoscope dashboards widget upsert <dashboard-id> widget.yaml
```

## API keys, teams, members, project

```sh
monoscope api-keys create "ops-2026" -o json   # plaintext key shown ONCE
monoscope api-keys deactivate <id>             # soft disable
monoscope api-keys delete <id>                 # permanent

monoscope teams list
monoscope teams create team.yaml

monoscope members list
monoscope members add --email teammate@example.com --permission view
monoscope members patch <user-id> admin

monoscope me                                   # current project identity
monoscope project get
monoscope project patch patch.yaml             # subset: title, description, time_zone, ...
```

## Test an AI agent with a dataset

Ask your agent every question in an LLM dataset, and record the answers as an [experiment](/docs/dashboard/dashboard-pages/llm-agents/#Compare-Changes-with-an-Experiment) to compare with earlier runs. The agent can be written in any language. Needs version 0.6.34 or later.

```sh
# POSTs {"input": question}; the answer is the response's "output", or its whole body
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge --url http://localhost:3000/chat

# The question on stdin, the answer on stdout
monoscope llm-datasets run "support-questions" --name "prompt v2" --judge -- ./ask-agent

# In CI: your own check, and a failing job when fewer than 90% pass
monoscope llm-datasets run "support-questions" --name "$GIT_SHA" --check ./check.sh --fail-under 90 -- ./ask-agent
```

| Flag | What it does |
| --- | --- |
| `--judge` | A model compares each answer with the expected one. It uses the project's AI allowance. Cases without an expected answer are not checked. |
| `--check COMMAND` | A shell command gets `{"input", "output", "expected_output"}` as JSON on stdin. Exit 0 passes and 1 fails; what it prints is the reason. Any other exit leaves the case unchecked. |
| `--fail-under PERCENT` | Exits 1 when fewer answers pass, or when any case crashed or was not checked. |
| `--timeout SECONDS` | How long to wait for each answer. The default is 120. |

Without `--judge` or `--check`, the answers are recorded but not checked. Sign in with `monoscope auth login` as a member who can edit, or use a **Full access** API key.

## Share links

```sh
monoscope share-link create \
  --event-id <uuid> \
  --created-at 2026-04-15T00:00:00Z \
  --type log
```

`--type` is the kind of event: `request` (the default), `log` or `span`. Use the one that matches the event you are sharing.

Returns `{id, url}` — a 48-hour read-only link that opens for anyone, no
account required. Useful for incident reports and bug tickets.

## CI / automation tips

```sh
# Health-check style assertion in CI
monoscope metrics query 'summarize count()' --since 5m --assert '< 100' \
  || echo "error spike — failing the build"

# Apply monitors from a directory (idempotent — safe to re-run)
monoscope monitors apply .monoscope/monitors/

# Bulk acknowledge stale issues
monoscope issues list --status open --service legacy-billing \
  | jq -r '.data[].id' | head -20 | paste -sd, - \
  | xargs -I {} monoscope issues bulk acknowledge --ids {}
```

## See also

- [Agentic Pipelines](/docs/ai/cli/agentic/) — JSON envelopes and the discover → search → triage chain.
- [Claude Code Skills](/docs/ai/cli/skills/) — natural-language wrappers around these commands.
- [Install & Authenticate](/docs/ai/cli/install/) — env vars, completions, self-hosted setup.
