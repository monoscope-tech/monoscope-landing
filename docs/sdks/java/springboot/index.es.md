---
sourceHash: 8c1f106d2a20b910b1169bb6d15290acf5dc010c
title: Springboot
ogTitle: Guía del SDK de Springboot
---

{#Springboot-SDK-Guide}
# Guía del SDK de Springboot

Esta guía muestra cómo conectar el agente Java de OpenTelemetry a tu aplicación Spring Boot e instalar el SDK de monoscope. OpenTelemetry envía traces, métricas y logs. El SDK agrega los detalles de cada solicitud y respuesta, reportes de errores y monitoreo de solicitudes salientes.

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

{#Release-Compatibility}
## Compatibilidad de versiones

Esta guía instala el paquete publicado `2.0.9`. Los [metadatos de Maven Central](https://repo.maven.apache.org/maven2/io/apitoolkit/springboot/apitoolkit-springboot/maven-metadata.xml) indican qué versiones están publicadas. El código fuente del repositorio puede incluir cambios que no están en ese paquete.

Configura el enmascaramiento de forma explícita en esta versión. La captura de bodies sigue siendo opcional. Las query strings y los mensajes de log de la aplicación necesitan sus propias reglas de manejo de datos.

{#Installation}
## Instalación

Agrega la dependencia a la sección `<dependencies>` de tu archivo `pom.xml`:

```xml
<dependency>
  <groupId>io.apitoolkit.springboot</groupId>
  <artifactId>apitoolkit-springboot</artifactId>
  <version>2.0.9</version>
</dependency>
```

{#OpenTelemetry-Setup}
## Configuración de OpenTelemetry

El SDK agrega sus datos a los spans de OpenTelemetry, así que el agente Java de OpenTelemetry tiene que estar conectado. Descarga el agente:

```sh
curl -L -O https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

{#Set-Up-OpenTelemetry-Variables}
### Configura las variables de OpenTelemetry

Define tu API key y el endpoint de monoscope:

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Reemplaza <code>YOUR_API_KEY</code> por una API key de <b>Settings &gt; API Keys</b> en monoscope.</p>
</div>
```

Ejecuta la aplicación con el agente conectado:

```sh
java -javaagent:<PATH-TO>/opentelemetry-javaagent.jar -jar target/your_app.jar
```

O, con Maven:

```sh
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-javaagent:<PATH-TO>/opentelemetry-javaagent.jar"
```

{#monoscope-SDK-Configuration}
## Configuración del SDK de monoscope

Configura el SDK con estas propiedades opcionales en tu archivo `src/main/resources/application.properties`:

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

Luego agrega la anotación `@EnableAPIToolkit` a la clase de tu aplicación:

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
## Enmascaramiento de datos sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>El paquete publicado <code>2.0.9</code> no incluye los valores predeterminados de enmascaramiento automático de headers que tiene el código fuente más reciente del repositorio. Configura de forma explícita <code>authorization,cookie,set-cookie,proxy-authorization,x-api-key</code>. Usa nombres en minúsculas y revisa una solicitud sintética antes de enviar tráfico real.</p>
</div>

Si tienes campos sensibles que no deben enviarse a los servidores de monoscope, puedes marcarlos para enmascararlos (esos campos nunca salen de tus servidores).

Para marcar un campo para enmascararlo con este SDK, agrega opciones de configuración al archivo `application.properties` con las rutas de los campos que quieres enmascarar. Hay tres argumentos para configurar qué se enmascara:

1. `redactHeaders`: una lista de claves de headers HTTP.
2. `redactRequestBody`: una lista de JSONPaths del body de la solicitud.
3. `redactResponseBody`: una lista de JSONPaths del body de la respuesta.

```=html
<hr />
```

JSONPath es un lenguaje de consulta para seleccionar y extraer datos de archivos JSON. Por ejemplo, dado este objeto JSON de ejemplo con datos de un usuario:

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

Estas serían expresiones JSONPath válidas:

{class="docs-table"}
:::
| JSONPath | Descripción |
| -------- | ----------- |
| `$.user.addresses[*].zip` | En este caso, monoscope reemplaza el campo `zip` de todos los objetos de la lista `addresses` dentro del objeto `user` por el string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | En este caso, monoscope reemplaza todo el objeto `credit_card` dentro del objeto `user` por el string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Para saber más sobre JSONPath, consulta la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentación oficial</a> o usa este <a href="https://jsonpath.com?ref=monoscope" target="_blank">evaluador de JSONPath</a> para validar tus expresiones JSONPath. </p>
  <p><b>También puedes usar nuestra <a href="/tools/json-redacter/">herramienta de enmascaramiento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver cómo quedan los datos que tu API envía a monoscope después de enmascarar cualquier objeto JSON</b>.</p>
</div>
<hr />
```

Así se vería la configuración con campos enmascarados:

```properties
apitoolkit.redactHeaders=authorization,cookie,set-cookie,proxy-authorization,x-api-key
apitoolkit.redactRequestBody=$.user.email,$.user.addresses
apitoolkit.redactResponseBody=$.users[*].email,$.users[*].credit_card
```

```=html
<div class="callout">
  <p><i class="fa-regular  fa-circle-info"></i> <b>Nota</b></p>
  <ul>
    <li>La propiedad <code>apitoolkit.redactHeaders</code> es una lista separada por comas. Usa nombres de headers en minúsculas con el paquete publicado 2.0.9.</li>
    <li>Las propiedades <code>apitoolkit.redactRequestBody</code> y <code>apitoolkit.redactResponseBody</code> esperan una lista de <b>JSONPaths como strings</b>.</li>
    <li>La lista de elementos a enmascarar se aplica a todas las solicitudes y respuestas de todos los endpoints de tu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de errores

Con monoscope puedes rastrear y reportar errores no manejados o no capturados, problemas de la API y anomalías en distintas partes de tu aplicación. Así puedes asociar más detalle y contexto de tu backend a cualquier solicitud de un cliente que falle.

Para reportar un error manualmente, llama al método estático `APErrors.reportError()` con el `request` y la excepción:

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
## Monitoreo de solicitudes salientes

Las solicitudes salientes son las llamadas a APIs externas que haces desde tu API. De forma predeterminada, monoscope monitorea todas las solicitudes que se hacen desde tu aplicación y todas aparecen en la página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver solo las solicitudes salientes, abre la pestaña **Outgoing** del [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada solicitud saliente enlaza con la solicitud entrante que la originó.

Para monitorear las solicitudes salientes hechas con el cliente HTTP de Apache, usa la clase `ObserveRequest`. Crea una instancia y luego llama a `createHttpClient()` con el `request` actual y un patrón de ruta de URL opcional (para URLs con parámetros de ruta):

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
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

El filtro de servlet de Spring Boot solo cubre las solicitudes HTTP. El agente Java de OpenTelemetry **ya instrumenta automáticamente casi todo lo demás**, incluidos `@Scheduled`, `@KafkaListener`, `@RabbitListener`, `@JmsListener`, los jobs de Spring Batch y los triggers de Quartz, así que comprueba que el agente esté conectado antes de hacer trabajo manual. Ejecuta con:

```sh
java -javaagent:opentelemetry-javaagent.jar -jar app.jar
```

Lo que el agente no cubre (pools de hilos propios, trabajo de arranque en `CommandLineRunner`, consumidores de colas manuales, beans que hacen polling al estilo `BackgroundService`) necesita un span manual. Usa la API de OpenTelemetry:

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

En ejecuciones puntuales de una CLI con Spring Boot, el agente Java de OpenTelemetry envía los spans pendientes en un shutdown hook de la JVM. Tanto `SpringApplication.exit(...)` como `System.exit(0)` ejecutan ese hook. `Runtime.halt()` y `kill -9` no lo hacen, así que se pierden los últimos spans.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-springboot" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Spring Boot
</a>
```
