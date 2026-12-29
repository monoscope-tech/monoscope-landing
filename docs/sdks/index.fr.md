---
sourceHash: 039f0f9e0bfdbf7e008c5953960e734eaae987e0
title: "Guides des SDK"
pages:
  - title: "SDK .Net"
    slug: /docs/sdks/dotnet
    icon: /assets/img/sdk-icons/dotnet.svg
  - title: "SDK Elixir"
    slug: /docs/sdks/elixir
    icon: /assets/img/sdk-icons/elixir.svg
  - title: "SDK Golang"
    slug: /docs/sdks/golang
    icon: /assets/img/sdk-icons/golang.svg
  - title: "SDK Java"
    slug: /docs/sdks/java
    icon: /assets/img/sdk-icons/java.svg
  - title: "SDK Node.js"
    slug: /docs/sdks/nodejs
    icon: /assets/img/sdk-icons/nodejs.svg
  - title: "JavaScript (navigateur)"
    slug: /docs/sdks/Javascript
    icon: /assets/img/framework-logos/js.png
  - title: "SDK PHP"
    slug: /docs/sdks/php
    icon: /assets/img/sdk-icons/php.svg
  - title: "SDK Python"
    slug: /docs/sdks/python
    icon: /assets/img/sdk-icons/python.svg
  - title: "Flutter (OpenTelemetry)"
    slug: /docs/sdks/flutter
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: "OpenTelemetry (tous langages)"
    slug: /docs/sdks/opentelemetry
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: "LLM et agents"
    slug: /docs/sdks/llm-observability
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: "Infrastructure"
    slug: /docs/sdks/infrastructure
    icon: /assets/img/framework-logos/kubernetes.svg
  - title: "Bases de données"
    slug: /docs/sdks/databases
    icon: /assets/img/opentelemetry-contrib-logos/postgresql.png
---


{#SDK-Guides}
# Guides des SDK

Chaque guide explique comment envoyer les logs, les traces et les métriques de votre stack à monoscope avec OpenTelemetry. Les SDK monoscope pour Node.js, Python, Go, PHP, Java et .NET ajoutent en option les bodies de requête et de réponse, le signalement des erreurs et la prise en charge de certains clients HTTP sortants. Le [guide Phoenix](/docs/sdks/elixir/phoenix/) distingue l’ancien client de requêtes d’une intégration OpenTelemetry.

Pour un langage sans SDK monoscope, utilisez directement [OpenTelemetry](/docs/sdks/opentelemetry/). Pour confier la configuration à votre agent de code, lisez [Premiers pas](/docs/onboarding/#connect-your-application).

{#Configure-and-Verify-Your-Integration}
## Configurer et vérifier votre intégration

- [Capture des données et identité](/docs/sdks/data-capture/) : capture des payloads, masquage, utilisateurs, tenants et sessions.
- [Dépannage des intégrations](/docs/sdks/troubleshooting/) : signaux manquants, configuration des exporters, propagation et arrêt.
- [Observabilité des LLM et des agents](/docs/sdks/llm-observability/) : appels de modèles, conversations, tokens et coût.

```=html
<hr />
```

```=html
<div id="sdk-images" class="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
  {% for page in this.frontmatter.pages %}
    <a href="{{ page.slug }}" class="docs-card-2 rounded-lg">
      <img src="{{ page.icon }}" alt="{{ page.title }}" class="h-12 w-12 not-prose" />
      <p class="text-base">{{ page.title }}</p>
    </a>
  {% endfor %}
</div>
```
