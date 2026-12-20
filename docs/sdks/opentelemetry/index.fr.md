---
sourceHash: d4fe9cffb9f715de1c137280cd5a754ed8497797
title: OpenTelemetry (tout langage)
ogTitle: Guide d’intégration OpenTelemetry - Utilisez n’importe quel langage avec monoscope
---

{#OpenTelemetry-Integration-Guide}
# Guide d’intégration OpenTelemetry

Si votre langage ou framework n’a pas de [SDK monoscope natif](/docs/sdks/), vous pouvez l’intégrer directement avec OpenTelemetry. Tout langage doté d’un SDK OpenTelemetry (Rust, Ruby, Scala, C++, Swift et bien d’autres) peut envoyer des traces, des métriques et des logs à monoscope.

Votre langage a déjà un SDK natif ? Consultez nos guides pour [Node.js](/docs/sdks/nodejs/), [Python](/docs/sdks/python/), [Go](/docs/sdks/golang/), [PHP](/docs/sdks/php/), [Java](/docs/sdks/java/), [.NET](/docs/sdks/dotnet/) ou [Elixir](/docs/sdks/elixir/) pour des fonctionnalités d’intégration plus riches.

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

{#Configuration-Environment-Variables}
## Configuration (variables d’environnement)

Installez et initialisez d’abord un SDK OpenTelemetry et un exporteur OTLP. Ces variables d’environnement configurent les exporteurs qui les prennent en charge. Définissez-les dans votre shell, votre fichier `.env`, votre configuration Docker ou sur votre plateforme de déploiement :

```sh
# Specifies the endpoint URL for the OpenTelemetry collector.
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
# Specifies the name of the service.
OTEL_SERVICE_NAME="your-service-name"
# Adds your API KEY to the resource.
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
# Specifies the protocol to use for the OpenTelemetry exporter.
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
```

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p><b>Options pour la clé d’API :</b> l’attribut de ressource ci-dessus est l’option par défaut. Vous pouvez aussi envoyer la clé d’API dans un en-tête OTLP :<br>
  <code>OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"</code></p>
</div>
```

En HTTP/protobuf, utilisez `https://otel.monoscopehq.com` et `OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"`. Les variables d’endpoint HTTP propres à un signal nécessitent le chemin complet `/v1/traces`, `/v1/logs` ou `/v1/metrics`. Consultez la [configuration de l’exporteur](https://opentelemetry.io/docs/languages/sdk-configuration/otlp-exporter/).

{#Language-Examples}
## Exemples par langage

Voici des exemples minimaux pour des langages sans SDK monoscope natif. Chaque exemple initialise OpenTelemetry et le dirige vers monoscope.

```=html
<section class="tab-group" data-tab-group="lang">
  <button class="tab-button" data-tab="rust">Rust</button>
  <button class="tab-button" data-tab="ruby">Ruby</button>
  <button class="tab-button" data-tab="any">Tout langage</button>

  <div id="rust" class="tab-content">
    <h3>Rust</h3>
    <p>Installez les dépendances dans votre <code>Cargo.toml</code> :</p>
    <pre><code class="language-toml">[dependencies]
opentelemetry = "0.33"
opentelemetry_sdk = "0.33"
opentelemetry-otlp = { version = "0.33", features = ["grpc-tonic"] }
tokio = { version = "1", features = ["full"] }
tracing = "0.1"
tracing-opentelemetry = "0.34"
tracing-subscriber = "0.3"</code></pre>
    <p>Consultez <a href="https://crates.io/crates/opentelemetry" target="_blank" rel="noopener noreferrer">crates.io</a> pour les dernières versions compatibles. Initialisez le tracer (il lit automatiquement les variables d’environnement <code>OTEL_*</code>) :</p>
    <pre><code class="language-rust">use opentelemetry::global;
use opentelemetry::trace::TracerProvider as _;
use opentelemetry_sdk::{trace::SdkTracerProvider, Resource};
use tracing_opentelemetry::OpenTelemetryLayer;
use tracing_subscriber::layer::SubscriberExt;
use tracing_subscriber::util::SubscriberInitExt;

fn init_tracer() -> SdkTracerProvider {
    let exporter = opentelemetry_otlp::SpanExporter::builder()
        .with_tonic()
        .build()
        .expect("Failed to create OTLP exporter");

    let provider = SdkTracerProvider::builder()
        .with_resource(Resource::builder().build())
        .with_batch_exporter(exporter)
        .build();

    global::set_tracer_provider(provider.clone());

    tracing_subscriber::registry()
        .with(OpenTelemetryLayer::new(provider.tracer("my-service")))
        .init();

    provider
}

#[tokio::main]
async fn main() {
    let provider = init_tracer();
    let span = tracing::info_span!("application.start");
    {
        let _entered = span.enter();
        tracing::info!("Application started");
    }
    drop(span); // End the span before flushing.
    // Flush buffered spans before exit.
    provider.shutdown().expect("Failed to shut down tracer provider");
}</code></pre>
  </div>

  <div id="ruby" class="tab-content">
    <h3>Ruby</h3>
    <p>Installez les gems :</p>
    <pre><code class="language-bash">gem install opentelemetry-sdk opentelemetry-exporter-otlp opentelemetry-instrumentation-all</code></pre>
    <p>Ou ajoutez-les à votre <code>Gemfile</code> :</p>
    <pre><code class="language-ruby">gem 'opentelemetry-sdk'
gem 'opentelemetry-exporter-otlp'
gem 'opentelemetry-instrumentation-all'</code></pre>
    <p>La gem <code>opentelemetry-exporter-otlp</code> envoie l’OTLP uniquement en HTTP. Définissez <code>OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"</code> et <code>OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"</code> à la place des valeurs gRPC ci-dessus.</p>
    <p>Initialisez OpenTelemetry au démarrage de l’app, par exemple dans un initializer Rails :</p>
    <pre><code class="language-ruby">require 'opentelemetry/sdk'
require 'opentelemetry/exporter/otlp'
require 'opentelemetry/instrumentation/all'

# Reads OTEL_EXPORTER_OTLP_ENDPOINT, OTEL_SERVICE_NAME,
# OTEL_RESOURCE_ATTRIBUTES, and OTEL_EXPORTER_OTLP_PROTOCOL
# from environment variables automatically.
OpenTelemetry::SDK.configure do |c|
  c.use_all # Enables all available auto-instrumentation
end</code></pre>
  </div>

  <div id="any" class="tab-content">
    <h3>Tout langage</h3>
    <p>La démarche générale :</p>
    <ol>
      <li>Installez le SDK OpenTelemetry et l’exporteur OTLP de votre langage</li>
      <li>Définissez les quatre variables d’environnement listées ci-dessus</li>
      <li>Initialisez le SDK : la plupart des SDK lisent automatiquement les variables d’environnement <code>OTEL_*</code></li>
      <li>Lancez votre application</li>
    </ol>
    <p>Trouvez le SDK OpenTelemetry de votre langage sur <a href="https://opentelemetry.io/docs/languages/" target="_blank" rel="noopener noreferrer">opentelemetry.io/docs/languages</a>.</p>
    <p>Les langages dotés d’un SDK OpenTelemetry officiel incluent : C++, .NET, Erlang/Elixir, Go, Java, JavaScript, PHP, Python, Ruby, Rust, Swift, et d’autres.</p>
  </div>
</section>
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Quel que soit votre langage, l’instrumentation HTTP d’OpenTelemetry ne couvre que les requêtes HTTP entrantes. Les jobs en arrière-plan (Celery, BullMQ, Sidekiq, Oban, Hangfire, Asynq…), les tâches planifiées, les consommateurs de files et les scripts CLI restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. **Couvrez-les toujours en même temps que vos routes HTTP : sans cela, la moitié de votre travail en production n’est pas observée.**

{#Pattern-any-language}
### Démarche (tout langage)

1. Récupérez un `Tracer` depuis le `TracerProvider` global que vous avez déjà configuré pour le HTTP.
2. Autour de chaque handler hors HTTP, démarrez un span avec `kind = Consumer` (pour les handlers de files et de messages) ou `kind = Internal` (pour les tâches cron ou planifiées).
3. Définissez les [attributs des conventions sémantiques de messagerie](https://opentelemetry.io/docs/specs/semconv/messaging/) pour que le span s’affiche correctement dans les vues de files et de topologie.
4. Enregistrez les exceptions et définissez le statut avant la fin du span.
5. Pour les scripts ponctuels (CLI, points d’entrée de type Lambda, jobs batch), appelez explicitement `tracerProvider.shutdown()` (ou l’équivalent de flush de votre SDK) avant de quitter. Le `BatchSpanProcessor` par défaut met les spans en file et ne les transmet que sur minuterie : si le processus se termine vite, ils sont perdus sans avertissement.

{#Required-attributes}
### Attributs requis

{class="docs-table"}
:::
| Attribut | Valeur | Quand le définir |
| --------- | ----- | ----------- |
| `messaging.system` | `kafka`, `rabbitmq`, `redis`, `sqs`, `bullmq`, `celery`, `oban`, … | Handlers de files et de messages |
| `messaging.operation` | `process` (consommation + traitement) ou `receive` | Handlers de files et de messages |
| `messaging.destination.name` | Le nom de la file, du topic ou du canal | Handlers de files et de messages |
| `messaging.message.id` | ID du job ou du message fourni par le système | Quand il est disponible |
| `code.function` | Nom complet du handler | Tous les spans hors HTTP |
| `code.namespace` | Module ou paquet | Facultatif, utile pour filtrer |
:::

{#Examples}
### Exemples

```=html
<section class="tab-group" data-tab-group="lang-bg">
  <button class="tab-button" data-tab="bg-py">Python</button>
  <button class="tab-button" data-tab="bg-go">Go</button>
  <button class="tab-button" data-tab="bg-rs">Rust</button>
  <button class="tab-button" data-tab="bg-rb">Ruby</button>

  <div id="bg-py" class="tab-content">
    <p>Celery dispose d’une auto-instrumentation officielle : utilisez-la plutôt que d’écrire des spans manuels :</p>
    <pre><code class="language-bash">pip install opentelemetry-instrumentation-celery</code></pre>
    <pre><code class="language-python">from celery.signals import worker_process_init
from opentelemetry.instrumentation.celery import CeleryInstrumentor

@worker_process_init.connect(weak=False)
def init_celery_tracing(*args, **kwargs):
    CeleryInstrumentor().instrument()</code></pre>
    <p>Pour RQ, APScheduler, les threads bruts ou tout le reste, utilisez directement l’API du tracer :</p>
    <pre><code class="language-python">from opentelemetry import trace
from opentelemetry.trace.status import Status, StatusCode

tracer = trace.get_tracer("my-service-worker")

def process_email(payload: dict) -> None:
    with tracer.start_as_current_span(
        "email.send",
        attributes={
            "messaging.system": "rq",
            "messaging.operation": "process",
            "messaging.destination.name": "emails",
            "code.function": "process_email",
        },
    ) as span:
        try:
            send_email(payload)
        except Exception as exc:
            span.record_exception(exc)
            span.set_status(Status(StatusCode.ERROR))
            raise</code></pre>
  </div>

  <div id="bg-go" class="tab-content">
    <pre><code class="language-go">import (
    "context"
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/attribute"
    "go.opentelemetry.io/otel/codes"
    "go.opentelemetry.io/otel/trace"
    "github.com/hibiken/asynq"
)

var tracer = otel.Tracer("my-service-worker")

func ProcessEmail(ctx context.Context, t *asynq.Task) error {
    ctx, span := tracer.Start(ctx, "email.send",
        trace.WithSpanKind(trace.SpanKindConsumer),
        trace.WithAttributes(
            attribute.String("messaging.system", "asynq"),
            attribute.String("messaging.operation", "process"),
            attribute.String("messaging.destination.name", t.Type()),
            attribute.String("code.function", "ProcessEmail"),
        ))
    defer span.End()

    if err := sendEmail(ctx, t.Payload()); err != nil {
        span.RecordError(err)
        span.SetStatus(codes.Error, err.Error())
        return err
    }
    return nil
}</code></pre>
  </div>

  <div id="bg-rs" class="tab-content">
    <pre><code class="language-rust">use opentelemetry::{
    global, Context, KeyValue,
    trace::{FutureExt, SpanKind, Status, TraceContextExt, Tracer},
};

pub async fn process_email(payload: EmailJob) -> Result<(), Error> {
    let tracer = global::tracer("my-service-worker");
    let span = tracer
        .span_builder("email.send")
        .with_kind(SpanKind::Consumer)
        .with_attributes(vec![
            KeyValue::new("messaging.system", "redis"),
            KeyValue::new("messaging.operation", "process"),
            KeyValue::new("messaging.destination.name", "emails"),
            KeyValue::new("code.function", "process_email"),
        ])
        .start(&tracer);

    let context = Context::current_with_span(span);
    let result = send_email(payload).with_context(context.clone()).await;
    if let Err(ref error) = result {
        context.span().record_error(error);
        context.span().set_status(Status::error(error.to_string()));
    }
    context.span().end();
    result
}</code></pre>
  </div>

  <div id="bg-rb" class="tab-content">
    <p>Sidekiq dispose d’une auto-instrumentation officielle : utilisez-la plutôt que d’écrire des spans manuels :</p>
    <pre><code class="language-ruby">require 'opentelemetry/instrumentation/sidekiq'

OpenTelemetry::SDK.configure do |c|
  c.use 'OpenTelemetry::Instrumentation::Sidekiq'
end</code></pre>
    <p>Pour ActiveJob, les threads bruts ou tout le reste, utilisez directement l’API du tracer :</p>
    <pre><code class="language-ruby">def process_email(payload)
  tracer = OpenTelemetry.tracer_provider.tracer('my-service-worker')
  tracer.in_span('email.send', kind: :consumer, attributes: {
    'messaging.system' => 'sidekiq',
    'messaging.operation' => 'process',
    'messaging.destination.name' => 'emails',
    'code.function' => 'process_email',
  }) do |span|
    begin
      send_email(payload)
    rescue => e
      span.record_exception(e)
      span.status = OpenTelemetry::Trace::Status.error(e.message)
      raise
    end
  end
end</code></pre>
  </div>
</section>
```

{#Using-an-OTel-Collector-as-Proxy}
## Utiliser un OTel Collector comme proxy

Si vous préférez faire tourner un OpenTelemetry Collector local, par exemple pour mettre la télémétrie en tampon, regrouper les exports ou collecter depuis plusieurs services, vous pouvez le configurer comme proxy.

{#Collector-Configuration}
### Configuration du Collector

Créez un fichier `otel-collector-config.yaml` :

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:

exporters:
  # Collector versions before v0.144 call this exporter `otlp`.
  otlp_grpc:
    endpoint: "otel.monoscopehq.com:443"
    headers:
      x-api-key: "YOUR_API_KEY"

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp_grpc]
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp_grpc]
    logs:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp_grpc]
```

{#Docker-Compose-Setup}
### Configuration Docker Compose

```yaml
services:
  otel-collector:
    image: otel/opentelemetry-collector-contrib:latest
    command: ["--config=/etc/otel-collector-config.yaml"]
    volumes:
      - ./otel-collector-config.yaml:/etc/otel-collector-config.yaml
    ports:
      - "4317:4317"
      - "4318:4318"
```

Dirigez ensuite la variable `OTEL_EXPORTER_OTLP_ENDPOINT` de votre application vers `http://localhost:4317` au lieu de l’endpoint monoscope. Pour une configuration de collector plus complète basée sur Docker, avec les métriques des conteneurs et la collecte des logs, consultez le [guide d’intégration Docker](/docs/sdks/infrastructure/docker/).

{#Feature-Comparison-Native-SDK-vs-Direct-OpenTelemetry}
## Comparaison des fonctionnalités : SDK natif ou OpenTelemetry direct

{class="docs-table"}
:::
| Fonctionnalité | SDK natif | OTel direct |
| ------- | ---------- | ----------- |
| Traces, spans, métriques, logs | Oui | Oui |
| Capture des bodies de requête et de réponse | Oui | Non |
| Masquage automatique des champs | Oui | Non |
| Middleware de signalement des erreurs | Oui | Manuel |
| Détection des endpoints | Oui | Oui |
:::

Les SDK de framework proposent une capture des bodies et un masquage des champs optionnels. Les valeurs par défaut et les fonctions disponibles dépendent du paquet et de sa version. L’ancien client Phoenix utilise un chemin d’ingestion distinct. OpenTelemetry en direct vous donne tout de même une observabilité complète des traces, des métriques et des logs.

```=html
<hr>
```

{#Verification}
## Vérification

Une fois votre application configurée :

1. Démarrez votre application avec les variables d’environnement `OTEL_*` définies
2. Envoyez quelques requêtes à votre service
3. Ouvrez le [dashboard monoscope](https://app.monoscope.tech) et consultez **Explorer** : vos traces devraient apparaître en quelques secondes

Vous pouvez aussi utiliser **telemetrygen** pour vérifier votre configuration de façon indépendante. Consultez la [section Test rapide](/docs/onboarding/#check-that-events-arrive) du guide de prise en main.

```=html
<div class="callout">
  <i class="fa-solid fa-envelope"></i>
  <p>Vous voulez un SDK natif pour votre langage ? <a href="mailto:hello@monoscope.tech">Envoyez-nous un e-mail</a> : nous fixons les priorités selon la demande.</p>
</div>
```

{#Troubleshooting-and-Capture}
## Dépannage et capture

Un exporteur de traces n’exporte pas à lui seul les logs ni les métriques de l’application. Configurez chaque signal séparément. Si des données manquent, consultez le [dépannage de l’intégration](/docs/sdks/troubleshooting/). Pour les payloads optionnels et l’identité, consultez [capture des données et identité](/docs/sdks/data-capture/).

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.
