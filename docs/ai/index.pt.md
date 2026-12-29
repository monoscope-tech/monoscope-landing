---
sourceHash: 354258e99805fc48f59dc57d325796ae5a491187
title: IA
---

{#AI-in-monoscope}
# IA no monoscope

```=html
<p class="text-lg text-textWeak mt-3 max-w-2xl">A IA do monoscope investiga incidentes dentro do app e roda revisões agendadas do seu projeto. Os agentes de código acessam os mesmos dados pela CLI, pelas skills e por um servidor MCP hospedado.</p>
```

{#In-the-App}
## No app

```=html
<div class="surface-chooser surface-chooser--equal not-prose">
  <a href="/docs/ai/ai-sre/">
    <span class="label">Faça uma pergunta, receba as evidências</span>
    <span class="name">AI SRE</span>
    <span class="when">Pergunte em linguagem natural no app, em uma issue, no Slack ou no Discord. A IA roda consultas nos seus logs, traces e métricas e responde com os gráficos e eventos por trás de cada afirmação.</span>
    <span class="footer">Inicie uma investigação <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
  <a href="/docs/ai/routines/">
    <span class="label">Revisões agendadas</span>
    <span class="name">Rotinas</span>
    <span class="when">Revisões prontas, como regressões de erros, quedas de tráfego e passagens de plantão, ou o seu próprio prompt. Cada uma roda de forma agendada e publica o que encontra.</span>
    <span class="footer">Adicione uma rotina <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
</div>
```

{#In-Your-Pull-Requests}
## Nos seus pull requests

As [revisões de impacto em produção](/docs/ai/impact-reviews/) ligam um pull request do GitHub à telemetria de produção dos serviços mapeados. As [provas](/docs/ai/proofs/) registram o comportamento na base do merge e no head, com comandos, interações no navegador e lacunas de cobertura explícitas.

{#In-Your-Coding-Agent}
## No seu agente de código

```=html
<div class="surface-chooser surface-chooser--equal not-prose">
  <a href="/docs/ai/cli/">
    <span class="label">Para shells, CI e agentes que rodam bash</span>
    <span class="name">CLI e skills</span>
    <span class="when">Um binário estático com saída em tabela para pessoas e JSON para scripts. As skills para o Claude Code (<code>investigate</code>, <code>triage</code>, <code>manage</code>, <code>instrument</code>, <code>kql-reference</code>) usam os mesmos comandos.</span>
    <span class="footer">Instale a CLI <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
  <a href="/docs/ai/mcp/">
    <span class="label">Para qualquer cliente MCP</span>
    <span class="name">Servidor MCP</span>
    <span class="when">Um endpoint hospedado do Model Context Protocol. Cada operação REST pública é uma ferramenta, além de ferramentas de fluxo como <code>analyze_issue</code> e <code>search_events_nl</code>. Nada para instalar. Ele usa a API key do seu projeto.</span>
    <span class="footer">Conecte um cliente <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
  </a>
</div>
```

{#CLI-or-MCP}
### CLI ou MCP?

Use a **CLI** quando o agente já roda em um shell: Claude Code, Cline ou um job de CI. Você usa o mesmo binário para pessoas e agentes, além das skills para o Claude Code.

Use o **MCP** quando o cliente fala o Model Context Protocol (Claude Desktop, Cursor, o OpenAI Agents SDK ou o seu próprio cliente) e você não quer instalar um binário.

```=html
<div class="callout callout-tip">
  <i class="fa-solid fa-lightbulb"></i>
  <p>A CLI e o servidor MCP usam a mesma API key do projeto e a mesma <a href="/docs/dashboard/dashboard-pages/query-language/">linguagem de consulta</a>. Você pode alternar entre eles sem mudar as suas consultas.</p>
</div>
```
