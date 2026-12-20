---
sourceHash: 48178ca6f4d2e32e9b5de9289c2258ff08833ac2
title: Integra monoscope con Kubernetes
ogTitle: Cómo integrar monoscope con Kubernetes mediante el OpenTelemetry Collector
---

{#Integrating-monoscope-with-Kubernetes}
# Integra monoscope con Kubernetes

Esta guía muestra cómo enviar logs, métricas, eventos y traces de Kubernetes a monoscope mediante el OpenTelemetry Collector, sin cambiar el código de tus aplicaciones.

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

- Un clúster de Kubernetes
- `kubectl` instalado
- Helm 3
- Un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Architecture-Why-Two-Collectors}
## Arquitectura: por qué dos collectors

La telemetría de Kubernetes viene de dos fuentes muy distintas, y cada una necesita una forma de despliegue diferente:

| Dato | Fuente | Despliegue |
|------|--------|------------|
| Logs de los pods (`filelog`) | Archivos en el disco de cada nodo (`/var/log/pods`) | *DaemonSet*: uno por nodo |
| Métricas del kubelet (`kubeletstats`) | Kubelet local de cada nodo | *DaemonSet*: uno por nodo |
| Eventos del clúster (`k8s_events`, emitidos como logs) | API server de Kubernetes (global del clúster) | *Deployment*, 1 réplica |
| Métricas del clúster (`k8s_cluster`) | API server de Kubernetes (global del clúster) | *Deployment*, 1 réplica |

