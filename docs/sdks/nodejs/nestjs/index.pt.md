---
sourceHash: 7b7cb9fbb240df69f9f14cad35cdddc6f88f25c8
title: NestJs
ogTitle: Guia de integração com NestJs
---

{#NestJs-Integration-Guide}
# Guia de integração com NestJs

Integre a sua aplicação NestJs ao monoscope pelo OpenTelemetry para enviar logs, métricas e traces ao monoscope.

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

Instale a API do OpenTelemetry e o pacote de auto-instrumentação:

```sh
npm install --save @opentelemetry/api @opentelemetry/auto-instrumentations-node

# Or
yarn add @opentelemetry/api @opentelemetry/auto-instrumentations-node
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

{#Use-the-Express-Middleware-With-NestJs}
## Use o middleware do Express com o NestJs

O NestJs não tem um pacote próprio do monoscope. Se a sua aplicação usa o adapter padrão do Express, adicione o middleware do monoscope para Express para capturar os detalhes das requisições e respostas HTTP.

{#Installation-1}
### Instalação

```sh
npm install --save @monoscopetech/express
```

Adicione o middleware no seu arquivo `main.ts`:

```ts
import "dotenv/config";
import "@opentelemetry/auto-instrumentations-node/register";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { Monoscope } from "@monoscopetech/express";
import axios from "axios";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const monoscopeClient = Monoscope.NewClient({
    monitorAxios: axios, // Optional: Use this to monitor axios requests
  });

  app.use(monoscopeClient.middleware);

  await app.listen(3000);
}
bootstrap();
```

O Nest trata exceções nos próprios exception filters, então o middleware de erros do Express não as vê. Para reportar erros, chame `reportError` a partir de um exception filter global:

```ts
import { ArgumentsHost, Catch } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { reportError } from "@monoscopetech/express";

@Catch()
export class MonoscopeExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    reportError(exception);
    super.catch(exception, host);
  }
}

// main.ts, after NestFactory.create (import HttpAdapterHost from "@nestjs/core")
const { httpAdapter } = app.get(HttpAdapterHost);
app.useGlobalFilters(new MonoscopeExceptionFilter(httpAdapter));
```

{#Identifying-users-tenants}
## Identificação de usuários e tenants

Anexe o usuário autenticado e o tenant a cada span de requisição para filtrar, agrupar e buscar por identidade no dashboard (por exemplo, "todos os erros de `user.email = jane@acme.com`"). No NestJS, o padrão mais limpo é um interceptor global que roda depois que o seu auth guard preencheu `req.user`. O SDK grava os valores no span da requisição ativa com as chaves de atributo padrão (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```ts
// monoscope-user.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { setUser, setTenant } from "@monoscopetech/express";

@Injectable()
export class MonoscopeUserInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (req.user) {
      setUser({
        id: req.user.id,
        email: req.user.email,
        name: req.user.fullName,
      });
      setTenant({ id: req.user.orgId, name: req.user.orgName });
    }
    return next.handle();
  }
}

// main.ts
app.useGlobalInterceptors(new MonoscopeUserInterceptor());
```

A ordem importa: `app.use(monoscopeClient.middleware)` precisa rodar antes do interceptor para que o span da requisição exista, e o seu auth guard precisa preencher `req.user` primeiro. No Nest, os guards rodam antes dos interceptors, então isso funciona de imediato com guards de Passport / JWT. Os dois helpers ignoram campos undefined/null, então informações parciais funcionam.

{#Tracking-Sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, **o `session.id` é propagado e marcado automaticamente**, sem nenhum código no NestJS. O SDK para navegador injeta o header W3C `baggage` em cada fetch/XHR de saída, e o middleware do monoscope para Express o extrai e marca o span da requisição via `applySessionFromBaggage`. A sessão aparece junto com os traces do backend no atributo OTel padrão `session.id`, para que você possa filtrar, agrupar e reproduzir tudo de ponta a ponta.

Para sessões só no servidor (jobs em segundo plano, páginas renderizadas no servidor sem o SDK para navegador ou o seu próprio esquema de sessão), defina o ID da sessão junto com o usuário e o tenant no span da requisição ativa. Os três juntos, **quem**, **qual organização** e **qual sessão**, são o que torna um trace pesquisável e reproduzível no dashboard:

```ts
import { setUser, setTenant, setSession } from "@monoscopetech/express";

@Injectable()
export class MonoscopeIdentityInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (req.user) {
      setUser({ id: req.user.id, email: req.user.email, name: req.user.fullName });
      setTenant({ id: req.user.orgId, name: req.user.orgName });
    }
    if (req.session?.id) setSession(req.session.id);
    return next.handle();
  }
}
```

`setSession` grava o atributo padrão `session.id` no span da requisição ativa. Chamadas fora do escopo do middleware do monoscope não fazem nada.

{#Use-NestJs-With-the-Fastify-Adapter}
## Use o NestJs com o adapter do Fastify

Se a sua aplicação NestJs usa o adapter do Fastify, siga o [guia do Fastify](/docs/sdks/nodejs/fastifyjs/){target="\_blank"}.

{#Environment-Variables}
#### Variáveis de ambiente

{class="docs-table"}
:::
| Atributo | Descrição |
| --------- | ----------- |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | A URL do endpoint do collector do OpenTelemetry: `https://otel.monoscopehq.com`. |
| `OTEL_SERVICE_NAME` | O nome do seu serviço. |
| `OTEL_RESOURCE_ATTRIBUTES` | Define atributos de recurso adicionais. Guarda a sua chave de API do monoscope (`x-api-key=YOUR_API_KEY`). |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | O protocolo para exportar dados de telemetria: `grpc`. |
| `OTEL_NODE_DISABLED_INSTRUMENTATIONS` | Bibliotecas de auto-instrumentação a desativar. |
:::

{#Middleware-Options}
#### Opções do middleware

Passe para `Monoscope.NewClient` um objeto com estes campos opcionais:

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

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

Os interceptors do NestJS cobrem apenas requisições HTTP / RPC / GraphQL. `@nestjs/bullmq`, cron jobs do `@nestjs/schedule`, consumidores de microsserviços e scripts independentes ficam invisíveis até que você envolva cada handler em um span. Instrumente sempre esses pontos junto com as rotas HTTP.

Use a API de tracer padrão do OpenTelemetry diretamente no processor ou no método agendado. Com um span pai ativo, a auto-instrumentação captura automaticamente as chamadas HTTP e de banco de dados que vêm depois.

```ts
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";

const tracer = trace.getTracer("my-service-worker");

@Processor("emails")
export class EmailProcessor extends WorkerHost {
  async process(job: Job): Promise<void> {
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
          await this.sendEmail(job.data);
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

O mesmo wrapper vale para métodos `@Cron` / `@Interval` do `@nestjs/schedule`, handlers `@MessagePattern` de microsserviços e qualquer script independente com contexto de aplicação NestJS. Em tarefas de CLI de execução única, chame `app.close()` antes de sair, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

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
