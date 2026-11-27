# Overnight Site Work, 2026-11-28

Nothing is pushed. All commits are on `master`, local. Your WIP (`index.md`, `tailwind.min.css`, `brand/newsletters/…`, `landing/`) was left untouched and uncommitted.

## Decide First (the new pages commit you to these)

1. **Schedule.** Changelog Live: first Thursday, 16:00 UTC, 30 min. Community Call: third Wednesday, 16:00 UTC, 45 min. Host on all six sessions: Anthony. To change it, edit `event_series` in `quickstatic.yaml` and the six `events/changelog-live-*` / `events/community-call-*` files.
2. **Join links and recordings.** Session pages, series FAQs and the events hub say: "The join link goes up on this page and to newsletter subscribers on the day", and "Recordings go on the session page and to subscribers afterwards". That's a manual process through the existing Kit form, not a registration system. Either keep that promise or change the copy. Fill `register:` and `recording:` in each session file when the links exist.
3. **Dec 3 Changelog Live** covers "November 2026", but `changelog/2026-11` doesn't exist yet.
4. **Upcoming/past only flips on rebuild.** If nothing deploys for a month, a past session still shows "Upcoming".
5. **Domain.** Canonical, OG and sitemap use `monoscope.tech`, which 301-redirects to monoscopehq.com: the canonical points at a redirect, an SEO bug that was already there. The new feeds, `.ics` and JSON-LD use monoscopehq.com. Recommended: set `base_url` and the head canonical to monoscopehq.com. Not changed, because it's your call.
6. **Nav changed.** Blog and Changelog moved into a new Resources menu (Resource library, Blog, Changelog, Events, Workshops, Customers, Compare). This is a judgment call you didn't ask for; revert it in `main_nav` if you prefer.
7. **Copy that asserts activity:**
   - The customers page says "We're writing longer stories with customers".
   - The press page offers "time with the founders".
   - The workshops hub says "an engineer from the monoscope team will go through your setup".
8. **`/customers/` reads the homepage testimonials** from `index.md` frontmatter, so there's a single source. `index.md` is currently your uncommitted WIP.

## What Shipped

- **Blog categories.** Every post now has one `category:`, drawn from 9 categories in `blog_categories`. There's a real page for each at `/blog/categories/<slug>/`, and the old category URLs redirect. The blog has search, and list thumbnails show; before, they used `data-src` with no loader, so none appeared. Featured images that pointed at missing files are fixed. Each post's duplicate title and hero image are hidden. Related posts now come from the same category. The blog and changelog have Atom feeds.
- **Events** (`/events/`):
  - The hub has recurring series cards, Upcoming, On-demand and Past sections, type filters, search and a subscribable calendar feed (`webcal://…/events/calendar.ics`).
  - Series pages: `/events/changelog-live/` and `/events/community-calls/`.
  - Six sessions, December to February. Each shows times in the reader's timezone, offers Google, Outlook and .ics calendar links, and carries schema.org Event data.
- **Workshops** (`/workshops/`): five on-demand workshops with per-step progress saved in the browser, using the docs' code blocks and callouts:
  - first trace from Node.js
  - KQL query to dashboard and alert
  - investigating from the terminal
  - MCP for coding agents
  - the AI SRE and routines
- **Resource library** (`/resources/`): workshops, events, the changelog, comparisons and articles, with type filters and deep links (`?type=comparison&q=sentry`). `.gitignore` was ignoring `resources/`, a 2022 Hugo leftover; the rule is now narrowed.
- **Customers** (`/customers/`): measured results and quotes, all already confirmed on the homepage. There are no case studies yet, so none were invented.
- **Product pages:** `/features/uptime-monitoring/`, `/features/llm-observability/` and `/features/infrastructure-monitoring/`. Claims are checked against `../monoscope`, and the evidence is in each file's frontmatter comments. They're added to the nav and footer, and `/features/` now lists every product page.
- **Press kit** (`/press/`): the footer's "Press kit" linked to `/brand`, which was a 404 in production. `/brand` now redirects to it.
- **Other fixes:** the changelog links to the next Changelog Live; the docs home links the workshops; dead internal blog links now redirect.

## Known Gaps

- **Feature pages need screenshots:**
  - uptime: check list and detail, cron monitor, status page
  - LLM: conversations, transcript, signals
  - infrastructure: hosts, containers, Kubernetes
- **Feature page art:** the LLM and infrastructure pages reuse other pages' art.
- **Unverified on feature pages:** the number of probe locations, whether the LLM page's "Ask AI" is the AI SRE, and host logs (from docs only).
- **Docs inconsistencies found while writing the workshops:**
  - Explorer is called "Explorer" in some docs and "Log Explorer" in others.
  - For `events get`, the CLI docs read the timestamp with `jq .timestamp`; the investigate skill uses `.events[0].timestamp`.
  - Share links use `--type log` in the docs and `span` in the skill.
  - MCP setup uses `~/.claude.json` in `docs/ai/mcp` and `claude mcp add` on `/for/claude-code`.
  - `monoscope metrics chart '…summarize count() by bin(…)'` is assembled from documented pieces but isn't shown verbatim anywhere.
- **Sprite cache:** `sprite.svg` has no cache-buster. If the CDN caches it, the new icons (search, clock, video and others) show blank until a purge.

## Founder To-Dos (from `growth-plan.md`)

- Meta payment method, blocked on Meta support.
- Meta Conversions API token.
- Google Ads: merge monoscope#756 and set the env labels.
- Instagram link.
- Facebook username `monoscopehq`: retry.
- Reddit GitHub_Traffic test.
- Cross-domain consent fix.
