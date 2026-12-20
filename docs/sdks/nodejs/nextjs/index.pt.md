---
sourceHash: f84904b57c5e315458183067ce861dca3d44b40c
title: NextJs
ogTitle: Guia de integração com NextJs
---

{#NextJs-Integration-Guide}
# Guia de integração com NextJs

O SDK do monoscope para Next.js monitora as requisições HTTP das suas aplicações Next.js. Ele se apoia na instrumentação do OpenTelemetry para criar spans personalizados para cada requisição, capturando detalhes como os bodies da requisição e da resposta, os headers e os códigos de status. Ele também monitora requisições de saída e reporta erros.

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

Instale o SDK do monoscope para Next.js, a API do OpenTelemetry e o `@vercel/otel`:

```sh
npm install --save @monoscopetech/next @opentelemetry/api @vercel/otel
```

{#Set-Up-OpenTelemetry}
## Configure o OpenTelemetry

O OpenTelemetry envia traces, métricas e logs ao monoscope. Adicione estas variáveis de ambiente ao seu arquivo `.env`:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf" #Specifies the protocol to use for the OpenTelemetry exporter.
```

{#Register-OpenTelemetry-in-instrumentationts}
### Registre o OpenTelemetry em `instrumentation.ts`

Crie `instrumentation.ts` (ou `.js`) na raiz do projeto, ou em `src` se você usa um diretório `src`:

```js
import { registerOTel } from "@vercel/otel";

export function register() {
  registerOTel("{YOUR_PROJECT_NAME}");
}
```

{#HTTP-Requests-Monitoring}
### Monitoramento de requisições HTTP

Os wrappers do monoscope registram os headers, o tempo de resposta, o código de status e os bodies da requisição e da resposta de cada requisição.

Envolva as suas rotas com `withMonoscopeAppRouter` no App Router, ou com `withMonoscopePagesRouter` no Pages Router.

{#App-Router-Example}
#### Exemplo com App Router

```ts
import { withMonoscopeAppRouter } from "@monoscopetech/next";
import { NextRequest, NextResponse } from "next/server";
async function handleRequest(req: NextRequest) {
  return NextResponse.json({ message: "hello world" });
}

// Optional configuration
const config = {
  captureResponseBody: true,
}
export const GET = withMonoscopeAppRouter(handleRequest, config);

```

{#Pages-Router-Example}
#### Exemplo com Pages Router

```ts
import type { NextApiRequest, NextApiResponse } from "next";
import { withMonoscopePagesRouter } from "@monoscopetech/next";

function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ message: "Hello from Next.js!" });
}

// Optional configuration
const config = {
  captureResponseBody: true,
}

export default withMonoscopePagesRouter(handler, config);
```

{#Configuration-Options}
#### Opções de configuração

Passe um objeto com estes campos opcionais como segundo argumento do wrapper:

{class="docs-table"}
:::
| Opção | Descrição |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `debug` | Defina como `true` para ativar o modo de debug. |
| `serviceName` | O nome da sua aplicação, como string. |
| `tags` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `serviceVersion` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `redactHeaders` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redactResponseBody` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `redactRequestBody` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `captureRequestBody` | Padrão `false`. Defina como `true` para capturar o body da requisição. |
| `captureResponseBody` | Padrão `false`. Defina como `true` para capturar o body da resposta. |
:::

{#Reporting-Errors}
## Relatório de erros

O monoscope detecta muitos problemas de API automaticamente. Reportar erros acrescenta contexto do backend a uma requisição com falha, como fazem o Sentry e o Bugsnag. Para reportar um erro, chame `reportError`.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withMonoscopeAppRouter, reportError } from "@monoscopetech/next";
async function handleRequest(req: NextRequest) {
  try {
    throw new Error("Something went wrong");
  } catch (e) {
    // reportError sends the error to monoscope
    reportError(e);
  }

  return NextResponse.json({ message: "hello world" });
}

