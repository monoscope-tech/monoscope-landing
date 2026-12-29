---
sourceHash: 4391eaaaee623a2534e7f641e28d864128601e6d
title: NextJs
ogTitle: Guía de integración de NextJs
---

{#NextJs-Integration-Guide}
# Guía de integración de NextJs

El SDK de Next.js de monoscope te permite monitorear las solicitudes HTTP de tus aplicaciones Next.js. Se apoya en la instrumentación de OpenTelemetry para crear spans propios para cada solicitud y captura detalles clave como los bodies de la solicitud y la respuesta, los headers y los códigos de estado. También monitorea las solicitudes salientes y reporta errores.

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

Instala el SDK de Next.js de monoscope, la API de OpenTelemetry y `@vercel/otel`:

```sh
npm install --save @monoscopetech/next @opentelemetry/api @vercel/otel
```

{#Set-Up-OpenTelemetry}
## Configura OpenTelemetry

OpenTelemetry envía traces, métricas y logs a monoscope. Agrega estas variables de entorno a tu archivo `.env`:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf" #Specifies the protocol to use for the OpenTelemetry exporter.
```

{#Register-OpenTelemetry-in-instrumentationts}
### Registra OpenTelemetry en `instrumentation.ts`

Crea `instrumentation.ts` (o `.js`) en la raíz de tu proyecto, o en `src` si usas un directorio `src`:

```js
import { registerOTel } from "@vercel/otel";

export function register() {
  registerOTel("{YOUR_PROJECT_NAME}");
}
```

{#HTTP-Requests-Monitoring}
### Monitoreo de solicitudes HTTP

Los wrappers de monoscope registran los headers, el tiempo de respuesta, el código de estado y los bodies de la solicitud y la respuesta de cada solicitud.

Envuelve tus rutas con `withMonoscopeAppRouter` para el App Router, o con `withMonoscopePagesRouter` para el Pages Router.

{#App-Router-Example}
#### Ejemplo con App Router

```ts
import { withMonoscopeAppRouter } from "@monoscopetech/next";
import { NextRequest, NextResponse } from "next/server";
async function handleRequest(req: NextRequest) {
  return NextResponse.json({ message: "hello world" });
}

// Optional configuration
const config = {
  captureResponseBody: true,
}
export const GET = withMonoscopeAppRouter(handleRequest, config);

```

{#Pages-Router-Example}
#### Ejemplo con Pages Router

```ts
import type { NextApiRequest, NextApiResponse } from "next";
import { withMonoscopePagesRouter } from "@monoscopetech/next";

function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ message: "Hello from Next.js!" });
}

// Optional configuration
const config = {
  captureResponseBody: true,
}

export default withMonoscopePagesRouter(handler, config);
```

{#Configuration-Options}
#### Opciones de configuración

Pasa un objeto con estos campos opcionales como segundo argumento del wrapper:

{class="docs-table"}
:::
| Opción | Descripción |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `debug` | Ponlo en `true` para activar el modo de depuración. |
| `serviceName` | El nombre de tu aplicación, como string. |
| `tags` | Una lista de tags definidos para tus servicios (sirven para agrupar y filtrar datos en el dashboard). |
| `serviceVersion` | La versión de tu aplicación, como string (sirve para depurar mejor desde el dashboard). |
| `redactHeaders` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `redactResponseBody` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `redactRequestBody` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
| `captureRequestBody` | Por defecto `false`; ponlo en `true` si quieres capturar el body de la solicitud. |
| `captureResponseBody` | Por defecto `false`; ponlo en `true` si quieres capturar el body de la respuesta. |
:::

{#Reporting-Errors}
## Reporte de errores

monoscope detecta muchos problemas de la API automáticamente. Reportar errores agrega contexto del backend a una solicitud que falla, como hacen Sentry o Bugsnag. Para reportar un error, llama a `reportError`.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withMonoscopeAppRouter, reportError } from "@monoscopetech/next";
async function handleRequest(req: NextRequest) {
  try {
    throw new Error("Something went wrong");
  } catch (e) {
    // reportError sends the error to monoscope
    reportError(e);
  }

  return NextResponse.json({ message: "hello world" });
}

export const GET = withMonoscopeAppRouter(handleRequest);
```

