---
sourceHash: ebebf65e3adb8e8793435edb535eb682cd9daaa3
title: Dépannage de l’intégration
ogTitle: Résoudre l’absence de logs, de traces et de métriques
---

{#Integration-Troubleshooting}
# Dépannage de l’intégration

Commencez par le premier signal manquant. Un test réussi avec la CLI prouve que la CLI peut envoyer des données au projet sélectionné. Il ne prouve pas que l’instrumentation ou l’exporteur de votre application fonctionne.

{#No-Events-in-Explorer}
## Aucun événement dans Explorer

1. Vérifiez qu’Explorer affiche le bon projet.
2. Choisissez une plage de temps récente et retirez les filtres de service, d’environnement et de requête.
3. Envoyez une requête à l’application après l’avoir redémarrée avec l’instrumentation activée.
4. Examinez les erreurs de l’exporteur OpenTelemetry de l’application.
5. Vérifiez que le processus de l’application reçoit bien la configuration de l’endpoint, du protocole et de la clé d’API.

Un fichier `.env` ne se charge pas tout seul dans tous les runtimes. Exportez les variables avant le démarrage du processus, ou chargez-les via le mécanisme de configuration du framework. Les affectations shell sans `export` n’atteignent pas les processus enfants.

N’affichez pas votre clé d’API pendant le diagnostic de la configuration. Vérifiez plutôt sa présence et le projet auquel elle est associée.

{#Match-the-Endpoint-to-the-Protocol}
## Faire correspondre l’endpoint et le protocole

Utilisez l’une de ces paires :

| Transport | `OTEL_EXPORTER_OTLP_ENDPOINT` | `OTEL_EXPORTER_OTLP_PROTOCOL` |
|---|---|---|
| gRPC | `https://otel.monoscopehq.com` | `grpc` |
| HTTP avec protobuf | `https://otel.monoscopehq.com` | `http/protobuf` |

Utilisez l’endpoint fourni par votre projet s’il diffère de ces valeurs par défaut. Le paquet de l’exporteur doit prendre en charge le transport choisi.

Pour les exporteurs OTLP/HTTP standard, l’endpoint général est une URL de base. L’exporteur y ajoute `/v1/traces`, `/v1/metrics` ou `/v1/logs`. Un endpoint propre à un signal, comme `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, nécessite l’URL complète du signal.

N’ajoutez pas `/v1/traces` à un endpoint gRPC. Consultez la [configuration de l’exporteur OpenTelemetry](https://opentelemetry.io/docs/languages/sdk-configuration/otlp-exporter/) pour l’ordre de priorité et les options par signal.

Si l’exporteur signale des échecs de connexion, examinez le DNS, l’accès aux ports sortants et les paramètres de proxy depuis l’environnement d’exécution de l’application.

{#Check-Authentication-and-Service-Identity}
## Vérifier l’authentification et l’identité du service

monoscope accepte la clé du projet comme attribut de ressource :

```sh
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_SERVICE_NAME="checkout-api"
```

Un en-tête OTLP est une autre option :

```sh
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"
```

Gardez les autres attributs de ressource dans la même valeur séparée par des virgules. Par exemple :

```sh
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY,deployment.environment.name=staging,service.version=1.2.3"
```

Si le SDK configure les ressources par programme, vérifiez qu’il conserve la clé d’API et le nom du service. La prise en charge des variables d’environnement dépend du SDK et du chemin d’initialisation.

{#Traces-Arrive-but-Logs-or-Metrics-Do-Not}
## Les traces arrivent, mais pas les logs ni les métriques

Les traces, les logs et les métriques utilisent des providers et des exporteurs OpenTelemetry distincts. Diriger un exporteur de traces vers monoscope ne crée pas les autres signaux.

- Pour les logs applicatifs, configurez le bridge ou l’appender de logging et l’exporteur de logs.
- Pour les métriques, configurez le meter provider, les instruments et un metric reader qui exporte.
- Pour les métriques des hôtes et des conteneurs, utilisez une [intégration d’infrastructure](/docs/sdks/infrastructure/).

`console.log` et la sortie standard ordinaire ne deviennent pas automatiquement des logs OTLP. Le [guide d’instrumentation JavaScript d’OpenTelemetry](https://opentelemetry.io/docs/languages/js/instrumentation/) montre une configuration distincte pour chaque signal.

{#Framework-Requests-Are-Missing}
## Les requêtes du framework sont absentes

Initialisez OpenTelemetry avant d’importer les bibliothèques qu’il doit instrumenter. Avec Node.js, chargez le point d’entrée de l’instrumentation avant Express, les clients HTTP et les drivers de base de données. Avec Python, exportez l’environnement avant de lancer `opentelemetry-instrument`.

Enregistrez le middleware ou le wrapper de route monoscope du framework comme indiqué dans son guide. Redémarrez le processus après avoir modifié la configuration de démarrage. Évitez d’initialiser deux providers indépendants pour le même signal.

Si les requêtes HTTP fonctionnent mais que les jobs sont absents, instrumentez aussi le processus worker. Un middleware HTTP ne couvre pas un consommateur de file séparé.

{#Payloads-or-Identity-Are-Missing}
## Les payloads ou l’identité sont absents

La capture des bodies est optionnelle. L’identité de l’utilisateur et du tenant vient de votre couche d’authentification. Consultez [Capture des données et identité](/docs/sdks/data-capture/) pour la configuration et la procédure de vérification.

Si un body est vide, vérifiez que le SDK prend en charge son type de contenu. Examinez ensuite l’ordre des body parsers dans le guide du framework. Un champ masqué ne peut pas être récupéré depuis la télémétrie stockée.

{#A-Trace-Stops-at-a-Service-Boundary}
## Une trace s’arrête à la frontière d’un service

Vérifiez que le client sortant injecte le contexte de trace et que le service récepteur l’extrait. Conservez les en-têtes de propagation à travers les proxys. Pour les files, utilisez la propagation de contexte de l’instrumentation de messagerie.

Ne créez pas un nouveau span racine pour chaque opération en aval. Démarrez des spans enfants à partir de la requête active ou du contexte extrait du message.

{#Short-Lived-Processes-Lose-Spans}
## Les processus de courte durée perdent des spans

Les exporteurs par lots mettent la télémétrie en tampon. Avant qu’une CLI, un job ou un worker ne se termine, attendez l’opération de flush ou de shutdown du provider. Gardez le processus actif jusqu’à la fin de cette opération.

Un événement écrit juste avant un arrêt forcé peut être perdu. Le shutdown ne peut pas vider un processus tué sans possibilité de nettoyage.

{#Separate-the-CLI-from-the-Application}
## Distinguer la CLI de l’application

Une fois la [CLI installée](/docs/ai/cli/install/), lancez :

```sh
monoscope auth status
monoscope send-event -m "integration-check"
```

Dans Explorer, recherchez le message entre guillemets :

```kql
"integration-check"
```

Si l’événement de la CLI arrive, examinez la configuration et l’instrumentation de l’application. Si aucun n’arrive, vérifiez la sélection du projet, la clé et le chemin réseau de chaque client.

Pour une demande d’assistance, indiquez le runtime, les versions du SDK, la commande de démarrage, l’erreur de l’exporteur expurgée et l’heure du test. Envoyez ces détails à [hello@monoscope.tech](mailto:hello@monoscope.tech).
