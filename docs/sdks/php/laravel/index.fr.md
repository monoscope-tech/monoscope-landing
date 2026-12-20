---
sourceHash: 3960713063c7350d61bf3a6de28267854725449b
title: Laravel
ogTitle: Guide du SDK Laravel
---

{#Laravel-SDK-Guide}
# Guide du SDK Laravel

Le middleware Laravel de monoscope surveille les requêtes HTTP de votre application Laravel. Il s’appuie sur OpenTelemetry pour créer un span pour chaque requête, avec les bodies de la requête et de la réponse, les en-têtes et le code de statut. Il peut aussi surveiller les requêtes sortantes et signaler les erreurs.

Pour commencer, installez le SDK et les paquets PHP d’OpenTelemetry, puis configurez l’exporteur.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

Il vous faut un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configurer avec votre agent de code

Votre agent de code peut ajouter l’instrumentation à votre place. Installez les skills monoscope et la CLI monoscope :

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

Demandez ensuite à votre agent d’instrumenter le projet. Dans Claude Code, lancez :

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

Le skill utilise la CLI pour ajouter le SDK et vérifier que les événements arrivent. Pour faire la configuration à la main, suivez les étapes ci-dessous. Pour l’aide d’une personne, [écrivez-nous](mailto:hello@monoscope.tech).

{#Installation}
## Installation

Installez le SDK Laravel et les paquets OpenTelemetry :

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    apitoolkit/apitoolkit-laravel
```

{#Set-Up-OpenTelemetry}
## Configurer OpenTelemetry

OpenTelemetry envoie vos traces, métriques et logs à monoscope. Installez d’abord l’extension PHP d’OpenTelemetry :
```sh
pecl install opentelemetry
```

Ajoutez-la ensuite à votre fichier `php.ini` :

```ini
[opentelemetry]
extension=opentelemetry.so
```

Configurez ensuite les variables d’environnement suivantes :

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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Remplacez <code>YOUR_API_KEY</code> par une clé d’API de <b>Settings &gt; API Keys</b> dans monoscope.</p>
</div>
```

{#Set-Up-the-Middleware}
## Configurer le middleware

Le middleware crée un span pour chaque requête. Ce span contient les en-têtes, les bodies de la requête et de la réponse, la route correspondante et plus encore.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Middleware (global)</button>
  <button class="tab-button" data-tab="tab2">Middleware (routes précises)</button>
  <div id="tab1" class="tab-content">
    Enregistrez le middleware dans `app/Http/Kernel.php`, dans un groupe de middlewares (par exemple `api`) ou à la racine :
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
    Pour ne surveiller que certaines routes, enregistrez le middleware comme middleware de route :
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

Ajoutez ensuite le middleware `monoscope` à vos routes :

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
## Options de configuration du middleware

Configurez le middleware avec ces variables d’environnement. Les listes sont séparées par des virgules.

```ini
APITOOLKIT_REDACT_HEADERS=x-api-key,x-internal-token
APITOOLKIT_REDACT_REQUEST_BODY=$.password,$.payment.card_number
APITOOLKIT_REDACT_RESPONSE_BODY=$.access_token
APITOOLKIT_CAPTURE_REQUEST_BODY=false
APITOOLKIT_CAPTURE_RESPONSE_BODY=false
```

Le middleware lit la configuration `apitoolkit` de Laravel. Si votre déploiement met la configuration en cache, reconstruisez le cache après avoir modifié ces valeurs :

```sh
php artisan config:cache
```

Redémarrez les workers applicatifs de longue durée après avoir modifié leur configuration.

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `APITOOLKIT_DEBUG` | Mettez `true` pour activer le mode debug. |
| `APITOOLKIT_SERVICE_NAME` | Le nom de votre service. |
| `APITOOLKIT_TAGS` | Une liste de tags définis pour vos services (pour grouper et filtrer les données dans le dashboard). |
| `APITOOLKIT_SERVICE_VERSION` | La version de votre application, sous forme de chaîne (pour aller plus loin dans le débogage depuis le dashboard). |
| `APITOOLKIT_REDACT_HEADERS` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `APITOOLKIT_REDACT_REQUEST_BODY` | Une liste de JSONPaths du body de la requête à masquer. |
| `APITOOLKIT_REDACT_RESPONSE_BODY` | Une liste de JSONPaths du body de la réponse à masquer. |
| `APITOOLKIT_CAPTURE_REQUEST_BODY` | Mettez `true` pour capturer le body de la requête. `false` par défaut. |
| `APITOOLKIT_CAPTURE_RESPONSE_BODY` | Mettez `true` pour capturer le body de la réponse. `false` par défaut. |
:::

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les en-têtes <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> et <code>proxy-authorization</code> sont toujours masqués, sur les requêtes, les réponses et les appels sortants, quelle que soit votre configuration. Les noms d’en-têtes sont comparés sans tenir compte de la casse.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs monoscope, vous pouvez les marquer pour masquage (ils ne quittent alors jamais vos serveurs).

Pour masquer des champs, ajoutez ces variables d’environnement à votre fichier `.env` :

1. `APITOOLKIT_REDACT_HEADERS` : une liste de clés d’en-têtes HTTP.
2. `APITOOLKIT_REDACT_REQUEST_BODY` : une liste de JSONPaths du body de la requête.
3. `APITOOLKIT_REDACT_RESPONSE_BODY` : une liste de JSONPaths du body de la réponse.

```=html
<hr />
```

JSONPath est un langage de requête qui sert à sélectionner et extraire des données de fichiers JSON. Prenons par exemple cet objet JSON de données utilisateur :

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

Voici des exemples d’expressions JSONPath valides :

{class="docs-table"}
:::
| JSONPath | Description |
| -------- | ----------- |
| `$.user.addresses[*].zip` | monoscope remplace le champ `zip` de tous les objets de la liste `addresses` dans l’objet `user` par la chaîne `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | monoscope remplace tout l’objet `credit_card` dans l’objet `user` par la chaîne `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Pour en savoir plus sur JSONPath, consultez la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentation officielle</a> ou validez vos expressions JSONPath avec ce <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a>. </p>
  <p><b>Vous pouvez aussi utiliser notre <a href="/tools/json-redacter/">outil de masquage JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> pour prévisualiser les données que votre API enverra finalement à monoscope, une fois un objet JSON masqué</b>.</p>
</div>
<hr />
```

Voici à quoi ressemble le fichier `.env` avec des champs masqués :

```sh
APITOOLKIT_REDACT_HEADERS="Content-Type, Authorization, HOST"
APITOOLKIT_REDACT_REQUEST_BODY="$.user.email, $.user.addresses"
APITOOLKIT_REDACT_RESPONSE_BODY="$.users[*].email, $.users[*].credit_card"
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Remarque</b></p>
  <ul>
    <li>La variable <code>APITOOLKIT_REDACT_HEADERS</code> attend une liste <b>d’en-têtes sous forme de chaînes, insensibles à la casse</b>.</li>
    <li>Les variables <code>APITOOLKIT_REDACT_REQUEST_BODY</code> et <code>APITOOLKIT_REDACT_RESPONSE_BODY</code> attendent une liste <b>de JSONPaths sous forme de chaînes</b>.</li>
    <li>La liste des éléments à masquer s’applique à toutes les requêtes et réponses des endpoints de votre serveur.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Signalement des erreurs

monoscope peut suivre et signaler les erreurs non gérées, les problèmes d’API et les anomalies de votre application. Le contexte backend est ainsi relié à chaque requête client en échec.

```=html
<section class="tab-group" data-tab-group="group2">
  <button class="tab-button" data-tab="tab1"> Signaler toutes les erreurs</button>
  <button class="tab-button" data-tab="tab2">Signaler des erreurs précises</button>
  <div id="tab1" class="tab-content">
Pour signaler toutes les erreurs et exceptions non capturées d’une requête web, appelez <code>reportError</code> depuis votre gestionnaire d’exceptions Laravel avec <code>error</code> et <code>request</code> :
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
Pour signaler manuellement des erreurs précises à différents endroits de votre application, appelez la méthode <code>reportError</code> de la classe <code>APIToolkitLaravel</code> avec <code>error</code> et <code>request</code> :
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
## Surveiller les requêtes sortantes

Les requêtes sortantes sont les appels d’API externes que fait votre API. Par défaut, monoscope surveille toutes les requêtes de votre application, et elles apparaissent sur la page [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Pour ne voir que les requêtes sortantes, ouvrez l’onglet **Outgoing** du [catalogue d’API](/docs/dashboard/dashboard-pages/api-catalog/). Chaque requête sortante renvoie vers la requête entrante qui l’a déclenchée.

Pour surveiller les requêtes HTTP sortantes de votre application, appelez la méthode `observeGuzzle` de la classe `APIToolkitLaravel` avec `$request` et un tableau `$options` :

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

Le tableau associatif `$options` accepte les champs facultatifs suivants :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `pathPattern` | La chaîne `url_path` pour les URL avec des paramètres de chemin. |
| `redactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `redactRequestBody` | Une liste de JSONPaths du body de la requête à masquer. |
| `redactResponseBody` | Une liste de JSONPaths du body de la réponse à masquer. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le middleware Laravel ne couvre que les requêtes HTTP. Les jobs en file (`php artisan queue:work`), les tâches planifiées (`App\Console\Kernel::schedule`), les superviseurs Horizon et les commandes Artisan restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Couvrez-les toujours en même temps que vos routes HTTP.

Utilisez directement l’API PHP d’OpenTelemetry. Branchez-vous sur les événements `Queue` de Laravel pour les jobs en file, ou enveloppez manuellement le corps du handler pour les tâches planifiées ou ponctuelles.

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

Pour les tâches planifiées (`Schedule::call(...)`) et les commandes Artisan, enveloppez le corps du handler dans `$tracer->spanBuilder('task.name')->startSpan()` et appelez `$span->end()` dans un `finally`. Pour les appels Artisan ponctuels, appelez aussi `Globals::tracerProvider()->shutdown()` avant de quitter pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-laravel" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Laravel
</a>
```
