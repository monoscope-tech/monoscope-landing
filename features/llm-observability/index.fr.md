---
sourceHash: 1d5990a3662773baa6627dbd070c2ddbb1ac2809
title: 'Observabilité des LLM pour les agents, avec le coût de chaque appel'
description: "Observabilité des LLM sur OpenTelemetry : monoscope regroupe les appels de modèle et d’outils en conversations, chiffre chaque appel et signale les erreurs, les boucles et les réponses tronquées."
eyebrow: Observabilité des LLM
h1: 'Chaque conversation d’agent, avec le coût de chaque étape'
pitch: "monoscope transforme les spans GenAI émis par vos agents en conversations : chaque appel de modèle et chaque appel d’outil dans l’ordre, avec les tokens, la latence et le coût, à côté des spans HTTP et base de données de la requête."
sections:
  - id: conversations
    eyebrow: Conversations
    title: 'Lisez ce que l’agent a fait, appel par appel'
    lead: 'Les spans qui partagent un identifiant de conversation forment une seule conversation. La transcription affiche chaque message une fois, avec le modèle, la latence, les tokens et le coût de l’appel qui l’a produit, et chaque appel d’outil avec ses arguments, son résultat et sa durée.'
    link_label: Enquêter sur une conversation
    bullets:
      - title: 'Filtrez par agent, modèle ou signalement'
        body: 'La liste des conversations affiche les agents, les modèles, les tokens, le coût et les evals en échec de chaque conversation sur la période.'
      - title: Le reste de la requête
        body: 'Le bouton Open trace affiche les spans HTTP, base de données et file d’attente autour des appels de modèle, dans une seule cascade.'
      - title: Demandez à l’AI SRE
        body: 'Un clic confie la conversation à l’AI SRE, qui explique ce que voulait l’utilisateur, où l’agent s’est trompé et ce qui a fait grimper le coût.'
  - id: cost
    eyebrow: Tokens et coût
    title: 'Ce que chaque appel de modèle a coûté, en dollars'
    lead: "Un coût remonté par votre SDK ou votre gateway prime. Sinon, monoscope chiffre l’appel à partir des tarifs publics de plus de 1 000 modèles, tokens de lecture et d’écriture en cache compris, et l’écrit dans gen_ai.usage.cost."
    link_label: Référence du langage de requête
    code_label: KQL · dépenses LLM par service
    bullets:
      - title: Le coût est un attribut
        body: 'Le coût fonctionne dans n’importe quel graphique, regroupement ou monitor, par service, modèle ou utilisateur, avec le même KQL que tous les autres champs.'
      - title: Un dashboard pour démarrer
        body: 'Le dashboard LLM & Agents trace le coût, les tokens, les appels de modèle, la latence et le taux d’erreur par modèle, service et utilisateur.'
      - title: Les appels non chiffrés sont comptés
        body: 'Un appel sans données de modèle ou d’usage exploitables reste non chiffré, et le total indique combien d’appels il laisse de côté.'
  - id: evals
    eyebrow: Evals
    title: 'Boucles, troncatures et outils en échec, signalés'
    lead: "monoscope vérifie chaque conversation selon six schémas d’échec : erreurs d’outil, erreurs de modèle, réponses coupées à la limite de tokens, arrêts par le filtre de contenu, le même outil appelé encore et encore avec les mêmes arguments, et les appels qui ont utilisé 80 % ou plus de la fenêtre de contexte."
    link_label: Evals et sujets
    bullets:
      - title: Des evals que vous décrivez
        body: 'Décrivez en langage courant ce qu’il faut repérer, comme un utilisateur qui répète sa demande après une mauvaise réponse. Un modèle vérifie chaque conversation et signale celles qui correspondent.'
      - title: Sujets
        body: 'Les demandes initiales similaires sont regroupées, pour comparer erreurs, tokens et coût sur un même type de tâche.'
      - title: Vos propres vérifications comptent aussi
        body: 'Envoyez les résultats de votre propre code sous forme d’événements OpenTelemetry, ou notez une conversation Good ou Bad. Chaque eval affiche son taux de réussite et les conversations qu’elle a signalées.'
  - id: setup
    eyebrow: Configuration
    title: L’instrumentation que vous utilisez déjà
    lead: 'monoscope lit les spans GenAI d’OpenTelemetry et fait correspondre les attributs d’OpenInference, OpenLLMetry, Vercel AI SDK, Langfuse et Claude Code aux conventions GenAI dès leur arrivée. Les attributs d’origine restent sur le span.'
    link_label: Instrumenter votre agent
    code_label: Environnement · envoyer de l’OTLP à monoscope
    bullets:
      - title: Frameworks Python et TypeScript
        body: 'LangChain, LangGraph, LlamaIndex, CrewAI, DSPy, Pydantic AI, l’OpenAI Agents SDK, Mastra et d’autres, via leurs instrumentations OpenTelemetry.'
      - title: N’importe quel autre langage
        body: 'Un span avec l’opération, le modèle et le nombre de tokens suffit pour chiffrer un appel, depuis n’importe quel SDK OpenTelemetry.'
      - title: Les prompts sont en opt-in
        body: 'La plupart des instrumentations enregistrent les tokens mais pas le texte des messages tant que vous n’activez pas la capture du contenu. Sans elle, vous avez quand même le coût, la latence, les modèles et les outils.'
faqs:
  - q: "Pourquoi la transcription est-elle vide ?"
    a: 'L’instrumentation n’enregistre pas le contenu des messages. Les instrumentations GenAI officielles d’OpenTelemetry écrivent actuellement les prompts et les complétions sous forme d’événements de log, pas sur le span, donc la transcription reste vide. OpenLLMetry, OpenInference et le Vercel AI SDK enregistrent le contenu sur le span.'
  - q: "Comment monoscope regroupe-t-il les appels en conversation ?"
    a: "Par un identifiant partagé : gen_ai.conversation.id, session.id, ou l’identifiant de session que définissent OpenLLMetry, le Vercel AI SDK ou Langfuse. Une trace qui a exécuté un agent sans identifiant forme sa propre conversation."
  - q: "Le coût correspond-il à la facture de mon fournisseur ?"
    a: 'Pas toujours. Un coût remonté est utilisé tel quel, et une estimation s’appuie sur les prix publics des modèles et le nombre de tokens enregistré. Avec des appels non chiffrés et des données d’usage partielles, le total peut être inférieur à la facture.'
  - q: "Puis-je surveiller Claude Code ?"
    a: 'Oui. Claude Code exporte des logs et des métriques OpenTelemetry, et chaque session apparaît comme une conversation avec ses appels de modèle, ses tokens et son coût.'
---
