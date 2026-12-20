---
sourceHash: 08d29030e08620fa3fa015236ffb4ad785e352c9
title: Guía del producto
ogTitle: Guía del producto de monoscope
pages:
  - title: Explorer
    slug: /docs/dashboard/dashboard-pages/api-log-explorer/
    icon: compass
    description: Busca logs, spans y solicitudes completas. Live tail.
  - title: Traces
    slug: /docs/dashboard/dashboard-pages/traces/
    icon: bars-staggered
    description: Sigue una solicitud a través de cada servicio.
  - title: Issues
    slug: /docs/dashboard/dashboard-pages/issues/
    icon: bug
    description: Errores, cambios de API y alertas, agrupados y clasificados.
  - title: Dashboards
    slug: /docs/dashboard/dashboard-pages/dashboard/
    icon: table-cells-large
    description: Dashboards integrados, plantillas y dashboards en YAML.
  - title: Monitores
    slug: /docs/dashboard/dashboard-pages/monitors/
    icon: bell
    description: Alertas sobre consultas, sondas de uptime, monitores de cron y páginas de estado.
  - title: Métricas y Service Map
    slug: /docs/dashboard/dashboard-pages/metrics/
    icon: chart-line
    description: Cada métrica que envías y cómo se conectan tus servicios.
  - title: Session replay y RUM
    slug: /docs/dashboard/dashboard-pages/session-replay/
    icon: circle-play
    description: Web vitals, errores del navegador y reproducción de sesiones.
  - title: LLM y agentes
    slug: /docs/dashboard/dashboard-pages/llm-agents/
    icon: sparkles
    description: Conversaciones, transcripciones, costo de modelos, temas y señales personalizadas.
  - title: Catálogo de APIs
    slug: /docs/dashboard/dashboard-pages/api-catalog/
    icon: arrow-right-arrow-left
    description: Cada endpoint que sirves y llamas, con documentación OpenAPI aprendida.
  - title: Infraestructura
    slug: /docs/dashboard/dashboard-pages/infrastructure/
    icon: server
    description: Hosts, contenedores, imágenes y Kubernetes.
  - title: Revisiones de impacto en producción
    slug: /docs/ai/impact-reviews/
    icon: code-pull-request
    description: Revisa el código modificado con evidencia de producción y demostraciones grabadas.
  - title: Recetario de consultas
    slug: /docs/dashboard/dashboard-pages/query-cookbook/
    icon: book-open
    description: Recetas para errores, latencia, usuarios, payloads y proporciones de métricas.
  - title: Lenguaje de consultas
    slug: /docs/dashboard/dashboard-pages/query-language/
    icon: magnifying-glass
    description: Operadores, agregaciones y funciones de métricas.
settings:
  - title: Proyecto
    slug: /docs/dashboard/settings-pages/project-settings/
    icon: gear
    description: Nombre, zona horaria y configuración de alertas.
  - title: API Keys
    slug: /docs/dashboard/settings-pages/api-keys/
    icon: key
    description: Crea y revoca las claves que usan tus SDK.
  - title: Equipo
    slug: /docs/dashboard/settings-pages/manage-members/
    icon: user-plus
    description: Miembros, roles y equipos que reciben alertas.
  - title: Integraciones
    slug: /docs/dashboard/settings-pages/integrations/
    icon: plug
    description: Correo electrónico, Slack, Discord, WhatsApp y PagerDuty.
  - title: Prometheus
    slug: /docs/dashboard/settings-pages/prometheus/
    icon: fire
    description: Haz scraping de métricas de tus endpoints /metrics.
  - title: Almacenamiento
    slug: /docs/dashboard/settings-pages/s3-storage/
    icon: bucket
    description: Guarda todos los datos del proyecto en tu propio bucket S3.
---

{#Product-Guide}
# Guía del producto

Estas guías describen cada página de la app de monoscope: qué muestra y cómo usarla. Para enviar datos a monoscope primero, consulta [Primeros pasos](/docs/onboarding/). Para trabajar con monoscope desde una terminal o un agente de programación, consulta [IA](/docs/ai/).

{#Pages}
## Páginas

```=html
<div class="docs-grid not-prose">
{% for page in this.frontmatter.pages %}
  <a href="{{ page.slug }}" class="docs-grid__cell">
    <p><i class="fa-solid fa-{{ page.icon }}" aria-hidden="true"></i><strong>{{ page.title }}</strong></p>
    <span>{{ page.description }}</span>
  </a>
{% endfor %}
</div>
```

{#Settings}
## Configuración

```=html
<div class="docs-grid not-prose">
{% for page in this.frontmatter.settings %}
  <a href="{{ page.slug }}" class="docs-grid__cell">
    <p><i class="fa-solid fa-{{ page.icon }}" aria-hidden="true"></i><strong>{{ page.title }}</strong></p>
    <span>{{ page.description }}</span>
  </a>
{% endfor %}
</div>
```
