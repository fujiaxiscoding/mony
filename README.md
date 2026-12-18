# MONY — Museum of New York

MONY is a speculative museum website set in 2140. It looks back at early twenty-first-century New York through four everyday objects recovered from beneath New York Bay. Its interactive installation, *An Ordinary Day, c. 2026*, brings four fragments of the city briefly back into view and earshot.

[Visit MONY](https://fujiaxiscoding.github.io/mony/) · [Open the installation](https://fujiaxiscoding.github.io/mony/installation/)

## Getting Started

The site uses HTML, CSS, JavaScript, Canvas, WebGL, and Web Audio. Python is needed only for the commands below. The website itself requires no dependencies or build step.

From the repository root, run:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/). Select a numbered hotspot to inspect an artifact. In the installation, press and hold the artwork or the hold control, or focus the hold control and hold Space or Enter. Release to let the city submerge again. Use the upper-right control to enable sound.

### Pages

| Page | Local path |
| --- | --- |
| Museum entrance, preface, and collection | `/` |
| An Ordinary Day, c. 2026 | `/installation/` |
| Employee Access Badge | `/01/` |
| Laundry Receipt | `/02/` |
| Fun Card | `/03/` |
| MetroCard | `/04/` |
| Printable QR sheet | `/qr/` |

### Full feature list

- Responsive museum entrance with an arch, a dimmed city photograph, a preface, and an object index.
- Four object pages with photographs, descriptions, curator’s notes, and tap-to-zoom inspection with Next and reset controls.
- Clickable installation still between the preface and the artifact collection.
- Reversible tide controlled by mouse, touch, or keyboard, with a reduced-motion mode. The touch surface suppresses native selection, and the canvas uses up to 3× pixel density within a capped render width.
- Four independently moving fragments, animated windows, washer drums, a Wonder Wheel, and a subway train.
- A portrait viewing hint and an automatic full-viewport landscape layout on short screens.
- Water refraction, ripples, wet materials, and puddle reflections, with a Canvas fallback and points of light that form “New York 2026.”
- Opt-in spatial sound built from four bundled field recordings with tide-dependent filtering.
- Expandable exhibition label with the artist, medium, and curatorial description.
- QR codes for the home page and each artifact, a printable sheet, and a Python generator.

See [FEATURES.md](FEATURES.md) for component details and [PROMPT_LOG.md](PROMPT_LOG.md) for the design and development record.

## Project Structure

- `index.html` contains the museum entrance and exhibition index.
- `01/`–`04/` contain the artifact pages. Shared museum styles and inspection controls live in `assets/`.
- `installation/` contains the artwork, rendering code, sound mixer, and local audio assets.
- `qr/` contains the printable QR sheet and assets. `tools/make_qr.py` regenerates the codes.

## Verification

The Claude handoff reports checking the initial site with Playwright at 390 px and 1280 px and decoding all five QR codes with OpenCV. Codex checked the installation at 390 px, 768 px, and 1280 px during development and verified browser interaction, tide reversal, and audio loading and toggling. Physical exhibit audio calibration remains outstanding.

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

Jiaxi Fu developed the concept, writing, objects, and art direction. The initial museum was prototyped with Claude Design. The installation was developed with Codex as a contemporary interpretation of early twenty-first-century vibe coding.

The four field recordings are CC0. See [audio credits](installation/audio/CREDITS.txt) for creators, recording locations, and sources.

## Music

Background music on the home and object pages: “Melancholic Music” by Migfus20, https://freesound.org/s/658125, licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Re-encoded to 112 kbps MP3 at `assets/audio/melancholic-music.mp3`. It starts when the visitor enters from the prologue, can be stopped with the round sound button, and fades out while the Immersive Art Installation is on screen.
