---
sourceHash: 4d3a6105b1b2e00ff26d0accc4cea8b65d461830
title: "CLI et agents"
---

{#A-CLI-for-humans-and-agents}
# Une CLI pour les humains et les agents

```=html
<p class="text-lg text-textWeak mt-3 max-w-2xl">Un binaire statique, une authentification, une forme de JSON. Peu importe que la commande vienne de vous ou de votre agent : le même <code>monoscope</code> pilote les sessions shell, les pipelines de CI et tout LLM capable d’exécuter <code>bash</code>.</p>
```

{#A-real-incident-in-three-commands}
## Un vrai incident, en trois commandes

```sh
# 1. Which service is on fire?
monoscope facets resource.service.name --top 3

# 2. Get one error to anchor the investigation.
ID=$(monoscope logs search 'severity.text=="error"' \
       --service checkout-api --since 1h --first --id-only)

# 3. Pull the surrounding 5 minutes — every trace, every service touched.
monoscope events context --window 5m --summary \
  --at "$(monoscope events get "$ID" | jq -r '.events[0].timestamp')"
```

Chaque commande émet un JSON stable, remonte le vrai message d’erreur du serveur (pas un 4xx opaque) et bascule automatiquement entre un tableau en couleurs pour les humains et du JSON indenté quand stdout est redirigé. C’est le même binaire qui porte des assertions de CI comme `monoscope metrics query '...' --assert '< 0.01'`. Forcez un mode avec `--json`, `--yaml` ou `--table`.

{#Three-surfaces-one-product}
## Trois interfaces, un produit

```=html
<div class="surface-chooser not-prose">
  <a href="/docs/ai/cli/install/" class="primary">
    <span class="label">Pour votre terminal</span>
    <span class="name">CLI monoscope</span>
    <span class="when">Un seul binaire statique pour le shell ou la CI. Sortie en tableau pour les humains, JSON pour les pipes. L’outil sur lequel repose tout le reste de cette page.</span>
    <span class="footer">Installer la CLI <i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/mcp/" class="alt-a">
    <span class="label">Pour tout client MCP</span>
    <span class="name">Serveur MCP</span>
    <span class="when">Endpoint hébergé, un outil pour chaque opération REST, rien à installer. Branchez n’importe quel agent via le réseau.</span>
  </a>
  <a href="/docs/ai/cli/skills/" class="alt-b">
    <span class="label">Pour Claude Code</span>
    <span class="name">Skills d’agent</span>
    <span class="when"><code>investigate</code>, <code>triage</code>, <code>kql-reference</code>, prêts à l’emploi : du langage courant aux appels de la CLI.</span>
  </a>
</div>
```

```=html
<div class="callout callout-tip">
  <i class="fa-solid fa-bolt"></i>
  <p><code>curl https://monoscopehq.com/install.sh | sh</code> installe le binaire dans <code>~/.local/bin</code>. Linux et macOS, x86_64 et arm64.</p>
</div>
```

{#In-this-section}
## Dans cette section

```=html
<nav class="pathway not-prose">
  <a href="/docs/ai/cli/install/">
    <span class="step">01</span>
    <span>
      <span class="title">Installation et authentification</span>
      <span class="desc">Installation en une ligne, connexion par navigateur ou par jeton, variables d’environnement, complétion du shell.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/commands/">
    <span class="step">02</span>
    <span>
      <span class="title">Référence des commandes</span>
      <span class="desc">Logs, traces, métriques, services, monitors, dashboards : le tour complet des commandes, avec des exemples à copier-coller.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/agentic/">
    <span class="step">03</span>
    <span>
      <span class="title">Pipelines agentiques</span>
      <span class="desc">Le contrat de l’enveloppe JSON, la chaîne découvrir → chercher → contexte → trier, et les préfixes d’erreur sur lesquels un agent peut s’appuyer pour réessayer, affiner ou escalader.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/skills/">
    <span class="step">04</span>
    <span>
      <span class="title">Skills Claude Code</span>
      <span class="desc">Installez les skills prêts à l’emploi, voyez ce que fait chacun, écrivez les vôtres.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
</nav>
```
