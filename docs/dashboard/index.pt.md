---
sourceHash: 08d29030e08620fa3fa015236ffb4ad785e352c9
title: Guia do produto
ogTitle: Guia do produto monoscope
pages:
  - title: Explorer
    description: Busque logs, spans e requisições completas. Live tail.
  - title: Traces
    description: Siga uma requisição por todos os serviços.
  - title: Issues
    description: Erros, mudanças de API e alertas, agrupados e triados.
  - title: Dashboards
    description: Dashboards prontos, templates e dashboards em YAML.
  - title: Monitores
    description: Alertas por consulta, sondagens de uptime, monitores de cron e páginas de status.
  - title: Métricas e mapa de serviços
    description: Todas as métricas que você envia e como os seus serviços se conectam.
  - title: Session replay e RUM
    description: Web vitals, erros do navegador e reprodução de sessões.
  - title: LLM e agentes
    description: Conversas, transcrições, custo dos modelos, temas e sinais personalizados.
  - title: Catálogo de APIs
    description: Cada endpoint que você expõe e chama, com documentação OpenAPI aprendida.
  - title: Infraestrutura
    description: Hosts, containers, imagens e Kubernetes.
  - title: Revisões de impacto em produção
    description: Revise o código alterado com evidências de produção e provas gravadas.
  - title: Livro de receitas de consultas
    description: Receitas para erros, latência, usuários, payloads e proporções de métricas.
  - title: Linguagem de consulta
    description: Operadores, agregações e funções de métricas.
settings:
  - title: Projeto
    description: Nome, fuso horário e configurações de alertas.
  - title: API keys
    description: Crie e revogue as chaves que os seus SDKs usam.
  - title: Time
    description: Membros, papéis e times que recebem alertas.
  - title: Integrações
    description: E-mail, Slack, Discord, WhatsApp e PagerDuty.
  - title: Prometheus
    description: Faça scrape de métricas dos seus endpoints /metrics.
  - title: Armazenamento
    description: Mantenha todos os dados do projeto no seu próprio bucket S3.
---

{#Product-Guide}
# Guia do produto

Estes guias descrevem cada página do app do monoscope: o que ela mostra e como usá-la. Para enviar dados ao monoscope primeiro, veja [Primeiros passos](/docs/onboarding/). Para trabalhar com o monoscope a partir de um terminal ou de um agente de código, veja [IA](/docs/ai/).

{#Pages}
## Páginas

```=html
<div class="docs-grid not-prose">
{% for page in this.frontmatter.pages %}
  <a href="{{ page.slug }}" class="docs-grid__cell">
    <p><i class="fa-solid fa-{{ page.icon }}" aria-hidden="true"></i><strong>{{ page.title }}</strong></p>
    <span>{{ page.description }}</span>
  </a>
{% endfor %}
</div>
```

{#Settings}
## Configurações

```=html
<div class="docs-grid not-prose">
{% for page in this.frontmatter.settings %}
  <a href="{{ page.slug }}" class="docs-grid__cell">
    <p><i class="fa-solid fa-{{ page.icon }}" aria-hidden="true"></i><strong>{{ page.title }}</strong></p>
    <span>{{ page.description }}</span>
  </a>
{% endfor %}
</div>
```
