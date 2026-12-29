---
sourceHash: 5bd27d8367a534204f0453f1b497755386cb35e0
title: Navegador
ogTitle: Guía de integración para el navegador
---

{#Monoscope-Browser-SDK}
# SDK de navegador de monoscope

El **SDK de navegador de monoscope** es una librería de JavaScript ligera que agrega **session replay**, **tracing de rendimiento**, **seguimiento de errores** y **web vitals** a tus aplicaciones web.

Úsalo con los [SDK de servidor de monoscope](/docs/sdks/) para tener **observabilidad de punta a punta**: las interacciones del usuario en el navegador se conectan con los servicios del backend, las APIs y las bases de datos.

Esto te permite:

- **Reproducir las sesiones de los usuarios** para ver exactamente qué pasó.
- **Trazar solicitudes** desde el frontend, pasando por tu backend, hasta tu base de datos.
- **Capturar errores y logs de consola** con todo el contexto y breadcrumbs para depurar más rápido.
- **Recopilar Web Vitals** (CLS, INP, LCP, FCP, TTFB) automáticamente.
- **Seguir las navegaciones de una SPA** con pushState, replaceState y popstate.

{#Set-Up-With-Your-Coding-Agent}
## Configúralo con tu agente de código

Tu agente de código puede agregar la instrumentación por ti. Instala las skills de monoscope y la CLI de monoscope:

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

Luego pídele a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill usa la CLI para agregar el SDK y comprobar que los eventos llegan. Para hacer la configuración a mano, sigue los pasos de abajo. Si prefieres ayuda de una persona, [escríbenos](mailto:hello@monoscope.tech).

{#Installation}
## Instalación

Instálalo con npm:

```bash
npm install @monoscopetech/browser
```

O inclúyelo directamente en tu HTML con una etiqueta `<script>`:

```html
<script src="https://unpkg.com/@monoscopetech/browser@latest/dist/monoscope.min.js"></script>
```

{#Quick-Start}
## Inicio rápido

Inicializa monoscope con tu **API key** (en la app, en Settings > API Keys):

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

Si usas la etiqueta `<script>`, el SDK está disponible como la clase global `Monoscope`: `new Monoscope({ apiKey: "YOUR_API_KEY" })`.

En `localhost`, el modo de depuración se activa solo: verás un overlay de estado y diagnósticos en la consola. Llama a `monoscope.test()` para comprobar tu configuración:

```javascript
const result = await monoscope.test();
console.log(result); // { success: true, message: "Test span sent successfully." }
```

{#Identifying-users-tenants}
## Identificar usuarios y tenants

Cuando tu usuario inicie sesión, llama a `setUser` y `setTenant`. El SDK los agrega a la sesión, a su replay y a sus spans, para que puedas filtrar por usuario o tenant en el dashboard.

```javascript
monoscope.setUser({ id: "user-123", email: "user@example.com", name: "Jane" });
monoscope.setTenant({ id: "org-42", name: "Acme Inc" });
```

El SDK de navegador también envía el ID de sesión a tu backend en el header W3C `baggage`. Lo hace en las solicitudes al mismo origen y en las URLs que indiques en `propagateTraceHeaderCorsUrls`. Los SDK de servidor de monoscope lo guardan como `session.id` en el span de la solicitud.

{#React-Nextjs}
## React / Next.js

Para apps de React y Next.js, el SDK ofrece bindings idiomáticos con context providers, hooks y un error boundary mediante el subpath export `@monoscopetech/browser/react`.

Consulta la [guía de integración para React / Next.js](/docs/sdks/Javascript/reactjs/) para ver la configuración, la API de hooks y ejemplos de instrumentación de componentes.

{#Configuration}
## Configuración

El constructor `Monoscope` acepta estas opciones:

{class="docs-table"}
:::
| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `apiKey` | `string` | **Obligatorio**. Tu API key de monoscope (Settings > API Keys). |
| `serviceName` | `string` | Nombre del servicio. Por defecto, `location.hostname`. |
| `projectId` | `string` | Alias obsoleto de `apiKey`. |
| `exporterEndpoint` | `string` | Endpoint para exportar traces. Por defecto, el endpoint de ingesta de monoscope (`/v1/traces`). |
| `metricsExporterEndpoint` | `string` | Endpoint para exportar métricas (web vitals). Por defecto, el endpoint de traces con `/v1/traces` reemplazado por `/v1/metrics`. |
| `propagateTraceHeaderCorsUrls` | `RegExp[]` | Patrones de URL a los que se propagan los headers de contexto de trace. Por defecto, solo el mismo origen. |
| `resourceAttributes` | `Record<string, string>` | Atributos de recurso de OpenTelemetry adicionales. |
| `instrumentations` | `unknown[]` | Instrumentaciones de OpenTelemetry adicionales a registrar. |
| `replayEventsBaseUrl` | `string` | URL base para los eventos de session replay. Por defecto, el endpoint de ingesta de monoscope. |
| `enableNetworkEvents` | `boolean` | Incluye eventos de tiempos de red en los spans de carga del documento. Por defecto `false`. |
| `user` | `MonoscopeUser` | Información de usuario predeterminada para la sesión. |
| `tenant` | `MonoscopeTenant` | Información de tenant predeterminada para la sesión. |
| `debug` | `boolean` | Activa los logs de depuración en la consola. Se activa solo en `localhost`. |
| `sampleRate` | `number` | Tasa de muestreo de traces, de `0` a `1`. Por defecto `1` (100%). |
| `replaySampleRate` | `number` | Tasa de muestreo de replays, de `0` a `1`. Por defecto `1` (100%). |
| `enabled` | `boolean` | Si empieza a recopilar datos de inmediato. Por defecto `true`. |
| `resourceTimingThresholdMs` | `number` | Duración mínima de un recurso (ms) para reportarlo. Por defecto `200`. |
| `captureResourceTiming` | `boolean` | Emite un span por cada carga de recurso que supere el umbral. Por defecto `false`. |
| `captureLongTasks` | `boolean` | Emite un span por cada tarea larga (hilo principal bloqueado más de 50 ms). Por defecto `false`. |
| `captureLongAnimationFrames` | `boolean` | Emite un span por cada long animation frame, con atribución por script. Chrome 123+. Por defecto `true`. |
| `captureWebVitals` | `boolean` | Captura las Core Web Vitals (LCP, INP, CLS, FCP, TTFB) como métricas de OTel. Por defecto `true`. |
| `captureExtensionErrors` | `boolean` | Captura los errores de las extensiones del navegador. Por defecto `false`. |
| `enableUserInteraction` | `boolean` | Traza los clics del usuario y los envíos de formularios, y los vincula con las llamadas de red que generan. Por defecto `true`. |
:::

{#User-Object}
### Objeto de usuario

El objeto `MonoscopeUser` puede contener:

{class="docs-table"}
:::
| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `email` | `string` | Dirección de email del usuario. |
| `full_name` | `string` | Nombre completo del usuario. |
| `name` | `string` | Nombre preferido del usuario. |
| `id` | `string` | Identificador único del usuario. |
| `roles` | `string[]` | Roles del usuario. |
:::

También acepta atributos adicionales con claves de tipo string, que se envían como atributos de usuario personalizados.

El objeto `MonoscopeTenant` puede contener `id`, `name` y otros atributos con claves de tipo string.

{#API}
## API

{#setUseruser-MonoscopeUser}
### `setUser(user: MonoscopeUser)`

Asocia el usuario indicado con la sesión actual. Puedes llamarlo en cualquier momento.

```javascript
monoscope.setUser({
  id: "user-123",
  email: "user@example.com",
});
```

{#setTenanttenant-MonoscopeTenant}
### `setTenant(tenant: MonoscopeTenant)`

Asocia el tenant indicado (organización o workspace) con la sesión actual.

```javascript
monoscope.setTenant({
  id: "org-42",
  name: "Acme Inc",
});
```

{#startSpanname-fn}
### `startSpan(name, fn)`

Crea un span de OpenTelemetry personalizado. El span termina automáticamente cuando la función retorna. Admite funciones async.

```javascript
monoscope.startSpan("checkout", (span) => {
  span.setAttribute("cart.items", 3);
  // ... your logic
});
```

{#recordEventname-attributes}
### `recordEvent(name, attributes)`

Registra un evento personalizado como un span con los atributos indicados.

```javascript
monoscope.recordEvent("button_click", {
  "button.name": "subscribe",
  "button.variant": "primary",
});
```

{#getSessionId}
### `getSessionId()`

Devuelve el ID de la sesión actual. Sirve para etiquetar spans personalizados o para correlacionar con los logs del backend.

```javascript
const sessionId = monoscope.getSessionId();
```

{#getTabId}
### `getTabId()`

Devuelve el ID de la pestaña actual (único por pestaña del navegador).

```javascript
const tabId = monoscope.getTabId();
```

{#test}
### `test()`

Envía un span de prueba y lo despacha de inmediato para comprobar que la conexión funciona.

```javascript
const result = await monoscope.test();
console.log(result.success); // true if the span was accepted
```

{#enable-disable}
### `enable()` / `disable()`

Activa o desactiva en tiempo de ejecución toda la recopilación de datos.

```javascript
monoscope.disable(); // pause collection
monoscope.enable();  // resume collection
```

{#isEnabled}
### `isEnabled()`

Indica si el SDK está activado en este momento.

{#destroy}
### `destroy()`

Detiene toda la recopilación, envía los datos pendientes y cierra el provider de OpenTelemetry. Llámalo cuando tu aplicación se esté desmontando.

```javascript
await monoscope.destroy();
```

{#Custom-Instrumentation}
## Instrumentación personalizada

{#Custom-Spans}
### Spans personalizados

Usa `startSpan()` para instrumentar operaciones concretas con tiempos y atributos. Admite funciones síncronas y async: el span termina automáticamente cuando la función retorna o la promesa se resuelve.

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
### Eventos personalizados

Usa `recordEvent()` para registrar eventos puntuales sin envolver un bloque de código:

```javascript
monoscope.recordEvent("feature_flag_evaluated", {
  "flag.name": "new-checkout",
  "flag.value": true,
});
```

{#React-Components}
### Componentes de React

Para instrumentar componentes de React con spans y eventos personalizados, consulta la [guía de React / Next.js](/docs/sdks/Javascript/reactjs/#Custom-Spans-in-Components).

{#Additional-OpenTelemetry-Instrumentations}
### Instrumentaciones de OpenTelemetry adicionales

Pasa instrumentaciones de OTel extra con la opción `instrumentations` para ampliar el tracing más allá del conjunto incluido:

```javascript
import { LongTaskInstrumentation } from "@opentelemetry/instrumentation-long-task";

const monoscope = new Monoscope({
  apiKey: "YOUR_API_KEY",
  instrumentations: [new LongTaskInstrumentation()],
});
```

{#Features}
## Funcionalidades

{#Session-Replay-Captures-DOM-changes-via-rrweb-to-enable-full-session-replay-Sensitive-inputs-are-masked-by-default}
### Session replay
Captura los cambios del DOM con [rrweb](https://github.com/rrweb-io/rrweb) para ofrecer session replay completo. Los inputs sensibles se enmascaran de forma predeterminada.

{#Error-Tracking-Automatically-captures-windowonerror-unhandled-promise-rejections-and-consoleerror-calls-with-stack-traces-and-breadcrumbs}
### Seguimiento de errores
Captura automáticamente `window.onerror`, los rechazos de promesas no manejados y las llamadas a `console.error`, con stack traces y breadcrumbs.

{#SPA-Navigation-Tracking-Detects-client-side-navigations-pushState-replaceState-popstate-and-emits-navigation-spans}
### Seguimiento de navegación en SPA
Detecta las navegaciones del lado del cliente (`pushState`, `replaceState`, `popstate`) y emite spans de navegación.

{#Web-Vitals-Collects-Core-Web-Vitals-CLS-INP-LCP-and-additional-metrics-FCP-TTFB-via-the-web-vitals-library}
### Web Vitals
Recopila las Core Web Vitals (CLS, INP, LCP) y métricas adicionales (FCP, TTFB) con la librería [web-vitals](https://github.com/GoogleChrome/web-vitals).

{#Performance-Observers-Reports-long-animation-frames-as-spans-by-default-Set-captureLongTasks-or-captureResourceTiming-to-also-report-long-tasks-and-slow-resource-loads}
### Performance observers
Reporta los long animation frames como spans de forma predeterminada. Activa `captureLongTasks` o `captureResourceTiming` para reportar también las tareas largas y las cargas lentas de recursos.

{#Session-Management-Sessions-persist-across-page-reloads-via-sessionStorage-and-automatically-rotate-after-30-minutes-of-inactivity}
### Gestión de sesiones
Las sesiones se mantienen al recargar la página gracias a `sessionStorage` y se renuevan automáticamente tras 30 minutos de inactividad.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.
