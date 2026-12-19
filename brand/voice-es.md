# monoscope Voice: Spanish

Spanish copy follows `voice.md`; this file only adds what changes in Spanish. Strings live in `_quickstatic/i18n/es.yaml`, translated pages in `<page>/index.es.md`.

## Register

- Neutral Spanish for Latin America and Spain. Use **tú**, never vos or usted.
- Avoid regionalisms (no "chévere", "vale", "ordenador", "computadora" when "equipo" works).
- Imperatives for CTAs: "Empieza gratis", "Habla con un ingeniero", "Agenda una demo".
- Tagline: **Descubre qué pasó. Demuéstralo. Arréglalo.**

## Glossary

| English | Spanish | Note |
|---|---|---|
| request / response | solicitud / respuesta | As MDN does in Spanish |
| request body | body de la solicitud | "body" stays; devs say it |
| payload | payload | |
| trace, span, logs, deploy, endpoint, bucket, dashboard, SDK, CLI | unchanged | Established jargon |
| pull request, PR, merge | pull request, PR, merge | |
| breaking change | cambio incompatible | |
| sampled / unsampled | muestreado / sin muestreo | |
| self-host | autoalojar | "autoalojado" for the plan |
| open source | open source | |
| AI SRE | AI SRE | Product category; "la IA" in running text |
| error tracking | seguimiento de errores | |
| session replay | session replay | Product feature name |
| on-call | guardia | |
| retention | retención | |

## Numbers and Money

- Thousands with a period, decimals with a comma: 10.000 eventos, 4,5/5, 31,0×. Four-digit amounts stay ungrouped in running prices (1800 US$ is fine; the calculator follows the browser's `es` locale).
- Prices stay in US dollars, written after the number: **29 US$**, **1 US$ por millón**, **199 US$/mes**.
- "20M events" becomes "20 millones de eventos" in sentences and "20 M" in tables and labels; "1B" becomes "1.000 millones".
