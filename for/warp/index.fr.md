---
sourceHash: 6766125a1357ec8aceabe652e92261ec36922126
title: "monoscope pour Warp : le contexte de production pour ses agents et ses factories"
description: 'Connectez les agents de Warp et les Warp Factories au serveur MCP de monoscope, pour qu’ils lisent la requête et la réponse stockées derrière un incident.'
eyebrow: Pour Warp
h1: Donnez aux agents de Warp la requête qui a cassé la production
pitch: 'La plupart des outils d’observabilité donnent à votre agent des spans échantillonnés et des messages d’erreur. monoscope conserve chaque requête et chaque réponse, les vôtres et celles de vos fournisseurs, pour que les agents de Warp lisent le payload en échec avant de modifier la moindre ligne.'
sections:
  - id: evidence
    eyebrow: Pourquoi monoscope
    title: 'Votre agent lit le payload, pas une hypothèse'
    lead: 'Le code et les stack traces disent à un agent ce qui a pu se passer. La requête et la réponse stockées lui disent ce qui s’est passé. monoscope conserve les deux pour chaque appel que votre service reçoit et chaque appel qu’il fait à un fournisseur, sans échantillonnage, à côté des logs, des traces et des métriques qui l’entourent.'
    link_label: Comment monoscope conserve les requêtes
    code_label: 'Un appel stocké de 07:52, tel que l’agent de Warp le récupère'
    bullets:
      - title: 'Sans échantillonnage, bodies inclus'
        body: Chaque requête et chaque réponse est conservée avec ses en-têtes et son body. Les bodies ne s’ajoutent ni à votre nombre d’événements ni à votre facture.
      - title: Les appels à vos fournisseurs aussi
        body: 'Les appels sortants vers Stripe, Acme ou n’importe quelle API tierce sont stockés de la même façon, pour que l’agent puisse montrer ce qu’ils ont renvoyé.'
      - title: 'Les changements cassants, déjà signalés'
        body: 'Quand une réponse perd un champ ou change de type, monoscope ouvre une issue. L’agent la trouve avec list_issues au lieu de la redécouvrir.'
      - title: Une seule clé pour tout
        body: 'Logs, traces, métriques, requêtes, issues, monitors et dashboards répondent à la même clé d’API et au même langage de requête.'
  - id: setup
    eyebrow: Mise en place
    title: Ajoutez un serveur MCP dans Warp
    lead: 'Ouvrez Settings → Agents → MCP servers, cliquez sur Add et collez l’entrée ci-dessous avec votre clé d’API. L’agent de Warp liste immédiatement les outils monoscope.'
    link_label: Référence du serveur MCP
    code_label: Warp · Settings → Agents → MCP servers → Add
    bullets:
      - title: Limitée à un projet
        body: 'La clé porte le projet, donc aucun identifiant de projet à passer. Donnez à chaque personne sa propre clé.'
      - title: Rien à faire tourner
        body: 'Le serveur est hébergé sur api.monoscope.tech. Aucun binaire, aucun conteneur, aucun processus à maintenir en vie.'
      - title: Ou depuis Warp Drive
        body: La même entrée peut être ajoutée sous Warp Drive → Personal → MCP Servers.
  - id: factories
    eyebrow: Warp Factories
    title: Le contexte de production pour chaque agent de la factory
    lead: 'Une Warp Factory donne à ses agents des serveurs MCP partagés, par référence. Enregistrez monoscope une fois dans Warp, puis listez-le sous mcpServers dans factory.yaml, comme l’exemple de Warp branche un outil de suivi des erreurs. Chaque agent de la factory peut alors vérifier ce que la production a fait avant et après sa modification.'
    link_label: monoscope pour les software factories
    code_label: factory.yaml
    bullets:
      - title: Avant d’écrire
        body: 'Les agents récupèrent les requêtes en échec, la trace et les lignes de log de la tâche qu’ils ont prise.'
      - title: Après la mise en production
        body: Les agents comparent les taux d’erreur et la latence p95 par endpoint avant et après la nouvelle version.
      - title: Des pull requests vérifiées sur la production
        body: 'monoscope commente la pull request avec ce que la modification touche dans le trafic réel, avant le merge.'
  - id: tools
    eyebrow: Ce qu’il peut appeler
    title: 'Vos données de production, sous forme d’outils'
    lead: 'Les outils viennent de l’API monoscope, plus trois qui regroupent toute une enquête en un seul appel. Les nouveaux endpoints de l’API apparaissent comme outils, sans rien à mettre à jour de votre côté.'
    link_label: Voir tous les outils
    bullets:
      - title: Cherchez dans chaque requête et chaque log
        body: 'search_events exécute une requête KQL sur les logs, les spans et les bodies de requête et de réponse stockés. get_schema et list_facets lui indiquent quels champs existent.'
      - title: Trouvez ce qui échoue
        body: find_error_patterns classe ce qui augmente dans l’heure. list_issues et analyze_issue renvoient une issue avec un diagnostic rédigé.
      - title: Lisez les métriques
        body: 'query_metrics exécute les mêmes requêtes que vos dashboards, avec rate et increase pour les compteurs.'
      - title: Modifiez monitors et dashboards
        body: 'Créez, mettez en sourdine et résolvez des monitors, ou appliquez un dashboard depuis du YAML. Les permissions de l’agent de Warp décident s’il demande avant chaque appel.'
  - id: ask
    eyebrow: Pendant que vous travaillez
    title: Interrogez la production sans quitter le terminal
    lead: 'Les questions pour lesquelles vous ouvririez sinon trois dashboards. L’agent de Warp interroge monoscope en pleine tâche, récupère les enregistrements et continue son travail.'
    bullets:
      - title: "« Qu’a renvoyé Acme pour la commande 8812 ? »"
        body: monoscope retrouve l’appel sortant par ses attributs et renvoie le body de réponse stocké.
      - title: "« Mon dernier déploiement a-t-il ralenti le checkout ? »"
        body: monoscope compare la latence p95 par endpoint avant et après la nouvelle version du service.
      - title: "« Quels endpoints ont commencé à échouer dans la dernière heure ? »"
        body: monoscope classe les nouveaux patterns d’erreur et liste les endpoints et les messages qui les expliquent.
      - title: "« Préviens-moi si les erreurs du checkout dépassent 50 en cinq minutes. »"
        body: monoscope crée le monitor et renvoie son lien. Redemandez pour le mettre en sourdine.
  - id: skills
    eyebrow: Skills
    title: Des playbooks pour les tâches que vous répétez
    lead: 'Les skills monoscope donnent à l’agent de Warp un playbook pour chaque tâche. Elles pilotent la CLI monoscope dans votre shell, donc les mêmes étapes fonctionnent en CI et via SSH.'
    link_label: Référence des skills
    code_label: terminal
    bullets:
      - title: Enquêter
        body: "« Regarde les 500 dans checkout-api. » Identifie les services concernés, récupère les requêtes en échec et la période qui les entoure, puis résume la cause."
      - title: Trier
        body: "« Fais une passe d’astreinte. » Passe en revue les issues ouvertes, les patterns de logs et les monitors, puis acquitte, archive ou met en sourdine ce qui relève du bruit."
      - title: Gérer
        body: "« Préviens-moi quand les erreurs du checkout dépassent 50. » Écrit les monitors et les dashboards sous forme de code que vous pouvez garder dans le dépôt."
      - title: Instrumenter
        body: "« Ajoute du tracing à cette app. » Ajoute OpenTelemetry et pointe l’exportateur vers monoscope."
