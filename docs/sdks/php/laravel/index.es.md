---
sourceHash: 3960713063c7350d61bf3a6de28267854725449b
title: Laravel
ogTitle: Guía del SDK de Laravel
---

{#Laravel-SDK-Guide}
# Guía del SDK de Laravel

El middleware de Laravel de monoscope monitorea las solicitudes HTTP de tu aplicación Laravel. Se apoya en OpenTelemetry para crear un span por cada solicitud, con los bodies de la solicitud y la respuesta, los headers y el código de estado. También puede monitorear las solicitudes salientes y reportar errores.

Para empezar, instala el SDK y los paquetes de OpenTelemetry para PHP, y luego configura el exporter.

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

Instala el SDK de Laravel y los paquetes de OpenTelemetry:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    apitoolkit/apitoolkit-laravel
```

{#Set-Up-OpenTelemetry}
## Configura OpenTelemetry

OpenTelemetry envía tus traces, métricas y logs a monoscope. Primero, instala la extensión de OpenTelemetry para PHP:
```sh
pecl install opentelemetry
```

Luego agrégala a tu archivo `php.ini`:

```ini
[opentelemetry]
extension=opentelemetry.so
```

Después configura estas variables de entorno:

```sh
export OTEL_PHP_AUTOLOAD_ENABLED=true
export OTEL_SERVICE_NAME=your-service-name
export OTEL_TRACES_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_ENDPOINT=https://otel.monoscopehq.com
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_PROPAGATORS=baggage,tracecontext
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Reemplaza <code>YOUR_API_KEY</code> por una API key de <b>Settings &gt; API Keys</b> en monoscope.</p>
</div>
```

{#Set-Up-the-Middleware}
## Configura el middleware

El middleware crea un span por cada solicitud. El span guarda los headers, los bodies de la solicitud y la respuesta, la ruta que coincidió y más.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Middleware (global)</button>
  <button class="tab-button" data-tab="tab2">Middleware (rutas específicas)</button>
  <div id="tab1" class="tab-content">
    Registra el middleware en `app/Http/Kernel.php`, en un grupo de middleware (por ejemplo `api`) o en la raíz:
```

```php
<?php

namespace App\Http;

use Illuminate\Foundation\Http\Kernel as HttpKernel;

class Kernel extends HttpKernel
{
  protected $middlewareGroups = [
    'api' => [
      // Other middleware here...
      \APIToolkit\Http\Middleware\APIToolkit::class,
    ],
  ];
}
```

```=html
  </div>
  <div id="tab2" class="tab-content">
    Para monitorear solo algunas rutas, registra el middleware como middleware de ruta:
```

```php
<?php

namespace App\Http;

use Illuminate\Foundation\Http\Kernel as HttpKernel;

class Kernel extends HttpKernel
{
  protected $routeMiddleware = [
    // Other middleware here...
    'monoscope' => \APIToolkit\Http\Middleware\APIToolkit::class,
  ];
}
```

Luego agrega el middleware `monoscope` a tus rutas:

```php
Route::get('/', function () {
  return response()->json([
    'message' => 'Welcome to your new application!'
  ]);
})->middleware('monoscope');
```

```=html
  </div>
</section>
```

{#Middleware-Configuration-Options}
## Opciones de configuración del middleware

Configura el middleware con estas variables de entorno. Los valores de lista van separados por comas.

```ini
APITOOLKIT_REDACT_HEADERS=x-api-key,x-internal-token
APITOOLKIT_REDACT_REQUEST_BODY=$.password,$.payment.card_number
APITOOLKIT_REDACT_RESPONSE_BODY=$.access_token
APITOOLKIT_CAPTURE_REQUEST_BODY=false
APITOOLKIT_CAPTURE_RESPONSE_BODY=false
```

El middleware lee la configuración `apitoolkit` de Laravel. Si cambias estos valores en un deploy que guarda la configuración en caché, vuelve a generar la caché:

```sh
php artisan config:cache
```

Reinicia los workers de larga duración de la aplicación después de cambiar su configuración.

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `APITOOLKIT_DEBUG` | Ponlo en `true` para activar el modo de depuración. |
| `APITOOLKIT_SERVICE_NAME` | El nombre de tu servicio. |
| `APITOOLKIT_TAGS` | Una lista de tags definidos para tus servicios (sirven para agrupar y filtrar datos en el dashboard). |
| `APITOOLKIT_SERVICE_VERSION` | La versión de tu aplicación, como string (sirve para depurar mejor desde el dashboard). |
| `APITOOLKIT_REDACT_HEADERS` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `APITOOLKIT_REDACT_REQUEST_BODY` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
| `APITOOLKIT_REDACT_RESPONSE_BODY` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `APITOOLKIT_CAPTURE_REQUEST_BODY` | Ponlo en `true` para capturar el body de la solicitud. Por defecto `false`. |
| `APITOOLKIT_CAPTURE_RESPONSE_BODY` | Ponlo en `true` para capturar el body de la respuesta. Por defecto `false`. |
:::

{#Redacting-Sensitive-Data}
## Enmascaramiento de datos sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Los headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> y <code>proxy-authorization</code> se enmascaran siempre, en solicitudes y respuestas y en las llamadas salientes, sin importar lo que configures. Los nombres de headers se comparan sin distinguir mayúsculas de minúsculas.</p>
</div>

Si tienes campos sensibles que no deben enviarse a los servidores de monoscope, puedes marcarlos para enmascararlos (esos campos nunca salen de tus servidores).

Para enmascarar campos, agrega estas variables de entorno a tu archivo `.env`:

1. `APITOOLKIT_REDACT_HEADERS`: una lista de claves de headers HTTP.
2. `APITOOLKIT_REDACT_REQUEST_BODY`: una lista de JSONPaths del body de la solicitud.
3. `APITOOLKIT_REDACT_RESPONSE_BODY`: una lista de JSONPaths del body de la respuesta.

```=html
<hr />
```

JSONPath es un lenguaje de consulta para seleccionar y extraer datos de archivos JSON. Por ejemplo, dado este objeto JSON de ejemplo con datos de un usuario:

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
| `$.user.addresses[*].zip` | monoscope reemplaza el campo `zip` de todos los objetos de la lista `addresses` dentro del objeto `user` por el string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | monoscope reemplaza todo el objeto `credit_card` dentro del objeto `user` por el string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Para saber más sobre JSONPath, consulta la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentación oficial</a> o usa este <a href="https://jsonpath.com?ref=monoscope" target="_blank">evaluador de JSONPath</a> para validar tus expresiones JSONPath. </p>
  <p><b>También puedes usar nuestra <a href="/tools/json-redacter/">herramienta de enmascaramiento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver cómo quedan los datos que tu API envía a monoscope después de enmascarar cualquier objeto JSON</b>.</p>
</div>
<hr />
```

Así se vería el archivo `.env` con campos enmascarados:

```sh
APITOOLKIT_REDACT_HEADERS="Content-Type, Authorization, HOST"
APITOOLKIT_REDACT_REQUEST_BODY="$.user.email, $.user.addresses"
APITOOLKIT_REDACT_RESPONSE_BODY="$.users[*].email, $.users[*].credit_card"
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Nota</b></p>
  <ul>
    <li>La variable <code>APITOOLKIT_REDACT_HEADERS</code> espera una lista de <b>headers como strings, sin distinguir mayúsculas de minúsculas</b>.</li>
    <li>Las variables <code>APITOOLKIT_REDACT_REQUEST_BODY</code> y <code>APITOOLKIT_REDACT_RESPONSE_BODY</code> esperan una lista de <b>JSONPaths como strings</b>.</li>
    <li>La lista de elementos a enmascarar se aplica a todas las solicitudes y respuestas de todos los endpoints de tu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de errores

monoscope puede rastrear y reportar errores no manejados, problemas de la API y anomalías en tu aplicación. Así vincula el contexto del backend a cada solicitud de un cliente que falla.

```=html
<section class="tab-group" data-tab-group="group2">
  <button class="tab-button" data-tab="tab1"> Reportar todos los errores</button>
  <button class="tab-button" data-tab="tab2">Reportar errores concretos</button>
  <div id="tab1" class="tab-content">
Para reportar todos los errores y excepciones no capturados de una solicitud web, llama a <code>reportError</code> desde el exception handler de Laravel con el <code>error</code> y el <code>request</code>:
```

```php
<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use APIToolkit\APIToolkitLaravel;
use Throwable;

class Handler extends ExceptionHandler
{
  protected $dontReport = [];

  public function register()
  {
    $this->reportable(function (Throwable $e) {
      // Report the error to monoscope
      $request = request();
      APIToolkitLaravel::reportError($e, $request);
    });
  }
}
```

```=html
  </div>
  <div id="tab2" class="tab-content">
Para reportar manualmente errores concretos en distintas partes de tu aplicación, llama al método <code>reportError</code> de la clase <code>APIToolkitLaravel</code> con el <code>error</code> y el <code>request</code>:
```

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use APIToolkit\APIToolkitLaravel;

Route::get('/user', function (Request $request) {
  try {
    // Simulate a custom user error
    throw new Exception("Custom user error");

    // This line will not execute if an exception is thrown
    return response()->json(["hello" => "world"]);
  } catch (Exception $e) {
    // Report the error to monoscope
    APIToolkitLaravel::reportError($e, $request);

    // Return a JSON response with the error message
    return response()->json(["error" => $e->getMessage()]);
  }
});
```

```=html
  </div>
</section>
```

{#Monitoring-Outgoing-Requests}
## Monitoreo de solicitudes salientes

Las solicitudes salientes son las llamadas a APIs externas que haces desde tu API. De forma predeterminada, monoscope monitorea todas las solicitudes que hace tu aplicación, y aparecen en la página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver solo las solicitudes salientes, abre la pestaña **Outgoing** del [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada solicitud saliente enlaza con la solicitud entrante que la originó.

Para monitorear las solicitudes HTTP salientes de tu aplicación, llama al método `observeGuzzle` de la clase `APIToolkitLaravel` con el `$request` y un array `$options`:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use APIToolkit\APIToolkitLaravel;

Route::get('/user', function (Request $request) {
  $options = [
    "pathPattern" => "/repos/{owner}/{repo}",
    "redactHeaders" => ["content-type", "Authorization", "HOST"],
    "redactRequestBody" => ["$.user.email", "$.user.addresses"],
    "redactResponseBody" => ["$.users[*].email", "$.users[*].credit_card"]
  ];
  $guzzleClient = APIToolkitLaravel::observeGuzzle($request, $options);
  $responseFromGuzzle = $guzzleClient->request('GET', 'https://api.github.com/repos/monoscope-tech/monoscope-laravel?foobar=123');
  $response = $responseFromGuzzle->getBody()->getContents();

  return $response;
});
```

El array asociativo `$options` acepta estos campos opcionales:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `pathPattern` | El string `url_path` para URLs con parámetros de ruta. |
| `redactHeaders` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `redactRequestBody` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
| `redactResponseBody` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

El middleware de Laravel solo cubre las solicitudes HTTP. Los jobs en cola (`php artisan queue:work`), las tareas programadas (`App\Console\Kernel::schedule`), los supervisores de Horizon y los comandos de Artisan no se ven hasta que envuelves cada handler en un span tú mismo. Cúbrelos siempre junto con tus rutas HTTP.

Usa directamente la API de OpenTelemetry para PHP. Engánchate a los eventos `Queue` de Laravel para los jobs en cola, o envuelve el cuerpo del handler manualmente para el trabajo programado o de una sola ejecución.

```php
use OpenTelemetry\API\Globals;
use OpenTelemetry\API\Trace\Span;
use OpenTelemetry\API\Trace\StatusCode;
use OpenTelemetry\API\Trace\SpanKind;
use Illuminate\Support\Facades\Queue;
use Illuminate\Queue\Events\JobProcessing;
use Illuminate\Queue\Events\JobProcessed;
use Illuminate\Queue\Events\JobFailed;

// In a service provider's boot():
$tracer = Globals::tracerProvider()->getTracer('my-service-worker');
$active = [];

Queue::before(function (JobProcessing $e) use ($tracer, &$active) {
    $span = $tracer->spanBuilder($e->job->resolveName())
        ->setSpanKind(SpanKind::KIND_CONSUMER)
        ->setAttribute('messaging.system', $e->connectionName)
        ->setAttribute('messaging.operation', 'process')
        ->setAttribute('messaging.destination.name', $e->job->getQueue())
        ->setAttribute('messaging.message.id', $e->job->getJobId())
        ->setAttribute('code.function', $e->job->resolveName())
        ->startSpan();
    $active[$e->job->getJobId()] = [$span, $span->activate()];
});

Queue::after(function (JobProcessed $e) use (&$active) {
    [$span, $scope] = $active[$e->job->getJobId()] ?? [null, null];
    if ($span) { $span->setStatus(StatusCode::STATUS_OK); $scope->detach(); $span->end(); }
});

Queue::failing(function (JobFailed $e) use (&$active) {
    [$span, $scope] = $active[$e->job->getJobId()] ?? [null, null];
    if ($span) {
        $span->recordException($e->exception);
        $span->setStatus(StatusCode::STATUS_ERROR);
        $scope->detach();
        $span->end();
    }
});
```

Para las tareas programadas (`Schedule::call(...)`) y los comandos de Artisan, envuelve el cuerpo del handler en `$tracer->spanBuilder('task.name')->startSpan()` y llama a `$span->end()` en un `finally`. En invocaciones de Artisan de una sola ejecución, llama también a `Globals::tracerProvider()->shutdown()` antes de salir para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-laravel" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Laravel
</a>
```
