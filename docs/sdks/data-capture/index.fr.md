---
sourceHash: 8f76848dc36fd61a5beaf2f460b2899841f32f55
title: "Capture des données et identité"
ogTitle: "Capturer les payloads, masquer les champs et identifier les utilisateurs"
---

{#Data-Capture-and-Identity}
# Capture des données et identité

OpenTelemetry fournit les traces, les logs et les métriques que monoscope reçoit. Les SDK de framework ajoutent le contexte de la requête, la capture optionnelle des payloads et des outils de signalement des erreurs. Configurez ces fonctionnalités avant d’envoyer du trafic de production.

{#Choose-the-Data-You-Need}
## Choisir les données dont vous avez besoin

| Données | Provenance | Ce qu’il faut configurer |
|---|---|---|
| Durée HTTP, méthode et statut | Instrumentation HTTP | Initialisez OpenTelemetry avant les bibliothèques de l’application. |
| Bodies de requête et de réponse | SDK de framework monoscope | Activez explicitement la capture des bodies, puis masquez les champs sensibles. |
| Payloads HTTP sortants | L’intégration du client HTTP du SDK | Configurez le wrapper de client pris en charge et ses options de masquage. |
| Utilisateur et tenant | Votre couche d’authentification | Appelez les fonctions d’identité dans la requête active. |
| Corrélation des sessions navigateur | SDK navigateur et propagation côté backend | Conservez le baggage W3C et le contexte de trace entre les services. |
| Spans des workers et des tâches planifiées | Instrumentation de la file d’attente ou votre tracer | Couvrez chaque point d’entrée non HTTP. |
| Logs et métriques de l’application | Providers OpenTelemetry propres à chaque signal | Configurez leurs exporters en plus de l’exporter de traces. |

La capture des bodies est désactivée par défaut dans les SDK actuels pour Node.js, Python, Go, PHP, Java et .NET. L’ancien Plug Phoenix capture les bodies et utilise un chemin d’ingestion distinct. Consultez son [guide](/docs/sdks/elixir/phoenix/) avant de l’activer. Les noms de configuration exacts et les clients pris en charge varient selon le framework. Reportez-vous au [guide du framework](/docs/sdks/) pour ses options.

{#Enable-Body-Capture-and-Redaction-Together}
## Activer ensemble la capture des bodies et le masquage

Pour Express, créez le client après la configuration d’OpenTelemetry et avant d’enregistrer les routes :

```ts
import { Monoscope } from "@monoscopetech/express";

const monoscopeClient = Monoscope.NewClient({
  captureRequestBody: true,
  captureResponseBody: true,
  redactHeaders: ["x-api-key"],
  redactRequestBody: ["$.password", "$.payment.card_number"],
  redactResponseBody: ["$.access_token"],
});

app.use(monoscopeClient.middleware);
```

Ce fragment suppose une `app` Express existante, un body parser et un SDK OpenTelemetry déjà initialisé. Voir la [configuration complète d’Express](/docs/sdks/nodejs/expressjs/).

Dans ces options, les chemins de body sont des JSONPath. Un chemin doit correspondre à la forme réelle de votre JSON. Envoyez une requête synthétique pour vérifier que le masquage fonctionne avant d’activer la capture sur le trafic réel.

Les valeurs par défaut des en-têtes dépendent de la version du package installée. Configurez explicitement `authorization`, `cookie`, `set-cookie`, `proxy-authorization` et les clés de votre application lors d’une mise à jour ou avec un package plus ancien. Les packages publiés Java `2.0.9` et Phoenix `0.1.2` n’ont pas certaines valeurs par défaut présentes dans le code source plus récent de leur dépôt. Consultez leurs guides de framework pour le comportement propre à chaque version.

Le masquage d’un en-tête ne retire pas la même valeur d’une URL, d’un paramètre de requête, d’un message de log ou d’un autre attribut de span. Configurez chaque chemin de capture susceptible de contenir des données sensibles.

{#Identify-Users-and-Tenants}
## Identifier les utilisateurs et les tenants

Appelez les fonctions après l’authentification, pendant que le span du middleware de la requête est actif. Utilisez des identifiants applicatifs stables.

{#Nodejs}
### Node.js

```ts
import { setUser, setTenant } from "@monoscopetech/express";

// Inside an authenticated request handler:
setUser({ id: user.id, email: user.email, name: user.name });
setTenant({ id: organization.id, name: organization.name });
```

{#Python}
### Python

```python
from monoscope_fastapi import set_user, set_tenant

# Inside an authenticated request handler:
set_user({"id": user.id, "email": user.email, "name": user.name})
set_tenant({"id": organization.id, "name": organization.name})
```

Ces fragments utilisent les objets `user` et `organization` de votre application. Les identifiants seuls suffisent si vous ne voulez pas envoyer de noms ni d’adresses e-mail.

Les fonctions écrivent ces attributs de span :

| Valeur transmise | Champ de requête |
|---|---|
| ID de l’utilisateur | `attributes.user.id` |
| E-mail de l’utilisateur | `attributes.user.email` |
| Nom de l’utilisateur | `attributes.user.full_name` |
| ID du tenant | `attributes.tenant.id` |
| Nom du tenant | `attributes.tenant.name` |

Les appels faits hors du périmètre de requête du middleware n’associent aucune identité. Les attributs du span de requête ne sont pas copiés automatiquement sur chaque span enfant ni sur chaque log.

Pour trouver les requêtes d’un tenant :

```kql
attributes.tenant.id == "acme"
```

Pour les traitements en arrière-plan, ajoutez explicitement les attributs d’identité nécessaires au span du worker. Conservez le contexte de trace via l’intégration de la file d’attente pour pouvoir suivre la requête jusque dans le worker.

{#Correlate-Sessions-Across-Browser-and-Backend}
## Corréler les sessions entre navigateur et backend

Le SDK navigateur envoie l’identité de session dans le baggage W3C. Les middlewares backend pris en charge lisent `session.id` dans le contexte de baggage actif et l’ajoutent au span de la requête.

Pour votre propre identifiant de session serveur, appelez `setSession(id)` en Node.js ou `set_session(id)` en Python dans le périmètre de la requête. La valeur apparaît sous `attributes.session.id` dans les requêtes.

Un identifiant de session relie des événements. Le replay navigateur nécessite aussi la [configuration du replay du SDK navigateur](/docs/sdks/Javascript/browser/). Définir un ID de session côté backend ne crée pas d’enregistrement à lui seul.

Pour les requêtes cross-origin, autorisez les en-têtes de propagation de trace requis par votre instrumentation navigateur et votre politique CORS. Vérifiez que les proxys conservent `traceparent` et `baggage`. N’utilisez que des destinations approuvées pour la propagation depuis le navigateur.

{#Verify-the-Result}
## Vérifier le résultat

1. Envoyez une requête synthétique authentifiée avec un utilisateur, un tenant et un payload connus.
2. Ouvrez la requête dans **Explorer**.
3. Inspectez **Attributes**, **Headers**, **Req Body** et **Res Body**.
4. Vérifiez que les champs d’identité attendus sont présents.
5. Vérifiez que les en-têtes et les champs JSON sensibles sont masqués.
6. Ouvrez **View trace** pour inspecter les appels sortants et les spans des workers.

S’il manque des données, consultez le [dépannage des intégrations](/docs/sdks/troubleshooting/). Pour des exemples d’enquête, voir le [recueil de requêtes](/docs/dashboard/dashboard-pages/query-cookbook/).
