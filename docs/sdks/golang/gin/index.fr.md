---
sourceHash: 3db8ac22cc819a7b3a9332912f9a86b15ee14e53
title: "Go Gin"
ogTitle: "Intégration OpenTelemetry pour Go Gin"
---


{#Go-Gin-OpenTelemetry-Integration}
# Intégration OpenTelemetry pour Go Gin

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

Installez le SDK monoscope pour Gin :

```sh
go get github.com/monoscope-tech/monoscope-go/gin
```

{#Configuration}
## Configuration

Définissez ces variables d’environnement, par exemple dans un fichier `.env` ou dans la configuration de votre déploiement. Définissez toujours `OTEL_EXPORTER_OTLP_ENDPOINT` : sans elle, le SDK envoie les données vers un ancien endpoint par défaut.

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="monoscope-otel-go-demo"
OTEL_SERVICE_VERSION="0.0.1"
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
```

{#Usage}
## Utilisation

Initialisez OpenTelemetry et ajoutez le middleware monoscope à votre routeur Gin :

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
## Signalement des erreurs

Le middleware enregistre lui-même les panics. Pour associer une erreur gérée à la requête en cours, appelez `ReportError()` avec le contexte de la requête. Passez `c.Request.Context()`, pas `c` :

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
## Surveiller les requêtes sortantes

Les requêtes sortantes sont les appels HTTP que votre serveur fait vers d’autres API. monoscope les affiche avec la requête entrante qui les a déclenchées.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Avec monoscope</button>
  <button class="tab-button" data-tab="tab2">Avec l’instrumentation OTel</button>
  <div id="tab1" class="tab-content">
  Créez le client avec <code>monoscope.HTTPClient()</code> et passez-lui le contexte de la requête. Le client enregistre les bodies de requête et de réponse : masquez donc les champs sensibles.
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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p class="mt-6">Pour instrumenter un transport existant, utilisez <code>WrapRoundTripper</code> du package racine <code>github.com/monoscope-tech/monoscope-go</code>. Il accepte les mêmes options de masquage.</p>
</div>

  </div>

   <div id="tab2" class="tab-content">
  Vous pouvez utiliser à la place la bibliothèque OpenTelemetry <code>otelhttp</code>. Elle n’enregistre que les métadonnées des requêtes, pas les bodies de requête ou de réponse. Installez-la d’abord :
```

```sh
go get go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp
```

Enveloppez ensuite votre transport HTTP avec `otelhttp.NewTransport` :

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
## Instrumentation OpenTelemetry de Redis

Surveillez les opérations Redis en ajoutant le hook de tracing `redisotel`. Installez-le d’abord :

```sh
go get github.com/go-redis/redis/extra/redisotel/v8
```

Ajoutez le hook de tracing à votre client Redis :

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

Toutes les opérations Redis apparaissent dans l’Explorer de monoscope.

{#All-Environment-Variables}
## Toutes les variables d’environnement

Définissez les variables d’environnement suivantes dans votre application pour activer le SDK :

{class="docs-table"}
:::
| Nom de la variable | Description | Obligatoire | Exemple |
| ----------------------------------- | ------------------------------------------------------------- | -------- | ---------------------------- |
| `OTEL_RESOURCE_ATTRIBUTES` | Votre clé d’API monoscope (`x-api-key=YOUR_API_KEY`) | Oui | `x-api-key=YOUR_API_KEY` |
| `OTEL_SERVICE_NAME` | Le nom du service surveillé | Non | `example-gin-server` |
| `OTEL_SERVICE_VERSION` | La version de votre application ou de votre service | Non | `0.0.1` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | L’endpoint du collector OpenTelemetry | Oui | `https://otel.monoscopehq.com` |
| `OTEL_TRACES_ENABLED` | Active ou désactive le tracing | Non | `true` |
| `OTEL_METRICS_ENABLED` | Active ou désactive les métriques | Non | `true` |
| `OTEL_LOG_LEVEL` | Le niveau de log du SDK (mettez debug pour activer les logs de debug) | Non | `info` |
| `OTEL_EXPORTER_OTLP_METRICS_PERIOD` | L’intervalle d’export des métriques. | Non | `30s` |
| `OTEL_PROPAGATORS` | Les propagators à utiliser pour le tracing. | Non | `tracecontext,baggage` |
:::

{#All-Middleware-Configuration-Fields}
## Tous les champs de configuration du middleware

Passez ces champs à `monoscope.Config{}` pour personnaliser le comportement du middleware :

{class="docs-table"}
:::
| Nom du champ | Type | Description | Valeur par défaut | Exemple |
| --------------------- | ---------- | ----------------------------------------------- | ------------- | ----------------------------------------- |
| `Debug` | `bool` | Active des logs détaillés pendant le développement | `false` | `true` |
| `ServiceName` | `string` | Nom du service surveillé | - | `"example-gin-server"` |
| `ServiceVersion` | `string` | Version du service | - | `"0.0.1"` |
| `Tags` | `[]string` | Tags supplémentaires pour le contexte | `[]` | `[]string{"env:dev", "team:backend"}` |
| `CaptureRequestBody` | `bool` | Active la capture du body de la requête | `false` | `true` |
| `CaptureResponseBody` | `bool` | Active la capture du body de la réponse | `false` | `true` |
| `RedactHeaders` | `[]string` | Liste des en-têtes à masquer ; `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués | `[]` | `[]string{"Authorization", "X-Api-Key"}` |
| `RedactRequestBody` | `[]string` | Liste JSONPath des champs du body de la requête à masquer | `[]` | `[]string{"$.password", "$.credit_card"}` |
| `RedactResponseBody` | `[]string` | Liste JSONPath des champs du body de la réponse à masquer | `[]` | `[]string{"$.password", "$.credit_card"}` |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée non HTTP (tâches en arrière-plan, workers, CLI)

Le middleware Gin ne couvre que les requêtes HTTP. Les tâches cron (`robfig/cron`), les files de tâches (`hibiken/asynq`, `gocraft/work`), les consommateurs Kafka/NATS et les commandes CLI autonomes restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Instrumentez-les en même temps que vos routes HTTP. Sinon, une grande partie de votre travail en production n’a aucune télémétrie.

Utilisez le SDK OpenTelemetry standard pour Go. Le `TracerProvider` que vous avez configuré pour HTTP instrumente aussi les appels en aval (base de données, HTTP sortant) dès qu’un span parent est actif.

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

Le même wrapper s’applique aux fonctions de job `robfig/cron`, aux abonnés Kafka/NATS et à tout worker basé sur des goroutines. Pour les binaires CLI à exécution unique, appelez la fonction `shutdown` renvoyée par `ConfigureOpenTelemetry()` avant `os.Exit`. Sinon, le batch span processor ne vide pas sa file et les spans sont perdus.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseils</b></p>
  <ol>
  <li>
  Gardez secrète votre clé d’API monoscope (<code>x-api-key</code>). Ne la commitez pas dans un dépôt public et ne l’écrivez pas dans les logs.
  </li>
  </ol>
</div>
```

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.
