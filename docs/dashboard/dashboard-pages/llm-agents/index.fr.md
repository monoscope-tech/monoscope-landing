---
sourceHash: 30d03895f09d60f48ef88315149e0ff0f9d156a3
title: "LLM et agents"
ogTitle: "Suivre les conversations des agents, tester les changements et gérer les prompts"
---

{#LLM-and-Agents}
# LLM et agents

Ouvrez **LLM & Agents** pour examiner les appels aux modèles et l’usage des outils tout au long d’une conversation d’agent. monoscope regroupe la télémétrie GenAI compatible en conversations et affiche les transcriptions, le coût, les tokens et ce qui s’est mal passé.

Commencez par [instrumenter votre application](/docs/sdks/llm-observability/). Le guide de configuration couvre les frameworks pris en charge, les identifiants de conversation et les options de capture du contenu.

{#How-the-Features-Fit-Together}
## Comment les fonctions s’articulent

Cet exemple suit une mauvaise réponse, de la conversation d’un client jusqu’à sa correction :

```=html
{% render "docs/components/llm-loop" %}
```

La page a un onglet pour chaque chose sur laquelle vous travaillez :

| Quand vous vous demandez | Ouvrez |
|---|---|
| Qu’a dit et fait l’agent, et combien cela a-t-il coûté ? | [**Conversations**](#Find-a-Conversation) |
| Que demandent les gens le plus souvent ? | **Conversations**, puis [**By topic**](#Group-Conversations-by-Topic) |
| Où cela a-t-il mal tourné, et les réponses sont-elles bonnes ? | [**Evals**](#Check-Conversations-with-Evals) |
| À quelles questions l’agent doit-il toujours bien répondre ? | [**Datasets**](#Save-Test-Cases-in-a-Dataset) |
| Mon changement est-il meilleur que ce qui tourne aujourd’hui ? | **Datasets**, puis [**Experiments**](#Compare-Changes-with-an-Experiment) |
| Quel prompt est en ligne, et comment se comporte-t-il ? | [**Prompts**](#Version-Your-Prompts) |

**Les evals et les expériences sont deux vérifications différentes.** Une eval examine des conversations qui ont déjà eu lieu, avec de vrais clients. Une expérience exécute vos cas de test enregistrés sur une nouvelle version avant qu’un client ne la voie.

{#Find-a-Conversation}
## Trouver une conversation

```=html
{% render "docs/components/shot", name: "llm-conversations", alt: "L’onglet Conversations avec les totaux, les graphiques de coût, les filtres et les evals qui ont signalé chaque conversation" %}
```

L’onglet **Conversations** affiche, pour chaque conversation, les agents, les modèles, les temps, l’usage des tokens, le coût et les evals qui l’ont signalée. Sélectionnez une plage de temps, puis filtrez par **Agent**, **Model** ou **Flag**. Utilisez le champ de recherche pour réduire la liste.

Les spans qui partagent un identifiant de conversation vont ensemble. Sans identifiant de conversation, une trace d’agent apparaît comme sa propre conversation. Gardez les identifiants stables d’un tour à l’autre.

Une conversation sans texte de prompt capturé peut prendre comme titre son premier appel d’outil ou le nom de son agent. Une conversation sans titre ne signifie pas forcément que de la télémétrie manque.

{#Group-Conversations-by-Topic}
### Regrouper les conversations par sujet

Passez **Conversations** en **By topic** pour regrouper les demandes d’ouverture similaires. Ouvrez un sujet pour voir ses conversations et comparer leurs erreurs, leurs tokens et leur coût.

Un sujet regroupe des demandes liées. Il n’établit pas que toutes les conversations ont le même résultat ou la même cause racine.

{#Inspect-a-Conversation}
## Examiner une conversation

```=html
{% render "docs/components/shot", name: "llm-conversation", alt: "Une conversation avec sa timeline d’appels de modèle et d’outils, et le coût de chaque étape" %}
```

Ouvrez une ligne pour lire la transcription et la timeline. Le détail affiche :

- **Cost :** le total des appels de modèle tarifés, avec le nombre d’appels non tarifés.
- **Tokens :** les compteurs d’entrée, de sortie et de cache disponibles.
- **Model calls :** le nombre d’appels d’inférence et leur latence.
- **Tool calls :** l’usage des outils, leur durée et leurs échecs.
- **Evals :** ce qui a signalé la conversation et pourquoi, ainsi que tous les autres résultats.

Utilisez **Open trace** pour examiner les spans HTTP, base de données et file d’attente associés. Utilisez **Spans in Explorer** pour la télémétrie sous-jacente. **Ask AI** lance une enquête avec la conversation comme contexte.

{#Read-Cost-and-Token-Totals}
## Lire les totaux de coût et de tokens

Un coût remonté par le SDK est prioritaire. Sinon, monoscope peut estimer le coût à partir du prix du modèle et de l’usage de tokens enregistré, y compris les compteurs de cache disponibles.

Un appel non tarifé n’a ni coût remonté ni coût estimé exploitable. Un total partiel ne correspond pas forcément à la facture complète du fournisseur. Vérifiez que l’instrumentation enregistre les champs de modèle et d’usage avant de comparer les coûts.

Pour un graphique par service ou par modèle, cliquez sur **LLM calls** ou **Dashboard** en haut de la page, ou utilisez le [langage de requête](/docs/dashboard/dashboard-pages/query-language/). Par exemple :

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

Cette requête ne compte que les appels qui ont un attribut de coût. Gardez une plage de temps cohérente avec la liste des conversations.

{#Check-Conversations-with-Evals}
## Vérifier les conversations avec des evals

Une eval est une question, posée à chaque conversation. « Un outil a-t-il échoué ? » est une eval. « La réponse a-t-elle suivi notre politique de remboursement ? » aussi.

```=html
{% render "docs/components/shot", name: "llm-evals", alt: "L’onglet Evals avec le taux de réussite, les conversations signalées et le nombre de résultats de chaque eval" %}
```

Une eval peut réussir, échouer, ou donner un nombre ou une étiquette. Une eval en échec **signale** sa conversation. Cliquez sur une eval pour ouvrir les conversations qu’elle a signalées. Un nombre ou une étiquette ne signale jamais une conversation, parce que vous seul savez quelles valeurs sont bonnes.

L’étiquette à côté de chaque nom indique qui répond à la question :

| Source | À utiliser pour |
|---|---|
| **Built-in** | Les échecs techniques. Ces evals sont toujours actives. |
| **Model** | Les comportements qui demandent du jugement. Vous les décrivez, et un modèle vérifie chaque conversation. |
| **Code** | Les vérifications que votre propre code fait déjà. |
| **People** | Votre propre avis, avec **Good** ou **Bad**. |

{#Built-in-Evals}
### Evals intégrées

| Eval | Signale une conversation quand |
|---|---|
| **Tool error** | Un appel d’outil a échoué. |
| **Model error** | Un appel de modèle a échoué. |
| **Truncated** | Une réponse s’est arrêtée à la limite de tokens de sortie. |
| **Filtered** | Un filtre de contenu a refusé ou coupé une réponse. |
| **Repeated tool call** | Le même outil a été exécuté avec les mêmes arguments au moins trois fois. |
| **Context ≥80%** | Un appel a utilisé au moins 80 % de la fenêtre de contexte du modèle. |

Lisez les appels un par un avant de modifier quoi que ce soit. Les appels répétés peuvent être voulus, et la troncature peut dépendre de la limite de sortie demandée.

{#Describe-an-Eval-for-a-Model}
### Décrire une eval pour un modèle

1. Ouvrez **Evals** et dépliez **New eval**.
2. Choisissez un exemple, ou saisissez un **Name** et votre propre description.
3. Choisissez quand signaler une conversation :
   - **Happens** sert pour un problème, comme « L’utilisateur répète sa demande, dit que la réponse est fausse ou abandonne. »
   - **Is not true** sert pour une exigence, comme « La réponse suit notre politique de remboursement. »
4. Cliquez sur **Create eval**.

monoscope vérifie d’abord les conversations du jour, puis les nouvelles toutes les heures. Pour vérifier plus tôt, cliquez sur **Run now**. Chaque conversation est vérifiée une seule fois, après 10 minutes sans activité, pour laisser à l’agent le temps de terminer. Quand le modèle n’est pas sûr, la conversation n’est pas signalée.

Chaque résultat venant d’un modèle, de votre code ou d’une personne compte comme un événement dans votre forfait. Les evals intégrées, non.

Un modèle ne peut lire que ce que votre instrumentation capture. Ouvrez quelques conversations signalées et vérifiez que vous êtes d’accord avec le résultat.

{#Rate-a-Conversation-Yourself}
### Noter une conversation vous-même

Ouvrez une conversation et appuyez sur **Good** ou **Bad**. Vous pouvez ajouter la raison. Si vous la notez à nouveau, la nouvelle note remplace la précédente.

{#Send-Results-from-Your-Own-Code}
### Envoyer des résultats depuis votre propre code

Envoyez un événement de log OpenTelemetry nommé `gen_ai.evaluation.result` avec ces attributs :

| Attribut | Valeur |
|---|---|
| `gen_ai.evaluation.name` | Le nom de l’eval. |
| `gen_ai.evaluation.score.label` | `pass` ou `fail`, ou une catégorie à vous. |
| `gen_ai.evaluation.score.value` | Un nombre, si l’eval en donne un. |
| `gen_ai.evaluation.explanation` | La raison, affichée avec le résultat. |
| `gen_ai.conversation.id` | La conversation à laquelle il appartient. |

{#Get-an-Alert-When-an-Eval-Fails}
### Recevoir une alerte quand une eval échoue

1. Ouvrez **Evals** et cliquez sur une eval pour voir les conversations qu’elle a signalées.
2. Cliquez sur **Create alert**. La requête est déjà remplie.
3. Choisissez qui prévenir, et enregistrez le moniteur.

Une alerte est disponible pour les evals venant d’un modèle, de votre code ou de personnes. Les evals **Tool error** et **Model error** en ont une aussi. Les autres evals intégrées n’ont pas d’alerte. Voir [Moniteurs](/docs/dashboard/dashboard-pages/monitors/) pour les options d’alerte.

{#Save-Test-Cases-in-a-Dataset}
## Enregistrer des cas de test dans un dataset

Un dataset est une liste de questions avec les réponses que vous attendez. Commencez-en un à partir de vraies conversations, surtout celles qui ont mal tourné.

1. Ouvrez une conversation et dépliez **Save as test case**.
2. Vérifiez la question, et corrigez la réponse attendue.
3. Choisissez un dataset, ou nommez-en un nouveau, et enregistrez.

```=html
{% render "docs/components/shot", name: "llm-dataset", alt: "Le dataset refund-policy avec six questions et leurs réponses attendues, et deux expériences qui en ont réussi 67 % et 100 %" %}
```

L’onglet **Datasets** affiche le dernier résultat de chaque dataset et l’écart avec l’exécution précédente. Il liste aussi un dataset qui n’existe que dans votre code, si vous l’avez exécuté dans les 30 derniers jours.

Un dataset contient jusqu’à 1 000 cas. Enregistrer à nouveau la même question remplace sa réponse attendue. Votre code peut lire les cas depuis l’[API](/docs/api-reference/), ou vous pouvez cliquer sur **Download JSON**.

{#Compare-Changes-with-an-Experiment}
## Comparer des changements avec une expérience

Une expérience est une exécution d’un dataset à travers votre agent. Lancez-en une avant de changer un prompt, un modèle ou un outil.

1. Ouvrez le dataset et dépliez **Test your agent**.
2. Copiez la commande **Command line**. Elle teste un agent écrit dans n’importe quel langage, à une URL ou sous forme de commande, et `--judge` fait vérifier chaque réponse par un modèle. Voir [toutes les options](/docs/ai/cli/commands/#Test-an-AI-agent-with-a-dataset).
3. Pour changer le fonctionnement du test, copiez plutôt le script **Python** ou **TypeScript**, ou choisissez **Other language** et collez le prompt dans votre assistant de code. Appelez votre agent dans `my_agent`, et indiquez dans `passes` quand une réponse est juste. Le script a besoin d’une clé API **Full access**, parce qu’il lit le dataset et envoie le résultat.
4. Lancez-le, puis ouvrez le résultat depuis le dataset, ou passez **Datasets** en **Experiments** pour voir toutes les exécutions.

Les réponses attendues décrivent souvent une bonne réponse, comme « Donne un coût de livraison », donc une comparaison à l’identique fait échouer de bonnes réponses. Vérifiez ce qui compte, ou demandez à un modèle.

```=html
{% render "docs/components/shot", name: "llm-experiment", alt: "Une expérience sur prompt v3 comparée à prompt v2 : deux cas se sont améliorés, et la vérification de la politique est passée de 67 % à 100 %" %}
```

monoscope compare l’exécution avec la précédente sur le même dataset. Les cas qui se sont dégradés viennent en premier. Pour comparer avec une autre exécution, utilisez **Compare with**. Un changement de nombre est affiché comme une différence, parce qu’un nombre plus élevé n’est pas toujours meilleur.

Votre code exécute l’expérience et envoie le résultat sous forme de spans OpenTelemetry, donc cela fonctionne avec n’importe quel langage ou bibliothèque d’évaluation :

| Span | Attributs |
|---|---|
| L’exécution | `gen_ai.operation.name` à `experiment`, `name`, `dataset_name`, `n_cases`, `assertion_pass_rate` |
| Chaque cas, en span enfant | `case_name`, `inputs`, `expected_output`, `output`, `assertions` |

`assertions` est du JSON, comme `{"follows policy": {"value": true}}`.

{#Version-Your-Prompts}
## Versionner vos prompts

Gardez un prompt dans monoscope pour le modifier sans déploiement, et pour voir comment chaque version se comporte.

1. Ouvrez **Prompts** et créez un prompt. Sa première version passe en ligne.
2. Enregistrez chaque modification comme une nouvelle version. Une version enregistrée ne change jamais.
3. Cliquez sur **Make live** quand une version est prête. Pour revenir en arrière, remettez l’ancienne version en ligne.

```=html
{% render "docs/components/shot", name: "llm-prompt", alt: "Le prompt support-agent avec la version 2 en ligne, et les appels, la latence, le coût et les échecs de chaque version" %}
```

Dépliez **Use it in your code** pour la requête qui récupère la version en ligne. Votre application remplit les variables.

Pour voir les appels, la latence, le coût et les échecs de chaque version, définissez `gen_ai.prompt.name` et `gen_ai.prompt.version` sur les spans de vos appels de modèle.

{#Missing-Content-or-Calls}
## Contenu ou appels manquants

- Si aucune conversation n’apparaît, élargissez la plage de temps et vérifiez les filtres de service.
- Si des appels apparaissent sans transcription, activez l’option de capture du contenu de l’instrumentation, quand elle existe.
- Si les tours se répartissent en conversations séparées, vérifiez l’identifiant de conversation sur chaque span.
- Si le coût manque, vérifiez les noms de modèles, l’usage de tokens et les attributs de coût remontés.

Voir [Instrumentation des LLM](/docs/sdks/llm-observability/) et [Dépannage de l’intégration](/docs/sdks/troubleshooting/) pour les détails de configuration.
