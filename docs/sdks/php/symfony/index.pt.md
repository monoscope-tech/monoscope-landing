---
sourceHash: b3f8178ecbc4bcdbd13eb60afe6b52f145a4db2f
title: Symfony
ogTitle: Guia de OpenTelemetry para Symfony
---

{#Symfony-OpenTelemetry-Guide}
# Guia de OpenTelemetry para Symfony

O monoscope não tem um pacote dedicado para Symfony. Em vez disso, use a auto-instrumentação PHP sem código do OpenTelemetry com a [instrumentação para Symfony](https://packagist.org/packages/open-telemetry/opentelemetry-auto-symfony). Ela cria spans para requisições de entrada, chamadas do `HttpClient` e mensagens do Messenger, e os envia ao monoscope sem mudanças no seu código.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

Você precisa de um projeto no monoscope e da chave de API dele. Se ainda não tiver, siga o guia [Primeiros passos](/docs/onboarding/#get-your-api-key).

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

Instale a extensão PHP do OpenTelemetry:

```sh
pecl install opentelemetry
```

Depois, adicione-a ao seu arquivo `php.ini`:

```ini
[opentelemetry]
extension=opentelemetry.so
```

Em seguida, instale o SDK, o exportador OTLP e a instrumentação para Symfony:

```sh
composer require \
    open-telemetry/sdk \
    open-telemetry/exporter-otlp \
    open-telemetry/opentelemetry-auto-symfony
```

Para rastrear consultas SQL, instale também `open-telemetry/opentelemetry-auto-pdo`. Outros pacotes de auto-instrumentação estão listados no [registro do OpenTelemetry](https://opentelemetry.io/ecosystem/registry/?language=php&component=instrumentation).

{#Configuration}
## Configuração

Defina estas variáveis de ambiente no seu shell ou na sua plataforma de deploy:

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
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Substitua <code>YOUR_API_KEY</code> por uma chave de API de <b>Settings &gt; API Keys</b> no monoscope.</p>
</div>
```

A extensão lê essas variáveis quando o PHP inicia, antes de o Symfony carregar o `.env`. Com PHP-FPM, defina-as na configuração do pool (`env[OTEL_SERVICE_NAME] = your-service-name`) ou no ambiente do container.

{#Console-Commands}
## Comandos de console

A instrumentação cobre requisições HTTP e handlers do Messenger (`messenger:consume`). Comandos de console e tarefas agendadas precisam de um span próprio. Envolva o corpo de `execute()`:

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

O SDK faz o flush dos spans quando o processo PHP é encerrado.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://opentelemetry.io/docs/zero-code/php/" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-regular fa-book"></i>
    Documentação do OpenTelemetry PHP sem código
</a>
```
