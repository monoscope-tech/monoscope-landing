# Homepage demos

The five hero tabs and the Know / Prove / Fix chapters use HTML storyboards. Most screens are DOM captures. Issues, Logs & traces and Metrics & dashboards use 2× captures of the public demo project at 1180 × 820.

## Files

| Path | What |
|---|---|
| `*-b.html` | Landing page screens and storyboards, including `dashboards-b.html` |
| `img/issue-*.webp` | Search the inbox for shipping, open #112125, expand the analysis and follow the trace link. |
| `img/logs-*.webp` | Keep one 24-hour window for all four frames. Enable Ask AI, collapse filters and clear placeholders. Capture all events, then `status_code == "ERROR"`, then append `&#124; summarize count() by bin(timestamp, 1h), resource.service.name` with `viz_type=timeseries_line`. Hover the peak for the last frame. Only animate the prompt so the editor retains its syntax colors. |
| `img/dashboard-*.webp` | Overview, service picker and frontend service at 2×. The fixed navigation occupies the first 52 px on the left and 91 px on top at 1180 px wide. For the 1180 px Overview capture, apply `#top-countries_bordered .dashboard-table-wrap { container-name: none; }` and `#top-countries_bordered .dashboard-table { --bar-pad: 3rem; }` to keep the country and value on one line. Check the mobile map crop in `index.md` when refreshing. |
| `screens/*.html` | Snapshots of real dashboard pages (body HTML, shadow roots serialised, images inlined). Generated, do not hand-edit |
| `screens/app.css` | The app's stylesheet, purged to what the screens use. Generated |
| `index.html` | Viewer: `/assets/demos/index.html?demo=prove` (add `&step=3` to hold on a step for screenshots) |
| `../js/demo-scene.js` | The player (`<demo-scene src="/assets/demos/know.html">`) |
| `../../scripts/demo-snapshot.mjs` | Captures the screens from a running monoscope on `localhost:8080` |
| `../../scripts/demo-optimize.mjs` | Shrinks captured screens and `app.css` without changing a pixel: drops hidden subtrees, dead attributes and classes, unused CSS; PNGs become WebP. Runs after every capture; safe to re-run |

## Iterating

**Change the story:** edit the storyboard in the corresponding HTML file and reload. Steps run in order and loop:

```json
{ "screen": "request", "caption": "Open one: the exact request that caused it", "focus": "text=Request", "wait": 2400 }
{ "cursor": "text=View trace", "click": true, "caption": "", "wait": 150 }
```

| Field | Meaning |
|---|---|
| `screen` | show this screen (crossfade) |
| `caption` | subtitle; `""` hides it |
| `cursor` | CSS selector, `text=Visible label`, or `[x%, y%]`; the cursor glides there |
| `click` | press ripple at the cursor |
| `focus` | soft highlight ring on the element |
| `reveal` / `swap` / `tab` / `type` | fade elements in, switch two blocks, mark a tab active, type into an element |
| `scroll` | Target selector, or container selector with `top` in stage pixels and `duration` in ms for a timed scroll |
| `wait` | hold in ms after the step (default 900) |

Keep one idea per demo, around 15 s per loop, captions in the site voice (`brand/voice.md`).

**Refresh the screens** (after a product UI change, or to add a page):

```sh
node scripts/demo-snapshot.mjs            # all scenes
node scripts/demo-snapshot.mjs catalog ai # only these
```

After a capture `demo-optimize.mjs` strips class tokens and ids no stylesheet mentions from generated screens, so storyboard selectors into them must use `text=`, an attribute like `a[href*=…]`, or coordinates. `app.css` is applied as an adopted stylesheet, so on a tie it now wins over a screen's own `<style>` block; the pixel check in the commit that introduced this passed, re-check if a refreshed screen looks off.

Scenes are listed in `SCENES` at the top of the script: a URL under the demo project plus optional clicks to reach the state you want. Components that cannot be serialised (the results list is a closed shadow root) are captured as 2× images in place; everything else stays real HTML.

**Loading:** the player fetches a demo's first screen and shows it at once; the other screens stream in behind it. Files are fetched and stylesheets parsed once per page, however many `<demo-scene>`s use them, and the homepage preloads the first demo's files.
