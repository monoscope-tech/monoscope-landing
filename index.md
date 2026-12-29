---
title: Observability with an AI SRE built in
description: Open-source observability where every issue comes with the exact request behind it, the response, the trace and what the customer saw, and an AI that opens the fix. Free to start.
og_type: website
ogImage: https://monoscopehq.com/assets/demos/monoscope-tour.jpg
ogImageAlt: Monoscope Ask AI plots error spans by service name in a bar chart.
ogVideo: https://monoscopehq.com/assets/demos/monoscope-tour.mp4
enableFreeTier: true
hideFooterCta: true
testimonials:
  - stat: 20x
    desc: faster MTTR
    logo: blockradar-full.svg
  - stat: 70%
    desc: reduction in manual troubleshooting
    logo: sameday.svg
  - quote: "We had a major upgrade planned for our iOS/Android app. After adding monoscope to our Laravel app, we could see every new route and request. It gave me and the dev team complete confidence that our users weren’t being affected by our changes — the smoothest and least stressful rollout we have ever done."
    photo: larrison_morrison.jpeg
    name: Lazarus Morrison
    title: Founder of Community Fluency
  - quote: "The best observability tool we use today at Woodcore. monoscope notifies us about any slight change that happens on the system — and the features we use here would cost us a lot more elsewhere."
    photo: samuel_joseph.jpeg
    name: Samuel Joseph
    title: CEO of Woodcore
  - stat: 3x
    desc: faster system recovery
    logo: partna.svg
  - stat: 5x
    desc: faster incident debug times
    logo: coronams-logo.svg
  - stat: 9x
    desc: fewer customer support calls
    logo: platnova.png
  - stat: 500ms
    desc: shaved off slow endpoints
    logo: payfonte.svg
  - quote: "I fell for monoscope because it integrated effortlessly with my application and provided valuable API insights. Whenever I needed help, the team was always ready to listen and resolve any issues. That’s why we pay for their service."
    photo: david_odohi.jpeg
    name: Odohi David
    title: CTO of Grovepay

hero_tabs:
  - { id: agent, label: AI SRE, icon: zap, demo: "/assets/demos/fix-b.html?v=3" }
  - { id: issues, label: Issues, icon: bug, demo: "/assets/demos/know-b.html?v=2" }
  - { id: logs, label: "Logs & traces", short: Logs, icon: align-left, demo: "/assets/demos/prove-b.html?v=2" }
  - { id: dashboards, label: "Metrics & dashboards", short: Metrics, icon: bar-chart, demo: "/assets/demos/dashboards-b.html?v=3" }
  - { id: replay, label: Replay, icon: circle-play, demo: "/assets/demos/replay-b.html?v=4" }

capabilities:
  - title: AI SRE
    preview: alerts
    visual_alt: "Monoscope reports a breaking supplier API change in Slack and links to PR #491 and the 41 affected requests."
    details: "Investigate production issues, find the cause and open a pull request."
    link: /features/ai-sre/
  - title: Logs and requests
    preview: requests
    visual_alt: "Checkout logs with a failed order request and its expanded 500 response."
    details: "Search logs and open the exact request and response behind an error."
    link: /features/log-management/
  - title: Metrics and dashboards
    preview: metrics
    visual_alt: "Request volume, p95 latency and error rate for checkout over the last hour."
    details: "Track latency, traffic and errors on dashboards you keep as code."
    link: /features/dashboards/
  - title: Session replay
    preview: session-replay
    visual_alt: "A replay shows a shopper placing an order and an error on the timeline."
    details: "Watch the customer’s session and jump to the request behind the error."
    link: /features/session-replay/
  - title: Error tracking
    preview: error-tracking
    visual_alt: "Issue #112357 groups four HTTP 500 errors on GET /api/data in frontend-proxy."
    details: "Group recurring errors and inspect the request that triggered each one."
    link: /features/error-tracking/
  - title: Distributed tracing
    preview: trace
    visual_alt: "A trace waterfall shows how much time checkout spent on shipping and currency calls."
    details: "Follow a request across services to find the call that slowed it down."
    link: /features/distributed-tracing/
  - title: API monitoring
    preview: api-catalog
    visual_alt: "The API catalog lists GET and POST endpoints with links to their schemas."
    details: "Spot missing fields and type changes in APIs you serve or call."
    link: /features/api-monitoring/
  - title: Uptime monitoring
    preview: uptime
    visual_alt: "Response times and probe results for a scheduled uptime check."
    details: "Check endpoints on a schedule and get alerts when cron jobs miss a run."
    link: /features/uptime-monitoring/

sections:
  - id: know
    accent: "oklch(0.68 0.16 255)"
    accent_glow: "oklch(0.55 0.16 255 / 0.18)"
    eyebrow: Know what's happening
    title: "Catch issues before your customers do."
    lead: "Keep every request and response, unsampled, alongside your logs, traces and metrics. Get alerted to new errors, slow endpoints and breaking API changes."
    demo: "/assets/demos/know-b.html?v=2"
    link: /features/error-tracking/
    link_label: See how error tracking works
    sub_heading: Unsampled evidence
    bullets:
      - title: "Keep the full context"
        icon: database
        body: "Every request and response, alongside logs, traces and session replays."
      - title: "Catch silent failures"
        icon: plug
        body: "Spot missing fields and breaking changes even when APIs return 200 OK."
      - title: "Get alerted before customers complain"
        icon: radio
        body: "Receive the failing request directly in Slack, PagerDuty or email."

  - id: prove
    accent: "oklch(0.74 0.15 155)"
    accent_glow: "oklch(0.56 0.14 155 / 0.16)"
    eyebrow: Prove it
    title: "Prove your pull request works."
    lead: "See exactly what changes before you merge. Compare screenshots, API responses and benchmarks across both versions of your code."
    demo: "/assets/demos/proofs-b.html"
    link: /docs/ai/proofs/
    link_label: "Explore PR proofs"
    sub_heading: Pull request verification
    bullets:
      - title: "See the before and after"
        icon: eye
        body: "Compare screenshots, recordings and API responses across both revisions."
      - title: "Measure the improvement"
        icon: gauge
        body: "Run the same benchmark against both versions of your code."
      - title: "Verify the fix"
        icon: github
        body: "Reproduce the failure and see whether your pull request resolves it."
    code_label: "Request a proof on GitHub"
    code: "@monoscope prove it, show what happens when checkout times out twice"

  - id: fix
    accent: "oklch(0.78 0.14 75)"
    accent_glow: "oklch(0.62 0.13 75 / 0.16)"
    eyebrow: Fix it
    title: "Turn production issues into pull requests."
    lead: "Let your AI SRE investigate the failure, trace it back to your code and open a pull request for you to review."
    demo: "/assets/demos/fix-b.html?v=3"
    link: /docs/ai/
    link_label: "AI reviews, routines and Slack"
    sub_heading: Automated resolution
    bullets:
      - title: "Get a pull request with the fix"
        icon: github
        body: "Your AI SRE investigates the failure and prepares a code change for review."
      - title: "Ask questions in Slack"
        icon: users
        body: "Get answers grounded in your requests, logs, traces and deployments."
      - title: "Continuously improve performance"
        icon: code
        body: "Find slow endpoints and expensive queries, then get suggested fixes."

agents:
  - title: The monoscope CLI
    tab: CLI
    body: One binary that gives your terminal, your CI and your agents the same view of production, with stable JSON output for scripts.
    cmd: |
      curl https://monoscopehq.com/install.sh | sh
      monoscope logs search 'body has "tracking_id"' --since 6h
    link: /docs/ai/cli/
  - title: Agent skills
    tab: Skills
    body: Skills for investigating incidents, on-call triage, managing monitors and dashboards, and adding instrumentation, in Claude Code or Codex.
    cmd_codex: npx skills add monoscope-tech/skills -a codex
    cmd: |
      claude plugin marketplace add monoscope-tech/skills
      claude plugin install monoscope-skills@monoscope-skills
    link: /docs/ai/
  - title: A hosted MCP server
    tab: MCP server
    body: About 50 tools for Claude Desktop, Cursor or your own agents, using the same API key, with nothing to install.
    cmd: https://api.monoscope.tech/api/v1/mcp
    link: /docs/ai/mcp/

onboarding:
  - title: With your coding agent
    kicker: Recommended · ~2 minutes
    win: "Terminal"
    lang: bash
    body: Ask your agent to instrument the project. It covers HTTP, SQL, queues and jobs, and checks that every route reports in.
    cmd: |
      npx skills add monoscope-tech/skills
      curl https://monoscopehq.com/install.sh | sh
    link: /docs/ai/
    link_label: Set up with your agent
  - title: By hand, in any language
    kicker: Any OpenTelemetry SDK or collector
    win: ".env"
    lang: ini
    body: Set four environment variables. Our SDKs for Node.js, Python, Go, PHP, Java, .NET and Elixir also capture bodies.
    cmd: |
      OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"
      OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
      OTEL_SERVICE_NAME="orders-service"
      OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
    link: /docs/sdks/
    link_label: Browse the SDK docs

security:
  - title: SOC 2 Type II
    body: Audit in progress. Track our controls in the Trust Center.
  - title: GDPR, US and EU hosting
    body: Keep telemetry in the US or the EU. DPA available on request.
  - title: Single sign-on
    body: Enterprise plans include SAML and OIDC.
  - title: Field redaction
    body: SDKs strip sensitive fields before data leaves your app.
  - title: Your own S3 bucket
    body: Store data in Delta Lake and Parquet in your bucket.
  - title: Open source
    body: Review the source code under the AGPL-3.0 license.
---

