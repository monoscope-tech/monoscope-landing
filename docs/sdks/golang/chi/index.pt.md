---
sourceHash: 2100f752f7780bb66b1f47e771dd9faf5c5b95d8
title: Go Chi
ogTitle: Integração do Go Chi com OpenTelemetry
---

{#Go-Chi-OpenTelemetry-Integration-Guide}
# Guia de integração do Go Chi com OpenTelemetry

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

{#Installation}
## Instalação

Instale o SDK do monoscope para Chi:

```sh
go get github.com/monoscope-tech/monoscope-go/chi
```

{#Configuration}
## Configuração

Defina estas variáveis de ambiente, por exemplo em um arquivo `.env` ou na configuração do seu deploy. Sempre defina `OTEL_EXPORTER_OTLP_ENDPOINT`: sem ela, o SDK envia os dados para um endpoint padrão antigo.

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="monoscope-otel-go-demo"
OTEL_SERVICE_VERSION="0.0.1"
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
```

{#Usage}
## Uso

Inicialize o OpenTelemetry e adicione o middleware do monoscope:

```go
package main

import (
  "log"
  "net/http"

  monoscope "github.com/monoscope-tech/monoscope-go/chi"
  "github.com/go-chi/chi/v5"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
)

func main() {
  // Configure OpenTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  r := chi.NewRouter()
  // Add the monoscope chi middleware to monitor http requests
  // And report errors to monoscope
  r.Use(monoscope.Middleware(monoscope.Config{
    Debug:               false,
    ServiceName:         "example-chi-server",
    ServiceVersion:      "0.0.1",
    Tags:                []string{"env:dev"},
    CaptureRequestBody:  true,
    CaptureResponseBody: true,
    RedactHeaders:       []string{"Authorization", "X-Api-Key"},
    RedactRequestBody:   []string{"$.password", "$.credit_card"},
    RedactResponseBody:  []string{"$.password", "$.credit_card"},
  }))

  r.Get("/", func(w http.ResponseWriter, r *http.Request) {
    w.Write([]byte("Hello, world!"))
  })

  http.ListenAndServe(":8000", r)
}
```

{#All-Middleware-Configuration-Fields}
### Todos os campos de configuração do middleware

Passe estes campos para `monoscope.Config{}` para personalizar o middleware:

{class="docs-table"}
:::
| Nome do campo | Tipo | Descrição | Valor padrão | Exemplo |
| --------------------- | ---------- | ----------------------------------------------- | ------------- | ----------------------------------------- |
| `Debug` | `bool` | Ativa logs detalhados durante o desenvolvimento | `false` | `true` |
| `ServiceName` | `string` | Nome do serviço monitorado | - | `"example-chi-server"` |
| `ServiceVersion` | `string` | Versão do serviço | - | `"0.0.1"` |
| `Tags` | `[]string` | Tags adicionais com informações de contexto | `[]` | `[]string{"env:dev", "team:backend"}` |
| `CaptureRequestBody` | `bool` | Ativa a captura do body da requisição | `false` | `true` |
| `CaptureResponseBody` | `bool` | Ativa a captura do body da resposta | `false` | `true` |
| `RedactHeaders` | `[]string` | Lista de headers a mascarar; `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados | `[]` | `[]string{"Authorization", "X-Api-Key"}` |
| `RedactRequestBody` | `[]string` | Lista de JSONPaths dos campos do body da requisição a mascarar | `[]` | `[]string{"$.password", "$.credit_card"}` |
| `RedactResponseBody` | `[]string` | Lista de JSONPaths dos campos do body da resposta a mascarar | `[]` | `[]string{"$.password", "$.credit_card"}` |
:::

{#Error-Reporting}
## Reporte de erros

Para anexar um erro à requisição atual, chame `ReportError()` com o contexto da requisição:

```go
func handler(w http.ResponseWriter, r *http.Request) {
  if _, err := os.Open("non-existing-file.txt"); err != nil {
    monoscope.ReportError(r.Context(), err)
    http.Error(w, "Something went wrong", http.StatusInternalServerError)
    return
  }
  w.Write([]byte("ok"))
}
```

{#Monitoring-Outgoing-Requests}
## Monitorando requisições de saída

Para rastrear as chamadas HTTP que o seu servidor faz para outras APIs, crie o cliente com `monoscope.HTTPClient()` e passe para ele o contexto da requisição. O cliente registra os bodies de requisição e resposta, então mascare os campos sensíveis:

```go
func handler(w http.ResponseWriter, r *http.Request) {
  client := monoscope.HTTPClient(r.Context(),
    monoscope.WithRedactHeaders("Authorization"),
    monoscope.WithRedactRequestBody("$.user.email"),
    monoscope.WithRedactResponseBody("$.users[*].email"),
  )
  resp, err := client.Get("https://jsonplaceholder.typicode.com/posts/1")
  if err != nil {
    http.Error(w, "Something went wrong", http.StatusInternalServerError)
    return
  }
  defer resp.Body.Close()
  w.Write([]byte("ok"))
}
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada não HTTP (jobs em segundo plano, workers, CLIs)

O middleware do Chi cobre apenas requisições HTTP. Cron jobs (`robfig/cron`), filas de tarefas (`hibiken/asynq`, `gocraft/work`), consumidores Kafka/NATS e comandos de CLI independentes ficam invisíveis até que você envolva cada handler em um span. Instrumente esses pontos junto com as suas rotas HTTP. Se não fizer isso, boa parte do trabalho em produção fica sem telemetria.

Use o SDK padrão do OpenTelemetry para Go. O mesmo `TracerProvider` que você configurou para HTTP também instrumenta as chamadas seguintes (banco de dados, HTTP de saída) quando há um span pai ativo.

```go
import (
    "context"
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/attribute"
    "go.opentelemetry.io/otel/codes"
    semconv "go.opentelemetry.io/otel/semconv/v1.26.0"
    "go.opentelemetry.io/otel/trace"
    "github.com/hibiken/asynq"
)

var tracer = otel.Tracer("my-service-worker")

func ProcessEmail(ctx context.Context, t *asynq.Task) error {
    ctx, span := tracer.Start(ctx, "email.send",
        trace.WithSpanKind(trace.SpanKindConsumer),
        trace.WithAttributes(
            semconv.MessagingSystem("asynq"),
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
}
```

O mesmo wrapper serve para as funções de job do `robfig/cron`, para subscribers Kafka/NATS e para qualquer worker baseado em goroutines. Em binários de CLI de execução única, chame a função `shutdown` retornada por `ConfigureOpenTelemetry()` antes de `os.Exit`. Caso contrário, o batch span processor não envia os spans e eles se perdem.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dicas</b></p>
  <ol>
  <li>
  Mantenha a sua API key do monoscope (<code>x-api-key</code>) em segredo. Não faça commit dela em repositórios públicos nem a escreva em logs.
  </li>
  </ol>
</div>
```

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.
