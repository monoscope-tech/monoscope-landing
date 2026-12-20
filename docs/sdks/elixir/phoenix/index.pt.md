---
sourceHash: b6b169b4a4a2e4b54a37508c3b469dbe9a349384
title: Phoenix
ogTitle: Guia do SDK Phoenix
---

{#Phoenix-SDK-Guide}
# Guia do SDK Phoenix

O **SDK Phoenix** do monoscope é um Plug que registra as requisições recebidas e as envia ao monoscope. Este guia mostra como instalá-lo e configurá-lo.

```=html
<hr>
```

{#Choose-the-Integration-Path}
## Escolha o caminho de integração

O Plug `apitoolkit_phoenix` abaixo usa o cliente legado de ingestão de requisições. Ele captura os bodies de requisição e resposta, e a configuração dele é diferente da de um exporter do OpenTelemetry. As opções de captura de body dos SDKs de outras linguagens não se aplicam a este Plug.

Para uma nova integração com OpenTelemetry, use o [OpentelemetryPhoenix](https://hexdocs.pm/opentelemetry_phoenix/readme.html) com a instrumentação adequada do Bandit ou do Cowboy. Inicialize o handler dele antes de o supervisor da aplicação iniciar. Configure o exporter OTLP seguindo o [guia do OpenTelemetry](/docs/sdks/opentelemetry/).

A instrumentação oficial do Phoenix exige `Plug.Telemetry` no endpoint. Consulte o guia de configuração dela para ver as opções de adapter e a cobertura completa do ciclo de vida da requisição.

No Plug legado, revise o mascaramento de payloads antes de enviar tráfego real. Se a integração não puder incluir bodies, use o caminho do OpenTelemetry.

{#Prerequisites}
## Pré-requisitos

Você precisa de um projeto no monoscope e da API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configure com seu agente de código

Seu agente de código pode adicionar a instrumentação para você. Instale as skills do monoscope e a CLI do monoscope:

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

Depois peça ao seu agente para instrumentar o projeto. No Claude Code, execute:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

A skill usa a CLI para adicionar o SDK e para confirmar que os eventos estão chegando. Para fazer a configuração manualmente, siga os passos abaixo. Para falar com uma pessoa, [mande um e-mail](mailto:hello@monoscope.tech).

{#Installation}
## Instalação

Adicione `apitoolkit_phoenix` às dependências no seu arquivo `mix.exs`:

```elixir
def deps do
  [
    {:apitoolkit_phoenix, "~> 0.1.2"}
  ]
end
```

Depois execute `mix deps.get` para instalá-lo. Veja as versões publicadas no [pacote do Hex](https://hex.pm/packages/apitoolkit_phoenix). Uma versão que aparece no código do repositório não significa que ela esteja disponível no Hex.

{#Configuration}
## Configuração

Importe o Plug `ApitoolkitPhoenix` no seu arquivo `router.ex` e adicione-o ao seu pipeline:

```elixir
defmodule HelloWeb.Router do
  use HelloWeb, :router
  use Plug.ErrorHandler
  import ApitoolkitPhoenix

  pipeline :api do
    plug :accepts, ["json"]
    plug ApitoolkitPhoenix,
      config: %{
        api_key: "YOUR_API_KEY",
        debug: false,
        redact_headers: ["authorization", "cookie", "set-cookie", "proxy-authorization", "x-api-key"],
      }
    # Other plugs...
  end
end
```

Só `api_key` é obrigatório. Estes campos são opcionais:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `debug` | Defina como `true` para ativar o modo de depuração. |
| `redact_headers` | Uma lista de chaves de headers HTTP a mascarar. Na versão publicada `0.1.2`, só `cookie` é mascarado automaticamente. |
| `redact_request_body` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `redact_response_body` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `root_url` | A URL da API do monoscope. O padrão é `https://app.apitoolkit.io`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Substitua <code>YOUR_API_KEY</code> por uma API key de <b>Settings &gt; API Keys</b> no monoscope.</p>
</div>
```

{#Redacting-Sensitive-Data}
## Mascarando dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>O pacote publicado <code>0.1.2</code> mascara <code>cookie</code> automaticamente. Adicione <code>authorization</code>, <code>set-cookie</code>, <code>proxy-authorization</code> e as chaves da aplicação explicitamente. Os padrões do código mais recente não são garantidos no pacote publicado.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para marcar um campo para mascaramento com este SDK, passe argumentos adicionais na chave `config` com os caminhos dos campos que devem ser mascarados. Há três argumentos para configurar o que é mascarado:

1. `redact_headers`: uma lista de chaves de headers HTTP.
2. `redact_request_body`: uma lista de JSONPaths do body da requisição.
3. `redact_response_body`: uma lista de JSONPaths do body da resposta.

```=html
<hr />
```

JSONPath é uma linguagem de consulta usada para selecionar e extrair dados de arquivos JSON. Por exemplo, dado o seguinte objeto JSON de exemplo com dados de usuário:

```json
{
  "user": {
    "name": "John Martha",
    "email": "john.martha@example.com",
    "addresses": [
      {
        "street": "123 Main St",
        "city": "Anytown",
        "state": "CA",
        "zip": "12345"
      },
      {
        "street": "123 Main St",
        "city": "Anytown",
        "state": "CA",
        "zip": "12345"
      }
    ],
    "credit_card": {
      "number": "4111111111111111",
      "expiration": "12/28",
      "cvv": "123"
    }
  }
}
```

Exemplos de expressões JSONPath válidas seriam:

{class="docs-table"}
:::
| JSONPath | Descrição |
| -------- | ----------- |
| `$.user.addresses[*].zip` | Neste caso, o monoscope substitui o campo `zip` em todos os objetos da lista `addresses` dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | Neste caso, o monoscope substitui o objeto `credit_card` inteiro dentro do objeto `user` pela string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Para saber mais sobre JSONPaths, consulte a <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentação oficial</a> ou use este <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a> para validar suas expressões JSONPath. </p>
  <p><b>Você também pode usar nossa <a href="/tools/json-redacter/">ferramenta de mascaramento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver como ficarão os dados enviados da sua API para o monoscope depois de mascarar um objeto JSON</b>.</p>
</div>
<hr />
```

Veja um exemplo de como fica a configuração com campos mascarados:

```elixir
defmodule HelloWeb.Router do
  use HelloWeb, :router
  use Plug.ErrorHandler
  import ApitoolkitPhoenix

  pipeline :api do
    plug :accepts, ["json"]
    # Other plugs
    plug ApitoolkitPhoenix,
      config: %{
        api_key: "YOUR_API_KEY",
        redact_headers: ["authorization", "cookie", "set-cookie", "proxy-authorization", "x-api-key"],
        redact_request_body: ["$.user.email", "$.user.addresses"],
        redact_response_body: ["$.users[*].email", "$.users[*].credit_card"]
      }
  end
end
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>O campo de configuração <code>redact_headers</code> espera uma lista de <b>headers como strings, sem diferenciar maiúsculas de minúsculas</b>.</li>
    <li>Os campos de configuração <code>redact_request_body</code> e <code>redact_response_body</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar é aplicada a todas as requisições e respostas de endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

Com o monoscope, você pode acompanhar e reportar erros não tratados ou não capturados, problemas de API e anomalias em diferentes partes da sua aplicação. Isso ajuda a associar mais detalhes e contexto do seu backend a qualquer requisição de cliente que falhar.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Reportar todos os erros</button>
  <button class="tab-button" data-tab="tab2">Reportar erros específicos</button>
  <div id="tab1" class="tab-content">
Para reportar todos os erros não capturados, chame `report_error()` com o `conn` e o erro na sua função `handle_errors`:
```

```elixir
@impl Plug.ErrorHandler
def handle_errors(conn, err) do
  conn = report_error(conn, err)
  json(conn, %{message: "Something went wrong!"})
end
```

```=html
  </div>
  <div id="tab2" class="tab-content">
Para reportar um erro específico, chame `report_error()` em um controller com o `conn`, o erro e `__STACKTRACE__`. A função retorna o `conn` atualizado, então continue usando esse `conn`:
```

```elixir
defmodule HelloWeb.PageController do
  use HelloWeb, :controller
  import ApitoolkitPhoenix

  def home(conn, _params) do
    conn =
      try do
        raise("Oops, something went wrong!")
      rescue
        err ->
          # Report the error to monoscope
          report_error(conn, err, __STACKTRACE__)
      end

    json(conn, %{message: "Hello, world!"})
  end
end
```

```=html
  </div>
</section>
```

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada não HTTP (jobs em segundo plano, workers, CLIs)

O plug do Phoenix cobre apenas requisições HTTP. Workers do Oban, pipelines do Broadway, pollers em GenServer e tasks do Mix ficam invisíveis até que você envolva cada handler em um span. Sempre cubra esses pontos junto com as suas rotas HTTP.

Os exemplos abaixo usam OpenTelemetry, não o SDK Phoenix. Adicione as dependências `opentelemetry` e `opentelemetry_exporter` e aponte o exporter para o monoscope:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="my-service"
```

Para o **Oban**, use a auto-instrumentação oficial: cada job recebe um span automaticamente:

```elixir
# mix.exs
{:opentelemetry_oban, "~> 1.1"}

# application.ex — in start/2 before children:
OpentelemetryOban.setup()
```

Para **Broadway**, **pollers em GenServer** e **tasks do Mix**, envolva cada handler com `OpenTelemetry.Tracer`:

```elixir
require OpenTelemetry.Tracer, as: Tracer

def process_email(payload) do
  Tracer.with_span "email.send", %{
    kind: :consumer,
    attributes: [
      {"messaging.system", "broadway"},
      {"messaging.operation", "process"},
      {"messaging.destination.name", "emails"},
      {"code.function", "MyApp.Worker.process_email"}
    ]
  } do
    try do
      send_email(payload)
    rescue
      e ->
        Tracer.record_exception(e, __STACKTRACE__)
        Tracer.set_status(:error, Exception.message(e))
        reraise e, __STACKTRACE__
    end
  end
end
```

Em tasks do Mix e outros processos de execução única, chame `:opentelemetry.get_tracer_provider() |> :otel_tracer_provider.force_flush()` antes de sair para que o BatchSpanProcessor envie os spans; caso contrário, os spans são descartados sem aviso.

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-phoenix" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explore o SDK Phoenix
</a>
```
