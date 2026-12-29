---
sourceHash: 72a1b80f2904d981caba56998ed4e6e660f997e5
title: Pyramid
ogTitle: Guia do SDK para Pyramid
---

{#Pyramid-SDK-Guide}
# Guia do SDK para Pyramid

Neste guia, você vai integrar o OpenTelemetry à sua aplicação Pyramid e instalar o SDK do monoscope. Combinando o tracing e as métricas do OpenTelemetry com o SDK do monoscope, você monitora requisições de entrada e de saída, reporta erros e entende melhor a performance da sua aplicação. Com essa configuração, você acompanha as requisições e investiga problemas com eficiência.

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

Rode o comando abaixo para instalar o SDK do monoscope para Pyramid e os pacotes necessários do OpenTelemetry:

```sh
pip install monoscope-pyramid opentelemetry-distro opentelemetry-exporter-otlp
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
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" #Specifies the protocol to use for the OpenTelemetry exporter.
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true # enable logging auto instrumentation
```

Depois, rode o comando abaixo para iniciar o servidor com a instrumentação do OpenTelemetry:

```sh
opentelemetry-instrument python3 myapp.py
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Dica</b></p>
  <p>Substitua <code>YOUR_API_KEY</code> por uma chave de API de <b>Settings &gt; API Keys</b> no monoscope.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>A ordem de importação e carregamento importa:</b> o <code>opentelemetry-instrument</code> lê as variáveis de ambiente <code>OTEL_*</code> quando inicia. Exporte-as no mesmo shell (ou carregue-as de um arquivo <code>.env</code>) <i>antes</i> de rodar o comando. Caso contrário, a instrumentação usa os padrões e os seus traces não chegam ao monoscope.</p>
</div>
```

{#Monoscope-Pyramid-Configuration}
## Configuração do monoscope para Pyramid

Adicione as opções do monoscope ao seu dict de settings ou ao arquivo `development.ini` ou `production.ini`:

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">settings</button>
  <button class="tab-button" data-tab="tab2">arquivo .ini</button>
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

Depois, registre a tween `monoscope_pyramid.Monoscope` no ponto de entrada da sua aplicação (por exemplo, `app.py`):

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
| Opção | Descrição |
| ------ | ----------- |
| `SERVICE_NAME` | O nome da sua aplicação, como string. |
| `MONOSCOPE_DEBUG` | Defina como `True` para ativar o modo de debug. |
| `MONOSCOPE_TAGS` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `MONOSCOPE_SERVICE_VERSION` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `MONOSCOPE_REDACT_HEADERS` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `MONOSCOPE_REDACT_REQUEST_BODY` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `MONOSCOPE_REDACT_RESPONSE_BODY` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `MONOSCOPE_CAPTURE_REQUEST_BODY` | Defina como `True` para capturar o body da requisição. O padrão é `False`. |
| `MONOSCOPE_CAPTURE_RESPONSE_BODY` | Defina como `True` para capturar o body da resposta. O padrão é `False`. |
| `MONOSCOPE_ROUTES_WHITELIST` | Uma lista de prefixos de caminho. Quando definida, só são rastreadas as requisições cuja rota começa com um deles. |
| `MONOSCOPE_IGNORE_HTTP_CODES` | Uma lista de códigos de status HTTP a ignorar. |
:::

Em um arquivo `.ini`, escreva os valores de lista como strings separadas por vírgula, sem espaços depois das vírgulas.

{#Redacting-Sensitive-Data}
## Mascaramento de dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> e <code>proxy-authorization</code> são sempre mascarados, em requisições e respostas e em chamadas de saída, seja qual for a sua configuração. Os nomes de headers são comparados sem diferenciar maiúsculas de minúsculas.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para marcar um campo para mascaramento com este SDK, adicione campos ao seu arquivo `development.ini` ou `production.ini`, ou aos settings, com os caminhos dos campos que devem ser mascarados. Há três variáveis para configurar o que é mascarado:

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

Veja um exemplo de como fica a configuração com campos mascarados:

```=html
<section class="tab-group" data-tab-group="group2">
  <button class="tab-button" data-tab="tab3">settings</button>
  <button class="tab-button" data-tab="tab4">arquivo .ini</button>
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

Com o monoscope, você rastreia e reporta erros não tratados ou não capturados, problemas de API e anomalias em diferentes partes da sua aplicação. Isso ajuda a associar mais detalhes e contexto do seu backend a qualquer requisição de cliente que falhar.

Para reportar manualmente erros específicos em diferentes partes da sua aplicação, use a função `report_error()` do módulo `monoscope_pyramid`, passando os argumentos `request` e `error`, assim:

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
## Identificação de usuários e tenants

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><code>set_user</code>, <code>set_tenant</code> e <code>set_session</code> precisam de <code>monoscope-pyramid</code> 1.1.0 ou posterior e de <code>monoscope-common</code> 1.2.0 ou posterior.</p>
</div>
```

Anexe o usuário autenticado e o tenant a cada span de requisição para filtrar, agrupar e buscar por identidade no dashboard (por exemplo, "todos os erros de `user.email = jane@acme.com`"). Chame `set_user` e `set_tenant` em uma view (ou em uma tween que rode depois da autenticação). O SDK grava esses dados no span da requisição ativa com as chaves de atributo padrão (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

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

Os dois helpers ignoram campos ausentes, então informações parciais funcionam. Chamadas fora de uma requisição tratada pelo monoscope não fazem nada, sem aviso.

{#Tracking-sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, **o `session.id` é propagado e marcado automaticamente**, sem nenhum código no Pyramid. O SDK para navegador injeta o header W3C `baggage` em cada fetch/XHR de saída, e a tween do monoscope o extrai e marca o span da requisição com o atributo OTel padrão `session.id`.

Para sessões só no servidor, defina o ID da sessão junto com o usuário e o tenant no span da requisição ativa. Os três juntos, **quem**, **qual organização** e **qual sessão**, são o que torna um trace pesquisável e reproduzível no dashboard:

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

`set_session` grava o atributo padrão `session.id` no span da requisição ativa. Chamadas fora de uma requisição tratada pelo monoscope não fazem nada, sem aviso.

{#Monitoring-HTTPX-requests}
## Monitoramento de requisições HTTPX

Requisições de saída são as chamadas a APIs externas que a sua API faz. Por padrão, o monoscope monitora todas as requisições feitas a partir da sua aplicação, e todas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar as requisições HTTP de saída da sua aplicação, use a função `observe_request()` do módulo `monoscope_pyramid`, passando o argumento `request`, assim:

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

A tween do Pyramid cobre apenas requisições HTTP. Tasks do Celery, workers do RQ, jobs do APScheduler, scripts de console do Pyramid e workers independentes ficam invisíveis até que você os instrumente. Cubra sempre esses pontos junto com as rotas HTTP: sem isso, metade do seu trabalho em produção fica sem observabilidade.

Para o **Celery**, instale o pacote de auto-instrumentação e cada task ganha um span automaticamente:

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

Para **RQ, APScheduler, scripts de console do Pyramid ou qualquer worker próprio**, envolva cada handler em um span com a API de tracer do OpenTelemetry:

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

Em scripts de console e outros processos de execução única, chame `trace.get_tracer_provider().shutdown()` antes de sair, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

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
<a href="https://github.com/monoscope-tech/monoscope-python/tree/main/pyramid" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Pyramid
</a>
```
