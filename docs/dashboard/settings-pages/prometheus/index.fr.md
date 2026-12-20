---
sourceHash: e4b8a4f61507290fd6c520f10489d81c8b36b506
title: "Prometheus"
ogTitle: "Collecter les endpoints Prometheus"
---

{#Prometheus}
# Prometheus

monoscope peut collecter vos endpoints Prometheus `/metrics` selon un planning, sans collector à faire tourner. Les métriques apparaissent dans l’[explorateur de métriques](/docs/dashboard/dashboard-pages/metrics/) et peuvent servir dans les dashboards et les monitors. Ouvrez **Settings** → **Prometheus**. Un éditeur du projet peut configurer les cibles Prometheus.

{#Add-a-Scrape-Target}
## Ajouter une cible de collecte

1. Cliquez sur **Add scrape target**.
2. Saisissez un nom et la **Metrics URL**, par exemple `http://service:9090/metrics`. L’URL doit être joignable depuis monoscope et renvoyer le format d’exposition texte de Prometheus.
3. Sélectionnez le **Scrape interval** : 1 minute, 5 minutes, 15 minutes ou 1 heure.
4. Si l’endpoint demande une authentification, saisissez l’**Authorization header**. monoscope l’envoie à chaque collecte.
5. Facultatif : ajoutez des **Static labels**, par exemple `env=prod, team=core`. monoscope les ajoute à chaque métrique de cette cible.
6. Cliquez sur **Test connection** pour collecter l’endpoint une fois.
7. Enregistrez la cible.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Si votre endpoint se trouve sur un réseau privé que monoscope ne peut pas joindre, utilisez plutôt l’OpenTelemetry Collector avec un receiver Prometheus. Voir les <a href="/docs/sdks/infrastructure/">guides d’infrastructure</a>.</p>
</div>
```
