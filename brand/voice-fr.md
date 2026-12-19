# monoscope Voice: French

French copy follows `voice.md`; this file only adds what changes in French. Strings live in `_quickstatic/i18n/fr.yaml`, translated pages in `<page>/index.fr.md` (served at `/fr/`).

## Register

- **Vous**, never tu. Direct and technical, not corporate ("nous fixons le prix avec vous", not "notre solution vous accompagne").
- Infinitive CTAs, as French interfaces do: "Démarrer gratuitement", "Parler à un ingénieur", "Réserver une démo".
- Tagline: **Sachez ce qui s’est passé. Prouvez-le. Corrigez-le.**

## Typography

- Typographic apostrophe ’ everywhere (never ' in copy; strings are also embedded in JavaScript).
- Non-breaking space (U+00A0) before ? ! : ; and between a number and its unit or thousands group: 10 000, 29 $US, 20 M. `fr.yaml` is generated with these in place; keep them when editing.

## Glossary

| English | French | Note |
|---|---|---|
| request / response | requête / réponse | |
| request body, headers | body de la requête, en-têtes | |
| payload | payload | |
| trace, span, logs, endpoint, bucket, dashboard, SDK, CLI, checkout | unchanged | Established jargon |
| deploy | déploiement | |
| pull request, PR, merge | pull request (féminin), PR, merger | "la PR" |
| breaking change | changement cassant | |
| sampled / unsampled | échantillonné / sans échantillonnage | |
| self-host | auto-héberger | "Auto-hébergé" for the plan |
| AI SRE | AI SRE | Product category; "l’IA" in running text |
| error tracking | suivi des erreurs | |
| session replay, real user monitoring | unchanged | Product feature names |
| field redaction | masquage des champs | |
| on-call | astreinte | |
| host | hôte | |
| incident, issue (problem) | incident | "Issues" stays as the product tab name |

## Numbers and Money

- Thousands with a non-breaking space, decimals with a comma: 10 000 événements, 4,5/5, 31,0×.
- Prices stay in US dollars, written after the number: **29 $US**, **1 $US par million**, **199 $US/mois** (matches the calculator's `fr` formatting).
- "20M" becomes "20 millions" in sentences and "20 M" in tables and labels; "1B" becomes "1 milliard" / "1 Md".
