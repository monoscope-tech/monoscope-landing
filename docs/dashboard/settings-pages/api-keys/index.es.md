---
sourceHash: ec554cddadda6a2588d45eeae3a32d612beef903
title: API Keys
---

{#API-Keys}
# API Keys

Una API key conecta tus servicios con un proyecto de monoscope. Tus SDK y el OpenTelemetry Collector la envían junto con la telemetría, y la [CLI](/docs/ai/cli/), el [servidor MCP](/docs/ai/mcp/) y la [API REST](/docs/api-reference/) la usan para autenticarse. Abre **Settings** → **API Keys**.

```=html
{% render "docs/components/shot", name: "settings-api-keys", alt: "La página API Keys con el título, la fecha de creación y el valor enmascarado de cada clave" %}
```

Una persona con rol de editor o admin del proyecto puede crear, mostrar y gestionar API keys.

{#Create-a-Key}
## Crea una clave

1. Haz clic en **New Key**.
2. Escribe un **Key title** que diga dónde se usa la clave, por ejemplo `checkout-production`.
3. Haz clic en **Create key**.
4. Haz clic en **Copy key** y pon la clave en la configuración de tu servicio.

Usa una clave distinta para cada servicio o entorno. Así puedes revocar una clave sin detener las demás.

{#Revoke-a-Key}
## Revoca una clave

```=html
<div class="callout">
  <i class="fa-solid fa-triangle-exclamation"></i>
  <p>monoscope rechaza la telemetría enviada con una clave revocada. Antes de revocar una clave, reemplázala en cada servicio que la use.</p>
</div>
```

Haz clic en **Revoke key** junto a la clave y confirma. Las claves revocadas pasan a **Archived keys**. Para volver a usar una clave revocada, abre **Archived keys** y haz clic en **Activate key**.
