---
title: Pricing
description: Free up to 10k events a day. monoscope Cloud is $29 a month for 20M events, then $1 per million, with request and response bodies included. Self-host the open-source edition for free.
date: 2022-03-23
updatedDate: 2026-10-29
plans:
  - eyebrow: Free
    name: Try it on real traffic
    icon: zap
    price: Free
    price_note: up to 10k events a day
    bullets: ["10k events a day", "Request and response bodies included", "1 user, the project owner", "30 days of logs and traces, 13 months of metrics", "No credit card"]
    cta: { label: Start for free, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-free, event: SignUp }
  - eyebrow: monoscope Cloud
    name: Keep every event
    icon: cloud
    featured: true
    price: $29
    price_unit: /month
    price_note: includes 20M events, then $1 per million
    bullets: ["Every event kept, never sampled", "Request and response bodies included", "20M metric datapoints, then $1 per 10M", "2,000 session replays, then $1 per 1,000", "30 days of logs and traces, 13 months of metrics", "No host or seat fees"]
    addon: { name: "Your own S3 bucket", price: "$199/month", note: "Replaces the $29 base. Every event written to your bucket as open Delta Lake and Parquet. Unlimited retention, queryable from monoscope, DuckDB or Spark." }
    cta: { label: Get started, href: "https://app.monoscope.tech/login?screen_hint=signup", tracking: pricing-plan-cloud, event: SignUp }
  - eyebrow: Self-hosted
    name: Run it on your servers
    icon: server
    badge: Open source
    price: Free
    price_note: Community Edition, AGPL-3.0
    bullets: ["The whole platform, open source", "Deploy to your own servers", "Data never leaves your network", "Enterprise adds SSO, an SLA and priority support, from $500/month"]
    cta: { label: View on GitHub, href: "https://github.com/monoscope-tech/monoscope", tracking: pricing-plan-github, event: ViewContent, external: true }
plan_cols: [Free, Cloud, Cloud + your bucket, Self-hosted]
plan_rows:
  - [Events, 10k a day, "20M included, then $1 per million", "20M included, then $1 per million", Unlimited]
  - [Request and response bodies, Included, Included, Included, Included]
  - [Metric datapoints, "Counts toward the 10k a day", "20M included, then $1 per 10M", "20M included, then $1 per 10M", Unlimited]
  - [Session replays, "Counts toward the 10k a day", "2,000 included, then $1 per 1,000", "2,000 included, then $1 per 1,000", Unlimited]
  - ["Log, trace and replay retention", 30 days, 30 days, Unlimited, You decide]
  - [Metric retention, 13 months, 13 months, Unlimited, You decide]
  - [Where your data lives, monoscope Cloud, monoscope Cloud, Your S3 bucket, Your servers]
  - [Team members, Project owner only, Unlimited, Unlimited, Unlimited]
  - [Price, Free, From $29/month, From $199/month, "Free, Enterprise from $500/month"]
event_example:
  - [POST /checkout, incoming request, "span"]
  - [POST api.stripe.com/v1/charges, outgoing call, "span"]
  - ["payment authorized", log line, "log"]
  - ["order 8812 created", log line, "log"]
