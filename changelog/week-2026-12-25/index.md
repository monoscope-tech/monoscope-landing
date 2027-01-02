---
title: "Zoom In on a Dip Across Metrics"
date: 2026-12-25
weekEnd: 2026-12-31
summary: "One chart dips. Did the others move at the same time? Drag across the dip to narrow every chart on the Metrics page to that interval."
description: "Compare metrics over the same few minutes, then change the time range on the service map without losing the service you’re following."
highlights:
  - "Drag across one time chart to set the range for the whole Metrics page."
  - "Service Map redraws for the new time range and keeps your filter."
themes:
  - dashboards
  - explorer
---

## Compare Two Charts Over the Same Interval

The pooled memory chart dips below 10 KiB. Did the amount of memory evicted change then too? At a full day’s scale, it’s hard to tell.

Open [Explorer](https://app.monoscope.tech/p/00000000-0000-0000-0000-000000000000/log_explorer) in the demo. Choose *Metrics*, switch to *Charts* and select *Last 24 hours*. Look for `aspnetcore.memory_pool.pooled` and `aspnetcore.memory_pool.evicted`.

```=html
<figure>
  <img src="/changelog/week-2026-12-25/metrics-day.webp" width="852" height="248" alt="Over 24 hours, evicted memory rises steadily on the left. Pooled memory dips below 10 KiB on the right.">
  <figcaption style="margin-top:0.5rem;font-size:0.875rem">Start with the dip on the right. The chart on the left covers the same day.</figcaption>
</figure>
```

With a mouse, drag across a dip, starting before it and ending after it. Release to set the page’s time range. Check the time axis on the other chart. It now covers the same interval.

```=html
<figure>
  <img src="/changelog/week-2026-12-25/metrics-zoom.webp" width="852" height="248" alt="Both charts now have hourly ticks from 17:00 to 22:00. Pooled memory reaches zero several times while evicted memory keeps rising.">
  <figcaption style="margin-top:0.5rem;font-size:0.875rem">In this sample, pooled memory hit zero several times. Evicted memory kept rising without a corresponding dip.</figcaption>
</figure>
```

To zoom back out, open the time picker and select *Last 24 hours* again.

## Keep One Service in View

If a dependency is missing from the last hour, widen the range to see whether it appeared earlier. In *Explorer*, open *Service Map*, select *Last hour* and type `cart` in *Filter services*.

```=html
<figure>
  <img src="/changelog/week-2026-12-25/map-hour.webp" width="1280" height="90" alt="Service Map with Last hour selected and cart in the filter shows 32 services and 46 dependencies.">
  <figcaption style="margin-top:0.5rem;font-size:0.875rem">The counts cover the whole map. The filter highlights cart.</figcaption>
</figure>
```

Change *Last hour* to *Last 24 hours*. The map redraws and updates both counts. The filter still says `cart`, and the matching service stays highlighted.

```=html
<figure>
  <img src="/changelog/week-2026-12-25/map-day.webp" width="1280" height="90" alt="Service Map with Last 24 hours selected still shows cart in the filter, now with 34 services and 56 dependencies.">
  <figcaption style="margin-top:0.5rem;font-size:0.875rem">The longer window showed 10 more dependencies in the demo, from 46 to 56.</figcaption>
</figure>
```

[Read the Metrics and Service Map guide](/docs/dashboard/dashboard-pages/metrics/).
