---
sourceHash: 4d3a6105b1b2e00ff26d0accc4cea8b65d461830
title: CLI y agentes
---

{#A-CLI-for-humans-and-agents}
# Una CLI para personas y agentes

```=html
<p class="text-lg text-textWeak mt-3 max-w-2xl">Un binario estático, una autenticación, una forma de JSON. Le da igual si el comando lo escribiste tú o tu agente: el mismo <code>monoscope</code> funciona en sesiones de shell, pipelines de CI y cualquier LLM que pueda ejecutar <code>bash</code>.</p>
```

{#A-real-incident-in-three-commands}
## Un incidente real, en tres comandos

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

Cada comando emite JSON estable, muestra el mensaje de error real del servidor
(no un 4xx opaco) y cambia automáticamente entre una tabla con colores
para personas y JSON formateado cuando stdout va a un pipe. Es el mismo
binario que respalda aserciones de CI como `monoscope metrics query '...' --assert '< 0.01'`.
Fuerza un modo con `--json`, `--yaml` o `--table`.

{#Three-surfaces-one-product}
## Tres superficies, un producto

```=html
<div class="surface-chooser not-prose">
  <a href="/docs/ai/cli/install/" class="primary">
    <span class="label">Para tu terminal</span>
    <span class="name">monoscope CLI</span>
    <span class="when">Un único binario estático para la shell o CI. Salida en tabla para personas, JSON para pipes. La herramienta sobre la que se construye todo lo demás de esta página.</span>
    <span class="footer">Obtén la CLI <i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/mcp/" class="alt-a">
    <span class="label">Para cualquier cliente MCP</span>
    <span class="name">Servidor MCP</span>
    <span class="when">Endpoint alojado, una herramienta por cada operación REST, sin instalación. Conecta cualquier agente por red.</span>
  </a>
  <a href="/docs/ai/cli/skills/" class="alt-b">
    <span class="label">Para Claude Code</span>
    <span class="name">Skills para agentes</span>
    <span class="when">Listas para usar: <code>investigate</code>, <code>triage</code>, <code>kql-reference</code>. Del lenguaje natural a llamadas a la CLI.</span>
  </a>
</div>
```

```=html
<div class="callout callout-tip">
  <i class="fa-solid fa-bolt"></i>
  <p><code>curl https://monoscopehq.com/install.sh | sh</code> deja el binario en <code>~/.local/bin</code>. Linux y macOS, x86_64 y arm64.</p>
</div>
```

{#In-this-section}
## En esta sección

```=html
<nav class="pathway not-prose">
  <a href="/docs/ai/cli/install/">
    <span class="step">01</span>
    <span>
      <span class="title">Instalación y autenticación</span>
      <span class="desc">Instalación en una línea, inicio de sesión con navegador o token, variables de entorno, autocompletado de la shell.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/commands/">
    <span class="step">02</span>
    <span>
      <span class="title">Referencia de comandos</span>
      <span class="desc">Logs, traces, métricas, servicios, monitores, dashboards: el recorrido completo por los comandos con ejemplos listos para copiar.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/agentic/">
    <span class="step">03</span>
    <span>
      <span class="title">Pipelines agénticos</span>
      <span class="desc">El contrato de envelopes JSON, la cadena descubrir → buscar → contexto → clasificar, y los prefijos de error que un agente puede usar para reintentar, refinar o escalar.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/skills/">
    <span class="step">04</span>
    <span>
      <span class="title">Skills de Claude Code</span>
      <span class="desc">Instala las skills predefinidas, mira qué hace cada una y escribe las tuyas.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
</nav>
```