{#Identifying-users-tenants}
## Identificar usuarios y tenants

Adjunta el usuario autenticado y el tenant a cada span de solicitud para filtrar, agrupar y buscar por identidad en el dashboard (por ejemplo, "todos los errores de `user.email = jane@acme.com`"). Llama a `setUser` y `setTenant` desde un route handler envuelto con `withMonoscopeAppRouter` o `withMonoscopePagesRouter`. El SDK los escribe en el span de la solicitud activa con las claves de atributo estándar (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```ts
import { withMonoscopeAppRouter, setUser, setTenant } from "@monoscopetech/next";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

async function handler() {
  const session = await getSession();
  if (session?.user) {
    setUser({
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    });
    setTenant({ id: session.user.orgId, name: session.user.orgName });
  }
  return NextResponse.json({ ok: true });
}

export const GET = withMonoscopeAppRouter(handler);
```

Ambos helpers omiten los campos undefined/null, así que puedes pasar información parcial. Tienen que ejecutarse dentro de un handler envuelto con `withMonoscopeAppRouter`/`withMonoscopePagesRouter`: las llamadas fuera de ese ámbito registran una advertencia y no hacen nada.

{#Tracking-Sessions}
## Seguimiento de sesiones

Si usas el [SDK de navegador de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} en tu frontend, **`session.id` se propaga y se etiqueta automáticamente**, sin código de Next.js. El SDK de navegador inyecta el header W3C `baggage` en cada fetch/XHR saliente, y el wrapper de monoscope lo extrae y etiqueta el span de la solicitud con el atributo estándar de OTel `session.id`.

Para sesiones solo del servidor (server components sin el SDK de navegador o tu propio esquema de sesiones), define el ID de sesión junto con el usuario y el tenant en el span de la solicitud activa. Los tres juntos (**quién**, **qué organización**, **qué sesión**) son lo que hace que un trace se pueda buscar y reproducir en el dashboard:

```ts
import { withMonoscopeAppRouter, setUser, setTenant, setSession } from "@monoscopetech/next";
import { getSession } from "@/lib/auth";

async function handler() {
  const session = await getSession();
  if (session?.user) {
    setUser({ id: session.user.id, email: session.user.email, name: session.user.name });
    setTenant({ id: session.user.orgId, name: session.user.orgName });
  }
  if (session?.id) setSession(session.id);
  // ...
}

export const GET = withMonoscopeAppRouter(handler);
```

`setSession` escribe el atributo estándar `session.id` en el span de la solicitud activa. Fuera de un handler envuelto, las llamadas no hacen nada.

{#Monitoring-Axios-Requests}
## Monitoreo de solicitudes de Axios

Para monitorear una solicitud saliente de Axios concreta, usa la función `observeAxios`.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withMonoscopeAppRouter, observeAxios } from "@monoscopetech/next";

async function handleRequest(req: NextRequest) {
  // Observe an Axios request
  const response = await observeAxios({
    urlWildcard: "/todos/:id",
  }).get("https://jsonplaceholder.typicode.com/todos/1");

  return NextResponse.json({ data: response.data });
}

export const GET = withMonoscopeAppRouter(handleRequest);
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

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

El wrapper de Next.js solo cubre los route handlers y las páginas. Las Server Actions, los cron jobs de Vercel (los `/api/cron/*` que se disparan desde fuera siguen siendo HTTP, pero lo que corre fuera del ciclo de la solicitud no), los procesos worker separados y los scripts de CLI no se ven hasta que envuelves cada handler en un span tú mismo. Instrumenta siempre estos puntos junto con tus rutas HTTP.

Usa la API estándar del tracer de OpenTelemetry directamente dentro del handler del worker o del cron. Cuando hay un span padre activo, la autoinstrumentación captura automáticamente las llamadas HTTP y a bases de datos que vienen después.

```ts
// worker.ts — separate process started via `node worker.js`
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

Para las Server Actions que se llaman fuera de una solicitud normal (`'use server'` en un contexto en segundo plano), se aplica el mismo wrapper `tracer.startActiveSpan`. En scripts de CLI o de una sola ejecución, llama a `await sdk.shutdown()` antes de que termine el proceso para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/nextjs" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de NextJs
</a>
```
