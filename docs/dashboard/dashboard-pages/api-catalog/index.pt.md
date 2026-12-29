---
sourceHash: aacce861ee504f0097e4ededc953741215467ab2
title: Catálogo de APIs
ogTitle: Catálogo de APIs - Cada endpoint que você expõe e chama
---

{#API-Catalog}
# Catálogo de APIs

O catálogo de APIs lista cada host de API que os seus serviços expõem ou chamam, e cada endpoint de cada host. O monoscope o monta a partir do seu tráfego, então novos endpoints aparecem sem nenhuma configuração. Abra **API Catalog** na barra lateral.

```=html
{% render "docs/components/shot", name: "api-catalog", alt: "O catálogo de APIs com cada host, os eventos dele nas últimas 24 horas e um gráfico de atividade" %}
```

{#Incoming-and-Outgoing}
## De entrada e de saída

- **Incoming** lista os hosts que os seus serviços expõem, como a sua API pública.
- **Outgoing** lista os hosts que os seus serviços chamam, como um provedor de pagamentos ou outro serviço interno.

As APIs de saída costumam ser onde uma queda começa. Um fornecedor muda um campo da resposta ou fica lento, e o seu serviço falha. O catálogo mostra essas chamadas ao lado dos seus próprios endpoints, com a requisição e a resposta completas de cada chamada no [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/).

Para cada host, a lista mostra os eventos das últimas 24 horas, quando o host foi visto pela última vez e um gráfico de atividade. Ordene a lista por **Most Active**, **Most recently accessed** ou **Alphabetical**. Use **Logs** para abrir os eventos do host no Explorer.

{#Endpoints}
## Endpoints

Clique em um host para ver os endpoints dele. Cada endpoint mostra o método, o caminho, a contagem de requisições e a atividade. O monoscope troca IDs nos caminhos por parâmetros, então `/users/42` e `/users/43` contam como um único endpoint: `/users/{param}`.

Para esconder um endpoint que você não usa mais, selecione-o e clique em **Archive**. Os endpoints arquivados ficam na aba **Archived**, onde você pode usar **Unarchive**.

Quando o monoscope vê um novo endpoint, ou um campo adicionado, removido ou alterado em uma requisição ou resposta, ele abre uma [issue](/docs/dashboard/dashboard-pages/issues/) do tipo **API changes**.

{#Learned-API-Docs}
## Documentação de API aprendida

Clique em **API docs** em um host para ver o documento OpenAPI 3.1 que o monoscope aprendeu com o tráfego. Ele mostra cada endpoint com os parâmetros e o schema dos bodies de requisição e resposta.

- **Try it out** envia uma requisição ao endpoint a partir do navegador.
- **Download openapi.yaml** baixa o documento. Você pode importá-lo no Postman, gerar um cliente a partir dele ou fazer commit dele no seu repositório.
