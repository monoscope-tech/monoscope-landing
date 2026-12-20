---
sourceHash: 900cec2877823f85df42360fd35bc80394577aac
title: Go Fiber
ogTitle: Guía del SDK de Go Fiber
---

{#Go-Fiber-OpenTelemetry-Integration-Guide}
# Guía de integración de Go Fiber con OpenTelemetry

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

Instala el SDK de monoscope para fiber:

```sh
go get github.com/monoscope-tech/monoscope-go/fiber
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

Inicializa OpenTelemetry y añade el middleware de monoscope:

```go
package main

import (
  "log"

  monoscope "github.com/monoscope-tech/monoscope-go/fiber"
  "github.com/gofiber/fiber/v2"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
)

func main() {
  // Configure OpenTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  app := fiber.New()
  // Register the monoscope middleware
  app.Use(monoscope.Middleware(monoscope.Config{
    CaptureRequestBody:  true,
    CaptureResponseBody: true,
    RedactHeaders:       []string{"Authorization", "X-Api-Key"}, // Example headers to redact
    RedactRequestBody:   []string{"$.password", "$.account.credit_card"}, // Example request body fields to redact (in jsonpath)
    RedactResponseBody:  []string{"$.password", "$.user.credit_card"}, // Example response body fields to redact (in jsonpath)
  }))

  // Define a route for Hello World
  app.Get("/", func(c *fiber.Ctx) error {
    return c.JSON(fiber.Map{
      "message": "Hello, World!",
    })
  })

  app.Listen(":3000")
}
```

{#All-Middleware-Configuration-Fields}
### Todos los campos de configuración del middleware

Pasa estos campos a `monoscope.Config{}` para personalizar el middleware:

{class="docs-table"}
:::
| Nombre del campo | Tipo | Descripción | Valor por defecto | Ejemplo |
| --------------------- | ---------- | ----------------------------------------------- | ------------- | ----------------------------------------- |
| `Debug` | `bool` | Activa logs detallados durante el desarrollo | `false` | `true` |
| `ServiceName` | `string` | Nombre del servicio monitoreado | - | `"example-chi-server"` |
| `ServiceVersion` | `string` | Versión del servicio | - | `"0.0.1"` |
| `Tags` | `[]string` | Etiquetas adicionales con información de contexto | `[]` | `[]string{"env:dev", "team:backend"}` |
| `CaptureRequestBody` | `bool` | Activa la captura del body de la solicitud | `false` | `true` |
| `CaptureResponseBody` | `bool` | Activa la captura del body de la respuesta | `false` | `true` |
| `RedactHeaders` | `[]string` | Lista de headers que se enmascaran; `authorization`, `cookie`, `set-cookie` y `proxy-authorization` siempre se enmascaran | `[]` | `[]string{"Authorization", "X-Api-Key"}` |
| `RedactRequestBody` | `[]string` | Lista de JSONPaths de campos del body de la solicitud que se enmascaran | `[]` | `[]string{"$.password", "$.credit_card"}` |
| `RedactResponseBody` | `[]string` | Lista de JSONPaths de campos del body de la respuesta que se enmascaran | `[]` | `[]string{"$.password", "$.credit_card"}` |
:::

{#Error-Reporting}
## Reporte de errores

El middleware registra los panics por sí solo. Para adjuntar un error ya controlado a la solicitud actual, llama a `ReportError()` con el contexto de la solicitud:

```go
func handler(c *fiber.Ctx) error {
  if _, err := os.Open("non-existing-file.txt"); err != nil {
    monoscope.ReportError(c.UserContext(), err)
    return c.Status(fiber.StatusInternalServerError).SendString("Something went wrong")
  }
  return c.SendString("ok")
}
```

{#Monitoring-Outgoing-Requests}
## Monitorea las solicitudes salientes

Para trazar las llamadas HTTP que tu servidor hace a otras APIs, crea el cliente con `monoscope.HTTPClient()` y pásale el contexto de la solicitud. El cliente registra los bodies de solicitud y respuesta, así que enmascara los campos sensibles:

```go
func handler(c *fiber.Ctx) error {
  client := monoscope.HTTPClient(c.UserContext(),
    monoscope.WithRedactHeaders("Authorization"),
    monoscope.WithRedactRequestBody("$.user.email"),
    monoscope.WithRedactResponseBody("$.users[*].email"),
  )
  resp, err := client.Get("https://jsonplaceholder.typicode.com/posts/1")
  if err != nil {
    return c.Status(fiber.StatusInternalServerError).SendString("Something went wrong")
  }
  defer resp.Body.Close()
  return c.SendString("ok")
}
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (tareas en segundo plano, workers, CLIs)

El middleware de Fiber solo cubre las solicitudes HTTP. Los cron jobs (`robfig/cron`), las colas de tareas (`hibiken/asynq`, `gocraft/work`), los consumidores de Kafka/NATS y los comandos CLI independientes no son visibles hasta que envuelves cada handler en un span tú mismo. Instrumenta estos puntos junto con tus rutas HTTP. Si no lo haces, buena parte del trabajo que tienes en producción no genera telemetría.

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
