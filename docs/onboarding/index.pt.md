---
sourceHash: ed66d168938667115a08a7922010beef0727b5ad
title: Primeiros passos
ogTitle: Comece a usar o monoscope
---

{#Get-Started}
# Primeiros passos

Envie os seus primeiros logs, traces e requisições para o monoscope em cerca de cinco minutos. Você cria uma conta, pega uma API key e conecta a sua aplicação. O plano gratuito inclui 10.000 eventos por dia e não pede cartão de crédito.

```=html
<aside class="not-prose my-8 rounded-xl border border-strokeBrand-weak bg-fillBrand-weak/40 p-6 md:p-8" aria-labelledby="two-ways-heading">
  <p class="text-xs uppercase tracking-[0.18em] font-medium text-fillBrand-strong mb-1">Duas formas de começar</p>
  <h2 id="two-ways-heading" class="text-xl md:text-2xl font-semibold tracking-tight text-textStrong m-0">Deixe o seu agente de código fazer isso, ou defina quatro variáveis à mão</h2>
  <div class="grid md:grid-cols-2 gap-4 mt-6">
    <a href="#connect-your-application" class="block rounded-lg border border-strokeWeak bg-bgBase p-5 hover:border-strokeBrand-weak">
      <p class="m-0 text-textStrong font-medium"><i class="fa-solid fa-bolt mr-1.5 text-fillBrand-strong"></i>Com o seu agente de código</p>
      <p class="m-0 mt-1.5 text-sm text-textWeak">O Claude Code, o Cursor, o Codex ou o Cline adiciona o OpenTelemetry ao seu projeto e confere se todas as rotas estão reportando. Cerca de dois minutos.</p>
    </a>
    <a href="#connect-your-application" class="block rounded-lg border border-strokeWeak bg-bgBase p-5 hover:border-strokeBrand-weak">
      <p class="m-0 text-textStrong font-medium"><i class="fa-solid fa-code mr-1.5 text-fillBrand-strong"></i>À mão, em qualquer linguagem</p>
      <p class="m-0 mt-1.5 text-sm text-textWeak">Aponte qualquer SDK ou collector do OpenTelemetry para o monoscope com quatro variáveis de ambiente. Os nossos SDKs também capturam os bodies de requisição e resposta.</p>
    </a>
  </div>
</aside>
```

{#Before-You-Start}
## Antes de começar

- Uma aplicação, serviço ou servidor que você possa alterar e reiniciar.
- Para o caminho com agente de código: Claude Code, Cursor, Codex, Cline ou outro agente que suporte skills.
- Para a CLI: macOS ou Linux.

{#create-an-account}
## 1. Crie uma conta

1. Acesse [app.monoscope.tech](https://app.monoscope.tech/login?screen_hint=signup&utm_source=docs_onboarding).
2. Cadastre-se com Google, GitHub ou um endereço de e-mail e senha.

O monoscope cria o seu primeiro projeto e abre a configuração do projeto.

{#set-up-your-project}
## 2. Configure o seu projeto

A configuração tem cinco passos curtos. Você pode mudar todas as respostas depois em **Settings**.

1. **About you.** Informe o seu nome, a sua empresa e o tamanho do seu time.
2. **Configure your project.** Selecione onde o monoscope armazena os seus dados (EUA, UE ou Ásia). Depois selecione os recursos que você pretende usar.
3. **Notifications.** Conecte o Slack ou o Discord, ou informe endereços de e-mail e um número de telefone para os alertas. Você também pode convidar membros do time neste passo. Este passo é opcional.
4. **Instrument your apps or servers.** Este passo mostra a sua API key e guias de configuração para cada stack. Deixe esta página aberta para o [passo 4](#connect-your-application).
5. **Pick a plan.** Selecione o plano gratuito ou um plano pago.

{#get-your-api-key}
## 3. Pegue a sua API key

Todo projeto recebe uma API key quando é criado. A configuração mostra essa chave no passo 4. Para vê-la depois, ou para criar mais chaves, abra **Settings > API Keys**.

```=html
{% render "docs/components/shot", name: "settings-api-keys", alt: "A página API Keys nas configurações do monoscope, com uma lista de chaves e a data de criação de cada uma" %}
```

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p>Use uma API key diferente para cada ambiente, por exemplo desenvolvimento, staging e produção. Assim você pode desativar uma chave sem afetar as outras.</p>
</div>
```

{#connect-your-application}
## 4. Conecte a sua aplicação

Escolha um dos dois caminhos.

```=html
<section class="tab-group" data-tab-group="connect">
  <button class="tab-button" data-tab="connect-agent">Com o seu agente de código</button>
  <button class="tab-button" data-tab="connect-hand">À mão</button>
  <div id="connect-agent" class="tab-content">
```

Instale as skills do monoscope para o seu agente:

```sh
# Claude Code
claude plugin marketplace add monoscope-tech/skills
claude plugin install monoscope-skills@monoscope-skills

# Cursor, Codex, Cline and other agents
npx skills add monoscope-tech/skills
```

Instale a CLI do monoscope e faça login. O login abre o seu navegador:

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
```

Peça ao seu agente para instrumentar o projeto. No Claude Code, rode:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

A skill adiciona o SDK do OpenTelemetry para a sua linguagem. Ela cobre HTTP, SQL, filas e jobs em segundo plano. Depois, usa a CLI para confirmar que os eventos estão chegando.

```=html
  </div>
  <div id="connect-hand" class="tab-content">
```

Defina estas quatro variáveis de ambiente na sua aplicação. Troque `YOUR_API_KEY` pela chave do passo 3:

```ini
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
OTEL_SERVICE_NAME="orders-service"
OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
```

Instale e inicialize o SDK do OpenTelemetry e o exporter OTLP para a sua linguagem. As variáveis de ambiente configuram essa instalação. Elas não instalam a instrumentação nem criam exporters. Para capturar os bodies de requisição e resposta, adicione o SDK do monoscope para o seu framework. Cada guia mostra a configuração completa:

- [Node.js](/docs/sdks/nodejs/): Express, Fastify, NestJS, Next.js, AdonisJS
- [Python](/docs/sdks/python/): Django, FastAPI, Flask, Pyramid
- [Go](/docs/sdks/golang/): Gin, Echo, Chi, Fiber, Gorilla Mux, net/http
- [PHP](/docs/sdks/php/): Laravel, Symfony, Slim
- [Java](/docs/sdks/java/), [.NET](/docs/sdks/dotnet/), [Elixir](/docs/sdks/elixir/)
- Apps de [navegador](/docs/sdks/Javascript/) e [Flutter](/docs/sdks/flutter/)
- [Infraestrutura](/docs/sdks/infrastructure/) e [bancos de dados](/docs/sdks/databases/)
- [Qualquer outra linguagem](/docs/sdks/opentelemetry/), com OpenTelemetry

```=html
  </div>
</section>
```

{#check-that-events-arrive}
## 5. Confira se os eventos chegam

Envie um evento de teste com a CLI. Se você não instalou a CLI no passo 4, instale-a e faça login primeiro:

```sh
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
monoscope send-event -m "Hello from monoscope"
```

Abra o **Explorer** no monoscope e busque `"Hello from monoscope"`. O evento aparece em poucos segundos. Depois, envie algumas requisições para a sua aplicação. Os logs, traces e requisições dela aparecem no mesmo lugar.

```=html
{% render "docs/components/shot", name: "log-explorer", alt: "O Explorer no monoscope, com um gráfico de eventos ao longo do tempo acima de uma lista de logs e spans" %}
```

Para testar o pipeline com mais dados, envie traces sintéticos:

```sh
monoscope telemetrygen --kind=trace --rate=5 --count=50 --service=my-service
```

{class="docs-table overflow-x-auto"}
:::
| Comando | Opção | O que faz |
|---|---|---|
| `send-event` | `-m TEXT` | Mensagem. Use mais de uma vez para enviar uma mensagem de várias linhas. |
| | `--kind log\|trace\|error` | Tipo de evento. O padrão é `log`. |
| | `--level debug\|info\|warn\|error` | Severidade. O padrão é `info`. |
| | `--service NAME` | Nome do serviço. O padrão é `monoscope-cli`. |
| | `-t KEY:VALUE`, `-e KEY:VALUE` | Tag e atributos extras. Você pode usar cada um mais de uma vez. |
| | `-r KEY:VALUE` | Atributo de recurso, por exemplo `service.version:1.2.0`. |
| `telemetrygen` | `--kind trace\|log\|metric` | Tipo de telemetria. O padrão é `trace`. |
| | `--rate N` | Eventos por segundo. O padrão é `1`. |
| | `--count N` | Total de eventos. Sem essa opção, o comando roda até você pará-lo. |
| | `--service NAME` | Nome do serviço. O padrão é `telemetrygen`. |
:::

Se nenhum evento chegar depois de um minuto:

1. Confirme que `OTEL_RESOURCE_ATTRIBUTES` contém a sua API key, sem espaços.
2. Confirme que a sua rede permite tráfego de saída para `otel.monoscopehq.com` na porta 443 (HTTPS, tanto para gRPC quanto para HTTP).
3. Rode `monoscope auth status` para ver para qual projeto a CLI envia.

Se o evento da CLI chegar, mas os eventos da aplicação não, inspecione a configuração da aplicação separadamente. Veja [solução de problemas de integração](/docs/sdks/troubleshooting/) e [captura de dados e identidade](/docs/sdks/data-capture/).

{#Next-Steps}
## Próximos passos

```=html
<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 not-prose">
  <a href="/docs/dashboard/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-chart-line"></i><span class="text-2xl">Conheça o app</span></p>
    <span>Explorer, issues, monitores, dashboards e o catálogo de APIs.</span>
  </a>
  <a href="/docs/ai/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-terminal"></i><span class="text-2xl">CLI, skills e MCP</span></p>
    <span>Investigue a produção a partir do seu terminal, do seu agente de código ou de qualquer cliente MCP.</span>
  </a>
  <a href="/docs/sdks/" class="docs-card rounded-lg">
    <p><i class="fa-solid fa-code"></i><span class="text-2xl">Guias de SDK</span></p>
    <span>Capture os bodies de requisição e resposta, mascare campos e reporte erros.</span>
  </a>
</div>
```

Precisa de ajuda com a configuração? [Escreva para a gente](mailto:hello@monoscope.tech) e ajudamos você a conectar a sua stack.
