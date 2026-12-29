---
sourceHash: 70daf700efab63aad2e08932562074be5d1cb591
title: Flask
ogTitle: Guia do SDK para Flask
---

{#Flask-SDK-Guide}
# Guia do SDK para Flask

Neste guia, você vai integrar o OpenTelemetry à sua aplicação Flask e instalar o SDK do monoscope. Combinando o tracing e as métricas do OpenTelemetry com o SDK do monoscope, você monitora requisições de entrada e de saída, reporta erros e entende melhor a performance da sua aplicação. Com essa configuração, você acompanha as requisições e investiga problemas com eficiência.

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

Rode o comando abaixo para instalar o SDK do monoscope para Flask e os pacotes necessários do OpenTelemetry:

```sh
pip install monoscope-flask opentelemetry-distro opentelemetry-exporter-otlp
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
opentelemetry-instrument flask run --app app
```

Ou com `gunicorn`:

```sh
opentelemetry-instrument gunicorn server:app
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

{#monoscope-Flask-Configuration}
## Configuração do monoscope para Flask

Inicialize o monoscope no ponto de entrada da sua aplicação (por exemplo, `app.py`). Registre os hooks `beforeRequest` e `afterRequest` dele:

```python
from flask import Flask
from monoscope_flask import Monoscope

app = Flask(__name__)

# Initialize Monoscope
monoscope = Monoscope()

@app.before_request
def before_request():
  monoscope.beforeRequest()

@app.after_request
def after_request(response):
  monoscope.afterRequest(response)
  return response
# END Initialize Monoscope

@app.route('/hello', methods=['GET', 'POST'])
def sample_route():
  return {"Hello": "World"}

if __name__ == "__main__":
  app.run(debug=True)
```

{class="docs-table"}
:::
| Opção | Descrição |
| ------ | ----------- |
| `service_name` | O nome da sua aplicação, como string (usado para depuração no dashboard). |
| `debug` | Defina como `True` para ativar o modo de debug. |
| `tags` | Uma lista de tags definidas para os seus serviços (usada para agrupar e filtrar dados no dashboard). |
| `service_version` | A versão da sua aplicação, como string (usada para depuração no dashboard). |
| `redact_headers` | Uma lista de nomes de headers HTTP a mascarar. `authorization`, `cookie`, `set-cookie` e `proxy-authorization` são sempre mascarados. |
| `redact_response_body` | Uma lista de JSONPaths do body da resposta a mascarar. |
| `redact_request_body` | Uma lista de JSONPaths do body da requisição a mascarar. |
| `capture_request_body` | Defina como `True` para capturar o body da requisição. O padrão é `False`. |
| `capture_response_body` | Defina como `True` para capturar o body da resposta. O padrão é `False`. |
:::

{#Redacting-Sensitive-Data}
## Mascaramento de dados sensíveis

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os headers <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> e <code>proxy-authorization</code> são sempre mascarados, em requisições e respostas e em chamadas de saída, seja qual for a sua configuração. Os nomes de headers são comparados sem diferenciar maiúsculas de minúsculas.</p>
</div>

Se você tem campos sensíveis que não devem ser enviados aos servidores do monoscope, pode marcá-los para mascaramento (esses campos nunca saem dos seus servidores).

Para marcar um campo para mascaramento com este SDK, adicione campos ao objeto de configuração `monoscope` com os caminhos dos campos que devem ser mascarados. Há três variáveis para configurar o que é mascarado:

1. `redact_headers`: uma lista de nomes de headers HTTP.
2. `redact_response_body`: uma lista de JSONPaths do body da resposta.
3. `redact_request_body`: uma lista de JSONPaths do body da requisição.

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

```python
from flask import Flask
from monoscope_flask import Monoscope

app = Flask(__name__)

redact_headers = ["content-type", "Authorization", "HOST"]
redact_response_body = ["$.user.email", "$.user.addresses"]
redact_request_body = ["$.users[*].email", "$.users[*].credit_card"]

monoscope = Monoscope(
  redact_headers=redact_headers,
  redact_response_body=redact_response_body,
  redact_request_body=redact_request_body
)

@app.before_request
def before_request():
  monoscope.beforeRequest()

@app.after_request
def after_request(response):
  monoscope.afterRequest(response)
  return response

@app.route('/hello', methods=['GET', 'POST'])
def sample_route():
  return {"Hello": "World"}

if __name__ == "__main__":
  app.run(debug=True)
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Observação</b></p>
  <ul>
    <li>A variável <code>redact_headers</code> espera uma lista de <b>nomes de headers como strings</b>, sem diferenciar maiúsculas de minúsculas.</li>
    <li>As variáveis <code>redact_response_body</code> e <code>redact_request_body</code> esperam uma lista de <b>JSONPaths como strings</b>.</li>
    <li>A lista de itens a mascarar vale para todas as requisições e respostas de todos os endpoints do seu servidor.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Reporte de erros

Com o monoscope, você rastreia e reporta erros não tratados ou não capturados, problemas de API e anomalias em diferentes partes da sua aplicação. Isso ajuda a associar mais detalhes e contexto do seu backend a qualquer requisição de cliente que falhar.

Para reportar manualmente erros específicos em diferentes partes da sua aplicação, use a função `report_error()` do módulo `monoscope_flask`, passando a `request` e o `error`, assim:

```python
from flask import Flask, request
from monoscope_flask import Monoscope, report_error

app = Flask(__name__)

monoscope = Monoscope()

@app.before_request
def before_request():
  monoscope.beforeRequest()

@app.after_request
def after_request(response):
  monoscope.afterRequest(response)
  return response

@app.route('/', methods=['GET', 'POST'])
def sample_route():
  try:
    value = 1 / 0
    return {"zero_division": value}
  except Exception as e:
    # Report the error to Monoscope
    report_error(request, e)
    return {"message": "Something went wrong"}

if __name__ == "__main__":
  app.run(debug=True)
```

{#Identifying-users-tenants}
## Identificação de usuários e tenants

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><code>set_user</code>, <code>set_tenant</code> e <code>set_session</code> precisam de <code>monoscope-flask</code> 1.1.0 ou posterior e de <code>monoscope-common</code> 1.2.0 ou posterior.</p>
</div>
```

Anexe o usuário autenticado e o tenant a cada span de requisição para filtrar, agrupar e buscar por identidade no dashboard (por exemplo, "todos os erros de `user.email = jane@acme.com`"). Chame `set_user` e `set_tenant` em qualquer handler ou hook `before_request` que rode depois da sua camada de autenticação. O SDK grava esses dados no span da requisição ativa com as chaves de atributo padrão (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

```python
from flask import g, request
from monoscope_flask import set_user, set_tenant

@app.before_request
def attach_identity():
    user = getattr(g, "user", None)
    if user is None:
        return
    set_user({"id": user.id, "email": user.email, "name": user.full_name})
    set_tenant({"id": user.org_id, "name": user.org_name})
```

Os dois helpers ignoram campos ausentes, então informações parciais funcionam. Eles precisam rodar dentro de uma requisição tratada pelo middleware do monoscope. Chamadas fora desse escopo não fazem nada, sem aviso.

{#Tracking-sessions}
## Rastreamento de sessões

Se você usa o [SDK do monoscope para navegador](/docs/sdks/Javascript/browser/){target="\_blank"} no frontend, **o `session.id` é propagado e marcado automaticamente**, sem nenhum código no Flask. O SDK para navegador injeta o header W3C `baggage` em cada fetch/XHR de saída, e o middleware do monoscope o extrai e marca o span da requisição com o atributo OTel padrão `session.id`.

Para sessões só no servidor, defina o ID da sessão junto com o usuário e o tenant no span da requisição ativa. Os três juntos, **quem**, **qual organização** e **qual sessão**, são o que torna um trace pesquisável e reproduzível no dashboard:

```python
from flask import g, session
from monoscope_flask import set_user, set_tenant, set_session

@app.before_request
def attach_identity():
    user = getattr(g, "user", None)
    if user is not None:
        set_user({"id": user.id, "email": user.email, "name": user.full_name})
        set_tenant({"id": user.org_id, "name": user.org_name})
    if session.sid:
        set_session(session.sid)
```

`set_session` grava o atributo padrão `session.id` no span da requisição ativa. Chamadas fora do escopo do middleware do monoscope não fazem nada, sem aviso.

{#Monitoring-HTTPX-requests}
## Monitoramento de requisições HTTPX

Requisições de saída são as chamadas a APIs externas que a sua API faz. Por padrão, o monoscope monitora todas as requisições feitas a partir da sua aplicação, e todas aparecem na página [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Para ver só as requisições de saída, abra a aba **Outgoing** do [catálogo de APIs](/docs/dashboard/dashboard-pages/api-catalog/). Cada requisição de saída aponta para a requisição de entrada que a disparou.

Para monitorar as requisições HTTP de saída da sua aplicação, use a função `observe_request()` do módulo `monoscope_flask`, passando o argumento `request`, assim:

```python
from flask import Flask, request
from monoscope_flask import Monoscope, observe_request

app = Flask(__name__)

monoscope = Monoscope()

@app.before_request
def before_request():
  monoscope.beforeRequest()

@app.after_request
def after_request(response):
  monoscope.afterRequest(response)
  return response

@app.route('/', methods=['GET', 'POST'])
def sample_route():
  resp = observe_request(request).get("https://jsonplaceholder.typicode.com/todos/2")
  return resp.read()

if __name__ == "__main__":
  app.run(debug=True)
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

O middleware do Flask cobre apenas requisições HTTP. Tasks do Celery, workers do RQ, jobs do APScheduler, comandos de CLI do Flask e scripts independentes ficam invisíveis até que você os instrumente. Cubra sempre esses pontos junto com as rotas HTTP: sem isso, metade do seu trabalho em produção fica sem observabilidade.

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

Para **RQ, APScheduler, comandos de CLI do Flask (`@app.cli.command`) ou qualquer worker próprio**, envolva cada handler em um span com a API de tracer do OpenTelemetry:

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

Em comandos de CLI do Flask e outros scripts de execução única, chame `trace.get_tracer_provider().shutdown()` antes de retornar, para que o BatchSpanProcessor faça o flush. Caso contrário, os spans são descartados sem aviso.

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
<a href="https://github.com/monoscope-tech/monoscope-python/tree/main/flask" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Conheça o SDK para Flask
</a>
```
