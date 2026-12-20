---
sourceHash: 4da777e19263b85272194516649649a140037d8b
title: Django
ogTitle: Guide du SDK Django
---

{#Django-SDK-Guide}
# Guide du SDK Django

Ce guide explique comment intégrer OpenTelemetry à votre application Django et installer le SDK monoscope pour étendre ses fonctionnalités. En combinant les traces et les métriques d’OpenTelemetry avec le SDK monoscope, vous surveillez les requêtes entrantes et sortantes, signalez les erreurs et comprenez mieux les performances de votre application. Vous suivez ainsi chaque requête et diagnostiquez les problèmes plus vite.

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

Lancez la commande ci-dessous pour installer les SDK Django de monoscope et les paquets OpenTelemetry nécessaires :

```sh
pip install monoscope-django opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
```

{#Set-Up-OpenTelemetry}
## Configurer OpenTelemetry

OpenTelemetry vous permet d’envoyer traces, métriques et logs à la plateforme monoscope.
Pour configurer OpenTelemetry, définissez les variables d’environnement suivantes :

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
export OTEL_SERVICE_NAME="my-service" # Specifies the name of the service.
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY" # Adds your API KEY to the resource.
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" # Specifies the protocol to use for the OpenTelemetry exporter.
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true # enable logging auto instrumentation
export DJANGO_SETTINGS_MODULE={YOUR_DJANGO_PROJECT_NAME}.settings # Specifies the Django settings module to use.
```

Lancez ensuite la commande ci-dessous pour démarrer votre serveur instrumenté avec OpenTelemetry :

```sh
opentelemetry-instrument python3 manage.py runserver --noreload
```

Ou avec `gunicorn`

```sh
opentelemetry-instrument gunicorn myapp.wsgi
```

Ou avec `daphne`

```sh
opentelemetry-instrument daphne myapp.asgi:application
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Remplacez <code>YOUR_API_KEY</code> par une clé d’API de <b>Settings &gt; API Keys</b> dans monoscope.</p>
  <p>Remplacez <code>{YOUR_DJANGO_PROJECT_NAME}</code> par le nom de votre projet Django.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>L’ordre d’import et de chargement compte :</b> <code>opentelemetry-instrument</code> lit les variables d’environnement <code>OTEL_*</code> à son démarrage. Exportez-les dans le même shell (ou chargez-les depuis un fichier <code>.env</code>) <i>avant</i> de lancer la commande, sinon l’instrumentation utilise les valeurs par défaut et vos traces n’arrivent pas dans monoscope.</p>
</div>
```

{#Configuration}
## Configuration

Ajoutez les options monoscope au fichier de paramètres Django (`settings.py`) :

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

Ajoutez ensuite `monoscope_django.MonoscopeMiddleware` à la liste `MIDDLEWARE` de `settings.py` :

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
| Option | Description |
| ------ | ----------- |
| `MONOSCOPE_SERVICE_NAME` | Le nom de votre application, sous forme de chaîne |
| `MONOSCOPE_DEBUG` | Mettez `True` pour activer le mode debug. |
| `MONOSCOPE_TAGS` | Une liste de tags définis pour vos services (pour grouper et filtrer les données dans le dashboard). |
| `MONOSCOPE_SERVICE_VERSION` | La version de votre application, sous forme de chaîne (pour aller plus loin dans le débogage depuis le dashboard). |
| `MONOSCOPE_REDACT_HEADERS` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `MONOSCOPE_REDACT_REQUEST_BODY` | Une liste de JSONPaths du body de la requête à masquer. |
| `MONOSCOPE_REDACT_RESPONSE_BODY` | Une liste de JSONPaths du body de la réponse à masquer. |
| `MONOSCOPE_CAPTURE_REQUEST_BODY` | Mettez `True` pour capturer le body de la requête. `False` par défaut. |
| `MONOSCOPE_CAPTURE_RESPONSE_BODY` | Mettez `True` pour capturer le body de la réponse. `False` par défaut. |
:::

Pour ignorer certains chemins, donnez à `OTEL_PYTHON_EXCLUDED_URLS` une liste d’expressions régulières séparées par des virgules, par exemple `healthz,metrics`. Le middleware ne trace pas les requêtes dont le chemin correspond.

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les en-têtes <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> et <code>proxy-authorization</code> sont toujours masqués, sur les requêtes, les réponses et les appels sortants, quelle que soit votre configuration. Les noms d’en-têtes sont comparés sans tenir compte de la casse.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs monoscope, vous pouvez les marquer pour masquage (ils ne quittent alors jamais vos serveurs).

Pour marquer un champ à masquer avec ce SDK, ajoutez au fichier `settings.py` des options de configuration avec les chemins des champs concernés. Trois variables déterminent ce qui est masqué :

1. `MONOSCOPE_REDACT_HEADERS` : une liste de clés d’en-têtes HTTP.
2. `MONOSCOPE_REDACT_REQUEST_BODY` : une liste de JSONPaths du body de la requête.
3. `MONOSCOPE_REDACT_RESPONSE_BODY` : une liste de JSONPaths du body de la réponse.

```=html
<hr />
```

JSONPath est un langage de requête qui sert à sélectionner et extraire des données de fichiers JSON. Prenons par exemple cet objet JSON de données utilisateur :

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

Voici des exemples d’expressions JSONPath valides :

{class="docs-table"}
:::
| JSONPath | Description |
| -------- | ----------- |
| `$.user.addresses[*].zip` | Ici, monoscope remplace le champ `zip` de tous les objets de la liste `addresses` dans l’objet `user` par la chaîne `[CLIENT_REDACTED]`. |
| `$.user.credit_card` | Ici, monoscope remplace tout l’objet `credit_card` dans l’objet `user` par la chaîne `[CLIENT_REDACTED]`. |
:::

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Pour en savoir plus sur JSONPath, consultez la <a href="https://github.com/json-path/JsonPath/blob/master/README.md" target="_blank">documentation officielle</a> ou validez vos expressions JSONPath avec ce <a href="https://jsonpath.com?ref=monoscope" target="_blank">JSONPath Evaluator</a>. </p>
  <p><b>Vous pouvez aussi utiliser notre <a href="/tools/json-redacter/">outil de masquage JSON</a> <i class="fa-regular fa-screwdriver-wrench"></i> pour prévisualiser les données que votre API enverra finalement à monoscope, une fois un objet JSON masqué</b>.</p>
</div>
<hr />
```

Voici à quoi ressemble le fichier `settings.py` avec des champs masqués :

```python
MONOSCOPE_REDACT_HEADERS = ["content-type", "Authorization", "HOST"]
MONOSCOPE_REDACT_REQUEST_BODY = ["$.user.email", "$.user.addresses"]
MONOSCOPE_REDACT_RESPONSE_BODY = ["$.users[*].email", "$.users[*].credit_card"]
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-circle-info"></i> <b>Remarque</b></p>
  <ul>
    <li>La variable <code>MONOSCOPE_REDACT_HEADERS</code> attend une liste <b>d’en-têtes sous forme de chaînes, insensibles à la casse</b>.</li>
    <li>Les variables <code>MONOSCOPE_REDACT_REQUEST_BODY</code> et <code>MONOSCOPE_REDACT_RESPONSE_BODY</code> attendent une liste <b>de JSONPaths sous forme de chaînes</b>.</li>
    <li>La liste des éléments à masquer s’applique à toutes les requêtes et réponses des endpoints de votre serveur.</li>
  </ul>
</div>
```

{#Error-Reporting}
## Signalement des erreurs

monoscope détecte automatiquement de nombreuses erreurs non gérées, problèmes d’API et anomalies, mais vous pouvez signaler et suivre des erreurs précises à différents endroits de votre application. Vous associez ainsi plus de détails et de contexte backend à toute requête client en échec.

Pour signaler manuellement des erreurs précises à différents endroits de votre application, utilisez la fonction `report_error` du module `monoscope_django`, en lui passant `request` et `error`, comme ceci :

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
## Identifier les utilisateurs et les tenants

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><code>set_user</code>, <code>set_tenant</code> et <code>set_session</code> nécessitent <code>monoscope-django</code> 1.1.0 ou plus récent et <code>monoscope-common</code> 1.2.0 ou plus récent.</p>
</div>
```

Rattachez l’utilisateur authentifié et son tenant à chaque span de requête pour filtrer, grouper et rechercher par identité dans le dashboard (par ex. « toutes les erreurs pour `user.email = jane@acme.com` »). Appelez `set_user` et `set_tenant` depuis une vue ou un middleware personnalisé placé *après* `django.contrib.auth.middleware.AuthenticationMiddleware`, pour que `request.user` soit rempli. Le SDK les écrit sur le span de la requête active avec les clés d’attributs standard (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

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

Dans `settings.py`, placez le middleware **après** `MonoscopeMiddleware` et `AuthenticationMiddleware` :

```python
MIDDLEWARE = [
    "monoscope_django.MonoscopeMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "myapp.middleware.AttachIdentityMiddleware",
    # ...
]
```

Les deux fonctions ignorent les champs manquants : des informations partielles suffisent. En dehors d’une requête traitée par monoscope, les appels sont sans effet, sans message.

{#Tracking-sessions}
## Suivre les sessions

Si vous déployez le [SDK navigateur de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} sur votre frontend, **`session.id` est propagé et rattaché automatiquement**, sans code Django. Le SDK navigateur injecte l’en-tête W3C `baggage` dans chaque fetch/XHR sortant, et `MonoscopeMiddleware` l’extrait pour l’ajouter au span de la requête sous l’attribut OTel standard `session.id`.

Pour les sessions côté serveur uniquement, définissez l’ID de session avec l’utilisateur et le tenant dans le middleware d’identité. Ces trois éléments ensemble, **qui**, **quelle organisation**, **quelle session**, rendent une trace consultable et rejouable dans le dashboard :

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

`set_session` écrit l’attribut standard `session.id` sur le span de la requête active. En dehors d’une requête traitée par monoscope, les appels sont sans effet, sans message.

{#Monitoring-HTTPX-requests}
## Surveiller les requêtes HTTPX

Les requêtes sortantes sont les appels d’API externes que fait votre API. Par défaut, monoscope surveille toutes les requêtes que les utilisateurs font depuis votre application, et elles apparaissent toutes sur la page [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Pour ne voir que les requêtes sortantes, ouvrez l’onglet **Outgoing** du [catalogue d’API](/docs/dashboard/dashboard-pages/api-catalog/). Chaque requête sortante renvoie vers la requête entrante qui l’a déclenchée.

Pour surveiller les requêtes HTTP sortantes de votre application, utilisez la fonction `observe_request` du module `monoscope_django`, en lui passant l’argument `request`, comme ceci :

```python
from django.http import JsonResponse
from monoscope_django import observe_request

def hello_world(request, name):
  resp = observe_request(request).get(
    "https://jsonplaceholder.typicode.com/todos/2")
  return JsonResponse({"data": resp.json()})
```

La fonction `observe_request()` accepte un **argument `request` obligatoire**, et les arguments facultatifs suivants :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `url_wildcard` | La chaîne `url_path` pour les URL avec des paramètres de chemin. |
| `redact_headers` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `redact_response_body` | Une liste de JSONPaths du body de la réponse à masquer. |
| `redact_request_body` | Une liste de JSONPaths du body de la requête à masquer. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le middleware Django ne couvre que les requêtes HTTP. Les tâches Celery, les workers RQ, les commandes `manage.py` personnalisées et les jobs `django-cron` restent invisibles tant que vous ne les instrumentez pas vous-même. Couvrez-les toujours en même temps que vos routes HTTP : sans cela, la moitié de votre travail en production n’est pas observée.

Pour **Celery** (l’outil de tâches en arrière-plan le plus courant avec Django), installez le paquet d’auto-instrumentation : chaque tâche reçoit alors automatiquement un span.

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

Pour **RQ, APScheduler, les commandes de gestion personnalisées ou tout worker sans paquet d’instrumentation**, enveloppez chaque handler dans un span avec l’API de tracer d’OpenTelemetry :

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

Pour les commandes de gestion et autres scripts ponctuels, appelez `trace.get_tracer_provider().shutdown()` dans le bloc `finally` de votre méthode `handle()` pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement à la fin du processus.

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>La fonction <code>observe_request()</code> renvoie un client <a href="https://www.python-httpx.org/" target="_blank" rel="noopener noreferrer">HTTPX</a>. Utilisez-le comme n’importe quel client HTTPX.</p>
</div>
```

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.

```=html
<hr />
<a href="https://github.com/monoscope-tech/monoscope-python/tree/main/django" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Django
</a>
```