export const GET = withMonoscopeAppRouter(handleRequest);
```

{#Identifying-users-tenants}
## Identificação de usuários e tenants

Anexe o usuário autenticado e o tenant a cada span de requisição para filtrar, agrupar e buscar por identidade no dashboard (por exemplo, "todos os erros de `user.email = jane@acme.com`"). Chame `setUser` e `setTenant` dentro de um route handler envolvido por `withMonoscopeAppRouter` ou `withMonoscopePagesRouter`. O SDK grava esses dados no span da requisição ativa com as chaves de atributo padrão (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```ts
import { withMonoscopeAppRouter, setUser, setTenant } from "@monoscopetech/next";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

async function handler() {
  const session = await getSession();
  if (session?.user) {
    setUser({
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    });
    setTenant({ id: session.user.orgId, name: session.user.orgName });
  }
  return NextResponse.json({ ok: true });
}

export const GET = withMonoscopeAppRouter(handler);
```

Os dois helpers ignoram campos undefined/null, então informações parciais funcionam. Eles precisam rodar dentro de um handler envolvido por `withMonoscopeAppRouter`/`withMonoscopePagesRouter`. Chamadas fora desse escopo registram um aviso e não fazem nada.

{#Tracking-Sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, **o `session.id` é propagado e marcado automaticamente**, sem nenhum código no Next.js. O SDK para navegador injeta o header W3C `baggage` em cada fetch/XHR de saída, e o wrapper do monoscope o extrai e marca o span da requisição com o atributo OTel padrão `session.id`.

Para sessões só no servidor (server components sem o SDK para navegador ou o seu próprio esquema de sessão), defina o ID da sessão junto com o usuário e o tenant no span da requisição ativa. Os três juntos, **quem**, **qual organização** e **qual sessão**, são o que torna um trace pesquisável e reproduzível no dashboard:

```ts
import { withMonoscopeAppRouter, setUser, setTenant, setSession } from "@monoscopetech/next";
import { getSession } from "@/lib/auth";

async function handler() {
  const session = await getSession();
  if (session?.user) {
    setUser({ id: session.user.id, email: session.user.email, name: session.user.name });
    setTenant({ id: session.user.orgId, name: session.user.orgName });
  }
  if (session?.id) setSession(session.id);
  // ...
}

export const GET = withMonoscopeAppRouter(handler);
```

`setSession` grava o atributo padrão `session.id` no span da requisição ativa. Chamadas fora de um handler envolvido não fazem nada.

{#Monitoring-Axios-Requests}
## Monitoramento de requisições do Axios

Para monitorar uma requisição de saída específica do Axios, use a função `observeAxios`.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { withMonoscopeAppRouter, observeAxios } from "@monoscopetech/next";

async function handleRequest(req: NextRequest) {
  // Observe an Axios request
  const response = await observeAxios({
    urlWildcard: "/todos/:id",
  }).get("https://jsonplaceholder.typicode.com/todos/1");

  return NextResponse.json({ data: response.data });
}

export const GET = withMonoscopeAppRouter(handleRequest);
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

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

O wrapper do Next.js cobre apenas route handlers e páginas. Server Actions, jobs do Vercel Cron (`/api/cron/*` disparados externamente continuam sendo HTTP, mas nada que rode fora do ciclo da requisição é), processos de worker separados e scripts de CLI ficam invisíveis até que você envolva cada handler em um span. Instrumente sempre esses pontos junto com as rotas HTTP.

Use a API de tracer padrão do OpenTelemetry diretamente no handler do worker ou do cron. Com um span pai ativo, a auto-instrumentação captura automaticamente as chamadas HTTP e de banco de dados que vêm depois.

```ts
// worker.ts — separate process started via `node worker.js`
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

Para Server Actions chamadas fora de uma requisição normal (`'use server'` em um contexto de segundo plano), vale o mesmo wrapper `tracer.startActiveSpan`. Em scripts de CLI ou de execução única, chame `await sdk.shutdown()` antes de o processo terminar, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/nextjs" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para NextJs
</a>
```
