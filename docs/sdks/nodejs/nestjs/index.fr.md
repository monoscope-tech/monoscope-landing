---
sourceHash: 7b7cb9fbb240df69f9f14cad35cdddc6f88f25c8
title: NestJs
ogTitle: Guide d’intégration NestJs
---

{#NestJs-Integration-Guide}
# Guide d’intégration NestJs

Intégrez votre application NestJs à monoscope via OpenTelemetry pour envoyer logs, métriques et traces à monoscope.

Pour commencer, il vous faut la bibliothèque OpenTelemetry pour Node.js et un peu de configuration.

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

{#Installation}
## Installation

Installez l’API OpenTelemetry et le paquet d’auto-instrumentation :

```sh
npm install --save @opentelemetry/api @opentelemetry/auto-instrumentations-node

# Or
yarn add @opentelemetry/api @opentelemetry/auto-instrumentations-node
```

{#OpenTelemetry-Configuration}
## Configuration d’OpenTelemetry

Ce module se configure en grande partie par variables d’environnement. De nombreux aspects du comportement de l’auto-instrumentation, comme les détecteurs de ressources, les exporteurs, les en-têtes de propagation du contexte de trace
et bien d’autres, s’adaptent à vos besoins.
Ajoutez les variables d’environnement suivantes à votre fichier `.env` :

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
  <p><b>L’ordre des imports compte :</b> le module <code>@opentelemetry/auto-instrumentations-node/register</code> lit les variables d’environnement au moment de l’import. Si vous utilisez un fichier <code>.env</code>, importez d’abord <code>dotenv/config</code>. Si vous n’utilisez pas de fichier <code>.env</code>, assurez-vous que les variables d’environnement <code>OTEL_*</code> sont définies avant le démarrage de votre application (par ex. en ligne de commande, dans Docker ou sur votre plateforme de déploiement).</p>
</div>
```

{#Use-the-Express-Middleware-With-NestJs}
## Utiliser le middleware Express avec NestJs

NestJs n’a pas de paquet monoscope dédié. Si votre app utilise l’adaptateur Express par défaut, ajoutez le middleware Express de monoscope pour capturer les détails des requêtes et réponses HTTP.

{#Installation-1}
### Installation

```sh
npm install --save @monoscopetech/express
```

Ajoutez le middleware dans votre fichier `main.ts` :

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

Nest traite les exceptions dans ses propres filtres d’exceptions : le middleware d’erreurs Express ne les voit donc pas. Pour signaler les erreurs, appelez `reportError` depuis un filtre d’exceptions global :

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
## Identifier les utilisateurs et les tenants

Rattachez l’utilisateur authentifié et son tenant à chaque span de requête pour filtrer, grouper et rechercher par identité dans le dashboard (par ex. « toutes les erreurs pour `user.email = jane@acme.com` »). Dans NestJS, le plus propre est un intercepteur global qui s’exécute après que votre guard d’authentification a rempli `req.user`. Le SDK écrit les valeurs sur le span de la requête active avec les clés d’attributs standard (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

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

L’ordre compte : `app.use(monoscopeClient.middleware)` doit s’exécuter avant l’intercepteur pour que le span de la requête existe, et votre guard d’authentification doit remplir `req.user` en premier. Dans Nest, les guards s’exécutent avant les intercepteurs : cela fonctionne donc d’emblée avec les guards Passport / JWT. Les deux fonctions ignorent les champs undefined/null : des informations partielles suffisent.

{#Tracking-Sessions}
## Suivre les sessions

Si vous utilisez le [SDK navigateur de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} sur votre frontend, **`session.id` est propagé et rattaché automatiquement**, sans code NestJS. Le SDK navigateur injecte l’en-tête W3C `baggage` dans chaque fetch/XHR sortant, et le middleware Express de monoscope l’extrait pour l’ajouter au span de la requête via `applySessionFromBaggage`. La session apparaît à côté des traces backend sous l’attribut OTel standard `session.id`, pour filtrer, grouper et rejouer de bout en bout.

Pour les sessions côté serveur uniquement (jobs en arrière-plan, pages rendues côté serveur sans le SDK navigateur, ou votre propre système de sessions), définissez l’ID de session avec l’utilisateur et le tenant sur le span de la requête active. Ces trois éléments ensemble, **qui**, **quelle organisation**, **quelle session**, rendent une trace consultable et rejouable dans le dashboard :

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

`setSession` écrit l’attribut standard `session.id` sur le span de la requête active. En dehors du cadre du middleware monoscope, les appels sont sans effet.

{#Use-NestJs-With-the-Fastify-Adapter}
## Utiliser NestJs avec l’adaptateur Fastify

Si votre app NestJs utilise l’adaptateur Fastify, suivez le [guide Fastify](/docs/sdks/nodejs/fastifyjs/){target="\_blank"}.

{#Environment-Variables}
#### Variables d’environnement

{class="docs-table"}
:::
| Attribut | Description |
| --------- | ----------- |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | L’URL de l’endpoint du collector OpenTelemetry : `https://otel.monoscopehq.com`. |
| `OTEL_SERVICE_NAME` | Le nom de votre service. |
| `OTEL_RESOURCE_ATTRIBUTES` | Définit des attributs de ressource supplémentaires. Contient votre clé d’API monoscope (`x-api-key=YOUR_API_KEY`). |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | Le protocole d’export des données de télémétrie : `grpc`. |
| `OTEL_NODE_DISABLED_INSTRUMENTATIONS` | Les bibliothèques d’auto-instrumentation à désactiver. |
:::

{#Middleware-Options}
#### Options du middleware

Passez à `Monoscope.NewClient` un objet avec ces champs facultatifs :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `debug` | Mettez `true` pour activer le mode debug. |
| `tags` | Une liste de tags définis pour vos services (pour grouper et filtrer les données dans le dashboard). |
| `serviceName` | Le nom de votre application, sous forme de chaîne |
| `serviceVersion` | La version de votre application, sous forme de chaîne (pour aller plus loin dans le débogage depuis le dashboard). |
| `redactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `redactResponseBody` | Une liste de JSONPaths du body de la réponse à masquer. |
| `redactRequestBody` | Une liste de JSONPaths du body de la requête à masquer. |
| `captureRequestBody` | `false` par défaut ; mettez true pour capturer le body de la requête. |
| `captureResponseBody` | `false` par défaut ; mettez true pour capturer le body de la réponse. |
| `monitorAxios` | Instance Axios à surveiller. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Les intercepteurs NestJS ne couvrent que les requêtes HTTP / RPC / GraphQL. Les jobs `@nestjs/bullmq`, les tâches cron `@nestjs/schedule`, les consommateurs de microservices et les scripts autonomes restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Instrumentez-les toujours en même temps que vos routes HTTP.

Utilisez l’API de tracer standard d’OpenTelemetry directement dans le processeur ou la méthode planifiée. Une fois un span parent actif, l’auto-instrumentation capte automatiquement les appels HTTP et base de données en aval.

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

Le même wrapper s’applique aux méthodes `@Cron` / `@Interval` de `@nestjs/schedule`, aux handlers `@MessagePattern` des microservices et à tout script autonome utilisant un contexte d’application NestJS. Pour les tâches CLI ponctuelles, appelez `app.close()` avant de quitter pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseils</b></p>
  <ol>
  <li>
  Pour l’instant, seules les traces se configurent par variables d’environnement. Consultez les issues ouvertes pour les <a href="https://github.com/open-telemetry/opentelemetry-js/issues/4551">métriques</a> et les <a href="https://github.com/open-telemetry/opentelemetry-js/issues/4552">logs</a> pour en savoir plus.
  </li>
 <li>
  Par défaut, tous les <a href="https://opentelemetry.io/docs/languages/js/resources/">détecteurs de ressources</a> du SDK sont activés. Vous pouvez toutefois le personnaliser avec la variable d’environnement <code>OTEL_NODE_RESOURCE_DETECTORS</code> pour activer certains détecteurs ou les désactiver tous.
 </li>
  </ol>
</div>
```

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.
