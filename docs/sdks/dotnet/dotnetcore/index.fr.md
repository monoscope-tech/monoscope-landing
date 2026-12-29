---
sourceHash: c8702cc1f964f005f9a3af7518a2e8ffce542a7e
title: ".Net Core"
ogTitle: "Guide du SDK .Net Core"
---


{#Net-Core-SDK-Guide}
# Guide du SDK .Net Core

Ce guide explique comment ajouter OpenTelemetry à votre application .NET et installer le SDK monoscope. OpenTelemetry envoie les traces, les métriques et les logs. Le SDK ajoute le détail des requêtes et des réponses, le signalement des erreurs et la surveillance des requêtes sortantes.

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

{#OpenTelemetry-Setup}
## Configuration d’OpenTelemetry

OpenTelemetry envoie les traces, les métriques et les logs à monoscope. Ce guide utilise l’auto-instrumentation OpenTelemetry pour .NET.

{#Install-OpenTelemetry}
#### Installer OpenTelemetry

Lancez la commande suivante pour installer l’auto-instrumentation OpenTelemetry pour .NET :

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

Sous Windows, suivez la [configuration PowerShell](https://opentelemetry.io/docs/zero-code/net/#windows-powershell){target="\_blank" rel="noopener noreferrer"}.

{#OpenTelemetry-Configuration}
#### Configuration d’OpenTelemetry

Configurez l’instrumentation avec ces variables d’environnement :

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com" # Specifies the endpoint to send the traces to.
export OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES="APItoolkit.HTTPInstrumentation" # The ActivitySource of the monoscope SDK.
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
```

Compilez et lancez votre application. Les logs, les traces et les métriques apparaissent dans monoscope.

{#monoscope-SDK-Configuration}
## Configuration du SDK monoscope

Le middleware monoscope ajoute le détail de la requête et de la réponse à chaque span de requête. Il vous permet aussi de signaler des erreurs et de surveiller les requêtes sortantes.

{#Installation}
#### Installation

Lancez la commande ci-dessous pour installer le SDK :

```sh
dotnet add package ApiToolkit.Net
```

{#Configuration}
#### Configuration

Initialisez le client dans le point d’entrée de votre application (par exemple `Program.cs`) et enregistrez le middleware :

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

`Config` accepte ces champs optionnels :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `Debug` | Mettez `true` pour activer le mode debug. |
| `Tags` | Une liste de tags définis pour vos services (sert à regrouper et filtrer les données dans le dashboard). |
| `ServiceVersion` | Une chaîne qui définit la version de votre application (sert à approfondir le débogage dans le dashboard). |
| `RedactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie`, `proxy-authorization` et `x-api-key` sont toujours masqués. |
| `RedactRequestBody` | Une liste de JSONPath du body de la requête à masquer. |
| `RedactResponseBody` | Une liste de JSONPath du body de la réponse à masquer. |
| `ServiceName` | Définit le nom du service. |
| `CaptureRequestBody` | Mettez `true` pour capturer le body de la requête. |
| `CaptureResponseBody` | Mettez `true` pour capturer le body de la réponse. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <ul>
    <li>Ajoutez le middleware monoscope avant <code>UseEndpoints</code> et les autres middlewares.</li>
    <li>Remplacez <code>YOUR_API_KEY</code> par une clé d’API créée dans <b>Settings &gt; API Keys</b> dans monoscope.</li>
  </ul>
</div>
```

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les en-têtes <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code>, <code>proxy-authorization</code> et <code>x-api-key</code> sont toujours masqués, sur les requêtes, les réponses et les appels sortants, quelle que soit votre configuration. Les noms d’en-têtes sont comparés sans tenir compte de la casse.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs de monoscope, vous pouvez les marquer pour masquage (ces champs ne quitteront jamais vos serveurs).

Pour marquer un champ à masquer avec ce SDK, ajoutez à la variable `config` des arguments avec les chemins des champs à masquer. Trois arguments permettent de configurer ce qui est masqué :

1. `RedactHeaders` : une liste de clés d’en-têtes HTTP.
2. `RedactRequestBody` : une liste de JSONPath du body de la requête.
3. `RedactResponseBody` : une liste de JSONPath du body de la réponse.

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
| `$.user.addresses[*].zip` | Ici, monoscope remplace le champ `zip` de tous les objets de la liste `addresses` dans l’objet `user` par la chaîne `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | Ici, monoscope remplace tout l’objet `credit_card` dans l’objet `user` par la chaîne `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Pour en savoir plus sur JSONPath, consultez la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentation officielle</a> ou utilisez ce <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a> pour valider vos expressions JSONPath. </p>
  <p><b>Vous pouvez aussi utiliser notre <a href="/tools/json-redacter/">outil de masquage JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> pour prévisualiser les données finales envoyées par votre API à monoscope, une fois un objet JSON masqué</b>.</p>
</div>
<hr />
```

Voici un exemple de configuration avec des champs masqués :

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
  <p><i class="fa-regular fa-circle-info"></i> <b>Remarque</b></p>
  <ul>
    <li>Le champ de configuration <code>RedactHeaders</code> attend une liste d’<b>en-têtes sous forme de chaînes, sans distinction de casse</b>.</li>
    <li>Les champs de configuration <code>RedactRequestBody</code> et <code>RedactResponseBody</code> attendent une liste de <b>JSONPath sous forme de chaînes</b>.</li>
    <li>La liste des éléments à masquer s’applique à toutes les requêtes et réponses des endpoints de votre serveur.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Signalement des erreurs

monoscope détecte automatiquement les erreurs non gérées, les problèmes d’API et les anomalies, mais vous pouvez signaler et suivre des erreurs précises à différents endroits de votre application. Vous associez ainsi davantage de détails et de contexte de votre backend à chaque requête client en échec.

Pour signaler une erreur manuellement, appelez la méthode statique `Client.ReportError()` avec le `context` et l’exception :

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
## Surveiller les requêtes sortantes

Les requêtes sortantes sont les appels d’API externes que fait votre API. Par défaut, monoscope surveille toutes les requêtes que les utilisateurs font depuis votre application, et elles apparaissent toutes dans la page [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Pour ne voir que les requêtes sortantes, ouvrez l’onglet **Outgoing** du [catalogue d’API](/docs/dashboard/dashboard-pages/api-catalog/). Chaque requête sortante est liée à la requête entrante qui l’a déclenchée.

Pour surveiller les requêtes HTTP sortantes, utilisez le handler `APIToolkitObservingHandler()`. Voici un exemple de configuration des requêtes sortantes avec ce SDK, sur un endpoint d’exemple `/monitor-requests` qui envoie une requête GET asynchrone avec `HttpClient` vers l’URL d’un endpoint public d’exemple.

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

`client.APIToolkitObservingHandler` prend le `context` et un objet `ATOptions` optionnel avec ces champs :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `PathWildCard` | La chaîne `url_path` des URL avec paramètres de chemin. |
| `RedactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie`, `proxy-authorization` et `x-api-key` sont toujours masqués. |
| `RedactRequestBody` | Une liste de JSONPath du body de la requête à masquer. |
| `RedactResponseBody` | Une liste de JSONPath du body de la réponse à masquer. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée non HTTP (tâches en arrière-plan, workers, CLI)

Le middleware ASP.NET Core ne couvre que les requêtes HTTP. Les workers `IHostedService` / `BackgroundService`, les jobs Quartz / Hangfire, les consommateurs de channels et les hôtes console autonomes restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Couvrez-les toujours en plus de vos routes HTTP.

Créez un `ActivitySource` dédié et enveloppez chaque unité de travail dans `StartActivity`. Avec l’auto-instrumentation, ajoutez le nom de la source à `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES` sous forme de liste séparée par des virgules (par exemple `APItoolkit.HTTPInstrumentation,MyService.Worker`). Si vous configurez le SDK OpenTelemetry dans le code, enregistrez-la avec `AddSource` :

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

Pour les hôtes console à exécution unique (`Host.CreateApplicationBuilder` suivi d’un seul `RunAsync`), le cycle d’arrêt de l’hôte appelle `Dispose` sur le SDK OTel et vide les spans en attente. Si vous quittez via `Environment.Exit`, appelez d’abord `tracerProvider.ForceFlush()` et `Dispose()`, sinon vous perdrez les derniers spans.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-dotnet" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK .Net Core
</a>
```
