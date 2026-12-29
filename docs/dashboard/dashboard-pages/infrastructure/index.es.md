---
sourceHash: 51cdbab472a7a6dd0de9ed2b9c4d32cf903a8f6c
title: Infraestructura
---

{#Infrastructure}
# Infraestructura

Las páginas de Infrastructure muestran los hosts, contenedores, imágenes y recursos de Kubernetes que ejecutan tus servicios. Abre **Infrastructure** en la barra lateral.

Los datos vienen de las métricas de host y la telemetría de contenedores que envía el OpenTelemetry Collector. Para configurarlo, consulta las [guías de infraestructura](/docs/sdks/infrastructure/) para hosts Linux, Docker y Kubernetes.

| Página | Qué muestra |
|---|---|
| **Hosts** | Cada host con su sistema operativo, CPU, memoria, almacenamiento, carga, uptime, contenedores en ejecución e integraciones. Haz clic en un host para ver sus métricas y logs recientes. |
| **Containers** | Cada contenedor en ejecución con su uso de CPU y memoria frente a sus límites, y sus reinicios. |
| **Images** | Las imágenes de contenedor en uso y sus tags. |
| **Kubernetes** | Clusters, namespaces, nodos y otros recursos, con su estado. |
| **Host Map** | Un mapa de todos los hosts. **Fill by** colorea cada host según una métrica, como el uso de CPU. **Group by** agrupa los hosts. |

Usa los filtros de la izquierda, como **Provider**, **Region** y **OS**, para acotar la lista. Para buscar en los logs de un host, abre el host y haz clic en **Open logs in Explorer**.
