---
sourceHash: 4264055fba5e6261c9cef23c67d8bf6329b95f83
title: "Paramètres"
---

{#Settings}
# Paramètres

Pour ouvrir les paramètres d’un projet, cliquez sur **Settings** en bas de la barre latérale. Les pages de paramètres sont **Project**, **API Keys**, **Team**, **Integrations**, **Prometheus**, **Storage** et **Billing**.

```=html
<nav class="pathway not-prose">
{% assign pages = file_list | where_glob: 'file_path', './docs/dashboard/settings-pages/*/index.md' | sort: 'frontmatter.menuWeight' %}
{% for page in pages %}
  <a href="{{ page.permalink }}"><span class="step">{{ forloop.index }}</span><span class="title">{{ page.frontmatter.title }}</span><i class="fa-solid fa-arrow-right arrow" aria-hidden="true"></i></a>
{% endfor %}
</nav>
```
