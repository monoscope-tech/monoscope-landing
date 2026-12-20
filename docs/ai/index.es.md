---
sourceHash: 354258e99805fc48f59dc57d325796ae5a491187
title: IA
---

{#AI-in-monoscope}
# La IA en monoscope

```=html
<p class="text-lg text-textWeak mt-3 max-w-2xl">La IA de monoscope investiga incidentes dentro de la app y ejecuta revisiones programadas de tu proyecto. Los agentes de programación acceden a los mismos datos mediante la CLI, las skills y un servidor MCP alojado.</p>
```

{#In-the-App}
## En la app

```=html
<div class="surface-chooser surface-chooser--equal not-prose">
  <a href="/docs/ai/ai-sre/">
    <span class="label">Haz una pregunta, recibe la evidencia</span>
    <span class="name">AI SRE</span>
    <span class="when">Pregunta en lenguaje natural desde la app, un issue, Slack o Discord. La IA ejecuta consultas sobre tus logs, traces y métricas, y responde con los gráficos y eventos que respaldan cada afirmación.</span>
    <span class="footer">Inicia una investigación <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
  <a href="/docs/ai/routines/">
    <span class="label">Revisiones programadas</span>
    <span class="name">Rutinas</span>
    <span class="when">Revisiones integradas, como regresiones de errores, caídas de tráfico y relevos de guardia, o tu propio prompt. Cada una se ejecuta de forma programada y publica lo que encuentra.</span>
    <span class="footer">Agrega una rutina <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
</div>
```

{#In-Your-Pull-Requests}
## En tus pull requests

Las [revisiones de impacto en producción](/docs/ai/impact-reviews/) conectan un pull request de GitHub con la telemetría de producción de sus servicios mapeados. Las [demostraciones](/docs/ai/proofs/) registran el comportamiento en la merge base y en el head, con comandos, interacciones en el navegador y huecos de cobertura explícitos.

{#In-Your-Coding-Agent}
## En tu agente de programación

```=html
<div class="surface-chooser surface-chooser--equal not-prose">
  <a href="/docs/ai/cli/">
    <span class="label">Para shells, CI y agentes que ejecutan bash</span>
    <span class="name">CLI y skills</span>
    <span class="when">Un binario estático con salida en tabla para personas y JSON para scripts. Las skills de Claude Code (<code>investigate</code>, <code>triage</code>, <code>manage</code>, <code>instrument</code>, <code>kql-reference</code>) usan los mismos comandos.</span>
    <span class="footer">Instala la CLI <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
  <a href="/docs/ai/mcp/">
    <span class="label">Para cualquier cliente MCP</span>
    <span class="name">Servidor MCP</span>
    <span class="when">Un endpoint alojado de Model Context Protocol. Cada operación REST pública es una herramienta, además de herramientas de flujo de trabajo como <code>analyze_issue</code> y <code>search_events_nl</code>. Sin instalación. Usa la API key de tu proyecto.</span>
    <span class="footer">Conecta un cliente <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
</div>
```

{#CLI-or-MCP}
### ¿CLI o MCP?

Usa la **CLI** cuando el agente ya se ejecuta en una shell: Claude Code, Cline o un job de CI. Tienes el mismo binario para personas y agentes, y las skills para Claude Code.

Usa **MCP** cuando el cliente habla Model Context Protocol (Claude Desktop, Cursor, el OpenAI Agents SDK o tu propio cliente) y no quieres instalar un binario.

```=html
<div class="callout callout-tip">
  <i class="fa-solid fa-lightbulb"></i>
  <p>La CLI y el servidor MCP usan la misma API key del proyecto y el mismo <a href="/docs/dashboard/dashboard-pages/query-language/">lenguaje de consultas</a>. Puedes alternar entre ellos sin cambiar tus consultas.</p>
</div>
```
