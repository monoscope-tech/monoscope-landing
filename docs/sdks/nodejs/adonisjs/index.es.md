---
sourceHash: 3ca655be95276f730be93693458b9b131e5ea4de
title: AdonisJs
ogTitle: Guía de integración de AdonisJs
---

{#AdonisJs-Integration-Guide}
# Guía de integración de AdonisJs

Integra tu aplicación AdonisJs con monoscope mediante OpenTelemetry para enviar logs, métricas y traces a monoscope.

Para empezar, necesitas la librería de OpenTelemetry para Node.js y algo de configuración básica.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

Necesitas un proyecto de monoscope y su API key. Si todavía no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configúralo con tu agente de código

Tu agente de código puede agregar la instrumentación por ti. Instala las skills de monoscope y la CLI de monoscope:

```sh
# Claude Code
claude plugin marketplace add monoscope-tech/skills
claude plugin install monoscope-skills@monoscope-skills

# Cursor, Codex, Cline and other agents
npx skills add monoscope-tech/skills

# monoscope CLI
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
```

Luego pídele a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill usa la CLI para agregar el SDK y comprobar que los eventos llegan. Para hacer la configuración a mano, sigue los pasos de abajo. Si prefieres ayuda de una persona, [escríbenos](mailto:hello@monoscope.tech).

{#Installation}
## Instalación

Instala el SDK de Adonis de monoscope, la API de OpenTelemetry y el paquete de autoinstrumentación:

```sh
npm install --save @monoscopetech/adonis @opentelemetry/api @opentelemetry/auto-instrumentations-node
```

{#OpenTelemetry-Configuration}
## Configuración de OpenTelemetry

Este módulo se configura en gran parte con variables de entorno. Muchos aspectos del comportamiento de la autoinstrumentación, como los detectores de recursos, los exporters, los headers de propagación del contexto de traces
y muchos más, se pueden configurar según lo que necesites.

Agrega estas variables de entorno a tu archivo `.env`:

```sh
# Specifies the endpoint URL for the OpenTelemetry collector.
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
# Specifies the name of the service.
OTEL_SERVICE_NAME="{YOUR_SERVICE_NAME}"
# Adds your API KEY to the resource.
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
# Specifies the protocol to use for the OpenTelemetry exporter.
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
# disable some auto instrumentation libraries
OTEL_NODE_DISABLED_INSTRUMENTATIONS=net,connect,dns,fs
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>El orden de los imports importa:</b> el módulo <code>@opentelemetry/auto-instrumentations-node/register</code> lee las variables de entorno al importarse. Si usas un archivo <code>.env</code>, importa primero <code>dotenv/config</code>. Si no usas un archivo <code>.env</code>, asegúrate de que las variables de entorno <code>OTEL_*</code> estén definidas antes de iniciar tu aplicación (por ejemplo, desde la línea de comandos, Docker o tu plataforma de deploy).</p>
</div>
```

{#Set-Up-the-Adonis-Middleware}
## Configura el middleware de Adonis

El middleware agrega un span por cada solicitud además de la instrumentación de OpenTelemetry. El span guarda los detalles de la solicitud y la respuesta, incluidos los bodies.

Crea un archivo `config/apitoolkit.ts` (o `.js`) y exporta un objeto `defineConfig`. El middleware lee sus opciones de la clave de configuración `apitoolkit`, así que el archivo tiene que llamarse `apitoolkit`:

```js
import { defineConfig } from "@monoscopetech/adonis";
import axios from "axios";

export default defineConfig({
  captureResponseBody: true,
  serviceName: "my-service",
  monitorAxios: axios, // Optional: Use this to monitor all axios requests from your server
});
```

Luego agrega el cliente a tu lista de middleware global en `start/kernel.ts` (o `.js`):

```js
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register";

import server from "@adonisjs/core/services/server";
import Monoscope from "@monoscopetech/adonis";

const client = new Monoscope();

server.use([
  () => import("#middleware/container_bindings_middleware"),
  () => import("#middleware/force_json_response_middleware"),
  () => import("@adonisjs/cors/cors_middleware"),
  () => client.middleware(),
]);
```

{#Configuration-Options}
#### Opciones de configuración

Pasa estos campos opcionales a `defineConfig` en `config/apitoolkit.ts`:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `debug` | Ponlo en `true` para activar el modo de depuración. |
| `tags` | Una lista de tags definidos para tus servicios (sirven para agrupar y filtrar datos en el dashboard). |
| `serviceName` | El nombre de tu aplicación, como string. |
| `serviceVersion` | La versión de tu aplicación, como string (sirve para depurar mejor desde el dashboard). |
| `redactHeaders` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `redactResponseBody` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `redactRequestBody` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
| `captureRequestBody` | Por defecto `false`; ponlo en true si quieres capturar el body de la solicitud. |
| `captureResponseBody` | Por defecto `false`; ponlo en true si quieres capturar el body de la respuesta. |
| `monitorAxios` | Instancia de Axios a monitorear. |
:::

{#Error-Reporting}
## Reporte de errores

Reportar errores agrega contexto del backend a una solicitud que falla.

Para reportar errores, primero activa [asyncLocalStorage](https://docs.adonisjs.com/guides/concepts/async-local-storage){target="\_blank" rel="noopener noreferrer"} en tu proyecto AdonisJS poniendo `useAsyncLocalStorage` en `true` en tu archivo `config/app.js|ts`, así:

```js
export const http = defineConfig({
  useAsyncLocalStorage: true,
  // Other configs...
});
```

Luego llama a `reportError(error)` en tu exception handler para reportar todos los errores no capturados de una solicitud:

```js
import { HttpContext, ExceptionHandler } from "@adonisjs/core/http";
import { reportError } from "@monoscopetech/adonis";

export default class HttpExceptionHandler extends ExceptionHandler {
  async handle(error: unknown, ctx: HttpContext) {
    return super.handle(error, ctx);
  }

  async report(error: unknown, ctx: HttpContext) {
    // Report all uncaught errors to monoscope
    reportError(error);
    return super.report(error, ctx);
  }
}
```

{#Manual-Error-Reporting}
#### Reporte manual de errores

Para reportar un error manualmente, llama a `reportError(error)`:

```ts
import router from "@adonisjs/core/services/router";
import { reportError } from "@monoscopetech/adonis";
router.get("/", async () => {
  try {
    throw new Error("something went wrong");
    return res.data;
  } catch (error) {
    // report the error to monoscope
    reportError(error);
    return { message: "something went wrong" };
  }
});
```

{#Tracking-Sessions}
## Seguimiento de sesiones

Si usas el [SDK de navegador de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} en tu frontend, `session.id` se propaga y se etiqueta automáticamente. El SDK de navegador agrega el header W3C `baggage` a las solicitudes fetch/XHR salientes. El middleware de monoscope lo lee y define el atributo estándar de OTel `session.id` en el span de la solicitud.

{#Monitoring-Axios-Requests}
## Monitoreo de solicitudes de Axios

monoscope puede monitorear las solicitudes HTTP salientes hechas con librerías como Axios, de forma global o por solicitud.

{#Global-Monitoring}
### Monitoreo global

Para monitorear todas las solicitudes salientes de Axios, define la opción `monitorAxios` en `config/apitoolkit.ts`.

```typescript
import { defineConfig } from "@monoscopetech/adonis";
import axios from "axios";

export default defineConfig({
  captureResponseBody: true,
  serviceName: "my-service",
  monitorAxios: axios, // Optional: Use this to monitor all axios requests from your server
});
```

Así monoscope monitorea todas las solicitudes de Axios de tu servidor.

{#Per-Request-Monitoring}
### Monitoreo por solicitud

Para monitorear una solicitud de Axios concreta, usa la función `observeAxios`.

```typescript
import router from "@adonisjs/core/services/router";
import { observeAxios } from "@monoscopetech/adonis";
import axios from "axios";
router.get("/", async () => {
  const res = await observeAxios({
    urlWildcard: "/todos/:todoId",
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  return res.data;
});
```

Usa `urlWildcard` para URLs con parámetros de ruta dinámicos. Así monoscope agrupa las solicitudes al mismo endpoint.

{#All-observeAxios-Options}
#### Todas las opciones de `observeAxios`

Esta es la lista completa de opciones de la función `observeAxios`:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `urlWildcard` | `optional` El patrón de ruta de la URL si tiene parámetros de ruta dinámicos. |
| `redactHeaders` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `redactResponseBody` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `redactRequestBody` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
:::

{#Example}
#### Ejemplo

```typescript
import router from "@adonisjs/core/services/router";
import { observeAxios } from "@monoscopetech/adonis";
import axios from "axios";
router.get("/", async () => {
  const res = await observeAxios({
    urlWildcard: "/todos/:todoId",
    redactHeaders: ["Authorization"],
    redactResponseBody: ["$.credit_card_number"],
    redactRequestBody: ["$.password"]
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  return res.data;
});
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

El middleware de AdonisJS solo cubre las solicitudes HTTP. Los workers de `@rlanz/bull-queue`, los comandos programados y los scripts de Ace CLI independientes no se ven hasta que envuelves cada handler en un span tú mismo. Instrumenta siempre estos puntos junto con tus rutas HTTP.

Usa la API estándar del tracer de OpenTelemetry directamente dentro de tu procesador de colas o comando programado. Cuando hay un span padre activo, la autoinstrumentación captura automáticamente las llamadas HTTP y a bases de datos que vienen después.

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { JobHandlerContract } from "@rlanz/bull-queue/types";

const tracer = trace.getTracer("my-service-worker");

export default class SendEmail implements JobHandlerContract {
  async handle(payload: { to: string }) {
    return tracer.startActiveSpan(
      "email.send",
      {
        attributes: {
          "messaging.system": "bullmq",
          "messaging.operation": "process",
          "messaging.destination.name": "emails",
          "code.function": "SendEmail.handle",
        },
      },
      async (span) => {
        try {
          await this.sendEmail(payload);
          span.setStatus({ code: SpanStatusCode.OK });
        } catch (err) {
          span.recordException(err as Error);
          span.setStatus({ code: SpanStatusCode.ERROR });
          throw err;
        } finally {
          span.end();
        }
      }
    );
  }
}
```

El mismo wrapper sirve para los comandos programados y cualquier tarea de Ace independiente. En comandos de CLI de una sola ejecución, asegúrate de que el SDK de OTel se cierre (`await sdk.shutdown()`) antes de que termine el proceso para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejos</b></p>
  <ol>
  <li>
  Por ahora, la configuración con variables de entorno solo admite traces. Consulta los issues abiertos de <a href="https://github.com/open-telemetry/opentelemetry-js/issues/4551">métricas</a> y <a href="https://github.com/open-telemetry/opentelemetry-js/issues/4552">logs</a> para saber más.
  </li>
 <li>
  De forma predeterminada, todos los <a href="https://opentelemetry.io/docs/languages/js/resources/">detectores de recursos</a> del SDK están activados. Puedes cambiarlo con la variable de entorno <code>OTEL_NODE_RESOURCE_DETECTORS</code> para activar solo algunos detectores o desactivarlos todos.
 </li>
  </ol>
</div>
```

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/adonis" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Adonis
</a>
```
