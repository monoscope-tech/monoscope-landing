---
sourceHash: 8c1f106d2a20b910b1169bb6d15290acf5dc010c
title: Springboot
ogTitle: Guide du SDK Springboot
---

{#Springboot-SDK-Guide}
# Guide du SDK Springboot

Ce guide explique comment attacher l’agent Java d’OpenTelemetry à votre application Spring Boot et installer le SDK monoscope. OpenTelemetry envoie les traces, les métriques et les logs. Le SDK ajoute les détails des requêtes et des réponses, le signalement des erreurs et la surveillance des requêtes sortantes.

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

{#Release-Compatibility}
## Compatibilité des versions

Ce guide installe le paquet publié `2.0.9`. Les [métadonnées Maven Central](https://repo.maven.apache.org/maven2/io/apitoolkit/springboot/apitoolkit-springboot/maven-metadata.xml) indiquent les versions publiées. Le code source du dépôt peut contenir des changements absents de ce paquet.

Configurez explicitement le masquage pour cette version. La capture des bodies reste optionnelle. Les query strings et les messages de log de l’application nécessitent leurs propres règles de traitement des données.

{#Installation}
## Installation

Ajoutez la dépendance dans la section `<dependencies>` de votre fichier `pom.xml` :

```xml
<dependency>
  <groupId>io.apitoolkit.springboot</groupId>
  <artifactId>apitoolkit-springboot</artifactId>
  <version>2.0.9</version>
</dependency>
```

{#OpenTelemetry-Setup}
## Configuration d’OpenTelemetry

Le SDK ajoute ses données aux spans OpenTelemetry : l’agent Java d’OpenTelemetry doit donc être attaché. Téléchargez l’agent :

```sh
curl -L -O https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

{#Set-Up-OpenTelemetry-Variables}
### Définir les variables OpenTelemetry

Définissez votre clé d’API et l’endpoint monoscope :

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Remplacez <code>YOUR_API_KEY</code> par une clé d’API de <b>Settings &gt; API Keys</b> dans monoscope.</p>
</div>
```

Lancez l’application avec l’agent attaché :

```sh
java -javaagent:<PATH-TO>/opentelemetry-javaagent.jar -jar target/your_app.jar
```

Ou, avec Maven :

```sh
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-javaagent:<PATH-TO>/opentelemetry-javaagent.jar"
```

{#monoscope-SDK-Configuration}
## Configuration du SDK monoscope

Configurez le SDK avec ces propriétés facultatives dans votre fichier `src/main/resources/application.properties` :

```properties
# Capture request and response bodies (off by default)
apitoolkit.captureRequest_body=true
apitoolkit.captureResponse_body=true
apitoolkit.serviceName=my-service
apitoolkit.serviceVersion=2.0
# Comma-separated lists
apitoolkit.tags=value1,value2
apitoolkit.redactHeaders=authorization,cookie,set-cookie,proxy-authorization,x-api-key
apitoolkit.redactRequestBody=$.password,$.creditCardNumber
apitoolkit.redactResponseBody=$.password,$.creditCardNumber
apitoolkit.debug=false
```

Ajoutez ensuite l’annotation `@EnableAPIToolkit` à votre classe d’application :

```java
package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import io.apitoolkit.springboot.annotations.EnableAPIToolkit;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@EnableAPIToolkit
@RestController
public class DemoApplication {

  public static void main(String[] args) {
    SpringApplication.run(DemoApplication.class, args);
  }

  @GetMapping("/greet/{name}")
  public String getUser(@PathVariable String name) {
    return "Hello, " + name;
  }
}
```

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Le paquet publié <code>2.0.9</code> ne fournit pas les valeurs par défaut de masquage automatique des en-têtes présentes dans le code source plus récent du dépôt. Configurez explicitement <code>authorization,cookie,set-cookie,proxy-authorization,x-api-key</code>. Utilisez des noms en minuscules et inspectez une requête synthétique avant d’envoyer du trafic réel.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs monoscope, vous pouvez les marquer pour masquage (ils ne quittent alors jamais vos serveurs).

Pour marquer un champ à masquer avec ce SDK, ajoutez au fichier `application.properties` des options de configuration avec les chemins des champs concernés. Trois arguments déterminent ce qui est masqué :

1. `redactHeaders` : une liste de clés d’en-têtes HTTP.
2. `redactRequestBody` : une liste de JSONPaths du body de la requête.
3. `redactResponseBody` : une liste de JSONPaths du body de la réponse.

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
  <p>Pour en savoir plus sur JSONPath, consultez la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentation officielle</a> ou validez vos expressions JSONPath avec ce <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a>. </p>
  <p><b>Vous pouvez aussi utiliser notre <a href="/tools/json-redacter/">outil de masquage JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> pour prévisualiser les données que votre API enverra finalement à monoscope, une fois un objet JSON masqué</b>.</p>
</div>
<hr />
```

Voici à quoi ressemble la configuration avec des champs masqués :

```properties
apitoolkit.redactHeaders=authorization,cookie,set-cookie,proxy-authorization,x-api-key
apitoolkit.redactRequestBody=$.user.email,$.user.addresses
apitoolkit.redactResponseBody=$.users[*].email,$.users[*].credit_card
```

```=html
<div class="callout">
  <p><i class="fa-regular  fa-circle-info"></i> <b>Remarque</b></p>
  <ul>
    <li>La propriété <code>apitoolkit.redactHeaders</code> est une liste séparée par des virgules. Utilisez des noms d’en-têtes en minuscules avec le paquet publié 2.0.9.</li>
    <li>Les propriétés <code>apitoolkit.redactRequestBody</code> et <code>apitoolkit.redactResponseBody</code> attendent une liste <b>de JSONPaths sous forme de chaînes</b>.</li>
    <li>La liste des éléments à masquer s’applique à toutes les requêtes et réponses des endpoints de votre serveur.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Signalement des erreurs

Avec monoscope, vous pouvez suivre et signaler différentes erreurs non gérées ou non capturées, problèmes d’API et anomalies à différents endroits de votre application. Vous associez ainsi plus de détails et de contexte backend à toute requête client en échec.

Pour signaler une erreur à la main, appelez la méthode statique `APErrors.reportError()` avec `request` et l’exception :

```java
package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import io.apitoolkit.springboot.APErrors;
import io.apitoolkit.springboot.annotations.EnableAPIToolkit;

@EnableAPIToolkit
@SpringBootApplication
@RestController
public class DemoApplication {

  public static void main(String[] args) {
    SpringApplication.run(DemoApplication.class, args);
  }

  @GetMapping("/hello")
  public String hello(@RequestParam(value = "name", defaultValue = "World") String name, HttpServletRequest request) {
    try {
      System.out.print(1 / 0); // This will throw an ArithmeticException
    } catch (Exception e) {
      // Report the error to monoscope
      APErrors.reportError(request, e);
    }
    return String.format("Hello %s!", name);
  }
}
```

{#Monitoring-Outgoing-Requests}
## Surveiller les requêtes sortantes

Les requêtes sortantes sont les appels d’API externes que fait votre API. Par défaut, monoscope surveille toutes les requêtes que les utilisateurs font depuis votre application, et elles apparaissent toutes sur la page [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Pour ne voir que les requêtes sortantes, ouvrez l’onglet **Outgoing** du [catalogue d’API](/docs/dashboard/dashboard-pages/api-catalog/). Chaque requête sortante renvoie vers la requête entrante qui l’a déclenchée.

Pour surveiller les requêtes sortantes faites avec le client HTTP Apache, utilisez la classe `ObserveRequest`. Créez une instance, puis appelez `createHttpClient()` avec la `request` en cours et un modèle de chemin d’URL facultatif (pour les URL avec des paramètres de chemin) :

```java
package com.example.demo;

import java.util.List;

import org.apache.http.client.methods.CloseableHttpResponse;
import org.apache.http.client.methods.HttpGet;
import org.apache.http.impl.client.CloseableHttpClient;
import org.apache.http.util.EntityUtils;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import io.apitoolkit.springboot.annotations.EnableAPIToolkit;
import io.apitoolkit.springboot.integrations.ObserveRequest;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@EnableAPIToolkit
@RestController
public class DemoApplication {

  public static void main(String[] args) {
    SpringApplication.run(DemoApplication.class, args);
  }

  // Create an instance of the ObserveRequest class
  private ObserveRequest observingClient = new ObserveRequest(
    // Optional parameters to redact headers and request/response body
    List.of("content-type", "Authorization", "HOST"),
    List.of("$.user.email", "$.user.addresses"),
    List.of("$.users[*].email", "$.users[*].credit_card")
  );

  @GetMapping("/hello")
  public String hello(HttpServletRequest request) {
    // Use the observingClient instance to create an HTTP Client
    CloseableHttpClient httpClient = observingClient.createHttpClient(request, "/posts/{post_id}");
    try {
      HttpGet httpGet = new HttpGet("https://jsonplaceholder.typicode.com/posts/1");
      CloseableHttpResponse response = httpClient.execute(httpGet);
      String responseStr = EntityUtils.toString(response.getEntity());
      return responseStr;
    } catch (Exception e) {
      e.printStackTrace();
      return "Error occurred while processing the request...";
    }
  }
}
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le filtre servlet de Spring Boot ne couvre que les requêtes HTTP. L’agent Java d’OpenTelemetry **auto-instrumente déjà l’essentiel du reste**, dont `@Scheduled`, `@KafkaListener`, `@RabbitListener`, `@JmsListener`, les jobs Spring Batch et les triggers Quartz : vérifiez donc que l’agent est attaché avant tout travail manuel. Lancez avec :

```sh
java -javaagent:opentelemetry-javaagent.jar -jar app.jar
```

Tout ce que l’agent ne couvre pas (pools de threads personnalisés, travail de démarrage dans un `CommandLineRunner`, consommateurs de files manuels, beans de polling de type `BackgroundService`) nécessite un span manuel. Utilisez l’API OpenTelemetry :

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.SpanKind;
import io.opentelemetry.api.trace.StatusCode;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;

@Component
public class EmailWorker {
    private static final Tracer tracer =
        GlobalOpenTelemetry.getTracer("my-service-worker");

    public void processEmail(EmailJob job) {
        Span span = tracer.spanBuilder("email.send")
            .setSpanKind(SpanKind.CONSUMER)
            .setAttribute("messaging.system", "redis")
            .setAttribute("messaging.operation", "process")
            .setAttribute("messaging.destination.name", "emails")
            .setAttribute("code.function", "EmailWorker.processEmail")
            .startSpan();
        try (Scope scope = span.makeCurrent()) {
            sendEmail(job);
            span.setStatus(StatusCode.OK);
        } catch (Exception e) {
            span.recordException(e);
            span.setStatus(StatusCode.ERROR);
            throw e;
        } finally {
            span.end();
        }
    }
}
```

Pour les exécutions CLI ponctuelles de Spring Boot, l’agent Java d’OpenTelemetry vide les spans en attente dans un shutdown hook de la JVM. `SpringApplication.exit(...)` et `System.exit(0)` exécutent tous deux ce hook. Ce n’est pas le cas de `Runtime.halt()` ni de `kill -9` : les derniers spans sont alors perdus.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-springboot" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Spring Boot
</a>
```
