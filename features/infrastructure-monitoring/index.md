---
# NOTE: Screenshots needed: Infrastructure Hosts list, a host's detail, Containers, Kubernetes and the Host Map. None exists in assets/img/product, so the hero and those chapters have no shot; the metrics chapter reuses the metrics explorer shot. The art reuses page-opentelemetry.webp until a dedicated strip exists.
# NOTE: The secondary hero link points to the setup docs (docs:) because it wasn't confirmed that the demo project reports hosts or containers.
# UNVERIFIED:
# - Kafka: there is a collector guide (docs/sdks/infrastructure/kafka: kafka_metrics brokers/topics/consumers, JMX via Prometheus, server logs) but no Kafka dashboard template or Kafka-specific page in monoscope, so the copy calls it a collector setup only.
# - "Open logs in Explorer" from a host and the host detail's "metrics and recent logs" are from docs/dashboard/dashboard-pages/infrastructure only.
# Verified: Hosts, Containers, Images, Kubernetes and Host Map pages (monoscope src/Web/Links.hs hostsGetH..hostMapGetH, src/Pages/Infrastructure.hs);
# provider/region/OS/integration filters and group-by (Infrastructure.hs HostFilters, HostGroup); container CPU and memory against limits and cumulative restarts (src/Pages/Containers.hs);
# dashboard templates Host / System Metrics, Docker Containers, Kubernetes, OpenTelemetry Collector (static/public/dashboards/host-prometheus.yaml, docker.yaml, kubernetes.yaml, opentelemetry-collector.yaml);
# Prometheus scraping without a collector at 1/5/15/60 min (docs/dashboard/settings-pages/prometheus); collector receivers per platform (docs/sdks/infrastructure/*).
title: "Infrastructure monitoring for hosts, containers and Kubernetes"
description: "Infrastructure monitoring on the OpenTelemetry Collector: monoscope lists your hosts, containers, images and Kubernetes resources, next to their traces."
eyebrow: "Infrastructure monitoring"
tone: success
h1: "Hosts, containers and clusters, next to the requests they serve"
pitch: "The OpenTelemetry Collector sends host, container and Kubernetes metrics and logs. monoscope builds an inventory from them, and the same project holds the traces and requests those machines handled."
docs: /docs/sdks/infrastructure/
art: page-opentelemetry.webp
sections:
  - id: hosts
    icon: server
    tone: success
    eyebrow: "Hosts"
    title: "Every host, with what runs on it"
    lead: "The Hosts page lists each machine with its operating system, CPU, memory, storage, load, uptime and running containers. A host's detail page shows its metrics and recent logs."
    bullets:
      - title: "Filters and grouping"
        icon: layout
        body: "Provider, region, OS and integration filters narrow the list, and group-by splits it the same ways."
      - title: "Host map"
        icon: grid
        body: "Each host is a cell, colored by a metric such as CPU use, so the hot machine stands out in a fleet."
      - title: "Logs one click away"
        icon: align-left
        body: "A host's logs open in the Explorer, next to the traces of the services on it."
    link: /docs/dashboard/dashboard-pages/infrastructure/
    link_label: "Infrastructure pages"
  - id: containers
    icon: hard-drive
    tone: brand
    eyebrow: "Containers and Kubernetes"
    title: "Containers measured against their limits"
    lead: "The Containers page shows each running container's CPU and memory as a share of its limit, and its restart count. The Kubernetes page lists clusters, namespaces, nodes and other resources with their status."
    bullets:
      - title: "Usage against the limit"
        icon: gauge
        body: "CPU and memory limit used, so a pod near its memory limit shows before the OOM kill."
      - title: "Gaps shown as gaps"
        icon: eye
        body: "A signal the collector didn't report shows as a dash, never as zero."
      - title: "Images in use"
        icon: copy
        body: "The Images page lists the container images and tags running across your hosts."
    link: /docs/sdks/infrastructure/kubernetes/
    link_label: "Monitor Kubernetes"
  - id: metrics
    icon: chart-line
    tone: success
    eyebrow: "Metrics and dashboards"
    title: "Dashboards for the stack you run"
    lead: "Templates cover host metrics, Docker containers, Kubernetes and the OpenTelemetry Collector itself, alongside PostgreSQL, MySQL, Redis, nginx and RabbitMQ. Every widget is a KQL query, and the metrics explorer charts any metric you send."
    shot: metrics
    frame: "app.monoscope.tech / metrics"
    bullets:
      - title: "Host and system"
        icon: server
        body: "CPU, load, memory, disk I/O, filesystem, network and paging from the hostmetrics receiver."
      - title: "Kubernetes health"
        icon: cloud
        body: "Pod phases, workload availability, node and pod resource use, restarts, network and volumes."
      - title: "Prometheus without a collector"
        icon: rss
        body: "monoscope can scrape a /metrics endpoint every 1, 5, 15 or 60 minutes, with an authorization header and static labels."
    link: /docs/dashboard/settings-pages/prometheus/
    link_label: "Scrape a Prometheus endpoint"
  - id: setup
    icon: plug
    tone: brand
    eyebrow: "Setup"
    title: "One collector config per platform"
    lead: "The infrastructure guides give a collector setup for Linux hosts, Docker, Kubernetes and Kafka. No application code changes, and any service already on OpenTelemetry sends to the same collector."
    bullets:
      - title: "Linux and Docker"
        icon: hard-drive
        body: "The hostmetrics receiver for the machine, docker_stats for containers, and file logs from both."
      - title: "Kubernetes, two collectors"
        icon: cloud
        body: "A DaemonSet reads pod logs and kubelet metrics on every node. One Deployment collects cluster events and metrics once."
      - title: "Kafka"
        icon: database
        body: "Broker, topic and consumer-group metrics from the kafka_metrics receiver, JMX metrics and broker logs."
    code_label: "otel-collector-config.yaml · host metrics"
    code_class: language-yaml
    code: |
      receivers:
        host_metrics:
          collection_interval: 30s
          scrapers: { cpu: {}, disk: {}, filesystem: {}, load: {}, memory: {}, network: {} }
    link: /docs/sdks/infrastructure/
    link_label: "Infrastructure guides"
faqs:
  - q: "Do I need a monoscope agent on every host?"
    a: "No. monoscope reads OpenTelemetry, so the standard OpenTelemetry Collector does the collecting. There is no monoscope agent and no per-host fee."
  - q: "How are infrastructure metrics priced?"
    a: "Cloud includes 20M metric datapoints a month; after that it's $1 per 10M. There are no host fees or custom-metric fees."
  - q: "Is there a Kafka dashboard?"
    a: "No, there is no Kafka template. The Kafka guide sends broker, topic and consumer-group metrics and broker logs, which you can chart and alert on with KQL."
  - q: "Can I monitor servers on a private network?"
    a: "Yes. Run the OpenTelemetry Collector inside the network and it sends to monoscope over OTLP. Prometheus scraping from monoscope needs an endpoint it can reach."
related: [dashboards, opentelemetry, apm]
---
