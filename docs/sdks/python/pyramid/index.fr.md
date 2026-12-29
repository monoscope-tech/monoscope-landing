---
sourceHash: 72a1b80f2904d981caba56998ed4e6e660f997e5
title: Pyramid
ogTitle: Guide du SDK Pyramid
---

{#Pyramid-SDK-Guide}
# Guide du SDK Pyramid

Ce guide explique comment intégrer OpenTelemetry à votre application Pyramid et installer le SDK monoscope pour étendre ses fonctionnalités. En combinant les traces et les métriques d’OpenTelemetry avec le SDK monoscope, vous surveillez les requêtes entrantes et sortantes, signalez les erreurs et comprenez mieux les performances de votre application. Vous suivez ainsi chaque requête et diagnostiquez les problèmes plus vite.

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

Lancez la commande ci-dessous pour installer le SDK Pyramid de monoscope et les paquets OpenTelemetry nécessaires :

```sh
pip install monoscope-pyramid opentelemetry-distro opentelemetry-exporter-otlp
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
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc" #Specifies the protocol to use for the OpenTelemetry exporter.
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true # enable logging auto instrumentation
```

Lancez ensuite la commande ci-dessous pour démarrer votre serveur instrumenté avec OpenTelemetry :

```sh
opentelemetry-instrument python3 myapp.py
```

```=html
<div class="callout">
  <p><i class="fa-regular fa-lightbulb"></i> <b>Conseil</b></p>
  <p>Remplacez <code>YOUR_API_KEY</code> par une clé d’API de <b>Settings &gt; API Keys</b> dans monoscope.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><b>L’ordre d’import et de chargement compte :</b> <code>opentelemetry-instrument</code> lit les variables d’environnement <code>OTEL_*</code> à son démarrage. Exportez-les dans le même shell (ou chargez-les depuis un fichier <code>.env</code>) <i>avant</i> de lancer la commande, sinon l’instrumentation utilise les valeurs par défaut et vos traces n’arrivent pas dans monoscope.</p>
</div>
```

{#monoscope-Pyramid-Configuration}
## Configuration de monoscope pour Pyramid

Ajoutez les options monoscope à votre dict de settings ou à votre fichier `development.ini` ou `production.ini` :

```=html
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">settings</button>
  <button class="tab-button" data-tab="tab2">fichier .ini</button>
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

Enregistrez ensuite le tween `monoscope_pyramid.Monoscope` dans le point d’entrée de votre application (par exemple `app.py`) :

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
| Option | Description |
| ------ | ----------- |
| `SERVICE_NAME` | Le nom de votre application, sous forme de chaîne. |
| `MONOSCOPE_DEBUG` | Mettez `True` pour activer le mode debug. |
| `MONOSCOPE_TAGS` | Une liste de tags définis pour vos services (pour grouper et filtrer les données dans le dashboard). |
| `MONOSCOPE_SERVICE_VERSION` | La version de votre application, sous forme de chaîne (pour aller plus loin dans le débogage depuis le dashboard). |
| `MONOSCOPE_REDACT_HEADERS` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `MONOSCOPE_REDACT_REQUEST_BODY` | Une liste de JSONPaths du body de la requête à masquer. |
| `MONOSCOPE_REDACT_RESPONSE_BODY` | Une liste de JSONPaths du body de la réponse à masquer. |
| `MONOSCOPE_CAPTURE_REQUEST_BODY` | Mettez `True` pour capturer le body de la requête. `False` par défaut. |
| `MONOSCOPE_CAPTURE_RESPONSE_BODY` | Mettez `True` pour capturer le body de la réponse. `False` par défaut. |
| `MONOSCOPE_ROUTES_WHITELIST` | Une liste de préfixes de chemin. Si elle est définie, seules les requêtes dont la route commence par l’un d’eux sont tracées. |
| `MONOSCOPE_IGNORE_HTTP_CODES` | Une liste de codes de statut HTTP à ignorer. |
:::

Dans un fichier `.ini`, écrivez les listes sous forme de chaînes séparées par des virgules, sans espace après les virgules.

{#Redacting-Sensitive-Data}
## Masquer les données sensibles

<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les en-têtes <code>authorization</code>, <code>cookie</code>, <code>set-cookie</code> et <code>proxy-authorization</code> sont toujours masqués, sur les requêtes, les réponses et les appels sortants, quelle que soit votre configuration. Les noms d’en-têtes sont comparés sans tenir compte de la casse.</p>
</div>

Si certains champs sont sensibles et ne doivent pas être envoyés aux serveurs monoscope, vous pouvez les marquer pour masquage (ils ne quittent alors jamais vos serveurs).

Pour marquer un champ à masquer avec ce SDK, ajoutez à votre fichier `development.ini` ou `production.ini`, ou à vos settings, des champs avec les chemins des champs concernés. Trois variables déterminent ce qui est masqué :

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

Voici à quoi ressemble la configuration avec des champs masqués :

```=html
<section class="tab-group" data-tab-group="group2">
  <button class="tab-button" data-tab="tab3">settings</button>
  <button class="tab-button" data-tab="tab4">fichier .ini</button>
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

Avec monoscope, vous pouvez suivre et signaler différentes erreurs non gérées ou non capturées, problèmes d’API et anomalies à différents endroits de votre application. Vous associez ainsi plus de détails et de contexte backend à toute requête client en échec.

Pour signaler manuellement des erreurs précises à différents endroits de votre application, utilisez la fonction `report_error()` du module `monoscope_pyramid`, en lui passant les arguments `request` et `error`, comme ceci :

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
## Identifier les utilisateurs et les tenants

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p><code>set_user</code>, <code>set_tenant</code> et <code>set_session</code> nécessitent <code>monoscope-pyramid</code> 1.1.0 ou plus récent et <code>monoscope-common</code> 1.2.0 ou plus récent.</p>
</div>
```

Rattachez l’utilisateur authentifié et son tenant à chaque span de requête pour filtrer, grouper et rechercher par identité dans le dashboard (par ex. « toutes les erreurs pour `user.email = jane@acme.com` »). Appelez `set_user` et `set_tenant` depuis une vue (ou un tween exécuté après l’authentification) : le SDK les écrit sur le span de la requête active avec les clés d’attributs standard (`user.id`, `user.email`, `user.full_name`, `tenant.id`, `tenant.name`).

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

Les deux fonctions ignorent les champs manquants : des informations partielles suffisent. En dehors d’une requête traitée par monoscope, les appels sont sans effet, sans message.

{#Tracking-sessions}
## Suivre les sessions

Si vous déployez le [SDK navigateur de monoscope](/docs/sdks/Javascript/browser/){target="\_blank"} sur votre frontend, **`session.id` est propagé et rattaché automatiquement**, sans code Pyramid. Le SDK navigateur injecte l’en-tête W3C `baggage` dans chaque fetch/XHR sortant, et le tween monoscope l’extrait pour l’ajouter au span de la requête sous l’attribut OTel standard `session.id`.

Pour les sessions côté serveur uniquement, définissez l’ID de session avec l’utilisateur et le tenant sur le span de la requête active. Ces trois éléments ensemble, **qui**, **quelle organisation**, **quelle session**, rendent une trace consultable et rejouable dans le dashboard :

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

`set_session` écrit l’attribut standard `session.id` sur le span de la requête active. En dehors d’une requête traitée par monoscope, les appels sont sans effet, sans message.

{#Monitoring-HTTPX-requests}
## Surveiller les requêtes HTTPX

Les requêtes sortantes sont les appels d’API externes que fait votre API. Par défaut, monoscope surveille toutes les requêtes que les utilisateurs font depuis votre application, et elles apparaissent toutes sur la page [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/){target="\_blank"}. Pour ne voir que les requêtes sortantes, ouvrez l’onglet **Outgoing** du [catalogue d’API](/docs/dashboard/dashboard-pages/api-catalog/). Chaque requête sortante renvoie vers la requête entrante qui l’a déclenchée.

Pour surveiller les requêtes HTTP sortantes de votre application, utilisez la fonction `observe_request()` du module `monoscope_pyramid`, en lui passant l’argument `request`, comme ceci :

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

La fonction `observe_request()` accepte un **argument `request` obligatoire**, et les arguments facultatifs suivants :

{class="docs-table"}
:::
| Option | Description |
| ------ | ----------- |
| `url_wildcard` | La chaîne `url_path` pour les URL avec des paramètres de chemin. |
| `MONOSCOPE_REDACT_HEADERS` | Une liste de clés d’en-têtes HTTP à masquer. `authorization`, `cookie`, `set-cookie` et `proxy-authorization` sont toujours masqués. |
| `MONOSCOPE_REDACT_REQUEST_BODY` | Une liste de JSONPaths du body de la requête à masquer. |
| `MONOSCOPE_REDACT_RESPONSE_BODY` | Une liste de JSONPaths du body de la réponse à masquer. |
:::

{#Non-HTTP-Entry-Points-Background-Jobs-Workers-CLIs}
## Points d’entrée hors HTTP (jobs en arrière-plan, workers, CLI)

Le tween Pyramid ne couvre que les requêtes HTTP. Les tâches Celery, les workers RQ, les jobs APScheduler, les scripts console Pyramid et les workers autonomes restent invisibles tant que vous ne les instrumentez pas vous-même. Couvrez-les toujours en même temps que vos routes HTTP : sans cela, la moitié de votre travail en production n’est pas observée.

Pour **Celery**, installez le paquet d’auto-instrumentation : chaque tâche reçoit alors automatiquement un span.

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

Pour **RQ, APScheduler, les scripts console Pyramid ou tout worker personnalisé**, enveloppez chaque handler dans un span avec l’API de tracer d’OpenTelemetry :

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

Pour les scripts console et autres processus ponctuels, appelez `trace.get_tracer_provider().shutdown()` avant de quitter pour que le BatchSpanProcessor vide sa file ; sinon les spans sont perdus sans avertissement.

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
<a href="https://github.com/monoscope-tech/monoscope-python/tree/main/pyramid" target="_blank" rel="noopener noreferrer" class="w-full btn btn-outline link link-hover">
    <i class="fa-brands fa-github"></i>
    Découvrir le SDK Pyramid
</a>
```
