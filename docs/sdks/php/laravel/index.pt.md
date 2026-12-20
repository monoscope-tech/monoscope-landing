---
sourceHash: 3960713063c7350d61bf3a6de28267854725449b
title: Laravel
ogTitle: Guia do SDK para Laravel
---

{#Laravel-SDK-Guide}
# Guia do SDK para Laravel

O middleware do monoscope para Laravel monitora as requisições HTTP da sua aplicação Laravel. Ele usa o OpenTelemetry para criar um span para cada requisição, com os bodies da requisição e da resposta, os headers e o código de status. Ele também pode monitorar requisições de saída e reportar erros.

Para começar, instale o SDK e os pacotes PHP do OpenTelemetry e depois configure o exportador.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

Você precisa de um projeto no monoscope e da chave de API dele. Se ainda não tiver, siga o guia [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configure com o seu agente de código

O seu agente de código pode adicionar a instrumentação por você. Instale as skills do monoscope e a CLI do monoscope:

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

Depois, peça ao agente para instrumentar o projeto. No Claude Code, rode:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

A skill usa a CLI para adicionar o SDK e confirmar que os eventos estão chegando. Para fazer a configuração manualmente, siga os passos abaixo. Se preferir a ajuda de uma pessoa, [mande um e-mail](mailto:hello@monoscope.tech).

{#Installation}
## Instalação

Instale o SDK para Laravel e os pacotes do OpenTelemetry:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    apitoolkit/apitoolkit-laravel
```

{#Set-Up-OpenTelemetry}
## Configure o OpenTelemetry

O OpenTelemetry envia os seus traces, métricas e logs ao monoscope. Primeiro, instale a extensão PHP do OpenTelemetry:
```sh
pecl install opentelemetry
```

Depois, adicione-a ao seu arquivo `php.ini`:

```ini
[opentelemetry]
extension=opentelemetry.so
```

Em seguida, configure as seguintes variáveis de ambiente:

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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Substitua <code>YOUR_API_KEY</code> por uma chave de API de <b>Settings &gt; API Keys</b> no monoscope.</p>
</div>
```

{#Set-Up-the-Middleware}
## Configure o middleware

O middleware cria um span para cada requisição. O span guarda os headers, os bodies da requisição e da resposta, a rota correspondente e mais.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Middleware (global)</button>
  <button class="tab-button" data-tab="tab2">Middleware (rotas específicas)</button>
  <div id="tab1" class="tab-content">
    Registre o middleware em `app/Http/Kernel.php`, em um grupo de middlewares (por exemplo, `api`) ou na raiz:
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
    Para monitorar só rotas específicas, registre o middleware como route middleware:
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

Depois, adicione o middleware `monoscope` às suas rotas:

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
## Opções de configuração do middleware

Configure o middleware com estas variáveis de ambiente. Valores de lista são separados por vírgula.

```ini
APITOOLKIT_REDACT_HEADERS=x-api-key,x-internal-token
APITOOLKIT_REDACT_REQUEST_BODY=$.password,$.payment.card_number
APITOOLKIT_REDACT_RESPONSE_BODY=$.access_token
APITOOLKIT_CAPTURE_REQUEST_BODY=false
APITOOLKIT_CAPTURE_RESPONSE_BODY=false
```

O middleware lê a configuração `apitoolkit` do Laravel. Depois de mudar esses valores em um deploy que faz cache da configuração, recrie o cache:

```sh
php artisan config:cache
```

Reinicie os workers de longa duração da aplicação depois de mudar a configuração deles.

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `APITOOLKIT_DEBUG` | Defina como `true` para ativar o modo de debug. |
| `APITOOLKIT_SERVICE_NAME` | O nome do seu serviço. |
| `APITOOLKIT_TAGS` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `APITOOLKIT_SERVICE_VERSION` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `APITOOLKIT_REDACT_HEADERS` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `APITOOLKIT_REDACT_REQUEST_BODY` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `APITOOLKIT_REDACT_RESPONSE_BODY` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `APITOOLKIT_CAPTURE_REQUEST_BODY` | Defina como `true` para capturar o body da requisição. Padrão `false`. |
| `APITOOLKIT_CAPTURE_RESPONSE_BODY` | Defina como `true` para capturar o body da resposta. Padrão `false`. |
:::

{#Redacting-Sensitive-Data}
## Mascaramento de dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> e <code>proxy-authorization</code> são sempre mascarados, em requisições e respostas e em chamadas de saída, seja qual for a sua configuração. Os nomes de headers são comparados sem diferenciar maiúsculas de minúsculas.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para mascarar campos, adicione estas variáveis de ambiente ao seu arquivo `.env`:

1. `APITOOLKIT_REDACT_HEADERS`: uma lista de nomes de headers HTTP.
2. `APITOOLKIT_REDACT_REQUEST_BODY`: uma lista de JSONPaths do body da requisição.
3. `APITOOLKIT_REDACT_RESPONSE_BODY`: uma lista de JSONPaths do body da resposta.

```=html
<hr />
```

JSONPath é uma linguagem de consulta usada para selecionar e extrair dados de arquivos JSON. Por exemplo, dado o seguinte objeto JSON de exemplo com dados de usuário:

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

Exemplos de expressões JSONPath válidas:

{class="docs-table"}
:::
| JSONPath | Descrição |
| -------- | ----------- |
| `$.user.addresses[*].zip` | O monoscope substitui o campo `zip` em todos os objetos da lista `addresses` dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | O monoscope substitui o objeto `credit_card` inteiro dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Para saber mais sobre JSONPaths, consulte a <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentação oficial</a> ou use este <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a> para validar as suas expressões JSONPath. </p>
  <p><b>Você também pode usar a nossa <a href="/tools/json-redacter/">ferramenta de mascaramento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver como ficam os dados finais enviados da sua API ao monoscope depois de mascarar qualquer objeto JSON</b>.</p>
</div>
<hr />
```

Veja um exemplo de como fica o arquivo `.env` com campos mascarados:

```sh
APITOOLKIT_REDACT_HEADERS="Content-Type, Authorization, HOST"
APITOOLKIT_REDACT_REQUEST_BODY="$.user.email, $.user.addresses"
APITOOLKIT_REDACT_RESPONSE_BODY="$.users[*].email, $.users[*].credit_card"
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>A variável <code>APITOOLKIT_REDACT_HEADERS</code> espera uma lista de <b>nomes de headers como strings</b>, sem diferenciar maiúsculas de minúsculas.</li>
    <li>As variáveis <code>APITOOLKIT_REDACT_REQUEST_BODY</code> e <code>APITOOLKIT_REDACT_RESPONSE_BODY</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar vale para todas as requisições e respostas de todos os endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

O monoscope rastreia e reporta erros não tratados, problemas de API e anomalias na sua aplicação. Isso liga o contexto do backend a cada requisição de cliente que falha.

```=html
<section class="tab-group" data-tab-group="group2">
  <button class="tab-button" data-tab="tab1"> Reportar todos os erros</button>
  <button class="tab-button" data-tab="tab2">Reportar erros específicos</button>
  <div id="tab1" class="tab-content">
Para reportar todos os erros e exceções não capturados de uma requisição web, chame <code>reportError</code> no exception handler do Laravel com o <code>error</code> e a <code>request</code>:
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
Para reportar manualmente erros específicos em diferentes partes da sua aplicação, chame o método <code>reportError</code> da classe <code>APIToolkitLaravel</code> com o <code>error</code> e a <code>request</code>:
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
## Monitoramento de requisições de saída

Requisições de saída são as chamadas a APIs externas que a sua API faz. Por padrão, o monoscope monitora todas as requisições que a sua aplicação faz, e elas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar as requisições HTTP de saída da sua aplicação, chame o método `observeGuzzle` da classe `APIToolkitLaravel` com o `$request` e um array `$options`:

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

O array associativo `$options` aceita os seguintes campos opcionais:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `pathPattern` | A string `url_path` para URLs com parâmetros de caminho. |
| `redactHeaders` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `redactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

O middleware do Laravel cobre apenas requisições HTTP. Jobs em fila (`php artisan queue:work`), tarefas agendadas (`App\Console\Kernel::schedule`), supervisores do Horizon e comandos Artisan ficam invisíveis até que você envolva cada handler em um span. Cubra sempre esses pontos junto com as rotas HTTP.

Use diretamente a API PHP do OpenTelemetry. Conecte-se aos eventos de `Queue` do Laravel para jobs em fila, ou envolva manualmente o corpo do handler para trabalhos agendados ou de execução única.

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

Para tarefas agendadas (`Schedule::call(...)`) e comandos Artisan, envolva o corpo do handler em `$tracer->spanBuilder('task.name')->startSpan()` e chame `$span->end()` em um `finally`. Em execuções únicas do Artisan, chame também `Globals::tracerProvider()->shutdown()` antes de sair, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-laravel" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Laravel
</a>
```