```=html
{% render "default/components/landing-theme" %}
<style>
  .home-query b { color: light-dark(#6641ad, #c4a6ff); font-weight: 500; }
  .home-query i { color: light-dark(#096446, #8ddbb1); font-style: normal; }
  .home-query details:not([open]) .hide-label, .home-query details[open] .run-label { display: none; }
  .home-query details[open] svg { transform: rotate(90deg); }
  .home-query :is(th, td) { padding: .5rem 1rem; border-top: 1px solid var(--lp-border); font-weight: 400; }
  @media (prefers-reduced-motion: no-preference) {
    .home-query details[open] tbody tr { animation: home-result 240ms ease-out calc(var(--row) * 90ms) backwards; }
    @keyframes home-result { from { opacity: 0; transform: translateY(4px); } }
  }
  /* Whisper-quiet architectural dot grid used sparingly on proof & pricing */
  .home-dotgrid {
    background-image: radial-gradient(rgb(from var(--lp-tone) r g b / 0.07) 1px, transparent 1px);
    background-size: 24px 24px;
    -webkit-mask-image: radial-gradient(70% 80% at 50% 35%, black, transparent 85%);
    mask-image: radial-gradient(70% 80% at 50% 35%, black, transparent 85%);
  }

  /* Restrained hero lighthouse art — softly veiled into pure obsidian */
  .home-hero-art {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }
  [data-theme="dark"] .home-hero-art img { opacity: 0.38; }
  .home-hero-art img {
    position: absolute;
    top: -10px;
    right: 0;
    width: min(100%, 1180px);
    height: 540px;
    object-fit: cover;
    object-position: 78% 18%;
    opacity: 0.25;
    filter: saturate(0.75) contrast(1.06);
    -webkit-mask-image:
      linear-gradient(to left, black 12%, rgba(0,0,0,0.55) 48%, transparent 86%),
      linear-gradient(to bottom, transparent 0%, black 18%, black 55%, transparent 96%);
    -webkit-mask-composite: source-in;
    mask-image:
      linear-gradient(to left, black 12%, rgba(0,0,0,0.55) 48%, transparent 86%),
      linear-gradient(to bottom, transparent 0%, black 18%, black 55%, transparent 96%);
    mask-composite: intersect;
  }

  @media (min-width: 1100px) {
    .interactive-hero .home-hero-art {
      --lantern: clamp(90px, 11vw, 215px);
      height: 390px;
      mask-image: linear-gradient(transparent, black 13%, #0009 30%, #000b 57%, transparent 93%);
    }
    .interactive-hero .home-hero-art img {
      width: 1180px;
      max-width: none;
      height: auto;
      top: -579px;
      right: calc(var(--lantern) - 118px);
      mask-image: linear-gradient(to right, transparent 23%, black 90%, transparent);
    }
    [data-theme="dark"] .interactive-hero .home-hero-art img {
      top: -137px;
      right: calc(var(--lantern) - 215px);
      mask-image: linear-gradient(to right, transparent 20%, black 82%, transparent);
    }
  }

  .home-panels { display: grid; }
  .home-panels > div { grid-area: 1 / 1; }
  .hero-action { display: none; }
  .home-title { position: relative; }
  .home-title a { color: inherit; }
  .home .home-title a:focus-visible { outline-offset: 0; border-radius: 4px; }
  .home-title a[href="#know"] { --signal: light-dark(#155bc4, #74b6ff); }
  .home-title a[href="#prove"] { --signal: light-dark(#955008, #f8be63); }
  .home-title a[href="#fix"] { --signal: light-dark(#007551, #69dca8); }
  .home-title a::after {
    content: attr(data-note) / "";
    position: absolute;
    top: calc(100% + 10px);
    left: 0;
    font: 500 12px/1.3 ui-monospace, monospace;
    letter-spacing: 0;
    white-space: nowrap;
    color: var(--signal);
    opacity: 0;
    pointer-events: none;
  }
  .home-title a[data-active] { color: var(--lp-ink); }
  .home-title:has([data-active]) a:not([data-active]) { opacity: .54; }
  .home-title a[data-active]::after { opacity: 1; }
  .home-lamp { display: none; }
  @media (min-width: 1100px) {
    [data-theme="dark"] .home-lamp {
      display: block;
      position: absolute;
      top: 47px;
      right: calc(var(--lantern) - 2px);
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #fff3c8;
      box-shadow: 0 0 8px 3px #ffd579aa, 0 0 28px 8px #f7c96a55;
    }
    .home-lamp::before {
      content: "";
      position: absolute;
      right: 50%;
      top: -36px;
      width: 460px;
      height: 76px;
      background: conic-gradient(from 270deg at right center, #ffdb8655, transparent 6deg 354deg, #ffdb8655);
      mask-image: linear-gradient(to left, black, transparent);
      transform-origin: right center;
      transform: rotate(var(--angle, 0deg));
      opacity: .25;
    }
    .interactive-hero:has(.home-title [data-active]) .home-lamp::before { opacity: .85; }
  }
  .interactive-hero .home-tab { cursor: pointer; }
  .interactive-hero .home-tab[aria-selected="true"] { background: none; box-shadow: none; }
  .home-tab-track { position: relative; isolation: isolate; }
  .home-tab-marker {
    transform-origin: left;
    position: absolute;
    inset: 0 auto 0 0;
    z-index: -1;
    border-radius: 7px;
    background: rgb(from var(--lp-tone) r g b / .09);
    box-shadow: inset 0 0 0 1px var(--lp-border);
  }
  @media (prefers-reduced-motion: no-preference) {
    .home-title a { transition: opacity 180ms ease-out, color 180ms ease-out; }
    .home-title a[data-active] { animation: home-signal 520ms ease-out; }
    .home-title a[data-active]::after { animation: home-note 380ms steps(28); }
    @keyframes home-signal { 30% { color: var(--signal); } }
    .interactive-hero [data-tracking="home-playground"] {
      text-decoration: none;
      border-bottom: 1px solid currentColor;
      background: linear-gradient(var(--lp-blue), var(--lp-blue)) left bottom / 0 2px no-repeat;
      transition: background-size 220ms ease-out;
    }
    .interactive-hero [data-tracking="home-playground"]:is(:hover, :focus-visible) { background-size: 100% 2px; }
    [data-theme="light"] .interactive-hero .home-hero-art img { transition: opacity 320ms ease-out; }
    [data-theme="light"] .interactive-hero:has(.home-title [data-active]) .home-hero-art img { opacity: .34; }
    .home-lamp::before { transition: transform 480ms ease-out, opacity 300ms ease-out; }
    .interactive-hero .home-tab:is(:hover, :focus-visible) svg { animation: tab-icon 360ms ease-out; }
    .interactive-hero #home-tab-replay { --turn: 28deg; }
    .interactive-hero #home-tab-dashboards { --height: .45; }
    .interactive-hero #home-tab-agent { --turn: -18deg; }
    .interactive-hero :is(.home-btn-primary, .home-btn-secondary) { position: relative; overflow: hidden; }
    .interactive-hero :is(.home-btn-primary, .home-btn-secondary) span { transition: transform 180ms ease-out; }
    .interactive-hero :is(.home-btn-primary, .home-btn-secondary):is(:hover, :focus-visible) span { transform: translateX(-6px); }
    .interactive-hero .hero-action {
      display: block;
      position: absolute;
      right: 5px;
      opacity: 0;
      transform: translateX(-4px);
      transition: opacity 160ms ease-out, transform 180ms ease-out;
    }
    .interactive-hero a:is(:hover, :focus-visible) .hero-action { opacity: 1; transform: none; }
    .interactive-hero .home-btn-primary::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(110deg, transparent 30%, #ffffff38, transparent 70%);
      transform: translateX(-100%);
    }
    .interactive-hero .home-btn-primary:is(:hover, :focus-visible)::before { animation: hero-glint 520ms ease-out; }
    @keyframes hero-glint { to { transform: translateX(100%); } }
    .interactive-hero [role=tabpanel] {
      transition: opacity 180ms ease-out, display 180ms allow-discrete;
      @starting-style { opacity: 0; }
    }
    .interactive-hero [role=tabpanel][hidden] { opacity: 0; }
    @keyframes home-note { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
    @keyframes tab-icon { 40% { transform: rotate(var(--turn, 0deg)) scale(1.15, var(--height, 1.15)); } }
  }
  @media (prefers-reduced-motion: reduce) {
    .interactive-hero :is(.home-title a, .home-tab, .home-tab-fill, .home-btn-primary, .home-btn-secondary), .home-title a::after { transition: none !important; }
  }

  /* Hero segmented tabs */
  .home-tab {
    scroll-margin-top: 6rem;
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.42rem 0.78rem;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 500;
    color: var(--lp-muted);
    transition: color 150ms ease-out, background-color 150ms ease-out, transform 150ms ease-out;
  }
  .home-tab:hover { color: var(--lp-ink); }
  .home-tab:active { transform: scale(0.96); }
  .home-tab[aria-selected="true"] {
    color: var(--lp-ink);
    background: rgb(from var(--lp-tone) r g b / 0.09);
    box-shadow: inset 0 0 0 1px rgb(from var(--lp-tone) r g b / 0.08);
  }
  .home-tab-fill {
    position: absolute;
    inset: 0;
    transform-origin: left;
    scale: 0 1;
    background: rgb(from var(--lp-tone) r g b / 0.06);
    pointer-events: none;
    transition: scale 60ms linear;
  }

  .home-thumb {
    position: relative;
    aspect-ratio: 16 / 10;
    border-radius: 12px;
    overflow: hidden;
    background: #111113;
  }
  .home-thumb::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    box-shadow: inset 0 0 0 1px oklch(1 0 0 / 0.1);
  }
  .home-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
    display: block;
    transition: transform 240ms cubic-bezier(0.2, 0, 0, 1);
  }
  {% for a in this.frontmatter.agents %}
  #agents:has(input[value="{{forloop.index}}"]:checked) [data-panel="{{forloop.index}}"] { display:block; }
  {% endfor %}
  .customer-mark { display: grid; place-items: center; opacity: .6; }
  .customer-mark:hover { opacity: .8; }
  .customer-mark img { grid-area: 1 / 1; object-fit: contain; }
  .customer-mark img + img { opacity: 0; }
  @media (prefers-reduced-motion: no-preference) {
    .customer-mark img:not(:only-child) { animation: customer-fade 10s ease-in-out var(--delay) infinite alternate backwards; }
    .customer-mark img:nth-child(2) { animation-direction: alternate-reverse; }
    .customer-logos:hover img:not(:only-child) { animation-play-state: paused; }
    @keyframes customer-fade {
      0%, 46% { opacity: 1; }
      54%, 100% { opacity: 0; }
    }
  }

  .home-product {
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    background: var(--lp-surface);
    overflow: hidden;
  }
  .home-product .product-art {
    box-sizing: content-box;
    padding: 4% 4% 6%;
    mask-image: linear-gradient(black 73%, transparent);
  }
  .home-product .product-art > * { filter: saturate(.2) contrast(.94); }
  .home-product:is(:hover, :focus-visible) .product-art > * { filter: none; }
  @media (width < 40rem) {
    .home-product { display:grid; grid-template-columns:30% 1fr; align-items:center; gap:12px; padding:12px; }
    .home-product .product-art { border-radius:6px; }
    .home-product > div:last-child { padding:0; }
    .home-product > div:last-child p { font-size:13px; line-height:1.45; }
  }
  .home-product:is(:hover, :focus-visible) { border-color: var(--lp-muted); }
  @media (prefers-reduced-motion: no-preference) {
    .home-product .product-art > * { transition: filter 240ms ease-out; }
    .home-product:is(:hover, :focus-visible) {
      .preview-message { animation: receive-alert 420ms ease-out; }
      .preview-logs { animation: log-scroll 520ms ease-out; }
      .preview-line { animation: draw-line 900ms ease-out; }
      .preview-cursor { animation: place-order 1s ease-out; }
      .preview-click { animation: click-ring 460ms 540ms ease-out; }
      .preview-errors { animation: raise-bars 560ms ease-out; }
      .preview-spans path { animation: draw-line 520ms var(--delay, 0ms) ease-out backwards; }
      .preview-highlight { animation: highlight-row 620ms var(--delay, 0ms) ease-out; }
      .preview-probes { animation: check-probes 800ms ease-out; }
    }
    @keyframes receive-alert { from { opacity: .4; transform: translateY(14px); } }
    @keyframes raise-bars { from { transform: scaleY(.1); } }
    @keyframes highlight-row { 40% { opacity: 1; } }
    @keyframes check-probes { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
    @keyframes log-scroll { from { transform: translateY(28px); } }
    @keyframes draw-line { from { stroke-dashoffset: 1; } }
    @keyframes place-order {
      from { transform: translate(-58px, -38px); }
      54%, 72% { transform: translate(-7px, -5px); }
    }
    @keyframes click-ring {
      from { opacity: 1; transform: scale(.2); }
      to { opacity: 0; transform: scale(1.3); }
    }
  }

  /* Request-context scroll-triggered micro-animations (borrowed from /, respects reduced motion) */
  .home-ctx-anim .ctx-status, .home-ctx-anim .ctx-body > span { transition: opacity 280ms ease-out, filter 280ms ease-out; }
  .home-ctx-anim .ctx-status { transition-delay: 120ms; }
  .home-ctx-anim .ctx-body > span { transition-delay: 650ms; }
  .home-ctx-anim:not(.play) .ctx-status, .home-ctx-anim:not(.play) .ctx-body > span { opacity: 0; filter: blur(4px); }
  .home-ctx-anim.play .ctx-dot { animation: home-dot-drop 1.2s ease-out calc(200ms + var(--i) * 18ms) both; }
  .home-ctx-anim.play .ctx-dot.kept { animation-name: home-dot-keep; }
  @keyframes home-dot-drop { 0%, 100% { background: rgb(from var(--lp-tone) r g b / 0.12); } 18%, 50% { background: rgb(251 113 133 / 0.85); } }
  @keyframes home-dot-keep { 0% { background: rgb(from var(--lp-tone) r g b / 0.12); } 18%, 100% { background: rgb(251 113 133); } }
  .home-ctx-anim .ctx-hl { transition: background-color 350ms ease-out 1.4s; }
  .home-ctx-anim:not(.play) .ctx-hl { background-color: transparent; }

  /* Routines pill marquee */
  @keyframes home-drift { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .home-track { display: flex; width: max-content; gap: 0.625rem; animation: home-drift var(--dur, 40s) linear infinite; }
  .home-track.rev { animation-direction: reverse; }
  .home-routines:hover .home-track, .home-routines:focus-within .home-track { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) {
    .home-track { animation: none; }
  }

  .demo-controls { display: none; }
  @media (width < 80rem) {
    #nav-links, #nav-actions { padding: .5rem; }
    #nav-links .nav-dropdown-panel > .flex-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(145px, 100%), 1fr)); }
    #nav-links .nav-dropdown-panel > .flex-col p { grid-column: 1 / -1; }
    #nav-links .nav-dropdown-panel > .flex-col a { padding-inline: .5rem; gap: .5rem; font-size: 14px; white-space: normal; }
    #header.menu-open { max-height: 100dvh; overflow-y: auto; overscroll-behavior: contain; background: var(--color-bgBase); }
    #header.menu-open nav > div:first-child { position: sticky; top: 0; z-index: 1; background: inherit; }
    #header.menu-open nav { position: static; background: inherit; }
  }
  @media (width < 64rem) {
    .home :is(.home-btn-primary, .home-btn-secondary, .home-tab, [data-playback], [name=agtab] + span),
    #ms-consent [data-choice] { min-height: 44px; }
    .home [data-playback] { min-width: 44px; }
    .home [data-copy] { width: 44px; height: 44px; top: 0; inset-inline-end: 0; }
    .home-query summary { min-height: 44px; }
    .home-bar:has(.demo-controls) { height: 44px; padding-right: 4px; }
    .demo-controls { display: flex; margin-left: auto; }
    .demo-controls button { padding-inline: 12px; min-height: 44px; font-size: 13px; font-weight: 500; cursor: pointer; }
    .demo-controls button:active { color: var(--lp-blue); }
    .demo-viewport:has(demo-scene[data-zoom]) { overflow: auto; width: 100%; height: 55dvh; }
    .demo-viewport demo-scene[data-zoom] { width: 1100px; height: auto; bottom: auto; }
    .home-intro { align-items: center; }
    .home-intro .hero-note { display: flex; flex-wrap: wrap; align-items: center; column-gap: .5rem; }
    .hero-note a { display: inline-flex; align-items: center; min-height: 44px; margin-block: -10px; }
    .hero-note > span { display: none; }
    .home-title a::after, .home .hero-action { display: none; }
    .home .home-link { min-height: 44px; margin-block: -8px; }
    .home .home-hero-art img { height: 460px; }
    .home-pricing .bill-range { min-height: 44px; margin-block: -6px; }
    .home-pricing :is(summary, .plan-action) { min-height: 44px; }
    .home-pricing [data-vendor] img { filter: brightness(0); }
    [data-theme="dark"] .home-pricing [data-vendor] img { filter: brightness(0) invert(1); }
  }
  @media (width < 48rem) {
    .home-pricing #bill > .grid { gap: .75rem; }
    .home-pricing .bill-total { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .5rem; }
    .home-pricing .bill-total > p { margin: 0; }
    .home-pricing .bill-total > p:is(:first-child, :last-of-type) { width: 100%; }
    .home-pricing .bill-total > p:last-of-type { order: 1; }
    .home-pricing #bill_estimate { font-size: 2.25rem; }
  }
  @media (width < 40rem) {
    .home .home-wrap { padding-inline: clamp(16px, 5vw, 24px); }
    .home > section.home-divider { padding-block: 2.75rem; }
    .home .home-wrap:is(.space-y-10, .space-y-14) > :not(:last-child) { margin-block-end: 1.5rem; }
    .home .home-hero { padding-block: 2rem; }
    .home-intro { gap: 1.25rem; padding-bottom: 1.25rem; }
    .home-intro > div:last-child { gap: 1rem; }
    .home-intro h1 { font-size: clamp(26px, 8.5vw, 46px); line-height: 1.1; }
    .home-intro .font-mono { font-size: clamp(10px, 2.9vw, 12px); }
    .home-intro p { text-wrap: pretty; }
    .home-intro .hero-note { justify-content: center; row-gap: 4px; }
    .home-query pre { white-space: pre-line; overflow-wrap: anywhere; }
    .home :is(.home-btn-primary, .home-btn-secondary) { flex: 1 0 auto; padding-inline: .75rem; }
    .home .customer-logos { margin-top: 1.25rem; padding-top: 1.25rem; gap: 1rem; }
    .home-shots { position: relative; }
    .home-shots li { width: 100%; position: relative; scroll-snap-stop: always; }
    .home-shots p { padding-right: 96px; min-height: 44px; }
    .home-shots button { width: 44px; height: 44px; display: grid; place-items: center; border: 1px solid var(--lp-border); border-radius: 50%; background: var(--lp-surface); }
    .home-shots button:active { background: var(--lp-border); }
    .home-stats > div { display: flex; gap: 12px; justify-content: space-between; align-items: center; padding: 1rem; }
    .home-stats p:first-child { font-size: 1.25rem; white-space: nowrap; margin: 0; }
    .home-stats p:last-child { text-align: right; }
    .home :is(figure, [data-home-ctx] .p-6, [data-home-ctx] .px-6, #start .p-6) { padding: 1rem; }
    [data-home-ctx] pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 12px; }
    [data-home-ctx] pre > span { padding-inline: .65rem; }
    [data-home-ctx] .ctx-hl { width: auto; flex-direction: column; gap: 0; }
    [data-home-ctx] .ctx-hl span:last-child { text-align: right; }
    .home-pricing .bill-range + div span:nth-last-child(2) { translate: -85% 0; }
    .home-pricing #bill { box-shadow: 0 8px 26px -14px #13274b33; }
  }

</style>

<script src="/assets/js/demo-scene.js?v=5" data-width="1180" data-height="820" defer></script>

<div class="home">

  <!-- Hero -->
  <section class="home-hero relative overflow-hidden pt-14 sm:pt-20 pb-14 sm:pb-20">
    <div aria-hidden="true" class="home-hero-art">
      <img class="dark:hidden" src="/assets/img/home/art/hero-morning.webp" alt="" width="2464" height="1856" fetchpriority="high">
      <img class="hidden dark:block" src="/assets/img/home/art/hero-night.webp" alt="" width="1456" height="816" fetchpriority="high">
    </div>
    <div class="home-wrap relative z-10">
      <div class="home-intro grid md:grid-cols-[1.05fr_0.95fr] gap-8 md:gap-12 items-end pb-10 sm:pb-12">
        <div class="space-y-4">
          <p class="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider home-muted">
            <span class="size-1.5 rounded-full bg-sky-400" aria-hidden="true"></span>
            {{ "home.eyebrow" | t: default: "AI SRE + Open-Source Observability" }}
          </p>
          <h1 class="home-title text-[clamp(2.5rem,4.6vw,3.5rem)] font-[550] leading-[1.04] tracking-[-0.025em] text-balance home-ink">
            <a href="#know" data-note="{{ "home.note_know" | t: default: "41 shipments stuck · HTTP 200" }}">{{ "tagline.know" | t: default: "Know what's happening." }}</a><br>
            <span class="home-muted"><a href="#prove" data-note="{{ "home.note_prove" | t: default: "PR #214 · p95 840 ms → 210 ms" }}">{{ "tagline.prove" | t: default: "Prove it." }}</a> <a href="#fix" data-note="{{ "home.note_fix" | t: default: "✓ Pull request #491 opened" }}">{{ "tagline.fix" | t: default: "Fix it." }}</a></span>
          </h1>
        </div>
        <div class="flex flex-col md:items-end md:text-right gap-5">
          <p class="max-w-[56ch] text-[16px] lg:text-[17px] font-medium leading-[1.5] home-muted text-balance">
            {{ "home.lead" | t: default: "Catch issues, verify PRs and continuously improve production with an AI SRE and observability data lake." }}
          </p>
          <div class="flex flex-wrap items-center md:justify-end gap-2.5">
            <a href="https://calendar.app.google/3pKCtDyskyfYhfxC8" target="_blank" rel="noopener noreferrer" class="home-btn-secondary" data-tracking="home-talk-engineer" data-reddit-event="ScheduleDemo"><span>{{ "cta.engineer" | t: default: "Talk to an engineer" }}</span><svg class="hero-action size-3.5" aria-hidden="true"><use href="/assets/deps/sprite.svg#calendar"></use></svg></a>
            <a href="https://app.monoscope.tech/login?screen_hint=signup" class="home-btn-primary" data-tracking="home-start-hero" data-reddit-event="SignUp"><span>{{ "cta.start" | t: default: "Start for free" }}</span><svg class="hero-action size-3.5" aria-hidden="true"><use href="/assets/deps/sprite.svg#arrow-right"></use></svg></a>
          </div>
          <p class="hero-note text-[12.5px] home-muted tabular-nums">{{ "home.free_note" | t: default: "10k events/day free · No credit card" }} <span>·</span> <a href="https://app.monoscope.tech/p/00000000-0000-0000-0000-000000000000/log_explorer" class="underline underline-offset-4 hover:decoration-2" data-tracking="home-playground" data-reddit-event="ViewContent">{{ "home.playground" | t: default: "Try the live playground" }}</a></p>
        </div>
      </div>

      <!-- Mobile swipeable product strip -->
      <div class="home-shots sm:hidden">
        <ul id="home-screens" aria-label="{{ "home.screens_label" | t: default: "Product screens" }}" class="flex gap-3.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]">
          {% assign shots = "alerts|The alert lands in Slack with the failing request;requests|Request and response bodies, next to the trace;ai-sre|The AI SRE finds the cause and opens the fix;countries|Traffic by country on your dashboard;session-replay|What the customer saw" | split: ";" %}
          {% for sh in shots %}{% assign f = sh | split: "|" %}{% assign label = f[0] | prepend: "home.shots." | t: default: f[1] %}
          <li class="snap-start shrink-0 space-y-2.5">
            <div class="home-thumb">
              {% if f[0] == "countries" %}
              <svg class="absolute top-1/2 -translate-y-1/2 w-full overflow-hidden" viewBox="64 2256 727 398" role="img" aria-label="{{label}}">
                <image href="/assets/demos/img/dashboard-overview.webp?v=2" width="1180" height="2710"/>
              </svg>
              {% else %}
              <img src="/assets/img/home/capabilities/{{f[0]}}.webp?v=5" alt="{{label}}" width="1280" height="800" loading="lazy">
              {% endif %}
            </div>
            <p class="flex items-center text-[13px] home-muted"><span>{{label}}</span><span class="sr-only">{{forloop.index}}/{{forloop.length}}</span></p>
          </li>
          {% endfor %}
        </ul>
        <div class="absolute right-0 bottom-0 flex gap-1">
          {% assign directions = "Previous,Next" | split: "," %}
          {% for direction in directions %}
          <button type="button" aria-controls="home-screens" aria-label="{% if forloop.first %}{{ "home.prev_screen" | t: default: "Previous product screen" }}{% else %}{{ "home.next_screen" | t: default: "Next product screen" }}{% endif %}">
            <svg class="size-4{% if forloop.first %} rotate-180{% endif %}" aria-hidden="true"><use href="/assets/deps/sprite.svg#arrow-right"></use></svg>
          </button>
          {% endfor %}
        </div>
      </div>

      <!-- Desktop full-width obsidian frame -->
      <div class="hidden sm:block relative" data-home-tabs>
        <div class="home-frame" style="--frame-glow: oklch(0.62 0.14 255 / 0.22);">
          <div class="home-frame-inner">
            <div class="flex items-center justify-between gap-4 px-3.5 py-2.5 home-bar">
              <button type="button" data-playback class="grid size-8 shrink-0 place-items-center cursor-pointer rounded-md home-muted hover:bg-(--lp-tone)/[0.08]" aria-label="{{ "home.pause_demo" | t: default: "Pause demo" }}">
                <svg class="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2h3v12H4zM9 2h3v12H9z"/></svg>
              </button>
              <div role="tablist" aria-label="{{ "home.demos_label" | t: default: "Product demos" }}" class="flex items-center gap-1">
                {% for s in this.frontmatter.hero_tabs %}
                <button type="button" role="tab" id="home-tab-{{s.id}}" aria-controls="home-panel-{{s.id}}" aria-selected="{% if forloop.first %}true{% else %}false{% endif %}" {% unless forloop.first %}tabindex="-1"{% endunless %} class="home-tab">
                  <span data-fill aria-hidden="true" class="home-tab-fill"></span>
                  <svg class="relative size-3.5 opacity-80" aria-hidden="true"><use xlink:href="/assets/deps/sprite.svg#{{s.icon}}"></use></svg>
                  <span class="relative whitespace-nowrap">{% assign tk = s.id | prepend: "home.tabs." %}{% if s.short %}<span class="lg:hidden">{{ tk | append: ".short" | t: default: s.short }}</span><span class="hidden lg:inline">{{ tk | append: ".label" | t: default: s.label }}</span>{% else %}{{ tk | append: ".label" | t: default: s.label }}{% endif %}</span>
                </button>
                {% endfor %}
              </div>
              <span class="hidden lg:inline-block font-mono text-[11px] home-muted">app.monoscope.tech</span>
            </div>
            <div class="home-panels">
              {% for s in this.frontmatter.hero_tabs %}
              <div role="tabpanel" id="home-panel-{{s.id}}" aria-labelledby="home-tab-{{s.id}}" {% unless forloop.first %}hidden{% endunless %} class="relative bg-[#0f0f11]" style="aspect-ratio: 1180 / 820;">
                <demo-scene src="{{s.demo}}" class="absolute inset-0"></demo-scene>
              </div>
              {% endfor %}
            </div>
          </div>
        </div>
        <script>
        (() => {
          const root = document.querySelector('[data-home-tabs]'), tabs = [...root.querySelectorAll('[role=tab]')];
          const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
          const hero = root.closest('section'), track = root.querySelector('[role=tablist]');
          const classic = new URLSearchParams(location.search).get('hero') === 'classic';
          const reduced = matchMedia('(prefers-reduced-motion: reduce)');
          const screens = document.getElementById('home-screens');
          hero.querySelectorAll('[aria-controls="home-screens"]').forEach((button, i) => {
            button.onclick = () => {
              const step = screens.children[1].offsetLeft - screens.children[0].offsetLeft;
              const n = screens.children.length;
              const next = (Math.round(screens.scrollLeft / step) + (i ? 1 : -1) + n) % n;
              screens.scrollTo({ left: next * step, behavior: reduced.matches || Math.abs(next * step - screens.scrollLeft) > step * 1.5 ? 'instant' : 'smooth' });
            };
          });
          const playback = root.querySelector('[data-playback]');
          const playbackLabel = paused => {
            playback.title = paused ? '{{ "home.play_demo" | t: default: "Play demo" }}' : '{{ "home.pause_demo" | t: default: "Pause demo" }}';
            playback.setAttribute('aria-label', playback.title);
            playback.querySelector('path').setAttribute('d', paused ? 'M4 2l10 6-10 6z' : 'M4 2h3v12H4zM9 2h3v12H9z');
          };
          playbackLabel(reduced.matches);
          reduced.addEventListener('change', e => playbackLabel(e.matches));
          playback.addEventListener('click', async () => {
            await customElements.whenDefined('demo-scene');
            const paused = !panels[cur].querySelector('demo-scene').hasAttribute('paused');
            root.querySelectorAll('demo-scene').forEach(scene => scene.setPaused(paused));
            playbackLabel(paused);
          });
          const marker = document.createElement('span');
          const position = () => {
            const tab = tabs[cur];
            marker.style.width = tab.offsetWidth + 'px';
            marker.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
          };
          let cur = 0;
          const title = hero.querySelector('h1');
          if (classic) {
            title.querySelectorAll('a').forEach(a => a.replaceWith(a.textContent));
          } else {
            hero.classList.add('interactive-hero');
            const highlight = link => {
              title.querySelector('[data-active]')?.removeAttribute('data-active');
              link?.setAttribute('data-active', '');
            };
            title.querySelectorAll('a').forEach(link => {
              link.onpointerenter = e => { if (e.pointerType === 'mouse') highlight(link); };
              link.onpointerleave = () => highlight(title.querySelector(':focus-visible'));
              link.onfocus = () => { if (link.matches(':focus-visible')) highlight(link); };
              link.onblur = () => highlight(null);
            });
            const lamp = document.createElement('span');
            lamp.className = 'home-lamp';
            hero.querySelector('.home-hero-art').append(lamp);
            const intro = title.closest('.grid');
            intro.onpointermove = e => {
              if (e.pointerType !== 'mouse' || reduced.matches || !lamp.offsetWidth) return;
              lamp.style.setProperty('--angle', (lamp.getBoundingClientRect().top - e.clientY) * .032 + 'deg');
            };
            intro.onpointerleave = () => lamp.style.removeProperty('--angle');
            track.classList.add('home-tab-track');
            marker.className = 'home-tab-marker';
            track.prepend(marker);
            new ResizeObserver(position).observe(track);
            position();
          }
          const select = (i, focus, auto) => {
            const previous = cur;
            cur = (i + tabs.length) % tabs.length;
            if (previous === cur) return;
            tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur); t.tabIndex = k === cur ? 0 : -1; panels[k].hidden = k !== cur; });
            if (focus) tabs[cur].focus();
            if (!classic) {
              const from = marker.getBoundingClientRect();
              position();
              if (!reduced.matches && from.width) {
                const offset = from.left - track.getBoundingClientRect().left;
                marker.animate([{transform:'translateX(' + offset + 'px) scaleX(' + from.width / tabs[cur].offsetWidth + ')'}, {transform:marker.style.transform}], {duration:240, easing:'cubic-bezier(.2,0,0,1)'});
              }
            }
            if (auto && classic) panels[cur].animate({opacity:[0, 1]}, {duration:180, easing:'ease-out'});
          };
          const selectLinkedTab = () => {
            const index = tabs.findIndex(tab => '#' + tab.id === location.hash);
            if (index >= 0) select(index);
          };
          selectLinkedTab();
          window.addEventListener('hashchange', selectLinkedTab);
          tabs.forEach((t, k) => {
            const fill = t.querySelector('[data-fill]'), demo = panels[k].querySelector('demo-scene');
            t.addEventListener('click', () => select(k));
            demo.addEventListener('progress', e => { fill.style.scale = e.detail + ' 1'; });
            demo.addEventListener('loop', () => { fill.style.scale = '0 1'; if (k === cur && location.hash !== '#' + t.id && !reduced.matches && (classic || !track.matches(':hover, :focus-within'))) select(k + 1, false, true); });
          });
          track.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); select(cur + d, true); } });
        })();
        </script>
      </div>

      <!-- Quiet customer logo strip -->
      <div class="customer-logos mt-10 pt-8 border-t border-(--lp-tone)/[0.07] grid grid-cols-4 sm:grid-cols-8 gap-6 items-center">
        <p class="col-span-full text-center text-[13px] home-muted">{{ "home.trusted" | t: default: "Trusted by engineering teams at" }}</p>
        {% assign customers = "Andela|andela.svg,Partna|partna.svg|Woodcore|woodcore-logo-full.svg|0s,Grovepay|grovepay.svg,Sameday|sameday.svg|Shipbubble|shipbubble.svg|-2.5s,Platnova|platnova.png|Corona Management Systems|coronams-logo.svg|5s,Payfonte|payfonte.svg,Thepeer|thepeer.svg|Community Fluency|community_fluency.png|2.5s,Blockradar|blockradar-full.svg" | split: "," %}
        {% for c in customers %}{% assign cn = c | split: "|" %}
        <div class="customer-mark"{% if cn[3] %} style="--delay: {{cn[4]}}"{% endif %}>
          <img src="/assets/img/customers/{{cn[1]}}" alt="{{cn[0]}}" loading="lazy" class="h-5 sm:h-6 w-auto brightness-0 dark:invert">
          {% if cn[3] %}<img src="/assets/img/customers/{{cn[3]}}" alt="{{cn[2]}}" loading="lazy" class="h-5 sm:h-6 w-auto brightness-0 dark:invert">{% endif %}
        </div>
        {% endfor %}
      </div>
    </div>
  </section>

  <!-- 2. PROOF STRIP (directly after hero, subtle architectural dot-grid backdrop) -->
  <section class="home-divider relative py-16 sm:py-20 overflow-hidden">
    <div aria-hidden="true" class="home-dotgrid absolute inset-0 pointer-events-none"></div>
    <div class="home-wrap relative z-10 space-y-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 class="max-w-4xl text-3xl md:text-4xl font-medium leading-[1.25] tracking-[-0.02em] text-balance home-ink">
          {{ "home.proof_title" | t: default: "monoscope watches, fixes and improves production," }}<br class="hidden lg:block">
          <span class="home-muted">{{ "home.proof_sub" | t: default: "so your engineers can focus on building." }}</span>
        </h2>
        <a href="https://www.trustpilot.com/review/apitoolkit.io" target="_blank" rel="noopener noreferrer" class="home-link text-[13px]">
          <span class="inline-flex gap-0.5" aria-hidden="true">{% for i in (1..5) %}<svg class="size-3.5 text-[#00b67a]"><use xlink:href="/assets/deps/sprite.svg#star"></use></svg>{% endfor %}</span>
          <span>{{ "home.trustpilot" | t: default: "4.5/5 on Trustpilot" }}</span>
        </a>
      </div>

      <div class="rounded-2xl border border-(--lp-tone)/[0.08] home-surface backdrop-blur-sm overflow-hidden">
        <div class="home-stats grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-(--lp-tone)/[0.08]">
          <div class="p-6 space-y-1"><p class="text-3xl font-medium tracking-tight home-ink">{{ "home.stat_oss" | t: default: "Open source" }}</p><p class="text-[14.5px] home-muted">AGPL 3.0</p></div>
          <div class="p-6 space-y-1"><p class="text-3xl font-medium tracking-tight tabular-nums home-ink">20x</p><p class="text-[14.5px] home-muted">{{ "home.stat_mttr" | t: default: "faster MTTR at Blockradar" }}</p></div>
          <div class="p-6 space-y-1"><p class="text-3xl font-medium tracking-tight tabular-nums home-ink">780+</p><p class="text-[14.5px] home-muted">{{ "home.stat_otel" | t: default: "OpenTelemetry integrations" }}</p></div>
        </div>
        <div class="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-(--lp-tone)/[0.08] border-t border-(--lp-tone)/[0.08]">
          {% assign reviews = "sebastian_zwach.jpeg|Sebastian Zwach|Founder of Neorent GmbH|Easy onboarding and they added an integration just for our use case, thanks again! We didn’t have insights into our API load before and this helps very much.;joshua.jpeg|Joshua Chinemezum|CEO of Platnova|We had a major incident, and our tech support could see via monoscope which third-party integration partner was responsible, and could take action without needing the engineering team’s help." | split: ";" %}
          {% for r in reviews %}{% assign f = r | split: "|" %}{% assign rk = f[0] | split: "." | first | prepend: "home.reviews." %}
          <figure class="p-6 flex flex-col gap-5 justify-between">
            <blockquote class="text-base md:text-[17px] leading-[1.6] home-ink text-pretty flex-1">“{{ rk | append: ".quote" | t: default: f[3] }}”</blockquote>
            <figcaption class="flex items-center gap-3">
              <img class="size-9 rounded-lg grayscale object-cover ring-1 ring-(--lp-tone)/10" src="/assets/img/love/sm/{{f[0] | split: '.' | first}}.webp" width="120" height="120" loading="lazy" decoding="async" alt="{{f[1]}}">
              <div class="text-[14.5px]"><span class="home-ink font-medium">{{f[1]}}</span><span class="home-muted">, {{ rk | append: ".title" | t: default: f[2] }}</span></div>
            </figcaption>
          </figure>
          {% endfor %}
        </div>
      </div>
    </div>
  </section>

  <!-- 3. CAPABILITIES -->
  <section id="capabilities" class="home-divider py-16 sm:py-20">
    <div class="home-wrap space-y-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 class="text-[28px] font-medium leading-[1.28] tracking-[-0.015em] home-ink">
          {{ "home.cap_title" | t: default: "One data lake for" }} <span class="home-muted">{{ "home.cap_sub" | t: default: "every production signal." }}</span>
        </h2>
        <a href="{{ "/docs/" | lang_url }}" class="home-link">{{ "home.explore_platform" | t: default: "Explore the platform" }} <span aria-hidden="true">→</span></a>
      </div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        {% for c in this.frontmatter.capabilities %}{% assign ck = c.preview | prepend: "home.capabilities." %}{% assign calt = ck | append: ".alt" | t: default: c.visual_alt %}
        <a href="{{ c.link | lang_url }}" class="home-product" aria-labelledby="product-{{forloop.index}}">
          {% render "default/components/product-preview", preview:c.preview, alt:calt %}
          <div class="p-4 xl:p-5 space-y-1.5">
            <h3 id="product-{{forloop.index}}" class="flex items-center justify-between gap-1 text-[15px] xl:text-[16px] font-medium home-ink">{{ ck | append: ".title" | t: default: c.title }} <span class="home-muted" aria-hidden="true">→</span></h3>
            <p class="text-[14px] leading-[1.55] home-muted text-pretty">{{ ck | append: ".details" | t: default: c.details }}</p>
          </div>
        </a>
        {% endfor %}
      </div>
    </div>
  </section>

  <!-- 4. WHY REQUEST CONTEXT MATTERS (with scroll-triggered micro-animations from /) -->
  <section id="request-context" class="home-divider py-16 sm:py-24">
    <div class="home-wrap space-y-10">
      <div class="grid lg:grid-cols-2 gap-6 items-end">
        <h2 class="text-[28px] font-medium leading-[1.28] tracking-[-0.015em] home-ink">
          200 OK. <span class="text-sky-800 dark:text-sky-400">{{ "home.ctx_title" | t: default: "41 orders stuck." }}</span>
        </h2>
        <p class="text-[15px] leading-[1.6] home-muted max-w-[56ch] text-pretty">
          {{ "home.ctx_lead" | t: default: "monoscope keeps API requests and responses alongside your logs and traces, so you and your AI can investigate with full context." }}
        </p>
      </div>

      <div class="rounded-2xl border border-(--lp-tone)/[0.08] home-surface overflow-hidden" data-home-ctx>
        <div class="px-6 py-4 border-b border-(--lp-tone)/[0.08] bg-(--lp-tone)/[0.02] flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <span class="font-mono text-[11.5px] uppercase tracking-wider text-sky-800 dark:text-sky-400/90">{{ "home.ctx_example" | t: default: "Example investigation" }}</span>
          <p class="text-[14px] home-ink">{{ "home.ctx_scenario" | t: default: 'A shipping service returns 200 OK but leaves out <code class="font-mono home-ink">tracking_id</code>. 41 orders are stuck.' }}</p>
        </div>

        <div class="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-(--lp-tone)/[0.08]">
          <div class="p-6 flex flex-col justify-between gap-5">
            <div class="space-y-3">
              <h3 class="text-[15px] font-medium home-ink"><span class="font-mono text-[12px] text-sky-800 dark:text-sky-400/80 me-2.5">01</span>{{ "home.ctx_missing_payloads" | t: default: "Missing payloads" }}</h3>
              <dl class="space-y-1.5 text-[13px] font-mono">
                <div class="flex justify-between home-muted"><dt>POST /v1/shipments</dt><dd class="ctx-status home-ink">200 OK</dd></div>
                <div class="flex justify-between home-muted"><dt>{{ "home.ctx_body" | t: default: "Response body" }}</dt><dd class="ctx-body text-rose-800 dark:text-rose-400/90"><span>{{ "home.ctx_unavailable" | t: default: "{ unavailable }" }}</span></dd></div>
              </dl>
            </div>
            <p class="rounded-lg bg-(--lp-tone)/[0.03] px-3.5 py-2.5 text-[13px] home-muted ring-1 ring-(--lp-tone)/[0.06]"><span class="text-rose-800 dark:text-rose-400/90 font-medium">{{ "home.ctx_ai_body" | t: default: "AI without body:" }}</span> “{{ "home.ctx_ai_body_quote" | t: default: "Supplier returned 200. Check your code." }}”</p>
          </div>

          <div class="p-6 flex flex-col justify-between gap-5">
            <div class="space-y-3">
              <h3 class="text-[15px] font-medium home-ink"><span class="font-mono text-[12px] text-sky-800 dark:text-sky-400/80 me-2.5">02</span>{{ "home.ctx_sampled" | t: default: "Sampled requests" }}</h3>
              <div class="grid grid-cols-14 gap-1.5 max-w-[15rem]" aria-hidden="true">{% for i in (1..41) %}<span style="--i:{{i}}" class="ctx-dot size-1.5 rounded-full {% if i == 3 or i == 18 or i == 36 %}kept bg-rose-400{% else %}bg-(--lp-tone)/[0.12]{% endif %}"></span>{% endfor %}</div>
              <p class="text-[13px] home-muted">{{ "home.ctx_kept" | t: default: "Only 3 of 41 failures retained." }}</p>
            </div>
            <p class="rounded-lg bg-(--lp-tone)/[0.03] px-3.5 py-2.5 text-[13px] home-muted ring-1 ring-(--lp-tone)/[0.06]"><span class="text-rose-800 dark:text-rose-400/90 font-medium">{{ "home.ctx_ai_sample" | t: default: "AI on sample:" }}</span> “{{ "home.ctx_ai_sample_quote" | t: default: "Only a few errors. Probably noise." }}”</p>
          </div>

          <div class="p-6 flex flex-col justify-between gap-5">
            <div class="space-y-3">
              <h3 class="text-[15px] font-medium home-ink"><span class="font-mono text-[12px] text-sky-800 dark:text-sky-400/80 me-2.5">03</span>{{ "home.ctx_retention" | t: default: "Short retention" }}</h3>
              <div class="flex items-center gap-2 pt-2">
                <span class="h-0.5 flex-1 border-t border-dashed border-(--lp-tone)/[0.2]"></span>
                <span class="h-4 w-px bg-(--lp-tone)/[0.35]"></span>
                <span class="h-0.5 w-24 bg-sky-400/80"></span>
              </div>
              <p class="flex justify-between text-[12.5px] home-muted"><span>{{ "home.ctx_lost" | t: default: "Earlier history lost" }}</span><span class="home-ink">{{ "home.ctx_15d" | t: default: "Last 15 days" }}</span></p>
            </div>
            <p class="rounded-lg bg-(--lp-tone)/[0.03] px-3.5 py-2.5 text-[13px] home-muted ring-1 ring-(--lp-tone)/[0.06]"><span class="text-rose-800 dark:text-rose-400/90 font-medium">{{ "home.ctx_ai_window" | t: default: "AI on 15d window:" }}</span> “{{ "home.ctx_ai_window_quote" | t: default: "No previous occurrence found." }}”</p>
          </div>
        </div>

        <div class="p-6 border-t border-(--lp-tone)/[0.08] bg-(--lp-tone)/[0.015] grid lg:grid-cols-[1.25fr_1fr] gap-6 items-center">
          <div class="rounded-xl overflow-hidden home-inset ring-1 ring-(--lp-tone)/[0.08]">
            <p class="px-4 py-2 font-mono text-[11.5px] home-muted border-b border-(--lp-tone)/[0.07]">{{ "home.ctx_diff" | t: default: "Response body · before / after 07:52" }}</p>
            <pre class="py-3 text-[13px] leading-[1.6] font-mono home-ink overflow-x-auto [&>span]:block [&>span]:px-4"><span><span class="home-muted">HTTP/1.1</span> 200 OK</span><span>{</span><span>  <span class="text-sky-800 dark:text-sky-300/90">"shipment_id"</span>: <span class="text-amber-800 dark:text-amber-200/90">"shp_7Hk2m9"</span>,</span><span>  <span class="text-sky-800 dark:text-sky-300/90">"status"</span>: <span class="text-amber-800 dark:text-amber-200/90">"acknowledged"</span>,</span><span class="ctx-hl flex! justify-between gap-6 w-max min-w-full! bg-rose-500/15"><span class="text-rose-800 dark:text-rose-300 line-through decoration-rose-400/60">  "tracking_id": "AX-99812-NG",</span><span class="text-rose-800 dark:text-rose-300/90 whitespace-nowrap">{{ "home.ctx_missing_since" | t: default: "missing since 07:52" }}</span></span><span>  <span class="text-sky-800 dark:text-sky-300/90">"eta"</span>: <span class="text-amber-800 dark:text-amber-200/90">"2026-10-09"</span></span><span>}</span></pre>
          </div>
          <div class="space-y-4">
            <p class="font-mono text-[11.5px] uppercase tracking-wider text-emerald-800 dark:text-emerald-400/90">{{ "home.ctx_with" | t: default: "With monoscope" }}</p>
            <p class="text-[18px] font-medium leading-[1.4] home-ink text-pretty">“{{ "home.ctx_answer" | t: default: 'The shipping service stopped sending <code class="font-mono text-[16px]">tracking_id</code>. All 41 failures started at 07:52.' }}”</p>
            <div class="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-4 space-y-1">
              <p class="flex items-center gap-2 text-[14px] font-medium home-ink"><svg class="size-4 text-emerald-800 dark:text-emerald-400" aria-hidden="true"><use href="/assets/deps/sprite.svg#github"></use></svg>{{ "home.ctx_pr" | t: default: "monoscope opened PR #491" }}</p>
              <p class="text-[13.5px] home-muted">{{ "home.ctx_pr_body" | t: default: 'Fall back when <code class="font-mono text-[12.5px] home-ink">tracking_id</code> is absent — ready for review.' }}</p>
            </div>
          </div>
        </div>
        <script>
        (() => {
          const el = document.querySelector('[data-home-ctx]');
          if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
          el.classList.add('home-ctx-anim');
          new IntersectionObserver(([e], o) => { if (e.isIntersecting) { el.classList.add('play'); o.disconnect(); } }, { threshold: 0.3 }).observe(el);
        })();
        </script>
      </div>
    </div>
  </section>

  <!-- 5. THREE ASYMMETRIC FEATURE CHAPTERS (with subtle chapter-coded accents) -->
  {% for s in this.frontmatter.sections %}{% assign sk = s.id | prepend: "home.sections." | append: "." %}
  <section id="{{s.id}}" class="home-divider py-16 sm:py-24 scroll-mt-16">
    <div class="home-wrap space-y-14">
      <div class="grid lg:grid-cols-[0.68fr_1.32fr] gap-10 lg:gap-14 items-stretch">
        <div class="flex flex-col justify-between gap-10">
          <div class="space-y-4">
            <p class="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider home-muted">
              <span class="size-1.5 rounded-full" style="background: {{s.accent}};" aria-hidden="true"></span>
              0{{forloop.index}} · {{ sk | append: "eyebrow" | t: default: s.eyebrow }}
            </p>
            <h2 class="text-[28px] font-medium leading-[1.26] tracking-[-0.015em] text-balance home-ink">{{ sk | append: "title" | t: default: s.title }}</h2>
            <p class="text-[15px] leading-[1.6] home-muted text-pretty">{{ sk | append: "lead" | t: default: s.lead }}</p>
            <div class="pt-1">
              <a href="{{ s.link | lang_url }}" class="home-link">{{ sk | append: "link_label" | t: default: s.link_label }} <span aria-hidden="true">→</span></a>
            </div>
          </div>

          <div class="pt-6 border-t border-(--lp-tone)/[0.08] space-y-4">
            <h3 class="text-[13px] font-medium home-ink">{{ sk | append: "sub_heading" | t: default: s.sub_heading }}</h3>
            <ul class="space-y-3.5" style="--accent: {{s.accent}};">
              {% render "default/components/landing-bullets", bullets:s.bullets, keyed:true %}
            </ul>
          </div>
        </div>

        <div class="min-w-0 flex flex-col gap-4">
          <div class="home-frame" style="--frame-glow: {{s.accent_glow}};">
            <div class="home-frame-inner">
              <div class="flex items-center gap-1.5 px-3.5 h-[30px] home-bar">
                <span class="size-2 rounded-full bg-(--lp-tone)/[0.12]"></span>
                <span class="size-2 rounded-full bg-(--lp-tone)/[0.12]"></span>
                <span class="size-2 rounded-full bg-(--lp-tone)/[0.12]"></span>
                <div class="demo-controls">
                  <button type="button" data-pause>{{ "home.pause" | t: default: "Pause" }}</button>
                  <button type="button" data-zoom-toggle>{{ "home.zoom_in" | t: default: "Zoom in" }}</button>
                </div>
              </div>
              <div class="demo-viewport relative bg-[#0f0f11]" style="aspect-ratio: 1180 / 820;">
                <demo-scene src="{{s.demo}}" class="absolute inset-0"></demo-scene>
              </div>
            </div>
          </div>

          {% if s.code %}
          <div class="rounded-xl overflow-hidden home-surface ring-1 ring-(--lp-tone)/[0.08]">
            <p class="px-4 py-2 font-mono text-[11.5px] home-muted border-b border-(--lp-tone)/[0.07]">{{ sk | append: "code_label" | t: default: s.code_label }}</p>
            <pre class="p-4 text-[12.5px] leading-[1.6] font-mono home-ink whitespace-pre-wrap"><code class="nohighlight">{{s.code}}</code></pre>
          </div>
          {% endif %}
        </div>
      </div>

      {% if s.id == 'fix' %}
      <!-- AI Routines: compact pill-drift strip with subtle semantic icon chips -->
      <div id="routines" class="home-routines rounded-2xl border border-(--lp-tone)/[0.08] home-surface overflow-hidden grid lg:grid-cols-[minmax(0,24rem)_1fr] items-center">
        <div class="p-7 md:p-8 space-y-4">
          <p class="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider home-muted">
            <span class="size-1.5 rounded-full bg-amber-400" aria-hidden="true"></span>
            {{ "home.routines" | t: default: "Routines" }}
          </p>
          <h3 class="text-[22px] font-medium leading-[1.28] tracking-[-0.015em] text-balance home-ink">{{ "home.routines_title" | t: default: "Describe a check once, and monoscope runs it on a schedule." }}</h3>
          <a href="{{ "/docs/ai/routines/" | lang_url }}" class="home-link">{{ "home.routines_link" | t: default: "Explore routines" }} <span aria-hidden="true">→</span></a>
        </div>
        <div class="relative overflow-hidden py-6 md:py-7 space-y-2.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          {% assign row1 = "bug|bg-rose-500/15 text-rose-800 dark:text-rose-300|Check new errors every 5 minutes;activity|bg-sky-500/15 text-sky-800 dark:text-sky-300|Diff latency after every deploy;plug|bg-amber-500/15 text-amber-800 dark:text-amber-300|Catch missing response fields;gauge|bg-emerald-500/15 text-emerald-800 dark:text-emerald-300|Watch p99 on checkout" | split: ";" %}
          {% assign row2 = "github|bg-emerald-500/15 text-emerald-800 dark:text-emerald-300|Open a PR for slow SQL queries;radio|bg-amber-500/15 text-amber-800 dark:text-amber-300|Send 09:00 on-call briefing to Slack;zap|bg-rose-500/15 text-rose-800 dark:text-rose-300|Flag new 500s in #incidents;eye|bg-sky-500/15 text-sky-800 dark:text-sky-300|Audit third-party API shapes" | split: ";" %}
          {% assign row3 = "repeat|bg-emerald-500/15 text-emerald-800 dark:text-emerald-300|Verify fixes against live traffic;align-left|bg-sky-500/15 text-sky-800 dark:text-sky-300|Triage overnight log spikes;code|bg-amber-500/15 text-amber-800 dark:text-amber-300|Compare deploy error rates;database|bg-rose-500/15 text-rose-800 dark:text-rose-300|Track stuck orders and jobs" | split: ";" %}
          {% for r in (1..3) %}
            {% if r == 1 %}{% assign items = row1 %}{% assign dur = "38s" %}{% assign rev = "" %}
            {% elsif r == 2 %}{% assign items = row2 %}{% assign dur = "44s" %}{% assign rev = " rev" %}
            {% else %}{% assign items = row3 %}{% assign dur = "40s" %}{% assign rev = "" %}{% endif %}
            <div class="home-track{{rev}}" style="--dur:{{dur}}">
              {% for pass in (1..2) %}
              <ul class="flex gap-2.5"{% if pass == 2 %} aria-hidden="true"{% endif %}>
                {% for item in items %}{% assign p = item | split: "|" %}
                <li class="inline-flex items-center gap-2.5 rounded-lg border border-(--lp-tone)/[0.08] home-bar px-3 py-1.5 text-[13px] font-medium home-ink whitespace-nowrap">
                  <span class="grid size-6 shrink-0 place-items-center rounded-md {{p[1]}}"><svg class="size-3.5" aria-hidden="true"><use href="/assets/deps/sprite.svg#{{p[0]}}"></use></svg></span>
                  <span>{{ p[2] | slugify | prepend: "home.routine." | t: default: p[2] }}</span>
                </li>
                {% endfor %}
              </ul>
              {% endfor %}
            </div>
          {% endfor %}
        </div>
      </div>
      {% endif %}
    </div>
  </section>
  {% endfor %}

  <script>
    customElements.whenDefined('demo-scene').then(() => {
      document.querySelectorAll('.demo-controls').forEach(controls => {
        const scene = controls.closest('.home-frame').querySelector('demo-scene');
        const pause = controls.querySelector('[data-pause]'), zoom = controls.querySelector('[data-zoom-toggle]');
        const sync = () => { pause.textContent = scene.hasAttribute('paused') ? '{{ "home.play" | t: default: "Play" }}' : '{{ "home.pause" | t: default: "Pause" }}'; };
        new MutationObserver(sync).observe(scene, { attributes: true, attributeFilter: ['paused'] });
        sync();
        pause.onclick = () => scene.setPaused(!scene.hasAttribute('paused'));
        zoom.onclick = () => {
          zoom.textContent = scene.toggleAttribute('data-zoom') ? '{{ "home.zoom_out" | t: default: "Zoom out" }}' : '{{ "home.zoom_in" | t: default: "Zoom in" }}';
        };
      });
    });
  </script>

  <!-- 6. DATA OWNERSHIP AND SECURITY -->
  <section id="security" class="home-divider py-16 sm:py-20 scroll-mt-16">
    <div class="home-wrap space-y-10 lg:space-y-14">
      <div id="own" class="grid lg:grid-cols-[0.68fr_1.32fr] items-center gap-8 lg:gap-14 scroll-mt-24">
        <div class="space-y-4">
          <p class="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider home-muted">
            <span class="size-1.5 rounded-full bg-violet-400" aria-hidden="true"></span>
            04 · {{ "home.own_eyebrow" | t: default: "Own your data" }}
          </p>
          <h2 class="text-[28px] font-medium leading-[1.25] tracking-[-0.015em] home-ink">{{ "home.own_title" | t: default: "Your data. Your bucket." }}<br><span class="home-muted">{{ "home.own_sub" | t: default: "Your queries." }}</span></h2>
          <p class="max-w-[48ch] text-[15px] leading-[1.6] home-muted text-pretty">{{ "home.own_lead" | t: default: "Keep your production data in your own S3 bucket, stored as Delta Lake and Parquet. Query it directly with DuckDB, join it with your business data, or build your own tools on top." }}</p>
          <a href="{{ "/features/byob-s3/" | lang_url }}" class="home-link" data-tracking="home-data-lake">{{ "home.own_link" | t: default: "Explore the data lake" }} <span aria-hidden="true">→</span></a>
        </div>
        <div class="home-query relative min-w-0 overflow-hidden rounded-xl border border-(--lp-tone)/[0.08] home-inset">
          <div class="flex items-center gap-2 pl-4 pr-12 py-3 border-b border-(--lp-tone)/[0.08] text-[13px] font-medium">
            <svg class="size-4 home-muted" aria-hidden="true"><use href="/assets/deps/sprite.svg#database"></use></svg>
            DuckDB <span class="home-muted font-mono text-[12px] truncate">/ supplier_requests.sql</span>
          </div>
          {% render "default/components/copy-command" %}
          <pre tabindex="0" aria-label="{{ "home.query_label" | t: default: "DuckDB query for supplier requests" }}" class="overflow-x-auto p-4 text-[12.5px] leading-[1.65] font-mono"><code class="nohighlight"><b>INSTALL</b> delta; <b>LOAD</b> delta;

<b>SELECT</b> timestamp,
       attributes___http___request___method       <b>AS</b> method,
       attributes___url___full                    <b>AS</b> url,
       attributes___http___response___status_code <b>AS</b> status
<b>FROM</b> delta_scan(<i>'s3://your-bucket/timefusion/otel_logs_and_spans'</i>)
<b>WHERE</b> project_id = <i>'your-project'</i>
  <b>AND</b> date = <b>DATE</b> <i>'2026-09-27'</i>
  <b>AND</b> attributes___server___address = <i>'api.supplier.com'</i>
<b>ORDER BY</b> timestamp;</code></pre>
          <details>
            <summary class="flex items-center justify-between gap-2 border-t border-(--lp-tone)/[0.08] px-4 py-3 cursor-pointer text-[13px]">
              <span class="inline-flex items-center gap-2 font-medium text-blue-700 dark:text-blue-400">
                <svg class="size-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2 1L11 6 2 11Z"/></svg>
                <span class="run-label">{{ "home.run" | t: default: "Run example" }}</span><span class="hide-label">{{ "home.hide" | t: default: "Hide results" }}</span>
              </span>
              <span class="text-[12px] home-muted">{{ "home.sample" | t: default: "Sample data" }}</span>
            </summary>
            <div class="overflow-x-auto">
              <table class="w-full font-mono text-left text-[12px] whitespace-nowrap" aria-label="{{ "home.sample_label" | t: default: "Sample supplier requests" }}">
                <thead class="home-muted"><tr><th>timestamp</th><th>method</th><th>url</th><th>status</th></tr></thead>
                <tbody>
                  {% assign results = "07:51:58|POST|shipments|200,07:52:01|POST|shipments|200,07:52:05|GET|shipments/41|404" | split: "," %}
                  {% for row in results %}{% assign fields = row | split: "|" %}
                  <tr style="--row: {{forloop.index0}}"><td>2026-09-27 {{fields[0]}}</td><td>{{fields[1]}}</td><td>https://api.supplier.com/v1/{{fields[2]}}</td><td class="{% if fields[3] == '200' %}text-emerald-800 dark:text-emerald-400{% else %}text-rose-800 dark:text-rose-400{% endif %}">{{fields[3]}}</td></tr>
                  {% endfor %}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </div>

      <div class="rounded-2xl border border-(--lp-tone)/[0.08] home-surface overflow-hidden grid lg:grid-cols-[0.85fr_1.65fr]">
        <div class="p-6 sm:p-8 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-(--lp-tone)/[0.08]">
          <div class="space-y-3">
            <h2 class="text-[28px] font-medium leading-[1.25] tracking-[-0.015em] home-ink">{{ "home.sec_title" | t: default: "Secure by design." }}<br><span class="home-muted">{{ "home.sec_sub" | t: default: "Your data, your infrastructure." }}</span></h2>
            <p class="text-[14.5px] home-muted text-pretty">{{ "home.sec_lead" | t: default: "Choose what leaves your app, where it’s stored, and who can access it." }}</p>
          </div>
          <a href="https://trust.inc/monoscope" target="_blank" rel="noopener noreferrer" class="home-link self-start" data-tracking="home-trust-center">
            <svg class="size-5" viewBox="0 0 32 36" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M16 2Q23 6 29 7v10q0 11-13 17Q3 28 3 17V7Q9 6 16 2Z"/>
              <rect x="11" y="16" width="10" height="8" rx="2"/>
              <path d="M13 16v-3a3 3 0 0 1 6 0v3"/>
            </svg>
            {{ "home.trust" | t: default: "Visit the Trust Center" }} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <dl class="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-(--lp-tone)/[0.07]">
          {% for f in this.frontmatter.security %}{% assign fk = f.title | slugify | prepend: "home.security." %}
          <div class="p-6 home-surface space-y-1.5">
            <dt class="text-[14.5px] font-medium home-ink">{{ fk | append: ".title" | t: default: f.title }}</dt>
            <dd class="text-[13.5px] leading-[1.55] home-muted">{{ fk | append: ".body" | t: default: f.body }}</dd>
          </div>
          {% endfor %}
        </dl>
      </div>
    </div>
  </section>

  <section id="agents" class="home-divider py-16 sm:py-24 scroll-mt-16">
    <div class="home-wrap">
      <div class="grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-16 items-center">
        <div class="min-w-0 space-y-6">
          <h2 class="text-[28px] font-medium leading-[1.28] tracking-[-0.015em] home-ink text-balance">{{ "home.agents_title" | t: default: "Give your coding agent production context." }}</h2>
          <div>
            <div role="radiogroup" aria-label="{{ "home.agents_label" | t: default: "How to connect" }}" class="inline-flex gap-1 p-1 rounded-[0.625rem] home-inset ring-1 ring-inset ring-strokeWeak">
              {% for a in this.frontmatter.agents %}<label class="cursor-pointer"><input type="radio" name="agtab" value="{{forloop.index}}" class="peer sr-only"{% if forloop.first %} checked{% endif %}><span class="flex min-h-9 items-center justify-center rounded-md px-3 text-[13px] font-medium home-muted hover:text-(--lp-ink) peer-checked:bg-white dark:peer-checked:bg-white/15 peer-checked:text-(--lp-ink) peer-checked:shadow-[0_1px_2px_rgb(0_0_0/0.12)] peer-checked:ring-1 peer-checked:ring-black/5 dark:peer-checked:ring-white/10 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-strokeBrand-strong">{{ a.tab | slugify | prepend: "home.agents." | append: ".tab" | t: default: a.tab }}</span></label>{% endfor %}
            </div>
            {% for a in this.frontmatter.agents %}{% assign ak = a.tab | slugify | prepend: "home.agents." %}
            <div data-panel="{{forloop.index}}" class="hidden pt-5 space-y-2.5">
              <a href="{{ a.link | lang_url }}" class="text-[14px] font-semibold home-ink underline-offset-4 decoration-strokeWeak hover:underline">{{ ak | append: ".title" | t: default: a.title }} <span aria-hidden="true" class="home-muted">→</span></a>
              <p class="text-[14px] leading-relaxed home-muted text-pretty">{{ ak | append: ".body" | t: default: a.body }}</p>
              {% if a.cmd_codex %}<p class="text-[12px] font-medium home-muted">Claude Code</p>{% endif %}
              <div class="relative">
                <pre class="rounded-lg home-inset home-ink p-3 pe-12 text-[12px] leading-relaxed font-mono whitespace-pre-wrap [overflow-wrap:anywhere]"><code class="nohighlight">{{a.cmd | strip}}</code></pre>
                {% render "default/components/copy-command" %}
              </div>
              {% if a.cmd_codex %}<p class="text-[12px] font-medium home-muted">Codex</p>
              <div class="relative">
                <pre class="rounded-lg home-inset home-ink p-3 pe-12 text-[12px] leading-relaxed font-mono whitespace-pre-wrap [overflow-wrap:anywhere]"><code class="nohighlight">{{a.cmd_codex | strip}}</code></pre>
                {% render "default/components/copy-command" %}
              </div>
              {% endif %}
            </div>
            {% endfor %}
          </div>
          <a href="{{ "/features/software-factory/" | lang_url }}" class="home-link">{{ "home.agents_factory" | t: default: "monoscope for software factories" }} <span aria-hidden="true">→</span></a>
        </div>
        <div class="min-w-0 [overflow-wrap:anywhere]">
          <div class="rounded-xl overflow-hidden ring-1 ring-white/10 bg-[#141413] text-[#E8E6E3] shadow-lg" role="group" aria-label="{{ "home.session_label" | t: default: "Example Claude Code session" }}">
            <div class="relative flex items-center px-4 py-2.5 border-b border-white/10 bg-white/[0.03]"><span class="flex gap-1.5"><i class="block size-3 rounded-full bg-[#FF5F57]"></i><i class="block size-3 rounded-full bg-[#FEBC2E]"></i><i class="block size-3 rounded-full bg-[#28C840]"></i></span><span class="absolute inset-x-0 text-center font-mono text-[12px] text-white/65 pointer-events-none">orders-service — claude</span></div>
            <div class="p-5 font-mono text-[13px] sm:text-[14px] leading-relaxed space-y-3 [&_.d]:text-white/65 [&_.o]:text-[#D97757] [&_.g]:text-[#4EBA65] [&_.y]:text-[#E8C17A]">
              <div class="w-fit rounded-md border border-[#D97757] px-3 py-2 space-y-1"><p><span class="o">✻</span> Welcome to <b class="text-white">Claude Code</b>!</p><p class="d">/help for help, /status for your current setup</p><p class="d">cwd: ~/acme/orders-service</p></div>
              <p class="d">&gt; {{ "home.session_prompt" | t: default: "investigate why orders have been stuck in processing since this morning" }}</p>
              <div><p><span class="g">⏺</span> <b class="text-white">Skill</b>(monoscope-skills:investigate)</p></div>
              <div><p><span class="g">⏺</span> <b class="text-white">Bash</b>(monoscope logs search 'body has "tracking_id"' --since 6h)</p><p class="d whitespace-pre-wrap ps-[5ch] -indent-[5ch]">  ⎿  41 traces · orders-service → api.acme-logistics.com · 41 errors in advance()</p></div>
              <p class="ps-[2ch] -indent-[2ch] text-white">⏺ {{ "home.session_reply" | t: default: 'Acme’s <span class="y">POST /v1/shipments</span> still returns 200 but dropped <span class="y">tracking_id</span>, so 41 orders are stuck. Open a PR with a fallback?' }}</p>
              <p class="d">&gt; {{ "home.session_yes" | t: default: "yes" }}</p>
              <div><p><span class="g">⏺</span> <b class="text-white">Bash</b>(gh pr create --title "Fall back when tracking_id is absent")</p><p class="d whitespace-pre-wrap ps-[5ch] -indent-[5ch]">  ⎿  Opened PR #491 · acme/orders-service</p></div>
              <div class="space-y-1.5 pt-1"><div class="rounded-md border border-white/20 px-3 py-2"><span class="text-white/60">&gt;</span> <span class="inline-block w-2 h-4 align-[-2px] bg-white/70"></span></div><p class="d text-[12px] px-1">? for shortcuts</p></div>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-8 pt-6 border-t border-(--lp-tone)/[0.08] grid grid-cols-2 sm:grid-cols-3 lg:flex lg:justify-between gap-5">
        {% for n in config.raw.main_nav %}{% if n.agents %}{% for a in n.agents %}
        <a href="{{ a.url | lang_url }}" class="home-link"><svg class="size-5 shrink-0" aria-hidden="true"><use href="/assets/deps/sprite.svg#{{a.sprite}}"></use></svg>{{a.title}}</a>
        {% endfor %}{% endif %}{% endfor %}
      </div>
    </div>
  </section>

  <!-- 7. TWO WAYS TO START -->
  <section id="start" class="home-divider py-16 sm:py-24 scroll-mt-16">
    <div class="home-wrap space-y-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="space-y-2 max-w-xl">
          <h2 class="text-[28px] font-medium leading-[1.28] tracking-[-0.015em] home-ink">{{ "home.start_title" | t: default: "Start with the tools you already use." }}</h2>
          <p class="text-[15px] home-muted">{{ "home.start_lead" | t: default: "Connect your OpenTelemetry setup or let your coding agent instrument the project for you." }}</p>
        </div>
        <a href="{{ "/docs/sdks/" | lang_url }}" class="home-link">{{ "home.start_link" | t: default: "View all 780+ integrations" }} <span aria-hidden="true">→</span></a>
      </div>

      <div class="grid md:grid-cols-2 gap-5">
        {% for c in this.frontmatter.onboarding %}{% assign ok = c.title | slugify | prepend: "home.onboarding." | append: "." %}
        <div class="rounded-2xl border border-(--lp-tone)/[0.08] home-surface p-6 flex flex-col gap-5">
          <div class="space-y-1">
            <p class="font-mono text-[11.5px] uppercase tracking-wider home-muted">{{ ok | append: "kicker" | t: default: c.kicker }}</p>
            <h3 class="text-[17px] font-medium home-ink">{{ ok | append: "title" | t: default: c.title }}</h3>
            <p class="text-[14px] home-muted pt-1">{{ ok | append: "body" | t: default: c.body }}</p>
          </div>
          <div class="relative flex-1 flex flex-col rounded-xl overflow-hidden home-inset ring-1 ring-(--lp-tone)/[0.08]">
            <div class="flex items-center justify-between px-3.5 py-2 border-b border-(--lp-tone)/[0.07]"><span class="font-mono text-[11.5px] home-muted">{{c.win}}</span></div>
            <pre class="flex-1 p-4 text-[12px] leading-relaxed font-mono home-ink whitespace-pre-wrap break-all"><code class="nohighlight">{{c.cmd | strip}}</code></pre>
            {% render "default/components/copy-command", onboarding:true %}
          </div>
          <a href="{{ c.link | lang_url }}" class="home-link">{{ ok | append: "link_label" | t: default: c.link_label }} <span aria-hidden="true">→</span></a>
        </div>
        {% endfor %}
      </div>

      <div id="integration-marquee" class="[&:hover_*]:[animation-play-state:paused] w-full pt-2 mask-edges opacity-75">
        {% render "default/components/integration-row", icons:"postgresql.png,cloudflare.png,mongodb.png,azure-1.png,mysql.png,nginx.png,redis.png,elasticsearch.png,google-cloud.png,apache-kafka.png,kubernetes.png,prometheus-app.png,haproxy-icon.svg,docker.png" %}
      </div>

      <div class="rounded-2xl border border-(--lp-tone)/[0.08] home-surface p-6 flex flex-wrap items-center justify-between gap-6">
        <div class="space-y-1 max-w-xl">
          <h3 class="text-[16px] font-medium home-ink">{{ "home.migrate_title" | t: default: "Already on Datadog or Sentry?" }}</h3>
          <p class="text-[14px] home-muted">{{ "home.migrate_body" | t: default: "Run monoscope next to it for a week, compare which errors and API changes each one catches, then move your services over." }}</p>
        </div>
        <div class="flex flex-wrap gap-2.5">
          <a href="https://calendar.app.google/3pKCtDyskyfYhfxC8" target="_blank" rel="noopener noreferrer" class="home-btn-secondary" data-tracking="home-migration-call" data-reddit-event="ScheduleDemo">{{ "cta.engineer" | t: default: "Talk to an engineer" }}</a>
          <a href="https://app.monoscope.tech/login?screen_hint=signup" class="home-btn-primary" data-tracking="home-start-migration" data-reddit-event="SignUp">{{ "cta.start" | t: default: "Start for free" }}</a>
        </div>
      </div>
    </div>
  </section>

  <!-- 8. PRICING CALCULATOR (with quiet dot-grid backdrop) -->
  <section id="pricing" class="home-pricing home-divider relative py-16 sm:py-24 scroll-mt-16 overflow-hidden">
    <div aria-hidden="true" class="home-dotgrid absolute inset-0 pointer-events-none"></div>
    <div class="home-wrap relative z-10 space-y-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="space-y-2 max-w-2xl">
          <h2 class="text-[28px] font-medium leading-[1.28] tracking-[-0.015em] home-ink">{{ "home.price_title" | t: default: "Estimate what your workload costs." }}</h2>
          <p class="text-[15px] home-muted">{{ "home.price_lead" | t: default: "$29/month covers 20M events. A request with its bodies costs the same as a log line or a span. No host fees, no seat fees, no indexing fees." }}</p>
        </div>
        <a href="{{ "/pricing/" | lang_url }}" class="home-link">{{ "home.price_link" | t: default: "See full pricing" }} <span aria-hidden="true">→</span></a>
      </div>
      {% render "default/components/bill", tracking: "index-pricing-plan" %}
      <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13.5px] home-muted">
        <p><span class="home-ink font-medium">{{ "home.free" | t: default: "Free forever" }}</span> · {{ "home.free_detail" | t: default: "10k events/day, no credit card" }}</p>
        <p>{{ "home.byob" | t: default: "Optional: your own S3 bucket, $199/month" }}</p>
        <a href="https://github.com/monoscope-tech/monoscope" target="_blank" rel="noopener noreferrer" class="home-link">{{ "home.selfhost" | t: default: "Self-host for free" }} <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

  <!-- 9. CUSTOMER RESULTS -->
  <section id="results" class="home-divider py-16 sm:py-24">
    <div class="home-wrap space-y-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 class="text-[28px] font-medium leading-[1.28] tracking-[-0.015em] home-ink">{{ "home.results_title" | t: default: "What changed for teams" }} <span class="home-muted">{{ "home.results_sub" | t: default: "on monoscope" }}</span></h2>
        <a href="https://www.trustpilot.com/review/apitoolkit.io" target="_blank" rel="noopener noreferrer" class="home-link">{{ "home.reviews_link" | t: default: "View all reviews" }} <span aria-hidden="true">→</span></a>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-(--lp-tone)/[0.08] rounded-2xl border border-(--lp-tone)/[0.08] home-surface overflow-hidden">
        {% for t in this.frontmatter.testimonials %}{% if t.stat %}
        <div class="p-5 flex flex-col justify-between gap-5">
          <div class="space-y-1">
            <p class="text-2xl font-medium tracking-tight tabular-nums home-ink">{{ t.logo | split: "." | first | prepend: "home.testimonials." | append: ".stat" | t: default: t.stat }}</p>
            <p class="text-[13px] leading-snug home-muted">{{ t.logo | split: "." | first | prepend: "home.testimonials." | append: ".desc" | t: default: t.desc }}</p>
          </div>
          <img class="h-4 w-auto self-start brightness-0 dark:invert opacity-45" src="/assets/img/customers/{{t.logo}}" alt="" loading="lazy" decoding="async">
        </div>
        {% endif %}{% endfor %}
      </div>

      <div class="grid md:grid-cols-3 gap-5">
        {% for t in this.frontmatter.testimonials %}{% unless t.stat %}{% assign qk = t.photo | split: "." | first | prepend: "home.testimonials." %}
        <figure class="rounded-2xl border border-(--lp-tone)/[0.08] home-surface p-6 flex flex-col justify-between gap-6">
          <blockquote class="text-[14.5px] leading-[1.65] home-ink text-pretty">“{{ qk | append: ".quote" | t: default: t.quote }}”</blockquote>
          <figcaption class="flex items-center gap-3">
            <img class="size-9 rounded-lg grayscale object-cover ring-1 ring-(--lp-tone)/10" src="/assets/img/love/sm/{{t.photo | split: '.' | first}}.webp" width="120" height="120" loading="lazy" decoding="async" alt="{{t.name}}">
            <div>
              <p class="text-[13.5px] font-medium home-ink">{{t.name}}</p>
              <p class="text-[12px] home-muted">{{ qk | append: ".title" | t: default: t.title }}</p>
            </div>
          </figcaption>
        </figure>
        {% endunless %}{% endfor %}
      </div>
    </div>
  </section>

  {% render "default/components/landing-close", demo:"home-footer-demo", start:"home-footer-start" %}

</div>
```
