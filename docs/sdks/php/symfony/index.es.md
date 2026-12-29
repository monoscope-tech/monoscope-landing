---
sourceHash: b3f8178ecbc4bcdbd13eb60afe6b52f145a4db2f
title: Symfony
ogTitle: Guía de OpenTelemetry para Symfony
---

{#Symfony-OpenTelemetry-Guide}
# Guía de OpenTelemetry para Symfony

monoscope no tiene un paquete propio para Symfony. En su lugar, usa la autoinstrumentación sin código de OpenTelemetry para PHP con la [instrumentación de Symfony](https://packagist.org/packages/open-telemetry/opentelemetry-auto-symfony). Crea spans para las solicitudes entrantes, las llamadas de `HttpClient` y los mensajes de Messenger, y los envía a monoscope sin cambios en tu código.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

Necesitas un proyecto de monoscope y su API key. Si todavía no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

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

Instala la extensión de OpenTelemetry para PHP:

```sh
pecl install opentelemetry
```

Luego agrégala a tu archivo `php.ini`:

```ini
[opentelemetry]
extension=opentelemetry.so
```

Después instala el SDK, el exporter OTLP y la instrumentación de Symfony:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-symfony
```

Para trazar las consultas SQL, instala también `open-telemetry/opentelemetry-auto-pdo`. Encontrarás otros paquetes de autoinstrumentación en el [registro de OpenTelemetry](https://opentelemetry.io/ecosystem/registry/?language=php&component=instrumentation).

{#Configuration}
## Configuración

Define estas variables de entorno en tu shell o en tu plataforma de deploy:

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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Reemplaza <code>YOUR_API_KEY</code> por una API key de <b>Settings &gt; API Keys</b> en monoscope.</p>
</div>
```

La extensión lee estas variables al iniciar PHP, antes de que Symfony cargue `.env`. Con PHP-FPM, defínelas en la configuración del pool (`env[OTEL_SERVICE_NAME] = your-service-name`) o en el entorno del contenedor.

{#Console-Commands}
## Comandos de consola

La instrumentación cubre las solicitudes HTTP y los handlers de Messenger (`messenger:consume`). Los comandos de consola y las tareas programadas necesitan su propio span. Envuelve el cuerpo de `execute()`:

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

El SDK envía los spans cuando termina el proceso de PHP.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://opentelemetry.io/docs/zero-code/php/" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-regular fa-book"></i>
    Documentación sin código de OpenTelemetry para PHP
</a>
```
