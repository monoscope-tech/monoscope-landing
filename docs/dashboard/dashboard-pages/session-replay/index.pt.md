---
sourceHash: 8f7d69c6492b762cfdf99a47a5114fd790dbe70d
title: Session replay e RUM
ogTitle: Session replay e monitoramento de usuários reais
---

{#Session-Replay-and-RUM}
# Session replay e RUM

O Real User Monitoring (RUM) mostra o que os seus usuários veem no navegador: carregamentos de página, web vitals, erros e cliques. O session replay reproduz a sessão de um usuário com o console do navegador ao lado, para que você veja o que o usuário fez antes de um erro.

O RUM e o session replay precisam do [SDK de navegador do monoscope](/docs/sdks/Javascript/browser/). O SDK grava as sessões com o [rrweb](https://github.com/rrweb-io/rrweb) e mascara entradas sensíveis por padrão.

{#RUM-Dashboard}
## Dashboard de RUM

Abra **Real User Monitoring** → **Dashboard** na barra lateral. Use o filtro **Application** no topo para mostrar um app. O dashboard tem quatro abas:

- **Overview**: sessões, erros do navegador, visualizações de página, carregamento de página P75, páginas principais e sessões recentes.
- **Web Vitals**: o P75 de cada Core Web Vital ao longo do tempo e os vitals de cada página.
- **Errors**: volume de erros do navegador, as sessões e os usuários afetados e uma tabela de erros do navegador.
- **Audience**: sessões, usuários identificados e os navegadores e sistemas operacionais que eles usam.

{#Find-a-Session}
## Encontre uma sessão

Abra **Real User Monitoring** → **Sessions**. Isso abre o Explorer com a visualização **Sessions**. Os cards no topo mostram o número de sessões, a proporção de sessões com erros, a duração mediana e P95 e o número de usuários.

Ordene as sessões por **Last seen**, **First seen**, **Duration**, **Errors** ou **Events**. Use uma consulta ou os facets para filtrá-las. Por exemplo, para encontrar as sessões de um usuário:

```kql
attributes.user.email == "ada@example.com"
```

{#Replay-a-Session}
## Reproduza uma sessão

```=html
{% render "docs/components/shot", name: "session-replay", alt: "O player de session replay com a página gravada, uma linha do tempo e o console do navegador" %}
```

Clique em uma sessão para abrir o player. Você também pode abrir um replay a partir de uma [issue](/docs/dashboard/dashboard-pages/issues/) que tenha uma sessão, ou de um evento compartilhado.

- **Next error** (atalho de teclado `N`) pula para o próximo erro e abre o console.
- **Skip idle** pula períodos ociosos de mais de 2 segundos.
- **Playback speed** muda a velocidade de reprodução da sessão.
- O painel do console mostra os erros, avisos e logs da página. Filtre-o por nível.
- **Share moment** copia um link que abre o player no momento atual.

Para ver todos os atalhos de teclado, abra **Keyboard shortcuts** no player.
