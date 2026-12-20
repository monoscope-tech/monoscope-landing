---
sourceHash: ae627dc3617036cbfda45b44eddcb424ed75ef8e
title: "Intégrations"
ogTitle: "Canaux d’alerte - E-mail, Slack, Discord, WhatsApp et PagerDuty"
---

{#Integrations}
# Intégrations

La page **Integrations** définit où monoscope envoie les alertes du projet : e-mail, Slack, Discord, WhatsApp et PagerDuty. Ouvrez **Settings** → **Integrations**.

```=html
{% render "docs/components/shot", name: "settings-integrations", alt: "La page des intégrations avec les canaux e-mail, Slack, Discord, WhatsApp et PagerDuty" %}
```

Les canaux de cette page appartiennent à l’équipe **@everyone**, qui comprend tous les membres du projet. Pour envoyer certaines alertes à un groupe plus restreint, créez une [équipe](/docs/dashboard/settings-pages/manage-members/#Teams) avec ses propres canaux.

Après avoir modifié un canal, cliquez sur **Save changes**.

{#Channels}
## Canaux

| Canal | Comment le connecter |
|---|---|
| **Email** | Ajoutez les adresses e-mail sous **Recipients**. Les nouveaux membres du projet sont ajoutés automatiquement. |
| **Slack** | Cliquez sur **Connect Slack agent** et approuvez l’application dans Slack. Ajoutez ensuite des canaux sous **Slack channels**. Invitez l’application monoscope dans chaque canal. Voir [Slack](/docs/integrations/slack/). |
| **Discord** | Cliquez sur **Add to Discord** et sélectionnez le serveur. Ajoutez ensuite des canaux sous **Discord**. |
| **WhatsApp** | Ajoutez des numéros de téléphone sous **Phone numbers**. |
| **PagerDuty** | Dans PagerDuty, ouvrez **Services** → **Integrations** et ajoutez une intégration **Events API v2**. Collez son **Integration Key** et cliquez sur **Connect**. |

Les applications Slack et Discord permettent aussi à votre équipe de poser des questions à l’[AI SRE](/docs/ai/ai-sre/) depuis un canal.

{#Test-a-Channel}
## Tester un canal

Cliquez sur **Test** à côté d’un canal pour envoyer une alerte de test. **Test History** liste chaque test avec son statut, son canal, son type d’alerte et son heure. Vous pouvez envoyer un test toutes les 60 secondes.

{#User-Identity-in-Alerts}
## Identité des utilisateurs dans les alertes

**Include affected user identity in alerts** ajoute le nom et l’e-mail de l’utilisateur issus de votre télémétrie aux alertes d’erreur Slack. Cette option est activée par défaut. Si les alertes de ce projet ne doivent pas contenir de données personnelles, désactivez-la.
