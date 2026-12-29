---
sourceHash: 54be0848edeef8879000e1757b0e6dece1705389
title: Slim
ogTitle: Guía del SDK de Slim
---

{#Slim-SDK-Guide}
# Guía del SDK de Slim

El middleware de Slim de monoscope monitorea las solicitudes HTTP de tu aplicación Slim. Se apoya en OpenTelemetry para crear un span por cada solicitud, con los bodies de la solicitud y la respuesta, los headers y el código de estado. También puede monitorear las solicitudes salientes y reportar errores.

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

Instala el SDK de Slim y los paquetes de OpenTelemetry:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-slim \
    open-telemetry/opentelemetry-auto-psr18 \
    apitoolkit/apitoolkit-slim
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

Crea una instancia de la clase `APIToolkitMiddleware` y agrégala a tu app de Slim, por ejemplo en `app/middleware.php`. El middleware crea un span por cada solicitud. El span guarda los headers, los bodies de la solicitud y la respuesta, la ruta que coincidió y más.

```php
use Slim\Factory\AppFactory;
use APIToolkit\APIToolkitMiddleware;

require __DIR__ . '/vendor/autoload.php';

$app = AppFactory::create();

// Initialize the monoscope middleware
$monoscopeMiddleware = new APIToolkitMiddleware([
  'debug' => false,
  'tags' => ["environment: production", "region: us-east-1"],
  'captureRequestBody' => true,
  'serviceVersion' => "v2.0",
]);

$app->add($monoscopeMiddleware);

$app->get('/', function ($request, $response) {
  $response->getBody()->write('Hello, World!');
  return $response;
});

$app->run();
```

{#Middleware-Configuration-Options}
### Opciones de configuración del middleware

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `debug` | Ponlo en `true` para activar el modo de depuración. |
| `tags` | Una lista de tags definidos para tus servicios (sirven para agrupar y filtrar datos en el dashboard). |
| `serviceVersion` | La versión de tu aplicación, como string (sirve para depurar mejor desde el dashboard). |
| `redactHeaders` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `redactRequestBody` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
| `redactResponseBody` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `captureRequestBody` | Ponlo en `true` para capturar el body de la solicitud. Por defecto `false`. |
| `captureResponseBody` | Ponlo en `true` para capturar el body de la respuesta. Por defecto `false`. |
:::

{#Redacting-Sensitive-Data}
## Enmascaramiento de datos sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Los headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> y <code>proxy-authorization</code> se enmascaran siempre, en solicitudes y respuestas y en las llamadas salientes, sin importar lo que configures. Los nombres de headers se comparan sin distinguir mayúsculas de minúsculas.</p>
</div>

Si tienes campos sensibles que no deben enviarse a los servidores de monoscope, puedes marcarlos para enmascararlos (esos campos nunca salen de tus servidores).

Para enmascarar campos, pasa estas claves en el array de configuración del middleware:

1. `redactHeaders`: una lista de claves de headers HTTP.
2. `redactRequestBody`: una lista de JSONPaths del body de la solicitud.
3. `redactResponseBody`: una lista de JSONPaths del body de la respuesta.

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

Así se vería la configuración con campos enmascarados:

```php
use Slim\Factory\AppFactory;
use APIToolkit\APIToolkitMiddleware;

require __DIR__ . '/vendor/autoload.php';

$app = AppFactory::create();

$monoscopeMiddleware = new APIToolkitMiddleware([
  'redactHeaders' => ['Content-Type', 'Authorization', 'HOST'],
  'redactRequestBody' => ['$.user.email', '$.user.addresses'],
  'redactResponseBody' => ['$.users[*].email', '$.users[*].credit_card'],
]);

$app->add($monoscopeMiddleware);

$app->get('/', function ($request, $response) {
  $response->getBody()->write('Hello, World!');
  return $response;
});

$app->run();
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Nota</b></p>
  <ul>
    <li>La variable <code>redactHeaders</code> espera una lista de <b>headers como strings, sin distinguir mayúsculas de minúsculas</b>.</li>
    <li>Las variables <code>redactRequestBody</code> y <code>redactResponseBody</code> esperan una lista de <b>JSONPaths como strings</b>.</li>
    <li>La lista de elementos a enmascarar se aplica a todas las solicitudes y respuestas de todos los endpoints de tu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de errores

monoscope puede rastrear y reportar errores no manejados, problemas de la API y anomalías en tu aplicación. Así vincula el contexto del backend a cada solicitud de un cliente que falla.

Para reportar manualmente errores concretos en distintas partes de tu aplicación, llama al método `reportError` de la clase `APIToolkitSlim` con el `error` y el `request`:

```php
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;
use APIToolkit\APIToolkitMiddleware;
use APIToolkit\APIToolkitSlim;

require __DIR__ . '/vendor/autoload.php';

$app = AppFactory::create();

$monoscopeMiddleware = new APIToolkitMiddleware([]);
$app->add($monoscopeMiddleware);

$app->get('/', function (Request $request, Response $response) {
  try {
    throw new Exception("Custom user error...");
    return $response;
  } catch (Exception $e) {
    // Report the error to monoscope
    APIToolkitSlim::reportError($e, $request);
    $response->getBody()->write($e->getMessage());
    return $response;
  }
});

$app->run();
```

{#Monitoring-Outgoing-Requests}
## Monitoreo de solicitudes salientes

Las solicitudes salientes son las llamadas a APIs externas que haces desde tu API. De forma predeterminada, monoscope monitorea todas las solicitudes que hace tu aplicación, y aparecen en la página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver solo las solicitudes salientes, abre la pestaña **Outgoing** del [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada solicitud saliente enlaza con la solicitud entrante que la originó.

Para monitorear las solicitudes HTTP salientes de tu aplicación, llama al método `observeGuzzle` de la clase `APIToolkitSlim` con el `$request` y un array `$options`:

```php
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;
use APIToolkit\APIToolkitMiddleware;
use APIToolkit\APIToolkitSlim;

require __DIR__ . '/vendor/autoload.php';

$app = AppFactory::create();

$monoscopeMiddleware = new APIToolkitMiddleware([]);
$app->add($monoscopeMiddleware);

$app->get('/user', function (Request $request, Response $response) {
  $options = [
    "pathPattern" => "/repos/{owner}/{repo}",
    "redactHeaders" => ["Content-Type", "Authorization", "HOST"],
    "redactRequestBody" => ["$.users[*].email", "$.users[*].credit_card"],
    "redactResponseBody" => ["$.users[*].email", "$.users[*].credit_card"]
  ];

  $guzzleClient = APIToolkitSlim::observeGuzzle($request, $options);
  $responseFromGuzzle = $guzzleClient->request('GET', 'https://api.github.com/repos/monoscope-tech/monoscope-slim?foobar=123');
  $response->getBody()->write($responseFromGuzzle->getBody()->getContents());
  return $response;
});

$app->run();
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

El middleware de Slim solo cubre las solicitudes HTTP. Las CLIs de PHP independientes, los scripts que ejecuta cron y cualquier consumidor de colas (Redis, RabbitMQ, propio) no se ven hasta que envuelves cada handler en un span tú mismo. Cúbrelos siempre junto con tus rutas HTTP.

Usa la API de OpenTelemetry para PHP directamente dentro del handler del consumidor o de la CLI. Cuando hay un span padre activo, la autoinstrumentación captura automáticamente las llamadas HTTP y a bases de datos que vienen después.

```php
use OpenTelemetry\API\Globals;
use OpenTelemetry\API\Trace\StatusCode;
use OpenTelemetry\API\Trace\SpanKind;

$tracer = Globals::tracerProvider()->getTracer('my-service-worker');

function processEmail(array $payload): void {
    global $tracer;
    $span = $tracer->spanBuilder('email.send')
        ->setSpanKind(SpanKind::KIND_CONSUMER)
        ->setAttribute('messaging.system', 'redis')
        ->setAttribute('messaging.operation', 'process')
        ->setAttribute('messaging.destination.name', 'emails')
        ->setAttribute('code.function', 'processEmail')
        ->startSpan();
    $scope = $span->activate();
    try {
        sendEmail($payload);
        $span->setStatus(StatusCode::STATUS_OK);
    } catch (\Throwable $e) {
        $span->recordException($e);
        $span->setStatus(StatusCode::STATUS_ERROR);
        throw $e;
    } finally {
        $scope->detach();
        $span->end();
    }
}
```

En scripts de CLI de una sola ejecución, llama a `Globals::tracerProvider()->shutdown()` antes de salir para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-slim" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Slim
</a>
```
