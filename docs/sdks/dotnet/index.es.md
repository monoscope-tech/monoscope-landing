---
sourceHash: f19fc24b07011c3dc858f782894a12efca9048ed
title: SDK de .Net
pages:
  - title: ".Net Core"
    slug: /docs/sdks/dotnet/dotnetcore
    icon: /assets/img/framework-logos/netcore-logo.png
---

{#NET-SDKs}
# SDK de .Net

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

