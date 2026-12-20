---
sourceHash: dbb16f3fa5d6b7b58038bd40ddace7de62b7e438
title: "Slack"
ogTitle: "Intégration Slack - Alertes et enquêtes IA dans Slack"
---

{#Slack}
# Slack

L’application Slack de monoscope publie les alertes et les résumés d’incidents de votre projet dans Slack, et répond aux questions sur vos logs, traces et erreurs là où votre équipe discute déjà.

```=html
<div class="flex items-center gap-3 mt-6 mb-8 flex-wrap not-prose">
  <a href="https://app.monoscope.tech" class="btn btn-primary sm:w-48" target="_blank" rel="noopener noreferrer">Démarrer</a>
  <a href="mailto:hello@monoscope.tech" class="btn btn-secondary sm:w-48">Contacter le support</a>
</div>
```

{#Install-the-App}
## Installer l’application

Vous installez l’application depuis un projet monoscope. Il vous faut un compte monoscope et un accès administrateur au projet.

1. Connectez-vous sur [app.monoscope.tech](https://app.monoscope.tech).
2. Ouvrez **Settings** → **Integrations**.
3. Cliquez sur **Connect Slack agent**.
4. Dans Slack, sélectionnez le canal des alertes et cliquez sur **Allow**.
5. De retour dans monoscope, ajoutez d’autres canaux sous **Slack channels**, puis cliquez sur **Save changes**.
6. Dans Slack, invitez `@Monoscope` dans chaque canal, par exemple avec `/invite @Monoscope`.

Pour envoyer les alertes d’un projet vers un autre canal, lancez `/monoscope-here` dans ce canal. Vous devez être administrateur du projet.

Pour essayer sans vos propres données, un administrateur de projet peut connecter Slack au [projet de démo public](https://app.monoscope.tech/p/00000000-0000-0000-0000-000000000000/).

{#Screenshots}
## Captures d’écran

```=html
<div class="space-y-8">
  <figure>
    <img src="/assets/img/integrations/slack/alerts.png" alt="Un canal Slack avec des alertes monoscope : un nouveau TypeError avec sa stack trace et son graphique d’erreurs, une alerte de monitor sur la latence p95 et un message de résolution" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Des alertes dans un canal</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/mention-thread.png" alt="Une question posée à @Monoscope dans un canal, avec la réponse dans son fil : l’endpoint en échec, l’erreur, la cause probable et des liens vers l’issue et la trace" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Une réponse dans un fil</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/assistant-pane.png" alt="Le panneau d’assistant Monoscope avec des prompts suggérés et une réponse qui liste les endpoints les plus lents" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Le panneau d’assistant</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/slash-commands.png" alt="La confirmation de /monoscope-here dans un canal, puis une question /monoscope avec en réponse un graphique d’erreurs" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Les commandes slash</figcaption>
  </figure>
</div>
```

{#What-the-App-Does}
## Ce que fait l’application

- **Alertes et incidents.** Publie les alertes et les résumés d’incidents dans les canaux que vous choisissez.
- **Réponses aux questions.** Mentionnez `@Monoscope` dans un canal ou un fil, envoyez-lui un message direct ou ouvrez-le dans le panneau d’assistant de Slack. Il enquête sur vos logs, traces et erreurs et répond dans le fil. Voir [AI SRE](/docs/ai/ai-sre/).
- **Commandes slash.** `/monoscope` pose une question à monoscope sur votre projet. `/monoscope-here` relie le canal courant à votre projet pour les alertes.

{#Link-Your-Slack-Account}
### Relier votre compte Slack

monoscope ne répond qu’aux personnes membres du projet. La première fois que vous mentionnez l’application ou lui envoyez un message, elle vous envoie un lien privé. Ouvrez-le, connectez-vous à monoscope et choisissez un projet. Le lien ne fonctionne qu’une fois et expire au bout de 15 minutes. Chaque réponse utilise vos accès actuels au projet.

{#Search-Earlier-Slack-Discussion}
### Chercher dans les discussions Slack antérieures

Avec votre consentement, monoscope peut chercher dans les messages Slack que vous pouvez voir, pour citer des discussions antérieures pendant une enquête. Cette fonction utilise le serveur MCP de Slack et est désactivée par défaut.

- Pour la connecter, lancez `/monoscope search connect` et approuvez l’accès en lecture dans Slack.
- monoscope utilise votre propre accès Slack : il ne voit que ce que vous voyez. Il ne peut pas publier ni modifier de messages avec cet accès.
- Pour la déconnecter, lancez `/monoscope search disconnect`. Si vous révoquez l’accès dans Slack, monoscope supprime votre jeton enregistré.

{#Permissions}
## Permissions

{#Bot-Scopes}
### Scopes du bot

| Scope | Pourquoi monoscope en a besoin |
|---|---|
| `app_mentions:read` | Voir les messages qui mentionnent `@Monoscope`, pour y répondre. |
| `assistant:write` | Fonctionner dans le panneau d’assistant de Slack et afficher son statut pendant l’enquête. |
| `channels:history`, `groups:history` | Lire le fil dans lequel vous posez la question, pour que les questions de suivi gardent leur contexte. |
| `im:history`, `mpim:history` | Lire les messages directs et de groupe envoyés à monoscope. |
| `channels:read`, `groups:read`, `im:read`, `mpim:read` | Lister les canaux pour que vous choisissiez où partent les alertes, et vérifier d’où vient un message. |
| `chat:write` | Publier les alertes, les résumés d’incidents et les réponses. |
| `chat:write.public` | Publier les alertes dans les canaux publics que vous choisissez. |
| `commands` | Ajouter les commandes `/monoscope` et `/monoscope-here`. |
| `incoming-webhook` | Publier les alertes dans le canal sélectionné lors de l’installation. |

{#User-Scopes}
### Scopes utilisateur

monoscope ne les demande que lorsqu’un utilisateur relie son compte Slack ou connecte la recherche Slack.

| Scope | Pourquoi monoscope en a besoin |
|---|---|
| `channels:history`, `groups:history`, `im:history`, `mpim:history` | Lire les fils que vous pouvez voir, pour les citer dans votre enquête. |
| `search:read.public`, `search:read.private`, `search:read.im`, `search:read.mpim` | Chercher dans les messages que vous pouvez voir, pour retrouver des discussions antérieures. |
| `openid`, `profile` | Identifier l’utilisateur Slack qui relie son compte. |

{#Data-Handling}
## Traitement des données

monoscope stocke :

- **La connexion à l’espace de travail :** l’identifiant et le nom de l’espace de travail, le jeton du bot, les identifiants et noms des canaux d’alerte, l’URL du webhook entrant et les scopes accordés.
- **Les événements Slack :** les événements que Slack envoie à l’application, y compris les messages des canaux dont l’application est membre. monoscope n’agit que sur les mentions, les messages directs, les commandes et les fils où il enquête déjà.
- **Les liaisons de comptes :** votre identifiant d’utilisateur Slack et l’identifiant de l’espace de travail, reliés à votre utilisateur et à votre projet monoscope.
- **Les enquêtes :** la question, la réponse et les preuves, enregistrées comme conversation dans le projet.
- **L’accès à la recherche Slack :** votre jeton Slack personnel, chiffré, uniquement si vous connectez la recherche Slack.

Pour répondre à une question, monoscope envoie la question, son fil et les données du projet qu’il trouve à un fournisseur de modèles d’IA (voir [Sous-traitants](/privacy-policy/#Sub-processors-and-Data-Sharing)). Les alertes peuvent inclure les noms et e-mails des utilisateurs issus de votre télémétrie ; pour désactiver cela, voir [Identité des utilisateurs dans les alertes](/docs/dashboard/settings-pages/integrations/#User-Identity-in-Alerts).

monoscope n’utilise ni vos données ni les données Slack pour entraîner des modèles d’IA, et ne vend pas vos données. Pour la rétention et la suppression, voir la [Politique de confidentialité](/privacy-policy/).

{#Uninstall}
## Désinstaller

Au choix :

- Dans Slack, ouvrez **Settings & administration** → **Manage apps**, sélectionnez **Monoscope**, ouvrez **Configuration** et cliquez sur **Remove App**.
- Dans monoscope, ouvrez **Settings** → **Integrations** et cliquez sur **Disconnect** à côté de Slack. Cela supprime la connexion à l’espace de travail enregistrée.

Pour supprimer d’autres données enregistrées, écrivez à [hello@monoscope.tech](mailto:hello@monoscope.tech).

{#Support}
## Support

Écrivez à [hello@monoscope.tech](mailto:hello@monoscope.tech). Vous n’avez pas besoin de compte monoscope pour nous contacter.
