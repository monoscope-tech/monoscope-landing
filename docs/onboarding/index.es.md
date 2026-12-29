---
sourceHash: ed66d168938667115a08a7922010beef0727b5ad
title: Primeros pasos
ogTitle: Primeros pasos con monoscope
---

{#Get-Started}
# Primeros pasos

Envía tus primeros logs, traces y solicitudes a monoscope en unos cinco minutos. Creas una cuenta, obtienes una API key y conectas tu aplicación. El plan gratuito incluye 10.000 eventos al día y no requiere tarjeta de crédito.

```=html
<aside class="not-prose my-8 rounded-xl border border-strokeBrand-weak bg-fillBrand-weak/40 p-6 md:p-8" aria-labelledby="two-ways-heading">
  <p class="text-xs uppercase tracking-[0.18em] font-medium text-fillBrand-strong mb-1">Dos formas de empezar</p>
  <h2 id="two-ways-heading" class="text-xl md:text-2xl font-semibold tracking-tight text-textStrong m-0">Deja que lo haga tu agente de código, o define cuatro variables a mano</h2>
  <div class="grid md:grid-cols-2 gap-4 mt-6">
    <a href="#connect-your-application" class="block rounded-lg border border-strokeWeak bg-bgBase p-5 hover:border-strokeBrand-weak">
      <p class="m-0 text-textStrong font-medium"><i class="fa-solid fa-bolt mr-1.5 text-fillBrand-strong"></i>Con tu agente de código</p>
      <p class="m-0 mt-1.5 text-sm text-textWeak">Claude Code, Cursor, Codex o Cline agrega OpenTelemetry a tu proyecto y comprueba que cada ruta envía datos. Unos dos minutos.</p>
    </a>
    <a href="#connect-your-application" class="block rounded-lg border border-strokeWeak bg-bgBase p-5 hover:border-strokeBrand-weak">
      <p class="m-0 text-textStrong font-medium"><i class="fa-solid fa-code mr-1.5 text-fillBrand-strong"></i>A mano, en cualquier lenguaje</p>
      <p class="m-0 mt-1.5 text-sm text-textWeak">Apunta cualquier SDK o collector de OpenTelemetry a monoscope con cuatro variables de entorno. Nuestros SDK también capturan los bodies de solicitud y respuesta.</p>
    </a>
  </div>
</aside>
```

{#Before-You-Start}
## Antes de empezar

- Una aplicación, servicio o servidor que puedas modificar y reiniciar.
- Para la vía con agente de código: Claude Code, Cursor, Codex, Cline u otro agente que admita skills.
- Para la CLI: macOS o Linux.

{#create-an-account}
## 1. Crea una cuenta

1. Ve a [app.monoscope.tech](https://app.monoscope.tech/login?screen_hint=signup&utm_source=docs_onboarding).
2. Regístrate con Google, GitHub o una dirección de correo y una contraseña.

monoscope crea tu primer proyecto y abre la configuración del proyecto.

{#set-up-your-project}
## 2. Configura tu proyecto

La configuración tiene cinco pasos cortos. Puedes cambiar cualquier respuesta más tarde en **Settings**.

1. **About you.** Escribe tu nombre, tu empresa y el tamaño de tu equipo.
2. **Configure your project.** Selecciona dónde guarda monoscope tus datos (EE. UU., UE o Asia). Después selecciona las funciones que piensas usar.
3. **Notifications.** Conecta Slack o Discord, o escribe direcciones de correo y un número de teléfono para las alertas. En este paso también puedes invitar a miembros del equipo. Este paso es opcional.
4. **Instrument your apps or servers.** Este paso muestra tu API key y guías de configuración para cada stack. Mantén esta página abierta para el [paso 4](#connect-your-application).
5. **Pick a plan.** Selecciona el plan gratuito o un plan de pago.

{#get-your-api-key}
## 3. Obtén tu API key

Cada proyecto recibe una API key al crearlo. La configuración muestra esta clave en el paso 4. Para verla más tarde, o para crear más claves, abre **Settings > API Keys**.

```=html
{% render "docs/components/shot", name: "settings-api-keys", alt: "La página API Keys en la configuración de monoscope, con una lista de claves y la fecha de creación de cada una" %}
```

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p>Usa una API key distinta para cada entorno, por ejemplo desarrollo, staging y producción. Así puedes desactivar una clave sin afectar a las demás.</p>
</div>
```

{#connect-your-application}
## 4. Conecta tu aplicación

Elige una de las dos vías.

```=html
<section class="tab-group" data-tab-group="connect">
  <button class="tab-button" data-tab="connect-agent">Con tu agente de código</button>
  <button class="tab-button" data-tab="connect-hand">A mano</button>
  <div id="connect-agent" class="tab-content">
```

Instala las skills de monoscope para tu agente:

```sh
# Claude Code
claude plugin marketplace add monoscope-tech/skills
claude plugin install monoscope-skills@monoscope-skills

# Cursor, Codex, Cline and other agents
npx skills add monoscope-tech/skills
```

Instala la CLI de monoscope e inicia sesión. El inicio de sesión abre tu navegador:

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
```

Pídele a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill agrega el SDK de OpenTelemetry para tu lenguaje. Cubre HTTP, SQL, colas y tareas en segundo plano. Después usa la CLI para comprobar que llegan los eventos.

```=html
  </div>
  <div id="connect-hand" class="tab-content">
```

Define estas cuatro variables de entorno en tu aplicación. Reemplaza `YOUR_API_KEY` por la clave del paso 3:

```ini
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
OTEL_SERVICE_NAME="orders-service"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
```

Instala e inicializa el SDK de OpenTelemetry y el exporter OTLP para tu lenguaje. Las variables de entorno configuran esa instalación. No instalan instrumentación ni crean exporters. Para capturar los bodies de solicitud y respuesta, agrega el SDK de monoscope para tu framework. Cada guía muestra la configuración completa:

- [Node.js](/docs/sdks/nodejs/): Express, Fastify, NestJS, Next.js, AdonisJS
- [Python](/docs/sdks/python/): Django, FastAPI, Flask, Pyramid
- [Go](/docs/sdks/golang/): Gin, Echo, Chi, Fiber, Gorilla Mux, net/http
- [PHP](/docs/sdks/php/): Laravel, Symfony, Slim
- [Java](/docs/sdks/java/), [.NET](/docs/sdks/dotnet/), [Elixir](/docs/sdks/elixir/)
- Apps de [navegador](/docs/sdks/Javascript/) y [Flutter](/docs/sdks/flutter/)
- [Infraestructura](/docs/sdks/infrastructure/) y [bases de datos](/docs/sdks/databases/)
- [Cualquier otro lenguaje](/docs/sdks/opentelemetry/), con OpenTelemetry

```=html
  </div>
</section>
```

{#check-that-events-arrive}
## 5. Comprueba que llegan los eventos

Envía un evento de prueba con la CLI. Si no instalaste la CLI en el paso 4, instálala e inicia sesión primero:

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
monoscope send-event -m "Hello from monoscope"
```

Abre **Explorer** en monoscope y busca `"Hello from monoscope"`. El evento aparece en unos segundos. Después envía algunas solicitudes a tu aplicación. Sus logs, traces y solicitudes aparecen en el mismo lugar.

```=html
{% render "docs/components/shot", name: "log-explorer", alt: "El Explorer de monoscope, con un gráfico de eventos en el tiempo sobre una lista de logs y spans" %}
```

Para probar el pipeline con más datos, envía traces sintéticos:

```sh
monoscope telemetrygen --kind=trace --rate=5 --count=50 --service=my-service
```

{class="docs-table overflow-x-auto"}
:::
| Comando | Opción | Qué hace |
|---|---|---|
| `send-event` | `-m TEXT` | Mensaje. Úsalo más de una vez para enviar un mensaje de varias líneas. |
| | `--kind log\|trace\|error` | Tipo de evento. El predeterminado es `log`. |
| | `--level debug\|info\|warn\|error` | Severidad. La predeterminada es `info`. |
| | `--service NAME` | Nombre del servicio. El predeterminado es `monoscope-cli`. |
| | `-t KEY:VALUE`, `-e KEY:VALUE` | Tag y atributos extra. Puedes usar cada uno más de una vez. |
| | `-r KEY:VALUE` | Atributo de recurso, por ejemplo `service.version:1.2.0`. |
| `telemetrygen` | `--kind trace\|log\|metric` | Tipo de telemetría. El predeterminado es `trace`. |
| | `--rate N` | Eventos por segundo. El predeterminado es `1`. |
| | `--count N` | Total de eventos. Sin esta opción, el comando se ejecuta hasta que lo detengas. |
| | `--service NAME` | Nombre del servicio. El predeterminado es `telemetrygen`. |
:::

Si no llega ningún evento después de un minuto:

1. Comprueba que `OTEL_RESOURCE_ATTRIBUTES` contiene tu API key, sin espacios.
2. Comprueba que tu red permite el tráfico saliente a `otel.monoscopehq.com` por el puerto 443 (HTTPS, tanto para gRPC como para HTTP).
3. Ejecuta `monoscope auth status` para ver a qué proyecto envía la CLI.

Si llega el evento de la CLI pero no los de la aplicación, revisa la configuración de la aplicación por separado. Consulta [solución de problemas de integración](/docs/sdks/troubleshooting/) y [captura de datos e identidad](/docs/sdks/data-capture/).

{#Next-Steps}
## Siguientes pasos

```=html
<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 not-prose">
  <a href="/docs/dashboard/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-chart-line"></i><span class="text-2xl">Ubícate en la app</span></p>
    <span>Explorer, issues, monitores, dashboards y el catálogo de APIs.</span>
  </a>
  <a href="/docs/ai/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-terminal"></i><span class="text-2xl">CLI, skills y MCP</span></p>
    <span>Investiga lo que pasa en producción desde tu terminal, tu agente de código o cualquier cliente MCP.</span>
  </a>
  <a href="/docs/sdks/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-code"></i><span class="text-2xl">Guías de SDK</span></p>
    <span>Captura los bodies de solicitud y respuesta, enmascara campos y reporta errores.</span>
  </a>
</div>
```

¿Necesitas ayuda con la configuración? [Escríbenos](mailto:hello@monoscope.tech) y te ayudamos a conectar tu stack.
