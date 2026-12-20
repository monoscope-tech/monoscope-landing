---
sourceHash: 3db8ac22cc819a7b3a9332912f9a86b15ee14e53
title: Go Gin
ogTitle: Integración de Go Gin con OpenTelemetry
---

{#Go-Gin-OpenTelemetry-Integration}
# Integración de Go Gin con OpenTelemetry

{#Set-Up-With-Your-Coding-Agent}
## Configúralo con tu agente de programación

Tu agente de programación puede añadir la instrumentación por ti. Instala las skills de monoscope y el CLI de monoscope:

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

Después pide a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill usa el CLI para añadir el SDK y comprobar que los eventos llegan. Para hacer la configuración a mano, sigue los pasos de abajo. Si prefieres la ayuda de una persona, [escríbenos](mailto:hello@monoscope.tech).

{#Installation}
## Instalación

Instala el SDK de monoscope para Gin:

```sh
go get github.com/monoscope-tech/monoscope-go/gin
```

{#Configuration}
## Configuración

Define estas variables de entorno, por ejemplo en un archivo `.env` o en la configuración de tu deploy. Define siempre `OTEL_EXPORTER_OTLP_ENDPOINT`: sin ella, el SDK envía los datos a un endpoint antiguo por defecto.

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="monoscope-otel-go-demo"
OTEL_SERVICE_VERSION="0.0.1"
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
```

{#Usage}
## Uso

Inicializa OpenTelemetry y añade el middleware de monoscope a tu router de Gin:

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
## Reporte de errores

El middleware registra los panics por sí solo. Para adjuntar un error ya controlado a la solicitud actual, llama a `ReportError()` con el contexto de la solicitud. Pasa `c.Request.Context()`, no `c`:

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
## Monitorea las solicitudes salientes

Las solicitudes salientes son las llamadas HTTP que tu servidor hace a otras APIs. monoscope las muestra junto a la solicitud entrante que las originó.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Con monoscope</button>
  <button class="tab-button" data-tab="tab2">Con la instrumentación de OTel</button>
  <div id="tab1" class="tab-content">
  Crea el cliente con <code>monoscope.HTTPClient()</code> y pásale el contexto de la solicitud. El cliente registra los bodies de solicitud y respuesta, así que enmascara los campos sensibles:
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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p class="mt-6">Para instrumentar un transport existente, usa <code>WrapRoundTripper</code> del paquete raíz <code>github.com/monoscope-tech/monoscope-go</code>. Acepta las mismas opciones de enmascaramiento.</p>
</div>

  </div>

   <div id="tab2" class="tab-content">
  También puedes usar la librería <code>otelhttp</code> de OpenTelemetry. Solo registra los metadatos de la solicitud, no los bodies de solicitud ni de respuesta. Instálala primero:
```

```sh
go get go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp
```

Después envuelve tu transport HTTP con `otelhttp.NewTransport`:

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
## Instrumentación de Redis con OpenTelemetry

Monitorea las operaciones de Redis añadiendo el hook de tracing `redisotel`. Instálalo primero:

```sh
go get github.com/go-redis/redis/extra/redisotel/v8
```

Añade el hook de tracing a tu cliente de Redis:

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

Todas las operaciones de Redis aparecen en el Explorer de monoscope.

{#All-Environment-Variables}
## Todas las variables de entorno

Define estas variables de entorno en tu aplicación para activar el SDK:

{class="docs-table"}
:::
| Nombre de la variable | Descripción | Obligatoria | Ejemplo |
| ----------------------------------- | ------------------------------------------------------------- | -------- | ---------------------------- |
| `OTEL_RESOURCE_ATTRIBUTES` | Tu API key de monoscope (`x-api-key=YOUR_API_KEY`) | Sí | `x-api-key=YOUR_API_KEY` |
| `OTEL_SERVICE_NAME` | El nombre del servicio monitoreado | No | `example-gin-server` |
| `OTEL_SERVICE_VERSION` | La versión de tu aplicación o servicio | No | `0.0.1` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | El endpoint del OpenTelemetry Collector | Sí | `https://otel.monoscopehq.com` |
| `OTEL_TRACES_ENABLED` | Activa o desactiva el tracing | No | `true` |
| `OTEL_METRICS_ENABLED` | Activa o desactiva las métricas | No | `true` |
| `OTEL_LOG_LEVEL` | El nivel de log del SDK (ponlo en debug para activar los logs de depuración) | No | `info` |
| `OTEL_EXPORTER_OTLP_METRICS_PERIOD` | El intervalo con el que se exportan las métricas. | No | `30s` |
| `OTEL_PROPAGATORS` | Los propagators que se usan para el tracing. | No | `tracecontext,baggage` |
:::

{#All-Middleware-Configuration-Fields}
## Todos los campos de configuración del middleware

Pasa estos campos a `monoscope.Config{}` para personalizar el comportamiento del middleware:

{class="docs-table"}
:::
| Nombre del campo | Tipo | Descripción | Valor por defecto | Ejemplo |
| --------------------- | ---------- | ----------------------------------------------- | ------------- | ----------------------------------------- |
| `Debug` | `bool` | Activa logs detallados durante el desarrollo | `false` | `true` |
| `ServiceName` | `string` | Nombre del servicio monitoreado | - | `"example-gin-server"` |
| `ServiceVersion` | `string` | Versión del servicio | - | `"0.0.1"` |
| `Tags` | `[]string` | Etiquetas adicionales con información de contexto | `[]` | `[]string{"env:dev", "team:backend"}` |
| `CaptureRequestBody` | `bool` | Activa la captura del body de la solicitud | `false` | `true` |
| `CaptureResponseBody` | `bool` | Activa la captura del body de la respuesta | `false` | `true` |
| `RedactHeaders` | `[]string` | Lista de headers que se enmascaran; `authorization`, `cookie`, `set-cookie` y `proxy-authorization` siempre se enmascaran | `[]` | `[]string{"Authorization", "X-Api-Key"}` |
| `RedactRequestBody` | `[]string` | Lista de JSONPaths de campos del body de la solicitud que se enmascaran | `[]` | `[]string{"$.password", "$.credit_card"}` |
| `RedactResponseBody` | `[]string` | Lista de JSONPaths de campos del body de la respuesta que se enmascaran | `[]` | `[]string{"$.password", "$.credit_card"}` |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (tareas en segundo plano, workers, CLIs)

El middleware de Gin solo cubre las solicitudes HTTP. Los cron jobs (`robfig/cron`), las colas de tareas (`hibiken/asynq`, `gocraft/work`), los consumidores de Kafka/NATS y los comandos CLI independientes no son visibles hasta que envuelves cada handler en un span tú mismo. Instrumenta estos puntos junto con tus rutas HTTP. Si no lo haces, buena parte del trabajo que tienes en producción no genera telemetría.

Usa el SDK estándar de OpenTelemetry para Go. El mismo `TracerProvider` que configuraste para HTTP también instrumenta las llamadas posteriores (base de datos, HTTP saliente) en cuanto hay un span padre activo.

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

El mismo wrapper sirve para las funciones de tareas de `robfig/cron`, los suscriptores de Kafka/NATS y cualquier worker basado en goroutines. En los binarios CLI de una sola ejecución, llama a la función `shutdown` que devuelve `ConfigureOpenTelemetry()` antes de `os.Exit`. Si no, el batch span processor no envía los spans pendientes y se pierden.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejos</b></p>
  <ol>
  <li>
  Mantén en secreto tu API key de monoscope (<code>x-api-key</code>). No la subas a repositorios públicos ni la escribas en los logs.
  </li>
  </ol>
</div>
```

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Después abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Oriéntate en el dashboard](/docs/dashboard/): issues, monitores, dashboards y el API catalog.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con el CLI, las skills y el servidor MCP.