faqs:
  - q: What counts as an event?
    a: "Each log record and each span is one event. An incoming or outgoing HTTP request is one span, and its headers, request body and response body come with it. Metric datapoints and session replays are metered on their own: 20M datapoints and 2,000 replays are included, then $1 per 10M datapoints and $1 per 1,000 replays. On Free, they count toward the 10k events a day."
  - q: Do request and response bodies cost extra?
    a: No. A request with a 40 kB response body is one event, the same as a request with no body. You never have to choose which payloads to keep to control the bill.
  - q: What happens when the free plan goes over 10k events a day?
    a: We keep a sample spread across the rest of the day instead of cutting off at the limit, and a kept trace stays whole. Paid plans keep every event.
  - q: How does the bill grow with usage?
    a: "$29 a month covers 20M events. After that it's $1 per million, so 50M events a month is $59 ($29 plus $30 for the extra 30M). There are no host, seat or indexing fees. Use the estimator above to add metrics and replays."
  - q: What does my own S3 bucket add?
    a: For $199 a month, in place of the $29 Cloud plan, every event is written to your S3-compatible bucket as open Delta Lake and Parquet tables. Retention is unlimited, and you can query the data from monoscope, DuckDB, Spark or any Postgres client.
  - q: Can I self-host monoscope for free?
    a: Yes. The Community Edition is open source under AGPL-3.0 and free to run on your own servers. Enterprise adds SSO, an SLA and priority support, starting at $500 a month.
  - q: Can I switch plans later?
    a: Yes, at any time. When you turn on your own bucket, we help move your existing data into it. If you move to self-hosting, an engineer from our team can help with the migration.
  - q: Do you offer volume pricing?
    a: Yes, usually above a billion events a month. Email <a href="mailto:hello@monoscope.tech" class="text-textBrand underline underline-offset-2">hello@monoscope.tech</a> or <a href="https://calendar.app.google/3pKCtDyskyfYhfxC8" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">book a call</a> with your numbers.
  - q: Where is my data stored?
    a: In monoscope Cloud, in the US or the EU, your choice. With your own bucket, the data sits in your account. Self-hosted, it never leaves your network.
  - q: Are you SOC 2 or ISO 27001 certified?
    a: Not yet. We sign data processing agreements (DPAs) for GDPR, the code that handles your data is open source, and you can keep every event in your own bucket or on your own servers.
  - q: Is there a startup discount?
    a: Yes. Startups under two years old, with fewer than five people and less than $100k raised, can get up to $10,000 off their first year. <a href="https://tally.so/r/n9vVkY" target="_blank" rel="noopener noreferrer" class="text-textBrand underline underline-offset-2">Apply in 2 minutes</a>.
---

