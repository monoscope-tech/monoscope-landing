---
sourceHash: bcd137b61691d54b9fc6d7c9d1cefea776220a0a
title: "FAQ"
faqs:
  - q: "Quels langages et frameworks sont pris en charge ?"
    a: "monoscope reçoit des données OpenTelemetry : tout langage doté d’un SDK OpenTelemetry peut envoyer des logs, des traces et des métriques. Nous avons des guides pour Node.js, Python, Go, Java, PHP, .NET, Elixir, Flutter et le navigateur, ainsi que pour Docker, Kubernetes et les hôtes Linux. Voir les <a href=\"/docs/sdks/\">guides des SDK</a>. Si votre stack manque, écrivez à <a href=\"mailto:hello@monoscope.tech\">hello@monoscope.tech</a>."
  - q: "Puis-je garder mes données dans ma propre infrastructure ?"
    a: "Oui, de deux façons. Sur monoscope Cloud, vous pouvez connecter votre propre bucket S3 : monoscope y stocke toutes les données du projet, dans des fichiers ouverts Delta Lake et Parquet. Voir <a href=\"/docs/dashboard/settings-pages/s3-storage/\">Stockage</a>. Vous pouvez aussi auto-héberger monoscope. Il est open source sous licence AGPL-3.0. Voir le <a href=\"https://github.com/monoscope-tech/monoscope\" target=\"_blank\" rel=\"noopener noreferrer\">dépôt GitHub</a>."
  - q: "Les bodies de requête et de réponse coûtent-ils plus cher ?"
    a: "Non. Les bodies de requête et de réponse n’augmentent pas le prix. Voir les <a href=\"/pricing/\">tarifs</a>."
  - q: "Existe-t-il une offre gratuite ?"
    a: "Oui. L’offre gratuite inclut 10 000 événements par jour. L’offre Cloud coûte 29 $US par mois avec 20 millions d’événements inclus, puis 1 $US par million supplémentaire. Voir les <a href=\"/pricing/\">tarifs</a>."
  - q: "monoscope va-t-il ralentir mon application ?"
    a: "Les SDK OpenTelemetry envoient les données par lots en arrière-plan : ils n’attendent pas monoscope pour répondre à une requête. Le coût est faible, mais pas nul. Mesurez-le sur votre propre service si la latence est critique."
  - q: "Comment tenir les données sensibles à l’écart de monoscope ?"
    a: "Supprimez ou masquez les champs sensibles dans votre application ou dans l’OpenTelemetry Collector avant que les données quittent vos serveurs. Plusieurs SDK proposent des options pour masquer les en-têtes et les champs des bodies. Voir le guide de votre <a href=\"/docs/sdks/\">SDK</a>. Pour que les noms et e-mails des utilisateurs n’apparaissent pas dans les alertes Slack, désactivez <b>Include affected user identity in alerts</b> sur la page <a href=\"/docs/dashboard/settings-pages/integrations/\">Integrations</a>."
  - q: "Où mes données sont-elles stockées ?"
    a: "monoscope Cloud stocke vos données aux États-Unis ou dans l’UE ; vous choisissez la région à la création du projet. Si vous connectez votre propre bucket S3, les données sont stockées dans votre bucket, dans la région de votre choix."
  - q: "Avez-vous SOC 2 ou ISO 27001 ?"
    a: "Pas encore. Si vous avez besoin d’une revue de sécurité, écrivez à <a href=\"mailto:hello@monoscope.tech\">hello@monoscope.tech</a>."
  - q: "En quoi monoscope diffère-t-il des autres outils d’observabilité ?"
    a: "monoscope conserve chaque requête et chaque réponse d’API, les vôtres et celles de vos fournisseurs, à côté de vos logs, traces et métriques. Quand quelque chose casse, son IA enquête avec ces preuves. Voir les <a href=\"/compare/\">pages de comparaison</a>."
---

{#Frequently-Asked-Questions}
# Questions fréquentes

```=html
<section class="max-w-3xl not-prose">
  <div class="flex flex-col gap-3">
    {% for faq in this.frontmatter.faqs %}
    <details class="faq group border border-strokeWeak bg-bgRaised rounded-xl overflow-hidden">
      <summary class="flex gap-3 items-center w-full px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-fillWeak transition-colors duration-150 font-medium text-textStrong">
        <i class="fa-solid fa-chevron-right text-iconNeutral text-xs transition-transform duration-150 group-open:rotate-90" aria-hidden="true"></i>
        {{ faq.q }}
      </summary>
      <div class="px-5 pb-5 pl-11 text-textWeak leading-relaxed faq-answer">{{ faq.a }}</div>
    </details>
    {% endfor %}
  </div>
</section>
```
