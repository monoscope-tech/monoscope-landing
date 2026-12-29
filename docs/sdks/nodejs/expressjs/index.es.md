---
sourceHash: 4470eee4a5bbd335520358b2d8289278ddfb184a
title: ExpressJs
ogTitle: Guía de integración de ExpressJs
---

{#ExpressJs-Integration-Guide}
# Guía de integración de ExpressJs

El middleware de Express de monoscope te permite monitorear las solicitudes HTTP de tus aplicaciones Express. Se apoya en la instrumentación de OpenTelemetry para crear spans propios para cada solicitud y captura detalles clave como los bodies de la solicitud y la respuesta, los headers y los códigos de estado. También monitorea las solicitudes salientes y reporta los errores automáticamente.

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

Instala el SDK de Express de monoscope, la API de OpenTelemetry y el paquete de autoinstrumentación:

```sh
npm install --save @monoscopetech/express @opentelemetry/api @opentelemetry/auto-instrumentations-node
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

{#Set-Up-the-Express-Middleware}
## Configura el middleware de Express

El middleware agrega un span por cada solicitud además de la instrumentación de OpenTelemetry. El span guarda los detalles de la solicitud y la respuesta, incluidos los bodies.

```js
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope } from "@monoscopetech/express";
import axios from "axios";

const app = express();
const monoscopeClient = Monoscope.NewClient({
  monitorAxios: axios, // Optional: Use this to monitor Axios requests
  redactHeaders: ["Authorization"],
  redactResponseBody: ["$.credit_card_number"],
  redactRequestBody: ["$.password"],
});

// Add middleware for request monitoring
app.use(monoscopeClient.middleware);

app.get("/", async (req, res) => {
  // This axios request is monitored and appears in the monoscope Explorer
  const response = await axios.get(
    "https://jsonplaceholder.typicode.com/todos/1"
  );
  res.json(response.data);
});

// automatically report unhandled errors along with the request data
app.use(monoscopeClient.errorMiddleware);

app.listen(3000, () => {
  console.log("Example app listening on port 3000!");
});
```

{#Configuration-Options}
#### Opciones de configuración

Puedes pasarle a la función del middleware un objeto con estos campos opcionales para configurarlo:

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

{#Reporting-Errors}
## Reporte de errores

monoscope detecta muchos problemas de la API automáticamente. Reportar errores agrega contexto del backend a una solicitud que falla, como hacen Sentry o Bugsnag.

Para reportar automáticamente los errores no capturados, agrega `errorMiddleware` justo después de tus controladores. Así monoscope vincula cada error no capturado con su solicitud.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope } from "@monoscopetech/express";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const monoscopeClient = Monoscope.NewClient({});

app.use(monoscopeClient.middleware);

app.get("/", (req, res) => {});

// The error handler must be before any other error middleware and after all controllers
app.use(monoscopeClient.errorMiddleware);

app.listen(3000, () => {
  console.log("Example app listening on port 3000");
});
```

Para reportar un error manualmente dentro de una solicitud, llama a `reportError`.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope, reportError } from "@monoscopetech/express";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const monoscopeClient = Monoscope.NewClient({
  serviceName: "my-service",
});

app.use(monoscopeClient.middleware);

app.get("/", (req, res) => {
  try {
    throw new Error("Something went wrong");
    res.send("hello world");
  } catch (error) {
    // Manually report the error to monoscope
    reportError(error);
    res.send("Something went wrong");
  }
});

app.listen(3000, () => {
  console.log("Example app listening on port 3000");
});
```

{#Identifying-users-tenants}
## Identificar usuarios y tenants

Adjunta el usuario autenticado y el tenant a cada span de solicitud para filtrar, agrupar y buscar por identidad en el dashboard (por ejemplo, "todos los errores de `user.email = jane@acme.com`"). Llama a `setUser` y `setTenant` desde cualquier handler o middleware que se ejecute después de tu capa de autenticación. El SDK los escribe en el span de la solicitud activa con las claves de atributo estándar (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```ts
import { setUser, setTenant } from "@monoscopetech/express";

