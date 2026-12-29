---
sourceHash: 7b7cb9fbb240df69f9f14cad35cdddc6f88f25c8
title: NestJs
ogTitle: Guía de integración de NestJs
---

{#NestJs-Integration-Guide}
# Guía de integración de NestJs

Integra tu aplicación NestJs con monoscope mediante OpenTelemetry para enviar logs, métricas y traces a monoscope.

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

Instala la API de OpenTelemetry y el paquete de autoinstrumentación:

```sh
npm install --save @opentelemetry/api @opentelemetry/auto-instrumentations-node

# Or
yarn add @opentelemetry/api @opentelemetry/auto-instrumentations-node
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

{#Use-the-Express-Middleware-With-NestJs}
## Usa el middleware de Express con NestJs

NestJs no tiene un paquete propio de monoscope. Si tu app usa el adaptador de Express predeterminado, agrega el middleware de Express de monoscope para capturar los detalles de las solicitudes y respuestas HTTP.

{#Installation-1}
### Instalación

```sh
npm install --save @monoscopetech/express
```

Agrega el middleware en tu archivo `main.ts`:

```ts
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { Monoscope } from "@monoscopetech/express";
import axios from "axios";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const monoscopeClient = Monoscope.NewClient({
    monitorAxios: axios, // Optional: Use this to monitor axios requests
  });

  app.use(monoscopeClient.middleware);

  await app.listen(3000);
}
bootstrap();
```

Nest maneja las excepciones en sus propios exception filters, así que el middleware de errores de Express no las ve. Para reportar errores, llama a `reportError` desde un exception filter global:

```ts
import { ArgumentsHost, Catch } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { reportError } from "@monoscopetech/express";

@Catch()
export class MonoscopeExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    reportError(exception);
    super.catch(exception, host);
  }
}

// main.ts, after NestFactory.create (import HttpAdapterHost from "@nestjs/core")
const { httpAdapter } = app.get(HttpAdapterHost);
app.useGlobalFilters(new MonoscopeExceptionFilter(httpAdapter));
```

{#Identifying-users-tenants}
## Identificar usuarios y tenants

Adjunta el usuario autenticado y el tenant a cada span de solicitud para filtrar, agrupar y buscar por identidad en el dashboard (por ejemplo, "todos los errores de `user.email = jane@acme.com`"). El patrón más limpio en NestJS es un interceptor global que se ejecute después de que tu guard de autenticación haya llenado `req.user`. El SDK escribe los valores en el span de la solicitud activa con las claves de atributo estándar (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```ts
// monoscope-user.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { setUser, setTenant } from "@monoscopetech/express";

@Injectable()
export class MonoscopeUserInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (req.user) {
      setUser({
        id: req.user.id,
        email: req.user.email,
        name: req.user.fullName,
      });
      setTenant({ id: req.user.orgId, name: req.user.orgName });
    }
    return next.handle();
  }
}

// main.ts
app.useGlobalInterceptors(new MonoscopeUserInterceptor());
```

El orden importa: `app.use(monoscopeClient.middleware)` tiene que ejecutarse antes del interceptor para que exista el span de la solicitud, y tu guard de autenticación tiene que llenar `req.user` primero. En Nest los guards se ejecutan antes que los interceptores, así que esto funciona sin cambios con guards de Passport / JWT. Ambos helpers omiten los campos undefined/null, así que puedes pasar información parcial.

{#Tracking-Sessions}
## Seguimiento de sesiones

Si usas el [SDK de navegador de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} en tu frontend, **`session.id` se propaga y se etiqueta automáticamente**, sin código de NestJS. El SDK de navegador inyecta el header W3C `baggage` en cada fetch/XHR saliente, y el middleware de Express de monoscope lo extrae y etiqueta el span de la solicitud mediante `applySessionFromBaggage`. La sesión aparece junto a los traces del backend con el atributo estándar de OTel `session.id`, así que puedes filtrarlos, agruparlos y reproducirlos de punta a punta.

Para sesiones solo del servidor (jobs en segundo plano, páginas renderizadas en el servidor sin el SDK de navegador o tu propio esquema de sesiones), define el ID de sesión junto con el usuario y el tenant en el span de la solicitud activa. Los tres juntos (**quién**, **qué organización**, **qué sesión**) son lo que hace que un trace se pueda buscar y reproducir en el dashboard:

```ts
import { setUser, setTenant, setSession } from "@monoscopetech/express";

@Injectable()
export class MonoscopeIdentityInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (req.user) {
      setUser({ id: req.user.id, email: req.user.email, name: req.user.fullName });
      setTenant({ id: req.user.orgId, name: req.user.orgName });
    }
    if (req.session?.id) setSession(req.session.id);
    return next.handle();
  }
}
```

`setSession` escribe el atributo estándar `session.id` en el span de la solicitud activa. Fuera del ámbito del middleware de monoscope, las llamadas no hacen nada.

{#Use-NestJs-With-the-Fastify-Adapter}
## Usa NestJs con el adaptador de Fastify

Si tu app de NestJs usa el adaptador de Fastify, sigue la [guía de Fastify](/docs/sdks/nodejs/fastifyjs/){target="\_blank"}.

{#Environment-Variables}
#### Variables de entorno

{class="docs-table"}
:::
| Atributo | Descripción |
| --------- | ----------- |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | La URL del endpoint del collector de OpenTelemetry: `https://otel.monoscopehq.com`. |
| `OTEL_SERVICE_NAME` | El nombre de tu servicio. |
| `OTEL_RESOURCE_ATTRIBUTES` | Define atributos de recurso adicionales. Contiene tu API key de monoscope (`x-api-key=YOUR_API_KEY`). |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | El protocolo para exportar los datos de telemetría: `grpc`. |
| `OTEL_NODE_DISABLED_INSTRUMENTATIONS` | Las librerías de autoinstrumentación que quieres desactivar. |
:::

{#Middleware-Options}
#### Opciones del middleware

Pasa un objeto con estos campos opcionales a `Monoscope.NewClient`:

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

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

Los interceptores de NestJS solo cubren las solicitudes HTTP / RPC / GraphQL. `@nestjs/bullmq`, los cron jobs de `@nestjs/schedule`, los consumidores de microservicios y los scripts independientes no se ven hasta que envuelves cada handler en un span tú mismo. Instrumenta siempre estos puntos junto con tus rutas HTTP.

Usa la API estándar del tracer de OpenTelemetry directamente dentro del procesador o del método programado. Cuando hay un span padre activo, la autoinstrumentación captura automáticamente las llamadas HTTP y a bases de datos que vienen después.

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";

const tracer = trace.getTracer("my-service-worker");

@Processor("emails")
export class EmailProcessor extends WorkerHost {
  async process(job: Job): Promise<void> {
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
          await this.sendEmail(job.data);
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

El mismo wrapper sirve para los métodos `@Cron` / `@Interval` de `@nestjs/schedule`, los handlers `@MessagePattern` de microservicios y cualquier script independiente con un contexto de aplicación de NestJS. En tareas de CLI de una sola ejecución, llama a `app.close()` antes de salir para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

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
