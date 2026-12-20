---
sourceHash: 72a1b80f2904d981caba56998ed4e6e660f997e5
title: Pyramid
ogTitle: Guía del SDK de Pyramid
---

{#Pyramid-SDK-Guide}
# Guía del SDK de Pyramid

En esta guía vas a integrar OpenTelemetry en tu aplicación Pyramid e instalar el SDK de monoscope. OpenTelemetry aporta traces y métricas, y el SDK de monoscope agrega el monitoreo de las solicitudes entrantes y salientes y el reporte de errores, para que veas cómo se comporta tu aplicación. Con esta configuración puedes seguir cada solicitud y resolver problemas más rápido.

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

Ejecuta este comando para instalar el SDK de Pyramid de monoscope y los paquetes de OpenTelemetry necesarios:

```sh
pip install monoscope-pyramid opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
```

{#Set-Up-OpenTelemetry}
## Configura OpenTelemetry

Con OpenTelemetry configurado, envías traces, métricas y logs a la plataforma de monoscope.
Para configurar OpenTelemetry, define estas variables de entorno:

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" #Specifies the protocol to use for the OpenTelemetry exporter.
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true # enable logging auto instrumentation
```

Luego ejecuta este comando para iniciar tu servidor con la instrumentación de OpenTelemetry:

```sh
opentelemetry-instrument python3 myapp.py
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Reemplaza <code>YOUR_API_KEY</code> por una API key de <b>Settings &gt; API Keys</b> en monoscope.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>El orden de importación y carga importa:</b> <code>opentelemetry-instrument</code> lee las variables de entorno <code>OTEL_*</code> al iniciar. Expórtalas en la misma shell (o cárgalas desde un archivo <code>.env</code>) <i>antes</i> de ejecutar el comando; si no, la instrumentación usa los valores predeterminados y tus traces no llegan a monoscope.</p>
</div>
```

{#Monoscope-Pyramid-Configuration}
## Configuración de monoscope para Pyramid

Agrega las opciones de monoscope a tu diccionario de settings o a tu archivo `development.ini` o `production.ini`:

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">settings</button>
  <button class="tab-button" data-tab="tab2">archivo .ini</button>
    <div id="tab1" class="tab-content">
```

```python
settings = {
  "MONOSCOPE_DEBUG": False,
  "MONOSCOPE_TAGS": ["environment: production", "region: us-east-1"],
  "MONOSCOPE_SERVICE_VERSION": "v2.0",
  "MONOSCOPE_ROUTES_WHITELIST": ["/api/first", "/api/second"],
  "MONOSCOPE_IGNORE_HTTP_CODES": [404, 429]
}
```

```=html
  </div>
  <div id="tab2" class="tab-content">
```

```sh
MONOSCOPE_TAGS = environment: production,region: us-east-1
MONOSCOPE_SERVICE_VERSION = v2.0
MONOSCOPE_ROUTES_WHITELIST = /api/first,/api/second
MONOSCOPE_IGNORE_HTTP_CODES = 404,429
```

```=html
  </div>
</section>
```

Luego registra el tween `monoscope_pyramid.Monoscope` en el punto de entrada de tu aplicación (por ejemplo, `app.py`):

```python
from wsgiref.simple_server import make_server
from pyramid.config import Configurator
from pyramid.response import Response
from pyramid.view import view_config

@view_config(route_name='home')
def home(request):
  return Response('Welcome!')

if __name__ == '__main__':
  settings = {
    "MONOSCOPE_DEBUG": False,
  }
  with Configurator(settings=settings) as config:
    # Initialize Monoscope
    config.add_tween("monoscope_pyramid.Monoscope")
    # END Initialize Monoscope
    config.add_route('home', '/')
    config.scan()
    app = config.make_wsgi_app()
  server = make_server('0.0.0.0', 6543, app)
  server.serve_forever()
```

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `SERVICE_NAME` | El nombre de tu aplicación, como string. |
| `MONOSCOPE_DEBUG` | Ponlo en `True` para activar el modo de depuración. |
| `MONOSCOPE_TAGS` | Una lista de tags definidos para tus servicios (sirven para agrupar y filtrar datos en el dashboard). |
| `MONOSCOPE_SERVICE_VERSION` | La versión de tu aplicación, como string (sirve para depurar mejor desde el dashboard). |
| `MONOSCOPE_REDACT_HEADERS` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `MONOSCOPE_REDACT_REQUEST_BODY` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
| `MONOSCOPE_REDACT_RESPONSE_BODY` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `MONOSCOPE_CAPTURE_REQUEST_BODY` | Ponlo en `True` para capturar el body de la solicitud. Por defecto es `False`. |
| `MONOSCOPE_CAPTURE_RESPONSE_BODY` | Ponlo en `True` para capturar el body de la respuesta. Por defecto es `False`. |
| `MONOSCOPE_ROUTES_WHITELIST` | Una lista de prefijos de ruta. Si la defines, solo se trazan las solicitudes cuya ruta empieza por alguno de ellos. |
| `MONOSCOPE_IGNORE_HTTP_CODES` | Una lista de códigos de estado HTTP a omitir. |
:::

En un archivo `.ini`, escribe los valores de lista como strings separados por comas, sin espacios después de las comas.

{#Redacting-Sensitive-Data}
## Enmascaramiento de datos sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Los headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> y <code>proxy-authorization</code> se enmascaran siempre, en solicitudes y respuestas y en las llamadas salientes, sin importar lo que configures. Los nombres de headers se comparan sin distinguir mayúsculas de minúsculas.</p>
</div>

Si tienes campos sensibles que no deben enviarse a los servidores de monoscope, puedes marcarlos para enmascararlos (esos campos nunca salen de tus servidores).

Para marcar un campo para enmascararlo con este SDK, agrega campos a tu archivo `development.ini` o `production.ini` o a tus settings con las rutas de los campos que quieres enmascarar. Hay tres variables para configurar qué se enmascara:

1. `MONOSCOPE_REDACT_HEADERS`: una lista de claves de headers HTTP.
2. `MONOSCOPE_REDACT_REQUEST_BODY`: una lista de JSONPaths del body de la solicitud.
3. `MONOSCOPE_REDACT_RESPONSE_BODY`: una lista de JSONPaths del body de la respuesta.

```=html
<hr />
```

JSONPath es un lenguaje de consulta para seleccionar y extraer datos de archivos JSON. Por ejemplo, dado este objeto JSON de ejemplo con datos de un usuario:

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
| `$.user.addresses[*].zip` | En este caso, monoscope reemplaza el campo `zip` de todos los objetos de la lista `addresses` dentro del objeto `user` por el string `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | En este caso, monoscope reemplaza todo el objeto `credit_card` dentro del objeto `user` por el string `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>Para saber más sobre JSONPath, consulta la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentación oficial</a> o usa este <a href="https://jsonpath.com?ref=monoscope" target="_blank">evaluador de JSONPath</a> para validar tus expresiones JSONPath. </p>
  <p><b>También puedes usar nuestra <a href="/tools/json-redacter/">herramienta de enmascaramiento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver cómo quedan los datos que tu API envía a monoscope después de enmascarar cualquier objeto JSON</b>.</p>
</div>
<hr />
```

Así se vería la configuración con campos enmascarados:

```=html
<section class="tab-group" data-tab-group="group2">
  <button class="tab-button" data-tab="tab3">settings</button>
  <button class="tab-button" data-tab="tab4">archivo .ini</button>
  <div id="tab3" class="tab-content">
```

```python
settings = {
  "MONOSCOPE_REDACT_HEADERS": ["content-type", "Authorization", "HOST"],
  "MONOSCOPE_REDACT_REQUEST_BODY": ["$.user.email", "$.user.addresses"],
  "MONOSCOPE_REDACT_RESPONSE_BODY": ["$.users[*].email", "$.users[*].credit_card"]
}
```

```=html
  </div>
  <div id="tab4" class="tab-content">
```

```sh
MONOSCOPE_REDACT_HEADERS = content-type,Authorization,HOST
MONOSCOPE_REDACT_REQUEST_BODY = $.user.email,$.user.addresses
MONOSCOPE_REDACT_RESPONSE_BODY = $.users[*].email,$.users[*].credit_card
```

```=html
  </div>
</section>
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Nota</b></p>
  <ul>
    <li>La variable <code>MONOSCOPE_REDACT_HEADERS</code> espera una lista de <b>headers como strings, sin distinguir mayúsculas de minúsculas</b>.</li>
    <li>Las variables <code>MONOSCOPE_REDACT_REQUEST_BODY</code> y <code>MONOSCOPE_REDACT_RESPONSE_BODY</code> esperan una lista de <b>JSONPaths como strings</b>.</li>
    <li>La lista de elementos a enmascarar se aplica a todas las solicitudes y respuestas de todos los endpoints de tu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de errores

Con monoscope puedes rastrear y reportar errores no manejados o no capturados, problemas de la API y anomalías en distintas partes de tu aplicación. Así puedes asociar más detalle y contexto de tu backend a cualquier solicitud de un cliente que falle.

Para reportar manualmente errores concretos en distintas partes de tu aplicación, usa la función `report_error()` del módulo `monoscope_pyramid` y pásale los argumentos `request` y `error`, así:

```python
from pyramid.response import Response
from pyramid.view import view_config
from monoscope_pyramid import observe_request, report_error

@view_config(route_name='home')
def home(request):
  try:
    resp = observe_request(request).get(
      "https://jsonplaceholder.typicode.com/todos/2")
    return Response(resp.read())
  except Exception as e:
    report_error(request, e)
    return Response("something went wrong")
```

{#Identifying-users-tenants}
## Identificar usuarios y tenants

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><code>set_user</code>, <code>set_tenant</code> y <code>set_session</code> necesitan <code>monoscope-pyramid</code> 1.1.0 o posterior y <code>monoscope-common</code> 1.2.0 o posterior.</p>
</div>
```

Adjunta el usuario autenticado y el tenant a cada span de solicitud para filtrar, agrupar y buscar por identidad en el dashboard (por ejemplo, "todos los errores de `user.email = jane@acme.com`"). Llama a `set_user` y `set_tenant` desde una vista (o un tween que se ejecute después de la autenticación). El SDK los escribe en el span de la solicitud activa con las claves de atributo estándar (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```python
from pyramid.view import view_config
from monoscope_pyramid import set_user, set_tenant

@view_config(route_name="me", renderer="json")
def me_view(request):
    user = request.authenticated_userid and request.user
    if user is not None:
        set_user({"id": user.id, "email": user.email, "name": user.full_name})
        set_tenant({"id": user.org_id, "name": user.org_name})
    return {"id": user.id if user else None}
```

Ambos helpers omiten los campos que faltan, así que puedes pasar información parcial. Fuera de una solicitud que maneje monoscope, las llamadas no hacen nada y no avisan.

{#Tracking-sessions}
## Seguimiento de sesiones

Si incluyes el [SDK de navegador de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} en tu frontend, **`session.id` se propaga y se etiqueta automáticamente**, sin código de Pyramid. El SDK de navegador inyecta el header W3C `baggage` en cada fetch/XHR saliente, y el tween de monoscope lo extrae y etiqueta el span de la solicitud con el atributo estándar de OTel `session.id`.

Para sesiones solo del servidor, define el ID de sesión junto con el usuario y el tenant en el span de la solicitud activa. Los tres juntos (**quién**, **qué organización**, **qué sesión**) son lo que hace que un trace se pueda buscar y reproducir en el dashboard:

```python
from pyramid.view import view_config
from monoscope_pyramid import set_user, set_tenant, set_session

@view_config(route_name="me", renderer="json")
def me_view(request):
    user = request.authenticated_userid and request.user
    if user is not None:
        set_user({"id": user.id, "email": user.email, "name": user.full_name})
        set_tenant({"id": user.org_id, "name": user.org_name})
    if request.session.id:
        set_session(request.session.id)
    return {"id": user.id if user else None}
```

`set_session` escribe el atributo estándar `session.id` en el span de la solicitud activa. Fuera de una solicitud que maneje monoscope, las llamadas no hacen nada y no avisan.

{#Monitoring-HTTPX-requests}
## Monitoreo de solicitudes con HTTPX

Las solicitudes salientes son las llamadas a APIs externas que haces desde tu API. De forma predeterminada, monoscope monitorea todas las solicitudes que se hacen desde tu aplicación y todas aparecen en la página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver solo las solicitudes salientes, abre la pestaña **Outgoing** del [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada solicitud saliente enlaza con la solicitud entrante que la originó.

Para monitorear las solicitudes HTTP salientes de tu aplicación, usa la función `observe_request()` del módulo `monoscope_pyramid` y pásale el argumento `request`, así:

```python
from pyramid.response import Response
from pyramid.view import view_config
from monoscope_pyramid import observe_request

@view_config(route_name='home')
def home(request):
  resp = observe_request(request).get(
    "https://jsonplaceholder.typicode.com/todos/2")
  return Response(resp.read())
```

La función `observe_request()` recibe un **argumento `request` obligatorio** y estos argumentos opcionales:

{class="docs-table"}
:::
| Opción | Descripción |
| ------ | ----------- |
| `url_wildcard` | El string `url_path` para URLs con parámetros de ruta. |
| `redact_headers` | Una lista de claves de headers HTTP a enmascarar. `authorization`, `cookie`, `set-cookie` y `proxy-authorization` se enmascaran siempre. |
| `redact_response_body` | Una lista de JSONPaths del body de la respuesta a enmascarar. |
| `redact_request_body` | Una lista de JSONPaths del body de la solicitud a enmascarar. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Puntos de entrada que no son HTTP (jobs en segundo plano, workers, CLIs)

El tween de Pyramid solo cubre las solicitudes HTTP. Las tareas de Celery, los workers de RQ, los jobs de APScheduler, los console scripts de Pyramid y los workers independientes no se ven hasta que los instrumentas tú mismo. Cúbrelos siempre junto con tus rutas HTTP: sin eso, la mitad del trabajo que haces en producción queda sin observabilidad.

Para **Celery**, instala el paquete de autoinstrumentación y cada tarea tendrá su span automáticamente:

```sh
pip install opentelemetry-instrumentation-celery
```

```python
from celery.signals import worker_process_init
from opentelemetry.instrumentation.celery import CeleryInstrumentor

@worker_process_init.connect(weak=False)
def init_celery_tracing(*args, **kwargs):
    CeleryInstrumentor().instrument()
```

Para **RQ, APScheduler, console scripts de Pyramid o cualquier worker propio**, envuelve cada handler en un span con la API del tracer de OpenTelemetry:

```python
from opentelemetry import trace
from opentelemetry.trace.status import Status, StatusCode

tracer = trace.get_tracer("my-service-worker")

def process_email(payload: dict) -> None:
    with tracer.start_as_current_span(
        "email.send",
        attributes={
            "messaging.system": "rq",
            "messaging.operation": "process",
            "messaging.destination.name": "emails",
            "code.function": "process_email",
        },
    ) as span:
        try:
            send_email(payload)
        except Exception as exc:
            span.record_exception(exc)
            span.set_status(Status(StatusCode.ERROR))
            raise
```

En los console scripts y otros procesos de una sola ejecución, llama a `trace.get_tracer_provider().shutdown()` antes de salir para que el BatchSpanProcessor envíe los spans; si no, se descartan sin aviso.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Consejo</b></p>
  <p>La función <code>observe_request()</code> devuelve un cliente de <a href="https://www.python-httpx.org/" target="_blank" rel="noopener noreferrer">HTTPX</a>. Úsalo como cualquier otro cliente de HTTPX.</p>
</div>
```

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Luego abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Recorre el dashboard](/docs/dashboard/): issues, monitores, dashboards y el catálogo de APIs.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con la CLI, las skills y el servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-python/tree/main/pyramid" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Explora el SDK de Pyramid
</a>
```
