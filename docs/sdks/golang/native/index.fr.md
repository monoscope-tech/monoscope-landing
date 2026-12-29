---
sourceHash: c76d549239e32d022a4c9a8bf9be37dcc36731fe
title: "Go Native"
ogTitle: "Intégration OpenTelemetry pour Go Native"
---


{#Go-Native-OpenTelemetry-Integration}
# Intégration OpenTelemetry pour Go Native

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

Installez le SDK monoscope pour Go natif :

```sh
go get github.com/monoscope-tech/monoscope-go/native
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

Initialisez OpenTelemetry et ajoutez le middleware monoscope :

```go
package main

import (
  "log"
  "net/http"

  monoscope "github.com/monoscope-tech/monoscope-go/native"
  _ "github.com/joho/godotenv/autoload" // autoload .env file for otel configuration
)

func main() {
  // configure openTelemetry
  shutdown, err := monoscope.ConfigureOpenTelemetry()
  if err != nil {
    log.Printf("error configuring openTelemetry: %v", err)
  }
  defer shutdown()

  handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
    w.Write([]byte("Hello, World!"))
  })
  // configure monoscope middleware
  nativeMiddleware := monoscope.Middleware(monoscope.Config{
    CaptureRequestBody:  true,
    CaptureResponseBody: true,
    RedactHeaders:       []string{"Authorization", "X-Api-Key"},
    RedactRequestBody:   []string{"$.password", "$.credit_card"},
    RedactResponseBody:  []string{"$.password", "$.credit_card"},
  })
  // Wrap handler with middleware for monitoring requests and reporting errors
  http.Handle("/", nativeMiddleware(handler))
  if err := http.ListenAndServe(":8000", nil); err != nil {
    log.Fatal(err)
  }
}
```

{#All-Environment-Variables}
### Toutes les variables d’environnement

Définissez les variables d’environnement suivantes dans votre application pour activer le SDK :

{class="docs-table"}
:::
| Nom de la variable | Description | Obligatoire | Exemple |
| ----------------------------------- | ------------------------------------------------------------- | -------- | ---------------------------- |
| `OTEL_RESOURCE_ATTRIBUTES` | Votre clé d’API monoscope (`x-api-key=YOUR_API_KEY`) | Oui | `x-api-key=YOUR_API_KEY` |
| `OTEL_SERVICE_NAME` | Le nom du service surveillé | Non | `example-chi-server` |
| `OTEL_SERVICE_VERSION` | La version de votre application ou de votre service | Non | `0.0.1` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | L’endpoint du collector OpenTelemetry | Oui | `https://otel.monoscopehq.com` |
| `OTEL_TRACES_ENABLED` | Active ou désactive le tracing | Non | `true` |
| `OTEL_METRICS_ENABLED` | Active ou désactive les métriques | Non | `true` |
| `OTEL_LOG_LEVEL` | Le niveau de log du SDK (mettez debug pour activer les logs de debug) | Non | `info` |
| `OTEL_EXPORTER_OTLP_METRICS_PERIOD` | L’intervalle d’export des métriques. | Non | `30s` |
| `OTEL_PROPAGATORS` | Les propagators à utiliser pour le tracing. | Non | `tracecontext,baggage` |
:::

{#All-Middleware-Configuration-Fields}
### Tous les champs de configuration du middleware

Passez ces champs à `monoscope.Config{}` pour personnaliser le middleware :

{class="docs-table"}
:::
| Nom du champ | Type | Description | Valeur par défaut | Exemple |
| --------------------- | ---------- | ----------------------------------------------- | ------------- | ----------------------------------------- |
| `Debug` | `bool` | Active des logs détaillés pendant le développement | `false` | `true` |
| `ServiceName` | `string` | Nom du service surveillé | - | `"example-chi-server"` |
| `ServiceVersion` | `string` | Version du service | - | `"0.0.1"` |
| `Tags` | `[]string` | Tags supplémentaires pour le contexte | `[]` | `[]string{"env:dev", "team:backend"}` |
| `CaptureRequestBody` | `bool` | Active la capture du body de la requête | `false` | `true` |
| `CaptureResponseBody` | `bool` | Active la capture du body de la réponse | `false` | `true` |
| `RedactHeaders` | `[]string` | Liste des en-têtes à masquer ; `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués | `[]` | `[]string{"Authorization", "X-Api-Key"}` |
| `RedactRequestBody` | `[]string` | Liste JSONPath des champs du body de la requête à masquer | `[]` | `[]string{"$.password", "$.credit_card"}` |
| `RedactResponseBody` | `[]string` | Liste JSONPath des champs du body de la réponse à masquer | `[]` | `[]string{"$.password", "$.credit_card"}` |
:::

{#Error-Reporting}
## Signalement des erreurs

Pour associer une erreur à la requête en cours, appelez `ReportError()` avec le contexte de la requête :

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
## Surveiller les requêtes sortantes

Pour tracer les appels HTTP que votre serveur fait vers d’autres API, créez le client avec `monoscope.HTTPClient()` et passez-lui le contexte de la requête. Le client enregistre les bodies de requête et de réponse : masquez donc les champs sensibles.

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
## Points d’entrée non HTTP (tâches en arrière-plan, workers, CLI)

Le wrapper de handler `net/http` ne couvre que les requêtes HTTP. Les tâches cron (`robfig/cron`), les files de tâches (`hibiken/asynq`, `gocraft/work`), les consommateurs Kafka/NATS et les commandes CLI autonomes restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Instrumentez-les en même temps que vos routes HTTP. Sinon, une grande partie de votre travail en production n’a aucune télémétrie.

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
