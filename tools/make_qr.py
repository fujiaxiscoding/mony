"""Generate QR codes for the home page and each object page.

Usage:
    pip install "qrcode[pil]"
    python tools/make_qr.py                       # uses the default URL below
    python tools/make_qr.py https://example.com/mony/   # if the site moves

Writes PNG + SVG files to qr/ and a printable sheet at qr/index.html.
"""
import os
import sys

import qrcode
import qrcode.image.svg

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://fujiaxiscoding.github.io/mony/").rstrip("/") + "/"
ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "qr")

PAGES = [
    ("home", "", "MONY — Museum of New York", "Entrance"),
    ("01-badge", "01/", "Employee Access Badge", "obj.01"),
    ("02-receipt", "02/", "Laundry Receipt", "obj.02"),
    ("03-fun-card", "03/", "Fun Card", "obj.03"),
    ("04-metrocard", "04/", "MetroCard", "obj.04"),
]

os.makedirs(OUT, exist_ok=True)
cards = []
for slug, path, title, label in PAGES:
    url = BASE + path
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=24, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    qr.make_image(fill_color="#000000", back_color="#FFFFFF").save(os.path.join(OUT, f"mony-{slug}.png"))
    svg = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, border=2,
                      error_correction=qrcode.constants.ERROR_CORRECT_M)
    svg.save(os.path.join(OUT, f"mony-{slug}.svg"))
    cards.append(f"""<figure class="card">
  <img src="mony-{slug}.svg" alt="QR code linking to {url}">
  <figcaption><span class="lab">({label})</span><span class="t">{title}</span><span class="u">{url.replace('https://', '')}</span></figcaption>
</figure>""")

sheet = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MONY — QR codes</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,300;1,300&display=swap">
<style>
  body{{margin:0;background:#fff;color:#111;font-family:Spectral,Georgia,serif;font-weight:300}}
  header{{padding:24px}} h1{{margin:0;font-weight:300;font-size:22px}} p{{margin:4px 0 0;font-style:italic;color:#555}}
  main{{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:24px;padding:0 24px 40px}}
  .card{{margin:0;border:1px solid #ddd;padding:20px;display:flex;flex-direction:column;gap:12px;break-inside:avoid}}
  .card img{{width:100%;height:auto;display:block}}
  figcaption{{display:flex;flex-direction:column;gap:2px}}
  .lab{{font-style:italic;font-size:14px;color:#555}} .t{{font-size:20px}} .u{{font-size:12px;color:#555;word-break:break-all}}
  @media print{{header p{{display:none}} main{{grid-template-columns:repeat(2,1fr)}} .card{{border-color:#bbb}}}}
</style>
</head>
<body>
<header><h1>MONY — QR codes</h1><p>Print this page, or download the PNG / SVG files in this folder.</p></header>
<main>
{chr(10).join(cards)}
</main>
</body>
</html>
"""
open(os.path.join(OUT, "index.html"), "w").write(sheet)
print("QR codes written for", BASE)
