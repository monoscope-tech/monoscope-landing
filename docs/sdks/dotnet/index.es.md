---
sourceHash: 45afc2277ed9c4108953f5149b82b81e5f835c4d
title: SDK de .NET
pages:
  - title: ".Net Core"
    slug: /docs/sdks/dotnet/dotnetcore
    icon: /assets/img/framework-logos/netcore-logo.png
---

{#NET-SDKs}
# SDK de .NET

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

