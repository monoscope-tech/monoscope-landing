---
title: Customers
description: Results and quotes from engineering teams running monoscope in production, from payments and fintech to logistics and education.
date: 2026-11-28
layout: default/index.liquid
also: [andela.svg, thepeer.svg]
---

```=html
{% render "default/components/page-panel", tone: "success", art: "page-product.webp", eyebrow: "Customers", title: "What changed for teams on monoscope.", lead: "Payments, fintech, logistics and education teams run monoscope in production. Here is what they measured, and what they said." %}
{% assign home = file_list | where_glob: 'file_path', "./index.md" | first %}
{% assign ts = home.frontmatter.testimonials %}
<div class="wrap max-w-[80rem] pt-12 md:pt-16 pb-24 md:pb-32 space-y-20 md:space-y-28">
  {% assign stories = "" | split: "" %}{% assign posts = file_list | where_glob: 'file_path', "./blog/*/index.md" | sort: "frontmatter.date" | reverse %}
  {% for p in posts %}{% if p.frontmatter.category == "case-studies" %}{% assign stories = stories | push: p %}{% endif %}{% endfor %}
  {% if stories.size > 0 %}
  <section class="space-y-8">
    <h2 class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Customer stories</h2>
    <ul class="grid gap-5 md:grid-cols-2">
      {% for p in stories %}{% capture img %}{{p.permalink}}{{p.frontmatter.featured_image}}{% endcapture %}{% capture meta %}<time>{{p.frontmatter.date | date: "%-d %b %Y"}}</time>{% endcapture %}
      {% render "default/components/post-card", href: p.permalink, title: p.frontmatter.title, desc: p.frontmatter.description, eyebrow: "Case study", meta: meta, img: img, type: "blog", cat: "case-studies", wide: false, tone: "success", external: false %}
      {% endfor %}
    </ul>
  </section>
  {% endif %}

  <section class="space-y-8">
    <h2 class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Measured results</h2>
    <ul class="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-strokeWeak border border-strokeWeak rounded-2xl overflow-hidden">
      {% for t in ts %}{% if t.stat %}
      <li class="bg-(--card-bg) p-6 md:p-8 flex flex-col gap-8 justify-between">
        <img class="h-6 w-auto self-start brightness-0 dark:invert opacity-70" src="/assets/img/customers/{{t.logo}}" alt="{{t.logo | split: '.' | first | split: '-' | first | capitalize}}" loading="lazy">
        <p><span class="block text-5xl md:text-6xl font-medium tracking-tight tabular-nums text-textStrong">{{t.stat}}</span><span class="block pt-2 text-lg leading-snug text-textWeak text-pretty">{{t.desc}}</span></p>
      </li>
      {% endif %}{% endfor %}
    </ul>
  </section>

  <section class="space-y-8">
    <h2 class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">In their words</h2>
    <div class="grid lg:grid-cols-3 gap-4">
      {% for t in ts %}{% unless t.stat %}
      <figure class="card rounded-2xl border border-strokeWeak p-6 md:p-8 flex flex-col gap-8">
        <svg class="size-7 text-textBrand" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#quote"></use></svg>
        <blockquote class="text-lg leading-relaxed text-textStrong text-pretty flex-1">{{t.quote}}</blockquote>
        <figcaption class="flex items-center gap-3 text-base border-t border-strokeWeak pt-6">
          <img class="rounded-lg w-11 h-11 object-cover" src="/assets/img/love/sm/{{t.photo | split: '.' | first}}.webp" width="120" height="120" loading="lazy" alt="">
          <span><span class="block text-textStrong">{{t.name}}</span><span class="block text-sm text-textWeak">{{t.title}}</span></span>
        </figcaption>
      </figure>
      {% endunless %}{% endfor %}
    </div>
    <a href="https://www.trustpilot.com/review/apitoolkit.io" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-base font-medium text-textBrand underline underline-offset-4">Read every review on Trustpilot <span aria-hidden="true">↗</span></a>
  </section>

  <section class="space-y-6">
    <h2 class="text-sm font-mono uppercase tracking-wider text-textWeak">Teams running monoscope</h2>
    <div class="flex flex-wrap items-center gap-x-12 gap-y-6">
      {% for l in this.frontmatter.also %}<img class="h-7 w-auto brightness-0 dark:invert opacity-60" src="/assets/img/customers/{{l}}" alt="{{l | split: '.' | first | capitalize}}" loading="lazy">{% endfor %}
      {% for t in ts %}{% if t.logo %}<img class="h-7 w-auto brightness-0 dark:invert opacity-60" src="/assets/img/customers/{{t.logo}}" alt="" loading="lazy">{% endif %}{% endfor %}
    </div>
  </section>

  <section class="card rounded-2xl border border-strokeWeak p-6 md:p-10 grid lg:grid-cols-[1fr_auto] items-center gap-6 lg:gap-12">
    <div class="space-y-2">
      <h2 class="text-2xl font-semibold tracking-tight text-textStrong">Running monoscope? Tell us what changed.</h2>
      <p class="text-base leading-relaxed text-textWeak text-pretty max-w-[60ch]">We write up how teams use monoscope: the incident, the request that explained it and the numbers before and after. If you have a story, we'd like to hear it.</p>
    </div>
    <div class="flex flex-wrap gap-3">
      <a href="/contact/" class="btn py-2.5 px-5 rounded-lg bg-fillBrand-strong text-textInverse-strong">Share your story</a>
      <a href="https://app.monoscope.tech" class="btn btn-secondary py-2.5 px-5 rounded-lg" data-tracking="customers-start-trial" data-reddit-event="SignUp">Start for free</a>
    </div>
  </section>
</div>
```
