---
sourceHash: 039f0f9e0bfdbf7e008c5953960e734eaae987e0
title: Guías de SDK
pages:
  - title: "SDK de .Net"
    slug: /docs/sdks/dotnet
    icon: /assets/img/sdk-icons/dotnet.svg
  - title: "SDK de Elixir"
    slug: /docs/sdks/elixir
    icon: /assets/img/sdk-icons/elixir.svg
  - title: "SDK de Golang"
    slug: /docs/sdks/golang
    icon: /assets/img/sdk-icons/golang.svg
  - title: "SDK de Java"
    slug: /docs/sdks/java
    icon: /assets/img/sdk-icons/java.svg
  - title: "SDK de Nodejs"
    slug: /docs/sdks/nodejs
    icon: /assets/img/sdk-icons/nodejs.svg
  - title: "Javascript (navegador)"
    slug: /docs/sdks/Javascript
    icon: /assets/img/framework-logos/js.png
  - title: "SDK de PHP"
    slug: /docs/sdks/php
    icon: /assets/img/sdk-icons/php.svg
  - title: "SDK de Python"
    slug: /docs/sdks/python
    icon: /assets/img/sdk-icons/python.svg
  - title: "Flutter (OpenTelemetry)"
    slug: /docs/sdks/flutter
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: "OpenTelemetry (cualquier lenguaje)"
    slug: /docs/sdks/opentelemetry
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: "LLM y agentes"
    slug: /docs/sdks/llm-observability
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: "Infraestructura"
    slug: /docs/sdks/infrastructure
    icon: /assets/img/framework-logos/kubernetes.svg
  - title: "Bases de datos"
    slug: /docs/sdks/databases
    icon: /assets/img/opentelemetry-contrib-logos/postgresql.png
---

{#SDK-Guides}
# Guías de SDK

Cada guía muestra cómo enviar logs, traces y métricas desde tu stack a monoscope con OpenTelemetry. Los SDK de monoscope para Node.js, Python, Go, PHP, Java y .NET añaden, de forma opcional, los bodies de solicitud y respuesta, el reporte de errores y los clientes HTTP salientes compatibles. La [guía de Phoenix](/docs/sdks/elixir/phoenix/) explica la diferencia entre el cliente heredado de solicitudes y una integración con OpenTelemetry.

Para un lenguaje sin SDK de monoscope, usa [OpenTelemetry](/docs/sdks/opentelemetry/) directamente. Para que tu agente de programación haga la configuración, lee [Primeros pasos](/docs/onboarding/#connect-your-application).

{#Configure-and-Verify-Your-Integration}
## Configura y verifica tu integración

- [Captura de datos e identidad](/docs/sdks/data-capture/): captura de payloads, enmascaramiento, usuarios, tenants y sesiones.
- [Solución de problemas de integración](/docs/sdks/troubleshooting/): señales que faltan, configuración del exporter, propagación y apagado.
- [Observabilidad de LLM y agentes](/docs/sdks/llm-observability/): llamadas a modelos, conversaciones, tokens y costo.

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
