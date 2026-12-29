---
sourceHash: cbaf2253aedc3f2ac056a6e6eb0a6ead2198145f
title: React / Next.js
ogTitle: Guía de integración para React y Next.js
---

{#React-Nextjs-Integration}
# Integración con React / Next.js

El SDK de navegador de monoscope ofrece el subpath export `@monoscopetech/browser/react` con bindings idiomáticos para React: context providers, hooks y un error boundary.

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

```bash
npm install @monoscopetech/browser
```

{#Quick-Start}
## Inicio rápido

Envuelve tu app con `MonoscopeProvider` y usa los hooks para acceder al SDK:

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
## App Router de Next.js

El provider incluye `"use client"`: impórtalo en un client component o en tu root layout:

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
## API de React

{class="docs-table"}
:::
| Export | Descripción |
| --- | --- |
| `MonoscopeProvider` | Context provider. Crea y destruye la instancia del SDK. Compatible con Strict Mode. |
| `useMonoscope()` | Devuelve la instancia de `Monoscope` (o `null` durante el SSR). |
| `useMonoscopeUser(user)` | Llama a `setUser` de forma reactiva cuando cambia el objeto de usuario. |
| `useMonoscopeTenant(tenant)` | Llama a `setTenant` de forma reactiva cuando cambia el objeto de tenant. |
| `MonoscopeErrorBoundary` | Error boundary que reporta a monoscope los errores que captura. Acepta una prop `fallback`. |
:::

{#Custom-Spans-in-Components}
## Spans personalizados en componentes

Usa el hook `useMonoscope()` para crear spans personalizados desde cualquier componente:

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
### Registro de eventos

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
### Instrumentar la obtención de datos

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
## Configuración

`MonoscopeProvider` acepta la misma configuración que el SDK base. Consulta la [configuración del SDK de navegador](/docs/sdks/Javascript/browser/#Configuration) para ver la lista completa de opciones.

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
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.
