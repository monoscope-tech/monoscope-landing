---
sourceHash: 354258e99805fc48f59dc57d325796ae5a491187
title: "IA"
---

{#AI-in-monoscope}
# L’IA dans monoscope

```=html
<p class="text-lg text-textWeak mt-3 max-w-2xl">L’IA de monoscope enquête sur les incidents dans l’application et lance des revues planifiées de votre projet. Les agents de code accèdent aux mêmes données via la CLI, les skills et un serveur MCP hébergé.</p>
```

{#In-the-App}
## Dans l’application

```=html
<div class="surface-chooser surface-chooser--equal not-prose">
  <a href="/docs/ai/ai-sre/">
    <span class="label">Posez une question, obtenez les preuves</span>
    <span class="name">AI SRE</span>
    <span class="when">Posez votre question en langage courant depuis l’application, une issue, Slack ou Discord. L’IA lance des requêtes sur vos logs, traces et métriques, et répond avec les graphiques et les événements derrière chaque affirmation.</span>
    <span class="footer">Lancer une enquête <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
  <a href="/docs/ai/routines/">
    <span class="label">Des revues planifiées</span>
    <span class="name">Routines</span>
    <span class="when">Des revues intégrées, comme les régressions d’erreurs, les baisses de trafic et les passations d’astreinte, ou votre propre prompt. Chacune tourne selon un planning et publie ce qu’elle trouve.</span>
    <span class="footer">Ajouter une routine <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
</div>
```

{#In-Your-Pull-Requests}
## Dans vos pull requests

Les [revues d’impact en production](/docs/ai/impact-reviews/) relient une pull request GitHub à la télémétrie de production des services qui lui sont associés. Les [preuves](/docs/ai/proofs/) enregistrent le comportement sur la merge base et sur le dernier commit de la branche (head), avec les commandes, les interactions dans le navigateur et les lacunes de couverture explicites.

{#In-Your-Coding-Agent}
## Dans votre agent de code

```=html
<div class="surface-chooser surface-chooser--equal not-prose">
  <a href="/docs/ai/cli/">
    <span class="label">Pour les shells, la CI et les agents qui exécutent bash</span>
    <span class="name">CLI et skills</span>
    <span class="when">Un seul binaire statique, avec une sortie en tableau pour les humains et en JSON pour les scripts. Les skills Claude Code (<code>investigate</code>, <code>triage</code>, <code>manage</code>, <code>instrument</code>, <code>kql-reference</code>) utilisent les mêmes commandes.</span>
    <span class="footer">Installer la CLI <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
  <a href="/docs/ai/mcp/">
    <span class="label">Pour tout client MCP</span>
    <span class="name">Serveur MCP</span>
    <span class="when">Un endpoint Model Context Protocol hébergé. Chaque opération REST publique est un outil, plus des outils de workflow comme <code>analyze_issue</code> et <code>search_events_nl</code>. Rien à installer. Il utilise la clé d’API de votre projet.</span>
    <span class="footer">Connecter un client <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
</div>
```

{#CLI-or-MCP}
### CLI ou MCP ?

Utilisez la **CLI** quand l’agent tourne déjà dans un shell : Claude Code, Cline ou un job de CI. Vous obtenez le même binaire pour les humains et les agents, ainsi que les skills pour Claude Code.

Utilisez **MCP** quand le client parle le Model Context Protocol (Claude Desktop, Cursor, l’OpenAI Agents SDK ou votre propre client) et que vous ne voulez pas installer de binaire.

```=html
<div class="callout callout-tip">
  <i class="fa-solid fa-lightbulb"></i>
  <p>La CLI et le serveur MCP utilisent la même clé d’API de projet et le même <a href="/docs/dashboard/dashboard-pages/query-language/">langage de requête</a>. Vous pouvez passer de l’un à l’autre sans modifier vos requêtes.</p>
</div>
```
