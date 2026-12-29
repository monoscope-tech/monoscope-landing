---
sourceHash: ec554cddadda6a2588d45eeae3a32d612beef903
title: "Clés d’API"
---

{#API-Keys}
# Clés d’API

Une clé d’API relie vos services à un projet monoscope. Vos SDK et l’OpenTelemetry Collector l’envoient avec la télémétrie, et la [CLI](/docs/ai/cli/), le [serveur MCP](/docs/ai/mcp/) et l’[API REST](/docs/api-reference/) l’utilisent pour s’authentifier. Ouvrez **Settings** → **API Keys**.

```=html
{% render "docs/components/shot", name: "settings-api-keys", alt: "La page des clés d’API avec le titre, la date de création et la valeur masquée de chaque clé" %}
```

Un éditeur ou un administrateur du projet peut créer, afficher et gérer les clés d’API.

{#Create-a-Key}
## Créer une clé

1. Cliquez sur **New Key**.
2. Saisissez un **Key title** qui indique où la clé est utilisée, par exemple `checkout-production`.
3. Cliquez sur **Create key**.
4. Cliquez sur **Copy key** et placez la clé dans la configuration de votre service.

Utilisez une clé différente pour chaque service ou environnement. Vous pourrez ainsi révoquer une clé sans arrêter les autres.

{#Revoke-a-Key}
## Révoquer une clé

```=html
<div class="callout">
  <i class="fa-solid fa-triangle-exclamation"></i>
  <p>monoscope rejette la télémétrie envoyée avec une clé révoquée. Avant de révoquer une clé, remplacez-la dans chaque service qui l’utilise.</p>
</div>
```

Cliquez sur **Revoke key** à côté de la clé, puis confirmez. Les clés révoquées passent dans **Archived keys**. Pour réutiliser une clé révoquée, ouvrez **Archived keys** et cliquez sur **Activate key**.
