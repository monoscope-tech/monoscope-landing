---
sourceHash: 51cdbab472a7a6dd0de9ed2b9c4d32cf903a8f6c
title: "Infrastructure"
---

{#Infrastructure}
# Infrastructure

Les pages Infrastructure montrent les hôtes, conteneurs, images et ressources Kubernetes qui font tourner vos services. Ouvrez **Infrastructure** dans la barre latérale.

Les données proviennent des métriques d’hôte et de la télémétrie des conteneurs envoyées par l’OpenTelemetry Collector. Pour la configuration, voir les [guides d’infrastructure](/docs/sdks/infrastructure/) pour les hôtes Linux, Docker et Kubernetes.

| Page | Ce qu’elle affiche |
|---|---|
| **Hosts** | Chaque hôte avec son système d’exploitation, son CPU, sa mémoire, son stockage, sa charge, son uptime, ses conteneurs en cours d’exécution et ses intégrations. Cliquez sur un hôte pour voir ses métriques et ses logs récents. |
| **Containers** | Chaque conteneur en cours d’exécution, avec son usage CPU et mémoire par rapport à ses limites, et ses redémarrages. |
| **Images** | Les images de conteneurs utilisées et leurs tags. |
| **Kubernetes** | Clusters, namespaces, nœuds et autres ressources, avec leur statut. |
| **Host Map** | Une carte de tous les hôtes. **Fill by** colore chaque hôte selon une métrique, comme l’usage CPU. **Group by** regroupe les hôtes. |

Utilisez les filtres à gauche, comme **Provider**, **Region** et **OS**, pour réduire la liste. Pour chercher dans les logs d’un hôte, ouvrez l’hôte et cliquez sur **Open logs in Explorer**.
