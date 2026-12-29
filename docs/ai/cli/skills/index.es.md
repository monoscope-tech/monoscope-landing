---
sourceHash: 43dbbf6fe02d306b91c8f9626156aba0a82ea13f
title: Skills de Claude Code
---

{#Claude-Code-Skills}
# Skills de Claude Code

Cinco skills listas para usar que convierten peticiones en lenguaje natural en
invocaciones de la CLI bien formadas. Una
[skill](https://docs.claude.com/en/docs/claude-code/skills) es un paquete
con nombre de instrucciones más acceso a la shell que Claude Code carga cuando
hace falta: cuando tu petición coincide con la descripción de la skill, Claude
aplica su guía.

```=html
<div class="callout">
  <i class="fa-solid fa-lightbulb"></i>
  <p>Las skills son <strong>wrappers ligeros</strong> sobre la CLI de <code>monoscope</code>: sin una API key aparte, sin runtime adicional. Si la CLI funciona, las skills funcionan. ¿Prefieres conectar las herramientas por red? Usa el <a href="/docs/ai/mcp/">servidor MCP</a>.</p>
</div>
```

{#Available-skills}
## Skills disponibles

| Skill | Se activa con | Qué hace |
|---|---|---|
| **investigate** | "investigate the 500 errors", "look into payment-api errors", "what happened at 10:34?" | Ejecuta la cadena descubrir → buscar → contexto → clasificar. Usa `facets` para encontrar servicios y valores, `logs search` para profundizar y `events context --summary` para traer la ventana de tiempo alrededor. |
| **triage** | "do an on-call sweep", "ack the noisy issues for X", "clear the alert queue" | Revisa issues abiertos, patrones de logs y monitores. Los reconoce, archiva, silencia o resuelve con la granularidad adecuada. |
| **manage** | "alert me when checkout errors pass 50", "create a dashboard for the payments service", "add a widget" | Crea y modifica monitores y dashboards como código con la CLI, para que puedas tenerlos en control de versiones. |
| **instrument** | "add tracing to this app", "send my logs to monoscope", "set up OpenTelemetry" | Agrega OpenTelemetry a tu aplicación y configura el exporter para enviar traces, logs y métricas a monoscope. |
| **kql-reference** | Cada vez que otra skill necesita escribir KQL | Referencia de operadores y funciones del dialecto KQL de monoscope (también está en este sitio como la [referencia del lenguaje de consultas](/docs/dashboard/dashboard-pages/query-language/)). Rara vez se invoca directamente: las demás skills la usan para construir consultas. |

Las skills son open source y están en
[github.com/monoscope-tech/skills](https://github.com/monoscope-tech/skills).

{#Install}
## Instalación

{#Claude-Code}
### Claude Code

```sh
# Add the marketplace once
claude plugin marketplace add monoscope-tech/skills

# Install
claude plugin install monoscope-skills@monoscope-skills
```

Reinicia Claude Code. Las skills se activan automáticamente cuando son relevantes, sin
necesidad de invocarlas.

{#Cursor-Cline-Copilot-and-other-agents}
### Cursor, Cline, Copilot y otros agentes

```sh
npx skills add monoscope-tech/skills
```

Esto copia los archivos de las skills en el directorio `.claude/skills/` de tu proyecto
(o equivalente) para que cualquier herramienta que lea ese formato las detecte.

{#Prerequisites}
## Requisitos previos

Las skills asumen que el binario `monoscope` está en tu `PATH` y que estás
autenticado:

```sh
curl https://monoscopehq.com/install.sh | sh
export MONOSCOPE_API_KEY=<your-api-key>
export MONOSCOPE_PROJECT=<your-project-uuid>
monoscope auth status   # should report authenticated
```

La primera vez que se ejecuta una skill, lee estas variables de entorno (o recurre a
`~/.config/monoscope/config.yaml` y `~/.config/monoscope/tokens.json`).

{#Usage-examples}
## Ejemplos de uso

{#Investigate}
### Investigar

```
> Investigate the 500 errors in checkout-api over the last hour.

[Claude runs:]
  monoscope facets resource.service.name --top 5
  monoscope logs search 'attributes.http.response.status_code == 500' \
    --service checkout-api --since 1h --first --id-only
  monoscope events get <id>
  monoscope events context --at <timestamp> --window 5m --summary

[Then summarises:]
  - 47 errors in the last hour, all from checkout-api
  - Started at 10:34 after the deploy at 10:32 (correlated trace IDs span
    payments and inventory)
  - Likely cause: connection pool exhaustion in payments — 3 traces show
    `attributes.db.client.connections.usage` jumping from 12 → 100
```

{#Triage}
### Clasificar

```
> Do an on-call sweep for the past day.

[Claude runs:]
  monoscope issues list --status open
  monoscope log-patterns list --per-page 30
  monoscope monitors list

[Then bulk-acks the noisy ones, flags the surprising ones for review,
 and produces a summary the team can paste into Slack.]
```

{#Custom-skill}
### Skill personalizada

Las skills incluidas son un punto de partida. Puedes escribir las tuyas: son
archivos markdown con un `description` en el frontmatter que Claude usa para
decidir cuándo aplicarlas. Consulta los [ejemplos de SKILL.md](https://github.com/monoscope-tech/skills/tree/master/skills)
para ver el formato.

{#Pointing-at-a-self-hosted-server}
## Apuntar a un servidor autoalojado

Define `MONOSCOPE_API_URL`:

```sh
export MONOSCOPE_API_URL=http://monoscope.internal:8080
```

Las skills heredan el entorno, así que los mismos flujos de investigate/triage funcionan
sin cambios contra tu instancia privada.

{#See-also}
## Ver también

- [Pipelines agénticos](/docs/ai/cli/agentic/): el contrato de envelopes JSON del que dependen las skills.
- [Referencia de comandos](/docs/ai/cli/commands/): cada comando que pueden llamar las skills.
- [Servidor MCP](/docs/ai/mcp/): conecta cualquier agente por red en lugar de usar una CLI local.
