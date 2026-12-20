---
sourceHash: df0cced603dbdf0af12a960ab1713a47f6774e67
title: ExpressJs
ogTitle: Guide d’intégration ExpressJs
---

{#ExpressJs-Integration-Guide}
# Guide d’intégration ExpressJs

Le middleware Express de monoscope surveille les requêtes HTTP de vos applications Express. Il s’appuie sur l’instrumentation OpenTelemetry pour créer un span personnalisé pour chaque requête, avec les détails essentiels : bodies de la requête et de la réponse, en-têtes et codes de statut. Il surveille aussi les requêtes sortantes et signale les erreurs automatiquement.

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

Installez le SDK Express de monoscope, l’API OpenTelemetry et le paquet d’auto-instrumentation :

```sh
npm install --save @monoscopetech/express @opentelemetry/api @opentelemetry/auto-instrumentations-node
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

{#Set-Up-the-Express-Middleware}
## Configurer le middleware Express

Le middleware ajoute un span pour chaque requête, en plus de l’instrumentation OpenTelemetry. Ce span contient les détails de la requête et de la réponse, bodies compris.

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
#### Options de configuration

Vous pouvez passer à la fonction middleware un objet avec les champs facultatifs suivants pour la configurer :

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

{#Reporting-Errors}
## Signaler les erreurs

monoscope détecte automatiquement de nombreux problèmes d’API. Signaler les erreurs ajoute le contexte backend à une requête en échec, comme le font Sentry ou Bugsnag.

Pour signaler automatiquement les erreurs non capturées, ajoutez `errorMiddleware` juste après vos contrôleurs. monoscope relie alors chaque erreur non capturée à sa requête.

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

Pour signaler une erreur manuellement dans une requête, appelez `reportError`.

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
## Identifier les utilisateurs et les tenants

Rattachez l’utilisateur authentifié et son tenant à chaque span de requête pour filtrer, grouper et rechercher par identité dans le dashboard (par ex. « toutes les erreurs pour `user.email = jane@acme.com` »). Appelez `setUser` et `setTenant` depuis n’importe quel handler ou middleware exécuté après votre couche d’authentification : le SDK les écrit sur le span de la requête active avec les clés d’attributs standard (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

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

Les deux fonctions ignorent les champs undefined/null : des informations partielles suffisent. Elles doivent s’exécuter dans une requête traitée par le middleware monoscope. En dehors de ce cadre, les appels journalisent un avertissement et ne font rien.

{#Tracking-Sessions}
## Suivre les sessions

Si vous utilisez le [SDK navigateur de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} sur votre frontend, **`session.id` est propagé et rattaché automatiquement**, sans code Express. Le SDK navigateur injecte l’en-tête W3C `baggage` dans chaque fetch/XHR sortant, et le middleware monoscope l’extrait pour l’ajouter au span de la requête. La session apparaît à côté des traces backend sous l’attribut OTel standard `session.id`, pour filtrer, grouper et rejouer de bout en bout.

Pour les sessions côté serveur uniquement (jobs en arrière-plan, SSR sans le SDK navigateur, ou votre propre système de sessions), définissez l’ID de session avec l’utilisateur et le tenant sur le span de la requête active. Ces trois éléments ensemble, **qui**, **quelle organisation**, **quelle session**, rendent une trace consultable et rejouable dans le dashboard :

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

`setSession` écrit l’attribut standard `session.id` sur le span de la requête active. En dehors du cadre du middleware monoscope, les appels sont sans effet.

{#Monitoring-Axios-Requests}
## Surveiller les requêtes Axios

monoscope peut surveiller les requêtes HTTP sortantes faites avec des bibliothèques comme Axios, globalement ou requête par requête.

{#Global-Monitoring}
### Surveillance globale

Pour surveiller toutes les requêtes Axios sortantes, définissez l’option `monitorAxios` à la création du client.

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

monoscope surveille alors toutes les requêtes Axios de votre serveur.

{#Per-Request-Monitoring}
### Surveillance par requête

Pour surveiller une requête Axios précise, utilisez la fonction `observeAxios`.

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
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le middleware Express ne couvre que les requêtes HTTP. Les jobs BullMQ / Bull / Agenda, les planificateurs `node-cron`, les consommateurs de files et les scripts CLI autonomes restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Instrumentez-les toujours en même temps que vos routes HTTP : sans cela, la moitié de votre travail en production n’est pas observée.

Utilisez l’API de tracer standard d’OpenTelemetry. Une fois un span parent actif, l’auto-instrumentation capte automatiquement les appels HTTP et base de données en aval.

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

Le même schéma fonctionne pour `node-cron`, Agenda, un simple `setInterval` ou tout worker personnalisé : enveloppez le corps du handler dans `tracer.startActiveSpan`. Pour les scripts CLI ou ponctuels, appelez `await sdk.shutdown()` (ou l’équivalent) avant la fin du processus pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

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
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/express" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Express
</a>
```
