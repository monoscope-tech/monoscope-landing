---
sourceHash: c253a6b56eb0a019455a4626d100b2802db7a351
title: Spring Boot
ogTitle: Guia do SDK para Spring Boot
---

{#Springboot-SDK-Guide}
# Guia do SDK para Spring Boot

Este guia mostra como anexar o agente Java do OpenTelemetry à sua aplicação Spring Boot e instalar o SDK do monoscope. O OpenTelemetry envia traces, métricas e logs. O SDK acrescenta detalhes de requisição e resposta, relatórios de erro e monitoramento de requisições de saída.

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

{#Release-Compatibility}
## Compatibilidade de versões

Este guia instala o pacote publicado `2.0.9`. Os [metadados do Maven Central](https://repo.maven.apache.org/maven2/io/apitoolkit/springboot/apitoolkit-springboot/maven-metadata.xml) identificam as versões publicadas. O código-fonte do repositório pode conter mudanças que não estão nesse pacote.

Configure o mascaramento explicitamente nesta versão. A captura de bodies continua opcional (opt-in). Query strings e mensagens de log da aplicação precisam de regras próprias de tratamento de dados.

{#Installation}
## Instalação

Adicione a dependência à seção `<dependencies>` do seu arquivo `pom.xml`:

```xml
<dependency>
  <groupId>io.apitoolkit.springboot</groupId>
  <artifactId>apitoolkit-springboot</artifactId>
  <version>2.0.9</version>
</dependency>
```

{#OpenTelemetry-Setup}
## Configuração do OpenTelemetry

O SDK adiciona os dados dele aos spans do OpenTelemetry, então o agente Java do OpenTelemetry precisa estar anexado. Baixe o agente:

```sh
curl -L -O https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

{#Set-Up-OpenTelemetry-Variables}
### Configure as variáveis do OpenTelemetry

Defina a sua chave de API e o endpoint do monoscope:

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Substitua <code>YOUR_API_KEY</code> por uma chave de API de <b>Settings &gt; API Keys</b> no monoscope.</p>
</div>
```

Rode a aplicação com o agente anexado:

```sh
java -javaagent:<PATH-TO>/opentelemetry-javaagent.jar -jar target/your_app.jar
```

Ou, com Maven:

```sh
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-javaagent:<PATH-TO>/opentelemetry-javaagent.jar"
```

{#monoscope-SDK-Configuration}
## Configuração do SDK do monoscope

Configure o SDK com estas propriedades opcionais no seu arquivo `src/main/resources/application.properties`:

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

Depois, adicione a anotação `@EnableAPIToolkit` à classe da sua aplicação:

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
## Mascaramento de dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>O pacote publicado <code>2.0.9</code> não traz os padrões automáticos de mascaramento de headers que existem no código-fonte mais recente do repositório. Configure explicitamente <code>authorization,cookie,set-cookie,proxy-authorization,x-api-key</code>. Use nomes em minúsculas e inspecione uma requisição sintética antes de enviar tráfego real.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para marcar um campo para mascaramento com este SDK, adicione opções de configuração ao arquivo `application.properties` com os caminhos dos campos que devem ser mascarados. Há três argumentos para configurar o que é mascarado:

1. `redactHeaders`: uma lista de nomes de headers HTTP.
2. `redactRequestBody`: uma lista de JSONPaths do body da requisição.
3. `redactResponseBody`: uma lista de JSONPaths do body da resposta.

```=html
<hr />
```

JSONPath é uma linguagem de consulta usada para selecionar e extrair dados de arquivos JSON. Por exemplo, dado o seguinte objeto JSON de exemplo com dados de usuário:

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

Exemplos de expressões JSONPath válidas:

{class="docs-table"}
:::
| JSONPath | Descrição |
| -------- | ----------- |
| `$.user.addresses[*].zip` | Neste caso, o monoscope substitui o campo `zip` em todos os objetos da lista `addresses` dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | Neste caso, o monoscope substitui o objeto `credit_card` inteiro dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Para saber mais sobre JSONPaths, consulte a <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentação oficial</a> ou use este <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a> para validar as suas expressões JSONPath. </p>
  <p><b>Você também pode usar a nossa <a href="/tools/json-redacter/">ferramenta de mascaramento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver como ficam os dados finais enviados da sua API ao monoscope depois de mascarar qualquer objeto JSON</b>.</p>
</div>
<hr />
```

Veja um exemplo de configuração com campos mascarados:

```properties
apitoolkit.redactHeaders=authorization,cookie,set-cookie,proxy-authorization,x-api-key
apitoolkit.redactRequestBody=$.user.email,$.user.addresses
apitoolkit.redactResponseBody=$.users[*].email,$.users[*].credit_card
```

```=html
<div class="callout">
  <p><i class="fa-regular  fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>A propriedade <code>apitoolkit.redactHeaders</code> é uma lista separada por vírgulas. Use nomes de headers em minúsculas no pacote publicado 2.0.9.</li>
    <li>As propriedades <code>apitoolkit.redactRequestBody</code> e <code>apitoolkit.redactResponseBody</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar vale para todas as requisições e respostas de todos os endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

Com o monoscope, você rastreia e reporta erros não tratados ou não capturados, problemas de API e anomalias em diferentes partes da sua aplicação. Isso ajuda a associar mais detalhes e contexto do seu backend a qualquer requisição de cliente que falhar.

Para reportar um erro manualmente, chame o método estático `APErrors.reportError()` com a `request` e a exceção:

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
## Monitoramento de requisições de saída

Requisições de saída são as chamadas a APIs externas que a sua API faz. Por padrão, o monoscope monitora todas as requisições de saída que a sua aplicação faz, e todas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar requisições de saída feitas com o cliente HTTP do Apache, use a classe `ObserveRequest`. Crie uma instância e chame `createHttpClient()` com a `request` atual e um padrão de caminho de URL opcional (para URLs com parâmetros de caminho):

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
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

O filtro de servlet do Spring Boot cobre apenas requisições HTTP. O agente Java do OpenTelemetry **já instrumenta automaticamente quase todo o resto**, incluindo `@Scheduled`, `@KafkaListener`, `@RabbitListener`, `@JmsListener`, jobs do Spring Batch e triggers do Quartz. Por isso, confirme que o agente está anexado antes de fazer qualquer trabalho manual. Rode com:

```sh
java -javaagent:opentelemetry-javaagent.jar -jar app.jar
```

O que o agente não cobre (pools de threads próprios, trabalho de inicialização em `CommandLineRunner`, consumidores de fila manuais, beans de polling no estilo `BackgroundService`) precisa de um span manual. Use a API do OpenTelemetry:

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

Em execuções únicas de CLI com Spring Boot, o agente Java do OpenTelemetry descarrega os spans pendentes em um shutdown hook da JVM. `SpringApplication.exit(...)` e `System.exit(0)` executam esse hook. `Runtime.halt()` e `kill -9` não executam, e os últimos spans se perdem.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-springboot" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Spring Boot
</a>
```
