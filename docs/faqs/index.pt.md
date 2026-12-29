---
sourceHash: bcd137b61691d54b9fc6d7c9d1cefea776220a0a
title: Perguntas frequentes
faqs:
  - q: Quais linguagens e frameworks são suportados?
    a: O monoscope recebe dados do OpenTelemetry, então qualquer linguagem com um SDK do OpenTelemetry pode enviar logs, traces e métricas. Temos guias para Node.js, Python, Go, Java, PHP, .NET, Elixir, Flutter e o navegador, e para Docker, Kubernetes e hosts Linux. Veja os <a href="/docs/sdks/">guias de SDK</a>. Se a sua stack não estiver na lista, escreva para <a href="mailto:hello@monoscope.tech">hello@monoscope.tech</a>.
  - q: Posso manter os meus dados na minha própria infraestrutura?
    a: Sim, de duas formas. No monoscope Cloud, você pode conectar o seu próprio bucket S3, e o monoscope guarda todos os dados do projeto nele, em arquivos abertos de Delta Lake e Parquet. Veja <a href="/docs/dashboard/settings-pages/s3-storage/">Armazenamento</a>. Ou você pode hospedar o monoscope por conta própria. Ele é open source sob a licença AGPL-3.0. Veja o <a href="https://github.com/monoscope-tech/monoscope" target="_blank" rel="noopener noreferrer">repositório no GitHub</a>.
  - q: Os bodies de requisição e resposta custam a mais?
    a: Não. Os bodies de requisição e resposta não aumentam o preço. Veja os <a href="/pricing/">preços</a>.
  - q: Existe um plano gratuito?
    a: Sim. O plano gratuito inclui 10.000 eventos por dia. O plano Cloud custa US$ 29 por mês com 20 milhões de eventos incluídos e depois US$ 1 a cada milhão adicional. Veja os <a href="/pricing/">preços</a>.
  - q: O monoscope vai deixar a minha aplicação mais lenta?
    a: Os SDKs do OpenTelemetry enviam os dados em lotes, em segundo plano, então não esperam pelo monoscope antes de responder a uma requisição. O custo é pequeno, mas não é zero. Meça-o no seu próprio serviço se a latência for crítica.
  - q: Como mantenho dados sensíveis fora do monoscope?
    a: Remova ou mascare os campos sensíveis na sua aplicação ou no OpenTelemetry Collector antes que os dados saiam dos seus servidores. Vários SDKs têm opções para mascarar headers e campos do body. Veja o guia do seu <a href="/docs/sdks/">SDK</a>. Para manter nomes e e-mails de usuários fora dos alertas do Slack, desative <b>Include affected user identity in alerts</b> na página <a href="/docs/dashboard/settings-pages/integrations/">Integrações</a>.
  - q: Onde os meus dados ficam armazenados?
    a: O monoscope Cloud armazena os seus dados nos EUA ou na UE; você escolhe a região ao criar um projeto. Se você conectar o seu próprio bucket S3, os dados ficam no seu bucket, na região que você escolher.
  - q: Vocês têm SOC 2 ou ISO 27001?
    a: Ainda não. Se você precisa de uma revisão de segurança, escreva para <a href="mailto:hello@monoscope.tech">hello@monoscope.tech</a>.
  - q: Em que o monoscope é diferente de outras ferramentas de observabilidade?
    a: O monoscope guarda cada requisição e resposta de API, as suas e as dos seus fornecedores, ao lado dos seus logs, traces e métricas. Quando algo quebra, a IA dele investiga com essas evidências. Veja as <a href="/compare/">páginas de comparação</a>.
---

{#Frequently-Asked-Questions}
# Perguntas frequentes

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
