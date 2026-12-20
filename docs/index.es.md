---
sourceHash: e9d558a38d736297a99b289e47405161f16fa475
title: Inicio
ogTitle: Documentación de monoscope
---

```=html
<style>
  .quote-logo-mono { filter: brightness(0); }
  [data-theme=dark] .quote-logo-mono { filter: brightness(0) invert(1); }
</style>
<section class="max-w-8xl mx-auto px-2 pb-24 md:pb-32 not-prose">

  <div class="grid md:grid-cols-2 gap-10 lg:gap-16 items-center mt-12 md:mt-20 not-prose">
    <div>
      <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.04]">Instrumenta rápido. Investiga más rápido.</h1>
      <p class="text-lg text-textWeak mt-5 max-w-md">Deja que tu agente de programación agregue OpenTelemetry, o apunta cualquier exporter de OpenTelemetry a monoscope. Después investiga desde el dashboard, la CLI o tu agente.</p>
      <div class="flex items-center gap-3 mt-8 flex-wrap">
        <a href="/docs/onboarding/" class="btn btn-primary sm:w-48">Empieza</a>
        <a href="/docs/sdks/" class="btn btn-secondary sm:w-48">Ver guías de SDK</a>
      </div>
    </div>

    <aside>
      <div class="rounded-xl overflow-hidden shadow-sm" style="background:#0d1117;border:1px solid rgba(255,255,255,.08)">
        <div class="flex items-center justify-between px-4 py-2 text-xs font-mono uppercase tracking-wider" style="color:rgba(230,237,243,.55);border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full" style="background:rgba(230,237,243,.35)"></span><span>Con tu agente de programación</span></div>
          <button type="button" class="opacity-70 hover:opacity-100 transition-opacity cursor-pointer" data-copy="{{ 'docs.copy' | t: default: 'Copy' }}" data-copied="{{ 'copy.done' | t: default: 'Copied' }}" onclick="const p=this.closest('div.rounded-xl').querySelector('pre');navigator.clipboard.writeText(p.innerText);this.innerText=this.dataset.copied;setTimeout(()=>this.innerText=this.dataset.copy,1500)">{{ 'docs.copy' | t: default: 'Copy' }}</button>
        </div>
        <pre class="m-0 px-5 py-4 text-[13px] leading-relaxed overflow-x-auto" style="background:transparent;color:#e6edf3;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace"><span style="color:rgba(230,237,243,.45)"># Install the monoscope skills (Claude Code)</span>
claude plugin marketplace add monoscope-tech/skills
claude plugin install monoscope-skills@monoscope-skills

<span style="color:rgba(230,237,243,.45)"># Install the CLI and log in</span>
curl https://monoscopehq.com/install.sh | sh
monoscope auth login

<span style="color:rgba(230,237,243,.45)"># Then, in Claude Code:
# /monoscope-skills:instrument Add OpenTelemetry for monoscope</span></pre>
      </div>
    </aside>
  </div>

  <div aria-hidden="true" class="relative mt-14 md:mt-20 h-32 md:h-48 rounded-[2rem] overflow-hidden">
    <img src="/assets/img/home/art/page-docs.webp" alt="" width="2688" height="448" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover object-center dark:opacity-60 [mask-image:linear-gradient(to_top,black_30%,rgb(0_0_0/.8)_44%,rgb(0_0_0/.52)_58%,rgb(0_0_0/.26)_72%,rgb(0_0_0/.09)_86%,transparent)]" />
  </div>

  <div class="docs-grid not-prose mt-14 md:mt-20">
    <a href="/docs/onboarding/" class="docs-grid__cell">
      <p><i class="fa-solid fa-circle-play"></i> <strong>Primeros pasos</strong></p>
      <span>Crea una cuenta, obtén una API key y envía tus primeros eventos en unos cinco minutos.</span>
    </a>
    <a href="/docs/sdks/" class="docs-grid__cell">
      <p><i class="fa-solid fa-code"></i> <strong>Guías de SDK</strong></p>
      <span>Configura tu framework, captura los bodies de solicitud y respuesta, y enmascara los campos sensibles. OpenTelemetry para todo lo demás.</span>
    </a>
    <a href="/docs/ai/" class="docs-grid__cell">
      <p><i class="fa-solid fa-robot"></i> <strong>IA</strong></p>
      <span>La CLI, las skills para agentes y el servidor MCP alojado. Una API key, una forma de JSON, para shells, agentes y CI.</span>
    </a>
    <a href="/docs/dashboard/" class="docs-grid__cell">
      <p><i class="fa-solid fa-chart-line"></i> <strong>Guía del producto</strong></p>
      <span>Explorer, issues, monitores, dashboards, el catálogo de APIs y las revisiones de impacto en producción.</span>
    </a>
    <a href="/features/" class="docs-grid__cell">
      <p><i class="fa-solid fa-star"></i> <strong>Resumen del producto</strong></p>
      <span>Qué hace monoscope, página por página: el AI SRE, issues, logs y traces, dashboards y session replay.</span>
    </a>
    <a href="/docs/sdks/opentelemetry/" class="docs-grid__cell">
      <p><i class="fa-solid fa-diagram-project"></i> <strong>OpenTelemetry</strong></p>
      <span>Envía traces, logs y métricas desde cualquier lenguaje o collector con cuatro variables de entorno.</span>
    </a>
  </div>

  <nav class="mt-10 not-prose" aria-label="Documentation workflows">
    <p class="font-semibold">Flujos de trabajo comunes</p>
    <ul class="mt-3 space-y-2">
      <li><a class="underline" href="/docs/dashboard/dashboard-pages/query-cookbook/">Investiga errores y latencia con KQL</a></li>
      <li><a class="underline" href="/docs/ai/impact-reviews/">Configura las revisiones de impacto en producción</a></li>
      <li><a class="underline" href="/docs/ai/proofs/">Graba una demostración de un pull request</a></li>
      <li><a class="underline" href="/docs/sdks/data-capture/">Captura payloads e identifica usuarios</a></li>
      <li><a class="underline" href="/docs/sdks/troubleshooting/">Soluciona la telemetría que falta</a></li>
    </ul>
  </nav>

  <nav class="mt-10 not-prose" aria-label="Workshops">
    <p class="font-semibold">Aprende haciendo</p>
    <p class="mt-1 text-textWeak">Los <a class="underline" href="/workshops/">talleres</a> prácticos duran de 15 a 30 minutos cada uno, en tu propio proyecto.</p>
    <ul class="mt-3 space-y-2">
      <li><a class="underline" href="/workshops/first-trace-nodejs/">Envía tu primer trace desde una API de Node.js</a></li>
      <li><a class="underline" href="/workshops/kql-queries-to-dashboards/">De una consulta KQL a un dashboard y una alerta</a></li>
      <li><a class="underline" href="/workshops/investigate-from-terminal/">Investiga un error de producción desde tu terminal</a></li>
      <li><a class="underline" href="/workshops/coding-agent-mcp/">Dale a tu agente de programación contexto de producción con MCP</a></li>
      <li><a class="underline" href="/workshops/routines-and-ai-sre/">Configura el AI SRE y tu primera rutina</a></li>
    </ul>
  </nav>

  <figure class="mt-20 md:mt-24 max-w-3xl not-prose border-l-2 border-strokeBrand-weak pl-6">
    <blockquote class="text-textStrong font-medium tracking-tight" style="font-size:clamp(1.125rem, 1.6vw, 1.5rem); line-height:1.45;">
      <span class="text-fillBrand-strong mr-0.5" aria-hidden="true">&ldquo;</span>La mejor herramienta de observabilidad que usamos hoy en Woodcore: monoscope nos avisa de cualquier cambio o problema, por pequeño que sea, que ocurre en el sistema.<span class="text-fillBrand-strong ml-0.5" aria-hidden="true">&rdquo;</span>
    </blockquote>
    <figcaption class="mt-4 flex items-center gap-3 text-textWeak" style="font-size:0.875rem;">
      <img src="/assets/img/customers/woodcore-logo-full.svg" alt="Woodcore" class="h-5 w-auto opacity-50 quote-logo-mono" />
      <span>Samuel Joseph, CEO de Woodcore</span>
    </figcaption>
  </figure>

  <div class="mt-24 md:mt-32 mb-8">
    <p class="text-xs uppercase tracking-[0.18em] font-medium text-textWeak mb-3">Lenguajes y frameworks</p>
    <h2 class="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.1]">Elige tu SDK</h2>
  </div>
```

```=html
{% render "default/markdown/integration-footer.liquid", config:config %}
```

```=html
</section>
```
