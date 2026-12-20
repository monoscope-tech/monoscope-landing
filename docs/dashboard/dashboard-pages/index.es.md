---
sourceHash: 97b4eb98d725ae108dc8bfa1fd7b3081aadc6986
title: Páginas
---

{#Pages}
# Páginas

Cada guía de esta sección describe una página de la app de monoscope.

```=html
<nav class="pathway not-prose">
{% assign pages = file_list | where_glob: 'file_path', './docs/dashboard/dashboard-pages/*/index.md' | sort: 'frontmatter.menuWeight' %}
{% for page in pages %}
  <a href="{{ page.permalink }}"><span class="step">{{ forloop.index }}</span><span class="title">{{ page.frontmatter.title }}</span><i class="fa-solid fa-arrow-right arrow" aria-hidden="true"></i></a>
{% endfor %}
</nav>
```
