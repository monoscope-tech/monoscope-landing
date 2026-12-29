# AGENTS.md

This file provides guidance to Codex (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository contains monoscope's marketing website and developer documentation, built using QuickStatic, an in-house static site generator. The content is written in Djot (similar to Markdown) and uses Shopify liquid templating language with HTML, CSS, and JavaScript.

## Common Commands

### Development Setup

1. Install QuickStatic (requires Rust Cargo):
```sh
cargo install quickstatic
```

2. Install dependencies:
```sh
npm install
```

3. Run the development server:
```sh
npm run serve
```

4. Build Tailwind CSS:
```sh
# Build once
npm run build

# Or watch for changes
npm run build:watch
```

### Building CSS

Using Make:
```sh
# Development mode with watch
make css

# Production mode (minified)
make css-prod
```

### Build and Deploy

For building with the latest version of QuickStatic:
```sh
./build.sh
```

## Project Structure

- `_quickstatic/` - QuickStatic themes, components, and build output
- `assets/` - Image/video assets, fonts, CSS, JS, etc.
- `blog/` - Blog content (Markdown/Djot files)
- `docs/` - Documentation content (Markdown/Djot files)
- Content directories: `about/`, `compare/`, `contact/`, `events/`, `features/`, `pricing/`, etc.

## Content Creation Guidelines

### Terminology

- **"Sessions" / "setting sessions"** in this project refers to attaching authenticated user and tenant identity to the current request span via the SDK's `setUser` / `setTenant` (JS/.NET/Java) or `set_user` / `set_tenant` (Python/Elixir) or `SetUser` / `SetTenant` (Go) helpers. The corresponding doc section is titled **"Identifying users & tenants"**. It is *not* about the OTel `session.id` attribute, browser session replay, or HTTP session cookies — those are browser-SDK concerns.

### Frontmatter

Pages use frontmatter for metadata:
```markdown
---
title: Page Title
ogTitle: SEO Title
faLogo: folder-tree
date: 2022-03-23
updatedDate: 2024-05-04
linkTitle: "Documentation"
menuWeight: 20
hideFileTree: true
hideToc: true
pageFullWidth: true
---
```

### Djot/Markdown Rules

- Use title case for headings
- DO NOT use tabs for code snippets, use two spaces
- In fenced code blocks, write `<` and `>` as-is (QuickStatic escapes them; `&lt;` there renders literally). Use `&lt;` and `&gt;` only inside raw HTML (`` ```=html `` blocks or inline HTML).
- Include alt tags in markdown images
- Add `rel="noopener noreferrer"` attribute in links that open in a new tab
- QuickStatic uses liquid templating — `{{ }}` inside code blocks will be parsed as template variables. Wrap code blocks containing `{{ }}` (e.g. JSX props like `config={{ ... }}`) with `{% raw %}` / `{% endraw %}` tags.

### Development Server

- Dev server is run via `quickstatic serve 2>&1 | tee build.log`, so output goes to `build.log`. Always check `build.log` after making changes to verify the build succeeded.
- Dev server runs on `localhost:2020`.

### Custom Components

The project uses various custom components:

#### Callouts
```markdown
<div class="callout">
  <i class="fa-solid fa-forward"></i>
  <p>Content here....</p>
</div>
```

#### Tab Toggle Component
```markdown
<section class="tab-group" data-tab-group="group1">
  <button class="tab-button" data-tab="tab1">Tab A</button>
  <button class="tab-button" data-tab="tab2">Tab B</button>
  <div id="tab1" class="tab-content">Content A</div>
  <div id="tab2" class="tab-content">Content B</div>
</section>
```

## Architecture

The site is built using QuickStatic, which:
- Processes Markdown/Djot files into HTML
- Applies liquid templates from layouts defined in `quickstatic.yaml`
- Copies static assets to the output directory
- Manages site metadata and configuration

Templates are structured as:
- Default theme - General site pages
- Docs theme - Documentation-specific layouts

Content from the root directory gets copied into the output directory in the exact order it appears, while Markdown files are compiled into HTML files using the template specified in `quickstatic.yaml`.

## Design Context

### Users
- **Backend/fullstack developers** integrating API monitoring SDKs mid-task while coding — need fast, scannable docs with copy-paste code
- **DevOps/SRE engineers** setting up observability infrastructure — need architecture guides, deployment options, configuration reference
- **Engineering managers** evaluating Monoscope vs competitors — need clear feature overviews, pricing clarity, trust signals

### Brand Personality
**Friendly, approachable, modern** — like Vercel or Linear. Three words: **Clear. Modern. Capable.**

**Copy voice:** follow `brand/voice.md` (on-brand examples, rules, banned words) for all marketing, docs and product copy. Tagline: "Know what's happening. Prove it. Fix it." Strategy lives in `brand-brief.md`. Both are internal and excluded from the build.

### Aesthetic Direction
- Refined minimalism with warmth. Light, airy, generous whitespace. Subtle blue accents.
- References: Mintlify docs, Stripe docs, Linear docs, Tailwind docs, Browserbase docs, Coinbase CDP docs
- Anti-references: Datadog (cluttered), ReadTheDocs default (dated), GitBook free tier (generic)

### Design Principles
1. **Speed to answer** — Clear hierarchy, scannable structure, prominent code blocks
2. **Guide, don't dump** — Progressive disclosure, numbered steps, contextual navigation
3. **Code is king** — Copy buttons, language labels, visual prominence for code blocks
4. **Warmth through precision** — Premium feel from consistent spacing, not decoration
5. **One clear next step** — Sequential navigation, contextual CTAs, clear onboarding flow

## Open Follow-ups

At the start of work in this repo, check the open items in `brand/ads/growth-plan.md` (section "Founder to-do") and remind the user of any that are now possible. Standing item: claim the Facebook Page username `monoscopehq` for the Page "Monoscope" (id 61596069719066). Facebook refused it on 2026-10-30 ("You're currently unable to choose a username"); retry via Accounts Center → Profiles → Monoscope → Username once the Page has a few posts and followers.
