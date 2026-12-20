---
sourceHash: 8112a56d5d2b91139c7871be891b1d2b8562a0a1
title: "Équipe"
ogTitle: "Membres, rôles et équipes"
---

{#Team}
# Équipe

La page **Team** liste les personnes d’un projet et les équipes qui reçoivent les alertes. Ouvrez **Settings** → **Team**. Un administrateur du projet peut inviter des membres, changer leurs rôles et retirer des membres.

{#Invite-a-Member}
## Inviter un membre

1. Cliquez sur **Invite new member**.
2. Saisissez l’adresse e-mail de la personne.
3. Sélectionnez un rôle.
4. Cliquez sur **Invite**.

| Rôle | Ce que le membre peut faire |
|---|---|
| **Admin** | Gérer l’équipe, la facturation et les paramètres. |
| **Editor** | Créer des dashboards, des monitors et des clés d’API. |
| **Viewer** | Lecture seule. |

Pour changer un rôle ou retirer un membre, utilisez les commandes à côté du membre dans la liste.

{#Teams}
## Équipes

Une équipe est un groupe de membres avec ses propres canaux de notification. Quand un [monitor](/docs/dashboard/dashboard-pages/monitors/) se déclenche, il notifie les équipes que vous lui avez associées : chaque alerte va aux personnes responsables du service.

L’équipe **@everyone** comprend tous les membres du projet et utilise les canaux de la page [Integrations](/docs/dashboard/settings-pages/integrations/).

Pour créer une équipe :

1. Cliquez sur **New Team**.
2. Saisissez un nom et un **Handle**. Un handle est en minuscules, commence par une lettre et utilise des tirets à la place des espaces, par exemple `payments-oncall`.
3. Ajoutez des membres.
4. Sélectionnez où l’équipe reçoit les alertes : e-mail, Slack, Discord, WhatsApp ou PagerDuty.
5. Enregistrez l’équipe.
