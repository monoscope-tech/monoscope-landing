---
sourceHash: bcd137b61691d54b9fc6d7c9d1cefea776220a0a
title: Preguntas frecuentes
faqs:
  - q: ¿Qué lenguajes y frameworks son compatibles?
    a: monoscope recibe datos de OpenTelemetry, así que cualquier lenguaje con un SDK de OpenTelemetry puede enviar logs, traces y métricas. Tenemos guías para Node.js, Python, Go, Java, PHP, .NET, Elixir, Flutter y el navegador, y para Docker, Kubernetes y hosts Linux. Consulta las <a href="/docs/sdks/">guías de SDK</a>. Si tu stack no aparece, escribe a <a href="mailto:hello@monoscope.tech">hello@monoscope.tech</a>.
  - q: ¿Puedo conservar mis datos en mi propia infraestructura?
    a: Sí, de dos formas. En monoscope Cloud, puedes conectar tu propio bucket S3 y monoscope guarda ahí todos los datos del proyecto, en archivos abiertos de Delta Lake y Parquet. Consulta <a href="/docs/dashboard/settings-pages/s3-storage/">Almacenamiento</a>. O puedes autoalojar monoscope. Es open source con licencia AGPL-3.0. Consulta el <a href="https://github.com/monoscope-tech/monoscope" target="_blank" rel="noopener noreferrer">repositorio de GitHub</a>.
  - q: ¿Los bodies de solicitud y respuesta cuestan más?
    a: No. Los bodies de solicitud y respuesta no suben el precio. Consulta los <a href="/pricing/">precios</a>.
  - q: ¿Hay un plan gratuito?
    a: Sí. El plan gratuito incluye 10.000 eventos al día. El plan Cloud cuesta 29 US$ al mes con 20 millones de eventos incluidos, y después 1 US$ por cada millón adicional. Consulta los <a href="/pricing/">precios</a>.
  - q: ¿monoscope hará más lenta mi aplicación?
    a: Los SDK de OpenTelemetry envían los datos por lotes en segundo plano, así que no esperan a monoscope antes de responder una solicitud. El costo es pequeño, pero no es cero. Mídelo en tu propio servicio si la latencia es crítica.
  - q: ¿Cómo evito que lleguen datos sensibles a monoscope?
    a: Elimina o enmascara los campos sensibles en tu aplicación o en el OpenTelemetry Collector antes de que los datos salgan de tus servidores. Varios SDK tienen opciones para enmascarar headers y campos del body. Consulta la guía de tu <a href="/docs/sdks/">SDK</a>. Para que los nombres y correos de los usuarios no aparezcan en las alertas de Slack, desactiva <b>Include affected user identity in alerts</b> en la página de <a href="/docs/dashboard/settings-pages/integrations/">Integraciones</a>.
  - q: ¿Dónde se guardan mis datos?
    a: monoscope Cloud guarda tus datos en EE. UU. o en la UE; eliges la región al crear un proyecto. Si conectas tu propio bucket S3, los datos se guardan en tu bucket, en la región que elijas.
  - q: ¿Tienen SOC 2 o ISO 27001?
    a: Todavía no. Si necesitas una revisión de seguridad, escribe a <a href="mailto:hello@monoscope.tech">hello@monoscope.tech</a>.
  - q: ¿En qué se diferencia monoscope de otras herramientas de observabilidad?
    a: monoscope guarda cada solicitud y respuesta de API, las tuyas y las de tus proveedores, junto a tus logs, traces y métricas. Cuando algo falla, su IA investiga con esa evidencia. Consulta las <a href="/compare/">comparativas</a>.
---

{#Frequently-Asked-Questions}
# Preguntas frecuentes

```=html
<section class="max-w-3xl not-prose">
  <div class="flex flex-col gap-3">
    {% for faq in this.frontmatter.faqs %}
    <details class="faq group border border-strokeWeak bg-bgRaised rounded-xl overflow-hidden">
      <summary class="flex gap-3 items-center w-full px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-fillWeak transition-colors duration-150 font-medium text-textStrong">
        <i class="fa-solid fa-chevron-right text-iconNeutral text-xs transition-transform duration-150 group-open:rotate-90" aria-hidden="true"></i>
        {{ faq.q }}
      </summary>
      <div class="px-5 pb-5 pl-11 text-textWeak leading-relaxed faq-answer">{{ faq.a }}</div>
    </details>
    {% endfor %}
  </div>
</section>
```
