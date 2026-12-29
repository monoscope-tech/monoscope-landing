---
sourceHash: 54be0848edeef8879000e1757b0e6dece1705389
title: Slim
ogTitle: Guia do SDK para Slim
---

{#Slim-SDK-Guide}
# Guia do SDK para Slim

O middleware do monoscope para Slim monitora as requisições HTTP da sua aplicação Slim. Ele usa o OpenTelemetry para criar um span para cada requisição, com os bodies da requisição e da resposta, os headers e o código de status. Ele também pode monitorar requisições de saída e reportar erros.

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

Instale o SDK para Slim e os pacotes do OpenTelemetry:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-slim \
    open-telemetry/opentelemetry-auto-psr18 \
    apitoolkit/apitoolkit-slim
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

Crie uma instância da classe `APIToolkitMiddleware` e adicione-a à sua aplicação Slim, por exemplo em `app/middleware.php`. O middleware cria um span para cada requisição. O span guarda os headers, os bodies da requisição e da resposta, a rota correspondente e mais.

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
### Opções de configuração do middleware

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `debug` | Defina como `true` para ativar o modo de debug. |
| `tags` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `serviceVersion` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `redactHeaders` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `redactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `captureRequestBody` | Defina como `true` para capturar o body da requisição. Padrão `false`. |
| `captureResponseBody` | Defina como `true` para capturar o body da resposta. Padrão `false`. |
:::

{#Redacting-Sensitive-Data}
## Mascaramento de dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> e <code>proxy-authorization</code> são sempre mascarados, em requisições e respostas e em chamadas de saída, seja qual for a sua configuração. Os nomes de headers são comparados sem diferenciar maiúsculas de minúsculas.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para mascarar campos, passe estas chaves no array de configuração do middleware:

1. `redactHeaders`: uma lista de nomes de headers HTTP.
2. `redactRequestBody`: uma lista de JSONPaths do body da requisição.
3. `redactResponseBody`: uma lista de JSONPaths do body da resposta.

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

Veja como fica a configuração com campos mascarados:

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
  <p><i class="fa-regular fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>A variável <code>redactHeaders</code> espera uma lista de <b>nomes de headers como strings</b>, sem diferenciar maiúsculas de minúsculas.</li>
    <li>As variáveis <code>redactRequestBody</code> e <code>redactResponseBody</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar vale para todas as requisições e respostas de todos os endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

O monoscope rastreia e reporta erros não tratados, problemas de API e anomalias na sua aplicação. Isso liga o contexto do backend a cada requisição de cliente que falha.

Para reportar manualmente erros específicos em diferentes partes da sua aplicação, chame o método `reportError` da classe `APIToolkitSlim` com o `error` e a `request`:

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
## Monitoramento de requisições de saída

Requisições de saída são as chamadas a APIs externas que a sua API faz. Por padrão, o monoscope monitora todas as requisições que a sua aplicação faz, e elas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar as requisições HTTP de saída da sua aplicação, chame o método `observeGuzzle` da classe `APIToolkitSlim` com o `$request` e um array `$options`:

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

O middleware do Slim cobre apenas requisições HTTP. CLIs PHP independentes, scripts disparados por cron e qualquer consumidor de fila (Redis, RabbitMQ, próprio) ficam invisíveis até que você envolva cada handler em um span. Cubra sempre esses pontos junto com as rotas HTTP.

Use a API PHP do OpenTelemetry diretamente no handler do consumidor ou da CLI. Com um span pai ativo, a auto-instrumentação captura automaticamente as chamadas HTTP e de banco de dados que vêm depois.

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

Em scripts de CLI de execução única, chame `Globals::tracerProvider()->shutdown()` antes de sair, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-slim" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Slim
</a>
```
