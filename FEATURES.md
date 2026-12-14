# MONY Feature Checklist

## Museum website

- [x] **Museum entrance and preface.** A dim Lower Manhattan image sits inside an arch. The home page introduces the museum’s 2140 setting, the installation, and the collection.
- [x] **Four artifact pages.** The Employee Access Badge, Laundry Receipt, Fun Card, and MetroCard have separate pages with object descriptions and curator’s notes.
- [x] **Object inspection.** Numbered hotspots zoom into the artifact and open its detail note. Next advances the inspection and reset returns to the full object.
- [x] **Responsive museum layout.** The black and ivory design adapts to narrow and wide screens. Spectral serves the main typography and Bodoni Moda identifies the museum beneath its logo.
- [x] **Printable QR codes.** Five codes link to the home page and the four artifact pages. PNG and SVG assets and a printable index live in `qr/`.

## An Ordinary Day, c. 2026

- [x] **Gallery entrance.** A cropped still links to the installation from a dedicated section between the preface and artifacts.
- [x] **Interactive tide.** Holding the scene or its title reveals the city over roughly nine seconds. Touch and keyboard input are supported. Release reverses the tide and another hold resumes it from its current state.
- [x] **Four animated fragments.** Citi, Susan Laundromat, the Wonder Wheel, and South Ferry float separately and come to rest at staggered depths. Windows light up, washer drums and the wheel turn, and a train crosses the station.
- [x] **Water and materials.** WebGL bends the submerged scene and renders the shifting rim and wet highlights. Canvas provides a fallback. Shallow puddles retain distorted reflections and light particles gather into “New York 2026.”
- [x] **Optional soundscape.** A visitor enables sound explicitly. Four bundled CC0 recordings add typing, washing, children playing, and a subway arrival. The mix responds to the tide.
- [x] **Exhibit label.** “About the work” expands inside the installation to show Jiaxi Fu, the medium, and a curatorial note about Codex and vibe coding.
- [x] **Static deployment.** The museum and installation use relative asset paths and require no build system. The installation was pushed to GitHub `main` in commit `52d636a`.
- [x] **Mobile touch handling and sharper canvas.** The artwork cancels iOS’s native long-press selection, handles touch end and cancellation, and uses up to 3× pixel density within a capped render width.
- [x] **Landscape viewing.** A portrait hint recommends turning the phone. Short landscape viewports show the artwork next to its controls, with a brief reframe on orientation change and support for reduced motion.
- [x] **Gradual underwater reveal.** Full tide obscures details with depth-dependent sediment that attenuates light and detail. Holding clears the water progressively before the largest tide movement, and releasing restores the haze.
