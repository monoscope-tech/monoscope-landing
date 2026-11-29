---
title: "Changelog Live: PR proofs, auto-fix, and agents in Slack & WhatsApp"
description: "The engineers who build monoscope demo November's release live in a real project: PR proofs and impact reviews, auto-fix and auto-improvement routines, and agents in Slack and WhatsApp. Free, online, with Q&A."
layout: default/event.liquid
series: changelog-live
type: changelog
kind: Changelog Live · November release
headline: "PR proofs, auto-fix, and agents in Slack & WhatsApp"
date: 2026-12-03
start: 2026-12-03T14:00:00Z
end: 2026-12-03T15:00:00Z
time: "9:00 AM EST · 14:00 UTC"
duration: 1 hour
location: Online
banner: banner.webp
banner_alt: "Changelog Live, November release: PR proofs, auto-fix, and agents in Slack & WhatsApp. Thursday December 3, 9:00 AM EST"
hosts: [victoria, anthony]
register: "https://luma.com/15xpwl3v"
recording: ""
agenda:
  - "PR proofs and impact reviews: monoscope runs your pull request and posts screenshots, recordings and telemetry as evidence"
  - "Auto-fix: an error becomes a pull request with the fix"
  - "Auto-improvement routines: slow queries, slow endpoints, N+1s and leaked secrets, found and fixed on a schedule"
  - "Agents in Slack and WhatsApp, answering from your logs, traces and dashboards"
  - "Your questions, answered live"
---

Every month the engineers who build monoscope demo what shipped, live in a real project, no slides. November brought three big things.

## PR Proofs and Impact Reviews

monoscope runs your checks on the merge base and on your branch, reads production telemetry for the code you changed, and posts the evidence as PR comments: screenshots, screen recordings, telemetry and dashboard charts. You see that the UI renders as expected, the latency drop holds under the same benchmark, the API returns the right payload and the CLI or migration check passes. [Read the docs](/docs/ai/impact-reviews/).

![monoscope PR comments with before-and-after evidence for UI, API, performance and CLI changes](proofs.gif)

## Auto-Fix and Auto-Improvement Routines

When monoscope detects an error, it finds the request that caused it and opens a pull request with the fix. Routines keep finding more to improve, like slow queries, slow endpoints, N+1 queries and leaked secrets, on a schedule or when a prompt triggers them. [Read the docs](/docs/ai/routines/).

![An error becomes an issue, monoscope opens the fix PR, and a weekly routine opens four more improvement PRs](autofix.gif)

## Agents in Slack and WhatsApp

Ask where your team already talks. The agent answers from your logs, metrics, traces, issues, dashboards and past conversations, with links to the evidence.

![monoscope agent answering in Slack, then on WhatsApp](agents.gif)

## Bring a Question

Bring a noisy alert or a routine you'd like to automate, and we'll work through it in the Q&A. Free. Everyone who registers gets the recording.
