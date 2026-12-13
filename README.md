# MONY — Museum of New York

A speculative, mobile-first museum website. In the year 2140, MONY exhibits four everyday objects from 2026 New York, recovered from beneath New York Bay: an office access badge, a laundromat receipt, an amusement-park fun card and a MetroCard.

Live site: **https://fujiaxiscoding.github.io/mony/**

| Page | URL | QR |
|---|---|---|
| Entrance, preface, collection | `/` | `qr/mony-home.png` |
| obj.01 Employee Access Badge | `/01/` | `qr/mony-01-badge.png` |
| obj.02 Laundry Receipt | `/02/` | `qr/mony-02-receipt.png` |
| obj.03 Fun Card | `/03/` | `qr/mony-03-fun-card.png` |
| obj.04 MetroCard | `/04/` | `qr/mony-04-metrocard.png` |

A printable sheet of every QR code is at `/qr/` (open it, then print).

## Run it locally

Plain HTML, CSS and a little JavaScript. No build step, no dependencies.

```bash
cd mony
python3 -m http.server 8000
# open http://localhost:8000
```

Or in Cursor: install the "Live Server" extension, right-click `index.html` → "Open with Live Server".

To test on your phone, run the server, find your computer's local IP (e.g. `192.168.1.20`) and open `http://192.168.1.20:8000` on a phone on the same Wi-Fi.

## Project structure

```
index.html              Entrance (arch + 2026), preface, the collection, About card, 01–04 index
01/index.html           obj.01 Employee Access Badge
02/index.html           obj.02 Laundry Receipt
03/index.html           obj.03 Fun Card
04/index.html           obj.04 MetroCard
assets/css/site.css     Shared rules: resets, [hidden], wider-screen layout
assets/js/exhibit.js    Tap-to-inspect: numbered points zoom into the photo and show a conservation note
assets/img/             Object photos, the Lower Manhattan aerial, MONY logo (ivory), favicon
qr/                     QR codes (PNG + SVG) and a printable sheet
tools/make_qr.py        Regenerates the QR codes
.nojekyll               Tells GitHub Pages to serve files as-is
```

Each page keeps its own `<style>` block (animations, hover states, hotspot zoom positions) plus inline styles copied from the original Claude Design canvas. Editing text is just editing the HTML.

## Common edits

- **Change text:** edit it directly in the page's HTML. Object text is in the light "Catalogue entry" card near the bottom of each `0X/index.html` (Object, Metadata, Description, Curator's Note).
- **Change a conservation note** (shown when a numbered point is tapped): edit `window.MONY_NOTES` near the bottom of that object's page.
- **Move a numbered point:** each `<button class="hs" data-pick="N">` has `left: X%; top: Y%`. Also update the matching `.zN img{transform-origin: X% Y%}` rule in that page's `<style>` so the zoom centres on the same spot.
- **Swap a photo:** replace the file in `assets/img/` with one of the same name (4:5 portrait works best, ~1200 px wide), and update its `alt` text.

## Deploy (GitHub Pages)

1. Push this folder to the `main` branch of `github.com/fujiaxiscoding/mony`.
2. On GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / `(root)` → Save.**
3. After about a minute the site is live at `https://fujiaxiscoding.github.io/mony/`. Every later push to `main` redeploys automatically.

If the address ever changes (a custom domain, a different repo name), regenerate the QR codes:

```bash
pip install "qrcode[pil]"
python3 tools/make_qr.py https://your-new-address/
```

## Design notes

- Type: **Spectral** (light 300, true italics, old-style numerals in the index) for everything; **Bodoni Moda** only for the "Museum of New York" line under the logo, to match the Didone O and Y in the MONY mark. Both load from Google Fonts.
- Colour: pure black `#000` ground, ivory text `#EEE8DF`, muted `#A9A39A`, light card `#EEEDEB` with near-black `#111` text. The contrast between the black pages and the warm object photos / pale cards is deliberate.
- Motion: gentle fade-in (`.rise`), a slow light shimmer over object photos (`.caustic`), and a slow settle on the arch photo. All of it switches off for visitors who ask their device for reduced motion.
- Accessibility: every photo has a full written description in its `alt`; numbered points are real buttons with labels; all tap targets are at least 44 px; Escape closes a zoomed detail.

## Credits

Concept, writing, objects and art direction: Jiaxi Fu. Built with Claude.
