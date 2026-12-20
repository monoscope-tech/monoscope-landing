---
sourceHash: ffd62e65b5ffea56ed34856fdef0d91d753a4d2c
title: 'Monitoring d’infrastructure pour les hôtes, les conteneurs et Kubernetes'
description: "Monitoring d’infrastructure avec l’OpenTelemetry Collector : monoscope liste vos hôtes, conteneurs, images et ressources Kubernetes, à côté de leurs traces."
eyebrow: Monitoring d’infrastructure
h1: 'Hôtes, conteneurs et clusters, à côté des requêtes qu’ils servent'
pitch: 'L’OpenTelemetry Collector envoie les métriques et les logs des hôtes, des conteneurs et de Kubernetes. monoscope en tire un inventaire, et le même projet contient les traces et les requêtes que ces machines ont traitées.'
sections:
  - id: hosts
    eyebrow: Hôtes
    title: 'Chaque hôte, avec ce qui tourne dessus'
    lead: 'La page Hosts liste chaque machine avec son système d’exploitation, son CPU, sa mémoire, son stockage, sa charge, son uptime et ses conteneurs en cours d’exécution. La page de détail d’un hôte affiche ses métriques et ses logs récents.'
    link_label: Pages d’infrastructure
    bullets:
      - title: Filtres et regroupement
        body: 'Les filtres par fournisseur, région, OS et intégration réduisent la liste, et le regroupement la découpe selon les mêmes critères.'
      - title: Carte des hôtes
        body: 'Chaque hôte est une cellule, colorée selon une métrique comme l’usage CPU, pour que la machine surchargée ressorte dans le parc.'
      - title: Les logs à un clic
        body: 'Les logs d’un hôte s’ouvrent dans l’Explorer, à côté des traces des services qui y tournent.'
  - id: containers
    eyebrow: Conteneurs et Kubernetes
    title: Des conteneurs mesurés par rapport à leurs limites
    lead: 'La page Containers affiche le CPU et la mémoire de chaque conteneur en cours d’exécution en proportion de sa limite, ainsi que son nombre de redémarrages. La page Kubernetes liste les clusters, namespaces, nœuds et autres ressources avec leur statut.'
    link_label: Surveiller Kubernetes
    bullets:
      - title: L’usage face à la limite
        body: 'La part de la limite CPU et mémoire utilisée, pour qu’un pod proche de sa limite mémoire se voie avant l’OOM kill.'
      - title: Les trous affichés comme des trous
        body: 'Un signal que le collector n’a pas remonté s’affiche comme un tiret, jamais comme zéro.'
      - title: Images utilisées
        body: La page Images liste les images de conteneurs et leurs tags qui tournent sur vos hôtes.
  - id: metrics
    eyebrow: Métriques et dashboards
    title: Des dashboards pour la stack que vous faites tourner
    lead: 'Les modèles couvrent les métriques d’hôte, les conteneurs Docker, Kubernetes et l’OpenTelemetry Collector lui-même, ainsi que PostgreSQL, MySQL, Redis, nginx et RabbitMQ. Chaque widget est une requête KQL, et l’explorateur de métriques trace n’importe quelle métrique que vous envoyez.'
    link_label: Scraper un endpoint Prometheus
    bullets:
      - title: Hôte et système
        body: 'CPU, charge, mémoire, I/O disque, système de fichiers, réseau et pagination, depuis le receiver hostmetrics.'
      - title: Santé de Kubernetes
        body: 'Phases des pods, disponibilité des workloads, ressources utilisées par les nœuds et les pods, redémarrages, réseau et volumes.'
      - title: Prometheus sans collector
        body: 'monoscope peut scraper un endpoint /metrics toutes les 1, 5, 15 ou 60 minutes, avec un en-tête d’autorisation et des labels statiques.'
  - id: setup
    eyebrow: Configuration
    title: Une configuration de collector par plateforme
    lead: 'Les guides d’infrastructure fournissent une configuration de collector pour les hôtes Linux, Docker, Kubernetes et Kafka. Aucune modification du code applicatif, et tout service déjà sur OpenTelemetry envoie vers le même collector.'
    link_label: Guides d’infrastructure
    code_label: otel-collector-config.yaml · métriques d’hôte
    bullets:
      - title: Linux et Docker
        body: 'Le receiver hostmetrics pour la machine, docker_stats pour les conteneurs, et les logs fichiers des deux.'
      - title: 'Kubernetes, deux collectors'
        body: Un DaemonSet lit les logs des pods et les métriques kubelet sur chaque nœud. Un seul Deployment collecte une fois les événements et les métriques du cluster.
      - title: Kafka
        body: 'Les métriques des brokers, des topics et des consumer groups depuis le receiver kafka_metrics, les métriques JMX et les logs des brokers.'
faqs:
  - q: "Ai-je besoin d’un agent monoscope sur chaque hôte ?"
    a: 'Non. monoscope lit OpenTelemetry, donc c’est l’OpenTelemetry Collector standard qui collecte. Il n’y a ni agent monoscope ni frais par hôte.'
  - q: "Comment les métriques d’infrastructure sont-elles facturées ?"
    a: "Cloud inclut 20 M de points de métriques par mois ; au-delà, c’est 1 $US par 10 M. Aucun frais par hôte ni par métrique personnalisée."
  - q: "Y a-t-il un dashboard Kafka ?"
    a: 'Non, il n’y a pas de modèle Kafka. Le guide Kafka envoie les métriques des brokers, des topics et des consumer groups ainsi que les logs des brokers, que vous pouvez tracer et sur lesquels vous pouvez créer des alertes en KQL.'
  - q: "Puis-je surveiller des serveurs sur un réseau privé ?"
    a: Oui. Faites tourner l’OpenTelemetry Collector dans le réseau et il envoie vers monoscope en OTLP. Le scraping Prometheus depuis monoscope nécessite un endpoint qu’il peut atteindre.
---
