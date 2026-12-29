---
sourceHash: aedb662a68ab2eb0bee172a9d33a761c48f85c18
title: "Revues d’impact en production"
ogTitle: "Relire les pull requests avec les preuves de production"
---

{#Production-Impact-Reviews}
# Revues d’impact en production

Une revue d’impact en production relie une pull request aux services qu’elle modifie. monoscope lit le diff et la télémétrie de production, puis signale des risques concrets de fiabilité, de performance et d’observabilité. Quand une modification demande une démonstration, la revue peut aussi [enregistrer le comportement sur les deux révisions](/docs/ai/proofs/).

Par exemple, une pull request ajoute des retries à la capture de paiement. Une revue peut examiner le trafic récent en timeout et repérer un retry qui change la clé d’idempotence. Les observations de production montrent à quelle fréquence la condition en cause se produit. Une preuve locale peut montrer ce que fait le code proposé dans cette condition.

La revue ne suppose pas que le code proposé est déjà déployé. La télémétrie manquante apparaît comme une lacune de couverture.

{#Before-You-Start}
## Avant de commencer

Il vous faut :

- Un projet avec de la télémétrie provenant d’un service nommé, comme `checkout-api`.
- Un dépôt sur **GitHub.com**, connecté via la **GitHub App**.
- Une association de service entre ce dépôt et le nom du service dans votre télémétrie.
- Une routine **Production impact review** active.
- Le droit d’éditeur sur le projet pour modifier les paramètres de revue ou relancer une revue.

Les connexions par jeton et les autres hébergeurs Git peuvent fournir le contexte du code source et la synchronisation de la configuration. Les revues automatiques de pull requests nécessitent pour l’instant la connexion GitHub.com App.

{#Connect-a-Repository}
## Connecter un dépôt

1. Ouvrez **Repositories** dans la barre latérale.
2. Connectez le compte GitHub App et sélectionnez le dépôt.
3. Ouvrez le dépôt et reliez les services nommés qu’il construit.
4. Pour chaque association, utilisez le nom de service que votre application émet comme `resource.service.name`.
5. Pour un monorepo, associez chaque service à ses chemins de code source.

Ouvrez **Explorer** pour vérifier que le service a des données récentes :

```kql
resource.service.name == "checkout-api"
| summarize events = count() by bin(timestamp, 1d)
```

Sélectionnez une plage de sept jours. Remplacez `checkout-api` par le nom de votre service. Si aucune ligne n’apparaît, corrigez le nom du service ou l’[intégration](/docs/sdks/troubleshooting/) avant de vous fier à la couverture de la revue.

{#Enable-Reviews}
## Activer les revues

1. Ouvrez le panneau **Production impact reviews** du dépôt.
2. Sélectionnez **Review pull requests**.
3. Sélectionnez **Production evidence in GitHub**.
4. Cliquez sur **Save review settings**.
5. Ouvrez **Manage review routine and runs**.
6. Activez ou relancez la routine **Production impact review**.

Le paramètre du dépôt choisit quelles pull requests déclenchent une revue :

| Paramètre | Comportement |
|---|---|
| **Ready pull requests** | Relit les pull requests ouvertes qui ne sont pas en brouillon. C’est la valeur par défaut. |
| **Drafts and ready pull requests** | Inclut les pull requests en brouillon. |
| **Only when asked** | Attend une demande explicite dans un commentaire de la pull request. |

Quand les revues automatiques sont activées, les nouveaux commits déclenchent une revue de la nouvelle révision. Une révision plus récente remplace une exécution plus ancienne. L’historique des revues indique le commit couvert par chaque résultat.

{#Request-a-Review-in-GitHub}
## Demander une revue dans GitHub

Ajoutez un commentaire à la pull request :

```text
@monoscope review
```

Pour demander une démonstration enregistrée, utilisez :

```text
@monoscope prove it, check the second retry after a timeout
```

`@monoscope test` demande aussi une preuve. Ajoutez un point d’attention sur la même ligne pour orienter l’enquête. Les demandes fonctionnent dans tous les modes de déclenchement, y compris **Only when asked**. L’auteur du commentaire doit être propriétaire, membre ou collaborateur du dépôt. Les commentaires de bots ne déclenchent pas de revue.

Une demande de preuve réclame un enregistrement ou une explication de tout comportement non vérifié. Elle ne garantit pas une preuve réussie.

{#Read-the-Result}
## Lire le résultat

Ouvrez **Review history** depuis le dépôt, ou lisez le commentaire sur la pull request.

| Partie | Comment l’utiliser |
|---|---|
| **Claims and recordings** | Comparez le comportement annoncé par la pull request avec le résultat enregistré. Voir [Preuves](/docs/ai/proofs/). |
| **Merge risk** | Lisez l’évaluation de l’alignement, de l’impact, de la vérification, du coût de rollback et de la détection d’erreurs. La note globale combine ces dimensions. |
| **Worth checking in production** | Examinez chaque constat sur les lignes modifiées, son mécanisme, ses preuves de télémétrie et la vérification suivante. |
| **Coverage gaps** | Repérez la télémétrie manquante, les requêtes indisponibles ou les comportements que la revue n’a pas pu vérifier. |
| **Revision and time window** | Vérifiez que le commit relu et la période de production correspondent à votre enquête. |

Les premières preuves de production couvrent les sept jours précédents. Le volume de trafic seul ne prouve pas un défaut. Un constat relie le code modifié à un mécanisme de défaillance et à la télémétrie pertinente.

Une revue sans constat peut quand même avoir une couverture inconnue. Lisez la section de couverture avant de considérer le résultat comme rassurant.

{#Choose-What-Appears-in-GitHub}
## Choisir ce qui apparaît dans GitHub

**Production evidence in GitHub** a deux réglages :

- **Links only**, le réglage par défaut, renvoie vers les preuves dans monoscope.
- **Aggregates and links** ajoute aussi les volumes de production et la période d’observation dans le commentaire GitHub.

Choisissez le réglage en pensant à tous ceux qui peuvent lire le dépôt. Les enregistrements de preuves montrent les commandes, la sortie ou l’état de l’application sollicités pendant la revue. Utilisez des fixtures synthétiques dans les recettes de preuve.

Les exécutions de revues et de preuves consomment des ressources IA facturées à l’usage. Voir les [tarifs](/pricing/) et la vue d’usage dans **Repositories**.

{#Troubleshooting}
## Dépannage

| Symptôme | Ce qu’il faut vérifier |
|---|---|
| **Link a named service** | Ajoutez une association de service et vérifiez que son nom correspond à la télémétrie reçue. |
| **Link source context through the GitHub App** | Une connexion par jeton seule n’active pas les revues automatiques. Connectez le dépôt via l’App. |
| **Activate or resume the routine** | Ouvrez la routine liée et activez-la. Les paramètres de déclenchement du dépôt ne remplacent pas l’activation de la routine. |
| **Automatic reviews are unavailable** | Demandez à votre administrateur monoscope de terminer la configuration du worker de revue ou de la GitHub App indiquée dans le panneau. |
| Pas de revue automatique sur un brouillon | Sélectionnez **Drafts and ready pull requests**, ou demandez une revue par commentaire. |
| Une exécution est remplacée | Lisez l’exécution du dernier commit. |
| Revue incomplète ou en échec | Lisez le message d’échec. Après avoir corrigé la cause, utilisez **Rerun review** sur la dernière révision. |
| Couverture de production inconnue | Vérifiez que les services associés émettent les champs pertinents pendant la période d’observation. Une requête indisponible n’équivaut pas à zéro résultat. |

Pour la configuration du dépôt et le contexte du code source, voir [AI SRE](/docs/ai/ai-sre/#Connect-Your-Code). Pour une démonstration reproductible d’une modification, écrivez une [recette de preuve](/docs/ai/proofs/).
