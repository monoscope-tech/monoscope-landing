---
sourceHash: 48178ca6f4d2e32e9b5de9289c2258ff08833ac2
title: Integrando o monoscope com Kubernetes
ogTitle: Como integrar o monoscope com Kubernetes usando o OpenTelemetry Collector
---

{#Integrating-monoscope-with-Kubernetes}
# Integrando o monoscope com Kubernetes

Este guia mostra como enviar logs, métricas, eventos e traces do Kubernetes para o monoscope usando o OpenTelemetry Collector, sem nenhuma mudança no código da aplicação.

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

- Um cluster Kubernetes
- `kubectl` instalado
- Helm 3
- Um projeto no monoscope e a API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Architecture-Why-Two-Collectors}
## Arquitetura: por que dois collectors

A telemetria do Kubernetes vem de duas fontes fundamentalmente diferentes, e cada uma exige um formato de deploy diferente:

| Dado | Fonte | Deploy |
|------|--------|------------|
| Logs dos pods (`filelog`) | Arquivos no disco de cada nó (`/var/log/pods`) | *DaemonSet*, um por nó |
| Métricas do kubelet (`kubeletstats`) | Kubelet local de cada nó | *DaemonSet*, um por nó |
| Eventos do cluster (`k8s_events`, emitidos como logs) | API server do Kubernetes (global no cluster) | *Deployment*, 1 réplica |
| Métricas do cluster (`k8s_cluster`) | API server do Kubernetes (global no cluster) | *Deployment*, 1 réplica |

