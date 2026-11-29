### 1) Scorecard vs. First Review

#### Email Copy ([2026-12-changelog-live-november.md](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/2026-12-changelog-live-november.md))
- **P0 Stale holiday greeting**: **FIXED**
- **P0 Missing time/timezone/duration & `"Next thursday"`**: **FIXED**
- **P0 Broken markdown numbering (`1., 1., 2.`)**: **FIXED**
- **P0 CTA buried below signature**: **FIXED**
- **P0 Typos & grammar**: **FIXED**
- **P1 Banned words & `!` (Rule 6)**: **FIXED**
- **P1 Hype / legalese / `etc.`**: **FIXED**
- **P1 Brand casing & `From` mismatch**: **FIXED**
- **P1 Feature naming consistency**: **FIXED**
- **P2 Subject line (`PR proofs`)**: **FIXED**
- **P2 Section 1 rewrite**: **PARTLY** — tightened, but bullets still repeat `"the way it should"` / `"what it should"` instead of concrete outputs (Luma was fixed, email wasn't).
  - Quote (L29–32): `- the UI looks the way it should` / `- the performance improvement is measurable` / `- the API change returns what it should` / `- the CLI change works`
  - Replace: `- the UI renders as expected` / `- the p95 latency drop holds under benchmark` / `- the API returns the right payload` / `- the CLI migration check passes`
- **P2 Section 2 & 3 rewrites**: **FIXED**

#### Luma Copy
- **Luma title**: **PARTLY** — `PR` added, still mixes `and` + `&`.
  - Quote (L77): `monoscope Changelog Live: PR proofs, auto-fix, and Slack & WhatsApp agents`
  - Replace: `monoscope Changelog Live: PR proofs, auto-fix, and Slack/WhatsApp agents`
- **Luma invite message**: **FIXED**
- **Luma description (opener, bullets 1–2, duration/format)**: **FIXED**

#### Message Clarity & Gaps
- **5-second clarity (`PR proofs`)**: **FIXED**
- **Observability → PR proofs bridge (production request replay)**: **NOT FIXED** — neither email nor Luma mentions replaying recorded production requests against merge base vs. branch (only `f-pr.png` hints at `"41 stored Acme responses"`).
  - Quote (email L27): `monoscope runs your pull request on the merge base and on your branch, then posts the evidence as PR comments:`
  - Replace: `monoscope replays real requests and runs your checks on the merge base and on your branch, then posts the diff as PR comments:`
- **Decision info for skeptical engineers**: **PARTLY** — `"no slides"` and live Q&A hook are **FIXED**; availability (live today? cloud vs. self-hosted?) is **NOT FIXED**. Add one line before the second CTA: `All three are live in monoscope today.` (or specify self-hosted/cloud availability).

#### Visuals (Covers & GIF Keyframes at 600px)
- **Cross-cutting — brand mark mismatch**: **FIXED** (avatars now use `[···]` matching subject; minor: wordmark still has center notches while avatars are flat square brackets).
- **Cross-cutting — GIF frame indicator**: **FIXED** (note: `a-slack.png` / `a-wa-4.png` omit `1/2`, `2/2` — see New Issues).
- **[cover-square.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/cover-square.png) & [cover-wide.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/cover-wide.png) — UI collage**: **FIXED** (single upright `840 ms → 210 ms` card is a huge upgrade).
- **[cover-square.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/cover-square.png) — text contrast**: **PARTLY** — headline is now crisp, but `15:00 CET · Online, free` still sits over the bright sunset band. Extend the dark scrim further right across the date line (or add a soft dark text-shadow).
- **Covers — dual timezone**: **FIXED** (`9:00 AM EST / 15:00 CET`).
- **Covers — export weight**: **NOT FIXED / UNVERIFIED** — PNGs here are 3.4 MB / 4.0 MB; confirm the deployed `cover.jpg` and `2026-12-changelog-live-luma-cover.jpg` are compressed under ~200 KB.
- **[p-ui.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-ui.png) — asymmetric terminal vs. browser**: **NOT FIXED** — left is still a terminal Playwright error (`$ node proof-people.mjs`), right is a browser table. Replace left with the 403/permission browser screen.
- **[p-ui.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-ui.png) — synthetic names (`Ada Proof`, `Max Proof`, `Mia Proof`, `--`)**: **NOT FIXED**. Replace with `Maya Chen`, `Sofia Martins`, `Lukas Weber` and real department values (or drop the Department column).
- **[p-ui.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-ui.png) — 600px legibility & white band**: **PARTLY** — text is much larger, but top white gap remains and zooming introduced right-edge clipping (see New Issues).
- **[p-api.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-api.png) — stray blank line**: **FIXED**
- **[p-perf.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-perf.png)**: **FIXED** (still the best frame).
- **[p-cli.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-cli.png) — fake pills, `talstack`, SHA, labels**: **FIXED**
- **[f-issue.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/f-issue.png) — chart labels & `"Our code"`**: **FIXED**
- **[f-pr.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/f-pr.png) — 600px legibility & bottom clip**: **FIXED** (dramatically better).
- **[f-routine.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/f-routine.png) — bottom white space**: **PARTLY** — new footer copy is strong, still ~12% empty white gap between `PR #515` and the footer rule; tighten row spacing or reduce card height.
- **[a-slack.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/a-slack.png) — 600px crop & both story contradictions**: **FIXED**
- **[a-wa-4.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/a-wa-4.png) — top bubble crop & chart label**: **FIXED**

---

### 2) NEW Issues Introduced by the Rework

#### P1
1. **Reminder math error in send metadata ([2026-12-changelog-live-november.md](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/2026-12-changelog-live-november.md#L8))**:
   - Quote: `Reminder on Dec 3 at 12:00 CET (2 h before)`
   - Fix: Event is at `15:00 CET`, so `12:00 CET` is 3 h before. Change to `Reminder on Dec 3 at 13:00 CET (2 h before)` (or `(3 h before)`).
2. **Clipped avatar icon in [a-wa-4.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/a-wa-4.png)**:
   - Visual fix: In the green WhatsApp header, `[···]` touches/clips the circular avatar border on both sides. Shrink the `[···]` glyph inside the circle to ~70% width.
3. **Right-edge table clipping in [p-ui.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/p-ui.png)**:
   - Visual fix: Zooming in pushed `Employee` flush against the right border and cut off the sort arrows next to `User type`. Drop the empty `Department` (`--`) column so 3 columns fit cleanly with right padding.

#### P2
4. **Blocking `await pollTracking(...)` in [f-pr.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/f-pr.png)**:
   - Visual/code fix: `await pollTracking(order, res.shipment_id, { alertAfter: '10m' })` before `return markPending(order)` reads like the handler blocks up to 10m before marking pending. Swap to:
     ```ts
     +  enqueueTrackingPoll(order, res.shipment_id, { alertAfter: '10m' })
     +  return markPending(order)
     ```
5. **Email still opens with filler ([2026-12-changelog-live-november.md](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/2026-12-changelog-live-november.md#L19))**:
   - Quote: `November was a busy month. We shipped three big things, and this Thursday,`
   - Replace: `We shipped three big things in November, and this Thursday,`
6. **Tiny subtext on [cover-wide.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/cover-wide.png) PR card**:
   - Visual fix: At 600px email width, `The same benchmark on both revisions...` is ~5px. Remove that subtitle line in the cover card only and bump `SQL queries per request` / `840 ms` slightly.
7. **Micro-inconsistencies in [a-slack.png](file:///private/tmp/claude-501/-Users-tonyalaribe-Projects-apitoolkit-apitoolkit-landing/949fedbf-8ed9-4f06-8cb7-15a71a23f5df/scratchpad/review2/a-slack.png) & Agents GIF pills**:
   - Button label says `View the requests` at 7:54 AM vs. `View requests` at 9:41 AM; message uses `tracking_id` then plain `tracking id`. Unify both.
   - Add `· 1/2` / `· 2/2` to `AGENTS · SLACK` and `AGENTS · WHATSAPP` to match `PR PROOFS · 1/4` and `AUTO-FIX · 1/3`.
