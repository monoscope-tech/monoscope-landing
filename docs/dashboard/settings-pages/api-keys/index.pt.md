---
sourceHash: ec554cddadda6a2588d45eeae3a32d612beef903
title: API keys
---

{#API-Keys}
# API keys

Uma API key conecta os seus serviços a um projeto do monoscope. Os seus SDKs e o OpenTelemetry Collector a enviam junto com a telemetria, e a [CLI](/docs/ai/cli/), o [servidor MCP](/docs/ai/mcp/) e a [API REST](/docs/api-reference/) a usam para autenticar. Abra **Settings** → **API Keys**.

```=html
{% render "docs/components/shot", name: "settings-api-keys", alt: "A página de API keys com o título, a data de criação e o valor mascarado de cada chave" %}
```

Um editor ou admin do projeto pode criar, revelar e gerenciar API keys.

{#Create-a-Key}
## Crie uma chave

1. Clique em **New Key**.
2. Informe um **Key title** que diga onde a chave é usada, por exemplo `checkout-production`.
3. Clique em **Create key**.
4. Clique em **Copy key** e coloque a chave na configuração do seu serviço.

Use uma chave diferente para cada serviço ou ambiente. Assim você pode revogar uma chave sem parar as outras.

{#Revoke-a-Key}
## Revogue uma chave

```=html
<div class="callout">
  <i class="fa-solid fa-triangle-exclamation"></i>
  <p>O monoscope rejeita a telemetria enviada com uma chave revogada. Antes de revogar uma chave, substitua-a em todos os serviços que a usam.</p>
</div>
```

Clique em **Revoke key** ao lado da chave e confirme. As chaves revogadas vão para **Archived keys**. Para usar uma chave revogada de novo, abra **Archived keys** e clique em **Activate key**.
