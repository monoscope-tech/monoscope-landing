---
title: Featured on
description: Directories, launch platforms and catalogs where monoscope, the open-source observability platform, is listed.
layout: default/index.liquid
date: 2026-12-14
badges:
  - { href: "https://www.opensourcealternatives.to", img: "https://www.opensourcealternatives.to/badge-osa.svg", alt: "As seen on Open Source Alternatives", w: 160, h: 40, rel: "noopener" }
  - { href: "https://aiagentsdirectory.com", img: "https://aiagentsdirectory.com/featured-badge.svg?v=2024", alt: "Featured on AI Agents Directory", w: 160, h: 40, rel: "noopener" }
  - { href: "https://uno.directory", img: "https://uno.directory/uno-directory.svg", alt: "Listed on Uno Directory", w: 120, h: 30, rel: "noopener" }
  - { href: "https://auraplusplus.com/projects/monoscope", img: "https://auraplusplus.com/images/badges/featured-on-light.svg", alt: "Featured on Aura++", w: 150, h: 44, rel: "noopener" }
  - { href: "https://www.scrolllaunch.com/products/monoscope?ref=badge", img: "https://www.scrolllaunch.com/api/badge/monoscope", alt: "Featured on ScrollLaunch", w: 220, h: 48, rel: "noopener" }
  - { href: "https://aidreamhub.com", img: "https://aidreamhub.com/api/badge", alt: "Featured on AI Dreamhub", w: 200, h: 54, rel: "noopener" }
  - { href: "https://www.codehype.ai/product/monoscope?utm_source=codehype_badge", img: "https://www.codehype.ai/badges/monoscope.svg?variant=find-us&v=20", alt: "Featured on CodeHype", w: 180, h: 65, rel: "noopener noreferrer" }
  - { href: "https://deeplaunch.io", img: "https://deeplaunch.io/badge/badge_light.svg", alt: "Featured on DeepLaunch.io", w: 200, h: 54, rel: "noopener" }
  - { href: "https://devpages.io", img: "https://devpages.io/badges/listed-on-devpages-dark.svg", alt: "Listed on DevPages", w: 200, h: 54, rel: "noopener" }
  - { href: "https://stackdirectory.com/product/monoscope", img: "https://stackdirectory.com/assets/images/badge.png", alt: "Listed on Stack Directory", w: 200, h: 54, rel: "noopener" }
  - { href: "https://unitelist.com/product/monoscope", img: "https://unitelist.com/assets/images/badge.png", alt: "Listed on Unite List", w: 200, h: 54, rel: "noopener" }
  - { href: "https://launchclash.com/product/monoscope", img: "https://launchclash.com/assets/images/badge.png", alt: "Listed on LaunchClash", w: 200, h: 54, rel: "noopener" }
  - { href: "https://launchscroll.com/product/monoscope", img: "https://launchscroll.com/assets/images/badge.png", alt: "Listed on Launch Scroll", w: 200, h: 54, rel: "noopener" }
  - { href: "https://tooldirs.com", img: "https://tooldirs.com/badge/badge_light.svg", alt: "Featured on ToolDirs", w: 200, h: 54, rel: "noopener" }
  - { href: "https://fwfw.app/item/monoscope", img: "https://fwfw.app/badge-white.svg", alt: "Featured on FWFW", w: 250, h: 54, rel: "noopener" }
  - { href: "https://superlaunchlist.com", img: "https://superlaunchlist.com/badge.svg", alt: "Featured on SuperLaunch List", w: 174, h: 42, rel: "noopener" }
  - { href: "https://sitepatent.com/?utm_source=partner-site&utm_medium=badge", img: "https://sitepatent.com/api/badge?style=classic", alt: "Listed on SitePatent", w: 200, h: 54, rel: "nofollow noopener noreferrer" }
  - { href: "https://www.outdr.lol/card/monoscopehq.com", img: "https://www.outdr.lol/badge/monoscopehq.com.svg?theme=light", alt: "Domain Rating 41 on outdr.lol", w: 168, h: 40, rel: "noopener" }
  - { href: "https://rankcert.com/product/monoscope", img: "https://rankcert.com/badge/monoscope?style=card&theme=light", alt: "Monoscope on RankCert", w: 240, h: 64, rel: "nofollow noopener" }
  - { href: "https://www.startupinspire.com", img: "https://www.startupinspire.com/images/badge_1.svg", alt: "Featured on Startup Inspire", w: 200, h: 54, rel: "noopener" }
  - { href: "https://bigideasdb.com/launchdb/launches/monoscope?ref=badge", img: "https://bigideasdb.com/assets/launchdb/launchdb-badge.png", alt: "Featured on LaunchDB", w: 250, h: 75, rel: "noopener" }
  - { href: "https://vibecodinglist.com/projects/monoscope?utm_source=vcl_badge&utm_medium=builder_site&utm_campaign=listed_badge&utm_content=monoscope", img: "https://vibecodinglist.com/assets/embed-widget/featured-on-badge-dark.png", alt: "Featured on VibeCodingList", w: 200, h: 54, rel: "noopener" }
  - { href: "https://yo.directory", img: "https://assets.yo.directory/badges/yo-directory-featured-light.svg", alt: "Featured on Yo.directory", w: 260, h: 94, rel: "noopener" }
  - { href: "https://proofstories.io/directory/products/monoscope/", img: "https://proofstories.io/directory/badges/l/monoscope.svg", alt: "Listed on ProofStories", w: 160, h: 44, rel: "noopener" }
---

```=html
{% render "default/components/page-panel", tone: "brand", art: "page-about.webp", eyebrow: "Featured on", title: "Where to find monoscope.", lead: "Directories, launch platforms and catalogs that list monoscope." %}
<div class="wrap max-w-[80rem] pt-12 md:pt-16 pb-24 md:pb-32">
  <ul class="grid grid-cols-2 md:grid-cols-4 gap-4">
    {% for b in this.frontmatter.badges %}<li class="card rounded-2xl border border-strokeWeak flex items-center justify-center p-6 min-h-28">
      <a href="{{b.href}}" target="_blank" rel="{{b.rel}}"><img src="{{b.img}}" alt="{{b.alt}}" width="{{b.w}}" height="{{b.h}}" class="max-h-14 w-auto" loading="lazy"></a>
    </li>{% endfor %}
  </ul>
</div>
```
