---
title: On-demand workshops
description: monoscope's on-demand workshops are hands-on, 15 to 30 minute guides you work through at your own pace, from sending a first trace to giving your coding agent production context.
layout: default/index.liquid
date: 2026-11-28
order: [first-trace-nodejs, kql-queries-to-dashboards, investigate-from-terminal, coding-agent-mcp, routines-and-ai-sre]
---

```=html
{% render "default/components/page-panel", tone: "violet", art: "start-path.webp", eyebrow: "On-demand workshops", title: "Learn monoscope by doing.", lead: "Each workshop is a hands-on guide you work through in your own project, in 15 to 30 minutes. Start at the top for a path from first trace to AI SRE." %}
{% assign all = file_list | where_glob: 'file_path', "./workshops/*/index.md" %}
<div class="wrap max-w-[80rem] pt-12 md:pt-16 pb-24 md:pb-32 space-y-20">
  <ol class="relative space-y-4">
    <span aria-hidden="true" class="absolute start-[1.375rem] top-8 bottom-8 w-px bg-strokeWeak hidden md:block"></span>
    {% for slug in this.frontmatter.order %}{% capture path %}./workshops/{{slug}}/index.md{% endcapture %}{% assign w = all | where: "file_path", path | first %}{% if w %}{% assign fm = w.frontmatter %}
    <li class="tone-violet relative md:ps-16">
      <span aria-hidden="true" class="hidden md:flex absolute start-0 top-6 size-11 items-center justify-center rounded-full border border-(--tone-line) bg-bgBase font-mono text-[13px] tabular-nums eyebrow">{{forloop.index | prepend: "0" | slice: -2, 2}}</span>
      <a href="{{w.permalink}}" class="card group grid md:grid-cols-[1fr_auto] gap-4 md:gap-10 items-center rounded-2xl border border-strokeWeak p-6">
        <span class="space-y-2">
          <span class="flex flex-wrap gap-1.5">{% for t in fm.topics %}<span class="rounded-md bg-(--tone-weak) px-2 py-0.5 text-sm eyebrow">{{t}}</span>{% endfor %}</span>
          <span class="block text-xl font-semibold leading-snug text-textStrong group-hover:text-textBrand transition-colors text-pretty">{{fm.headline}}</span>
          <span class="block max-w-[70ch] text-base leading-relaxed text-textWeak text-pretty">{{fm.description}}</span>
        </span>
        <span class="flex md:flex-col md:items-end gap-x-4 gap-y-1 text-[15px] text-textWeak whitespace-nowrap">
          <span class="inline-flex items-center gap-1.5"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#clock"></use></svg>{{fm.duration}}</span>
          <span>{{fm.level}}</span>
        </span>
      </a>
    </li>
    {% endif %}{% endfor %}
  </ol>

  <section class="grid lg:grid-cols-2 gap-4">
    <div class="card rounded-2xl border border-strokeWeak p-6 md:p-8 flex flex-col gap-4">
      <h2 class="text-xl font-semibold text-textStrong">Prefer to learn live?</h2>
      <p class="text-base leading-relaxed text-textWeak text-pretty">Changelog Live demos new features every month, and the Community Call has an open floor where the team works through setups with you.</p>
      <a href="/events/" class="btn btn-secondary mt-auto w-fit py-2.5 px-5 rounded-lg">See upcoming sessions</a>
    </div>
    <div class="card rounded-2xl border border-strokeWeak p-6 md:p-8 flex flex-col gap-4">
      <h2 class="text-xl font-semibold text-textStrong">Walk through it with your team</h2>
      <p class="text-base leading-relaxed text-textWeak text-pretty">Book a call and an engineer from the monoscope team will go through your setup with you: instrumenting your services, alerts and routines, and connecting your coding agents.</p>
      <a href="https://calendar.app.google/1a4HG5GZYv1sjjZG6" target="_blank" rel="noopener noreferrer" data-tracking="workshops-book-demo" data-reddit-event="ScheduleDemo" class="btn mt-auto w-fit py-2.5 px-5 rounded-lg bg-fillBrand-strong text-textInverse-strong">Book a session</a>
    </div>
  </section>
</div>
```
