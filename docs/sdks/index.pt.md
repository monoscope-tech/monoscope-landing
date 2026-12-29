---
sourceHash: 039f0f9e0bfdbf7e008c5953960e734eaae987e0
title: Guias de SDK
pages:
  - title: SDKs .Net
    slug: /docs/sdks/dotnet
    icon: /assets/img/sdk-icons/dotnet.svg
  - title: SDKs Elixir
    slug: /docs/sdks/elixir
    icon: /assets/img/sdk-icons/elixir.svg
  - title: SDKs Golang
    slug: /docs/sdks/golang
    icon: /assets/img/sdk-icons/golang.svg
  - title: SDKs Java
    slug: /docs/sdks/java
    icon: /assets/img/sdk-icons/java.svg
  - title: SDKs Node.js
    slug: /docs/sdks/nodejs
    icon: /assets/img/sdk-icons/nodejs.svg
  - title: Javascript (navegador)
    slug: /docs/sdks/Javascript
    icon: /assets/img/framework-logos/js.png
  - title: SDKs PHP
    slug: /docs/sdks/php
    icon: /assets/img/sdk-icons/php.svg
  - title: SDKs Python
    slug: /docs/sdks/python
    icon: /assets/img/sdk-icons/python.svg
  - title: Flutter (OpenTelemetry)
    slug: /docs/sdks/flutter
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: OpenTelemetry (qualquer linguagem)
    slug: /docs/sdks/opentelemetry
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: LLMs e agentes
    slug: /docs/sdks/llm-observability
    icon: /assets/img/sdk-icons/opentelemetry.svg
  - title: Infraestrutura
    slug: /docs/sdks/infrastructure
    icon: /assets/img/framework-logos/kubernetes.svg
  - title: Bancos de dados
    slug: /docs/sdks/databases
    icon: /assets/img/opentelemetry-contrib-logos/postgresql.png
---

{#SDK-Guides}
# Guias de SDK

Cada guia mostra como enviar logs, traces e métricas da sua stack para o monoscope com OpenTelemetry. Os SDKs do monoscope para Node.js, Python, Go, PHP, Java e .NET adicionam a captura opcional dos bodies de requisição e resposta, o reporte de erros e o monitoramento dos clientes HTTP de saída suportados. O [guia do Phoenix](/docs/sdks/elixir/phoenix/) diferencia o cliente legado de requisições de uma integração com OpenTelemetry.

Para uma linguagem sem SDK do monoscope, use o [OpenTelemetry](/docs/sdks/opentelemetry/) diretamente. Para deixar seu agente de código fazer a configuração, leia [Primeiros passos](/docs/onboarding/#connect-your-application).

{#Configure-and-Verify-Your-Integration}
## Configure e verifique sua integração

- [Captura de dados e identidade](/docs/sdks/data-capture/): captura de payloads, mascaramento, usuários, tenants e sessões.
- [Solução de problemas de integração](/docs/sdks/troubleshooting/): sinais ausentes, configuração de exporters, propagação e encerramento.
- [Observabilidade de LLMs e agentes](/docs/sdks/llm-observability/): chamadas a modelos, conversas, tokens e custo.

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
