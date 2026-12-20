---
sourceHash: cbaf2253aedc3f2ac056a6e6eb0a6ead2198145f
title: React / Next.js
ogTitle: Guide d’intégration React et Next.js
---

{#React-Nextjs-Integration}
# Intégration React / Next.js

Le SDK navigateur de monoscope fournit un export de sous-chemin `@monoscopetech/browser/react` avec des bindings React idiomatiques : providers de contexte, hooks et error boundary.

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

```bash
npm install @monoscopetech/browser
```

{#Quick-Start}
## Démarrage rapide

Enveloppez votre app dans `MonoscopeProvider` et utilisez les hooks pour accéder au SDK :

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

Le provider contient `"use client"` : importez-le dans un composant client ou dans votre layout racine :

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
## API React

{class="docs-table"}
:::
| Export | Description |
| --- | --- |
| `MonoscopeProvider` | Provider de contexte. Crée et détruit l’instance du SDK. Compatible avec le Strict Mode. |
| `useMonoscope()` | Renvoie l’instance `Monoscope` (ou `null` pendant le SSR). |
| `useMonoscopeUser(user)` | Appelle `setUser` de façon réactive quand l’objet utilisateur change. |
| `useMonoscopeTenant(tenant)` | Appelle `setTenant` de façon réactive quand l’objet tenant change. |
| `MonoscopeErrorBoundary` | Error boundary qui signale à monoscope les erreurs interceptées. Accepte une prop `fallback`. |
:::

{#Custom-Spans-in-Components}
## Spans personnalisés dans les composants

Utilisez le hook `useMonoscope()` pour créer des spans personnalisés depuis n’importe quel composant :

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
### Suivre des événements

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
### Instrumenter le chargement des données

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
## Configuration

`MonoscopeProvider` accepte la même configuration que le SDK de base. Consultez la [configuration du SDK navigateur](/docs/sdks/Javascript/browser/#Configuration) pour la liste complète des options.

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
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.
