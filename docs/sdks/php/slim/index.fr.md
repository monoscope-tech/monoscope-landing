---
sourceHash: 54be0848edeef8879000e1757b0e6dece1705389
title: Slim
ogTitle: Guide du SDK Slim
---

{#Slim-SDK-Guide}
# Guide du SDK Slim

Le middleware Slim de monoscope surveille les requêtes HTTP de votre application Slim. Il s’appuie sur OpenTelemetry pour créer un span pour chaque requête, avec les bodies de la requête et de la réponse, les en-têtes et le code de statut. Il peut aussi surveiller les requêtes sortantes et signaler les erreurs.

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

Installez le SDK Slim et les paquets OpenTelemetry :

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-slim \
    open-telemetry/opentelemetry-auto-psr18 \
    apitoolkit/apitoolkit-slim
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

Créez une instance de la classe `APIToolkitMiddleware` et ajoutez-la à votre app Slim, par exemple dans `app/middleware.php`. Le middleware crée un span pour chaque requête. Ce span contient les en-têtes, les bodies de la requête et de la réponse, la route correspondante et plus encore.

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
### Options de configuration du middleware

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `debug` | Mettez `true` pour activer le mode debug. |
| `tags` | Une liste de tags définis pour vos services (pour grouper et filtrer les données dans le dashboard). |
| `serviceVersion` | La version de votre application, sous forme de chaîne (pour aller plus loin dans le débogage depuis le dashboard). |
| `redactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `redactRequestBody` | Une liste de JSONPaths du body de la requête à masquer. |
| `redactResponseBody` | Une liste de JSONPaths du body de la réponse à masquer. |
| `captureRequestBody` | Mettez `true` pour capturer le body de la requête. `false` par défaut. |
| `captureResponseBody` | Mettez `true` pour capturer le body de la réponse. `false` par défaut. |
:::

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les en-têtes <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> et <code>proxy-authorization</code> sont toujours masqués, sur les requêtes, les réponses et les appels sortants, quelle que soit votre configuration. Les noms d’en-têtes sont comparés sans tenir compte de la casse.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs monoscope, vous pouvez les marquer pour masquage (ils ne quittent alors jamais vos serveurs).

Pour masquer des champs, passez ces clés dans le tableau de configuration du middleware :

1. `redactHeaders` : une liste de clés d’en-têtes HTTP.
2. `redactRequestBody` : une liste de JSONPaths du body de la requête.
3. `redactResponseBody` : une liste de JSONPaths du body de la réponse.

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

Voici à quoi ressemble la configuration avec des champs masqués :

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
  <p><i class="fa-regular fa-circle-info"></i> <b>Remarque</b></p>
  <ul>
    <li>La variable <code>redactHeaders</code> attend une liste <b>d’en-têtes sous forme de chaînes, insensibles à la casse</b>.</li>
    <li>Les variables <code>redactRequestBody</code> et <code>redactResponseBody</code> attendent une liste <b>de JSONPaths sous forme de chaînes</b>.</li>
    <li>La liste des éléments à masquer s’applique à toutes les requêtes et réponses des endpoints de votre serveur.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Signalement des erreurs

monoscope peut suivre et signaler les erreurs non gérées, les problèmes d’API et les anomalies de votre application. Le contexte backend est ainsi relié à chaque requête client en échec.

Pour signaler manuellement des erreurs précises à différents endroits de votre application, appelez la méthode `reportError` de la classe `APIToolkitSlim` avec `error` et `request` :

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
## Surveiller les requêtes sortantes

Les requêtes sortantes sont les appels d’API externes que fait votre API. Par défaut, monoscope surveille toutes les requêtes de votre application, et elles apparaissent sur la page [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Pour ne voir que les requêtes sortantes, ouvrez l’onglet **Outgoing** du [catalogue d’API](/docs/dashboard/dashboard-pages/api-catalog/). Chaque requête sortante renvoie vers la requête entrante qui l’a déclenchée.

Pour surveiller les requêtes HTTP sortantes de votre application, appelez la méthode `observeGuzzle` de la classe `APIToolkitSlim` avec `$request` et un tableau `$options` :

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

Le middleware Slim ne couvre que les requêtes HTTP. Les CLI PHP autonomes, les scripts lancés par cron et tout consommateur de file (Redis, RabbitMQ, personnalisé) restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Couvrez-les toujours en même temps que vos routes HTTP.

Utilisez directement l’API PHP d’OpenTelemetry dans le handler du consommateur ou de la CLI. Une fois un span parent actif, l’auto-instrumentation capte automatiquement les appels HTTP et base de données en aval.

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

Pour les scripts CLI ponctuels, appelez `Globals::tracerProvider()->shutdown()` avant de quitter pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-slim" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Slim
</a>
```
