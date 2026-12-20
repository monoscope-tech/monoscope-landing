---
sourceHash: 5bd27d8367a534204f0453f1b497755386cb35e0
title: Navegador
ogTitle: Guia de integração para navegador
---

{#Monoscope-Browser-SDK}
# SDK do monoscope para navegador

O **SDK do monoscope para navegador** é uma biblioteca JavaScript leve que adiciona **session replay**, **tracing de performance**, **rastreamento de erros** e **Web Vitals** às suas aplicações web.

Use-o junto com os [SDKs de servidor do monoscope](/docs/sdks/) para ter **observabilidade de ponta a ponta**: as interações do usuário no navegador se conectam aos serviços de backend, às APIs e aos bancos de dados.

Com isso, você pode:

- **Reproduzir sessões de usuários** para ver exatamente o que aconteceu.
- **Rastrear requisições** do frontend, passando pelo backend, até o banco de dados.
- **Capturar erros e logs do console** com todo o contexto e breadcrumbs, para depurar mais rápido.
- **Coletar Web Vitals** (CLS, INP, LCP, FCP, TTFB) automaticamente.
- **Rastrear navegações de SPA** em pushState, replaceState e popstate.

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

Instale com npm:

```bash
npm install @monoscopetech/browser
```

Ou inclua diretamente no seu HTML com uma tag `<script>`:

```html
<script src="https://unpkg.com/@monoscopetech/browser@latest/dist/monoscope.min.js"></script>
```

{#Quick-Start}
## Início rápido

Inicialize o monoscope com a sua **chave de API** (no app, em Settings > API Keys):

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

Quando você usa a tag `<script>`, o SDK fica disponível como a classe global `Monoscope`: `new Monoscope({ apiKey: "YOUR_API_KEY" })`.

Em `localhost`, o modo de debug é ativado automaticamente: você vê um overlay de status e diagnósticos no console. Chame `monoscope.test()` para verificar a sua configuração:

```javascript
const result = await monoscope.test();
console.log(result); // { success: true, message: "Test span sent successfully." }
```

{#Identifying-users-tenants}
## Identificação de usuários e tenants

Depois que o usuário fizer login, chame `setUser` e `setTenant`. O SDK adiciona esses dados à sessão, ao replay dela e aos spans, para que você possa filtrar por usuário ou tenant no dashboard.

```javascript
monoscope.setUser({ id: "user-123", email: "user@example.com", name: "Jane" });
monoscope.setTenant({ id: "org-42", name: "Acme Inc" });
```

O SDK para navegador também envia o ID da sessão ao seu backend no header W3C `baggage`. Ele faz isso em requisições de mesma origem e para as URLs que você listar em `propagateTraceHeaderCorsUrls`. Os SDKs de servidor do monoscope definem esse valor como `session.id` no span da requisição.

{#React-Nextjs}
## React / Next.js

Para apps React e Next.js, o SDK oferece bindings idiomáticos com context providers, hooks e um error boundary, pelo export de subcaminho `@monoscopetech/browser/react`.

Veja o [guia de integração com React / Next.js](/docs/sdks/Javascript/reactjs/) para configuração, a API de hooks e exemplos de instrumentação de componentes.

{#Configuration}
## Configuração

O construtor `Monoscope` aceita as seguintes opções:

{class="docs-table"}
:::
| Nome | Tipo | Descrição |
| --- | --- | --- |
| `apiKey` | `string` | **Obrigatório**. A sua chave de API do monoscope (Settings > API Keys). |
| `serviceName` | `string` | Nome do serviço. O padrão é `location.hostname`. |
| `projectId` | `string` | Alias obsoleto de `apiKey`. |
| `exporterEndpoint` | `string` | Endpoint para exportar traces. O padrão é o endpoint de ingestão do monoscope (`/v1/traces`). |
| `metricsExporterEndpoint` | `string` | Endpoint para exportar métricas (Web Vitals). O padrão é o endpoint de traces com `/v1/traces` trocado por `/v1/metrics`. |
| `propagateTraceHeaderCorsUrls` | `RegExp[]` | Padrões de URL para os quais os headers de contexto de trace devem ser propagados. O padrão é apenas a mesma origem. |
| `resourceAttributes` | `Record<string, string>` | Atributos de recurso adicionais do OpenTelemetry. |
| `instrumentations` | `unknown[]` | Instrumentações adicionais do OpenTelemetry a registrar. |
| `replayEventsBaseUrl` | `string` | URL base para os eventos de session replay. O padrão é o endpoint de ingestão do monoscope. |
| `enableNetworkEvents` | `boolean` | Inclui eventos de tempo de rede nos spans de carregamento do documento. Padrão `false`. |
| `user` | `MonoscopeUser` | Informações padrão do usuário para a sessão. |
| `tenant` | `MonoscopeTenant` | Informações padrão do tenant para a sessão. |
| `debug` | `boolean` | Ativa logs de debug no console. Ativado automaticamente em `localhost`. |
| `sampleRate` | `number` | Taxa de amostragem de traces, de `0` a `1`. Padrão `1` (100%). |
| `replaySampleRate` | `number` | Taxa de amostragem de replays, de `0` a `1`. Padrão `1` (100%). |
| `enabled` | `boolean` | Define se a coleta de dados começa imediatamente. Padrão `true`. |
| `resourceTimingThresholdMs` | `number` | Duração mínima de recurso (ms) a reportar. Padrão `200`. |
| `captureResourceTiming` | `boolean` | Emite um span para cada carregamento de recurso acima do limite. Padrão `false`. |
| `captureLongTasks` | `boolean` | Emite um span para cada long task (thread principal bloqueada por mais de 50ms). Padrão `false`. |
| `captureLongAnimationFrames` | `boolean` | Emite um span para cada long animation frame, com atribuição por script. Chrome 123+. Padrão `true`. |
| `captureWebVitals` | `boolean` | Captura os Core Web Vitals (LCP, INP, CLS, FCP, TTFB) como métricas OTel. Padrão `true`. |
| `captureExtensionErrors` | `boolean` | Captura erros de extensões do navegador. Padrão `false`. |
| `enableUserInteraction` | `boolean` | Rastreia cliques e envios de formulário do usuário e os liga às chamadas de rede seguintes. Padrão `true`. |
:::

{#User-Object}
### Objeto de usuário

O objeto `MonoscopeUser` pode conter:

{class="docs-table"}
:::
| Nome | Tipo | Descrição |
| --- | --- | --- |
| `email` | `string` | Endereço de e-mail do usuário. |
| `full_name` | `string` | Nome completo do usuário. |
| `name` | `string` | Nome preferido do usuário. |
| `id` | `string` | Identificador único do usuário. |
| `roles` | `string[]` | Papéis do usuário. |
:::

Atributos adicionais com chaves do tipo string também são aceitos e encaminhados como atributos personalizados do usuário.

O objeto `MonoscopeTenant` pode conter `id`, `name` e outros atributos com chaves do tipo string.

{#API}
## API

{#setUseruser-MonoscopeUser}
### `setUser(user: MonoscopeUser)`

Associa o usuário informado à sessão atual. Você pode chamá-lo a qualquer momento.

```javascript
monoscope.setUser({
  id: "user-123",
  email: "user@example.com",
});
```

{#setTenanttenant-MonoscopeTenant}
### `setTenant(tenant: MonoscopeTenant)`

Associa o tenant informado (organização ou workspace) à sessão atual.

```javascript
monoscope.setTenant({
  id: "org-42",
  name: "Acme Inc",
});
```

{#startSpanname-fn}
### `startSpan(name, fn)`

Cria um span personalizado do OpenTelemetry. O span é encerrado automaticamente quando a função retorna. Aceita funções async.

```javascript
monoscope.startSpan("checkout", (span) => {
  span.setAttribute("cart.items", 3);
  // ... your logic
});
```

{#recordEventname-attributes}
### `recordEvent(name, attributes)`

Registra um evento personalizado como um span com os atributos informados.

```javascript
monoscope.recordEvent("button_click", {
  "button.name": "subscribe",
  "button.variant": "primary",
});
```

{#getSessionId}
### `getSessionId()`

Retorna o ID da sessão atual, útil para marcar spans personalizados ou correlacionar com logs do backend.

```javascript
const sessionId = monoscope.getSessionId();
```

{#getTabId}
### `getTabId()`

Retorna o ID da aba atual (único por aba do navegador).

```javascript
const tabId = monoscope.getTabId();
```

{#test}
### `test()`

Envia um span de teste e faz o flush dele para verificar se a conexão funciona.

```javascript
const result = await monoscope.test();
console.log(result.success); // true if the span was accepted
```

{#enable-disable}
### `enable()` / `disable()`

Ativa ou desativa dinamicamente toda a coleta de dados.

```javascript
monoscope.disable(); // pause collection
monoscope.enable();  // resume collection
```

{#isEnabled}
### `isEnabled()`

Retorna se o SDK está ativado no momento.

{#destroy}
### `destroy()`

Interrompe toda a coleta, faz o flush dos dados pendentes e encerra o provider do OpenTelemetry. Chame quando a sua aplicação estiver sendo desmontada.

```javascript
await monoscope.destroy();
```

{#Custom-Instrumentation}
## Instrumentação personalizada

{#Custom-Spans}
### Spans personalizados

Use `startSpan()` para instrumentar operações específicas com tempo e atributos. Ele aceita funções síncronas e assíncronas: o span é encerrado automaticamente quando a função retorna ou quando a promise é resolvida.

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

Use `recordEvent()` para rastrear eventos pontuais sem envolver um bloco de código:

```javascript
monoscope.recordEvent("feature_flag_evaluated", {
  "flag.name": "new-checkout",
  "flag.value": true,
});
```

{#React-Components}
### Componentes React

Para instrumentar componentes React com spans e eventos personalizados, veja o [guia de React / Next.js](/docs/sdks/Javascript/reactjs/#Custom-Spans-in-Components).

{#Additional-OpenTelemetry-Instrumentations}
### Instrumentações adicionais do OpenTelemetry

Passe instrumentações OTel extras pela configuração `instrumentations` para estender o tracing além do conjunto embutido:

```javascript
import { LongTaskInstrumentation } from "@opentelemetry/instrumentation-long-task";

const monoscope = new Monoscope({
  apiKey: "YOUR_API_KEY",
  instrumentations: [new LongTaskInstrumentation()],
});
```

{#Features}
## Recursos

{#Session-Replay-Captures-DOM-changes-via-rrweb-to-enable-full-session-replay-Sensitive-inputs-are-masked-by-default}
### Session replay
Captura as mudanças no DOM com o [rrweb](https://github.com/rrweb-io/rrweb) para permitir o replay completo da sessão. Campos de entrada sensíveis são mascarados por padrão.

{#Error-Tracking-Automatically-captures-windowonerror-unhandled-promise-rejections-and-consoleerror-calls-with-stack-traces-and-breadcrumbs}
### Rastreamento de erros
Captura automaticamente `window.onerror`, rejeições de promise não tratadas e chamadas a `console.error`, com stack traces e breadcrumbs.

{#SPA-Navigation-Tracking-Detects-client-side-navigations-pushState-replaceState-popstate-and-emits-navigation-spans}
### Rastreamento de navegação em SPA
Detecta navegações do lado do cliente (`pushState`, `replaceState`, `popstate`) e emite spans de navegação.

{#Web-Vitals-Collects-Core-Web-Vitals-CLS-INP-LCP-and-additional-metrics-FCP-TTFB-via-the-web-vitals-library}
### Web Vitals
Coleta os Core Web Vitals (CLS, INP, LCP) e métricas adicionais (FCP, TTFB) com a biblioteca [web-vitals](https://github.com/GoogleChrome/web-vitals).

{#Performance-Observers-Reports-long-animation-frames-as-spans-by-default-Set-captureLongTasks-or-captureResourceTiming-to-also-report-long-tasks-and-slow-resource-loads}
### Observers de performance
Reporta long animation frames como spans por padrão. Defina `captureLongTasks` ou `captureResourceTiming` para reportar também long tasks e carregamentos lentos de recursos.

{#Session-Management-Sessions-persist-across-page-reloads-via-sessionStorage-and-automatically-rotate-after-30-minutes-of-inactivity}
### Gerenciamento de sessões
As sessões persistem entre recarregamentos de página via `sessionStorage` e são renovadas automaticamente após 30 minutos de inatividade.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.
