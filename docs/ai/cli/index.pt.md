---
sourceHash: 4d3a6105b1b2e00ff26d0accc4cea8b65d461830
title: CLI e agentes
---

{#A-CLI-for-humans-and-agents}
# Uma CLI para pessoas e agentes

```=html
<p class="text-lg text-textWeak mt-3 max-w-2xl">Um binário estático, uma autenticação, um formato JSON. Não importa se quem digitou o comando foi você ou o seu agente: o mesmo <code>monoscope</code> atende sessões de shell, pipelines de CI e qualquer LLM que consiga rodar <code>bash</code>.</p>
```

{#A-real-incident-in-three-commands}
## Um incidente real, em três comandos

```sh
# 1. Which service is on fire?
monoscope facets resource.service.name --top 3

# 2. Get one error to anchor the investigation.
ID=$(monoscope logs search 'severity.text=="error"' \
       --service checkout-api --since 1h --first --id-only)

# 3. Pull the surrounding 5 minutes — every trace, every service touched.
monoscope events context --window 5m --summary \
  --at "$(monoscope events get "$ID" | jq -r '.events[0].timestamp')"
```

Todo comando emite JSON estável, mostra a mensagem de erro real do servidor
(não um 4xx opaco) e alterna automaticamente entre uma tabela colorida
para pessoas e JSON formatado quando o stdout vai para um pipe. O mesmo
binário sustenta asserções de CI como `monoscope metrics query '...' --assert '< 0.01'`.
Force um modo com `--json`, `--yaml` ou `--table`.

{#Three-surfaces-one-product}
## Três interfaces, um produto

```=html
<div class="surface-chooser not-prose">
  <a href="/docs/ai/cli/install/" class="primary">
    <span class="label">Para o seu terminal</span>
    <span class="name">CLI do monoscope</span>
    <span class="when">Um único binário estático para o shell ou o CI. Saída em tabela para pessoas, JSON para pipes. A ferramenta que todo o resto desta página encapsula.</span>
    <span class="footer">Instale a CLI <i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/mcp/" class="alt-a">
    <span class="label">Para qualquer cliente MCP</span>
    <span class="name">Servidor MCP</span>
    <span class="when">Endpoint hospedado, uma ferramenta para cada operação REST, nada para instalar. Conecte qualquer agente pela rede.</span>
  </a>
  <a href="/docs/ai/cli/skills/" class="alt-b">
    <span class="label">Para o Claude Code</span>
    <span class="name">Skills para agentes</span>
    <span class="when"><code>investigate</code>, <code>triage</code> e <code>kql-reference</code> prontas para usar: linguagem natural transformada em chamadas da CLI.</span>
  </a>
</div>
```

```=html
<div class="callout callout-tip">
  <i class="fa-solid fa-bolt"></i>
  <p><code>curl https://monoscopehq.com/install.sh | sh</code> coloca o binário em <code>~/.local/bin</code>. Linux e macOS, x86_64 e arm64.</p>
</div>
```

{#In-this-section}
## Nesta seção

```=html
<nav class="pathway not-prose">
  <a href="/docs/ai/cli/install/">
    <span class="step">01</span>
    <span>
      <span class="title">Instalação e autenticação</span>
      <span class="desc">Instalação em uma linha, login pelo navegador ou por token, variáveis de ambiente, autocompletar do shell.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/commands/">
    <span class="step">02</span>
    <span>
      <span class="title">Referência de comandos</span>
      <span class="desc">Logs, traces, métricas, serviços, monitores e dashboards: o tour completo dos comandos, com exemplos para copiar e colar.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/agentic/">
    <span class="step">03</span>
    <span>
      <span class="title">Pipelines agênticos</span>
      <span class="desc">O contrato dos envelopes JSON, a cadeia descobrir → buscar → contexto → triagem e os prefixos de erro que um agente pode usar para tentar de novo, refinar ou escalar.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
  <a href="/docs/ai/cli/skills/">
    <span class="step">04</span>
    <span>
      <span class="title">Skills para o Claude Code</span>
      <span class="desc">Instale as skills prontas, veja o que cada uma faz e escreva as suas.</span>
    </span>
    <span class="arrow"><i class="fa-solid fa-arrow-right"></i></span>
  </a>
</nav>
```
