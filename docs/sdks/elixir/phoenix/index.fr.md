---
sourceHash: b6b169b4a4a2e4b54a37508c3b469dbe9a349384
title: "Phoenix"
ogTitle: "Guide du SDK Phoenix"
---


{#Phoenix-SDK-Guide}
# Guide du SDK Phoenix

Le **SDK Phoenix** de monoscope est un Plug qui enregistre les requêtes entrantes et les envoie à monoscope. Ce guide explique comment l’installer et le configurer.

```=html
<hr>
```

{#Choose-the-Integration-Path}
## Choisir le mode d’intégration

Le Plug `apitoolkit_phoenix` ci-dessous utilise l’ancien client d’ingestion des requêtes. Il capture les bodies de requête et de réponse, et sa configuration diffère de celle d’un exporter OpenTelemetry. Les options de capture des bodies des SDK des autres langages ne s’appliquent pas à ce Plug.

Pour une nouvelle intégration OpenTelemetry, utilisez [OpentelemetryPhoenix](https://hexdocs.pm/opentelemetry_phoenix/readme.html) avec l’instrumentation Bandit ou Cowboy adaptée. Initialisez son handler avant le démarrage du superviseur de l’application. Configurez l’exporter OTLP en suivant le [guide OpenTelemetry](/docs/sdks/opentelemetry/).

L’instrumentation Phoenix officielle nécessite `Plug.Telemetry` dans l’endpoint. Consultez son guide d’installation pour les options d’adaptateur et la couverture complète du cycle de vie des requêtes.

Avec l’ancien Plug, vérifiez le masquage des payloads avant d’envoyer du trafic réel. Si l’intégration doit exclure les bodies, utilisez la voie OpenTelemetry.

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

Ajoutez `apitoolkit_phoenix` aux dépendances de votre fichier `mix.exs` :

```elixir
def deps do
  [
    {:apitoolkit_phoenix, "~> 0.1.2"}
  ]
end
```

Lancez ensuite `mix deps.get` pour l’installer. Les versions publiées sont listées sur le [package Hex](https://hex.pm/packages/apitoolkit_phoenix). Une version présente dans le code source du dépôt n’est pas forcément disponible sur Hex.

{#Configuration}
## Configuration

Importez le Plug `ApitoolkitPhoenix` dans votre fichier `router.ex` et ajoutez-le à votre pipeline :

```elixir
defmodule HelloWeb.Router do
  use HelloWeb, :router
  use Plug.ErrorHandler
  import ApitoolkitPhoenix

  pipeline :api do
    plug :accepts, ["json"]
    plug ApitoolkitPhoenix,
      config: %{
        api_key: "YOUR_API_KEY",
        debug: false,
        redact_headers: ["authorization", "cookie", "set-cookie", "proxy-authorization", "x-api-key"],
      }
    # Other plugs...
  end
end
```

Seul `api_key` est obligatoire. Ces champs sont optionnels :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `debug` | Mettez `true` pour activer le mode debug. |
| `redact_headers` | Une liste de clés d’en-têtes HTTP à masquer. Dans la version publiée `0.1.2`, seul `cookie` est masqué automatiquement. |
| `redact_request_body` | Une liste de JSONPath du body de la requête à masquer. |
| `redact_response_body` | Une liste de JSONPath du body de la réponse à masquer. |
| `root_url` | L’URL de l’API monoscope. Par défaut `https://app.apitoolkit.io`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Remplacez <code>YOUR_API_KEY</code> par une clé d’API créée dans <b>Settings &gt; API Keys</b> dans monoscope.</p>
</div>
```

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Le package publié <code>0.1.2</code> masque automatiquement <code>cookie</code>. Ajoutez explicitement <code>authorization</code>, <code>set-cookie</code>, <code>proxy-authorization</code> et les clés de votre application. Les valeurs par défaut du code source plus récent ne sont pas garanties pour le package publié.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs de monoscope, vous pouvez les marquer pour masquage (ces champs ne quitteront jamais vos serveurs).

Pour marquer un champ à masquer avec ce SDK, ajoutez à la clé `config` des arguments avec les chemins des champs à masquer. Trois arguments permettent de configurer ce qui est masqué :

1. `redact_headers` : une liste de clés d’en-têtes HTTP.
2. `redact_request_body` : une liste de JSONPath du body de la requête.
3. `redact_response_body` : une liste de JSONPath du body de la réponse.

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

```elixir
defmodule HelloWeb.Router do
  use HelloWeb, :router
  use Plug.ErrorHandler
  import ApitoolkitPhoenix

  pipeline :api do
    plug :accepts, ["json"]
    # Other plugs
    plug ApitoolkitPhoenix,
      config: %{
        api_key: "YOUR_API_KEY",
        redact_headers: ["authorization", "cookie", "set-cookie", "proxy-authorization", "x-api-key"],
        redact_request_body: ["$.user.email", "$.user.addresses"],
        redact_response_body: ["$.users[*].email", "$.users[*].credit_card"]
      }
  end
end
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Remarque</b></p>
  <ul>
    <li>Le champ de configuration <code>redact_headers</code> attend une liste d’<b>en-têtes sous forme de chaînes, sans distinction de casse</b>.</li>
    <li>Les champs de configuration <code>redact_request_body</code> et <code>redact_response_body</code> attendent une liste de <b>JSONPath sous forme de chaînes</b>.</li>
    <li>La liste des éléments à masquer s’applique à toutes les requêtes et réponses des endpoints de votre serveur.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Signalement des erreurs

Avec monoscope, vous pouvez suivre et signaler les erreurs non gérées ou non interceptées, les problèmes d’API et les anomalies à différents endroits de votre application. Vous associez ainsi davantage de détails et de contexte de votre backend à chaque requête client en échec.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Signaler toutes les erreurs</button>
  <button class="tab-button" data-tab="tab2">Signaler des erreurs précises</button>
  <div id="tab1" class="tab-content">
Pour signaler toutes les erreurs non interceptées, appelez `report_error()` avec le `conn` et l’erreur dans votre fonction `handle_errors` :
```

```elixir
@impl Plug.ErrorHandler
def handle_errors(conn, err) do
  conn = report_error(conn, err)
  json(conn, %{message: "Something went wrong!"})
end
```

```=html
  </div>
  <div id="tab2" class="tab-content">
Pour signaler une erreur précise, appelez `report_error()` dans un controller avec le `conn`, l’erreur et `__STACKTRACE__`. La fonction renvoie le `conn` mis à jour, à utiliser pour la suite :
```

```elixir
defmodule HelloWeb.PageController do
  use HelloWeb, :controller
  import ApitoolkitPhoenix

  def home(conn, _params) do
    conn =
      try do
        raise("Oops, something went wrong!")
      rescue
        err ->
          # Report the error to monoscope
          report_error(conn, err, __STACKTRACE__)
      end

    json(conn, %{message: "Hello, world!"})
  end
end
```

```=html
  </div>
</section>
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée non HTTP (tâches en arrière-plan, workers, CLI)

Le plug Phoenix ne couvre que les requêtes HTTP. Les workers Oban, les pipelines Broadway, les pollers GenServer et les tâches Mix restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Couvrez-les toujours en plus de vos routes HTTP.

Les exemples ci-dessous utilisent OpenTelemetry, pas le SDK Phoenix. Ajoutez les dépendances `opentelemetry` et `opentelemetry_exporter`, puis pointez l’exporter vers monoscope :

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="my-service"
```

Pour **Oban**, utilisez l’auto-instrumentation officielle : chaque job reçoit automatiquement un span.

```elixir
# mix.exs
{:opentelemetry_oban, "~> 1.1"}

# application.ex — in start/2 before children:
OpentelemetryOban.setup()
```

Pour **Broadway**, les **pollers GenServer** et les **tâches Mix**, enveloppez chaque handler avec `OpenTelemetry.Tracer` :

```elixir
require OpenTelemetry.Tracer, as: Tracer

def process_email(payload) do
  Tracer.with_span "email.send", %{
    kind: :consumer,
    attributes: [
      {"messaging.system", "broadway"},
      {"messaging.operation", "process"},
      {"messaging.destination.name", "emails"},
      {"code.function", "MyApp.Worker.process_email"}
    ]
  } do
    try do
      send_email(payload)
    rescue
      e ->
        Tracer.record_exception(e, __STACKTRACE__)
        Tracer.set_status(:error, Exception.message(e))
        reraise e, __STACKTRACE__
    end
  end
end
```

Pour les tâches Mix et les autres processus à exécution unique, appelez `:opentelemetry.get_tracer_provider() |> :otel_tracer_provider.force_flush()` avant de quitter pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-phoenix" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Phoenix
</a>
```