Rodar tudo em um único DaemonSet duplica os eventos e as métricas do cluster N vezes (uma por nó). Rodar tudo em um único Deployment descarta, sem aviso, os logs de todos os nós menos um. O padrão seguro é instalar *duas* releases do collector: um *agent* (DaemonSet) e um collector de *cluster* (Deployment).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Essa divisão é o padrão recomendado pela comunidade OpenTelemetry. Os <code>presets</code> do Helm chart configuram automaticamente os receivers, o RBAC e as montagens do host; você só escolhe quais presets ficam em cada release.</p>
</div>
```

{#Recommended-Helm-Two-Releases}
## Recomendado: Helm (duas releases)

{#1-Add-the-Helm-Repository}
### 1. Adicione o repositório do Helm

```bash
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{#2-Create-a-Secret-for-Your-API-Key}
### 2. Crie um secret para a sua API key

```bash
kubectl create secret generic monoscope-secrets \
  --from-literal=api-key=YOUR_API_KEY
```

{id="3-Agent-Collector-DaemonSet-—-Logs-and-Node-Metrics"}
### 3. Collector agent (DaemonSet): logs e métricas dos nós

Crie o `values-agent.yaml`:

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

Instale:

```bash
helm install monoscope-agent open-telemetry/opentelemetry-collector \
  --values values-agent.yaml
```

{id="4-Cluster-Collector-Deployment-—-Events-and-Cluster-Metrics"}
### 4. Collector de cluster (Deployment): eventos e métricas do cluster

Crie o `values-cluster.yaml`:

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

Instale:

```bash
helm install monoscope-cluster open-telemetry/opentelemetry-collector \
  --values values-cluster.yaml
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Os presets configuram automaticamente os receivers correspondentes e o ClusterRole/ClusterRoleBinding necessário para cada release. <code>image.repository</code> precisa apontar para o GHCR: as imagens oficiais do collector não são mais publicadas no Docker Hub.</p>
</div>
```

{#5-Verify}
### 5. Verifique

```bash
kubectl get pods -l app.kubernetes.io/name=opentelemetry-collector
# Note the `-agent` suffix — the chart appends it to the workload name in
# DaemonSet mode, so this is NOT just `monoscope-agent-opentelemetry-collector`.
kubectl logs daemonset/monoscope-agent-opentelemetry-collector-agent
kubectl logs deployment/monoscope-cluster-opentelemetry-collector
```

Você deve ver o agent rodando em todos os nós e um único pod do collector de cluster. A telemetria começa a chegar ao seu dashboard do monoscope pouco depois de os pods ficarem Ready.

Pods saudáveis são necessários, mas não suficientes: falhas de autenticação e exports descartados não aparecem nos logs do collector. Para confirmar que a telemetria está mesmo chegando ao monoscope, execute:

```bash
monoscope events search 'resource.k8s.cluster.uid != ""' --since 5m --limit 1
# Or in the dashboard: filter recent events by resource.k8s.namespace.name.
```

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>A telemetria vai para o projeto dono da API key. Se o seu dashboard não mostra nada mesmo com os pods saudáveis, confirme que você está vendo o projeto dono de <code>monoscope-secrets/api-key</code>.</p>
</div>
```

{#Sending-Application-Telemetry}
## Enviando a telemetria da aplicação

Os dois collectors expõem OTLP na `4317` (gRPC) e na `4318` (HTTP). Aponte as suas aplicações instrumentadas para o service do *agent*:

```
http://monoscope-agent-opentelemetry-collector.default.svc.cluster.local:4318
```

No modo daemonset, o chart define `internalTrafficPolicy: Local` nesse Service, então cada pod da aplicação envia para o agent do próprio nó. Para distribuir a carga entre todos os agents, defina `service.internalTrafficPolicy: Cluster` no `values-agent.yaml`.

{#Cutting-Log-Cost-Filter-by-Service}
## Reduzindo o custo de logs: filtre por serviço

O `filelog` lê o stdout de todos os containers, então o volume de logs cresce com o cluster. Descarte no agent o que você não precisa: um processor `filter` em `k8s.deployment.name` mantém só os serviços que importam para você:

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

Para conferir antes de enviar, adicione um exporter `debug` ao mesmo pipeline:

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

O número é o que sobra *depois* do filtro. Ajuste a regex até ela corresponder ao que você quer pagar e depois remova o exporter `debug`.

Para ignorar namespaces inteiros, `filelog.exclude` sai mais barato: o arquivo nem chega a ser aberto:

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
## Avançado: OpenTelemetry Operator

Se você já roda o [OpenTelemetry Operator](https://github.com/open-telemetry/opentelemetry-operator) (por exemplo, porque usa o recurso de auto-instrumentação dele, gerencia tudo via Argo CD / Flux ou precisa do Target Allocator para sharding do Prometheus), pode trocar as duas releases do Helm por dois custom resources `OpenTelemetryCollector`.

A mesma divisão vale: *um CR com `mode: daemonset`* para `filelog` + `kubeletstats`, e *um CR com `mode: deployment` e `replicas: 1`* para `k8s_events` + `k8s_cluster`.

{#Install-the-Operator}
### Instale o Operator

O admission webhook do OTel Operator exige o cert-manager (ou outro provedor de certificados). Pule o primeiro comando se você já tem o cert-manager, ou outra fonte de certificados compatível, instalado. Em produção, troque `latest` por uma tag de release fixa de cada projeto.

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
kubectl apply -f https://github.com/open-telemetry/opentelemetry-operator/releases/latest/download/opentelemetry-operator.yaml
```

Crie o mesmo secret de API key usado no caminho do Helm (pule se já tiver criado):

```bash
kubectl create secret generic monoscope-secrets \
  --from-literal=api-key=YOUR_API_KEY
```

{#Agent-CR-DaemonSet}
### CR do agent (DaemonSet)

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
### CR do cluster (Deployment, 1 réplica)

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

Os dois CRs precisam de acesso de leitura a pods, namespaces, nodes, events e às APIs de workloads. O OTel Operator cria uma ServiceAccount chamada `<cr-name>-collector` no namespace do CR, então o binding abaixo aponta para `monoscope-agent-collector` e `monoscope-cluster-collector`. Aplique isto uma vez:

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
## Monitorando API gateways e Ingresses

Em API gateways do Kubernetes (Kong, Istio, Ambassador) ou Ingress controllers, aponte-os para o endpoint OTLP do collector agent. Por exemplo, com o Nginx Ingress Controller:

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

Depois ative o tracing em cada Ingress:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: example-ingress
  annotations:
    nginx.ingress.kubernetes.io/enable-opentelemetry: "true"
```

{#Next-Steps}
## Próximos passos

- Configure alertas no monoscope com base em métricas e eventos do Kubernetes
- Monte dashboards para a saúde do cluster e o desempenho dos workloads
- Correlacione a latência das APIs com o uso de recursos dos containers
- Use os dados do monoscope para dimensionar os deploys corretamente e identificar regressões
