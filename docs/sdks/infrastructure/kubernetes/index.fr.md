---
sourceHash: 48178ca6f4d2e32e9b5de9289c2258ff08833ac2
title: "Intégrer monoscope avec Kubernetes"
ogTitle: "Intégrer monoscope avec Kubernetes grâce à l’OpenTelemetry Collector"
---


{#Integrating-monoscope-with-Kubernetes}
# Intégrer monoscope avec Kubernetes

Ce guide explique comment envoyer les logs, métriques, événements et traces de Kubernetes à monoscope avec l’OpenTelemetry Collector, sans modifier le code de vos applications.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

- Un cluster Kubernetes
- `kubectl` installé
- Helm 3
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Architecture-Why-Two-Collectors}
## Architecture : pourquoi deux collectors

La télémétrie Kubernetes provient de deux sources fondamentalement différentes, et chacune demande un mode de déploiement différent :

| Données | Source | Déploiement |
|------|--------|------------|
| Logs des pods (`filelog`) | Fichiers sur le disque de chaque nœud (`/var/log/pods`) | *DaemonSet* : un par nœud |
| Métriques du kubelet (`kubeletstats`) | Kubelet local de chaque nœud | *DaemonSet* : un par nœud |
| Événements du cluster (`k8s_events`, émis comme logs) | Serveur d’API Kubernetes (global au cluster) | *Deployment*, 1 réplica |
| Métriques du cluster (`k8s_cluster`) | Serveur d’API Kubernetes (global au cluster) | *Deployment*, 1 réplica |