```=html
{% render "default/components/page-style" %}
{% capture check %}{% render "default/components/status-icon", status:"check" %}{% endcapture %}
<section class="flex flex-col items-center relative" style="z-index: 1;">

  <!-- Plans -->
  <section class="tone-brand relative w-full mt-(--inset)">
    <div aria-hidden="true" class="absolute inset-y-0 left-1/2 -translate-x-1/2 panel-w rounded-[2rem] overflow-hidden bg-(--tone-panel) border border-(--tone-weak)"></div>
    <div class="relative wrap max-w-[80rem] pt-20 md:pt-32 pb-16 md:pb-24 space-y-14">
      <div class="space-y-6 max-w-3xl [&>p:first-child]:mb-3.5">
        <p class="inline-flex rounded-md px-2.5 py-1 eyebrow font-mono text-[12px] uppercase tracking-wider bg-(--tone-weak)">{{ "pricing.eyebrow" | t: default: "Pricing" }}</p>
        <h1 class="text-4xl md:text-6xl font-medium tracking-tight leading-[1.15] text-balance text-textStrong">{{ "pricing.title" | t: default: "Pay per event." }} <span class="text-textWeak">{{ "pricing.title_sub" | t: default: "Every request and response included." }}</span></h1>
        <p class="max-w-[60ch] text-lg md:text-xl leading-[1.65] text-textWeak text-pretty">{{ "pricing.lead" | t: default: "Free up to 10k events a day. Cloud is $29 a month for 20M events, then $1 per million. Bodies, hosts and team members never add to the bill." }}</p>
      </div>
      <div class="grid lg:grid-cols-3 gap-4 items-stretch">
        {% for p in this.frontmatter.plans %}
        <article class="card relative rounded-2xl border p-6 md:p-7 flex flex-col gap-6 {% if p.featured %}border-strokeBrand-strong ring-1 ring-strokeBrand-strong{% else %}border-strokeWeak{% endif %}">
          <div class="space-y-4">
            <div class="flex items-center justify-between gap-3">
              <p class="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-textWeak"><svg class="size-4 text-(--tone)" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#{{p.icon}}"></use></svg>{{p.eyebrow}}</p>
              {% if p.badge %}<span class="rounded-full bg-fillSuccess-weak px-2.5 py-0.5 text-[12px] font-medium text-textSuccess">{{p.badge}}</span>{% endif %}
            </div>
            <h2 class="text-xl font-semibold leading-[1.35] text-textStrong">{{p.name}}</h2>
            <p><span class="text-5xl font-medium tracking-tight tabular-nums text-textStrong">{{p.price}}</span>{% if p.price_unit %}<span class="text-base text-textWeak">{{p.price_unit}}</span>{% endif %}<span class="block mt-2 text-sm text-textWeak">{{p.price_note}}</span></p>
          </div>
          <ul class="space-y-2.5 text-base text-textStrong flex-1">
            {% for b in p.bullets %}<li class="flex items-start gap-2.5"><span class="mt-1 text-(--tone)">{{check}}</span><span class="text-pretty">{{b}}</span></li>{% endfor %}
          </ul>
          {% if p.addon %}
          <div class="rounded-xl border border-dashed border-strokeStrong p-4 space-y-1">
            <p class="flex flex-wrap items-baseline justify-between gap-x-3 font-semibold text-textStrong">{{p.addon.name}} <span class="font-normal text-sm text-textWeak tabular-nums">{{p.addon.price}}</span></p>
            <p class="text-sm leading-relaxed text-textWeak text-pretty">{{p.addon.note}}</p>
          </div>
          {% endif %}
          <a href="{{p.cta.href}}"{% if p.cta.external %} target="_blank" rel="noopener noreferrer"{% endif %} class="plan-action press btn h-auto min-h-11 py-2.5 px-5 rounded-lg text-base font-medium {% if p.featured %}bg-fillBrand-strong text-textInverse-strong{% else %}btn-secondary{% endif %}" data-tracking="{{p.cta.tracking}}" data-reddit-event="{{p.cta.event}}">{{p.cta.label}}{% if p.cta.external %} <span aria-hidden="true">↗</span>{% endif %}</a>
        </article>
        {% endfor %}
      </div>
      <div class="card rounded-2xl border border-strokeWeak p-5 md:p-6 grid lg:grid-cols-[1fr_auto] items-center gap-5 lg:gap-10">
        <div class="space-y-1.5">
          <h2 class="text-xl font-semibold leading-[1.35] text-textStrong">{{ "pricing.enterprise" | t: default: "Volume and Enterprise" }}</h2>
          <p class="text-base leading-relaxed text-textWeak text-pretty max-w-[70ch]">{{ "pricing.enterprise_body" | t: default: "Sending over a billion events a month, or need SSO, an SLA and priority support? We’ll price it with you, in the cloud or on your servers." }}</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a href="https://calendar.app.google/3pKCtDyskyfYhfxC8" target="_blank" rel="noopener noreferrer" class="press btn btn-secondary py-2.5 px-5 rounded-lg" data-tracking="pricing-enterprise-call" data-reddit-event="ScheduleDemo">{{ "cta.engineer" | t: default: "Talk to an engineer" }}</a>
          <a href="mailto:hello@monoscope.tech" class="inline-flex items-center min-h-11 px-2 text-base font-medium text-textBrand underline underline-offset-4">hello@monoscope.tech</a>
        </div>
      </div>
    </div>
  </section>

  <!-- Estimator: identical to the homepage calculator so the two never disagree -->
  <section data-theme="dark" class="tone-brand relative w-full bg-transparent! text-textStrong mt-(--inset)">
    <div aria-hidden="true" class="hero-paint absolute inset-y-0 left-1/2 -translate-x-1/2 panel-w rounded-[2rem] overflow-hidden ring-1 ring-white/10"><img src="/assets/img/home/art/pricing-night.webp" alt="" loading="lazy" data-art data-lamp="0.767,0.17" class="absolute inset-x-0 bottom-0 w-full h-56 md:h-80 object-cover object-right-bottom [mask-image:linear-gradient(to_top,black_30%,rgb(0_0_0/.8)_44%,rgb(0_0_0/.52)_58%,rgb(0_0_0/.26)_72%,rgb(0_0_0/.09)_86%,transparent)]"></div>
    <div class="relative wrap max-w-[80rem] pt-20 md:pt-28 pb-56 md:pb-80 space-y-10">
      <div id="estimate" class="space-y-6 max-w-3xl [&>p:first-child]:mb-3.5 scroll-mt-24">
        <p class="inline-flex rounded-md px-2.5 py-1 eyebrow font-mono text-[12px] uppercase tracking-wider bg-(--tone-weak)">{{ "pricing.estimate_eyebrow" | t: default: "Estimate your bill" }}</p>
        <h2 class="text-4xl md:text-5xl font-medium tracking-tight leading-[1.2] text-balance text-textStrong">{{ "pricing.estimate_title" | t: default: "Pay per million events," }} <span class="text-textWeak">{{ "pricing.estimate_sub" | t: default: "not per host, per GB and per index" }}</span></h2>
        <p class="max-w-[65ch] text-lg md:text-xl leading-[1.65] text-textWeak text-pretty">{{ "pricing.estimate_lead" | t: default: "Choose an example or enter your own numbers. Each span and each separate error counts as one event. The first 20M events cost $29 a month across all your hosts." }}</p>
      </div>
      <div class="space-y-6">
        {% render "default/components/bill", tracking: "pricing-calculator" %}
      </div>
    </div>
  </section>

  <!-- What counts as an event -->
  <section id="events" class="tone-success relative w-full scroll-mt-16">
    <div class="relative wrap max-w-[80rem] pt-24 md:pt-36 space-y-14">
      <div class="space-y-6 max-w-3xl [&>p:first-child]:mb-3.5">
        <p class="inline-flex rounded-md px-2.5 py-1 eyebrow font-mono text-[12px] uppercase tracking-wider bg-(--tone-weak)">{{ "pricing.events_eyebrow" | t: default: "What counts as an event" }}</p>
        <h2 class="text-4xl md:text-5xl font-medium tracking-tight leading-[1.2] text-balance text-textStrong">{{ "pricing.events_title" | t: default: "One log line or one span is one event." }} <span class="text-textWeak">{{ "pricing.events_sub" | t: default: "The bodies come free." }}</span></h2>
        <p class="max-w-[65ch] text-lg md:text-xl leading-[1.65] text-textWeak text-pretty">{{ "pricing.events_lead" | t: default: "You don’t pay by the gigabyte, so a large response body costs the same as an empty one. Keep every payload and never decide what to drop." }}</p>
      </div>
      <div class="grid lg:grid-cols-[3fr_2fr] gap-8 lg:gap-12 items-start">
        <figure class="card rounded-2xl border border-strokeWeak overflow-hidden">
          <figcaption class="px-5 md:px-6 py-3 border-b border-strokeWeak text-sm text-textWeak">{{ "pricing.checkout" | t: default: "One checkout, as monoscope counts it" }}</figcaption>
          <ol class="divide-y divide-strokeWeak">
            {% for e in this.frontmatter.event_example %}
            <li class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 md:px-6 py-3.5">
              <span class="min-w-0 truncate font-mono text-sm text-textStrong">{% if e[2] == 'log' %}<span class="text-textWeak">{{ "pricing.log" | t: default: "log" }} </span>“{{e[0]}}”{% else %}{{e[0]}}{% endif %}</span>
              <span class="row-span-2 inline-flex items-center rounded-md bg-(--tone-weak) px-2 py-0.5 font-mono text-[12px] tabular-nums text-textStrong">{{ "pricing.one_event" | t: default: "1 event" }}</span>
              <span class="text-sm text-textWeak">{{e[1]}}{% if e[2] == 'span' %} · {{ "pricing.span_included" | t: default: "headers, request body and response body included" }}{% endif %}</span>
            </li>
            {% endfor %}
          </ol>
          <p class="flex items-baseline justify-between gap-4 px-5 md:px-6 py-4 border-t border-strokeWeak bg-fillWeak"><span class="text-base font-semibold text-textStrong">{{ "pricing.total" | t: default: "Total" }}</span><span class="text-base font-semibold tabular-nums text-textStrong">{{ "pricing.total_events" | t: default: "4 events, bodies included" }}</span></p>
        </figure>
        <dl class="grid gap-6">
          <div class="border-t border-strokeWeak pt-4 space-y-1">
            <dt class="font-semibold text-textStrong">{{ "pricing.counts" | t: default: "Counts as one event" }}</dt>
            <dd class="text-base leading-relaxed text-textWeak text-pretty">{{ "pricing.counts_body" | t: default: "Each log record and each span, including every HTTP request your services receive or send." }}</dd>
          </div>
          <div class="border-t border-strokeWeak pt-4 space-y-1">
            <dt class="font-semibold text-textStrong">{{ "pricing.metered" | t: default: "Metered on its own" }}</dt>
            <dd class="text-base leading-relaxed text-textWeak text-pretty">{{ "pricing.metered_body" | t: default: "Metric datapoints: 20M included, then $1 per 10M. Session replays: 2,000 included, then $1 per 1,000." }}</dd>
          </div>
          <div class="border-t border-strokeWeak pt-4 space-y-1">
            <dt class="font-semibold text-textStrong">{{ "pricing.never" | t: default: "Never on the bill" }}</dt>
            <dd class="text-base leading-relaxed text-textWeak text-pretty">{{ "pricing.never_body" | t: default: "Request and response bodies, headers, hosts, containers and team members." }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>

  <!-- Plans side by side -->
  <section id="compare-plans" class="tone-brand relative w-full scroll-mt-16">
    <div class="relative wrap max-w-[80rem] pt-24 md:pt-36 space-y-10">
      <div class="space-y-6 max-w-3xl">
        <h2 class="text-3xl md:text-4xl font-medium tracking-tight leading-[1.1] text-balance text-textStrong">{{ "pricing.side_by_side" | t: default: "Plans side by side" }}</h2>
      </div>
      <div class="overflow-x-auto rounded-2xl card border border-strokeWeak p-2 pe-10 md:p-3 max-md:[mask-image:linear-gradient(to_left,transparent,black_2.5rem)]">
        <table class="w-full min-w-[46rem]! table-fixed border-separate border-spacing-0 text-base text-start">
          <caption class="sr-only">{{ "pricing.table_caption" | t: default: "monoscope plans compared" }}</caption>
          <thead><tr><td class="sticky left-0 z-10 bg-(--card-bg) w-36 md:w-60"></td>{% for c in this.frontmatter.plan_cols %}<th scope="col" class="px-4 pt-4 pb-3 text-start align-bottom font-semibold {% if forloop.index == 2 %}bg-fillBrand-weak border-x border-x-strokeBrand-strong rounded-t-xl border-t border-t-strokeBrand-strong text-textStrong{% else %}text-textWeak{% endif %}">{{c}}</th>{% endfor %}</tr></thead>
          <tbody>
            {% for r in this.frontmatter.plan_rows %}
            <tr><th scope="row" class="sticky left-0 z-10 bg-(--card-bg) border-t border-strokeWeak px-4 py-3.5 text-start align-top text-sm md:text-[15px] leading-snug font-medium text-textStrong text-pretty">{{r[0]}}</th>{% assign last_row = forloop.last %}{% for cell in r offset:1 %}<td class="border-t border-strokeWeak px-4 py-3.5 align-top text-pretty tabular-nums {% if forloop.index == 2 %}bg-fillBrand-weak border-x border-x-strokeBrand-strong text-textStrong{% if last_row %} rounded-b-xl border-b border-b-strokeBrand-strong{% endif %}{% else %}text-textWeak{% endif %}">{% if cell == 'Included' %}<span class="inline-flex items-center gap-1.5 text-textSuccess">{{check}}{{ "pricing.included" | t: default: "Included" }}</span>{% else %}{{cell}}{% endif %}</td>{% endfor %}</tr>
            {% endfor %}
          </tbody>
        </table>
      </div>
      <a href="{{ "/compare/" | lang_url }}" class="inline-flex items-center gap-2 min-h-11 text-base font-medium text-textBrand underline underline-offset-4">{{ "pricing.compare_link" | t: default: "Compare monoscope with Datadog, Sentry and others" }} <svg class="h-3 w-3" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#arrow-right"></use></svg></a>
    </div>
  </section>

  <!-- FAQ -->
  <section id="faq" class="relative w-full scroll-mt-16">
    <div class="relative wrap max-w-[80rem] pt-24 md:pt-36 grid lg:grid-cols-[1fr_2fr] gap-10 lg:gap-16">
      <div class="space-y-4">
        <h2 class="text-3xl md:text-4xl font-medium tracking-tight leading-[1.1] text-balance text-textStrong">{{ "pricing.faq_title" | t: default: "Questions about pricing" }}</h2>
        <p class="text-lg leading-[1.65] text-textWeak text-pretty">{{ "pricing.faq_lead" | t: default: 'Anything else, ask an engineer at <a href="mailto:hello@monoscope.tech" class="text-textBrand underline underline-offset-4">hello@monoscope.tech</a>.' }}</p>
        <a href="{{ "/docs/faqs/" | lang_url }}" class="inline-flex items-center gap-2 min-h-11 text-base font-medium text-textBrand underline underline-offset-4">{{ "pricing.faq_link" | t: default: "Read all FAQs" }} <svg class="h-3 w-3" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#arrow-right"></use></svg></a>
      </div>
      <div class="border-b border-strokeWeak">
        {% for faq in this.frontmatter.faqs %}
        <details class="faq group border-t border-strokeWeak">
          <summary class="flex items-center justify-between gap-6 min-h-14 py-4 cursor-pointer list-none text-lg font-medium text-textStrong hover:text-textBrand">{{faq.q}}<svg class="size-5 shrink-0 text-textWeak transition-transform duration-200 group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
          <div class="pb-6 max-w-[65ch] text-base leading-relaxed text-textWeak text-pretty">{{faq.a}}</div>
        </details>
        {% endfor %}
      </div>
    </div>
  </section>
</section>
```
