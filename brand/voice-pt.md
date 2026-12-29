# monoscope Voice: Portuguese

Portuguese copy is Brazilian Portuguese and follows `voice.md`; this file only adds what changes in Portuguese. Strings live in `_quickstatic/i18n/pt.yaml`, translated pages in `<page>/index.pt.md` (served at `/pt/`, `hreflang="pt-BR"`).

## Register

- Brazilian Portuguese with **você**. Informal but not slangy; "time" for team, as Brazilian dev teams say.
- The product name keeps its article in running text: "o monoscope".
- Imperatives for CTAs: "Comece grátis", "Fale com um engenheiro", "Agende uma demo".
- Tagline: **Descubra o que aconteceu. Comprove. Corrija.**

## Glossary

| English | Portuguese | Note |
|---|---|---|
| request / response | requisição / resposta | As MDN does in pt-BR |
| request body | body da requisição | "body" stays |
| payload | payload | |
| trace, span, logs, deploy, endpoint, bucket, dashboard, SDK, CLI, rollout | unchanged | Established jargon |
| pull request, PR, merge | pull request, PR, merge | |
| breaking change | mudança incompatível | |
| sampled / unsampled | amostrado / sem amostragem | |
| self-host | hospedar você mesmo / por conta própria | "Self-hosted" stays as the plan name |
| open source | open source | |
| AI SRE | AI SRE | Product category; "a IA" in running text |
| error tracking | rastreamento de erros | |
| session replay, replay | session replay, replay | Masculine: "2.000 incluídos" |
| field redaction | mascaramento de campos | Never "redação" (that means writing) |
| on-call | plantão | |
| shipping (service) | frete | "envio" for a single shipment |

## Numbers and Money

- Thousands with a period, decimals with a comma: 10.000 eventos, 4,5/5, 31,0×.
- Prices stay in US dollars, written before the number with a space: **US$ 29**, **US$ 1 por milhão**, **US$ 199/mês** (matches the calculator's `pt-BR` formatting).
- "20M" becomes "20 milhões" in sentences and "20 mi" in tables and labels; "1B" becomes "1 bilhão" / "1 bi".
