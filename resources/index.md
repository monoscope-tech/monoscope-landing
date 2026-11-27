---
title: Resources
description: The monoscope resource library collects workshops, event recordings, changelog updates, comparisons, customer results and articles in one searchable place.
layout: default/index.liquid
date: 2026-11-28
types:
  - { slug: workshop, title: Workshops }
  - { slug: event, title: Events & recordings }
  - { slug: changelog, title: Changelog }
  - { slug: comparison, title: Comparisons }
  - { slug: blog, title: Articles }
---

```=html
{% render "default/components/page-panel", tone: "brand", art: "page-docs.webp", eyebrow: "Resources", title: "Everything to learn monoscope, in one place.", lead: "Hands-on workshops, monthly product calls, what shipped, honest comparisons and articles from the team. Filter by type or search." %}
{% assign now = "now" | date: "%s" | plus: 0 %}
{% assign workshops = file_list | where_glob: 'file_path', "./workshops/*/index.md" | sort: "frontmatter.date" | reverse %}
{% assign events = file_list | where_glob: 'file_path', "./events/*/index.md" | sort: "frontmatter.date" %}
{% assign changes = file_list | where_glob: 'file_path', "./changelog/*/index.md" | sort: "frontmatter.date" | reverse %}
{% assign compares = file_list | where_glob: 'file_path', "./compare/*/index.md" | sort: "frontmatter.name" %}
{% assign posts = file_list | where_glob: 'file_path', "./blog/*/index.md" | sort: "frontmatter.date" | reverse %}
{% assign next = nil %}{% for e in events %}{% if e.frontmatter.start %}{% assign t = e.frontmatter.end | date: "%s" | plus: 0 %}{% if t > now %}{% assign next = e %}{% break %}{% endif %}{% endif %}{% endfor %}

<div class="wrap max-w-[80rem] pt-12 md:pt-16 pb-24 md:pb-32 space-y-16">
  <section class="grid md:grid-cols-3 gap-4" aria-label="Start here">
    {% if next %}
    <a href="{{next.permalink}}" class="tone-brand card group flex flex-col gap-3 rounded-2xl border border-strokeWeak p-6">
      <span class="font-mono text-[12px] uppercase tracking-wider eyebrow">Next live session</span>
      <span class="text-xl font-semibold text-textStrong group-hover:text-textBrand transition-colors">{{next.frontmatter.kind}}: {{next.frontmatter.headline}}</span>
      <span class="mt-auto inline-flex items-center gap-1.5 text-[15px] text-textWeak"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#calendar"></use></svg><span data-local-time="{{next.frontmatter.start}}">{{next.frontmatter.date | date: "%a %-d %b"}}</span></span>
    </a>
    {% endif %}
    <a href="/workshops/" class="tone-violet card group flex flex-col gap-3 rounded-2xl border border-strokeWeak p-6">
      <span class="font-mono text-[12px] uppercase tracking-wider eyebrow">New to monoscope</span>
      <span class="text-xl font-semibold text-textStrong group-hover:text-textBrand transition-colors">Follow the workshop path, from first trace to AI SRE</span>
      <span class="mt-auto text-[15px] text-textWeak">{{workshops.size}} workshops, 15 to 30 minutes each</span>
    </a>
    <a href="/customers/" class="tone-success card group flex flex-col gap-3 rounded-2xl border border-strokeWeak p-6">
      <span class="font-mono text-[12px] uppercase tracking-wider eyebrow">Customer results</span>
      <span class="text-xl font-semibold text-textStrong group-hover:text-textBrand transition-colors">20x faster MTTR, 70% less manual troubleshooting</span>
      <span class="mt-auto text-[15px] text-textWeak">What teams measured after moving to monoscope</span>
    </a>
  </section>

  <div data-filter class="space-y-10">
    <div class="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8 justify-between">
      <div role="group" aria-label="Filter by type" class="-mx-1 overflow-x-auto [scrollbar-width:none]"><div class="flex lg:flex-wrap gap-2 px-1 pb-1 w-max lg:w-auto">
        <button type="button" class="chip" data-filter-set="type" data-value="" aria-pressed="true">Everything</button>
        {% for t in this.frontmatter.types %}<button type="button" class="chip" data-filter-set="type" data-value="{{t.slug}}" aria-pressed="false">{{t.title}}</button>{% endfor %}
      </div></div>
      <label class="relative shrink-0 lg:w-80">
        <span class="sr-only">Search resources</span>
        <svg class="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-textWeak" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#search"></use></svg>
        <input data-filter-q type="search" placeholder="Search workshops, posts, comparisons" class="w-full rounded-lg border border-strokeWeak bg-bgBase ps-9 pe-3 py-2.5 text-base text-textStrong placeholder:text-textWeak focus-visible:outline-2 focus-visible:outline-strokeFocus">
      </label>
    </div>
    <p class="text-[15px] text-textWeak"><span data-filter-count></span> resources</p>

    <ul class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {% for w in workshops %}{% assign fm = w.frontmatter %}
        {% capture meta %}<span class="inline-flex items-center gap-1.5"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#clock"></use></svg>{{fm.duration}}</span><span>{{fm.level}}</span>{% endcapture %}
        {% render "default/components/post-card", href: w.permalink, title: fm.headline, desc: fm.description, eyebrow: "Workshop", meta: meta, img: "", type: "workshop", cat: "", wide: false, tone: "violet", external: false %}
      {% endfor %}
      {% for e in events %}{% assign fm = e.frontmatter %}{% if fm.type != "series" %}
        {% capture meta %}<span class="inline-flex items-center gap-1.5"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#{% if fm.recording != "" %}video{% else %}calendar{% endif %}"></use></svg>{% if fm.recording != "" %}Recording{% else %}{{fm.date | date: "%-d %b %Y"}}{% endif %}</span><span>{{fm.location}}</span>{% endcapture %}
        {% capture img %}{% if fm.banner %}{{e.permalink}}{{fm.banner | remove_first: './'}}{% endif %}{% endcapture %}
        {% render "default/components/post-card", href: e.permalink, title: fm.headline, desc: fm.description, eyebrow: fm.kind, meta: meta, img: img, type: "event", cat: "", wide: false, tone: "warning", external: false %}
      {% endif %}{% endfor %}
      {% for c in changes limit: 6 %}{% assign fm = c.frontmatter %}
        {% capture meta %}<span>{{fm.date | date: "%B %Y"}}</span>{% endcapture %}
        {% capture title %}What shipped in {{fm.title}}{% endcapture %}
        {% render "default/components/post-card", href: c.permalink, title: title, desc: fm.summary, eyebrow: "Changelog", meta: meta, img: "", type: "changelog", cat: "", wide: false, tone: "brand", external: false %}
      {% endfor %}
      {% for c in compares %}{% assign fm = c.frontmatter %}
        {% render "default/components/post-card", href: c.permalink, title: fm.title, desc: fm.description, eyebrow: "Comparison", meta: "", img: "", type: "comparison", cat: "", wide: false, tone: "success", external: false %}
      {% endfor %}
      {% for p in posts %}{% assign fm = p.frontmatter %}{% unless fm.draft %}
        {% capture img %}{% if fm.featured_image %}{{p.permalink}}{{fm.featured_image}}{% endif %}{% endcapture %}
        {% capture desc %}{% if fm.description %}{{fm.description}}{% endif %}{% endcapture %}
        {% capture meta %}<time datetime="{{fm.date | date: '%Y-%m-%d'}}">{{fm.date | date: "%-d %b %Y"}}</time>{% endcapture %}
        {% render "default/components/post-card", href: p.permalink, title: fm.title, desc: desc, eyebrow: "Article", meta: meta, img: img, type: "blog", cat: fm.category, wide: false, tone: "brand", external: false %}
      {% endunless %}{% endfor %}
    </ul>
    <div data-filter-empty hidden class="rounded-2xl border border-dashed border-strokeWeak p-10 text-center space-y-3">
      <p class="text-lg text-textStrong">Nothing matches that search.</p>
      <button type="button" data-filter-reset class="text-base font-medium text-textBrand underline underline-offset-4">Clear filters</button>
    </div>
  </div>
</div>
<script src="/assets/js/filter.js" defer></script>
<script src="/assets/js/events.js" defer></script>
```