faqs:
  - q: "De quoi Warp a-t-il besoin ?"
    a: 'D’un projet monoscope qui reçoit des données, et d’une clé d’API créée dans Settings → API Keys. La configuration tient en une entrée dans les paramètres MCP de Warp.'
  - q: "En quoi est-ce différent des autres serveurs MCP d’observabilité ?"
    a: 'Un serveur MCP ne peut renvoyer que ce que son outil a conservé. Les outils d’APM échantillonnent généralement les traces et ne stockent pas les bodies de requête ni de réponse, donc l’agent reçoit un message d’erreur et un span. monoscope conserve la requête et la réponse complètes de chaque appel, les vôtres et celles de vos fournisseurs, pour que l’agent puisse citer le payload en échec.'
  - q: "L’agent de Warp peut-il modifier quelque chose via monoscope ?"
    a: "Dans monoscope, oui : monitors, dashboards, statut des issues, équipes et clés d’API ont tous leurs outils. Il ne peut pas atteindre votre code ni votre infrastructure via monoscope. Les permissions de l’agent de Warp décident s’il demande avant chaque appel."
  - q: "Voit-il les bodies de requête ?"
    a: 'Oui, ceux que monoscope a stockés. Les SDK masquent les champs que vous listez avant que quoi que ce soit ne quitte votre application, donc les valeurs masquées n’atteignent jamais monoscope ni votre agent.'
  - q: "Combien ça coûte ?"
    a: "L’offre gratuite couvre 10 000 événements par jour. Cloud coûte 29 $US par mois avec 20 millions d’événements inclus, puis 1 $US par million. Les bodies de requête et de réponse ne sont pas comptés en plus."
  - q: "Est-ce que ça fonctionne avec monoscope auto-hébergé ?"
    a: "Oui. La route MCP est livrée dans le serveur open source sous /api/v1/mcp : pointez l’URL vers votre propre hôte. Pour la CLI et les skills, définissez MONOSCOPE_API_URL."
---
