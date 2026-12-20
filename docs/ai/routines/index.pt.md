---
sourceHash: 1b302e0e094c751cb39ae9d4d7886be860906c4a
title: Rotinas
ogTitle: Rotinas - Revisões agendadas do seu projeto pela IA
---

{#Routines}
# Rotinas

Uma rotina é uma revisão feita pela IA que roda em um agendamento. Ela verifica o seu projeto em busca de um tipo de problema, como erros que voltaram ou serviços que pararam de enviar dados, e publica o que encontra. As rotinas são somente leitura por padrão. Abra a visão **Agents** na barra lateral e clique em **Routines**.

```=html
{% render "docs/components/shot", name: "routines", alt: "A página de rotinas com as rotinas instaladas, as execuções recentes e o catálogo de rotinas prontas" %}
```

{#Reports-and-Review-Workflows}
## Relatórios e fluxos de revisão

Os relatórios semanais e diários agora rodam como rotinas de IA. A antiga URL de Reports abre Routines. Use **Daily operations briefing** ou **Weekly reliability review** para resumos agendados e depois leia os resultados em **Recent runs**.

As revisões de pull requests usam a rotina **Production impact review** e gatilhos específicos de cada repositório. Veja [Revisões de impacto em produção](/docs/ai/impact-reviews/) para a configuração e [Provas](/docs/ai/proofs/) para comparações gravadas.

{#Add-a-Built-in-Routine}
## Adicione uma rotina pronta

O catálogo **Built-in routines** tem rotinas prontas em seis categorias. Cada uma mostra o agendamento, o prompt e os dados que usa. Clique em **Add routine** para instalar uma.

| Categoria | Rotina | Agendamento padrão |
|---|---|---|
| Confiabilidade | Daily operations briefing | Dias úteis às 09:00 |
| | Weekly reliability review | Segundas às 09:00 |
| | Error regression radar | A cada hora |
| | Slow endpoint watch | A cada hora |
| | Traffic drop watch | A cada 30 minutos |
| | Dependency degradation digest | A cada hora |
| | Weekly SLO review | Segundas às 09:30 |
| Qualidade da telemetria | Telemetry gap detector | A cada hora |
| | Telemetry quality check | Diariamente às 10:00 |
| | Trace correlation audit | Segundas às 10:00 |
| Entrega | New service and endpoint digest | Diariamente às 10:00 |
| | Deployment regression review | Diariamente às 14:00 |
| Incidentes | On-call handoff | Dias úteis às 17:00 |
| | Incident follow-up ledger | Diariamente às 11:00 |
| | Alert quality review | Segundas às 11:00 |
| Custo | Noisy log sources | Diariamente às 12:00 |
| | Telemetry cost watch | Diariamente às 13:00 |
| Segurança | Authentication failure digest | A cada hora |

Os horários seguem o fuso horário do projeto. Para mudá-lo, veja [Configurações do projeto](/docs/dashboard/settings-pages/project-settings/).

Algumas rotinas publicam um relatório a cada execução (**Then posts a report every run**). Outras só publicam quando encontram algo (**Then reports only when it finds something**), então uma hora tranquila não gera ruído.

{#Create-a-Custom-Routine}
## Crie uma rotina personalizada

1. Na visão **Agents**, clique em **New routine**.
2. Escreva o prompt. Diga o que verificar e o que reportar, por exemplo `Find checkout requests that took more than 2 seconds in the last hour, grouped by endpoint.`
3. Em **Run every**, selecione uma hora, um dia ou uma semana, ou defina um **Custom schedule**.
4. Clique em **Save routine**.

Você também pode transformar uma conversa em rotina. Clique em **Schedule** no topo da conversa ou selecione **Make daily routine**.

{#Manage-Routines}
## Gerencie as rotinas

As rotinas instaladas aparecem no topo da página **Routines**, com o agendamento e o status.

- **Pause** interrompe o agendamento. **Resume** o retoma.
- **Send results to Slack** publica cada resultado no Slack. Conecte o Slack antes na página [Integrações](/docs/dashboard/settings-pages/integrations/).
- **Delete** remove a rotina.

**Recent runs** lista cada execução com o status (**Succeeded**, **Failed** ou **Timed out**) e o horário. Clique em uma execução para ler o resultado. O uso da IA é medido e cobrado pela tarifa do seu projeto.
