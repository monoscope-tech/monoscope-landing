---
sourceHash: 08d29030e08620fa3fa015236ffb4ad785e352c9
title: "Guide du produit"
ogTitle: "Guide du produit monoscope"
pages:
  - title: "Explorer"
    description: "Recherchez dans les logs, les spans et les requêtes complètes. Live tail."
  - title: "Traces"
    description: "Suivez une requête à travers tous les services."
  - title: "Issues"
    description: "Erreurs, changements d’API et alertes, regroupés et triés."
  - title: "Dashboards"
    description: "Dashboards intégrés, modèles et dashboards en YAML."
  - title: "Monitors"
    description: "Alertes sur requête, sondes d’uptime, monitors de cron et pages de statut."
  - title: "Métriques et carte des services"
    description: "Chaque métrique que vous envoyez, et la façon dont vos services sont reliés."
  - title: "Session replay et RUM"
    description: "Web vitals, erreurs du navigateur et lecture des sessions."
  - title: "LLM et agents"
    description: "Conversations, transcriptions, coût des modèles, sujets et signaux personnalisés."
  - title: "Catalogue d’API"
    description: "Chaque endpoint que vous servez et appelez, avec une documentation OpenAPI apprise."
  - title: "Infrastructure"
    description: "Hôtes, conteneurs, images et Kubernetes."
  - title: "Revues d’impact en production"
    description: "Relisez le code modifié avec les preuves de production et des preuves enregistrées."
  - title: "Recettes de requêtes"
    description: "Recettes pour les erreurs, la latence, les utilisateurs, les payloads et les ratios de métriques."
  - title: "Langage de requête"
    description: "Opérateurs, agrégations et fonctions de métriques."
settings:
  - title: "Projet"
    description: "Nom, fuseau horaire et paramètres d’alerte."
  - title: "Clés d’API"
    description: "Créez et révoquez les clés utilisées par vos SDK."
  - title: "Équipe"
    description: "Membres, rôles et équipes qui reçoivent les alertes."
  - title: "Intégrations"
    description: "E-mail, Slack, Discord, WhatsApp et PagerDuty."
  - title: "Prometheus"
    description: "Collectez les métriques de vos endpoints /metrics."
  - title: "Stockage"
    description: "Conservez toutes les données du projet dans votre propre bucket S3."
---

{#Product-Guide}
# Guide du produit

Ces guides décrivent chaque page de l’application monoscope : ce qu’elle affiche et comment l’utiliser. Pour commencer par envoyer des données à monoscope, voir [Premiers pas](/docs/onboarding/). Pour travailler avec monoscope depuis un terminal ou un agent de code, voir [IA](/docs/ai/).

{#Pages}
## Pages

```=html
<div class="docs-grid not-prose">
{% for page in this.frontmatter.pages %}
  <a href="{{ page.slug }}" class="docs-grid__cell">
    <p><i class="fa-solid fa-{{ page.icon }}" aria-hidden="true"></i><strong>{{ page.title }}</strong></p>
    <span>{{ page.description }}</span>
  </a>
{% endfor %}
</div>
```

{#Settings}
## Paramètres

```=html
<div class="docs-grid not-prose">
{% for page in this.frontmatter.settings %}
  <a href="{{ page.slug }}" class="docs-grid__cell">
    <p><i class="fa-solid fa-{{ page.icon }}" aria-hidden="true"></i><strong>{{ page.title }}</strong></p>
    <span>{{ page.description }}</span>
  </a>
{% endfor %}
</div>
```
