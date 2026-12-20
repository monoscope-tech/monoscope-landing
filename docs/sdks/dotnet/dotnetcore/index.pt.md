---
sourceHash: c8702cc1f964f005f9a3af7518a2e8ffce542a7e
title: .Net Core
ogTitle: Guia do SDK .Net Core
---

{#Net-Core-SDK-Guide}
# Guia do SDK .Net Core

Este guia mostra como adicionar o OpenTelemetry à sua aplicação .NET e instalar o SDK do monoscope. O OpenTelemetry envia traces, métricas e logs. O SDK adiciona os detalhes de requisição e resposta, o reporte de erros e o monitoramento de requisições de saída.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

Você precisa de um projeto no monoscope e da API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configure com seu agente de código

Seu agente de código pode adicionar a instrumentação para você. Instale as skills do monoscope e a CLI do monoscope:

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

Depois peça ao seu agente para instrumentar o projeto. No Claude Code, execute:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

A skill usa a CLI para adicionar o SDK e para confirmar que os eventos estão chegando. Para fazer a configuração manualmente, siga os passos abaixo. Para falar com uma pessoa, [mande um e-mail](mailto:hello@monoscope.tech).

{#OpenTelemetry-Setup}
## Configuração do OpenTelemetry

O OpenTelemetry envia traces, métricas e logs para o monoscope. Este guia usa a auto-instrumentação do OpenTelemetry para .NET.

{#Install-OpenTelemetry}
#### Instale o OpenTelemetry

Execute o comando a seguir para instalar a auto-instrumentação do OpenTelemetry para .NET:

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

No Windows, siga a [configuração via PowerShell](https://opentelemetry.io/docs/zero-code/net/#windows-powershell){target="\_blank" rel="noopener noreferrer"}.

{#OpenTelemetry-Configuration}
#### Configuração do OpenTelemetry

Configure a instrumentação com estas variáveis de ambiente:

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com" # Specifies the endpoint to send the traces to.
export OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES="APItoolkit.HTTPInstrumentation" # The ActivitySource of the monoscope SDK.
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
```

Compile e execute sua aplicação. Logs, traces e métricas aparecem no monoscope.

{#monoscope-SDK-Configuration}
## Configuração do SDK do monoscope

O middleware do monoscope adiciona os detalhes de requisição e resposta a cada span de requisição. Ele também permite reportar erros e monitorar requisições de saída.

{#Installation}
#### Instalação

Execute o comando abaixo para instalar o SDK:

```sh
dotnet add package ApiToolkit.Net
```

{#Configuration}
#### Configuração

Inicialize o cliente no ponto de entrada da sua aplicação (por exemplo, `Program.cs`) e registre o middleware:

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

`Config` aceita estes campos opcionais:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `Debug` | Defina como `true` para ativar o modo de depuração. |
| `Tags` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `ServiceVersion` | Uma string com a versão da sua aplicação (usada para depuração adicional no dashboard). |
| `RedactHeaders` | Uma lista de chaves de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie`, `proxy-authorization` e `x-api-key` são sempre mascarados. |
| `RedactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `RedactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `ServiceName` | Define o nome do serviço. |
| `CaptureRequestBody` | Defina como `true` para capturar o body da requisição. |
| `CaptureResponseBody` | Defina como `true` para capturar o body da resposta. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <ul>
    <li>Adicione o middleware do monoscope antes de <code>UseEndpoints</code> e dos outros middlewares.</li>
    <li>Substitua <code>YOUR_API_KEY</code> por uma API key de <b>Settings &gt; API Keys</b> no monoscope.</li>
  </ul>
</div>
```

{#Redacting-Sensitive-Data}
## Mascarando dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code>, <code>proxy-authorization</code> e <code>x-api-key</code> são sempre mascarados, nas requisições e respostas e nas chamadas de saída, seja qual for a sua configuração. Os nomes de headers são comparados sem diferenciar maiúsculas de minúsculas.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para marcar um campo para mascaramento com este SDK, passe argumentos adicionais na variável `config` com os caminhos dos campos que devem ser mascarados. Há três argumentos para configurar o que é mascarado:

1. `RedactHeaders`: uma lista de chaves de headers HTTP.
2. `RedactRequestBody`: uma lista de JSONPaths do body da requisição.
3. `RedactResponseBody`: uma lista de JSONPaths do body da resposta.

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

Exemplos de expressões JSONPath válidas seriam:

{class="docs-table"}
:::
| JSONPath | Descrição |
| -------- | ----------- |
| `$.user.addresses[*].zip` | Neste caso, o monoscope substitui o campo `zip` em todos os objetos da lista `addresses` dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | Neste caso, o monoscope substitui o objeto `credit_card` inteiro dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Para saber mais sobre JSONPaths, consulte a <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentação oficial</a> ou use este <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a> para validar suas expressões JSONPath. </p>
  <p><b>Você também pode usar nossa <a href="/tools/json-redacter/">ferramenta de mascaramento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver como ficarão os dados enviados da sua API para o monoscope depois de mascarar um objeto JSON</b>.</p>
</div>
<hr />
```

Veja um exemplo de como fica a configuração com campos mascarados:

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
  <p><i class="fa-regular fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>O campo de configuração <code>RedactHeaders</code> espera uma lista de <b>headers como strings, sem diferenciar maiúsculas de minúsculas</b>.</li>
    <li>Os campos de configuração <code>RedactRequestBody</code> e <code>RedactResponseBody</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar é aplicada a todas as requisições e respostas de endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

O monoscope detecta automaticamente erros não tratados, problemas de API e anomalias, mas você pode reportar e acompanhar erros específicos em diferentes partes da sua aplicação. Isso ajuda a associar mais detalhes e contexto do seu backend a qualquer requisição de cliente que falhar.

Para reportar um erro manualmente, chame o método estático `Client.ReportError()` com o `context` e a exceção:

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
## Monitorando requisições de saída

Requisições de saída são chamadas a APIs externas feitas pela sua API. Por padrão, o monoscope monitora todas as requisições que os usuários fazem a partir da sua aplicação, e todas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar requisições HTTP de saída, use o handler `APIToolkitObservingHandler()`. Veja um exemplo da configuração de requisições de saída com este SDK em um endpoint de exemplo `/monitor-requests`, que faz uma requisição GET assíncrona com `HttpClient` para a URL de um endpoint público de exemplo.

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

`client.APIToolkitObservingHandler` recebe o `context` e um objeto `ATOptions` opcional com estes campos:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `PathWildCard` | A string `url_path` para URLs com parâmetros de caminho. |
| `RedactHeaders` | Uma lista de chaves de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie`, `proxy-authorization` e `x-api-key` são sempre mascarados. |
| `RedactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `RedactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada não HTTP (jobs em segundo plano, workers, CLIs)

O middleware do ASP.NET Core cobre apenas requisições HTTP. Workers `IHostedService` / `BackgroundService`, jobs do Quartz / Hangfire, consumidores de channels e hosts de console independentes ficam invisíveis até que você envolva cada handler em um span. Sempre cubra esses pontos junto com as suas rotas HTTP.

Crie um `ActivitySource` dedicado e envolva cada unidade de trabalho em `StartActivity`. Com a auto-instrumentação, adicione o nome do source a `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES` como lista separada por vírgulas (por exemplo, `APItoolkit.HTTPInstrumentation,MyService.Worker`). Se você configura o SDK do OpenTelemetry no código, registre-o com `AddSource`:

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

Em hosts de console de execução única (`Host.CreateApplicationBuilder` seguido de um único `RunAsync`), o ciclo de encerramento do host chama `Dispose` no SDK do OTel e envia os spans pendentes. Se você sair via `Environment.Exit`, chame `tracerProvider.ForceFlush()` e `Dispose()` antes, ou vai perder os últimos spans.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-dotnet" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explore o SDK .Net Core
</a>
```
