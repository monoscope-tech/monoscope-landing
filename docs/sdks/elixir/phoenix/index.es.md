---
sourceHash: b6b169b4a4a2e4b54a37508c3b469dbe9a349384
title: Phoenix
ogTitle: Guía del SDK de Phoenix
---

{#Phoenix-SDK-Guide}
# Guía del SDK de Phoenix

El **SDK de Phoenix** de monoscope es un Plug que registra las solicitudes entrantes y las envía a monoscope. Esta guía muestra cómo instalarlo y configurarlo.

```=html
<hr>
```

{#Choose-the-Integration-Path}
## Elige la vía de integración

El Plug `apitoolkit_phoenix` de abajo usa el cliente heredado de ingesta de solicitudes. Captura los bodies de solicitud y respuesta, y su configuración es distinta de la de un exporter de OpenTelemetry. Los interruptores de captura de bodies de los SDK de otros lenguajes no se aplican a este Plug.

Para una integración nueva con OpenTelemetry, usa [OpentelemetryPhoenix](https://hexdocs.pm/opentelemetry_phoenix/readme.html) con la instrumentación de Bandit o Cowboy que corresponda. Inicializa su handler antes de que arranque el supervisor de la aplicación. Configura el exporter OTLP con la [guía de OpenTelemetry](/docs/sdks/opentelemetry/).

La instrumentación oficial de Phoenix requiere `Plug.Telemetry` en el endpoint. Consulta su guía de configuración para ver las opciones del adaptador y cubrir todo el ciclo de vida de la solicitud.

Con el Plug heredado, revisa el enmascaramiento de payloads antes de enviar tráfico real. Si la integración debe excluir los bodies, usa la vía de OpenTelemetry.

{#Prerequisites}
## Requisitos previos

Necesitas un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configúralo con tu agente de programación

Tu agente de programación puede añadir la instrumentación por ti. Instala las skills de monoscope y el CLI de monoscope:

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

Después pide a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill usa el CLI para añadir el SDK y comprobar que los eventos llegan. Para hacer la configuración a mano, sigue los pasos de abajo. Si prefieres la ayuda de una persona, [escríbenos](mailto:hello@monoscope.tech).

{#Installation}
## Instalación

Añade `apitoolkit_phoenix` a las dependencias de tu archivo `mix.exs`:

```elixir
def deps do
  [
    {:apitoolkit_phoenix, "~> 0.1.2"}
  ]
end
```

Después ejecuta `mix deps.get` para instalarlo. Consulta el [paquete en Hex](https://hex.pm/packages/apitoolkit_phoenix) para ver las versiones publicadas. Que una versión aparezca en el código del repositorio no significa que esté disponible en Hex.

{#Configuration}
## Configuración

Importa el Plug `ApitoolkitPhoenix` en tu archivo `router.ex` y añádelo a tu pipeline:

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

Solo `api_key` es obligatorio. Estos campos son opcionales:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `debug` | Ponlo en `true` para activar el modo de depuración. |
| `redact_headers` | Una lista de claves de headers HTTP que se enmascaran. En la versión publicada `0.1.2`, solo `cookie` se enmascara automáticamente. |
| `redact_request_body` | Una lista de JSONPaths del body de la solicitud que se enmascaran. |
| `redact_response_body` | Una lista de JSONPaths del body de la respuesta que se enmascaran. |
| `root_url` | La URL de la API de monoscope. Por defecto, `https://app.apitoolkit.io`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Reemplaza <code>YOUR_API_KEY</code> por una API key de <b>Settings &gt; API Keys</b> en monoscope.</p>
</div>
```

{#Redacting-Sensitive-Data}
## Enmascara datos sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>El paquete publicado <code>0.1.2</code> enmascara <code>cookie</code> automáticamente. Añade <code>authorization</code>, <code>set-cookie</code>, <code>proxy-authorization</code> y las claves de tu aplicación de forma explícita. Los valores por defecto del código más reciente no están garantizados en el paquete publicado.</p>
</div>

Si tienes campos sensibles que no deben enviarse a los servidores de monoscope, puedes marcarlos para que se enmascaren (esos campos nunca salen de tus servidores).

Para marcar un campo para enmascararlo con este SDK, pasa argumentos adicionales a la clave `config` con las rutas de los campos que deben enmascararse. Hay tres argumentos para configurar qué se enmascara:

1. `redact_headers`: una lista de claves de headers HTTP.
2. `redact_request_body`: una lista de JSONPaths del body de la solicitud.
3. `redact_response_body`: una lista de JSONPaths del body de la respuesta.

```=html
<hr />
```

JSONPath es un lenguaje de consulta para seleccionar y extraer datos de archivos JSON. Por ejemplo, dado este objeto JSON de ejemplo con datos de usuario:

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

Estas serían expresiones JSONPath válidas:

{class="docs-table"}
:::
| JSONPath | Descripción |
| -------- | ----------- |
| `$.user.addresses[*].zip` | En este caso, monoscope reemplaza el campo `zip` de todos los objetos de la lista `addresses` dentro del objeto `user` por la cadena `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | En este caso, monoscope reemplaza todo el objeto `credit_card` dentro del objeto `user` por la cadena `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Para saber más sobre JSONPaths, consulta la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentación oficial</a> o usa este <a href="https://jsonpath.com?ref=monoscope" target="_blank">evaluador de JSONPath</a> para validar tus expresiones JSONPath. </p>
  <p><b>También puedes usar nuestra <a href="/tools/json-redacter/">herramienta de enmascaramiento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver cómo quedarán los datos que tu API envía a monoscope después de enmascarar cualquier objeto JSON</b>.</p>
</div>
<hr />
```

Este es un ejemplo de configuración con campos enmascarados:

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
  <p><i class="fa-regular fa-circle-info"></i> <b>Nota</b></p>
  <ul>
    <li>El campo de configuración <code>redact_headers</code> espera una lista de <b>headers como cadenas, sin distinguir mayúsculas de minúsculas</b>.</li>
    <li>Los campos de configuración <code>redact_request_body</code> y <code>redact_response_body</code> esperan una lista de <b>JSONPaths como cadenas</b>.</li>
    <li>La lista de elementos que se enmascaran se aplica a todas las solicitudes y respuestas de los endpoints de tu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de errores

Con monoscope puedes seguir y reportar distintos errores no controlados o no capturados, problemas de API y anomalías en distintas partes de tu aplicación. Así asocias más detalle y contexto de tu backend a cualquier solicitud fallida de un cliente.

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Reportar todos los errores</button>
  <button class="tab-button" data-tab="tab2">Reportar errores concretos</button>
  <div id="tab1" class="tab-content">
Para reportar todos los errores no capturados, llama a `report_error()` con el `conn` y el error en tu función `handle_errors`:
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
Para reportar un error concreto, llama a `report_error()` en un controller con el `conn`, el error y `__STACKTRACE__`. Devuelve el `conn` actualizado, así que sigue usando ese `conn`:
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
## Puntos de entrada que no son HTTP (tareas en segundo plano, workers, CLIs)

El plug de Phoenix solo cubre las solicitudes HTTP. Los workers de Oban, los pipelines de Broadway, los pollers con GenServer y las tareas de Mix no son visibles hasta que envuelves cada handler en un span tú mismo. Cúbrelos siempre junto con tus rutas HTTP.

Los ejemplos de abajo usan OpenTelemetry, no el SDK de Phoenix. Añade las dependencias `opentelemetry` y `opentelemetry_exporter` y después apunta el exporter a monoscope:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
OTEL_SERVICE_NAME="my-service"
```

Para **Oban**, usa la instrumentación automática oficial: cada tarea recibe un span automáticamente:

```elixir
# mix.exs
{:opentelemetry_oban, "~> 1.1"}

# application.ex — in start/2 before children:
OpentelemetryOban.setup()
```

Para **Broadway**, los **pollers con GenServer** y las **tareas de Mix**, envuelve cada handler con `OpenTelemetry.Tracer`:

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

En las tareas de Mix y otros procesos de una sola ejecución, llama a `:opentelemetry.get_tracer_provider() |> :otel_tracer_provider.force_flush()` antes de salir para que el BatchSpanProcessor envíe los spans pendientes; si no, los spans se descartan sin aviso.

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Después abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Oriéntate en el dashboard](/docs/dashboard/): issues, monitores, dashboards y el API catalog.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con el CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/apitoolkit-phoenix" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Phoenix
</a>
```
