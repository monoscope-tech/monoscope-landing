---
sourceHash: ed66d168938667115a08a7922010beef0727b5ad
title: "Premiers pas"
ogTitle: "Bien démarrer avec monoscope"
---

{#Get-Started}
# Premiers pas

Envoyez vos premiers logs, traces et requêtes à monoscope en cinq minutes environ. Vous créez un compte, obtenez une clé d’API et connectez votre application. L’offre gratuite inclut 10 000 événements par jour, sans carte bancaire.

```=html
<aside class="not-prose my-8 rounded-xl border border-strokeBrand-weak bg-fillBrand-weak/40 p-6 md:p-8" aria-labelledby="two-ways-heading">
  <p class="text-xs uppercase tracking-[0.18em] font-medium text-fillBrand-strong mb-1">Deux façons de commencer</p>
  <h2 id="two-ways-heading" class="text-xl md:text-2xl font-semibold tracking-tight text-textStrong m-0">Laissez votre agent de code s’en charger, ou définissez quatre variables à la main</h2>
  <div class="grid md:grid-cols-2 gap-4 mt-6">
    <a href="#connect-your-application" class="block rounded-lg border border-strokeWeak bg-bgBase p-5 hover:border-strokeBrand-weak">
      <p class="m-0 text-textStrong font-medium"><i class="fa-solid fa-bolt mr-1.5 text-fillBrand-strong"></i>Avec votre agent de code</p>
      <p class="m-0 mt-1.5 text-sm text-textWeak">Claude Code, Cursor, Codex ou Cline ajoute OpenTelemetry à votre projet et vérifie que chaque route remonte bien ses données. Deux minutes environ.</p>
    </a>
    <a href="#connect-your-application" class="block rounded-lg border border-strokeWeak bg-bgBase p-5 hover:border-strokeBrand-weak">
      <p class="m-0 text-textStrong font-medium"><i class="fa-solid fa-code mr-1.5 text-fillBrand-strong"></i>À la main, dans n’importe quel langage</p>
      <p class="m-0 mt-1.5 text-sm text-textWeak">Pointez n’importe quel SDK ou collector OpenTelemetry vers monoscope avec quatre variables d’environnement. Nos SDK capturent aussi les bodies de requête et de réponse.</p>
    </a>
  </div>
</aside>
```

{#Before-You-Start}
## Avant de commencer

- Une application, un service ou un serveur que vous pouvez modifier et redémarrer.
- Pour la voie de l’agent de code : Claude Code, Cursor, Codex, Cline ou un autre agent qui prend en charge les skills.
- Pour la CLI : macOS ou Linux.

{#create-an-account}
## 1. Créer un compte

1. Allez sur [app.monoscope.tech](https://app.monoscope.tech/login?screen_hint=signup&utm_source=docs_onboarding).
2. Inscrivez-vous avec Google, GitHub ou une adresse e-mail et un mot de passe.

monoscope crée votre premier projet et ouvre sa configuration.

{#set-up-your-project}
## 2. Configurer votre projet

La configuration comporte cinq étapes courtes. Vous pourrez modifier chaque réponse plus tard dans **Settings**.

1. **About you.** Saisissez votre nom, votre entreprise et la taille de votre équipe.
2. **Configure your project.** Choisissez où monoscope stocke vos données (États-Unis, UE ou Asie). Sélectionnez ensuite les fonctionnalités que vous comptez utiliser.
3. **Notifications.** Connectez Slack ou Discord, ou saisissez des adresses e-mail et un numéro de téléphone pour les alertes. Vous pouvez aussi inviter des membres de l’équipe depuis cette étape. Cette étape est facultative.
4. **Instrument your apps or servers.** Cette étape affiche votre clé d’API et des guides de configuration pour chaque stack. Gardez cette page ouverte pour l’[étape 4](#connect-your-application).
5. **Pick a plan.** Sélectionnez l’offre gratuite ou une offre payante.

{#get-your-api-key}
## 3. Obtenir votre clé d’API

Chaque projet reçoit une clé d’API à sa création. La configuration affiche cette clé à l’étape 4. Pour la retrouver plus tard, ou pour créer d’autres clés, ouvrez **Settings > API Keys**.

```=html
{% render "docs/components/shot", name: "settings-api-keys", alt: "La page API Keys des paramètres de monoscope, avec une liste de clés et la date de création de chacune" %}
```

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p>Utilisez une clé d’API différente pour chaque environnement, par exemple développement, préproduction et production. Vous pourrez ainsi désactiver une clé sans affecter les autres.</p>
</div>
```

{#connect-your-application}
## 4. Connecter votre application

Choisissez l’une des deux voies.

```=html
<section class="tab-group" data-tab-group="connect">
  <button class="tab-button" data-tab="connect-agent">Avec votre agent de code</button>
  <button class="tab-button" data-tab="connect-hand">À la main</button>
  <div id="connect-agent" class="tab-content">
```

Installez les skills monoscope pour votre agent :

```sh
# Claude Code
claude plugin marketplace add monoscope-tech/skills
claude plugin install monoscope-skills@monoscope-skills

# Cursor, Codex, Cline and other agents
npx skills add monoscope-tech/skills
```

Installez la CLI monoscope et connectez-vous. La connexion ouvre votre navigateur :

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
```

Demandez à votre agent d’instrumenter le projet. Dans Claude Code, lancez :

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

Le skill ajoute le SDK OpenTelemetry de votre langage. Il couvre HTTP, SQL, les files d’attente et les jobs en arrière-plan. Il utilise ensuite la CLI pour vérifier que les événements arrivent.

```=html
  </div>
  <div id="connect-hand" class="tab-content">
```

Définissez ces quatre variables d’environnement dans votre application. Remplacez `YOUR_API_KEY` par la clé de l’étape 3 :

```ini
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
OTEL_SERVICE_NAME="orders-service"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
```

Installez et initialisez le SDK OpenTelemetry et l’exporter OTLP de votre langage. Les variables d’environnement configurent cette installation. Elles n’installent pas d’instrumentation et ne créent pas d’exporters. Pour capturer les bodies de requête et de réponse, ajoutez le SDK monoscope de votre framework. Chaque guide montre la configuration complète :

- [Node.js](/docs/sdks/nodejs/) : Express, Fastify, NestJS, Next.js, AdonisJS
- [Python](/docs/sdks/python/) : Django, FastAPI, Flask, Pyramid
- [Go](/docs/sdks/golang/) : Gin, Echo, Chi, Fiber, Gorilla Mux, net/http
- [PHP](/docs/sdks/php/) : Laravel, Symfony, Slim
- [Java](/docs/sdks/java/), [.NET](/docs/sdks/dotnet/), [Elixir](/docs/sdks/elixir/)
- Applications [navigateur](/docs/sdks/Javascript/) et [Flutter](/docs/sdks/flutter/)
- [Infrastructure](/docs/sdks/infrastructure/) et [bases de données](/docs/sdks/databases/)
- [Tout autre langage](/docs/sdks/opentelemetry/), avec OpenTelemetry

```=html
  </div>
</section>
```

{#check-that-events-arrive}
## 5. Vérifier que les événements arrivent

Envoyez un événement de test avec la CLI. Si vous n’avez pas installé la CLI à l’étape 4, installez-la et connectez-vous d’abord :

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
monoscope send-event -m "Hello from monoscope"
```

Ouvrez **Explorer** dans monoscope et cherchez `"Hello from monoscope"`. L’événement apparaît en quelques secondes. Envoyez ensuite quelques requêtes à votre application. Ses logs, traces et requêtes apparaissent au même endroit.

```=html
{% render "docs/components/shot", name: "log-explorer", alt: "L’Explorer de monoscope, avec un graphique des événements dans le temps au-dessus d’une liste de logs et de spans" %}
```

Pour tester le pipeline avec plus de données, envoyez des traces synthétiques :

```sh
monoscope telemetrygen --kind=trace --rate=5 --count=50 --service=my-service
```

{class="docs-table overflow-x-auto"}
:::
| Commande | Option | Ce qu’elle fait |
|---|---|---|
| `send-event` | `-m TEXT` | Message. Utilisez-la plusieurs fois pour envoyer un message sur plusieurs lignes. |
| | `--kind log\|trace\|error` | Type d’événement. Par défaut : `log`. |
| | `--level debug\|info\|warn\|error` | Sévérité. Par défaut : `info`. |
| | `--service NAME` | Nom du service. Par défaut : `monoscope-cli`. |
| | `-t KEY:VALUE`, `-e KEY:VALUE` | Tag et attributs supplémentaires. Chacune peut être utilisée plusieurs fois. |
| | `-r KEY:VALUE` | Attribut de ressource, par exemple `service.version:1.2.0`. |
| `telemetrygen` | `--kind trace\|log\|metric` | Type de télémétrie. Par défaut : `trace`. |
| | `--rate N` | Événements par seconde. Par défaut : `1`. |
| | `--count N` | Nombre total d’événements. Sans cette option, la commande tourne jusqu’à ce que vous l’arrêtiez. |
| | `--service NAME` | Nom du service. Par défaut : `telemetrygen`. |
:::

Si aucun événement n’arrive au bout d’une minute :

1. Vérifiez que `OTEL_RESOURCE_ATTRIBUTES` contient votre clé d’API, sans espaces.
2. Vérifiez que votre réseau autorise le trafic sortant vers `otel.monoscopehq.com` sur le port 443 (HTTPS, pour gRPC comme pour HTTP).
3. Lancez `monoscope auth status` pour voir vers quel projet la CLI envoie.

Si l’événement de la CLI arrive mais pas ceux de l’application, examinez la configuration de l’application séparément. Voir [Dépannage de l’intégration](/docs/sdks/troubleshooting/) et [Capture des données et identité](/docs/sdks/data-capture/).

{#Next-Steps}
## Étapes suivantes

```=html
<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 not-prose">
  <a href="/docs/dashboard/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-chart-line"></i><span class="text-2xl">Prendre ses repères</span></p>
    <span>Explorer, issues, monitors, dashboards et le catalogue d’API.</span>
  </a>
  <a href="/docs/ai/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-terminal"></i><span class="text-2xl">CLI, skills et MCP</span></p>
    <span>Enquêtez sur la production depuis votre terminal, votre agent de code ou tout client MCP.</span>
  </a>
  <a href="/docs/sdks/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-code"></i><span class="text-2xl">Guides des SDK</span></p>
    <span>Capturez les bodies de requête et de réponse, masquez des champs et signalez les erreurs.</span>
  </a>
</div>
```

Besoin d’aide pour la configuration ? [Écrivez-nous](mailto:hello@monoscope.tech) et nous vous aiderons à connecter votre stack.
