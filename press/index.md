---
title: Press kit
description: The monoscope press kit has logos, a short and a long company description, key facts and a press contact.
layout: default/index.liquid
date: 2026-11-28
logos:
  - { file: logo_full_color.svg, label: Full color, bg: "bg-white" }
  - { file: logo_full_white.svg, label: White (SVG), bg: "bg-[#0b1020]" }
  - { file: logo_full_white_clean.png, label: White (PNG), bg: "bg-[#0b1020]" }
facts:
  - { k: Company, v: "Past 3 Technologies UG (monoscope, previously APItoolkit)" }
  - { k: Headquarters, v: "Gruntaler Str. 18, 13357 Berlin, Germany" }
  - { k: Founders, v: "Anthony Alaribe and Smile" }
  - { k: License, v: "AGPL-3.0 platform; the TimeFusion database is MIT" }
  - { k: Website, v: "monoscopehq.com" }
  - { k: Press contact, v: "hello@monoscope.tech" }
---

```=html
{% render "default/components/page-panel", tone: "brand", art: "page-about.webp", eyebrow: "Press kit", title: "monoscope, for the press.", lead: "Logos, descriptions and facts about monoscope. Use them as they are; if you need something else, email hello@monoscope.tech." %}
{% assign fm = this.frontmatter %}
<div class="wrap max-w-[80rem] pt-12 md:pt-16 pb-24 md:pb-32 space-y-20">
  <section class="space-y-6">
    <h2 class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Logos</h2>
    <ul class="grid md:grid-cols-3 gap-4">
      {% for l in fm.logos %}<li class="card rounded-2xl border border-strokeWeak overflow-hidden">
        <div class="{{l.bg}} aspect-[2/1] flex items-center justify-center p-10 border-b border-strokeWeak"><img src="/assets/brand/{{l.file}}" alt="monoscope logo, {{l.label | downcase}}" class="max-h-12 w-auto"></div>
        <div class="flex items-center justify-between gap-4 px-5 py-4 text-base"><span class="text-textStrong">{{l.label}}</span><a href="/assets/brand/{{l.file}}" download class="inline-flex items-center gap-1.5 font-medium text-textBrand underline-offset-4 hover:underline"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#download"></use></svg>Download</a></div>
      </li>{% endfor %}
    </ul>
    <p class="text-base text-textWeak">Write the name in lowercase, “monoscope”, including at the start of a sentence.</p>
  </section>

  <section class="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
    <h2 class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Descriptions</h2>
    <div class="space-y-8 max-w-[65ch]">
      <div class="space-y-2"><p class="font-mono text-[12px] uppercase tracking-wider text-textWeak">One line</p><p class="text-lg leading-relaxed text-textStrong">monoscope is open-source observability with an AI SRE built in.</p></div>
      <div class="space-y-2"><p class="font-mono text-[12px] uppercase tracking-wider text-textWeak">Short</p><p class="text-lg leading-relaxed text-textStrong">monoscope keeps every API request and response, yours and your suppliers’, next to your logs, traces and metrics. When something breaks, its AI finds the request that caused it and opens a pull request with the fix.</p></div>
      <div class="space-y-2"><p class="font-mono text-[12px] uppercase tracking-wider text-textWeak">Long</p><p class="text-lg leading-relaxed text-textStrong">monoscope started after its founder watched a rewrite lose 20,000 orders in ten minutes because one field was missing and no tool had kept the request that would have shown it. monoscope keeps every request and response next to logs, traces, metrics and session replays, flags when a field disappears or changes type, and its AI SRE investigates issues, answers in Slack and opens the fix. The platform is open source under AGPL-3.0, and teams can store every event in their own S3 bucket as open Parquet.</p></div>
    </div>
  </section>

  <section class="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
    <h2 class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Facts</h2>
    <dl class="divide-y divide-strokeWeak border-y border-strokeWeak">
      {% for f in fm.facts %}<div class="grid sm:grid-cols-[12rem_1fr] gap-1 sm:gap-6 py-4 text-base"><dt class="text-textWeak">{{f.k}}</dt><dd class="text-textStrong">{{f.v}}</dd></div>{% endfor %}
    </dl>
  </section>

  <section class="card rounded-2xl border border-strokeWeak p-6 md:p-10 grid lg:grid-cols-[1fr_auto] items-center gap-6">
    <div class="space-y-2">
      <h2 class="text-2xl font-semibold tracking-tight text-textStrong">Writing about monoscope?</h2>
      <p class="text-base leading-relaxed text-textWeak max-w-[60ch]">We can give you a demo project with real data, screenshots at any size, or time with the founders. Read the <a href="/about/" class="text-textBrand underline underline-offset-4">founding story</a> or see <a href="/customers/" class="text-textBrand underline underline-offset-4">customer results</a>.</p>
    </div>
    <a href="mailto:hello@monoscope.tech" class="btn w-fit py-2.5 px-5 rounded-lg bg-fillBrand-strong text-textInverse-strong">Email hello@monoscope.tech</a>
  </section>
</div>
```
