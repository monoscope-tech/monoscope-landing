---
sourceHash: e9d558a38d736297a99b289e47405161f16fa475
title: "Accueil"
ogTitle: "Documentation monoscope"
---

```=html
<style>
  .quote-logo-mono { filter: brightness(0); }
  [data-theme=dark] .quote-logo-mono { filter: brightness(0) invert(1); }
</style>
<section class="max-w-8xl mx-auto px-2 pb-24 md:pb-32 not-prose">

  <div class="grid md:grid-cols-2 gap-10 lg:gap-16 items-center mt-12 md:mt-20 not-prose">
    <div>
      <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.04]">Instrumentez vite. Enquêtez plus vite.</h1>
      <p class="text-lg text-textWeak mt-5 max-w-md">Laissez votre agent de code ajouter OpenTelemetry, ou pointez n’importe quel exporter OpenTelemetry vers monoscope. Enquêtez ensuite depuis le dashboard, la CLI ou votre agent.</p>
      <div class="flex items-center gap-3 mt-8 flex-wrap">
        <a href="/docs/onboarding/" class="btn btn-primary sm:w-48">Démarrer</a>
        <a href="/docs/sdks/" class="btn btn-secondary sm:w-48">Parcourir les guides des SDK</a>
      </div>
    </div>

    <aside>
      <div class="rounded-xl overflow-hidden shadow-sm" style="background:#0d1117;border:1px solid rgba(255,255,255,.08)">
        <div class="flex items-center justify-between px-4 py-2 text-xs font-mono uppercase tracking-wider" style="color:rgba(230,237,243,.55);border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full" style="background:rgba(230,237,243,.35)"></span><span>Avec votre agent de code</span></div>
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
      <p><i class="fa-solid fa-circle-play"></i> <strong>Premiers pas</strong></p>
      <span>Créez un compte, obtenez une clé d’API et envoyez vos premiers événements en cinq minutes environ.</span>
    </a>
    <a href="/docs/sdks/" class="docs-grid__cell">
      <p><i class="fa-solid fa-code"></i> <strong>Guides des SDK</strong></p>
      <span>Configurez votre framework, capturez les bodies de requête et de réponse, et masquez les champs sensibles. OpenTelemetry pour tout le reste.</span>
    </a>
    <a href="/docs/ai/" class="docs-grid__cell">
      <p><i class="fa-solid fa-robot"></i> <strong>IA</strong></p>
      <span>La CLI, les skills d’agent et le serveur MCP hébergé. Une seule clé d’API, un seul format JSON, pour les shells, les agents et la CI.</span>
    </a>
    <a href="/docs/dashboard/" class="docs-grid__cell">
      <p><i class="fa-solid fa-chart-line"></i> <strong>Guide du produit</strong></p>
      <span>Explorer, issues, monitors, dashboards, le catalogue d’API et les revues d’impact en production.</span>
    </a>
    <a href="/features/" class="docs-grid__cell">
      <p><i class="fa-solid fa-star"></i> <strong>Aperçu du produit</strong></p>
      <span>Ce que fait monoscope, page par page : l’AI SRE, les issues, les logs et traces, les dashboards et le session replay.</span>
    </a>
    <a href="/docs/sdks/opentelemetry/" class="docs-grid__cell">
      <p><i class="fa-solid fa-diagram-project"></i> <strong>OpenTelemetry</strong></p>
      <span>Envoyez des traces, des logs et des métriques depuis n’importe quel langage ou collector avec quatre variables d’environnement.</span>
    </a>
  </div>

  <nav class="mt-10 not-prose" aria-label="Workflows de la documentation">
    <p class="font-semibold">Workflows courants</p>
    <ul class="mt-3 space-y-2">
      <li><a class="underline" href="/docs/dashboard/dashboard-pages/query-cookbook/">Enquêter sur les erreurs et la latence avec KQL</a></li>
      <li><a class="underline" href="/docs/ai/impact-reviews/">Configurer les revues d’impact en production</a></li>
      <li><a class="underline" href="/docs/ai/proofs/">Enregistrer la preuve d’une pull request</a></li>
      <li><a class="underline" href="/docs/sdks/data-capture/">Capturer les payloads et identifier les utilisateurs</a></li>
      <li><a class="underline" href="/docs/sdks/troubleshooting/">Diagnostiquer une télémétrie manquante</a></li>
    </ul>
  </nav>

  <nav class="mt-10 not-prose" aria-label="Ateliers">
    <p class="font-semibold">Apprendre en pratiquant</p>
    <p class="mt-1 text-textWeak">Les <a class="underline" href="/workshops/">ateliers</a> pratiques prennent de 15 à 30 minutes chacun, dans votre propre projet.</p>
    <ul class="mt-3 space-y-2">
      <li><a class="underline" href="/workshops/first-trace-nodejs/">Envoyer votre première trace depuis une API Node.js</a></li>
      <li><a class="underline" href="/workshops/kql-queries-to-dashboards/">De la requête KQL au dashboard et à l’alerte</a></li>
      <li><a class="underline" href="/workshops/investigate-from-terminal/">Enquêter sur une erreur de production depuis votre terminal</a></li>
      <li><a class="underline" href="/workshops/coding-agent-mcp/">Donner le contexte de production à votre agent de code avec MCP</a></li>
      <li><a class="underline" href="/workshops/routines-and-ai-sre/">Configurer l’AI SRE et votre première routine</a></li>
    </ul>
  </nav>

  <figure class="mt-20 md:mt-24 max-w-3xl not-prose border-l-2 border-strokeBrand-weak pl-6">
    <blockquote class="text-textStrong font-medium tracking-tight" style="font-size:clamp(1.125rem, 1.6vw, 1.5rem); line-height:1.45;">
      <span class="text-fillBrand-strong mr-0.5" aria-hidden="true">&ldquo;</span>Le meilleur outil d’observabilité que nous utilisons aujourd’hui chez Woodcore. monoscope nous prévient du moindre changement ou problème sur le système.<span class="text-fillBrand-strong ml-0.5" aria-hidden="true">&rdquo;</span>
    </blockquote>
    <figcaption class="mt-4 flex items-center gap-3 text-textWeak" style="font-size:0.875rem;">
      <img src="/assets/img/customers/woodcore-logo-full.svg" alt="Woodcore" class="h-5 w-auto opacity-50 quote-logo-mono" />
      <span>Samuel Joseph, CEO de Woodcore</span>
    </figcaption>
  </figure>

  <div class="mt-24 md:mt-32 mb-8">
    <p class="text-xs uppercase tracking-[0.18em] font-medium text-textWeak mb-3">Langages et frameworks</p>
    <h2 class="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.1]">Choisissez votre SDK</h2>
  </div>
```

```=html
{% render "default/markdown/integration-footer.liquid", config:config %}
```

```=html
</section>
```
