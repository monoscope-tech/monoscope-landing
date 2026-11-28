---
title: "Changelog Live: AI routines, impact reviews with proofs, and auto-fix"
description: "The engineers who build monoscope show what shipped in November, live in a real project: routines, impact reviews with proofs, and auto-fix. Free, online, with live Q&A."
layout: default/event.liquid
series: changelog-live
type: changelog
kind: Changelog Live · November release
headline: "AI routines, impact reviews with proofs, and auto-fix"
date: 2026-12-03
start: 2026-12-03T14:00:00Z
end: 2026-12-03T15:00:00Z
time: "9:00 AM EST · 14:00 UTC"
duration: 1 hour
location: Online
banner: banner.webp
banner_alt: "Changelog Live, November release: routines, impact reviews with proofs, and auto-fix. Thursday December 3, 9:00 AM EST"
hosts: [victoria, anthony]
register: "https://luma.com/15xpwl3v"
recording: ""
agenda:
  - "Routines: AI reviews that run on a schedule and post what they found, with the queries behind it"
  - "Impact reviews and proofs: a pull request checked against production telemetry, with the before and after recorded"
  - "Auto-fix: the AI SRE reads the failing request, finds the cause and opens a pull request with the fix"
  - "One real incident, from alert to merged PR"
  - "Your questions, answered live"
---

Every month the engineers who build monoscope show what shipped, live, in a real project. This month: three features that take an issue from "something's wrong" to a merged fix.

## What You'll See

- **Routines** are AI reviews that run on a schedule. One checks for errors that came back after a deploy, another for services that stopped sending data. Each posts what it found, with the queries behind it. [Read the docs](/docs/ai/routines/).
- **Impact reviews and proofs.** On every pull request, monoscope reads the diff against production telemetry and flags reliability and performance risks. When a change needs evidence, comment `@monoscope prove it` and it runs the same request, test or browser flow on the base branch and on your branch, in separate VMs, and records the before and after. [Read the docs](/docs/ai/impact-reviews/).
- **Auto-fix.** The [AI SRE](/features/ai-sre/) reads the failing request, finds the cause and opens a pull request with the fix.

## Who It's For

Teams already running monoscope who want to put these to work, and anyone evaluating monoscope who wants to see it on real data. Bring a setup question too: we'd rather debug it on the call than guess.

Free. Everyone who registers gets the recording.
