---
sourceHash: 54a7d5ed64b2f4510325bcdc64a618102df213fc
title: "Projet"
ogTitle: "Paramètres du projet"
---

{#Project}
# Projet

La page de paramètres **Project** contient le nom du projet, son fuseau horaire et ses paramètres d’alerte. Ouvrez **Settings** → **Project**.

| Paramètre | Rôle |
|---|---|
| **Project Name** | Le nom affiché dans l’application, dans les alertes et dans les rapports. |
| **Timezone** | Le fuseau horaire des rapports et des plannings des [routines](/docs/ai/routines/). |
| **Description** | Une courte note sur le projet. |
| **New endpoint alerts** | Envoie une alerte quand monoscope voit un nouvel endpoint. |
| **Runtime error alerts** | Envoie une alerte quand une nouvelle erreur d’exécution se produit. |

Cliquez sur **Save Changes** pour appliquer les paramètres. Les alertes partent vers les canaux de la page [Integrations](/docs/dashboard/settings-pages/integrations/).

{#Scheduled-Reports}
## Rapports planifiés

Les rapports hebdomadaires et quotidiens sont des routines IA. Ouvrez **Agents** → **Routines** pour gérer leurs plannings et leurs résultats. Voir [Routines](/docs/ai/routines/).

{#Delete-a-Project}
## Supprimer un projet

```=html
<div class="callout">
  <i class="fa-solid fa-triangle-exclamation"></i>
  <p>Supprimer un projet supprime définitivement le projet et toutes ses données. Cette action est irréversible.</p>
</div>
```

En bas de la page, cliquez sur **Delete project**, puis confirmez.
