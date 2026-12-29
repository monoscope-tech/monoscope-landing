---
sourceHash: a2625bc8d331130dc47603f19f79d23e897e9ea0
title: "Preuves pour les pull requests"
ogTitle: "Enregistrer le comportement d’une pull request sur la base et la head"
---

{#Proofs-for-Pull-Requests}
# Preuves pour les pull requests

Une preuve enregistre une commande, un test, une requête d’API ou une interaction dans le navigateur sur deux révisions figées. monoscope exécute la même préparation et la même démonstration sur la base de merge et sur la head de la pull request, dans des machines virtuelles séparées. Le résultat montre le comportement avant et après la modification.

Les preuves font partie des [revues d’impact en production](/docs/ai/impact-reviews/). La télémétrie de production décrit le service déployé. Une preuve décrit le code sollicité dans l’environnement de revue.

{#Request-a-Proof}
## Demander une preuve

Après avoir connecté la GitHub App, l’association de service et la routine de revue, commentez la pull request :

```text
@monoscope prove it, show what happens when checkout times out twice
```

Vous pouvez aussi utiliser `@monoscope test`. Indiquez le comportement à solliciter et le résultat attendu. Pour une modification d’interface, nommez la page, l’interaction et la taille d’écran.

Les revues automatiques peuvent enregistrer des preuves quand la modification demande une démonstration. La documentation, le formatage et les modifications similaires n’ont en général besoin que du diff. Une demande de preuve explicite réclame un enregistrement, ou une affirmation non vérifiée accompagnée de sa raison.

{#Interpret-the-Evidence}
## Interpréter les preuves

| Résultat | Signification |
|---|---|
| **Matches** | Le comportement enregistré confirme l’affirmation. |
| **Differs** | L’enregistrement montre un comportement différent de l’affirmation. |
| **Unverified** | La revue n’a pas pu établir l’affirmation. Lisez le prérequis manquant ou l’explication sur la couverture. |

Ouvrez d’abord l’enregistrement de la head. Comparez-le avec l’enregistrement de la base de merge, les libellés de révision et les codes de sortie. Les preuves dans le navigateur peuvent aussi inclure des captures d’écran et des chapitres.

Une base en échec et une head qui passe peuvent démontrer un correctif quand les deux exécutent la même assertion pertinente. Une commande qui passe ne prouve pas à elle seule le comportement voulu. Les échecs de préparation et les dépendances manquantes laissent l’affirmation non vérifiée.

La revue peut signaler un autre problème si l’enregistrement révèle un comportement cassé en dehors de l’affirmation. Une preuve ne confirme que ce qu’elle sollicite.

{#Add-a-Repository-Recipe}
## Ajouter une recette au dépôt

Créez `.monoscope/PROOF.md` dans votre dépôt. La revue lit la recette depuis la révision de base. Mergez la recette avant de compter sur son utilisation par les pull requests suivantes.

Décrivez :

1. Les outils, les versions des dépendances et les fixtures dont l’application a besoin.
2. Une commande de préparation qui prépare et démarre l’application, puis rend la main.
3. La commande ou l’interaction dans le navigateur qui démontre le comportement.
4. L’assertion qui distingue l’ancien comportement du comportement voulu.
5. Le comportement que cet environnement ne peut pas vérifier.

Séparez la préparation de l’enregistrement. L’installation des dépendances, les migrations et la préparation des données d’exemple relèvent de la préparation. L’enregistrement doit montrer le résultat dont un relecteur a besoin pour juger.

{#Example-A-Nodejs-API}
### Exemple : une API Node.js

Adaptez cette recette aux scripts réels de votre dépôt et à votre endpoint de fixtures :

```markdown
# Proofs for this repository

Use Node.js 22 and the committed package-lock.json.
Use synthetic orders. No production credentials are required.

## Setup

Run `npm ci`, then `npm run build`.
Start `npm run start:proof` on port 3000 in the background.
Wait for `http://127.0.0.1:3000/health` to return 200.
The proof server seeds one order and a local payment-provider stub.

## Retry behavior

POST /proof/checkout with scenario `timeout-twice`.
Print the response and the provider stub's recorded calls.
Assert that all retries use the same idempotency key.
The same command must exercise both the base and head revisions.

## Limits

The stub verifies local retry behavior.
It cannot establish how the real payment provider handles a timeout.
```

N’ajoutez pas de scripts uniquement pour coller à cet exemple. Utilisez les points d’entrée que votre application fournit réellement.

{#Browser-Proofs}
## Preuves dans le navigateur

Pour une modification visuelle, indiquez dans la recette l’URL locale, la commande de préparation et les étapes. Formulez une assertion observable, comme un menu qui reste dans la zone d’affichage.

Les preuves dans le navigateur utilisent Playwright et Chromium quand l’environnement de revue les fournit. Une preuve peut inclure une vidéo, jusqu’à quatre captures d’écran recadrées et des libellés de chapitres. Capturez l’interaction et l’état qui en résulte. Une capture d’écran du code source ne démontre pas le comportement de l’interface.

{#Environment-and-Limits}
## Environnement et limites

- Chaque comparaison utilise des révisions de base et de head figées, dans des machines virtuelles neuves.
- Les VM de preuve peuvent lire les registres de paquets pris en charge. Les services externes arbitraires et les identifiants de production ne sont pas disponibles.
- Utilisez des stubs de services locaux et des fixtures synthétiques pour les dépendances externes.
- L’installation des outils doit fonctionner sans accès root.
- Gardez les démonstrations ciblées. Les revues autorisent au maximum trois tentatives de preuve.
- Une préparation réussie peut devenir une recette enregistrée pour les revues suivantes. Les modifications de la recette de base invalident les préparations enregistrées incompatibles.

Pour un build lent, décrivez la plus petite cible réelle qui sollicite la modification. Si des outils ou un état d’application nécessaires sont indisponibles, le résultat doit expliquer cette limite.

{#If-a-Proof-Is-Unverified}
## Si une preuve n’est pas vérifiée

Lisez la raison avant de modifier la pull request :

- **Préparation manquante :** ajoutez à la recette une commande locale reproductible et des fixtures.
- **Dépendance externe :** utilisez un stub local, et indiquez ce que ce stub ne peut pas prouver.
- **Échec de build ou d’exécution :** reproduisez l’échec avec la même commande et les mêmes dépendances figées.
- **Comportement hors de l’enregistrement :** demandez une preuve ciblée avec une assertion directe.

Après avoir corrigé la préparation, demandez une nouvelle revue ou utilisez **Rerun review** sur la dernière révision. Gardez des checks de CI pour le comportement hors du scénario enregistré.
