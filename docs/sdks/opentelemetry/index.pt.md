---
sourceHash: d4fe9cffb9f715de1c137280cd5a754ed8497797
title: OpenTelemetry (qualquer linguagem)
ogTitle: Guia de integração com OpenTelemetry - use qualquer linguagem com o monoscope
---

{#OpenTelemetry-Integration-Guide}
# Guia de integração com OpenTelemetry

Se a sua linguagem ou framework não tem um [SDK nativo do monoscope](/docs/sdks/), você pode integrar diretamente com o OpenTelemetry. Qualquer linguagem com um SDK do OpenTelemetry (Rust, Ruby, Scala, C++, Swift e muitas outras) pode enviar traces, métricas e logs ao monoscope.

Já usa uma linguagem com SDK nativo? Veja os nossos guias de [Node.js](/docs/sdks/nodejs/), [Python](/docs/sdks/python/), [Go](/docs/sdks/golang/), [PHP](/docs/sdks/php/), [Java](/docs/sdks/java/), [.NET](/docs/sdks/dotnet/) ou [Elixir](/docs/sdks/elixir/) para recursos de integração mais completos.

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

{#Configuration-Environment-Variables}
## Configuração (variáveis de ambiente)

Primeiro, instale e inicialize um SDK do OpenTelemetry e um exportador OTLP. Estas variáveis de ambiente configuram os exportadores que as suportam. Defina-as no seu shell, no arquivo `.env`, na configuração do Docker ou na sua plataforma de deploy:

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
  <p><b>Opções para a chave de API:</b> o atributo de recurso acima é o padrão. Você também pode enviar a chave de API como header OTLP:<br>
  <code>OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"</code></p>
</div>
```

Para HTTP/protobuf, use `https://otel.monoscopehq.com` e `OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"`. As variáveis de endpoint HTTP específicas de cada sinal precisam do caminho completo `/v1/traces`, `/v1/logs` ou `/v1/metrics`. Veja a [configuração do exportador](https://opentelemetry.io/docs/languages/sdk-configuration/otlp-exporter/).

{#Language-Examples}
## Exemplos por linguagem

Abaixo estão exemplos mínimos para linguagens sem SDK nativo do monoscope. Cada exemplo inicializa o OpenTelemetry e o aponta para o monoscope.

```=html
<section class="tab-group" data-tab-group="lang">
  <button class="tab-button" data-tab="rust">Rust</button>
  <button class="tab-button" data-tab="ruby">Ruby</button>
  <button class="tab-button" data-tab="any">Qualquer linguagem</button>

  <div id="rust" class="tab-content">
    <h3>Rust</h3>
    <p>Instale as dependências no seu <code>Cargo.toml</code>:</p>
    <pre><code class="language-toml">[dependencies]
opentelemetry = "0.33"
opentelemetry_sdk = "0.33"
opentelemetry-otlp = { version = "0.33", features = ["grpc-tonic"] }
tokio = { version = "1", features = ["full"] }
tracing = "0.1"
tracing-opentelemetry = "0.34"
tracing-subscriber = "0.3"</code></pre>
    <p>Confira no <a href="https://crates.io/crates/opentelemetry" target="_blank" rel="noopener noreferrer">crates.io</a> as versões compatíveis mais recentes. Inicialize o tracer (ele lê as variáveis de ambiente <code>OTEL_*</code> automaticamente):</p>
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
    <p>Instale as gems:</p>
    <pre><code class="language-bash">gem install opentelemetry-sdk opentelemetry-exporter-otlp opentelemetry-instrumentation-all</code></pre>
    <p>Ou adicione ao seu <code>Gemfile</code>:</p>
    <pre><code class="language-ruby">gem 'opentelemetry-sdk'
gem 'opentelemetry-exporter-otlp'
gem 'opentelemetry-instrumentation-all'</code></pre>
    <p>A gem <code>opentelemetry-exporter-otlp</code> envia OTLP apenas por HTTP. Defina <code>OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"</code> e <code>OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"</code> em vez dos valores de gRPC acima.</p>
    <p>Inicialize o OpenTelemetry na inicialização da aplicação, por exemplo em um initializer do Rails:</p>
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
    <h3>Qualquer linguagem</h3>
    <p>O padrão geral é:</p>
    <ol>
      <li>Instale o SDK do OpenTelemetry e o exportador OTLP da sua linguagem</li>
      <li>Defina as quatro variáveis de ambiente listadas acima</li>
      <li>Inicialize o SDK (a maioria dos SDKs lê as variáveis de ambiente <code>OTEL_*</code> automaticamente)</li>
      <li>Rode a sua aplicação</li>
    </ol>
    <p>Encontre o SDK do OpenTelemetry da sua linguagem em <a href="https://opentelemetry.io/docs/languages/" target="_blank" rel="noopener noreferrer">opentelemetry.io/docs/languages</a>.</p>
    <p>Linguagens com SDKs oficiais do OpenTelemetry incluem C++, .NET, Erlang/Elixir, Go, Java, JavaScript, PHP, Python, Ruby, Rust, Swift e outras.</p>
  </div>
</section>
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

Seja qual for a linguagem, a instrumentação HTTP do OpenTelemetry cobre apenas as requisições HTTP de entrada. Jobs em segundo plano (Celery, BullMQ, Sidekiq, Oban, Hangfire, Asynq…), tarefas agendadas, consumidores de fila e scripts de CLI ficam invisíveis até que você envolva cada handler em um span. **Cubra sempre esses pontos junto com as rotas HTTP: sem isso, metade do seu trabalho em produção fica sem observabilidade.**

{#Pattern-any-language}
### Padrão (qualquer linguagem)

1. Obtenha um `Tracer` do `TracerProvider` global que você já configurou para HTTP.
2. Em volta de cada handler fora do HTTP, inicie um span com `kind = Consumer` (para handlers de fila/mensagem) ou `kind = Internal` (para cron e tarefas agendadas).
3. Defina os [atributos das convenções semânticas de mensageria](https://opentelemetry.io/docs/specs/semconv/messaging/) para que o span apareça corretamente nas visualizações de filas e topologia.
4. Registre as exceções e defina o status antes de o span terminar.
5. Em scripts de execução única (CLIs, pontos de entrada no estilo Lambda, jobs em lote), chame explicitamente `tracerProvider.shutdown()` (ou o equivalente de flush do seu SDK) antes de sair. O `BatchSpanProcessor` padrão enfileira os spans e só faz o flush em intervalos de tempo: se o processo sair rápido, você os perde sem aviso.

{#Required-attributes}
### Atributos obrigatórios

{class="docs-table"}
:::
| Atributo | Valor | Quando definir |
| --------- | ----- | ----------- |
| `messaging.system` | `kafka`, `rabbitmq`, `redis`, `sqs`, `bullmq`, `celery`, `oban`, … | Handlers de fila/mensagem |
| `messaging.operation` | `process` (consumir + tratar) ou `receive` | Handlers de fila/mensagem |
| `messaging.destination.name` | O nome da fila / tópico / canal | Handlers de fila/mensagem |
| `messaging.message.id` | ID do job/mensagem fornecido pelo provedor | Quando disponível |
| `code.function` | Nome totalmente qualificado do handler | Todos os spans fora do HTTP |
| `code.namespace` | Módulo / pacote | Opcional, útil para filtrar |
:::

{#Examples}
### Exemplos

```=html
<section class="tab-group" data-tab-group="lang-bg">
  <button class="tab-button" data-tab="bg-py">Python</button>
  <button class="tab-button" data-tab="bg-go">Go</button>
  <button class="tab-button" data-tab="bg-rs">Rust</button>
  <button class="tab-button" data-tab="bg-rb">Ruby</button>

  <div id="bg-py" class="tab-content">
    <p>O Celery tem auto-instrumentação oficial: use-a em vez de escrever spans manuais:</p>
    <pre><code class="language-bash">pip install opentelemetry-instrumentation-celery</code></pre>
    <pre><code class="language-python">from celery.signals import worker_process_init
from opentelemetry.instrumentation.celery import CeleryInstrumentor

@worker_process_init.connect(weak=False)
def init_celery_tracing(*args, **kwargs):
    CeleryInstrumentor().instrument()</code></pre>
    <p>Para RQ, APScheduler, threads puras ou qualquer outra coisa, use diretamente a API de tracer:</p>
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
    <p>O Sidekiq tem auto-instrumentação oficial: use-a em vez de escrever spans manuais:</p>
    <pre><code class="language-ruby">require 'opentelemetry/instrumentation/sidekiq'

OpenTelemetry::SDK.configure do |c|
  c.use 'OpenTelemetry::Instrumentation::Sidekiq'
end</code></pre>
    <p>Para ActiveJob, threads puras ou qualquer outra coisa, use diretamente a API de tracer:</p>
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
## Use um OTel Collector como proxy

Se você prefere rodar um OpenTelemetry Collector local (por exemplo, para fazer buffer da telemetria, agrupar exportações em lotes ou coletar de vários serviços), pode configurá-lo como proxy.

{#Collector-Configuration}
### Configuração do Collector

Crie um `otel-collector-config.yaml`:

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
### Configuração com Docker Compose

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

Depois, aponte o `OTEL_EXPORTER_OTLP_ENDPOINT` da sua aplicação para `http://localhost:4317` em vez de usar diretamente o endpoint do monoscope. Para uma configuração de collector com Docker mais completa, com métricas de containers e coleta de logs, veja o [guia de integração com Docker](/docs/sdks/infrastructure/docker/).

{#Feature-Comparison-Native-SDK-vs-Direct-OpenTelemetry}
## Comparação de recursos: SDK nativo vs OpenTelemetry direto

{class="docs-table"}
:::
| Recurso | SDK nativo | OTel direto |
| ------- | ---------- | ----------- |
| Traces, spans, métricas, logs | Sim | Sim |
| Captura de bodies de requisição/resposta | Sim | Não |
| Mascaramento automático de campos | Sim | Não |
| Middleware de relatório de erros | Sim | Manual |
| Detecção de endpoints | Sim | Sim |
:::

Os SDKs de framework oferecem captura de bodies e mascaramento de campos opcionais (opt-in). Os padrões e os helpers disponíveis dependem do pacote e da versão. O cliente legado para Phoenix usa um caminho de ingestão separado. Com o OpenTelemetry direto, você continua tendo observabilidade completa de traces, métricas e logs.

```=html
<hr>
```

{#Verification}
## Verificação

Depois de configurar a sua aplicação:

1. Inicie a aplicação com as variáveis de ambiente `OTEL_*` definidas
2. Envie algumas requisições para o seu serviço
3. Abra o [dashboard do monoscope](https://app.monoscope.tech) e confira o **Explorer**: os seus traces devem aparecer em poucos segundos

Você também pode usar o **telemetrygen** para verificar a configuração de forma independente. Veja a [seção de teste rápido](/docs/onboarding/#check-that-events-arrive) no guia de onboarding.

```=html
<div class="callout">
  <i class="fa-solid fa-envelope"></i>
  <p>Quer um SDK nativo para a sua linguagem? <a href="mailto:hello@monoscope.tech">Mande um e-mail</a> e vamos priorizar conforme a demanda.</p>
</div>
```

{#Troubleshooting-and-Capture}
## Solução de problemas e captura

Um exportador de traces não exporta, por si só, os logs nem as métricas da aplicação. Configure cada sinal separadamente. Se faltarem dados, use a [solução de problemas de integração](/docs/sdks/troubleshooting/). Para payloads opcionais e identidade, veja [captura de dados e identidade](/docs/sdks/data-capture/).

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.
