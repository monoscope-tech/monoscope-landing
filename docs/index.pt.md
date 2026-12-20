---
sourceHash: e9d558a38d736297a99b289e47405161f16fa475
title: Início
ogTitle: Documentação do monoscope
---

```=html
<style>
  .quote-logo-mono { filter: brightness(0); }
  [data-theme=dark] .quote-logo-mono { filter: brightness(0) invert(1); }
</style>
<section class="max-w-8xl mx-auto px-2 pb-24 md:pb-32 not-prose">

  <div class="grid md:grid-cols-2 gap-10 lg:gap-16 items-center mt-12 md:mt-20 not-prose">
    <div>
      <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.04]">Instrumente rápido. Investigue mais rápido ainda.</h1>
      <p class="text-lg text-textWeak mt-5 max-w-md">Deixe o seu agente de código adicionar o OpenTelemetry, ou aponte qualquer exporter do OpenTelemetry para o monoscope. Depois, investigue pelo dashboard, pela CLI ou pelo seu agente.</p>
      <div class="flex items-center gap-3 mt-8 flex-wrap">
        <a href="/docs/onboarding/" class="btn btn-primary sm:w-48">Comece agora</a>
        <a href="/docs/sdks/" class="btn btn-secondary sm:w-48">Ver os guias de SDK</a>
      </div>
    </div>

    <aside>
      <div class="rounded-xl overflow-hidden shadow-sm" style="background:#0d1117;border:1px solid rgba(255,255,255,.08)">
        <div class="flex items-center justify-between px-4 py-2 text-xs font-mono uppercase tracking-wider" style="color:rgba(230,237,243,.55);border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full" style="background:rgba(230,237,243,.35)"></span><span>Com o seu agente de código</span></div>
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
      <p><i class="fa-solid fa-circle-play"></i> <strong>Primeiros passos</strong></p>
      <span>Crie uma conta, pegue uma API key e envie os seus primeiros eventos em cerca de cinco minutos.</span>
    </a>
    <a href="/docs/sdks/" class="docs-grid__cell">
      <p><i class="fa-solid fa-code"></i> <strong>Guias de SDK</strong></p>
      <span>Configure o seu framework, capture os bodies de requisição e resposta e mascare campos sensíveis. OpenTelemetry para todo o resto.</span>
    </a>
    <a href="/docs/ai/" class="docs-grid__cell">
      <p><i class="fa-solid fa-robot"></i> <strong>IA</strong></p>
      <span>A CLI, as skills para agentes e o servidor MCP hospedado. Uma API key, um formato JSON, para shells, agentes e CI.</span>
    </a>
    <a href="/docs/dashboard/" class="docs-grid__cell">
      <p><i class="fa-solid fa-chart-line"></i> <strong>Guia do produto</strong></p>
      <span>Explorer, issues, monitores, dashboards, o catálogo de APIs e as revisões de impacto em produção.</span>
    </a>
    <a href="/features/" class="docs-grid__cell">
      <p><i class="fa-solid fa-star"></i> <strong>Visão geral do produto</strong></p>
      <span>O que o monoscope faz, página por página: o AI SRE, issues, logs e traces, dashboards e session replay.</span>
    </a>
    <a href="/docs/sdks/opentelemetry/" class="docs-grid__cell">
      <p><i class="fa-solid fa-diagram-project"></i> <strong>OpenTelemetry</strong></p>
      <span>Envie traces, logs e métricas de qualquer linguagem ou collector com quatro variáveis de ambiente.</span>
    </a>
  </div>

  <nav class="mt-10 not-prose" aria-label="Fluxos da documentação">
    <p class="font-semibold">Fluxos comuns</p>
    <ul class="mt-3 space-y-2">
      <li><a class="underline" href="/docs/dashboard/dashboard-pages/query-cookbook/">Investigue erros e latência com KQL</a></li>
      <li><a class="underline" href="/docs/ai/impact-reviews/">Configure as revisões de impacto em produção</a></li>
      <li><a class="underline" href="/docs/ai/proofs/">Grave a prova de um pull request</a></li>
      <li><a class="underline" href="/docs/sdks/data-capture/">Capture payloads e identifique usuários</a></li>
      <li><a class="underline" href="/docs/sdks/troubleshooting/">Resolva problemas de telemetria ausente</a></li>
    </ul>
  </nav>

  <nav class="mt-10 not-prose" aria-label="Workshops">
    <p class="font-semibold">Aprenda na prática</p>
    <p class="mt-1 text-textWeak">Os <a class="underline" href="/workshops/">workshops</a> práticos levam de 15 a 30 minutos cada, no seu próprio projeto.</p>
    <ul class="mt-3 space-y-2">
      <li><a class="underline" href="/workshops/first-trace-nodejs/">Envie o seu primeiro trace de uma API em Node.js</a></li>
      <li><a class="underline" href="/workshops/kql-queries-to-dashboards/">Da consulta KQL ao dashboard e ao alerta</a></li>
      <li><a class="underline" href="/workshops/investigate-from-terminal/">Investigue um erro de produção pelo seu terminal</a></li>
      <li><a class="underline" href="/workshops/coding-agent-mcp/">Dê contexto de produção ao seu agente de código com MCP</a></li>
      <li><a class="underline" href="/workshops/routines-and-ai-sre/">Configure o AI SRE e a sua primeira rotina</a></li>
    </ul>
  </nav>

  <figure class="mt-20 md:mt-24 max-w-3xl not-prose border-l-2 border-strokeBrand-weak pl-6">
    <blockquote class="text-textStrong font-medium tracking-tight" style="font-size:clamp(1.125rem, 1.6vw, 1.5rem); line-height:1.45;">
      <span class="text-fillBrand-strong mr-0.5" aria-hidden="true">&ldquo;</span>A melhor ferramenta de observabilidade que usamos hoje na Woodcore. O monoscope nos avisa sobre qualquer mudança, por menor que seja, ou problema que aconteça no sistema.<span class="text-fillBrand-strong ml-0.5" aria-hidden="true">&rdquo;</span>
    </blockquote>
    <figcaption class="mt-4 flex items-center gap-3 text-textWeak" style="font-size:0.875rem;">
      <img src="/assets/img/customers/woodcore-logo-full.svg" alt="Woodcore" class="h-5 w-auto opacity-50 quote-logo-mono" />
      <span>Samuel Joseph, CEO da Woodcore</span>
    </figcaption>
  </figure>

  <div class="mt-24 md:mt-32 mb-8">
    <p class="text-xs uppercase tracking-[0.18em] font-medium text-textWeak mb-3">Linguagens e frameworks</p>
    <h2 class="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.1]">Escolha o seu SDK</h2>
  </div>
```

```=html
{% render "default/markdown/integration-footer.liquid", config:config %}
```

```=html
</section>
```