Si ejecutas todo en un solo DaemonSet, los eventos y las métricas del clúster se duplican N veces (una por nodo). Si ejecutas todo en un solo Deployment, se descartan sin aviso los logs de todos los nodos menos uno. El patrón seguro es instalar *dos* releases del collector: un *agent* (DaemonSet) y un collector de *clúster* (Deployment).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Esta separación es el patrón que recomienda la comunidad de OpenTelemetry. Los <code>presets</code> del chart de Helm configuran solos los receivers, el RBAC y los montajes del host: tú solo eliges qué presets van en cada release.</p>
</div>
```

{#Recommended-Helm-Two-Releases}
## Recomendado: Helm (dos releases)

{#1-Add-the-Helm-Repository}
### 1. Añade el repositorio de Helm

```bash
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{#2-Create-a-Secret-for-Your-API-Key}
### 2. Crea un Secret para tu API key

```bash
kubectl create secret generic monoscope-secrets \
  --from-literal=api-key=YOUR_API_KEY
```

{id="3-Agent-Collector-DaemonSet-—-Logs-and-Node-Metrics"}
### 3. Collector agent (DaemonSet): logs y métricas de los nodos

Crea `values-agent.yaml`:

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

Instálalo:

```bash
helm install monoscope-agent open-telemetry/opentelemetry-collector \
  --values values-agent.yaml
```

{id="4-Cluster-Collector-Deployment-—-Events-and-Cluster-Metrics"}
### 4. Collector de clúster (Deployment): eventos y métricas del clúster

Crea `values-cluster.yaml`:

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

Instálalo:

```bash
helm install monoscope-cluster open-telemetry/opentelemetry-collector \
  --values values-cluster.yaml
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Los presets configuran solos los receivers correspondientes y el ClusterRole/ClusterRoleBinding necesario para cada release. <code>image.repository</code> debe apuntar a GHCR: las imágenes oficiales del collector ya no se publican en Docker Hub.</p>
</div>
```

{#5-Verify}
### 5. Verifica

```bash
kubectl get pods -l app.kubernetes.io/name=opentelemetry-collector
# Note the `-agent` suffix — the chart appends it to the workload name in
# DaemonSet mode, so this is NOT just `monoscope-agent-opentelemetry-collector`.
kubectl logs daemonset/monoscope-agent-opentelemetry-collector-agent
kubectl logs deployment/monoscope-cluster-opentelemetry-collector
```

Deberías ver el agent en ejecución en cada nodo y un único pod del collector de clúster. La telemetría empieza a llegar a tu dashboard de monoscope poco después de que los pods pasen a Ready.

Que los pods estén sanos es necesario, pero no suficiente: los fallos de autenticación y las exportaciones descartadas no aparecen en los logs del collector. Para confirmar que la telemetría llega de verdad a monoscope, ejecuta:

```bash
monoscope events search 'resource.k8s.cluster.uid != ""' --since 5m --limit 1
# Or in the dashboard: filter recent events by resource.k8s.namespace.name.
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>La telemetría llega al proyecto al que pertenece la API key. Si tu dashboard no muestra nada aunque los pods parezcan sanos, comprueba que estás viendo el proyecto al que pertenece <code>monoscope-secrets/api-key</code>.</p>
</div>
```

{#Sending-Application-Telemetry}
## Envía la telemetría de tus aplicaciones

Ambos collectors exponen OTLP en `4317` (gRPC) y `4318` (HTTP). Apunta tus aplicaciones instrumentadas al servicio del *agent*:

```
http://monoscope-agent-opentelemetry-collector.default.svc.cluster.local:4318
```

En modo daemonset, el chart define `internalTrafficPolicy: Local` en este Service, así que cada pod de aplicación envía al agent de su propio nodo. Si prefieres balancear la carga entre todos los agents, define `service.internalTrafficPolicy: Cluster` en `values-agent.yaml`.

{#Cutting-Log-Cost-Filter-by-Service}
## Reduce el costo de los logs: filtra por servicio

`filelog` lee el stdout de cada contenedor, así que el volumen de logs crece con el clúster. Descarta en el agent lo que no necesitas: un processor `filter` sobre `k8s.deployment.name` conserva solo los servicios que te interesan:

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

Para comprobarlo antes de enviar nada, añade un exporter `debug` al mismo pipeline:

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

El número es lo que queda *después* del filtro. Ajusta la regex hasta que coincida con lo que quieres pagar y después quita el exporter `debug`.

Para omitir namespaces completos, `filelog.exclude` es más barato: el archivo nunca se abre:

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
## Avanzado: OpenTelemetry Operator

Si ya ejecutas el [OpenTelemetry Operator](https://github.com/open-telemetry/opentelemetry-operator) (por ejemplo, porque usas su función de instrumentación automática, gestionas todo con Argo CD / Flux o necesitas el Target Allocator para el sharding de Prometheus), puedes reemplazar los dos releases de Helm por dos custom resources `OpenTelemetryCollector`.

Se aplica la misma separación: *un CR con `mode: daemonset`* para `filelog` + `kubeletstats`, y *un CR con `mode: deployment` y `replicas: 1`* para `k8s_events` + `k8s_cluster`.

{#Install-the-Operator}
### Instala el Operator

El admission webhook del OTel Operator requiere cert-manager (u otro proveedor de certificados). Omite el primer comando si ya tienes instalado cert-manager o cualquier otra fuente de certificados compatible. En producción, reemplaza `latest` por una etiqueta de release fija de cada proyecto.

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
kubectl apply -f https://github.com/open-telemetry/opentelemetry-operator/releases/latest/download/opentelemetry-operator.yaml
```

Crea el mismo Secret con la API key que usa la vía de Helm (omítelo si ya lo creaste):

```bash
kubectl create secret generic monoscope-secrets \
  --from-literal=api-key=YOUR_API_KEY
```

{#Agent-CR-DaemonSet}
### CR del agent (DaemonSet)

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
### CR del clúster (Deployment, 1 réplica)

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

Ambos CR necesitan acceso de lectura a pods, namespaces, nodos, eventos y las APIs de workloads. El OTel Operator crea un ServiceAccount llamado `<cr-name>-collector` en el namespace del CR, así que el binding de abajo apunta a `monoscope-agent-collector` y `monoscope-cluster-collector`. Aplícalo una vez:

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
## Monitorea API gateways e Ingresses

Para los API gateways de Kubernetes (Kong, Istio, Ambassador) o los Ingress controllers, apúntalos al endpoint OTLP del collector agent. Por ejemplo, con el Nginx Ingress Controller:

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

Después activa el tracing en cada Ingress:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: example-ingress
  annotations:
    nginx.ingress.kubernetes.io/enable-opentelemetry: "true"
```

{#Next-Steps}
## Próximos pasos

- Configura alertas en monoscope basadas en las métricas y los eventos de Kubernetes
- Crea dashboards para la salud del clúster y el rendimiento de los workloads
- Correlaciona la latencia de tus APIs con el uso de recursos de los contenedores
- Usa lo que te muestra monoscope para dimensionar bien tus deployments y detectar regresiones
