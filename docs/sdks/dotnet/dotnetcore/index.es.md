---
sourceHash: c8702cc1f964f005f9a3af7518a2e8ffce542a7e
title: .Net Core
ogTitle: Guía del SDK de .Net Core
---

{#Net-Core-SDK-Guide}
# Guía del SDK de .Net Core

Esta guía muestra cómo añadir OpenTelemetry a tu aplicación .NET e instalar el SDK de monoscope. OpenTelemetry envía traces, métricas y logs. El SDK añade los detalles de la solicitud y la respuesta, el reporte de errores y el monitoreo de las solicitudes salientes.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

Necesitas un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configúralo con tu agente de programación

Tu agente de programación puede añadir la instrumentación por ti. Instala las skills de monoscope y el CLI de monoscope:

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

Después pide a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill usa el CLI para añadir el SDK y comprobar que los eventos llegan. Para hacer la configuración a mano, sigue los pasos de abajo. Si prefieres la ayuda de una persona, [escríbenos](mailto:hello@monoscope.tech).

{#OpenTelemetry-Setup}
## Configuración de OpenTelemetry

OpenTelemetry envía traces, métricas y logs a monoscope. Esta guía usa la instrumentación automática de OpenTelemetry para .NET.

{#Install-OpenTelemetry}
#### Instala OpenTelemetry

Ejecuta este comando para instalar la instrumentación automática de OpenTelemetry para .NET:

```sh
# Download the bash script
curl -sSfL https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/latest/download/otel-dotnet-auto-install.sh -O

# Install core files
sh ./otel-dotnet-auto-install.sh

# Enable execution for the instrumentation script
chmod +x $HOME/.otel-dotnet-auto/instrument.sh

# Setup the instrumentation for the current shell session
. $HOME/.otel-dotnet-auto/instrument.sh
```

En Windows, sigue la [configuración con PowerShell](https://opentelemetry.io/docs/zero-code/net/#windows-powershell){target="\_blank" rel="noopener noreferrer"}.

{#OpenTelemetry-Configuration}
#### Configuración de OpenTelemetry

Configura la instrumentación con estas variables de entorno:

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com" # Specifies the endpoint to send the traces to.
export OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES="APItoolkit.HTTPInstrumentation" # The ActivitySource of the monoscope SDK.
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
```

Compila y ejecuta tu aplicación. Los logs, traces y métricas aparecen en monoscope.

{#monoscope-SDK-Configuration}
## Configuración del SDK de monoscope

El middleware de monoscope añade los detalles de la solicitud y la respuesta a cada span de solicitud. También te permite reportar errores y monitorear las solicitudes salientes.

{#Installation}
#### Instalación

Ejecuta este comando para instalar el SDK:

```sh
dotnet add package ApiToolkit.Net
```

{#Configuration}
#### Configuración

Inicializa el cliente en el punto de entrada de tu aplicación (por ejemplo, `Program.cs`) y registra el middleware:

```csharp
using ApiToolkit.Net;

// Initialize the monoscope client
var config = new Config
{
  ServiceVersion = "v2.0",
  ServiceName = "MyService",
};
var client = APIToolkit.NewClient(config);
// END Initialize the monoscope client

// Register monoscope's middleware
app.Use(async (context, next) =>
{
  var apiToolkit = new APIToolkit(next, client);
  await apiToolkit.InvokeAsync(context);
});
// END Register monoscope's middleware

app.MapGet("/hello", async context =>
{
  await context.Response.WriteAsync("Hello, world!");
});


app.Run();
```

`Config` acepta estos campos opcionales:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `Debug` | Ponlo en `true` para activar el modo de depuración. |
| `Tags` | Una lista de etiquetas definidas para tus servicios (sirven para agrupar y filtrar datos en el dashboard). |
| `ServiceVersion` | Una cadena con la versión de tu aplicación (sirve para depurar con más detalle en el dashboard). |
| `RedactHeaders` | Una lista de claves de headers HTTP que se enmascaran. `authorization`, `cookie`, `set-cookie`, `proxy-authorization` y `x-api-key` siempre se enmascaran. |
| `RedactRequestBody` | Una lista de JSONPaths del body de la solicitud que se enmascaran. |
| `RedactResponseBody` | Una lista de JSONPaths del body de la respuesta que se enmascaran. |
| `ServiceName` | Define el nombre del servicio. |
| `CaptureRequestBody` | Ponlo en `true` para capturar el body de la solicitud. |
| `CaptureResponseBody` | Ponlo en `true` para capturar el body de la respuesta. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <ul>
    <li>Añade el middleware de monoscope antes de <code>UseEndpoints</code> y del resto de middleware.</li>
    <li>Reemplaza <code>YOUR_API_KEY</code> por una API key de <b>Settings &gt; API Keys</b> en monoscope.</li>
  </ul>
</div>
```

{#Redacting-Sensitive-Data}
## Enmascara datos sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Los headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code>, <code>proxy-authorization</code> y <code>x-api-key</code> siempre se enmascaran, en solicitudes, respuestas y llamadas salientes, sin importar lo que configures. Los nombres de los headers no distinguen mayúsculas de minúsculas.</p>
</div>

Si tienes campos sensibles que no deben enviarse a los servidores de monoscope, puedes marcarlos para que se enmascaren (esos campos nunca salen de tus servidores).

Para marcar un campo para enmascararlo con este SDK, pasa argumentos adicionales a la variable `config` con las rutas de los campos que deben enmascararse. Hay tres argumentos para configurar qué se enmascara:

1. `RedactHeaders`: una lista de claves de headers HTTP.
2. `RedactRequestBody`: una lista de JSONPaths del body de la solicitud.
3. `RedactResponseBody`: una lista de JSONPaths del body de la respuesta.

```=html
<hr />
```

JSONPath es un lenguaje de consulta para seleccionar y extraer datos de archivos JSON. Por ejemplo, dado este objeto JSON de ejemplo con datos de usuario:

```json
{
  "user": {
    "name": "John Martha",
    "email": "john.martha@example.com",
    "addresses": [
      {
        "street": "123 Main St",
        "city": "Anytown",
        "state": "CA",
        "zip": "12345"
      },
      {
        "street": "123 Main St",
        "city": "Anytown",
        "state": "CA",
        "zip": "12345"
      }
    ],
    "credit_card": {
      "number": "4111111111111111",
      "expiration": "12/28",
      "cvv": "123"
    }
  }
}
```

Estas serían expresiones JSONPath válidas:

{class="docs-table"}
:::
| JSONPath | Descripción |
| -------- | ----------- |
| `$.user.addresses[*].zip` | En este caso, monoscope reemplaza el campo `zip` de todos los objetos de la lista `addresses` dentro del objeto `user` por la cadena `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | En este caso, monoscope reemplaza todo el objeto `credit_card` dentro del objeto `user` por la cadena `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Para saber más sobre JSONPaths, consulta la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentación oficial</a> o usa este <a href="https://jsonpath.com?ref=monoscope" target="_blank">evaluador de JSONPath</a> para validar tus expresiones JSONPath. </p>
  <p><b>También puedes usar nuestra <a href="/tools/json-redacter/">herramienta de enmascaramiento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver cómo quedarán los datos que tu API envía a monoscope después de enmascarar cualquier objeto JSON</b>.</p>
</div>
<hr />
```

Este es un ejemplo de configuración con campos enmascarados:

```csharp
using ApiToolkit.Net;

var config = new Config
{
  RedactHeaders = new List<string> { "content-type", "Authorization", "HOST" },
  RedactRequestBody = new List<string> { "$.user.email", "$.user.addresses" },
  RedactResponseBody = new List<string> { "$.users[*].email", "$.users[*].credit_card" }
};
var client = APIToolkit.NewClient(config);

// Register the middleware to use the initialized client
app.Use(async (context, next) =>
{
  var apiToolkit = new APIToolkit(next, client);
  await apiToolkit.InvokeAsync(context);
});
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Nota</b></p>
  <ul>
    <li>El campo de configuración <code>RedactHeaders</code> espera una lista de <b>headers como cadenas, sin distinguir mayúsculas de minúsculas</b>.</li>
    <li>Los campos de configuración <code>RedactRequestBody</code> y <code>RedactResponseBody</code> esperan una lista de <b>JSONPaths como cadenas</b>.</li>
    <li>La lista de elementos que se enmascaran se aplica a todas las solicitudes y respuestas de los endpoints de tu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de errores

monoscope detecta automáticamente distintos errores no controlados, problemas de API y anomalías, pero también puedes reportar y seguir errores concretos en distintas partes de tu aplicación. Así asocias más detalle y contexto de tu backend a cualquier solicitud fallida de un cliente.

Para reportar un error a mano, llama al método estático `Client.ReportError()` con el `context` y la excepción:

```csharp
using ApiToolkit.Net;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var config = new Config
{
  ServiceName = "Backend"
};
var client = APIToolkit.NewClient(config);

app.Use(async (context, next) =>
{
  var apiToolkit = new APIToolkit(next, client);
  await apiToolkit.InvokeAsync(context);
});

app.MapGet("/error-tracking", async context =>
{
  try
  {
    // Attempt to open a non-existing file
    using (var fileStream = System.IO.File.OpenRead("non_existing_file.txt"))
    {
      // File opened successfully, do something if needed.
    }
    await context.Response.WriteAsync($"Hello");
  }
  catch (Exception error)
  {
    // Report the error to monoscope
    Client.ReportError(context, error);
    await context.Response.WriteAsync("Error reported!");
  }
});
```

{#Monitoring-Outgoing-Requests}
## Monitorea las solicitudes salientes

Las solicitudes salientes son las llamadas a APIs externas que haces desde tu API. Por defecto, monoscope monitorea todas las solicitudes que los usuarios hacen desde tu aplicación y todas aparecen en la página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver solo las solicitudes salientes, abre la pestaña **Outgoing** del [API Catalog](/docs/dashboard/dashboard-pages/api-catalog/). Cada solicitud saliente enlaza con la solicitud entrante que la originó.

Para monitorear las solicitudes HTTP salientes, usa el handler `APIToolkitObservingHandler()`. Este es un ejemplo de configuración de solicitudes salientes con este SDK en un endpoint de ejemplo `/monitor-requests`, que hace una solicitud GET asíncrona con `HttpClient` a la URL de un endpoint público de ejemplo.

```csharp
using ApiToolkit.Net;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var config = new Config
{
  ServiceName = "Backend"
};
var client = APIToolkit.NewClient(config);

app.Use(async (context, next) =>
{
  var apiToolkit = new APIToolkit(next, client);
  await apiToolkit.InvokeAsync(context);
});

app.MapGet("/monitor-requests", async (context) =>
{
  var observingHandlerOptions = new ATOptions
  {
    PathWildCard = "/posts/{id}",
    RedactHeaders = ["User-Agent"],
    RedactRequestBody = ["$.user.password"],
    RedactResponseBody = ["$.user.data.email"]
  };

  using var httpClient = new HttpClient(client.APIToolkitObservingHandler(context, observingHandlerOptions));
  var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
  var body = await response.Content.ReadAsStringAsync();
  await context.Response.WriteAsync(body);
});
```

`client.APIToolkitObservingHandler` recibe el `context` y un objeto `ATOptions` opcional con estos campos:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `PathWildCard` | La cadena `url_path` para URLs con parámetros de ruta. |
| `RedactHeaders` | Una lista de claves de headers HTTP que se enmascaran. `authorization`, `cookie`, `set-cookie`, `proxy-authorization` y `x-api-key` siempre se enmascaran. |
| `RedactRequestBody` | Una lista de JSONPaths del body de la solicitud que se enmascaran. |
| `RedactResponseBody` | Una lista de JSONPaths del body de la respuesta que se enmascaran. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (tareas en segundo plano, workers, CLIs)

El middleware de ASP.NET Core solo cubre las solicitudes HTTP. Los workers `IHostedService` / `BackgroundService`, las tareas de Quartz / Hangfire, los consumidores de canales y los hosts de consola independientes no son visibles hasta que envuelves cada handler en un span tú mismo. Cúbrelos siempre junto con tus rutas HTTP.

Crea un `ActivitySource` dedicado y envuelve cada unidad de trabajo en `StartActivity`. Con la instrumentación automática, añade el nombre del source a `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES` como lista separada por comas (por ejemplo, `APItoolkit.HTTPInstrumentation,MyService.Worker`). Si configuras el SDK de OpenTelemetry en código, regístralo con `AddSource`:

```csharp
using System.Diagnostics;
using Microsoft.Extensions.Hosting;
using OpenTelemetry.Trace;

// Program.cs — register the source
var workerSource = new ActivitySource("MyService.Worker");
builder.Services.AddOpenTelemetry().WithTracing(b => b.AddSource("MyService.Worker"));

public class EmailWorker : BackgroundService
{
    private static readonly ActivitySource Source = new("MyService.Worker");

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var job = await _queue.DequeueAsync(stoppingToken);

            using var activity = Source.StartActivity(
                "email.send", ActivityKind.Consumer);
            activity?.SetTag("messaging.system", "channel");
            activity?.SetTag("messaging.operation", "process");
            activity?.SetTag("messaging.destination.name", "emails");
            activity?.SetTag("code.function", nameof(EmailWorker.ExecuteAsync));

            try
            {
                await SendEmailAsync(job, stoppingToken);
                activity?.SetStatus(ActivityStatusCode.Ok);
            }
            catch (Exception ex)
            {
                activity?.RecordException(ex);
                activity?.SetStatus(ActivityStatusCode.Error, ex.Message);
                throw;
            }
        }
    }
}
```

En los hosts de consola de una sola ejecución (`Host.CreateApplicationBuilder` seguido de un único `RunAsync`), el ciclo de apagado del host llama a `Dispose` en el SDK de OTel y envía los spans pendientes. Si sales con `Environment.Exit`, llama antes a `tracerProvider.ForceFlush()` y `Dispose()` o perderás los últimos spans.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Después abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Oriéntate en el dashboard](/docs/dashboard/): issues, monitores, dashboards y el API catalog.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con el CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-dotnet" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de .Net Core
</a>
```
