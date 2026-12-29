---
sourceHash: cbaf2253aedc3f2ac056a6e6eb0a6ead2198145f
title: React / Next.js
ogTitle: Guia de integração com React e Next.js
---

{#React-Nextjs-Integration}
# Integração com React / Next.js

O SDK do monoscope para navegador oferece o export de subcaminho `@monoscopetech/browser/react`, com bindings idiomáticos para React: context providers, hooks e um error boundary.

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

```bash
npm install @monoscopetech/browser
```

{#Quick-Start}
## Início rápido

Envolva a sua aplicação com `MonoscopeProvider` e use hooks para acessar o SDK:

{% raw %}
```tsx
import { MonoscopeProvider, useMonoscope, useMonoscopeUser, MonoscopeErrorBoundary } from "@monoscopetech/browser/react";

function App() {
  return (
    <MonoscopeProvider config={{ apiKey: "YOUR_API_KEY" }}>
      <MonoscopeErrorBoundary fallback={<div>Something went wrong</div>}>
        <MyApp />
      </MonoscopeErrorBoundary>
    </MonoscopeProvider>
  );
}

function MyApp() {
  const monoscope = useMonoscope();
  useMonoscopeUser(currentUser ? { id: currentUser.id, email: currentUser.email } : null);
  return <div>...</div>;
}
```
{% endraw %}

{#Nextjs-App-Router}
## App Router do Next.js

O provider inclui `"use client"`. Importe-o em um client component ou no seu layout raiz:

{% raw %}
```tsx
// app/providers.tsx
"use client";

import { MonoscopeProvider, MonoscopeErrorBoundary } from "@monoscopetech/browser/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MonoscopeProvider config={{ apiKey: "YOUR_API_KEY" }}>
      <MonoscopeErrorBoundary fallback={<div>Something went wrong</div>}>
        {children}
      </MonoscopeErrorBoundary>
    </MonoscopeProvider>
  );
}
```
{% endraw %}

{% raw %}
```tsx
// app/layout.tsx
import { Providers } from "./providers";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```
{% endraw %}

{#React-API}
## API para React

{class="docs-table"}
:::
| Export | Descrição |
| --- | --- |
| `MonoscopeProvider` | Context provider. Cria e destrói a instância do SDK. Compatível com o Strict Mode. |
| `useMonoscope()` | Retorna a instância de `Monoscope` (ou `null` durante o SSR). |
| `useMonoscopeUser(user)` | Chama `setUser` de forma reativa quando o objeto de usuário muda. |
| `useMonoscopeTenant(tenant)` | Chama `setTenant` de forma reativa quando o objeto de tenant muda. |
| `MonoscopeErrorBoundary` | Error boundary que reporta ao monoscope os erros capturados. Aceita a prop `fallback`. |
:::

{#Custom-Spans-in-Components}
## Spans personalizados em componentes

Use o hook `useMonoscope()` para criar spans personalizados a partir de qualquer componente:

```tsx
import { useMonoscope } from "@monoscopetech/browser/react";

function CheckoutButton() {
  const monoscope = useMonoscope();

  const handleClick = () => {
    monoscope?.startSpan("checkout.submit", async (span) => {
      span.setAttribute("cart.items", cartItems.length);
      await submitOrder();
    });
  };

  return <button onClick={handleClick}>Checkout</button>;
}
```

{#Tracking-Events}
### Rastreamento de eventos

```tsx
function SearchBar() {
  const monoscope = useMonoscope();

  const handleSearch = (query: string) => {
    monoscope?.recordEvent("search", {
      "search.query": query,
      "search.source": "header",
    });
    performSearch(query);
  };

  return <input onChange={(e) => handleSearch(e.target.value)} />;
}
```

{#Instrumenting-Data-Fetching}
### Instrumentação de busca de dados

```tsx
function Dashboard({ id }: { id: string }) {
  const monoscope = useMonoscope();
  const [data, setData] = useState(null);

  useEffect(() => {
    monoscope?.startSpan("dashboard.load", async (span) => {
      span.setAttribute("dashboard.id", id);
      const res = await fetch(`/api/dashboards/${id}`);
      span.setAttribute("http.status", res.status);
      setData(await res.json());
    });
  }, [id]);

  return data ? <DashboardView data={data} /> : <Loading />;
}
```

{#Configuration}
## Configuração

`MonoscopeProvider` aceita a mesma configuração do SDK base. Veja a [configuração do SDK para navegador](/docs/sdks/Javascript/browser/#Configuration) para a lista completa de opções.

{% raw %}
```tsx
<MonoscopeProvider
  config={{
    apiKey: "YOUR_API_KEY",
    serviceName: "my-react-app",
    enableUserInteraction: true,
    sampleRate: 0.5,
    debug: process.env.NODE_ENV === "development",
  }}
>
  {children}
</MonoscopeProvider>
```
{% endraw %}

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.