app.use((req, res, next) => {
  if (req.user) {
    setUser({
      id: req.user.id,
      email: req.user.email,
      name: req.user.fullName,
    });
    setTenant({ id: req.user.orgId, name: req.user.orgName });
  }
  next();
});
```

Ambos helpers omiten los campos undefined/null, así que puedes pasar información parcial. Tienen que ejecutarse dentro de una solicitud que maneje el middleware de monoscope: las llamadas fuera de ese ámbito registran una advertencia y no hacen nada.

{#Tracking-Sessions}
## Seguimiento de sesiones

Si usas el [SDK de navegador de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} en tu frontend, **`session.id` se propaga y se etiqueta automáticamente**, sin código de Express. El SDK de navegador inyecta el header W3C `baggage` en cada fetch/XHR saliente, y el middleware de monoscope lo extrae y etiqueta el span de la solicitud. La sesión aparece junto a los traces del backend con el atributo estándar de OTel `session.id`, así que puedes filtrarlos, agruparlos y reproducirlos de punta a punta.

Para sesiones solo del servidor (jobs en segundo plano, SSR sin el SDK de navegador o tu propio esquema de sesiones), define el ID de sesión junto con el usuario y el tenant en el span de la solicitud activa. Los tres juntos (**quién**, **qué organización**, **qué sesión**) son lo que hace que un trace se pueda buscar y reproducir en el dashboard:

```ts
import { setUser, setTenant, setSession } from "@monoscopetech/express";

app.use((req, res, next) => {
  if (req.user) {
    setUser({ id: req.user.id, email: req.user.email, name: req.user.fullName });
    setTenant({ id: req.user.orgId, name: req.user.orgName });
  }
  if (req.session?.id) setSession(req.session.id);
  next();
});
```

`setSession` escribe el atributo estándar `session.id` en el span de la solicitud activa. Fuera del ámbito del middleware de monoscope, las llamadas no hacen nada.

{#Monitoring-Axios-Requests}
## Monitoreo de solicitudes de Axios

monoscope puede monitorear las solicitudes HTTP salientes hechas con librerías como Axios, de forma global o por solicitud.

{#Global-Monitoring}
### Monitoreo global

Para monitorear todas las solicitudes salientes de Axios, define la opción `monitorAxios` al crear el cliente.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope } from "@monoscopetech/express";
import axios from "axios";
const app = express();

const monoscopeClient = Monoscope.NewClient({
  monitorAxios: axios, // Optional: Use this to monitor Axios requests
});
```

Así monoscope monitorea todas las solicitudes de Axios de tu servidor.

{#Per-Request-Monitoring}
### Monitoreo por solicitud

Para monitorear una solicitud de Axios concreta, usa la función `observeAxios`.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope, observeAxios } from "@monoscopetech/express";

const app = express();
const monoscopeClient = Monoscope.NewClient({ serviceName: "my-service" });

app.use(monoscopeClient.middleware);
app.get("/", async (req, res) => {
  const response = await observeAxios({
    urlWildcard: "/todos/:id",
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  res.json(response.data);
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
import "dotenv/config";
import '@opentelemetry/auto-instrumentations-node/register'; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope, observeAxios } from "@monoscopetech/express";

const app = express();
const monoscopeClient = Monoscope.NewClient({serviceName: "my-service"});

app.use(monoscopeClient.middleware);
app.get("/", async (req, res) => {
  const response = await observeAxios({
    urlWildcard: "/todos/:id",
    redactHeaders: ["Authorization"],
    redactResponseBody: ["$.credit_card_number"],
    redactRequestBody: ["$.password"]
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  res.json(response.data);
})
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

El middleware de Express solo cubre las solicitudes HTTP. Los jobs de BullMQ / Bull / Agenda, los schedulers de `node-cron`, los consumidores de colas y los scripts de CLI independientes no se ven hasta que envuelves cada handler en un span tú mismo. Instrumenta siempre estos puntos junto con tus rutas HTTP: sin eso, la mitad del trabajo que haces en producción queda sin observabilidad.

Usa la API estándar del tracer de OpenTelemetry. Cuando hay un span padre activo, la autoinstrumentación captura automáticamente las llamadas HTTP y a bases de datos que vienen después.

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { Worker } from "bullmq";

const tracer = trace.getTracer("my-service-worker");

new Worker("emails", async (job) => {
  return tracer.startActiveSpan(
    `email.${job.name}`,
    {
      attributes: {
        "messaging.system": "bullmq",
        "messaging.operation": "process",
        "messaging.destination.name": "emails",
        "messaging.message.id": job.id,
        "code.function": job.name,
      },
    },
    async (span) => {
      try {
        await sendEmail(job.data);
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
});
```

El mismo patrón sirve para `node-cron`, Agenda, un `setInterval` directo o cualquier worker propio: envuelve el cuerpo del handler en `tracer.startActiveSpan`. En scripts de CLI o de una sola ejecución, llama a `await sdk.shutdown()` (o su equivalente) antes de que termine el proceso para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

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
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/express" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Express
</a>
```
