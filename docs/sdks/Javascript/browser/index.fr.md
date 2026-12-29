---
sourceHash: 5bd27d8367a534204f0453f1b497755386cb35e0
title: Navigateur
ogTitle: Guide d’intégration navigateur
---

{#Monoscope-Browser-SDK}
# SDK navigateur de monoscope

Le **SDK navigateur de monoscope** est une bibliothèque JavaScript légère qui ajoute le **session replay**, le **tracing des performances**, le **suivi des erreurs** et les **web vitals** à vos applications web.

Utilisez-le avec les [SDK serveur de monoscope](/docs/sdks/) pour une **observabilité de bout en bout** : les interactions des utilisateurs dans le navigateur sont reliées aux services backend, aux API et aux bases de données.

Vous pouvez ainsi :

- **Rejouer les sessions utilisateur** pour voir exactement ce qui s’est passé.
- **Tracer les requêtes** depuis le frontend, à travers votre backend, jusqu’à votre base de données.
- **Capturer les erreurs et les logs de la console** avec tout leur contexte et leurs breadcrumbs pour déboguer plus vite.
- **Collecter les Web Vitals** (CLS, INP, LCP, FCP, TTFB) automatiquement.
- **Suivre les navigations SPA** via pushState, replaceState et popstate.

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

Installez-le avec npm :

```bash
npm install @monoscopetech/browser
```

Ou incluez-le directement dans votre HTML avec une balise `<script>` :

```html
<script src="https://unpkg.com/@monoscopetech/browser@latest/dist/monoscope.min.js"></script>
```

{#Quick-Start}
## Démarrage rapide

Initialisez monoscope avec votre **clé d’API** (dans l’app, sous Settings > API Keys) :

```javascript
import Monoscope from "@monoscopetech/browser";

const monoscope = new Monoscope({
  apiKey: "YOUR_API_KEY",
});

// Identify the current user
monoscope.setUser({
  id: "user-123",
  email: "user@example.com",
});
```

Avec la balise `<script>`, le SDK est disponible via la classe globale `Monoscope` : `new Monoscope({ apiKey: "YOUR_API_KEY" })`.

Sur `localhost`, le mode debug s’active automatiquement : vous voyez un overlay d’état et des diagnostics dans la console. Appelez `monoscope.test()` pour vérifier votre configuration :

```javascript
const result = await monoscope.test();
console.log(result); // { success: true, message: "Test span sent successfully." }
```

{#Identifying-users-tenants}
## Identifier les utilisateurs et les tenants

Une fois l’utilisateur connecté, appelez `setUser` et `setTenant`. Le SDK les ajoute à la session, à son replay et à ses spans : vous pouvez alors filtrer par utilisateur ou par tenant dans le dashboard.

```javascript
monoscope.setUser({ id: "user-123", email: "user@example.com", name: "Jane" });
monoscope.setTenant({ id: "org-42", name: "Acme Inc" });
```

Le SDK navigateur envoie aussi l’ID de session à votre backend dans l’en-tête W3C `baggage`. Il le fait pour les requêtes de même origine et pour les URL listées dans `propagateTraceHeaderCorsUrls`. Les SDK serveur de monoscope le définissent comme `session.id` sur le span de la requête.

{#React-Nextjs}
## React / Next.js

Pour les apps React et Next.js, le SDK fournit des bindings idiomatiques, avec providers de contexte, hooks et error boundary, via l’export de sous-chemin `@monoscopetech/browser/react`.

Consultez le [guide d’intégration React / Next.js](/docs/sdks/Javascript/reactjs/) pour la mise en place, l’API des hooks et des exemples d’instrumentation de composants.

{#Configuration}
## Configuration

Le constructeur `Monoscope` accepte les options suivantes :

{class="docs-table"}
:::
| Nom | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` | **Obligatoire**. Votre clé d’API monoscope (Settings > API Keys). |
| `serviceName` | `string` | Nom du service. Par défaut `location.hostname`. |
| `projectId` | `string` | Alias obsolète de `apiKey`. |
| `exporterEndpoint` | `string` | Endpoint d’export des traces. Par défaut, l’endpoint d’ingestion de monoscope (`/v1/traces`). |
| `metricsExporterEndpoint` | `string` | Endpoint d’export des métriques (web vitals). Par défaut, l’endpoint des traces avec `/v1/traces` remplacé par `/v1/metrics`. |
| `propagateTraceHeaderCorsUrls` | `RegExp[]` | Modèles d’URL vers lesquels propager les en-têtes de contexte de trace. Par défaut, même origine uniquement. |
| `resourceAttributes` | `Record<string, string>` | Attributs de ressource OpenTelemetry supplémentaires. |
| `instrumentations` | `unknown[]` | Instrumentations OpenTelemetry supplémentaires à enregistrer. |
| `replayEventsBaseUrl` | `string` | URL de base des événements de session replay. Par défaut, l’endpoint d’ingestion de monoscope. |
| `enableNetworkEvents` | `boolean` | Inclut les événements de timing réseau dans les spans de chargement du document. `false` par défaut. |
| `user` | `MonoscopeUser` | Informations utilisateur par défaut pour la session. |
| `tenant` | `MonoscopeTenant` | Informations tenant par défaut pour la session. |
| `debug` | `boolean` | Active les logs de debug dans la console. Activé automatiquement sur `localhost`. |
| `sampleRate` | `number` | Taux d’échantillonnage des traces, de `0` à `1`. `1` (100 %) par défaut. |
| `replaySampleRate` | `number` | Taux d’échantillonnage des replays, de `0` à `1`. `1` (100 %) par défaut. |
| `enabled` | `boolean` | Démarre ou non la collecte de données immédiatement. `true` par défaut. |
| `resourceTimingThresholdMs` | `number` | Durée minimale d’une ressource (ms) pour être signalée. `200` par défaut. |
| `captureResourceTiming` | `boolean` | Émet un span pour chaque chargement de ressource au-delà du seuil. `false` par défaut. |
| `captureLongTasks` | `boolean` | Émet un span pour chaque tâche longue (thread principal bloqué plus de 50 ms). `false` par défaut. |
| `captureLongAnimationFrames` | `boolean` | Émet un span pour chaque frame d’animation longue, avec attribution par script. Chrome 123+. `true` par défaut. |
| `captureWebVitals` | `boolean` | Capture les Core Web Vitals (LCP, INP, CLS, FCP, TTFB) comme métriques OTel. `true` par défaut. |
| `captureExtensionErrors` | `boolean` | Capture les erreurs des extensions du navigateur. `false` par défaut. |
| `enableUserInteraction` | `boolean` | Trace les clics et les envois de formulaires, et les relie aux appels réseau qui suivent. `true` par défaut. |
:::

{#User-Object}
### Objet utilisateur

L’objet `MonoscopeUser` peut contenir :

{class="docs-table"}
:::
| Nom | Type | Description |
| --- | --- | --- |
| `email` | `string` | Adresse e-mail de l’utilisateur. |
| `full_name` | `string` | Nom complet de l’utilisateur. |
| `name` | `string` | Nom d’usage de l’utilisateur. |
| `id` | `string` | Identifiant unique de l’utilisateur. |
| `roles` | `string[]` | Rôles de l’utilisateur. |
:::

D’autres attributs à clés de type chaîne sont aussi acceptés et transmis comme attributs utilisateur personnalisés.

L’objet `MonoscopeTenant` peut contenir `id`, `name` et d’autres attributs à clés de type chaîne.

{#API}
## API

{#setUseruser-MonoscopeUser}
### `setUser(user: MonoscopeUser)`

Associe l’utilisateur donné à la session en cours. Vous pouvez l’appeler à tout moment.

```javascript
monoscope.setUser({
  id: "user-123",
  email: "user@example.com",
});
```

{#setTenanttenant-MonoscopeTenant}
### `setTenant(tenant: MonoscopeTenant)`

Associe le tenant donné (organisation ou workspace) à la session en cours.

```javascript
monoscope.setTenant({
  id: "org-42",
  name: "Acme Inc",
});
```

{#startSpanname-fn}
### `startSpan(name, fn)`

Crée un span OpenTelemetry personnalisé. Le span se termine automatiquement quand la fonction rend la main. Prend en charge les fonctions async.

```javascript
monoscope.startSpan("checkout", (span) => {
  span.setAttribute("cart.items", 3);
  // ... your logic
});
```

{#recordEventname-attributes}
### `recordEvent(name, attributes)`

Enregistre un événement personnalisé sous forme de span avec les attributs donnés.

```javascript
monoscope.recordEvent("button_click", {
  "button.name": "subscribe",
  "button.variant": "primary",
});
```

{#getSessionId}
### `getSessionId()`

Renvoie l’ID de la session en cours, utile pour étiqueter des spans personnalisés ou faire le lien avec les logs backend.

```javascript
const sessionId = monoscope.getSessionId();
```

{#getTabId}
### `getTabId()`

Renvoie l’ID de l’onglet en cours (unique par onglet du navigateur).

```javascript
const tabId = monoscope.getTabId();
```

{#test}
### `test()`

Envoie un span de test et le transmet immédiatement pour vérifier que la connexion fonctionne.

```javascript
const result = await monoscope.test();
console.log(result.success); // true if the span was accepted
```

{#enable-disable}
### `enable()` / `disable()`

Active ou désactive dynamiquement toute la collecte de données.

```javascript
monoscope.disable(); // pause collection
monoscope.enable();  // resume collection
```

{#isEnabled}
### `isEnabled()`

Indique si le SDK est actuellement activé.

{#destroy}
### `destroy()`

Arrête toute collecte, transmet les données en attente et arrête le provider OpenTelemetry. Appelez-le quand votre application est démontée.

```javascript
await monoscope.destroy();
```

{#Custom-Instrumentation}
## Instrumentation personnalisée

{#Custom-Spans}
### Spans personnalisés

Utilisez `startSpan()` pour instrumenter des opérations précises avec leur durée et leurs attributs. Il prend en charge les fonctions synchrones et async : le span se termine automatiquement quand la fonction rend la main ou que la promesse est résolue.

```javascript
// Sync
monoscope.startSpan("parse-config", (span) => {
  span.setAttribute("config.size", rawConfig.length);
  return parseConfig(rawConfig);
});

// Async
const data = await monoscope.startSpan("fetch-dashboard", async (span) => {
  span.setAttribute("dashboard.id", dashboardId);
  const res = await fetch(`/api/dashboards/${dashboardId}`);
  span.setAttribute("http.status", res.status);
  return res.json();
});
```

{#Custom-Events}
### Événements personnalisés

Utilisez `recordEvent()` pour suivre des événements ponctuels sans envelopper un bloc de code :

```javascript
monoscope.recordEvent("feature_flag_evaluated", {
  "flag.name": "new-checkout",
  "flag.value": true,
});
```

{#React-Components}
### Composants React

Pour instrumenter des composants React avec des spans et des événements personnalisés, consultez le [guide React / Next.js](/docs/sdks/Javascript/reactjs/#Custom-Spans-in-Components).

{#Additional-OpenTelemetry-Instrumentations}
### Instrumentations OpenTelemetry supplémentaires

Passez des instrumentations OTel supplémentaires via l’option `instrumentations` pour étendre le tracing au-delà de l’ensemble intégré :

```javascript
import { LongTaskInstrumentation } from "@opentelemetry/instrumentation-long-task";

const monoscope = new Monoscope({
  apiKey: "YOUR_API_KEY",
  instrumentations: [new LongTaskInstrumentation()],
});
```

{#Features}
## Fonctionnalités

{#Session-Replay-Captures-DOM-changes-via-rrweb-to-enable-full-session-replay-Sensitive-inputs-are-masked-by-default}
### Session replay
Capture les modifications du DOM via [rrweb](https://github.com/rrweb-io/rrweb) pour un session replay complet. Les champs sensibles sont masqués par défaut.

{#Error-Tracking-Automatically-captures-windowonerror-unhandled-promise-rejections-and-consoleerror-calls-with-stack-traces-and-breadcrumbs}
### Suivi des erreurs
Capture automatiquement `window.onerror`, les rejets de promesses non gérés et les appels `console.error`, avec stack traces et breadcrumbs.

{#SPA-Navigation-Tracking-Detects-client-side-navigations-pushState-replaceState-popstate-and-emits-navigation-spans}
### Suivi des navigations SPA
Détecte les navigations côté client (`pushState`, `replaceState`, `popstate`) et émet des spans de navigation.

{#Web-Vitals-Collects-Core-Web-Vitals-CLS-INP-LCP-and-additional-metrics-FCP-TTFB-via-the-web-vitals-library}
### Web Vitals
Collecte les Core Web Vitals (CLS, INP, LCP) et des métriques supplémentaires (FCP, TTFB) via la bibliothèque [web-vitals](https://github.com/GoogleChrome/web-vitals).

{#Performance-Observers-Reports-long-animation-frames-as-spans-by-default-Set-captureLongTasks-or-captureResourceTiming-to-also-report-long-tasks-and-slow-resource-loads}
### Observateurs de performance
Signale par défaut les frames d’animation longues sous forme de spans. Activez `captureLongTasks` ou `captureResourceTiming` pour signaler aussi les tâches longues et les chargements de ressources lents.

{#Session-Management-Sessions-persist-across-page-reloads-via-sessionStorage-and-automatically-rotate-after-30-minutes-of-inactivity}
### Gestion des sessions
Les sessions persistent entre les rechargements de page via `sessionStorage` et sont renouvelées automatiquement après 30 minutes d’inactivité.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.
