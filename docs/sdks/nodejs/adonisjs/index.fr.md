---
sourceHash: 3ca655be95276f730be93693458b9b131e5ea4de
title: AdonisJs
ogTitle: Guide d’intégration AdonisJs
---

{#AdonisJs-Integration-Guide}
# Guide d’intégration AdonisJs

Intégrez votre application AdonisJs à monoscope via OpenTelemetry pour envoyer logs, métriques et traces à monoscope.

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

Installez le SDK Adonis de monoscope, l’API OpenTelemetry et le paquet d’auto-instrumentation :

```sh
npm install --save @monoscopetech/adonis @opentelemetry/api @opentelemetry/auto-instrumentations-node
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

{#Set-Up-the-Adonis-Middleware}
## Configurer le middleware Adonis

Le middleware ajoute un span pour chaque requête, en plus de l’instrumentation OpenTelemetry. Ce span contient les détails de la requête et de la réponse, bodies compris.

Créez un fichier `config/apitoolkit.ts` (ou `.js`) qui exporte un objet `defineConfig`. Le middleware lit ses options sous la clé de configuration `apitoolkit` : le fichier doit donc s’appeler `apitoolkit` :

```js
import { defineConfig } from "@monoscopetech/adonis";
import axios from "axios";

export default defineConfig({
  captureResponseBody: true,
  serviceName: "my-service",
  monitorAxios: axios, // Optional: Use this to monitor all axios requests from your server
});
```

Ajoutez ensuite le client à votre liste de middlewares globaux dans `start/kernel.ts` (ou `.js`) :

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
#### Options de configuration

Passez ces champs facultatifs à `defineConfig` dans `config/apitoolkit.ts` :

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

{#Error-Reporting}
## Signalement des erreurs

Signaler les erreurs ajoute le contexte backend à une requête en échec.

Pour signaler les erreurs, activez d’abord [asyncLocalStorage](https://docs.adonisjs.com/guides/concepts/async-local-storage){target="\_blank" rel="noopener noreferrer"} dans votre projet AdonisJS en mettant `useAsyncLocalStorage` à `true` dans votre fichier `config/app.js|ts`, comme ceci :

```js
export const http = defineConfig({
  useAsyncLocalStorage: true,
  // Other configs...
});
```

Appelez ensuite `reportError(error)` dans votre gestionnaire d’exceptions pour signaler toutes les erreurs non capturées d’une requête :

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
#### Signalement manuel des erreurs

Pour signaler une erreur manuellement, appelez `reportError(error)` :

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
## Suivre les sessions

Si vous utilisez le [SDK navigateur de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} sur votre frontend, `session.id` est propagé et rattaché automatiquement. Le SDK navigateur ajoute l’en-tête W3C `baggage` aux requêtes fetch/XHR sortantes. Le middleware monoscope le lit et définit l’attribut OTel standard `session.id` sur le span de la requête.

{#Monitoring-Axios-Requests}
## Surveiller les requêtes Axios

monoscope peut surveiller les requêtes HTTP sortantes faites avec des bibliothèques comme Axios, globalement ou requête par requête.

{#Global-Monitoring}
### Surveillance globale

Pour surveiller toutes les requêtes Axios sortantes, définissez l’option `monitorAxios` dans `config/apitoolkit.ts`.

```typescript
import { defineConfig } from "@monoscopetech/adonis";
import axios from "axios";

export default defineConfig({
  captureResponseBody: true,
  serviceName: "my-service",
  monitorAxios: axios, // Optional: Use this to monitor all axios requests from your server
});
```

monoscope surveille alors toutes les requêtes Axios de votre serveur.

{#Per-Request-Monitoring}
### Surveillance par requête

Pour surveiller une requête Axios précise, utilisez la fonction `observeAxios`.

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

Utilisez `urlWildcard` pour les URL avec des paramètres de chemin dynamiques. monoscope peut ainsi grouper les requêtes vers le même endpoint.

{#All-observeAxios-Options}
#### Toutes les options d’`observeAxios`

Voici la liste complète des options de la fonction `observeAxios` :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `urlWildcard` | `optional` Le modèle de route de l’URL si elle contient des paramètres de chemin dynamiques. |
| `redactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `redactResponseBody` | Une liste de JSONPaths du body de la réponse à masquer. |
| `redactRequestBody` | Une liste de JSONPaths du body de la requête à masquer. |
:::

{#Example}
#### Exemple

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
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le middleware AdonisJS ne couvre que les requêtes HTTP. Les workers `@rlanz/bull-queue`, les commandes planifiées et les scripts CLI Ace autonomes restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Instrumentez-les toujours en même temps que vos routes HTTP.

Utilisez l’API de tracer standard d’OpenTelemetry directement dans votre processeur de file ou votre commande planifiée. Une fois un span parent actif, l’auto-instrumentation capte automatiquement les appels HTTP et base de données en aval.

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

Le même wrapper s’applique aux commandes planifiées et à toute tâche Ace autonome. Pour les commandes CLI ponctuelles, assurez-vous que le SDK OTel s’arrête (`await sdk.shutdown()`) avant la fin du processus pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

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

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/adonis" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Adonis
</a>
```
