---
sourceHash: 51cdbab472a7a6dd0de9ed2b9c4d32cf903a8f6c
title: Infraestrutura
---

{#Infrastructure}
# Infraestrutura

As páginas de Infrastructure mostram os hosts, containers, imagens e recursos do Kubernetes que rodam os seus serviços. Abra **Infrastructure** na barra lateral.

Os dados vêm das métricas de host e da telemetria de containers que o OpenTelemetry Collector envia. Para configurar, veja os [guias de infraestrutura](/docs/sdks/infrastructure/) para hosts Linux, Docker e Kubernetes.

| Página | O que mostra |
|---|---|
| **Hosts** | Cada host com o sistema operacional, CPU, memória, armazenamento, carga, uptime, containers em execução e integrações. Clique em um host para ver as métricas e os logs recentes dele. |
| **Containers** | Cada container em execução com o uso de CPU e memória em relação aos limites, e as reinicializações. |
| **Images** | As imagens de container em uso e as tags delas. |
| **Kubernetes** | Clusters, namespaces, nodes e outros recursos, com o status de cada um. |
| **Host Map** | Um mapa de todos os hosts. **Fill by** colore cada host por uma métrica, como o uso de CPU. **Group by** agrupa os hosts. |

Use os filtros à esquerda, como **Provider**, **Region** e **OS**, para restringir a lista. Para buscar nos logs de um host, abra o host e clique em **Open logs in Explorer**.
