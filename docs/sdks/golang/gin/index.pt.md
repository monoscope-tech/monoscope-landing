---
sourceHash: 3db8ac22cc819a7b3a9332912f9a86b15ee14e53
title: Go Gin
ogTitle: Integração do Go Gin com OpenTelemetry
---

{#Go-Gin-OpenTelemetry-Integration}
# Integração do Go Gin com OpenTelemetry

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

Instale o SDK do monoscope para Gin:

```sh
go get github.com/monoscope-tech/monoscope-go/gin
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

Inicialize o OpenTelemetry e adicione o middleware do monoscope ao seu router do Gin:

```go
package main

import (
  "log"
  "net/http"

  monoscope "github.com/monoscope-tech/monoscope-go/gin"
  "github.com/gin-gonic/gin"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
)

func main() {
  // Configure openTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  router := gin.Default()
  // Add the monoscope gin middleware to monitor http requests
  // And report errors to monoscope
  router.Use(monoscope.Middleware(monoscope.Config{
    CaptureRequestBody:  true,
    CaptureResponseBody: true,
    RedactHeaders:       []string{"Authorization", "X-Api-Key"},
    RedactRequestBody:   []string{"$.password", "$.credit_card"},
    RedactResponseBody: []string{"$.password", "$.credit_card"},
  }))

  router.GET("/greet/:name", func(c *gin.Context) {
    c.JSON(http.StatusOK, gin.H{"message": "Hello " + c.Param("name")})
  })

  router.Run(":8000")
}
```

{#Error-Reporting}
## Reporte de erros

O middleware registra panics por conta própria. Para anexar um erro tratado à requisição atual, chame `ReportError()` com o contexto da requisição. Passe `c.Request.Context()`, e não `c`:

```go
package main

import (
  "log"
  "net/http"
  "os"

  monoscope "github.com/monoscope-tech/monoscope-go/gin"
  "github.com/gin-gonic/gin"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
)

func main() {
  // Configure openTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  router := gin.New()
  router.Use(monoscope.Middleware(monoscope.Config{}))

  router.GET("/", func(c *gin.Context) {
    file, err := os.Open("non-existing-file.txt")
    if err != nil {
      // Report the error to monoscope
      monoscope.ReportError(c.Request.Context(), err)
      c.JSON(http.StatusInternalServerError, gin.H{"message": "Something went wrong"})
      return
    }
    c.JSON(http.StatusOK, gin.H{"message": file.Name()})
  })
  router.Run(":8000")
}
```

{#Monitoring-Outgoing-Requests}
## Monitorando requisições de saída

Requisições de saída são as chamadas HTTP que o seu servidor faz para outras APIs. O monoscope mostra essas chamadas junto com a requisição de entrada que as originou.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Usando o monoscope</button>
  <button class="tab-button" data-tab="tab2">Usando a instrumentação do OTel</button>
  <div id="tab1" class="tab-content">
  Crie o cliente com <code>monoscope.HTTPClient()</code> e passe para ele o contexto da requisição. O cliente registra os bodies de requisição e resposta, então mascare os campos sensíveis:
```

```go
package main

import (
  "log"
  "net/http"

  monoscope "github.com/monoscope-tech/monoscope-go/gin"
  "github.com/gin-gonic/gin"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
)

func main() {
  // Configure openTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  router := gin.New()
  router.Use(monoscope.Middleware(monoscope.Config{}))

  router.GET("/", func(c *gin.Context) {
    // Create a new HTTP client
    HTTPClient := monoscope.HTTPClient(
      c.Request.Context(),
      monoscope.WithRedactHeaders("content-type", "Authorization", "HOST"),
      monoscope.WithRedactRequestBody("$.user.email", "$.user.addresses"),
      monoscope.WithRedactResponseBody("$.users[*].email", "$.users[*].credit_card"),
    )

    // Make an outgoing HTTP request using the modified HTTPClient
    _, _ = HTTPClient.Get("https://jsonplaceholder.typicode.com/posts/1")
    c.String(http.StatusOK, "Ok, success!")
  })
  router.Run(":8000")
}
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p class="mt-6">Para instrumentar um transport existente, use <code>WrapRoundTripper</code> do pacote raiz <code>github.com/monoscope-tech/monoscope-go</code>. Ele aceita as mesmas opções de mascaramento.</p>
</div>

  </div>

   <div id="tab2" class="tab-content">
  Você pode usar a biblioteca <code>otelhttp</code> do OpenTelemetry. Ela registra apenas os metadados da requisição, sem os bodies de requisição ou resposta. Instale-a primeiro:
```

```sh
go get go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp
```

Depois envolva o seu transport HTTP com `otelhttp.NewTransport`:

```go
package main

import (
  "io"
  "log"
  "net/http"

  monoscope "github.com/monoscope-tech/monoscope-go/gin"
  "github.com/gin-gonic/gin"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
  "go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
)

var clientWithOtel = http.Client{
  Transport: otelhttp.NewTransport(http.DefaultTransport),
}

func main() {
  // Configure openTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  router := gin.New()
  router.Use(monoscope.Middleware(monoscope.Config{}))

  router.GET("/", func(c *gin.Context) {
    // Create a new request
    ctx := c.Request.Context()
    req, err := http.NewRequestWithContext(ctx, "GET", "https://jsonplaceholder.typicode.com/users", nil)
    if err != nil {
      log.Fatalf("failed to create request: %v", err)
    }

    // Perform the request (automatically traced by otelhttp)
    resp, err := clientWithOtel.Do(req)
    if err != nil {
      log.Fatalf("failed to make request: %v", err)
    }
    defer resp.Body.Close()

    // Read response body
    body, err := io.ReadAll(resp.Body)
    if err != nil {
      log.Fatalf("failed to read response: %v", err)
    }

    c.String(http.StatusOK, string(body))

  })
  router.Run(":8000")
}
```

```=html
  </div>
</section>
```

---

{#OpenTelemetry-Redis-Instrumentation}
## Instrumentação do Redis com OpenTelemetry

Monitore as operações do Redis adicionando o hook de tracing `redisotel`. Instale-o primeiro:

```sh
go get github.com/go-redis/redis/extra/redisotel/v8
```

Adicione o hook de tracing ao seu cliente Redis:

```go
package main

import (
  "log"
  "net/http"

  monoscope "github.com/monoscope-tech/monoscope-go/gin"
  "github.com/gin-gonic/gin"
  "github.com/go-redis/redis/extra/redisotel/v8"
  "github.com/go-redis/redis/v8"
  _ "github.com/joho/godotenv/autoload"
)

func main() {
  // Configure openTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  // Create Redis client
  rdb := redis.NewClient(&redis.Options{
    Addr: "localhost:6379",
  })

  // Add Redis instrumentation
  rdb.AddHook(redisotel.NewTracingHook())

  router := gin.Default()
  router.Use(monoscope.Middleware(monoscope.Config{}))

  router.GET("/greet/:name", func(c *gin.Context) {
    // Get the current context from Gin
    ctx := c.Request.Context()
    // Perform Redis operations
    // IMPORTANT: You must use the context from Gin to perform Redis operations
    err := rdb.Set(ctx, "example_key", "example_value", 0).Err()
    if err != nil {
      c.JSON(http.StatusInternalServerError, gin.H{"error": "Redis set failed: " + err.Error()})
      return
    }
    val, err := rdb.Get(ctx, "example_key").Result()
    if err != nil {
      c.JSON(http.StatusInternalServerError, gin.H{"error": "Redis get failed: " + err.Error()})
      return
    }
    c.JSON(http.StatusOK, gin.H{"message": "Hello, " + val + "!"})
  })
  router.Run(":8000")

}
```

Todas as operações do Redis aparecem no Explorer do monoscope.

{#All-Environment-Variables}
## Todas as variáveis de ambiente

Defina as seguintes variáveis de ambiente na sua aplicação para ativar o SDK:

{class="docs-table"}
:::
| Nome da variável | Descrição | Obrigatória | Exemplo |
| ----------------------------------- | ------------------------------------------------------------- | -------- | ---------------------------- |
| `OTEL_RESOURCE_ATTRIBUTES` | A sua API key do monoscope (`x-api-key=YOUR_API_KEY`) | Sim | `x-api-key=YOUR_API_KEY` |
| `OTEL_SERVICE_NAME` | O nome do serviço monitorado | Não | `example-gin-server` |
| `OTEL_SERVICE_VERSION` | A versão da sua aplicação ou serviço | Não | `0.0.1` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | O endpoint do OpenTelemetry collector | Sim | `https://otel.monoscopehq.com` |
| `OTEL_TRACES_ENABLED` | Ativa ou desativa o tracing | Não | `true` |
| `OTEL_METRICS_ENABLED` | Ativa ou desativa as métricas | Não | `true` |
| `OTEL_LOG_LEVEL` | O nível de log do SDK (defina como debug para ativar os logs de depuração) | Não | `info` |
| `OTEL_EXPORTER_OTLP_METRICS_PERIOD` | O intervalo de exportação das métricas. | Não | `30s` |
| `OTEL_PROPAGATORS` | Os propagators usados no tracing. | Não | `tracecontext,baggage` |
:::

{#All-Middleware-Configuration-Fields}
## Todos os campos de configuração do middleware

Passe estes campos para `monoscope.Config{}` para personalizar o comportamento do middleware:

{class="docs-table"}
:::
| Nome do campo | Tipo | Descrição | Valor padrão | Exemplo |
| --------------------- | ---------- | ----------------------------------------------- | ------------- | ----------------------------------------- |
| `Debug` | `bool` | Ativa logs detalhados durante o desenvolvimento | `false` | `true` |
| `ServiceName` | `string` | Nome do serviço monitorado | - | `"example-gin-server"` |
| `ServiceVersion` | `string` | Versão do serviço | - | `"0.0.1"` |
| `Tags` | `[]string` | Tags adicionais com informações de contexto | `[]` | `[]string{"env:dev", "team:backend"}` |
| `CaptureRequestBody` | `bool` | Ativa a captura do body da requisição | `false` | `true` |
| `CaptureResponseBody` | `bool` | Ativa a captura do body da resposta | `false` | `true` |
| `RedactHeaders` | `[]string` | Lista de headers a mascarar; `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados | `[]` | `[]string{"Authorization", "X-Api-Key"}` |
| `RedactRequestBody` | `[]string` | Lista de JSONPaths dos campos do body da requisição a mascarar | `[]` | `[]string{"$.password", "$.credit_card"}` |
| `RedactResponseBody` | `[]string` | Lista de JSONPaths dos campos do body da resposta a mascarar | `[]` | `[]string{"$.password", "$.credit_card"}` |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada não HTTP (jobs em segundo plano, workers, CLIs)

O middleware do Gin cobre apenas requisições HTTP. Cron jobs (`robfig/cron`), filas de tarefas (`hibiken/asynq`, `gocraft/work`), consumidores Kafka/NATS e comandos de CLI independentes ficam invisíveis até que você envolva cada handler em um span. Instrumente esses pontos junto com as suas rotas HTTP. Se não fizer isso, boa parte do trabalho em produção fica sem telemetria.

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
