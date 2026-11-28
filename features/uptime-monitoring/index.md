---
# NOTE: Screenshots needed: the uptime check list and a check's dashboard, a cron monitor, and a published status page. The demo project has no uptime checks ("No uptime checks yet"), so the hero reuses the monitors list (per assets/img/product/manifest.md) and the uptime, cron and status page chapters have no shot.
# UNVERIFIED: the number of probe locations a customer can pick on Cloud. Models/Apis/Uptime.hs lists 11 regions, but a region is selectable only while a worker serves it (servedRegions), so the copy doesn't give a count. Founder chose to keep the count out (2026-11-28).
# Verified: intervals 1/5/15/60 min and method, headers, body, expected status, response-contains (Pages/Uptime.hs intervalOptions, validUptime; PrometheusScrapeConfigs.UptimeSpec);
# two failed probes open a downtime issue, the next success resolves it (Uptime.downtimeAfter = 2, BackgroundJobs.applyUptimeResult);
# each probe is a client span from service "monoscope-uptime" with cloud.region (BackgroundJobs.emitProbeSpan); 90-day bars (Pages/Uptime.hs barDays);
# Uptime & cron dashboard (static/public/dashboards/uptime.yaml); cron check-ins via cron.checkin, monitor.slug, monitor.status, runs every 5 min to 1 week, grace 5 min to 1 hour (cronIntervals, graceOptions);
# public /status/<slug> and internal status pages (Web/Routes.hs publicStatusPageGet, statusPageToggleVisibility); query monitors, thresholds, renotify and channels (docs/dashboard/dashboard-pages/monitors).
title: "Uptime monitoring, cron monitors and status pages"
description: "Uptime monitoring for your URLs and APIs: monoscope probes them on a schedule, alerts on downtime and missed cron jobs, and publishes a status page."
eyebrow: "Uptime monitoring"
tone: warning
h1: "Uptime checks, with the probe that failed"
pitch: "monoscope requests your URLs on a schedule, checks the status code and the body, and opens an issue when two probes in a row fail. Each probe is a span you can query."
playground: monitors
hero_shot: monitors
hero_frame: "app.monoscope.tech / monitors"
art: page-uptime-monitoring.webp
sections:
  - id: checks
    icon: radio
    tone: warning
    eyebrow: "Uptime checks"
    title: "A probe that checks the answer, not only the port"
    lead: "Each uptime check sends the method, headers and body you set to a public HTTP or HTTPS URL. A probe passes when the status code matches and the response contains the text you expect."
    bullets:
      - title: "Every 1, 5, 15 or 60 minutes"
        icon: clock
        body: "The interval is set per check. Pausing a check keeps its history."
      - title: "Two failures, one issue"
        icon: bug
        body: "One failed probe is a blip. Two in a row open a downtime issue, and the next successful probe resolves it."
      - title: "From the locations you pick"
        icon: map-pin
        body: "Checks run from the deployment's region by default, or from any probe location that has a worker."
    link: /docs/dashboard/dashboard-pages/monitors/#Uptime-Checks
    link_label: "Add an uptime check"
  - id: probes
    icon: activity
    tone: brand
    eyebrow: "Every probe, kept"
    title: "Probes are telemetry, like your requests"
    lead: "Every probe lands in your project as a span from the monoscope-uptime service, with its status code, duration, region and failure reason. The Uptime & cron dashboard charts them, and the Explorer queries them like any other span."
    bullets:
      - title: "Response time per region"
        icon: bar-chart
        body: "P50, P95 and P99 response times, status codes and failure rate, broken down by probe location."
      - title: "90 days at a glance"
        icon: calendar
        body: "A bar per day for each check, with the days that had failures and how many probes failed."
      - title: "The reason it failed"
        icon: search
        body: "A request that never completed, an unexpected status, or missing text in the body, recorded on the span."
    code_label: "KQL · failed uptime probes, per region"
    code_class: nohighlight
    code: |
      resource.service.name == "monoscope-uptime" and status_code == "ERROR"
      | summarize count(*) by attributes.monitor.region, bin_auto(timestamp)
    link: /docs/dashboard/dashboard-pages/query-language/
    link_label: "Query language reference"
  - id: cron
    icon: calendar
    tone: warning
    eyebrow: "Cron monitors"
    title: "The nightly job that didn't run"
    lead: "A cron monitor expects a check-in from your job on a schedule. The job sends a span or a log named cron.checkin, and a missed run or a run that reports an error opens an issue."
    bullets:
      - title: "Schedules from 5 minutes to a week"
        icon: repeat
        body: "Each monitor has a run interval and a grace period of 5 minutes, 15 minutes or an hour."
      - title: "Two attributes to send"
        icon: code
        body: "monitor.slug names the monitor and monitor.status says ok or error. Any OpenTelemetry SDK can send them."
      - title: "The same alert path"
        icon: users
        body: "Missed runs notify the same teams and channels as your other monitors."
    code_label: "Node.js · check in at the end of a job"
    code_class: language-js
    code: |
      const span = tracer.startSpan("cron.checkin");
      span.setAttribute("monitor.slug", "nightly-invoices");
      span.setAttribute("monitor.status", ok ? "ok" : "error");
      span.end();
    link: /docs/dashboard/dashboard-pages/monitors/#Cron-Monitors
    link_label: "Set up a cron monitor"
  - id: alerts
    icon: radio
    tone: brand
    eyebrow: "Alerts and status pages"
    title: "Your team first, then your customers"
    lead: "Downtime alerts go to the teams you choose, on Slack, Discord, PagerDuty, WhatsApp or email. A status page shows the same checks to your customers, with their uptime history and recent incidents."
    shot: settings-integrations
    frame: "app.monoscope.tech / settings / integrations"
    bullets:
      - title: "Query monitors too"
        icon: zap
        body: "Query monitors watch any KQL result, with warning, alert and recovery thresholds and repeat notifications from every 10 minutes to every 24 hours."
      - title: "Public or internal pages"
        icon: link
        body: "A public status page lives at /status/your-slug. An internal one is visible only to project members."
      - title: "Components you choose"
        icon: layout
        body: "Each status page lists the uptime checks and cron monitors you add to it, with their health over time."
    link: /docs/dashboard/dashboard-pages/monitors/#Status-Pages
    link_label: "Publish a status page"
faqs:
  - q: "What counts as down?"
    a: "A probe fails when the request doesn't complete, the status code isn't the one you expect, or the body doesn't contain the text you set. Two failed probes in a row open a downtime issue."
  - q: "Can I check an API endpoint that needs a token?"
    a: "Yes. Each check can send its own method, headers and body, so a POST with an Authorization header works. The URL has to be reachable from the public internet."
  - q: "Can I check for text in a HEAD response?"
    a: "No. A HEAD response has no body, so use GET when the check needs Response contains."
  - q: "Where do downtime alerts go?"
    a: "To the teams you pick on the check, through their Slack, Discord, PagerDuty, WhatsApp or email channels. The alert also opens an issue, and the issue resolves when the check recovers."
related: [dashboards, api-monitoring, error-tracking]
---