Tout faire tourner dans un seul DaemonSet duplique N fois les événements et les métriques du cluster (une fois par nœud). Tout faire tourner dans un seul Deployment perd sans avertissement les logs de tous les nœuds sauf un. La bonne pratique consiste à installer *deux* releases du collector : un *agent* (DaemonSet) et un collector *cluster* (Deployment).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Cette séparation est le modèle recommandé par la communauté OpenTelemetry. Les <code>presets</code> du chart Helm configurent automatiquement les receivers, le RBAC et les montages de l’hôte : il vous reste à choisir quels presets vont sur quelle release.</p>
</div>
```

{#Recommended-Helm-Two-Releases}
## Recommandé : Helm (deux releases)

{#1-Add-the-Helm-Repository}
### 1. Ajouter le dépôt Helm

```bash
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{#2-Create-a-Secret-for-Your-API-Key}
### 2. Créer un secret pour votre clé d’API

```bash
kubectl create secret generic monoscope-secrets \
  --from-literal=api-key=YOUR_API_KEY
```

{id="3-Agent-Collector-DaemonSet-—-Logs-and-Node-Metrics"}
### 3. Collector agent (DaemonSet) : logs et métriques des nœuds

Créez `values-agent.yaml` :

```yaml
mode: daemonset

image:
  # Pin a specific tag so chart upgrades don't silently roll a new collector.
  # Bump after reviewing the release notes:
  # https://github.com/open-telemetry/opentelemetry-collector-releases/releases
  repository: ghcr.io/open-telemetry/opentelemetry-collector-releases/opentelemetry-collector-k8s
  tag: "0.163.2"

# Pod-level limits — required so the chart's GOMEMLIMIT helper activates.
# Without limits.memory, GOMEMLIMIT is silently disabled and the Go runtime
# can spike past memory_limiter under burst load. Tune for your workload.
resources:
  requests:
    cpu: 100m
    memory: 256Mi
  limits:
    memory: 512Mi

presets:
  logsCollection:
    enabled: true          # filelog — reads /var/log/pods on each node
  kubeletMetrics:
    enabled: true          # kubeletstats — local kubelet
  kubernetesAttributes:
    enabled: true          # Provides RBAC + a rich metadata extractor (workload kinds,
                           # container.image.*, k8s.cluster.uid, service.* via OTel
                           # annotations, per-node filtering on agents). Pipelines
                           # reference it as `k8sattributes` to match the chart's
                           # internal alias — that alias is deprecated upstream and
                           # logs a harmless warning until the chart maintainers
                           # rename it.
  # clusterMetrics and kubernetesEvents intentionally OFF here —
  # they belong on the cluster collector (one replica only).

# The chart creates no Service in daemonset mode unless you enable it.
# Apps send OTLP to this Service (see "Sending Application Telemetry").
service:
  enabled: true

extraEnvs:
  - name: MONOSCOPE_API_KEY
    valueFrom:
      secretKeyRef:
        name: monoscope-secrets
        key: api-key

config:
  # health_check must be declared explicitly: when you override config:, the
  # chart's default service.extensions block is replaced, and the readiness
  # probe (port 13133) starts failing.
  extensions:
    health_check:
      endpoint: 0.0.0.0:13133

  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
    # filelog is configured by the logsCollection preset, which already
    # adds the `container` operator to strip the CRI envelope. Add a
    # `recombine` operator after it so app multi-line events (Java stack
    # traces, Python tracebacks, pretty-printed JSON) become one record
    # instead of N separate per-line records. Receiver-level `multiline`
    # is the wrong layer here — it sees CRI-wrapped lines, every one of
    # which begins with a timestamp, so it never merges. Recombine acts
    # on the post-container body where indentation actually correlates
    # with continuations.
    filelog:
      operators:
        - id: container-parser
          type: container
          max_log_size: 102400
        - id: recombine-multiline
          type: recombine
          combine_field: body
          combine_with: "\n"
          # New entry = first character is non-whitespace; indented lines
          # are continuations. Tighten to a per-language regex if your
          # apps log indented content that should NOT be merged.
          is_first_entry: 'body matches "^\\S"'
          # Keep streams from different containers from getting mixed.
          source_identifier: attributes["log.file.path"]

  processors:
    batch: {}
    # memory_limiter comes from the chart defaults: 80% of resources.limits.memory.
    # Do not set limit_mib here. It would override that and exceed the pod limit.
    resource:
      attributes:
        - key: x-api-key
          value: ${env:MONOSCOPE_API_KEY}
          action: upsert

  exporters:
    otlp_grpc:
      endpoint: "otel.monoscopehq.com:443"

  # IMPORTANT: when you override service.pipelines, you must list every receiver
  # and processor you want active — including the ones the presets contribute
  # (filelog, kubeletstats, k8sattributes). The chart merges receivers/processors
  # blocks but does NOT merge pipeline arrays. Same applies to service.extensions:
  # it's replaced wholesale, so health_check must be re-declared here.
  service:
    extensions: [health_check]
    pipelines:
      traces:
        receivers: [otlp]
        processors: [k8sattributes, memory_limiter, batch, resource]
        exporters: [otlp_grpc]
      metrics:
        receivers: [otlp, kubeletstats]
        processors: [k8sattributes, memory_limiter, batch, resource]
        exporters: [otlp_grpc]
      logs:
        receivers: [otlp, filelog]
        processors: [k8sattributes, memory_limiter, batch, resource]
        exporters: [otlp_grpc]
```

Installez-le :

```bash
helm install monoscope-agent open-telemetry/opentelemetry-collector \
  --values values-agent.yaml
```

{id="4-Cluster-Collector-Deployment-—-Events-and-Cluster-Metrics"}
### 4. Collector cluster (Deployment) : événements et métriques du cluster

Créez `values-cluster.yaml` :

```yaml
mode: deployment
# Must stay 1 — k8s_events and k8s_cluster don't leader-elect, so >1 replica
# produces duplicate events and cluster metrics.
replicaCount: 1

image:
  repository: ghcr.io/open-telemetry/opentelemetry-collector-releases/opentelemetry-collector-k8s
  tag: "0.163.2"           # see release notes before bumping

# See agent values for the GOMEMLIMIT linkage. Cluster collector handles less
# data, so smaller limits are usually fine.
resources:
  requests:
    cpu: 50m
    memory: 128Mi
  limits:
    memory: 256Mi

presets:
  clusterMetrics:
    enabled: true          # k8s_cluster — cluster-wide metrics from API server
  kubernetesEvents:
    enabled: true          # k8s_events — emits events as logs
  kubernetesAttributes:
    enabled: true          # See agent values for the rationale.

extraEnvs:
  - name: MONOSCOPE_API_KEY
    valueFrom:
      secretKeyRef:
        name: monoscope-secrets
        key: api-key

config:
  # See agent values for why health_check must be re-declared here.
  extensions:
    health_check:
      endpoint: 0.0.0.0:13133

  # Receivers are declared explicitly so the pipelines below are unambiguous.
  # The presets generate matching RBAC; the receiver blocks are merged with
  # whatever the presets inject.
  receivers:
    k8s_cluster:
      collection_interval: 10s
    k8s_events:
      namespaces: []

  processors:
    batch: {}
    # memory_limiter comes from the chart defaults (see agent values).
    resource:
      attributes:
        - key: x-api-key
          value: ${env:MONOSCOPE_API_KEY}
          action: upsert

  exporters:
    otlp_grpc:
      endpoint: "otel.monoscopehq.com:443"

  service:
    extensions: [health_check]
    pipelines:
      metrics:
        receivers: [k8s_cluster]
        processors: [k8sattributes, memory_limiter, batch, resource]
        exporters: [otlp_grpc]
      logs:
        receivers: [k8s_events]
        processors: [k8sattributes, memory_limiter, batch, resource]
        exporters: [otlp_grpc]
```

Installez-le :

```bash
helm install monoscope-cluster open-telemetry/opentelemetry-collector \
  --values values-cluster.yaml
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Les presets configurent automatiquement les receivers correspondants ainsi que le ClusterRole et le ClusterRoleBinding nécessaires à chaque release. <code>image.repository</code> doit pointer vers GHCR : les images officielles du collector ne sont plus publiées sur Docker Hub.</p>
</div>
```

{#5-Verify}
### 5. Vérifier

```bash
kubectl get pods -l app.kubernetes.io/name=opentelemetry-collector
# Note the `-agent` suffix — the chart appends it to the workload name in
# DaemonSet mode, so this is NOT just `monoscope-agent-opentelemetry-collector`.
kubectl logs daemonset/monoscope-agent-opentelemetry-collector-agent
kubectl logs deployment/monoscope-cluster-opentelemetry-collector
```

Vous devriez voir l’agent tourner sur chaque nœud et un seul pod pour le collector cluster. La télémétrie commence à arriver dans votre dashboard monoscope peu après le passage des pods à l’état Ready.

Des pods en bonne santé sont nécessaires mais pas suffisants : les échecs d’authentification et les exports perdus n’apparaissent pas dans les logs du collector. Pour confirmer que la télémétrie arrive bien dans monoscope, lancez :

```bash
monoscope events search 'resource.k8s.cluster.uid != ""' --since 5m --limit 1
# Or in the dashboard: filter recent events by resource.k8s.namespace.name.
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>La télémétrie arrive dans le projet propriétaire de la clé d’API. Si votre dashboard n’affiche rien alors que les pods semblent en bonne santé, vérifiez que vous consultez bien le projet propriétaire de <code>monoscope-secrets/api-key</code>.</p>
</div>
```

{#Sending-Application-Telemetry}
## Envoyer la télémétrie des applications

Les deux collectors exposent OTLP sur `4317` (gRPC) et `4318` (HTTP). Pointez vos applications instrumentées vers le service *agent* :

```
http://monoscope-agent-opentelemetry-collector.default.svc.cluster.local:4318
```

En mode daemonset, le chart définit `internalTrafficPolicy: Local` sur ce Service : chaque pod applicatif envoie donc à l’agent de son propre nœud. Pour répartir plutôt la charge entre tous les agents, définissez `service.internalTrafficPolicy: Cluster` dans `values-agent.yaml`.

{#Cutting-Log-Cost-Filter-by-Service}
## Réduire le coût des logs : filtrer par service

`filelog` lit la sortie stdout de chaque conteneur : le volume de logs grandit donc avec le cluster. Écartez ce dont vous n’avez pas besoin au niveau de l’agent : un processor `filter` sur `k8s.deployment.name` ne garde que les services qui vous intéressent.

```yaml
config:
  processors:
    filter/keep-services:
      error_mode: ignore
      log_conditions:
        # OTTL conditions are DROP conditions; negate to make it a keep-list.
        # Logs with no k8s.deployment.name (DaemonSets, Jobs) do not match, so they are dropped too.
        - 'not IsMatch(resource.attributes["k8s.deployment.name"], "^(cart|checkout|frontend)$")'

  service:
    pipelines:
      logs:
        # Place after k8sattributes so the deployment name is populated.
        processors: [k8sattributes, filter/keep-services, memory_limiter, batch, resource]
```

Pour vérifier avant de déployer, ajoutez un exporter `debug` au même pipeline :

```yaml
config:
  exporters:
    debug:
      verbosity: normal   # `basic` is silent at INFO log level — use `normal`
  service:
    pipelines:
      logs:
        exporters: [otlp_grpc, debug]
```

```bash
kubectl logs -l app.kubernetes.io/instance=monoscope-agent --tail=50 -f \
  | grep 'log records'
# info Logs ... "log records": 12
```

Le nombre obtenu correspond à ce qui reste *après* le filtre. Ajustez la regex jusqu’à ce qu’elle corresponde à ce que vous voulez payer, puis retirez l’exporter `debug`.

Pour exclure des namespaces entiers, `filelog.exclude` coûte moins cher : le fichier n’est jamais ouvert.

```yaml
config:
  receivers:
    filelog:
      include: [/var/log/pods/*/*/*.log]
      exclude:
        - /var/log/pods/kube-system_*/**/*.log    # path layout is
        - /var/log/pods/*_loadgen-*/**/*.log      # <namespace>_<pod>_<uid>
```

{#Advanced-OpenTelemetry-Operator}
## Avancé : OpenTelemetry Operator

Si vous utilisez déjà l’[OpenTelemetry Operator](https://github.com/open-telemetry/opentelemetry-operator) (par exemple pour sa fonction d’auto-instrumentation, parce que vous gérez tout via Argo CD / Flux, ou parce que vous avez besoin du Target Allocator pour le sharding Prometheus), vous pouvez remplacer les deux releases Helm par deux ressources personnalisées `OpenTelemetryCollector`.

La même séparation s’applique : *une CR avec `mode: daemonset`* pour `filelog` + `kubeletstats`, et *une CR avec `mode: deployment` et `replicas: 1`* pour `k8s_events` + `k8s_cluster`.

{#Install-the-Operator}
### Installer l’Operator

Le webhook d’admission de l’OTel Operator nécessite cert-manager (ou un autre fournisseur de certificats). Sautez la première commande si cert-manager, ou toute autre source de certificats compatible, est déjà installé. En production, remplacez `latest` par un tag de release figé de chaque projet.

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
kubectl apply -f https://github.com/open-telemetry/opentelemetry-operator/releases/latest/download/opentelemetry-operator.yaml
```

Créez le même secret de clé d’API que pour la méthode Helm (sautez cette étape s’il existe déjà) :

```bash
kubectl create secret generic monoscope-secrets \
  --from-literal=api-key=YOUR_API_KEY
```

{#Agent-CR-DaemonSet}
### CR agent (DaemonSet)

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: monoscope-agent
spec:
  mode: daemonset
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
  env:
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: MONOSCOPE_API_KEY
      valueFrom:
        secretKeyRef:
          name: monoscope-secrets
          key: api-key
  config:
    extensions:
      health_check:
        endpoint: 0.0.0.0:13133
    receivers:
      file_log:
        # Path layout: /var/log/pods/<ns>_<pod>_<uid>/<container>/<restart>.log
        include: [/var/log/pods/*/*/*.log]
        start_at: end          # use 'beginning' only for first-install backfill
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
          # Merge app multi-line events (stack traces, pretty-printed JSON)
          # after the CRI envelope is stripped. See the Helm path above for
          # why this happens here and not at the receiver-level multiline.
          - id: recombine-multiline
            type: recombine
            combine_field: body
            combine_with: "\n"
            is_first_entry: 'body matches "^\\S"'
            source_identifier: attributes["log.file.path"]
      kubelet_stats:
        collection_interval: 10s
        auth_type: serviceAccount
        endpoint: ${env:K8S_NODE_NAME}:10250
        insecure_skip_verify: true   # acceptable for dev; in production mount the kubelet CA
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    processors:
      batch: {}
      memory_limiter:
        check_interval: 1s
        limit_mib: 4000
        spike_limit_mib: 800
      k8s_attributes:
        auth_type: serviceAccount
        passthrough: false
        filter:
          node_from_env_var: K8S_NODE_NAME
      resource:
        attributes:
          - key: x-api-key
            value: ${env:MONOSCOPE_API_KEY}
            action: upsert
    exporters:
      otlp_grpc:
        endpoint: "otel.monoscopehq.com:443"
    service:
      extensions: [health_check]
      pipelines:
        traces:
          receivers: [otlp]
          processors: [k8s_attributes, memory_limiter, batch, resource]
          exporters: [otlp_grpc]
        metrics:
          receivers: [otlp, kubelet_stats]
          processors: [k8s_attributes, memory_limiter, batch, resource]
          exporters: [otlp_grpc]
        logs:
          receivers: [file_log, otlp]
          processors: [k8s_attributes, memory_limiter, batch, resource]
          exporters: [otlp_grpc]
```

{#Cluster-CR-Deployment-1-replica}
### CR cluster (Deployment, 1 réplica)

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: monoscope-cluster
spec:
  mode: deployment
  replicas: 1
  env:
    - name: MONOSCOPE_API_KEY
      valueFrom:
        secretKeyRef:
          name: monoscope-secrets
          key: api-key
  config:
    extensions:
      health_check:
        endpoint: 0.0.0.0:13133
    receivers:
      k8s_cluster:
        collection_interval: 10s
      k8s_events:
        namespaces: []
    processors:
      batch: {}
      memory_limiter:
        check_interval: 1s
        limit_mib: 1000
        spike_limit_mib: 200
      k8s_attributes:
        auth_type: serviceAccount
        passthrough: false
      resource:
        attributes:
          - key: x-api-key
            value: ${env:MONOSCOPE_API_KEY}
            action: upsert
    exporters:
      otlp_grpc:
        endpoint: "otel.monoscopehq.com:443"
    service:
      extensions: [health_check]
      pipelines:
        metrics:
          receivers: [k8s_cluster]
          processors: [k8s_attributes, memory_limiter, batch, resource]
          exporters: [otlp_grpc]
        logs:
          receivers: [k8s_events]
          processors: [k8s_attributes, memory_limiter, batch, resource]
          exporters: [otlp_grpc]
```

{#RBAC}
### RBAC

Les deux CR ont besoin d’un accès en lecture aux pods, namespaces, nœuds, événements et aux API de workloads. L’OTel Operator crée un ServiceAccount nommé `<cr-name>-collector` dans le namespace de la CR : le binding ci-dessous cible donc `monoscope-agent-collector` et `monoscope-cluster-collector`. Appliquez-le une fois :

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: monoscope-collector
rules:
- apiGroups: [""]
  resources:
    - pods
    - namespaces
    - nodes
    - nodes/stats
    - nodes/proxy
    - services
    - events
    - replicationcontrollers
    - resourcequotas
    - persistentvolumes
    - persistentvolumeclaims
  verbs: [get, list, watch]
- apiGroups: ["apps"]
  resources: [deployments, replicasets, daemonsets, statefulsets]
  verbs: [get, list, watch]
- apiGroups: ["batch"]
  resources: [jobs, cronjobs]
  verbs: [get, list, watch]
- apiGroups: ["autoscaling"]
  resources: [horizontalpodautoscalers]
  verbs: [get, list, watch]
- apiGroups: ["events.k8s.io"]
  resources: [events]
  verbs: [get, list, watch]
- apiGroups: ["discovery.k8s.io"]
  resources: [endpointslices]
  verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: monoscope-collector
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: monoscope-collector
subjects:
- kind: ServiceAccount
  name: monoscope-agent-collector
  namespace: default
- kind: ServiceAccount
  name: monoscope-cluster-collector
  namespace: default
```

{#Monitoring-API-Gateways-and-Ingresses}
## Surveiller les API gateways et les Ingress

Pour les API gateways Kubernetes (Kong, Istio, Ambassador) ou les contrôleurs Ingress, pointez-les vers l’endpoint OTLP du collector agent. Par exemple, avec le Nginx Ingress Controller :

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: ingress-nginx-controller
  namespace: ingress-nginx
data:
  enable-opentelemetry: "true"
  otlp-collector-host: "monoscope-agent-opentelemetry-collector.default.svc.cluster.local"
  otlp-collector-port: "4317"
```

Activez ensuite le tracing pour chaque Ingress :

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: example-ingress
  annotations:
    nginx.ingress.kubernetes.io/enable-opentelemetry: "true"
```

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope à partir des métriques et des événements Kubernetes
- Créez des dashboards pour la santé du cluster et les performances des workloads
- Corrélez la latence des API avec l’utilisation des ressources des conteneurs
- Appuyez-vous sur les données de monoscope pour dimensionner vos déploiements et repérer les régressions
