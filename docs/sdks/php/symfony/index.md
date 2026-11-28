---
title: Symfony
ogTitle: Symfony OpenTelemetry Guide
date: 2022-03-23
updatedDate: 2026-11-28
menuWeight: 3
---

# Symfony OpenTelemetry Guide

monoscope has no dedicated Symfony package. Use OpenTelemetry's zero-code PHP auto-instrumentation with the [Symfony instrumentation](https://packagist.org/packages/open-telemetry/opentelemetry-auto-symfony) instead. It creates spans for incoming requests, `HttpClient` calls and Messenger messages, and sends them to monoscope with no changes to your code.

```=html
<hr>
```

## Prerequisites

You need a monoscope project and its API key. If you do not have them yet, follow [Get started](/docs/onboarding/#get-your-api-key).

## Set Up With Your Coding Agent

Your coding agent can add the instrumentation for you. Install the monoscope skills and the monoscope CLI:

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

Then ask your agent to instrument the project. In Claude Code, run:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

The skill uses the CLI to add the SDK and to make sure that events arrive. To do the setup by hand, follow the steps below. For help from a person, [email us](mailto:hello@monoscope.tech).

## Installation

Install the OpenTelemetry PHP extension:

```sh
pecl install opentelemetry
```

Then add it to your `php.ini` file:

```ini
[opentelemetry]
extension=opentelemetry.so
```

Then install the SDK, the OTLP exporter and the Symfony instrumentation:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-symfony
```

To trace SQL queries, also install `open-telemetry/opentelemetry-auto-pdo`. Other auto-instrumentation packages are listed in the [OpenTelemetry registry](https://opentelemetry.io/ecosystem/registry/?language=php&component=instrumentation).

## Configuration

Set these environment variables in your shell or your deployment platform:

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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Tip</b></p>
  <p>Replace <code>YOUR_API_KEY</code> with an API key from <b>Settings &gt; API Keys</b> in monoscope.</p>
</div>
```

The extension reads these variables when PHP starts, before Symfony loads `.env`. With PHP-FPM, set them in the pool configuration (`env[OTEL_SERVICE_NAME] = your-service-name`) or in the container environment.

## Console Commands

The instrumentation covers HTTP requests and Messenger handlers (`messenger:consume`). Console commands and scheduled tasks need a span of their own. Wrap the body of `execute()`:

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

The SDK flushes spans when the PHP process shuts down.

## Next Steps

- Send a few requests to your application. Then open **Log Explorer** in [monoscope](https://app.monoscope.tech) to see the requests, logs and traces.
- [Find your way around the dashboard](/docs/dashboard/): issues, monitors, dashboards and the API catalog.
- [Investigate from your terminal or your agent](/docs/ai/) with the CLI, the skills and the MCP server.

```=html
<hr />
<a href="https://opentelemetry.io/docs/zero-code/php/" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-regular fa-book"></i>
    OpenTelemetry PHP zero-code docs
</a>
```
