---
sourceHash: ffd62e65b5ffea56ed34856fdef0d91d753a4d2c
title: "Monitoreo de infraestructura para hosts, contenedores y Kubernetes"
description: "Monitoreo de infraestructura sobre el OpenTelemetry Collector: monoscope lista tus hosts, contenedores, imágenes y recursos de Kubernetes, junto a sus traces."
eyebrow: "Monitoreo de infraestructura"
h1: "Hosts, contenedores y clústeres, junto a las solicitudes que atienden"
pitch: "El OpenTelemetry Collector envía métricas y logs de hosts, contenedores y Kubernetes. monoscope construye un inventario a partir de ellos, y el mismo proyecto guarda los traces y las solicitudes que esas máquinas atendieron."
sections:
  - id: hosts
    eyebrow: "Hosts"
    title: "Cada host, con lo que se ejecuta en él"
    lead: "La página Hosts lista cada máquina con su sistema operativo, CPU, memoria, almacenamiento, carga, uptime y contenedores en ejecución. La página de detalle de un host muestra sus métricas y sus logs recientes."
    bullets:
      - title: "Filtros y agrupación"
        body: "Los filtros de proveedor, región, sistema operativo e integración acotan la lista, y la agrupación la divide de las mismas formas."
      - title: "Mapa de hosts"
        body: "Cada host es una celda, coloreada según una métrica como el uso de CPU, así que la máquina sobrecargada destaca en toda la flota."
      - title: "Los logs a un clic"
        body: "Los logs de un host se abren en el Explorer, junto a los traces de los servicios que corren en él."
    link_label: "Páginas de infraestructura"
  - id: containers
    eyebrow: "Contenedores y Kubernetes"
    title: "Contenedores medidos contra sus límites"
    lead: "La página Containers muestra la CPU y la memoria de cada contenedor en ejecución como porcentaje de su límite, y su número de reinicios. La página Kubernetes lista clústeres, namespaces, nodos y otros recursos con su estado."
    bullets:
      - title: "Uso frente al límite"
        body: "El porcentaje usado del límite de CPU y memoria, así que un pod cerca de su límite de memoria se ve antes del OOM kill."
      - title: "Los huecos se muestran como huecos"
        body: "Una señal que el collector no reportó aparece como un guion, nunca como cero."
      - title: "Imágenes en uso"
        body: "La página Images lista las imágenes de contenedor y los tags que se ejecutan en tus hosts."
    link_label: "Monitorea Kubernetes"
  - id: metrics
    eyebrow: "Métricas y dashboards"
    title: "Dashboards para el stack que ejecutas"
    lead: "Las plantillas cubren métricas de hosts, contenedores de Docker, Kubernetes y el propio OpenTelemetry Collector, además de PostgreSQL, MySQL, Redis, nginx y RabbitMQ. Cada widget es una consulta KQL, y el explorador de métricas grafica cualquier métrica que envíes."
    bullets:
      - title: "Host y sistema"
        body: "CPU, carga, memoria, I/O de disco, sistema de archivos, red y paginación desde el receiver hostmetrics."
      - title: "Salud de Kubernetes"
        body: "Fases de los pods, disponibilidad de los workloads, uso de recursos de nodos y pods, reinicios, red y volúmenes."
      - title: "Prometheus sin collector"
        body: "monoscope puede hacer scraping de un endpoint /metrics cada 1, 5, 15 o 60 minutos, con un header de autorización y etiquetas estáticas."
    link_label: "Haz scraping de un endpoint de Prometheus"
  - id: setup
    eyebrow: "Configuración"
    title: "Una configuración de collector por plataforma"
    lead: "Las guías de infraestructura incluyen una configuración de collector para hosts Linux, Docker, Kubernetes y Kafka. Sin cambios en el código de la aplicación, y cualquier servicio que ya use OpenTelemetry envía al mismo collector."
    bullets:
      - title: "Linux y Docker"
        body: "El receiver hostmetrics para la máquina, docker_stats para los contenedores y los logs de archivos de ambos."
      - title: "Kubernetes, dos collectors"
        body: "Un DaemonSet lee los logs de los pods y las métricas del kubelet en cada nodo. Un Deployment recoge una sola vez los eventos y las métricas del clúster."
      - title: "Kafka"
        body: "Métricas de brokers, topics y consumer groups desde el receiver kafka_metrics, métricas de JMX y logs de los brokers."
    code_label: "otel-collector-config.yaml · métricas de host"
    link_label: "Guías de infraestructura"
faqs:
  - q: "¿Necesito un agente de monoscope en cada host?"
    a: "No. monoscope lee OpenTelemetry, así que el OpenTelemetry Collector estándar se encarga de la recolección. No hay agente de monoscope ni cargo por host."
  - q: "¿Cuánto cuestan las métricas de infraestructura?"
    a: "Cloud incluye 20 millones de datapoints de métricas al mes; después cuesta 1 US$ por cada 10 millones. No hay cargos por host ni por métricas personalizadas."
  - q: "¿Hay un dashboard de Kafka?"
    a: "No, no hay plantilla de Kafka. La guía de Kafka envía métricas de brokers, topics y consumer groups, y logs de los brokers, que puedes graficar y usar en alertas con KQL."
  - q: "¿Puedo monitorear servidores en una red privada?"
    a: "Sí. Ejecuta el OpenTelemetry Collector dentro de la red y este envía los datos a monoscope por OTLP. El scraping de Prometheus desde monoscope necesita un endpoint al que pueda llegar."
---
