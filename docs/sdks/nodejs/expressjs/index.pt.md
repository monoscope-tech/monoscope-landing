---
sourceHash: df0cced603dbdf0af12a960ab1713a47f6774e67
title: ExpressJs
ogTitle: Guia de integração com ExpressJs
---

{#ExpressJs-Integration-Guide}
# Guia de integração com ExpressJs

O middleware do monoscope para Express monitora as requisições HTTP das suas aplicações Express. Ele se apoia na instrumentação do OpenTelemetry para criar spans personalizados para cada requisição, capturando detalhes como os bodies da requisição e da resposta, os headers e os códigos de status. Ele também monitora requisições de saída e reporta erros automaticamente.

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

Instale o SDK do monoscope para Express, a API do OpenTelemetry e o pacote de auto-instrumentação:

```sh
npm install --save @monoscopetech/express @opentelemetry/api @opentelemetry/auto-instrumentations-node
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

{#Set-Up-the-Express-Middleware}
## Configure o middleware do Express

O middleware adiciona um span para cada requisição, além da instrumentação do OpenTelemetry. O span guarda os detalhes da requisição e da resposta, incluindo os bodies.

```js
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope } from "@monoscopetech/express";
import axios from "axios";

const app = express();
const monoscopeClient = Monoscope.NewClient({
  monitorAxios: axios, // Optional: Use this to monitor Axios requests
  redactHeaders: ["Authorization"],
  redactResponseBody: ["$.credit_card_number"],
  redactRequestBody: ["$.password"],
});

// Add middleware for request monitoring
app.use(monoscopeClient.middleware);

app.get("/", async (req, res) => {
  // This axios request is monitored and appears in the monoscope Explorer
  const response = await axios.get(
    "https://jsonplaceholder.typicode.com/todos/1"
  );
  res.json(response.data);
});

// automatically report unhandled errors along with the request data
app.use(monoscopeClient.errorMiddleware);

app.listen(3000, () => {
  console.log("Example app listening on port 3000!");
});
```

{#Configuration-Options}
#### Opções de configuração

Você pode passar para a função do middleware um objeto com os seguintes campos opcionais:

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

{#Reporting-Errors}
## Relatório de erros

O monoscope detecta muitos problemas de API automaticamente. Reportar erros acrescenta contexto do backend a uma requisição com falha, como fazem o Sentry e o Bugsnag.

Para reportar erros não capturados automaticamente, adicione `errorMiddleware` logo depois dos seus controllers. O monoscope então liga cada erro não capturado à requisição dele.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope } from "@monoscopetech/express";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const monoscopeClient = Monoscope.NewClient({});

app.use(monoscopeClient.middleware);

app.get("/", (req, res) => {});

// The error handler must be before any other error middleware and after all controllers
app.use(monoscopeClient.errorMiddleware);

app.listen(3000, () => {
  console.log("Example app listening on port 3000");
});
```

Para reportar um erro manualmente dentro de uma requisição, chame `reportError`.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope, reportError } from "@monoscopetech/express";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const monoscopeClient = Monoscope.NewClient({
  serviceName: "my-service",
});

app.use(monoscopeClient.middleware);

app.get("/", (req, res) => {
  try {
    throw new Error("Something went wrong");
    res.send("hello world");
  } catch (error) {
    // Manually report the error to monoscope
    reportError(error);
    res.send("Something went wrong");
  }
});

app.listen(3000, () => {
  console.log("Example app listening on port 3000");
});
```

{#Identifying-users-tenants}
## Identificação de usuários e tenants

Anexe o usuário autenticado e o tenant a cada span de requisição para filtrar, agrupar e buscar por identidade no dashboard (por exemplo, "todos os erros de `user.email = jane@acme.com`"). Chame `setUser` e `setTenant` em qualquer handler ou middleware que rode depois da sua camada de autenticação. O SDK grava esses dados no span da requisição ativa com as chaves de atributo padrão (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```ts
import { setUser, setTenant } from "@monoscopetech/express";

