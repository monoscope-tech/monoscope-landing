---
sourceHash: 4aca06c2bc20dca77af8ace3c87612f85ac8994a
title: "Traces"
---

{#Traces}
# Traces

Une trace montre une requête pendant qu’elle traverse vos services. Chaque étape est un span. La vue de trace affiche chaque span avec son service, sa durée et ses erreurs, pour que vous voyiez où le temps est passé et quel appel a échoué.

```=html
{% render "docs/components/shot", name: "trace", alt: "Un waterfall de trace avec des spans de plusieurs services et le temps pris par chacun" %}
```

{#Open-a-Trace}
## Ouvrir une trace

- Dans l’[Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/), ouvrez un événement et cliquez sur **View trace**.
- Dans une [issue](/docs/dashboard/dashboard-pages/issues/), descendez jusqu’à la section **Trace**. Elle affiche la trace de l’événement sélectionné.
- Si vous avez un identifiant de trace, cherchez-le dans l’Explorer : `context.trace_id == "8c1ddfa3ea9877c6e79cf00c733dcd21"`.

{#Read-the-Trace}
## Lire la trace

L’en-tête de la trace affiche la plage de temps, le nombre de spans, le nombre de spans en erreur et la durée totale. Sous l’en-tête, **Trace Breakdown** montre la part du temps d’exécution de chaque service.

Quatre vues présentent les mêmes spans de façons différentes :

| Vue | Ce qu’elle affiche |
|---|---|
| **Waterfall** | Chaque span sur un axe temporel, imbriqué sous le span qui l’a appelé. |
| **Timeline** | Un flame graph des spans. Une barre plus large a pris plus de temps. |
| **Services** | Une liste des spans et de leurs services. |
| **Map** | Les services de cette trace et les appels entre eux. |

Si vous zoomez sur une partie de la trace, cliquez sur **Reset Zoom** pour la revoir en entier.

Cliquez sur un span pour voir son détail et ses attributs.

{#Logs-in-a-Trace}
## Logs dans une trace

monoscope relie les logs aux spans par identifiant de trace et identifiant de span. Si votre bibliothèque de logs ajoute le contexte de trace à chaque ligne de log, ces logs s’affichent à côté du span qui les a écrits. Si les logs et les spans ne se relient pas, la [routine](/docs/ai/routines/) **Trace correlation audit** peut trouver les services qui n’envoient pas le contexte de trace.
