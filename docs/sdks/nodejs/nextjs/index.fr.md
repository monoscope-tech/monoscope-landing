---
sourceHash: 4391eaaaee623a2534e7f641e28d864128601e6d
title: NextJs
ogTitle: Guide d’intégration NextJs
---

{#NextJs-Integration-Guide}
# Guide d’intégration NextJs

Le SDK Next.js de monoscope surveille les requêtes HTTP de vos applications Next.js. Il s’appuie sur l’instrumentation OpenTelemetry pour créer un span personnalisé pour chaque requête, avec les détails essentiels : bodies de la requête et de la réponse, en-têtes et codes de statut. Il surveille aussi les requêtes sortantes et signale les erreurs.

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

Installez le SDK Next.js de monoscope, l’API OpenTelemetry et `@vercel/otel` :

```sh
npm install --save @monoscopetech/next @opentelemetry/api @vercel/otel
```

{#Set-Up-OpenTelemetry}
## Configurer OpenTelemetry

OpenTelemetry envoie traces, métriques et logs à monoscope. Ajoutez ces variables d’environnement à votre fichier `.env` :

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf" #Specifies the protocol to use for the OpenTelemetry exporter.
```

{#Register-OpenTelemetry-in-instrumentationts}
### Enregistrer OpenTelemetry dans `instrumentation.ts`

Créez `instrumentation.ts` (ou `.js`) à la racine de votre projet, ou dans `src` si vous utilisez un répertoire `src` :

```js
import { registerOTel } from "@vercel/otel";

export function register() {
  registerOTel("{YOUR_PROJECT_NAME}");
}
```

{#HTTP-Requests-Monitoring}
### Surveillance des requêtes HTTP

Les wrappers monoscope enregistrent pour chaque requête les en-têtes, le temps de réponse, le code de statut et les bodies de la requête et de la réponse.

Enveloppez vos routes avec `withMonoscopeAppRouter` pour l’App Router, ou `withMonoscopePagesRouter` pour le Pages Router.

{#App-Router-Example}
#### Exemple avec l’App Router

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
#### Exemple avec le Pages Router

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
#### Options de configuration

Passez en second argument du wrapper un objet avec ces champs facultatifs :

{class="docs-table"}
:::
| Option | Description |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `debug` | Mettez `true` pour activer le mode debug. |
| `serviceName` | Le nom de votre application, sous forme de chaîne. |
| `tags` | Une liste de tags définis pour vos services (pour grouper et filtrer les données dans le dashboard). |
| `serviceVersion` | La version de votre application, sous forme de chaîne (pour aller plus loin dans le débogage depuis le dashboard). |
| `redactHeaders` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `redactResponseBody` | Une liste de JSONPaths du body de la réponse à masquer. |
| `redactRequestBody` | Une liste de JSONPaths du body de la requête à masquer. |
| `captureRequestBody` | `false` par défaut ; mettez `true` pour capturer le body de la requête. |
| `captureResponseBody` | `false` par défaut ; mettez `true` pour capturer le body de la réponse. |
:::

{#Reporting-Errors}
## Signaler les erreurs

monoscope détecte automatiquement de nombreux problèmes d’API. Signaler les erreurs ajoute le contexte backend à une requête en échec, comme le font Sentry ou Bugsnag. Pour signaler une erreur, appelez `reportError`.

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
## Identifier les utilisateurs et les tenants

Rattachez l’utilisateur authentifié et son tenant à chaque span de requête pour filtrer, grouper et rechercher par identité dans le dashboard (par ex. « toutes les erreurs pour `user.email = jane@acme.com` »). Appelez `setUser` et `setTenant` dans un route handler enveloppé par `withMonoscopeAppRouter` ou `withMonoscopePagesRouter` : le SDK les écrit sur le span de la requête active avec les clés d’attributs standard (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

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

Les deux fonctions ignorent les champs undefined/null : des informations partielles suffisent. Elles doivent s’exécuter dans un handler enveloppé par `withMonoscopeAppRouter`/`withMonoscopePagesRouter`. En dehors de ce cadre, les appels journalisent un avertissement et ne font rien.

{#Tracking-Sessions}
## Suivre les sessions

Si vous utilisez le [SDK navigateur de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} sur votre frontend, **`session.id` est propagé et rattaché automatiquement**, sans code Next.js. Le SDK navigateur injecte l’en-tête W3C `baggage` dans chaque fetch/XHR sortant, et le wrapper monoscope l’extrait pour l’ajouter au span de la requête sous l’attribut OTel standard `session.id`.

Pour les sessions côté serveur uniquement (server components sans le SDK navigateur, ou votre propre système de sessions), définissez l’ID de session avec l’utilisateur et le tenant sur le span de la requête active. Ces trois éléments ensemble, **qui**, **quelle organisation**, **quelle session**, rendent une trace consultable et rejouable dans le dashboard :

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

`setSession` écrit l’attribut standard `session.id` sur le span de la requête active. En dehors d’un handler enveloppé, les appels sont sans effet.

{#Monitoring-Axios-Requests}
## Surveiller les requêtes Axios

Pour surveiller une requête Axios sortante précise, utilisez la fonction `observeAxios`.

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

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le wrapper Next.js ne couvre que les route handlers et les pages. Les Server Actions, les jobs Vercel Cron (les `/api/cron/*` déclenchés de l’extérieur restent du HTTP, mais tout ce qui tourne hors du cycle de requête ne l’est pas), les processus workers séparés et les scripts CLI restent invisibles tant que vous n’enveloppez pas vous-même chaque handler dans un span. Instrumentez-les toujours en même temps que vos routes HTTP.

Utilisez l’API de tracer standard d’OpenTelemetry directement dans le handler du worker ou du cron. Une fois un span parent actif, l’auto-instrumentation capte automatiquement les appels HTTP et base de données en aval.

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

Pour les Server Actions appelées hors d’une requête normale (`'use server'` dans un contexte d’arrière-plan), le même wrapper `tracer.startActiveSpan` s’applique. Pour les scripts CLI ou ponctuels, appelez `await sdk.shutdown()` avant la fin du processus pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-js/tree/main/packages/nextjs" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK NextJs
</a>
```
