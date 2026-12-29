---
sourceHash: 4da777e19263b85272194516649649a140037d8b
title: Django
ogTitle: Guia do SDK para Django
---

{#Django-SDK-Guide}
# Guia do SDK para Django

Neste guia, você vai integrar o OpenTelemetry à sua aplicação Django e instalar o SDK do monoscope. Combinando o tracing e as métricas do OpenTelemetry com o SDK do monoscope, você monitora requisições de entrada e de saída, reporta erros e entende melhor a performance da sua aplicação. Com essa configuração, você acompanha as requisições e investiga problemas com eficiência.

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

Rode o comando abaixo para instalar o SDK do monoscope para Django e os pacotes necessários do OpenTelemetry:

```sh
pip install monoscope-django opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
```

{#Set-Up-OpenTelemetry}
## Configure o OpenTelemetry

Com o OpenTelemetry configurado, você envia traces, métricas e logs para a plataforma do monoscope.
Para configurar o OpenTelemetry, defina as seguintes variáveis de ambiente:

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true # enable logging auto instrumentation
export DJANGO_SETTINGS_MODULE={YOUR_DJANGO_PROJECT_NAME}.settings # Specifies the Django settings module to use.
```

Depois, rode o comando abaixo para iniciar o servidor com a instrumentação do OpenTelemetry:

```sh
opentelemetry-instrument python3 manage.py runserver --noreload
```

Ou rode com `gunicorn`

```sh
opentelemetry-instrument gunicorn myapp.wsgi
```

Ou com `daphne`

```sh
opentelemetry-instrument daphne myapp.asgi:application
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Substitua <code>YOUR_API_KEY</code> por uma chave de API de <b>Settings &gt; API Keys</b> no monoscope.</p>
  <p>Substitua <code>{YOUR_DJANGO_PROJECT_NAME}</code> pelo nome do seu projeto Django.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>A ordem de importação e carregamento importa:</b> o <code>opentelemetry-instrument</code> lê as variáveis de ambiente <code>OTEL_*</code> quando inicia. Exporte-as no mesmo shell (ou carregue-as de um arquivo <code>.env</code>) <i>antes</i> de rodar o comando. Caso contrário, a instrumentação usa os padrões e os seus traces não chegam ao monoscope.</p>
</div>
```

{#Configuration}
## Configuração

Adicione as opções do monoscope ao arquivo de configurações do Django (`settings.py`):

```python
from pathlib import Path
from dotenv import load_dotenv
import os

load_dotenv()

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Add the Monoscope configuration options
MONOSCOPE_CAPTURE_REQUEST_BODY = True
MONOSCOPE_CAPTURE_RESPONSE_BODY = True

# Application definition
INSTALLED_APPS = [
  'django.contrib.admin',
  'django.contrib.auth',
  'django.contrib.sessions',
]
```

Depois, adicione `monoscope_django.MonoscopeMiddleware` à lista `MIDDLEWARE` em `settings.py`:

```python
MIDDLEWARE = [
  'monoscope_django.MonoscopeMiddleware',  # Initialize Monoscope
  'django.middleware.security.SecurityMiddleware',
  'django.contrib.sessions.middleware.SessionMiddleware',
  'django.middleware.common.CommonMiddleware',
  # Add other middleware as needed
]
```

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `MONOSCOPE_SERVICE_NAME` | O nome da sua aplicação, como string. |
| `MONOSCOPE_DEBUG` | Defina como `True` para ativar o modo de debug. |
| `MONOSCOPE_TAGS` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `MONOSCOPE_SERVICE_VERSION` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `MONOSCOPE_REDACT_HEADERS` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `MONOSCOPE_REDACT_REQUEST_BODY` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `MONOSCOPE_REDACT_RESPONSE_BODY` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `MONOSCOPE_CAPTURE_REQUEST_BODY` | Defina como `True` para capturar o body da requisição. O padrão é `False`. |
| `MONOSCOPE_CAPTURE_RESPONSE_BODY` | Defina como `True` para capturar o body da resposta. O padrão é `False`. |
:::

Para ignorar alguns caminhos, defina `OTEL_PYTHON_EXCLUDED_URLS` como uma lista de expressões regulares separadas por vírgula, por exemplo `healthz,metrics`. O middleware não rastreia requisições cujo caminho corresponda a elas.

{#Redacting-Sensitive-Data}
## Mascaramento de dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> e <code>proxy-authorization</code> são sempre mascarados, em requisições e respostas e em chamadas de saída, seja qual for a sua configuração. Os nomes de headers são comparados sem diferenciar maiúsculas de minúsculas.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para marcar um campo para mascaramento com este SDK, adicione opções de configuração ao arquivo `settings.py` com os caminhos dos campos que devem ser mascarados. Há três variáveis para configurar o que é mascarado:

1. `MONOSCOPE_REDACT_HEADERS`: uma lista de nomes de headers HTTP.
2. `MONOSCOPE_REDACT_REQUEST_BODY`: uma lista de JSONPaths do body da requisição.
3. `MONOSCOPE_REDACT_RESPONSE_BODY`: uma lista de JSONPaths do body da resposta.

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

Exemplos de expressões JSONPath válidas:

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
  <p>Para saber mais sobre JSONPaths, consulte a <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentação oficial</a> ou use este <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a> para validar as suas expressões JSONPath. </p>
  <p><b>Você também pode usar a nossa <a href="/tools/json-redacter/">ferramenta de mascaramento de JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> para ver como ficam os dados finais enviados da sua API ao monoscope depois de mascarar qualquer objeto JSON</b>.</p>
</div>
<hr />
```

Veja um exemplo de como fica o arquivo `settings.py` com campos mascarados:

```python
MONOSCOPE_REDACT_HEADERS = ["content-type", "Authorization", "HOST"]
MONOSCOPE_REDACT_REQUEST_BODY = ["$.user.email", "$.user.addresses"]
MONOSCOPE_REDACT_RESPONSE_BODY = ["$.users[*].email", "$.users[*].credit_card"]
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>A variável <code>MONOSCOPE_REDACT_HEADERS</code> espera uma lista de <b>nomes de headers como strings</b>, sem diferenciar maiúsculas de minúsculas.</li>
    <li>As variáveis <code>MONOSCOPE_REDACT_REQUEST_BODY</code> e <code>MONOSCOPE_REDACT_RESPONSE_BODY</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar vale para todas as requisições e respostas de todos os endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

O monoscope detecta automaticamente diversos erros não tratados, problemas de API e anomalias, mas você também pode reportar e rastrear erros específicos em diferentes partes da sua aplicação. Isso ajuda a associar mais detalhes e contexto do seu backend a qualquer requisição de cliente que falhar.

Para reportar manualmente erros específicos em diferentes partes da sua aplicação, use a função `report_error` do módulo `monoscope_django`, passando a `request` e o `error`, assim:

```python
from django.http import JsonResponse
from monoscope_django import report_error

def hello_world(request, name):
  try:
    value = 1/0
    return JsonResponse({"hello": value})
  except Exception as e:
    report_error(request, e)
    return JsonResponse({"Error": "Something went wrong..."})
```

{#Identifying-users-tenants}
## Identificação de usuários e tenants

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><code>set_user</code>, <code>set_tenant</code> e <code>set_session</code> precisam de <code>monoscope-django</code> 1.1.0 ou posterior e de <code>monoscope-common</code> 1.2.0 ou posterior.</p>
</div>
```

Anexe o usuário autenticado e o tenant a cada span de requisição para filtrar, agrupar e buscar por identidade no dashboard (por exemplo, "todos os erros de `user.email = jane@acme.com`"). Chame `set_user` e `set_tenant` em uma view ou em um middleware próprio posicionado *depois* de `django.contrib.auth.middleware.AuthenticationMiddleware`, para que `request.user` esteja preenchido. O SDK grava esses dados no span da requisição ativa com as chaves de atributo padrão (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```python
# myapp/middleware.py
from monoscope_django import set_user, set_tenant

class AttachIdentityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = getattr(request, "user", None)
        if user is not None and user.is_authenticated:
            set_user({
                "id": user.id,
                "email": user.email,
                "name": user.get_full_name() or user.username,
            })
            set_tenant({
                "id": getattr(user, "org_id", None),
                "name": getattr(user, "org_name", None),
            })
        return self.get_response(request)
```

Em `settings.py`, liste o middleware **depois** de `MonoscopeMiddleware` e `AuthenticationMiddleware`:

```python
MIDDLEWARE = [
    "monoscope_django.MonoscopeMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "myapp.middleware.AttachIdentityMiddleware",
    # ...
]
```

Os dois helpers ignoram campos ausentes, então informações parciais funcionam. Chamadas fora de uma requisição tratada pelo monoscope não fazem nada, sem aviso.

{#Tracking-sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, **o `session.id` é propagado e marcado automaticamente**, sem nenhum código no Django. O SDK para navegador injeta o header W3C `baggage` em cada fetch/XHR de saída, e o `MonoscopeMiddleware` o extrai e marca o span da requisição com o atributo OTel padrão `session.id`.

Para sessões só no servidor, defina o ID da sessão junto com o usuário e o tenant dentro do middleware de identidade. Os três juntos, **quem**, **qual organização** e **qual sessão**, são o que torna um trace pesquisável e reproduzível no dashboard:

```python
# myapp/middleware.py
from monoscope_django import set_user, set_tenant, set_session

class AttachIdentityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = getattr(request, "user", None)
        if user is not None and user.is_authenticated:
            set_user({"id": user.id, "email": user.email, "name": user.get_full_name()})
            set_tenant({"id": getattr(user, "org_id", None), "name": getattr(user, "org_name", None)})
        if request.session.session_key:
            set_session(request.session.session_key)
        return self.get_response(request)
```

`set_session` grava o atributo padrão `session.id` no span da requisição ativa. Chamadas fora de uma requisição tratada pelo monoscope não fazem nada, sem aviso.

{#Monitoring-HTTPX-requests}
## Monitoramento de requisições HTTPX

Requisições de saída são as chamadas a APIs externas que a sua API faz. Por padrão, o monoscope monitora todas as requisições feitas a partir da sua aplicação, e todas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar as requisições HTTP de saída da sua aplicação, use a função `observe_request` do módulo `monoscope_django`, passando o argumento `request`, assim:

```python
from django.http import JsonResponse
from monoscope_django import observe_request

def hello_world(request, name):
  resp = observe_request(request).get(
    "https://jsonplaceholder.typicode.com/todos/2")
  return JsonResponse({"data": resp.json()})
```

A função `observe_request()` aceita um **argumento `request` obrigatório** e os seguintes argumentos opcionais:

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `url_wildcard` | A string `url_path` para URLs com parâmetros de caminho. |
| `redact_headers` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redact_response_body` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `redact_request_body` | Uma lista de JSONPaths do body da requisição a mascarar. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Pontos de entrada fora do HTTP (jobs em segundo plano, workers, CLIs)

O middleware do Django cobre apenas requisições HTTP. Tasks do Celery, workers do RQ, comandos `manage.py` próprios e jobs do `django-cron` ficam invisíveis até que você os instrumente. Cubra sempre esses pontos junto com as rotas HTTP: sem isso, metade do seu trabalho em produção fica sem observabilidade.

Para o **Celery** (o executor de tarefas em segundo plano mais comum no Django), instale o pacote de auto-instrumentação e cada task ganha um span automaticamente:

```sh
pip install opentelemetry-instrumentation-celery
```

```python
# celery.py — alongside your existing Celery app definition
from celery.signals import worker_process_init
from opentelemetry.instrumentation.celery import CeleryInstrumentor

@worker_process_init.connect(weak=False)
def init_celery_tracing(*args, **kwargs):
    CeleryInstrumentor().instrument()
```

Para **RQ, APScheduler, comandos de gerenciamento próprios ou qualquer worker sem pacote de instrumentação**, envolva cada handler em um span com a API de tracer do OpenTelemetry:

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

Em comandos de gerenciamento e outros scripts de execução única, chame `trace.get_tracer_provider().shutdown()` no bloco `finally` do método `handle()`, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso quando o processo termina.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>A função <code>observe_request()</code> retorna um cliente <a href="https://www.python-httpx.org/" target="_blank" rel="noopener noreferrer">HTTPX</a>. Use-o como usaria qualquer cliente HTTPX.</p>
</div>
```

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois, abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-python/tree/main/django" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Django
</a>
```
