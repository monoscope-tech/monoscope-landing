---
sourceHash: a8651943b78f24196686f4e283bac839bb1efbb8
title: SDK de Elixir
pages:
  - title: "Phoenix"
    slug: /docs/sdks/elixir/phoenix
    icon: /assets/img/framework-logos/phoenix-logo.png
---

{#Elixir-SDKs}
# SDK de Elixir

```=html
<div id="sdk-images" class="mt-12 grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-8 text-center items-center align-center">
{% for page in this.frontmatter.pages %}
  <a href="{{ page.slug }}" class="docs-card-2 rounded-md">
    <img src={{ page.icon }} alt={{ page.title }} class="h-16 w-16 not-prose" />
    <p class="text-base text-black dark:text-white">{{ page.title }}</p>
  </a>
{% endfor %}
</div>
```

