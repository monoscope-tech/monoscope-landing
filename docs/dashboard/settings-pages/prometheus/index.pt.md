---
sourceHash: e4b8a4f61507290fd6c520f10489d81c8b36b506
title: Prometheus
ogTitle: Faça scrape de endpoints do Prometheus
---

{#Prometheus}
# Prometheus

O monoscope pode fazer scrape dos seus endpoints `/metrics` do Prometheus em um agendamento, sem nenhum collector para rodar. As métricas aparecem no [explorador de métricas](/docs/dashboard/dashboard-pages/metrics/) e podem ser usadas em dashboards e monitores. Abra **Settings** → **Prometheus**. Um editor do projeto pode configurar os alvos do Prometheus.

{#Add-a-Scrape-Target}
## Adicione um alvo de scrape

1. Clique em **Add scrape target**.
2. Informe um nome e a **Metrics URL**, por exemplo `http://service:9090/metrics`. A URL precisa estar acessível a partir do monoscope e retornar o formato de exposição em texto do Prometheus.
3. Selecione o **Scrape interval**: 1 minuto, 5 minutos, 15 minutos ou 1 hora.
4. Se o endpoint exigir autenticação, informe o **Authorization header**. O monoscope o envia em cada scrape.
5. Opcional: adicione **Static labels**, por exemplo `env=prod, team=core`. O monoscope os adiciona a todas as métricas deste alvo.
6. Clique em **Test connection** para fazer scrape do endpoint uma vez.
7. Salve o alvo.

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Se o seu endpoint está em uma rede privada que o monoscope não consegue acessar, rode o OpenTelemetry Collector com um receiver do Prometheus. Veja os <a href="/docs/sdks/infrastructure/">guias de infraestrutura</a>.</p>
</div>
```
