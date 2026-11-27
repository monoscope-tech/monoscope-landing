---
title: Events, live calls and workshops
description: monoscope runs a monthly Changelog Live, a monthly community call and on-demand workshops, and speaks at conferences. Find upcoming sessions, recordings and past talks here.
date: 2024-06-06
updatedDate: 2026-11-28
ogImage: https://raw.githubusercontent.com/monoscope/.github/main/images/events-og.png
---

```=html
{% render "default/components/page-panel", tone: "warning", art: "prove-observatory.webp", eyebrow: "Events", title: "Live calls, workshops and talks.", lead: "See what shipped each month, meet the people building monoscope, or work through a hands-on workshop on your own time." %}
{% assign series = config.raw.event_series %}
{% assign events = file_list | where_glob: 'file_path', "./events/*/index.md" | sort: "frontmatter.date" %}
{% assign workshops = file_list | where_glob: 'file_path', "./workshops/*/index.md" | sort: "frontmatter.date" | reverse %}
{% assign now = "now" | date: "%s" | plus: 0 %}
{% assign upcoming = "" | split: "" %}{% assign past = "" | split: "" %}
{% for e in events %}{% if e.frontmatter.type == "series" %}{% continue %}{% endif %}{% assign at = e.frontmatter.date | date: "%s" | plus: 86400 %}{% if e.frontmatter.start %}{% assign at = e.frontmatter.end | date: "%s" | plus: 0 %}{% endif %}{% if at > now %}{% assign upcoming = upcoming | push: e %}{% else %}{% assign past = past | unshift: e %}{% endif %}{% endfor %}

<div class="wrap max-w-[80rem] pt-12 md:pt-16 pb-24 md:pb-32 space-y-20 md:space-y-24">
  <section class="space-y-8" aria-labelledby="series-h">
    <h2 id="series-h" class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Recurring series</h2>
    <ul class="grid md:grid-cols-3 gap-4">
      {% for s in series %}
        {% assign next = nil %}{% for e in upcoming %}{% if e.frontmatter.series == s.slug %}{% assign next = e %}{% break %}{% endif %}{% endfor %}
        {% if s.slug == "workshops" %}{% assign href = "/workshops/" %}{% else %}{% capture href %}/events/{{s.slug}}/{% endcapture %}{% endif %}
        <li class="tone-{{s.tone}}"><a href="{{href}}" class="card group flex h-full flex-col gap-5 rounded-2xl border border-strokeWeak p-6">
          <span class="flex size-11 items-center justify-center rounded-xl bg-(--tone-weak) eyebrow"><svg class="size-5" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#{{s.icon}}"></use></svg></span>
          <span class="space-y-2">
            <span class="block text-xl font-semibold text-textStrong group-hover:text-textBrand transition-colors">{{s.title}}</span>
            <span class="block font-mono text-[12px] uppercase tracking-wider eyebrow">{{s.cadence}}</span>
          </span>
          <span class="block text-base leading-relaxed text-textWeak text-pretty">{{s.blurb}}</span>
          <span class="mt-auto pt-4 border-t border-strokeWeak flex items-center justify-between gap-3 text-[15px]">
            {% if next %}<span class="text-textStrong">Next: <span data-local-time="{{next.frontmatter.start}}">{{next.frontmatter.date | date: "%a %-d %b"}}</span></span>{% elsif s.slug == "workshops" %}<span class="text-textStrong">{{workshops.size}} workshops, {{s.time}}</span>{% else %}<span class="text-textWeak">{{s.time}}</span>{% endif %}
            <span aria-hidden="true" class="text-textBrand">→</span>
          </span>
        </a></li>
      {% endfor %}
    </ul>
  </section>

  <div data-filter class="space-y-12">
    <div class="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8 justify-between">
      <div role="group" aria-label="Filter by type" class="-mx-1 overflow-x-auto [scrollbar-width:none]"><div class="flex lg:flex-wrap gap-2 px-1 pb-1 w-max lg:w-auto">
        <button type="button" class="chip" data-filter-set="type" data-value="" aria-pressed="true">Everything</button>
        {% for t in config.raw.event_types %}<button type="button" class="chip" data-filter-set="type" data-value="{{t.slug}}" aria-pressed="false">{{t.title}}</button>{% endfor %}
      </div></div>
      <label class="relative shrink-0 lg:w-72">
        <span class="sr-only">Search events</span>
        <svg class="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-textWeak" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#search"></use></svg>
        <input data-filter-q type="search" placeholder="Search events and workshops" class="w-full rounded-lg border border-strokeWeak bg-bgBase ps-9 pe-3 py-2.5 text-base text-textStrong placeholder:text-textWeak focus-visible:outline-2 focus-visible:outline-strokeFocus">
      </label>
    </div>

    <section data-filter-group class="space-y-6" aria-labelledby="up-h">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 id="up-h" class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Upcoming</h2>
        <a href="webcal://monoscopehq.com/events/calendar.ics" class="inline-flex items-center gap-2 text-[15px] font-medium text-textBrand underline-offset-4 hover:underline"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#calendar"></use></svg>Subscribe to all sessions (.ics)</a>
      </div>
      <ul class="space-y-3">{% for e in upcoming %}{% render "default/components/event-row", e: e, series: series %}{% endfor %}</ul>
    </section>

    <section data-filter-group class="space-y-6" aria-labelledby="od-h">
      <h2 id="od-h" class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">On demand</h2>
      <ul class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {% for w in workshops %}{% assign fm = w.frontmatter %}
          {% capture meta %}<span class="inline-flex items-center gap-1.5"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#clock"></use></svg>{{fm.duration}}</span><span>{{fm.level}}</span>{% endcapture %}
          {% render "default/components/post-card", href: w.permalink, title: fm.headline, desc: fm.description, eyebrow: "Workshop", meta: meta, img: "", type: "workshop", cat: "", wide: false, tone: "violet", external: false %}
        {% endfor %}
        {% for e in past %}{% assign fm = e.frontmatter %}{% if fm.recording != "" %}
          {% capture meta %}<span class="inline-flex items-center gap-1.5"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#video"></use></svg>Recording</span><span>{{fm.date | date: "%b %Y"}}</span>{% endcapture %}
          {% capture img %}{% if fm.banner %}{{e.permalink}}{{fm.banner | remove_first: './'}}{% endif %}{% endcapture %}
          {% render "default/components/post-card", href: e.permalink, title: fm.headline, desc: fm.description, eyebrow: fm.kind, meta: meta, img: img, type: fm.type, cat: "", wide: false, tone: "warning", external: false %}
        {% endif %}{% endfor %}
      </ul>
    </section>

    <section data-filter-group class="space-y-6" aria-labelledby="past-h">
      <h2 id="past-h" class="text-2xl md:text-3xl font-medium tracking-tight text-textStrong">Past events</h2>
      <ul class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {% for e in past %}{% assign fm = e.frontmatter %}{% if fm.recording == "" %}
          {% capture meta %}<span class="inline-flex items-center gap-1.5"><svg class="size-4" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#calendar"></use></svg>{{fm.date | date: "%-d %b %Y"}}</span><span>{{fm.location}}</span>{% endcapture %}
          {% capture img %}{% if fm.banner %}{{e.permalink}}{{fm.banner | remove_first: './'}}{% endif %}{% endcapture %}
          {% render "default/components/post-card", href: e.permalink, title: fm.headline, desc: fm.description, eyebrow: fm.kind, meta: meta, img: img, type: fm.type, cat: "", wide: false, tone: "warning", external: false %}
        {% endif %}{% endfor %}
      </ul>
    </section>

    <div data-filter-empty hidden class="rounded-2xl border border-dashed border-strokeWeak p-10 text-center space-y-3">
      <p class="text-lg text-textStrong">Nothing matches that filter yet.</p>
      <button type="button" data-filter-reset class="text-base font-medium text-textBrand underline underline-offset-4">Show everything</button>
    </div>
  </div>

  <section class="grid lg:grid-cols-2 gap-4">
    <div class="card rounded-2xl border border-strokeWeak p-6 md:p-8 space-y-4">
      <h2 class="text-xl font-semibold text-textStrong">Get join links by email</h2>
      <p class="text-base leading-relaxed text-textWeak text-pretty">Newsletter subscribers get the join link on the day of each session, plus the recording afterwards.</p>
      <div class="15d365ef1d"><script async data-uid="15d365ef1d" src="https://monoscope.kit.com/15d365ef1d/index.js"></script></div>
    </div>
    <div class="card rounded-2xl border border-strokeWeak p-6 md:p-8 flex flex-col gap-4">
      <h2 class="text-xl font-semibold text-textStrong">Invite us to your meetup or conference</h2>
      <p class="text-base leading-relaxed text-textWeak text-pretty">The monoscope team talks about observability, API integrations, OpenTelemetry and building web apps without heavy frontends. If your community would like a talk or a workshop, tell us.</p>
      <a href="/contact/" class="btn mt-auto w-fit py-2.5 px-5 rounded-lg bg-fillBrand-strong text-textInverse-strong">Contact the team</a>
    </div>
  </section>
</div>
<script src="/assets/js/filter.js" defer></script>
<script src="/assets/js/events.js" defer></script>
```
