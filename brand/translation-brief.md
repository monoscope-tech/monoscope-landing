# Translation Brief

How pages on this site are translated into Spanish (`es`), Brazilian Portuguese (`pt`) and French (`fr`). Read the language's voice file first: `brand/voice-es.md`, `brand/voice-pt.md` or `brand/voice-fr.md`, plus `brand/voice.md`. For wording already in use, grep `_quickstatic/i18n/<lang>.yaml` (nav labels, feature names, CTAs) and match it.

## Files

A translation of `features/apm/index.md` is `features/apm/index.<lang>.md` (e.g. `index.es.md`), served at `/<lang>/features/apm/`. Never edit the English file.

Every translation starts with frontmatter containing `sourceHash`, the git blob hash of the English file it was translated from:

```sh
git hash-object features/apm/index.md
```

`node scripts/check-translations.mjs` lists translations whose English source has changed since.

## Frontmatter-only Pages (features/, for/)

These pages are built from frontmatter alone (empty body). QuickStatic merges a translation's frontmatter onto the English page's, at any depth: keys you leave out come from English. Objects in a list are matched by `id`, or by position when they have none. So:

- Write only text fields: `title`, `description`, `eyebrow`, `h1`, `pitch`, `preview_alt`, `cta`, and inside `sections[]`: `id` (required, copied unchanged, it is how sections are matched), `eyebrow`, `title`, `lead`, `link_label`, `code_label`, and `bullets[]` with `title` and `body`. In `faqs[]`: `q` and `a`. In `github_review`: `title`, `finding`, `verdict`, `next_check` only.
- Keep every list complete and in the English order: every section (by id), every bullet of a section, every FAQ. Bullets and FAQs match by position.
- Leave out everything structural: `icon`, `tone`, `shot`, `demo`, `frame`, `hero_*`, `art*`, `playground`, `docs`, `link`, `code`, `code_class`, `related`, `logo`, `terminal`, `show_all`.
- The body stays empty: the file ends right after the closing `---`.

## Docs Pages (docs/)

Docs are prose, so the translation holds the full body. Frontmatter: `sourceHash`, the translated `title`, plus `description`/`ogTitle` only if the English page has them. Other keys (menuWeight, faLogo, ...) are inherited; leave them out.

Body rules:

- Translate prose, headings, table text, image alt text, callout text, link text and tab labels.
- Code is never translated: fenced code blocks, inline code, commands, file names, config keys, env vars, API fields, CLI flags and output stay byte-for-byte identical. This includes comments inside code blocks.
- Keep every Liquid tag (`{% ... %}`, `{{ ... }}`, `{% raw %}`), HTML tag and attribute, class name, `data-*` attribute, tab id and URL exactly as they are. Translate only visible text inside HTML.
- Links: keep the URL unchanged (site links are localized automatically at build time). Translate the link text.
- **Heading anchors must not change.** Put the English heading's id, as an explicit attribute, on the line directly above each translated heading:

  ```
  {#install-the-sdk}
  ## Instala el SDK
  ```

  Get the ids, in heading order, from the built English page:

  ```sh
  grep -o '<section id="[^"]*"' _quickstatic/public/docs/sdks/nodejs/index.html
  ```

  Every heading (any level) gets its id, in the same order as in the English page. Keep the same number and order of headings.
- Keep Djot syntax intact (it is close to Markdown; `_emphasis_`, `*strong*`, `{.class}` attributes, `:::` divs). Keep blank lines around blocks.

## Style

- Product and feature names, as in the glossary. `monoscope` stays lowercase.
- Follow the voice file's register, number and price formats. Prices stay in US dollars.
- No exclamation marks except inside customer quotes. No hype words from `brand/voice.md`.
- Translate meaning, not word order. Developer docs should read as if written in that language by an engineer.

## Check Your Work

```sh
quickstatic build 2>&1 | grep -v '^i18n:' | head   # must print nothing
```

Then open the built file under `_quickstatic/public/<lang>/...` and confirm the page has your text, the code blocks are unchanged, and heading ids match the English page.
