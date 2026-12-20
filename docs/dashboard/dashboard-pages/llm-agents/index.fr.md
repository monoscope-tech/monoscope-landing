---
sourceHash: a274091ee7b2bfdbfceb2da33078ae82f0f5ecd4
title: "LLM et agents"
ogTitle: "Enquêter sur les conversations, les coûts et les signaux des agents"
---

{#LLM-and-Agents}
# LLM et agents

Ouvrez **LLM & Agents** pour examiner les appels aux modèles et l’usage des outils tout au long d’une conversation d’agent. monoscope regroupe la télémétrie GenAI compatible en conversations et affiche les transcriptions, le coût, les tokens et les signaux d’échec.

Commencez par [instrumenter votre application](/docs/sdks/llm-observability/). Le guide de configuration couvre les frameworks pris en charge, les identifiants de conversation et les options de capture du contenu.

{#Find-a-Conversation}
## Trouver une conversation

L’onglet **Conversations** affiche, pour chaque conversation, les agents, les modèles, les temps, l’usage des tokens, le coût et les signaux. Sélectionnez une plage de temps, puis filtrez par **Agent**, **Model** ou **Signal**. Utilisez le champ de recherche pour réduire la liste.

Les spans qui partagent un identifiant de conversation vont ensemble. Sans identifiant de conversation, une trace d’agent apparaît comme sa propre conversation. Gardez les identifiants stables d’un tour à l’autre.

Une conversation sans texte de prompt capturé peut prendre comme titre son premier appel d’outil ou le nom de son agent. Une conversation sans titre ne signifie pas forcément que de la télémétrie manque.

{#Inspect-a-Conversation}
## Examiner une conversation

Ouvrez une ligne pour lire la transcription et la timeline. Le détail affiche :

- **Cost :** le total des appels de modèle tarifés, avec le nombre d’appels non tarifés.
- **Tokens :** les compteurs d’entrée, de sortie et de cache disponibles.
- **Model calls :** le nombre d’appels d’inférence et leur latence.
- **Tool calls :** l’usage des outils, leur durée et leurs échecs.
- **Signals :** les comportements détectés ou évalués, avec leur explication.

Utilisez **Open trace** pour examiner les spans HTTP, base de données et file d’attente associés. Utilisez **Spans in Explorer** pour la télémétrie sous-jacente. **Ask AI** lance une enquête avec la conversation comme contexte.

{#Read-Cost-and-Token-Totals}
## Lire les totaux de coût et de tokens

Un coût remonté par le SDK est prioritaire. Sinon, monoscope peut estimer le coût à partir du prix du modèle et de l’usage de tokens enregistré, y compris les compteurs de cache disponibles.

Un appel non tarifé n’a ni coût remonté ni coût estimé exploitable. Un total partiel ne correspond pas forcément à la facture complète du fournisseur. Vérifiez que l’instrumentation enregistre les champs de modèle et d’usage avant de comparer les coûts.

Pour un graphique par service ou par modèle, ouvrez **LLM calls** ou utilisez le [langage de requête](/docs/dashboard/dashboard-pages/query-language/). Par exemple :

```kql
isnotnull(attributes.gen_ai.usage.cost)
| summarize cost_usd = sum(attributes.gen_ai.usage.cost) by resource.service.name
| sort by cost_usd desc
```

Cette requête ne compte que les appels qui ont un attribut de coût. Gardez une plage de temps cohérente avec la liste des conversations.

{#Built-in-Signals}
## Signaux intégrés

L’onglet **Signals** comprend ces vérifications intégrées :

| Signal | Ce qu’il indique |
|---|---|
| **Tool error** | Un appel d’outil en échec. |
| **Model error** | Un appel de modèle en échec. |
| **Truncated** | Une réponse arrêtée à la limite de tokens de sortie. |
| **Filtered** | Une réponse arrêtée par le filtrage de contenu. |
| **Repeated tool call** | Le même outil a été exécuté avec les mêmes arguments au moins trois fois. |
| **Context ≥80%** | Un appel a utilisé au moins 80 % de la fenêtre de contexte du modèle. |

Cliquez sur un signal pour ouvrir les conversations correspondantes. Lisez les appels un par un avant de décider si le comportement demande une modification. Les appels répétés peuvent être voulus, et la troncature peut dépendre de la limite de sortie demandée.

{#Create-a-Custom-Signal}
## Créer un signal personnalisé

Utilisez un signal personnalisé pour un comportement qui demande une interprétation, comme un utilisateur qui répète sa demande après une réponse incorrecte.

1. Ouvrez **Signals** et dépliez **New signal**.
2. Saisissez un **Name**.
3. Décrivez **What to look for** en termes observables.
4. Cliquez sur **Create and judge today’s conversations**.
5. Lisez les conversations correspondantes et les raisons du juge.

Par exemple :

```text
The user says the answer is wrong, repeats the same request after a failed response,
or abandons the task after the agent fails to complete it.
```

Le tableau affiche **Matched**, **Match rate** et **Judged**. Le taux de correspondance a pour dénominateur les conversations évaluées. Il n’implique pas que toutes les conversations passées ont été évaluées.

Utilisez **Judge new conversations now** pour demander une nouvelle évaluation. Les évaluations personnalisées dépendent du contenu capturé et de l’interprétation du modèle. Examinez leurs raisons avant d’agir sur le résultat.

{#Group-Conversations-by-Topic}
## Regrouper les conversations par sujet

L’onglet **Topics** regroupe les demandes d’ouverture similaires. Ouvrez un sujet pour examiner ses conversations et comparer leurs erreurs, leurs tokens et leur coût.

Un sujet regroupe des demandes liées. Il n’établit pas que toutes les conversations ont le même résultat ou la même cause racine.

{#Missing-Content-or-Calls}
## Contenu ou appels manquants

- Si aucune conversation n’apparaît, élargissez la plage de temps et vérifiez les filtres de service.
- Si des appels apparaissent sans transcription, activez l’option de capture du contenu de l’instrumentation, quand elle existe.
- Si les tours se répartissent en conversations séparées, vérifiez l’identifiant de conversation sur chaque span.
- Si le coût manque, vérifiez les noms de modèles, l’usage de tokens et les attributs de coût remontés.

Voir [Instrumentation des LLM](/docs/sdks/llm-observability/) et [Dépannage de l’intégration](/docs/sdks/troubleshooting/) pour les détails de configuration.
