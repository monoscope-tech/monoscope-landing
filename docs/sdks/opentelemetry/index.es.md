---
sourceHash: d4fe9cffb9f715de1c137280cd5a754ed8497797
title: OpenTelemetry (cualquier lenguaje)
ogTitle: Guía de integración con OpenTelemetry - Usa cualquier lenguaje con monoscope
---

{#OpenTelemetry-Integration-Guide}
# Guía de integración con OpenTelemetry

Si tu lenguaje o framework no tiene un [SDK nativo de monoscope](/docs/sdks/), puedes integrarlo directamente con OpenTelemetry. Cualquier lenguaje con un SDK de OpenTelemetry (Rust, Ruby, Scala, C++, Swift y muchos más) puede enviar traces, métricas y logs a monoscope.

¿Ya usas un lenguaje con SDK nativo? Consulta nuestras guías de [Node.js](/docs/sdks/nodejs/), [Python](/docs/sdks/python/), [Go](/docs/sdks/golang/), [PHP](/docs/sdks/php/), [Java](/docs/sdks/java/), [.NET](/docs/sdks/dotnet/) o [Elixir](/docs/sdks/elixir/) para tener más funciones de integración.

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

{#Configuration-Environment-Variables}
## Configuración (variables de entorno)

Primero instala e inicializa un SDK de OpenTelemetry y un exporter OTLP. Estas variables de entorno configuran los exporters que las admiten. Defínelas en tu shell, tu archivo `.env`, tu configuración de Docker o tu plataforma de deploy:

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
  <p><b>Opciones para la API key:</b> el atributo de recurso de arriba es la opción predeterminada. También puedes enviar la API key como header OTLP:<br>
  <code>OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"</code></p>
</div>
```

Para HTTP/protobuf, usa `https://otel.monoscopehq.com` y `OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"`. Las variables de endpoint HTTP específicas de cada señal necesitan la ruta completa `/v1/traces`, `/v1/logs` o `/v1/metrics`. Consulta la [configuración del exporter](https://opentelemetry.io/docs/languages/sdk-configuration/otlp-exporter/).

{#Language-Examples}
## Ejemplos por lenguaje

Estos son ejemplos mínimos para lenguajes sin SDK nativo de monoscope. Cada ejemplo inicializa OpenTelemetry y lo apunta a monoscope.

```=html
<section class="tab-group" data-tab-group="lang">
  <button class="tab-button" data-tab="rust">Rust</button>
  <button class="tab-button" data-tab="ruby">Ruby</button>
  <button class="tab-button" data-tab="any">Cualquier lenguaje</button>

  <div id="rust" class="tab-content">
    <h3>Rust</h3>
    <p>Instala las dependencias en tu <code>Cargo.toml</code>:</p>
    <pre><code class="language-toml">[dependencies]
opentelemetry = "0.33"
opentelemetry_sdk = "0.33"
opentelemetry-otlp = { version = "0.33", features = ["grpc-tonic"] }
tokio = { version = "1", features = ["full"] }
tracing = "0.1"
tracing-opentelemetry = "0.34"
tracing-subscriber = "0.3"</code></pre>
    <p>Consulta <a href="https://crates.io/crates/opentelemetry" target="_blank" rel="noopener noreferrer">crates.io</a> para ver las últimas versiones compatibles. Inicializa el tracer (lee automáticamente las variables de entorno <code>OTEL_*</code>):</p>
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
    <p>Instala las gems:</p>
    <pre><code class="language-bash">gem install opentelemetry-sdk opentelemetry-exporter-otlp opentelemetry-instrumentation-all</code></pre>
    <p>O agrégalas a tu <code>Gemfile</code>:</p>
    <pre><code class="language-ruby">gem 'opentelemetry-sdk'
gem 'opentelemetry-exporter-otlp'
gem 'opentelemetry-instrumentation-all'</code></pre>
    <p>La gem <code>opentelemetry-exporter-otlp</code> solo envía OTLP sobre HTTP. Define <code>OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"</code> y <code>OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"</code> en lugar de los valores de gRPC de arriba.</p>
    <p>Inicializa OpenTelemetry al arrancar la app, por ejemplo en un initializer de Rails:</p>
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
    <h3>Cualquier lenguaje</h3>
    <p>El patrón general es:</p>
    <ol>
      <li>Instala el SDK de OpenTelemetry y el exporter OTLP de tu lenguaje</li>
      <li>Define las cuatro variables de entorno de arriba</li>
      <li>Inicializa el SDK: la mayoría de los SDK leen solos las variables de entorno <code>OTEL_*</code></li>
      <li>Ejecuta tu aplicación</li>
    </ol>
    <p>Encuentra el SDK de OpenTelemetry de tu lenguaje en <a href="https://opentelemetry.io/docs/languages/" target="_blank" rel="noopener noreferrer">opentelemetry.io/docs/languages</a>.</p>
    <p>Entre los lenguajes con SDK oficial de OpenTelemetry están: C++, .NET, Erlang/Elixir, Go, Java, JavaScript, PHP, Python, Ruby, Rust, Swift y más.</p>
  </div>
</section>
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

Uses el lenguaje que uses, la instrumentación HTTP de OpenTelemetry solo cubre las solicitudes HTTP entrantes. Los jobs en segundo plano (Celery, BullMQ, Sidekiq, Oban, Hangfire, Asynq…), las tareas programadas, los consumidores de colas y los scripts de CLI no se ven hasta que envuelves cada handler en un span tú mismo. **Cúbrelos siempre junto con tus rutas HTTP: sin eso, la mitad del trabajo que haces en producción queda sin observabilidad.**

{#Pattern-any-language}
### Patrón (cualquier lenguaje)

1. Obtén un `Tracer` del `TracerProvider` global que ya configuraste para HTTP.
2. Alrededor de cada handler que no sea HTTP, inicia un span con `kind = Consumer` (para handlers de colas o mensajes) o `kind = Internal` (para cron o tareas programadas).
3. Define los [atributos de las convenciones semánticas de mensajería](https://opentelemetry.io/docs/specs/semconv/messaging/) para que el span aparezca bien en las vistas de colas y topología.
4. Registra las excepciones y define el estado antes de que termine el span.
5. En scripts de una sola ejecución (CLIs, puntos de entrada tipo Lambda, jobs por lotes), llama explícitamente a `tracerProvider.shutdown()` (o al flush equivalente de tu SDK) antes de salir. El `BatchSpanProcessor` predeterminado encola los spans y solo los envía con un temporizador: si el proceso sale rápido, se pierden sin aviso.

{#Required-attributes}
### Atributos obligatorios

{class="docs-table"}
:::
| Atributo | Valor | Cuándo definirlo |
| --------- | ----- | ----------- |
| `messaging.system` | `kafka`, `rabbitmq`, `redis`, `sqs`, `bullmq`, `celery`, `oban`, … | Handlers de colas o mensajes |
| `messaging.operation` | `process` (consumir + manejar) o `receive` | Handlers de colas o mensajes |
| `messaging.destination.name` | El nombre de la cola, el topic o el canal | Handlers de colas o mensajes |
| `messaging.message.id` | ID del job o mensaje que da el proveedor | Cuando esté disponible |
| `code.function` | Nombre completo del handler | Todos los spans que no son HTTP |
| `code.namespace` | Módulo o paquete | Opcional, útil para filtrar |
:::

{#Examples}
### Ejemplos

```=html
<section class="tab-group" data-tab-group="lang-bg">
  <button class="tab-button" data-tab="bg-py">Python</button>
  <button class="tab-button" data-tab="bg-go">Go</button>
  <button class="tab-button" data-tab="bg-rs">Rust</button>
  <button class="tab-button" data-tab="bg-rb">Ruby</button>

  <div id="bg-py" class="tab-content">
    <p>Celery tiene autoinstrumentación oficial: úsala en lugar de escribir spans manuales:</p>
    <pre><code class="language-bash">pip install opentelemetry-instrumentation-celery</code></pre>
    <pre><code class="language-python">from celery.signals import worker_process_init
from opentelemetry.instrumentation.celery import CeleryInstrumentor

@worker_process_init.connect(weak=False)
def init_celery_tracing(*args, **kwargs):
    CeleryInstrumentor().instrument()</code></pre>
    <p>Para RQ, APScheduler, hilos directos o cualquier otra cosa, usa directamente la API del tracer:</p>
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
    <p>Sidekiq tiene autoinstrumentación oficial: úsala en lugar de escribir spans manuales:</p>
    <pre><code class="language-ruby">require 'opentelemetry/instrumentation/sidekiq'

OpenTelemetry::SDK.configure do |c|
  c.use 'OpenTelemetry::Instrumentation::Sidekiq'
end</code></pre>
    <p>Para ActiveJob, hilos directos o cualquier otra cosa, usa directamente la API del tracer:</p>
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
## Usa un OTel Collector como proxy

Si prefieres ejecutar un OpenTelemetry Collector local (por ejemplo, para guardar la telemetría en un buffer, exportar por lotes o recopilar datos de varios servicios), puedes configurarlo como proxy.

{#Collector-Configuration}
### Configuración del collector

Crea un `otel-collector-config.yaml`:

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
### Configuración con Docker Compose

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

Luego apunta el `OTEL_EXPORTER_OTLP_ENDPOINT` de tu aplicación a `http://localhost:4317` en lugar de directamente al endpoint de monoscope. Para una configuración del collector con Docker más completa, con métricas de contenedores y recopilación de logs, consulta la [guía de integración con Docker](/docs/sdks/infrastructure/docker/).

{#Feature-Comparison-Native-SDK-vs-Direct-OpenTelemetry}
## Comparación de funciones: SDK nativo vs OpenTelemetry directo

{class="docs-table"}
:::
| Función | SDK nativo | OTel directo |
| ------- | ---------- | ----------- |
| Traces, spans, métricas, logs | Sí | Sí |
| Captura del body de solicitudes y respuestas | Sí | No |
| Enmascaramiento automático de campos | Sí | No |
| Middleware de reporte de errores | Sí | Manual |
| Detección de endpoints | Sí | Sí |
:::

Los SDK de frameworks ofrecen captura de bodies y enmascaramiento de campos opcionales. Los valores predeterminados y los helpers disponibles dependen del paquete y de la versión. El cliente heredado de Phoenix usa una vía de ingesta separada. Con OpenTelemetry directo igualmente tienes observabilidad completa de traces, métricas y logs.

```=html
<hr>
```

{#Verification}
## Verificación

Después de configurar tu aplicación:

1. Inicia tu aplicación con las variables de entorno `OTEL_*` definidas
2. Envía algunas solicitudes a tu servicio
3. Abre el [dashboard de monoscope](https://app.monoscope.tech) y revisa **Explorer**: tus traces deberían aparecer en pocos segundos

También puedes usar **telemetrygen** para verificar tu configuración por separado. Consulta la [sección de prueba rápida](/docs/onboarding/#check-that-events-arrive) de la guía de primeros pasos.

```=html
<div class="callout">
  <i class="fa-solid fa-envelope"></i>
  <p>¿Quieres un SDK nativo para tu lenguaje? <a href="mailto:hello@monoscope.tech">Escríbenos</a> y lo priorizaremos según la demanda.</p>
</div>
```

{#Troubleshooting-and-Capture}
## Solución de problemas y captura

Un exporter de traces no exporta por sí solo los logs ni las métricas de la aplicación. Configura cada señal por separado. Si faltan datos, usa la [solución de problemas de integración](/docs/sdks/troubleshooting/). Para los payloads opcionales y la identidad, consulta [captura de datos e identidad](/docs/sdks/data-capture/).

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.
