---
sourceHash: 8f76848dc36fd61a5beaf2f460b2899841f32f55
title: Captura de dados e identidade
ogTitle: Capture payloads, mascare campos e identifique usuários
---

{#Data-Capture-and-Identity}
# Captura de dados e identidade

O OpenTelemetry fornece os traces, logs e métricas que o monoscope recebe. Os SDKs de framework adicionam o contexto da requisição, a captura opcional de payloads e helpers para reportar erros. Configure esses recursos antes de enviar tráfego de produção.

{#Choose-the-Data-You-Need}
## Escolha os dados de que você precisa

| Dado | De onde vem | O que configurar |
|---|---|---|
| Tempo, método e status HTTP | Instrumentação HTTP | Inicialize o OpenTelemetry antes das bibliotecas da aplicação. |
| Bodies de requisição e resposta | SDK de framework do monoscope | Ative a captura de body explicitamente e depois mascare os campos sensíveis. |
| Payloads HTTP de saída | A integração do SDK com o cliente HTTP | Configure o wrapper de cliente suportado e as opções de mascaramento dele. |
| Usuário e tenant | Sua camada de autenticação | Chame os helpers de identidade dentro da requisição ativa. |
| Correlação de sessões do navegador | SDK de navegador e propagação no backend | Preserve o W3C baggage e o contexto de trace entre os serviços. |
| Spans de workers e jobs agendados | Instrumentação da fila ou o seu tracer | Cubra cada ponto de entrada que não seja HTTP. |
| Logs e métricas da aplicação | Providers do OpenTelemetry específicos de cada sinal | Configure os exporters deles, além do exporter de traces. |

A captura de body vem desativada por padrão nos SDKs atuais de Node.js, Python, Go, PHP, Java e .NET. O Plug legado do Phoenix captura os bodies e usa um caminho de ingestão separado. Leia o [guia dele](/docs/sdks/elixir/phoenix/) antes de ativá-lo. Os nomes exatos das configurações e os clientes suportados variam por framework. Consulte o [guia do framework](/docs/sdks/) para ver as opções.

{#Enable-Body-Capture-and-Redaction-Together}
## Ative a captura de body e o mascaramento juntos

No Express, crie o cliente depois da configuração do OpenTelemetry e antes de registrar as rotas:

```ts
import { Monoscope } from "@monoscopetech/express";

const monoscopeClient = Monoscope.NewClient({
  captureRequestBody: true,
  captureResponseBody: true,
  redactHeaders: ["x-api-key"],
  redactRequestBody: ["$.password", "$.payment.card_number"],
  redactResponseBody: ["$.access_token"],
});

app.use(monoscopeClient.middleware);
```

Este trecho pressupõe um `app` do Express já existente, um body parser e o SDK do OpenTelemetry inicializado. Veja a [configuração completa do Express](/docs/sdks/nodejs/expressjs/).

Nessas opções, os caminhos de body são JSONPaths. Cada caminho precisa corresponder ao formato real do seu JSON. Use uma requisição sintética para confirmar que o mascaramento funciona antes de ativar a captura para o tráfego real.

Os padrões de headers dependem da versão do pacote instalado. Configure `authorization`, `cookie`, `set-cookie`, `proxy-authorization` e as chaves da aplicação explicitamente ao atualizar ou ao usar um pacote mais antigo. Os pacotes publicados Java `2.0.9` e Phoenix `0.1.2` não têm alguns padrões presentes no código mais recente dos repositórios. Consulte os guias desses frameworks para ver o comportamento de cada versão.

O mascaramento de headers não remove o mesmo valor de uma URL, de um parâmetro de query, de uma mensagem de log ou de outro atributo de span. Configure cada caminho de captura que possa conter dados sensíveis.

{#Identify-Users-and-Tenants}
## Identifique usuários e tenants

Chame os helpers depois da autenticação, enquanto o span do middleware da requisição estiver ativo. Use IDs estáveis da aplicação.

{#Nodejs}
### Node.js

```ts
import { setUser, setTenant } from "@monoscopetech/express";

// Inside an authenticated request handler:
setUser({ id: user.id, email: user.email, name: user.name });
setTenant({ id: organization.id, name: organization.name });
```

{#Python}
### Python

```python
from monoscope_fastapi import set_user, set_tenant

# Inside an authenticated request handler:
set_user({"id": user.id, "email": user.email, "name": user.name})
set_tenant({"id": organization.id, "name": organization.name})
```

Estes trechos usam os objetos `user` e `organization` da sua aplicação. Só os IDs bastam se você não quiser enviar nomes ou e-mails.

Os helpers gravam estes atributos de span:

| Valor do helper | Campo de query |
|---|---|
| ID do usuário | `attributes.user.id` |
| E-mail do usuário | `attributes.user.email` |
| Nome do usuário | `attributes.user.full_name` |
| ID do tenant | `attributes.tenant.id` |
| Nome do tenant | `attributes.tenant.name` |

Chamadas feitas fora do escopo de requisição do middleware não anexam identidade. Atributos no span da requisição não são copiados automaticamente para cada span filho ou log.

Encontre as requisições de um tenant com:

```kql
attributes.tenant.id == "acme"
```

Em trabalhos em segundo plano, anexe explicitamente os atributos de identidade necessários ao span do worker. Preserve o contexto de trace pela integração da fila para conseguir acompanhar a requisição até o worker.

{#Correlate-Sessions-Across-Browser-and-Backend}
## Correlacione sessões entre navegador e backend

O SDK de navegador envia a identidade da sessão no W3C baggage. Os middlewares de backend suportados leem `session.id` do contexto de baggage ativo e o anexam ao span da requisição.

Para usar o seu próprio identificador de sessão do servidor, chame `setSession(id)` no Node.js ou `set_session(id)` no Python dentro do escopo da requisição. O valor aparece como `attributes.session.id` nas queries.

Um identificador de sessão liga eventos entre si. O replay do navegador também exige a [configuração de replay do SDK de navegador](/docs/sdks/Javascript/browser/). Definir apenas um ID de sessão no backend não cria uma gravação.

Em requisições cross-origin, libere os headers de propagação de trace exigidos pela sua instrumentação de navegador e pela sua política de CORS. Confirme que os proxies preservam `traceparent` e `baggage`. Use apenas destinos aprovados para a propagação no navegador.

{#Verify-the-Result}
## Verifique o resultado

1. Envie uma requisição sintética autenticada com usuário, tenant e payload conhecidos.
2. Abra a requisição no **Explorer**.
3. Inspecione **Attributes**, **Headers**, **Req Body** e **Res Body**.
4. Confirme que os campos de identidade esperados estão presentes.
5. Confirme que os headers e campos JSON sensíveis estão mascarados.
6. Abra **View trace** para inspecionar as chamadas de saída e os spans de workers.

Se faltarem dados, use a [solução de problemas de integração](/docs/sdks/troubleshooting/). Para exemplos de investigação, veja o [livro de receitas de queries](/docs/dashboard/dashboard-pages/query-cookbook/).
