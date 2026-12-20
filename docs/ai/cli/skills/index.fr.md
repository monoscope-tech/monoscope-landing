---
sourceHash: a72b268b947ec035cb75d5368ac3a60ce32a2ab4
title: "Skills Claude Code"
---

{#Claude-Code-Skills}
# Skills Claude Code

Cinq skills prêts à l’emploi qui transforment des demandes en langage courant en appels de la CLI bien formés. Un [skill](https://docs.claude.com/en/docs/claude-code/skills) est un ensemble nommé d’instructions, avec un accès au shell, que Claude Code charge à la demande : quand votre demande correspond à la description du skill, Claude applique sa marche à suivre.

```=html
<div class="callout">
  <i class="fa-solid fa-lightbulb"></i>
  <p>Les skills sont de <strong>fines surcouches</strong> autour de la CLI <code>monoscope</code> : pas de clé d’API distincte, pas de runtime supplémentaire. Si la CLI fonctionne, les skills fonctionnent. Vous préférez brancher les outils via le réseau ? Utilisez le <a href="/docs/ai/mcp/">serveur MCP</a>.</p>
</div>
```

{#Available-skills}
## Skills disponibles

| Skill | Se déclenche sur | Ce qu’il fait |
|---|---|---|
| **investigate** | « enquête sur les erreurs 500 », « regarde les erreurs de payment-api », « que s’est-il passé à 10:34 ? » | Exécute la chaîne découvrir → chercher → contexte → trier. Utilise `facets` pour trouver les services et les valeurs, `logs search` pour creuser, `events context --summary` pour récupérer la fenêtre autour. |
| **triage** | « fais un tour d’astreinte », « acquitte les issues bruyantes pour X », « vide la file d’alertes » | Passe en revue les issues ouvertes, les patterns de logs et les monitors. Acquitte, archive, met en sourdine ou résout avec la bonne granularité. |
| **manage** | « alerte-moi quand les erreurs de checkout dépassent 50 », « crée un dashboard pour le service payments », « ajoute un widget » | Crée et modifie les monitors et les dashboards as code avec la CLI, pour que vous puissiez les garder sous gestion de versions. |
| **instrument** | « ajoute du tracing à cette application », « envoie mes logs à monoscope », « configure OpenTelemetry » | Ajoute OpenTelemetry à votre application et configure l’exporter pour envoyer les traces, les logs et les métriques à monoscope. |
| **kql-reference** | Chaque fois qu’un autre skill doit écrire du KQL | Référence des opérateurs et fonctions du dialecte KQL de monoscope (aussi sur ce site, sous la forme de la [référence du langage de requête](/docs/dashboard/dashboard-pages/query-language/)). Rarement appelé directement : les autres skills s’en servent pour construire les requêtes. |

Les skills sont open source et se trouvent sur [github.com/monoscope-tech/skills](https://github.com/monoscope-tech/skills).

{#Install}
## Installation

{#Claude-Code}
### Claude Code

```sh
# Add the marketplace once
claude plugin marketplace add monoscope-tech/skills

# Install
claude plugin install monoscope-skills@monoscope-skills
```

Redémarrez Claude Code. Les skills s’activent automatiquement quand c’est pertinent, sans appel explicite.

{#Cursor-Cline-Copilot-and-other-agents}
### Cursor, Cline, Copilot et autres agents

```sh
npx skills add monoscope-tech/skills
```

Cette commande place les fichiers des skills dans le répertoire `.claude/skills/` de votre projet (ou son équivalent), pour que tout outil qui lit ce format les prenne en compte.

{#Prerequisites}
## Prérequis

Les skills supposent que le binaire `monoscope` est dans votre `PATH` et que vous êtes authentifié :

```sh
curl https://monoscopehq.com/install.sh | sh
export MONOSCOPE_API_KEY=<your-api-key>
export MONOSCOPE_PROJECT=<your-project-uuid>
monoscope auth status   # should report authenticated
```

À sa première exécution, un skill lit ces variables d’environnement (ou se rabat sur `~/.config/monoscope/config.yaml` et `~/.config/monoscope/tokens.json`).

{#Usage-examples}
## Exemples d’utilisation

{#Investigate}
### Investigate

```
> Investigate the 500 errors in checkout-api over the last hour.

[Claude runs:]
  monoscope facets resource.service.name --top 5
  monoscope logs search 'attributes.http.response.status_code == 500' \
    --service checkout-api --since 1h --first --id-only
  monoscope events get <id>
  monoscope events context --at <timestamp> --window 5m --summary

[Then summarises:]
  - 47 errors in the last hour, all from checkout-api
  - Started at 10:34 after the deploy at 10:32 (correlated trace IDs span
    payments and inventory)
  - Likely cause: connection pool exhaustion in payments — 3 traces show
    `attributes.db.client.connections.usage` jumping from 12 → 100
```

{#Triage}
### Triage

```
> Do an on-call sweep for the past day.

[Claude runs:]
  monoscope issues list --status open
  monoscope log-patterns list --per-page 30
  monoscope monitors list

[Then bulk-acks the noisy ones, flags the surprising ones for review,
 and produces a summary the team can paste into Slack.]
```

{#Custom-skill}
### Skill personnalisé

Les skills fournis sont un point de départ. Vous pouvez écrire les vôtres : ce sont des fichiers markdown avec une `description` dans le frontmatter, que Claude utilise pour la correspondance. Voir les [exemples de SKILL.md](https://github.com/monoscope-tech/skills/tree/master/skills) pour le format.

{#Pointing-at-a-self-hosted-server}
## Pointer vers un serveur auto-hébergé

Définissez `MONOSCOPE_API_URL` :

```sh
export MONOSCOPE_API_URL=http://monoscope.internal:8080
```

Les skills héritent de l’environnement : les mêmes workflows investigate/triage tournent sans changement sur votre instance privée.

{#See-also}
## Voir aussi

- [Pipelines agentiques](/docs/ai/cli/agentic/) : le contrat de l’enveloppe JSON sur lequel s’appuient les skills.
- [Référence des commandes](/docs/ai/cli/commands/) : chaque commande que les skills peuvent appeler.
- [Serveur MCP](/docs/ai/mcp/) : branchez n’importe quel agent via le réseau plutôt qu’avec une CLI locale.
