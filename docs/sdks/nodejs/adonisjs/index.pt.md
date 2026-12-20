---
sourceHash: 3ca655be95276f730be93693458b9b131e5ea4de
title: AdonisJs
ogTitle: Guia de integração com AdonisJs
---

{#AdonisJs-Integration-Guide}
# Guia de integração com AdonisJs

Integre a sua aplicação AdonisJs ao monoscope pelo OpenTelemetry para enviar logs, métricas e traces ao monoscope.

Para começar, você precisa da biblioteca do OpenTelemetry para Node.js e de uma configuração básica.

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

{#Installation}
## Instalação

Instale o SDK do monoscope para Adonis, a API do OpenTelemetry e o pacote de auto-instrumentação:

```sh
npm install --save @monoscopetech/adonis @opentelemetry/api @opentelemetry/auto-instrumentations-node
```

{#OpenTelemetry-Configuration}
## Configuração do OpenTelemetry

Este módulo é configurado por variáveis de ambiente. Muitos aspectos do comportamento da auto-instrumentação, como detectores de recursos, exportadores, headers de propagação de contexto de trace e muito mais, podem ser ajustados conforme a sua necessidade.

Adicione as seguintes variáveis de ambiente ao seu arquivo `.env`:

```sh
# Specifies the endpoint URL for the OpenTelemetry collector.
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
# Specifies the name of the service.
OTEL_SERVICE_NAME="{YOUR_SERVICE_NAME}"
# Adds your API KEY to the resource.
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
# Specifies the protocol to use for the OpenTelemetry exporter.
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
# disable some auto instrumentation libraries
OTEL_NODE_DISABLED_INSTRUMENTATIONS=net,connect,dns,fs
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>A ordem de importação importa:</b> o módulo <code>@opentelemetry/auto-instrumentations-node/register</code> lê as variáveis de ambiente no momento da importação. Se você usa um arquivo <code>.env</code>, importe <code>dotenv/config</code> primeiro. Se não usa um arquivo <code>.env</code>, garanta que as variáveis de ambiente <code>OTEL_*</code> estejam definidas antes de iniciar a aplicação (por exemplo, pela linha de comando, pelo Docker ou pela sua plataforma de deploy).</p>
</div>
```

{#Set-Up-the-Adonis-Middleware}
## Configure o middleware do Adonis

O middleware adiciona um span para cada requisição, além da instrumentação do OpenTelemetry. O span guarda os detalhes da requisição e da resposta, incluindo os bodies.

Crie um arquivo `config/apitoolkit.ts` (ou `.js`) que exporte um objeto `defineConfig`. O middleware lê as opções da chave de configuração `apitoolkit`, então o arquivo precisa se chamar `apitoolkit`:

```js
import { defineConfig } from "@monoscopetech/adonis";
import axios from "axios";

export default defineConfig({
  captureResponseBody: true,
  serviceName: "my-service",
  monitorAxios: axios, // Optional: Use this to monitor all axios requests from your server
});
```

Depois, adicione o cliente à lista de middlewares globais em `start/kernel.ts` (ou `.js`):

```js
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register";

import server from "@adonisjs/core/services/server";
import Monoscope from "@monoscopetech/adonis";

const client = new Monoscope();

server.use([
  () => import("#middleware/container_bindings_middleware"),
  () => import("#middleware/force_json_response_middleware"),
  () => import("@adonisjs/cors/cors_middleware"),
  () => client.middleware(),
]);
```

{#Configuration-Options}
#### Opções de configuração

Passe estes campos opcionais para `defineConfig` em `config/apitoolkit.ts`:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `debug` | Defina como `true` para ativar o modo de debug. |
| `tags` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `serviceName` | O nome da sua aplicação, como string. |
| `serviceVersion` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `redactHeaders` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `redactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `captureRequestBody` | Padrão `false`. Defina como true para capturar o body da requisição. |
| `captureResponseBody` | Padrão `false`. Defina como true para capturar o body da resposta. |
| `monitorAxios` | Instância do Axios a monitorar. |
:::

{#Error-Reporting}
## Relatório de erros

Reportar erros acrescenta contexto do backend a uma requisição com falha.

Para reportar erros, primeiro ative o [asyncLocalStorage](https://docs.adonisjs.com/guides/concepts/async-local-storage){target="\_blank" rel="noopener noreferrer"} no seu projeto AdonisJS, definindo `useAsyncLocalStorage` como `true` no arquivo `config/app.js|ts`, assim:

```js
export const http = defineConfig({
  useAsyncLocalStorage: true,
  // Other configs...
});
```

Depois, chame `reportError(error)` no seu exception handler para reportar todos os erros não capturados de uma requisição:

```js
import { HttpContext, ExceptionHandler } from "@adonisjs/core/http";
import { reportError } from "@monoscopetech/adonis";

export default class HttpExceptionHandler extends ExceptionHandler {
  async handle(error: unknown, ctx: HttpContext) {
    return super.handle(error, ctx);
  }

  async report(error: unknown, ctx: HttpContext) {
    // Report all uncaught errors to monoscope
    reportError(error);
    return super.report(error, ctx);
  }
}
```

{#Manual-Error-Reporting}
#### Relatório manual de erros

Para reportar um erro manualmente, chame `reportError(error)`:

```ts
import router from "@adonisjs/core/services/router";
import { reportError } from "@monoscopetech/adonis";
router.get("/", async () => {
  try {
    throw new Error("something went wrong");
    return res.data;
  } catch (error) {
    // report the error to monoscope
    reportError(error);
    return { message: "something went wrong" };
  }
});
```

{#Tracking-Sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, o `session.id` é propagado e marcado automaticamente. O SDK para navegador adiciona o header W3C `baggage` às requisições fetch/XHR de saída. O middleware do monoscope o lê e define o atributo OTel padrão `session.id` no span da requisição.

{#Monitoring-Axios-Requests}
## Monitoramento de requisições do Axios

O monoscope pode monitorar requisições HTTP de saída feitas com bibliotecas como o Axios, globalmente ou por requisição.

{#Global-Monitoring}
### Monitoramento global

Para monitorar todas as requisições de saída do Axios, defina a opção `monitorAxios` em `config/apitoolkit.ts`.

```typescript
import { defineConfig } from "@monoscopetech/adonis";
import axios from "axios";

export default defineConfig({
  captureResponseBody: true,
  serviceName: "my-service",
  monitorAxios: axios, // Optional: Use this to monitor all axios requests from your server
});
```

Com isso, o monoscope monitora todas as requisições do Axios no seu servidor.

{#Per-Request-Monitoring}
### Monitoramento por requisição

Para monitorar uma requisição específica do Axios, use a função `observeAxios`.

```typescript
import router from "@adonisjs/core/services/router";
import { observeAxios } from "@monoscopetech/adonis";
import axios from "axios";
router.get("/", async () => {
  const res = await observeAxios({
    urlWildcard: "/todos/:todoId",
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  return res.data;
});
```

Use `urlWildcard` para URLs com parâmetros de caminho dinâmicos. Assim, o monoscope agrupa as requisições ao mesmo endpoint.

{#All-observeAxios-Options}
#### Todas as opções de `observeAxios`

Esta é a lista completa de opções da função `observeAxios`:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `urlWildcard` | `optional` O padrão de rota da URL, se ela tiver parâmetros de caminho dinâmicos. |
| `redactHeaders` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `redactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
:::

{#Example}
#### Exemplo

```typescript
import router from "@adonisjs/core/services/router";
import { observeAxios } from "@monoscopetech/adonis";
import axios from "axios";
router.get("/", async () => {
  const res = await observeAxios({
    urlWildcard: "/todos/:todoId",
    redactHeaders: ["Authorization"],
    redactResponseBody: ["$.credit_card_number"],
    redactRequestBody: ["$.password"]
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  return res.data;
});
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

O middleware do AdonisJS cobre apenas requisições HTTP. Workers do `@rlanz/bull-queue`, comandos agendados e scripts de CLI do Ace independentes ficam invisíveis até que você envolva cada handler em um span. Instrumente sempre esses pontos junto com as rotas HTTP.

Use a API de tracer padrão do OpenTelemetry diretamente no seu processador de fila ou comando agendado. Com um span pai ativo, a auto-instrumentação captura automaticamente as chamadas HTTP e de banco de dados que vêm depois.

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { JobHandlerContract } from "@rlanz/bull-queue/types";

const tracer = trace.getTracer("my-service-worker");

export default class SendEmail implements JobHandlerContract {
  async handle(payload: { to: string }) {
    return tracer.startActiveSpan(
      "email.send",
      {
        attributes: {
          "messaging.system": "bullmq",
          "messaging.operation": "process",
          "messaging.destination.name": "emails",
          "code.function": "SendEmail.handle",
        },
      },
      async (span) => {
        try {
          await this.sendEmail(payload);
          span.setStatus({ code: SpanStatusCode.OK });
        } catch (err) {
          span.recordException(err as Error);
          span.setStatus({ code: SpanStatusCode.ERROR });
          throw err;
        } finally {
          span.end();
        }
      }
    );
  }
}
```

O mesmo wrapper vale para comandos agendados e qualquer tarefa independente do Ace. Em comandos de CLI de execução única, garanta que o SDK do OTel seja encerrado (`await sdk.shutdown()`) antes de o processo terminar, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dicas</b></p>
  <ol>
  <li>
  No momento, só os traces podem ser configurados por variáveis de ambiente. Veja as issues abertas de <a href="https://github.com/open-telemetry/opentelemetry-js/issues/4551">métricas</a> e de <a href="https://github.com/open-telemetry/opentelemetry-js/issues/4552">logs</a> para saber mais.
  </li>
 <li>
  Por padrão, todos os <a href="https://opentelemetry.io/docs/languages/js/resources/">detectores de recursos</a> do SDK estão ativados. Você pode mudar isso com a variável de ambiente <code>OTEL_NODE_RESOURCE_DETECTORS</code>, ativando detectores específicos ou desativando todos.
 </li>
  </ol>
</div>
```

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/adonis" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Adonis
</a>
```
