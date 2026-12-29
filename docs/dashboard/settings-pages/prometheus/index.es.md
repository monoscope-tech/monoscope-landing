---
sourceHash: e4b8a4f61507290fd6c520f10489d81c8b36b506
title: Prometheus
ogTitle: Scraping de endpoints de Prometheus
---

{#Prometheus}
# Prometheus

monoscope puede hacer scraping de tus endpoints `/metrics` de Prometheus de forma programada, sin ejecutar ningún collector. Las métricas aparecen en el [explorador de métricas](/docs/dashboard/dashboard-pages/metrics/) y se pueden usar en dashboards y monitores. Abre **Settings** → **Prometheus**. Una persona con rol de editor del proyecto puede configurar los targets de Prometheus.

{#Add-a-Scrape-Target}
## Agrega un target de scraping

1. Haz clic en **Add scrape target**.
2. Escribe un nombre y la **Metrics URL**, por ejemplo `http://service:9090/metrics`. La URL debe ser accesible desde monoscope y devolver el formato de exposición de texto de Prometheus.
3. Selecciona el **Scrape interval**: 1 minuto, 5 minutos, 15 minutos o 1 hora.
4. Si el endpoint necesita autenticación, escribe el **Authorization header**. monoscope lo envía en cada scraping.
5. Opcional: agrega **Static labels**, por ejemplo `env=prod, team=core`. monoscope las agrega a cada métrica de este target.
6. Haz clic en **Test connection** para hacer scraping del endpoint una vez.
7. Guarda el target.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Si tu endpoint está en una red privada a la que monoscope no puede acceder, ejecuta en su lugar el OpenTelemetry Collector con un receiver de Prometheus. Consulta las <a href="/docs/sdks/infrastructure/">guías de infraestructura</a>.</p>
</div>
```
