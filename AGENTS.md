# Notes for AI coding agents (Cursor, Claude Code, etc.)

Read `README.md` first. This file adds the rules to keep when changing the site.

## What this is

A static, mobile-first speculative museum site ("MONY — Museum of New York", set in 2140) deployed with GitHub Pages from the repo root. No framework, no bundler, no package.json. Keep it that way unless the owner asks otherwise: the site must keep working by opening `index.html` through any static server.

## Hard rules

- **Mobile first.** Design and check at 390 px wide first, then 768 px and 1280 px. No horizontal scrolling at any width. Tap targets ≥ 44 px.
- **Paths are relative** (`./`, `../`, `assets/...`) because the site lives under `/mony/` on GitHub Pages. Never use root-absolute paths like `/assets/...`.
- **Object URLs are permanent.** `/01/` to `/04/` are printed as QR codes beside the physical objects. Never rename or move these folders. Add new objects as `/05/`, `/06/`, and so on.
- **Keep the owner's words.** All exhibition text (preface, About, Description, Curator's Note) is the owner's writing. Don't rewrite, "improve" or shorten it unless asked; fixing an obvious typo is fine if you say so.
- **Accessibility:** every image keeps a descriptive `alt`; interactive things are `<button>` or `<a href>`; keep the `prefers-reduced-motion` rules; keep text contrast at 4.5:1 or better.
- **Design language:** black `#000` ground, ivory `#EEE8DF` text, muted `#A9A39A`, light card `#EEEDEB` / `#111`. Spectral (300, italic) for all text; Bodoni Moda only for the tagline under the logo. Labels in parentheses: "(Close)", "(obj.01)", "(View the objects)". No emoji, no gradient-heavy or "techy" UI, no card shadows.

## How the exhibit interaction works

`assets/js/exhibit.js` reads `window.MONY_NOTES` (set inline in each object page) and wires up:

- `[data-pick="N"]` buttons → zoom into detail N (adds class `zN zoomed` to `[data-stage]`; the CSS rule `.zN img{transform: scale(2.3); transform-origin: X% Y%}` in the page sets where it zooms)
- `[data-next]` / `[data-reset]` → next detail / whole object
- elements with `data-show="idle"` or `data-show="zoom"` are shown/hidden with the `hidden` attribute
- `[data-note="n|title|body"]` → filled with the current note
- Escape returns to the whole object

## Adding a fifth object (example)

1. Copy `04/` to `05/`; update the title, `<h1>`, metadata, Description, Curator's Note, photo, `alt`, hotspot positions and `MONY_NOTES`.
2. Add the object to the collection on `index.html` (copy one `<a class="obj">` block) and to the 01–05 index bar on every page.
3. Add a line to `PAGES` in `tools/make_qr.py` and run it.

## Checking your work

```bash
python3 -m http.server 8000
```

Check `/`, `/01/` to `/04/` at 390 px and 1280 px wide; tap each numbered point; make sure there are no console errors and no 404s in the network tab.