app.use((req, res, next) => {
  if (req.user) {
    setUser({
      id: req.user.id,
      email: req.user.email,
      name: req.user.fullName,
    });
    setTenant({ id: req.user.orgId, name: req.user.orgName });
  }
  next();
});
```

Os dois helpers ignoram campos undefined/null, então informações parciais funcionam. Eles precisam rodar dentro de uma requisição tratada pelo middleware do monoscope. Chamadas fora desse escopo registram um aviso e não fazem nada.

{#Tracking-Sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, **o `session.id` é propagado e marcado automaticamente**, sem nenhum código no Express. O SDK para navegador injeta o header W3C `baggage` em cada fetch/XHR de saída, e o middleware do monoscope o extrai e marca o span da requisição. A sessão aparece junto com os traces do backend no atributo OTel padrão `session.id`, para que você possa filtrar, agrupar e reproduzir tudo de ponta a ponta.

Para sessões só no servidor (jobs em segundo plano, SSR sem o SDK para navegador ou o seu próprio esquema de sessão), defina o ID da sessão junto com o usuário e o tenant no span da requisição ativa. Os três juntos, **quem**, **qual organização** e **qual sessão**, são o que torna um trace pesquisável e reproduzível no dashboard:

```ts
import { setUser, setTenant, setSession } from "@monoscopetech/express";

app.use((req, res, next) => {
  if (req.user) {
    setUser({ id: req.user.id, email: req.user.email, name: req.user.fullName });
    setTenant({ id: req.user.orgId, name: req.user.orgName });
  }
  if (req.session?.id) setSession(req.session.id);
  next();
});
```

`setSession` grava o atributo padrão `session.id` no span da requisição ativa. Chamadas fora do escopo do middleware do monoscope não fazem nada.

{#Monitoring-Axios-Requests}
## Monitoramento de requisições do Axios

O monoscope pode monitorar requisições HTTP de saída feitas com bibliotecas como o Axios, globalmente ou por requisição.

{#Global-Monitoring}
### Monitoramento global

Para monitorar todas as requisições de saída do Axios, defina a opção `monitorAxios` ao criar o cliente.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope } from "@monoscopetech/express";
import axios from "axios";
const app = express();

const monoscopeClient = Monoscope.NewClient({
  monitorAxios: axios, // Optional: Use this to monitor Axios requests
});
```

Com isso, o monoscope monitora todas as requisições do Axios no seu servidor.

{#Per-Request-Monitoring}
### Monitoramento por requisição

Para monitorar uma requisição específica do Axios, use a função `observeAxios`.

```typescript
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register"; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope, observeAxios } from "@monoscopetech/express";

const app = express();
const monoscopeClient = Monoscope.NewClient({ serviceName: "my-service" });

app.use(monoscopeClient.middleware);
app.get("/", async (req, res) => {
  const response = await observeAxios({
    urlWildcard: "/todos/:id",
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  res.json(response.data);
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
import "dotenv/config";
import '@opentelemetry/auto-instrumentations-node/register'; // IMPORTANT: Do this as early as possible in your server
import express from "express";
import { Monoscope, observeAxios } from "@monoscopetech/express";

const app = express();
const monoscopeClient = Monoscope.NewClient({serviceName: "my-service"});

app.use(monoscopeClient.middleware);
app.get("/", async (req, res) => {
  const response = await observeAxios({
    urlWildcard: "/todos/:id",
    redactHeaders: ["Authorization"],
    redactResponseBody: ["$.credit_card_number"],
    redactRequestBody: ["$.password"]
  }).get("https://jsonplaceholder.typicode.com/todos/1");
  res.json(response.data);
})
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

O middleware do Express cobre apenas requisições HTTP. Jobs do BullMQ / Bull / Agenda, agendadores `node-cron`, consumidores de fila e scripts de CLI independentes ficam invisíveis até que você envolva cada handler em um span. Instrumente sempre esses pontos junto com as rotas HTTP: sem isso, metade do seu trabalho em produção fica sem observabilidade.

Use a API de tracer padrão do OpenTelemetry. Com um span pai ativo, a auto-instrumentação captura automaticamente as chamadas HTTP e de banco de dados que vêm depois.

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { Worker } from "bullmq";

const tracer = trace.getTracer("my-service-worker");

new Worker("emails", async (job) => {
  return tracer.startActiveSpan(
    `email.${job.name}`,
    {
      attributes: {
        "messaging.system": "bullmq",
        "messaging.operation": "process",
        "messaging.destination.name": "emails",
        "messaging.message.id": job.id,
        "code.function": job.name,
      },
    },
    async (span) => {
      try {
        await sendEmail(job.data);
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
});
```

O mesmo padrão funciona para `node-cron`, Agenda, `setInterval` puro ou qualquer worker próprio: envolva o corpo do handler em `tracer.startActiveSpan`. Em scripts de CLI ou de execução única, chame `await sdk.shutdown()` (ou o equivalente) antes de o processo terminar, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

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
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/express" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Express
</a>
```
