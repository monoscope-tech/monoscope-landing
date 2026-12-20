---
sourceHash: b3f8178ecbc4bcdbd13eb60afe6b52f145a4db2f
title: Symfony
ogTitle: Guide OpenTelemetry pour Symfony
---

{#Symfony-OpenTelemetry-Guide}
# Guide OpenTelemetry pour Symfony

monoscope n’a pas de paquet Symfony dédié. Utilisez plutôt l’auto-instrumentation PHP sans code d’OpenTelemetry avec l’[instrumentation Symfony](https://packagist.org/packages/open-telemetry/opentelemetry-auto-symfony). Elle crée des spans pour les requêtes entrantes, les appels `HttpClient` et les messages Messenger, et les envoie à monoscope sans modifier votre code.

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

Installez l’extension PHP d’OpenTelemetry :

```sh
pecl install opentelemetry
```

Ajoutez-la ensuite à votre fichier `php.ini` :

```ini
[opentelemetry]
extension=opentelemetry.so
```

Installez ensuite le SDK, l’exporteur OTLP et l’instrumentation Symfony :

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-symfony
```

Pour tracer les requêtes SQL, installez aussi `open-telemetry/opentelemetry-auto-pdo`. Les autres paquets d’auto-instrumentation sont listés dans le [registre OpenTelemetry](https://opentelemetry.io/ecosystem/registry/?language=php&component=instrumentation).

{#Configuration}
## Configuration

Définissez ces variables d’environnement dans votre shell ou sur votre plateforme de déploiement :

```sh
OTEL_PHP_AUTOLOAD_ENABLED=true
OTEL_SERVICE_NAME=your-service-name
OTEL_TRACES_EXPORTER=otlp
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_EXPORTER_OTLP_ENDPOINT=https://otel.monoscopehq.com
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_PROPAGATORS=baggage,tracecontext
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Remplacez <code>YOUR_API_KEY</code> par une clé d’API de <b>Settings &gt; API Keys</b> dans monoscope.</p>
</div>
```

L’extension lit ces variables au démarrage de PHP, avant que Symfony ne charge `.env`. Avec PHP-FPM, définissez-les dans la configuration du pool (`env[OTEL_SERVICE_NAME] = your-service-name`) ou dans l’environnement du conteneur.

{#Console-Commands}
## Commandes console

L’instrumentation couvre les requêtes HTTP et les handlers Messenger (`messenger:consume`). Les commandes console et les tâches planifiées ont besoin de leur propre span. Enveloppez le corps de `execute()` :

```php
use OpenTelemetry\API\Globals;
use OpenTelemetry\API\Trace\StatusCode;

protected function execute(InputInterface $input, OutputInterface $output): int
{
    $span = Globals::tracerProvider()->getTracer('app')->spanBuilder('app:my-command')->startSpan();
    $scope = $span->activate();
    try {
        // ... command logic
        return Command::SUCCESS;
    } catch (\Throwable $e) {
        $span->recordException($e);
        $span->setStatus(StatusCode::STATUS_ERROR);
        throw $e;
    } finally {
        $scope->detach();
        $span->end();
    }
}
```

Le SDK vide les spans à l’arrêt du processus PHP.

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://opentelemetry.io/docs/zero-code/php/" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-regular fa-book"></i>
    Documentation zero-code d’OpenTelemetry pour PHP
</a>
```
