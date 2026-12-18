"""forma symbol, version C (the owner's two-arc f, 18 Dec). Writes every SVG and PNG in this folder.

Run:  python3 build_symbol.py     (needs Pillow)

Construction, unit r = arc radius (to the middle of the stroke), knob centre = origin, y down:
  stroke     w = r / 3
  hook       quarter circle centred on the knob, from 9 o'clock to 12 o'clock, square ends
  stem       the same arc moved down by r: its top end is centred on the knob, drawn over it
  disc       centred on the knob, through the stem's outer bottom corner:  R = hypot(r + w/2, r)
  gap        g = R - (r + w/2)                        (hook -> disc edge)
  knob       k = r - w/2 - g                          (so knob -> hook = g too; k : g = 5 : 4)
One-colour versions cut the knob free of the stem with a gap of t = w / 3.
"""
import math, os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
INK, SIGNAL, OBJECT, GROUND = "#141416", "#FF5A1F", "#F7F7F5", "#F2F2F0"

r = 1.0
w = r / 3
o = r + w / 2
R = math.hypot(o, r)
g = R - o
k = r - w / 2 - g
t = w / 3

# ---------- SVG ----------
def svg_doc(body, bg=None, pad=0.0, size=512):
    """viewBox is the disc plus `pad` (in r) around it, knob at the centre."""
    e = R + pad
    rect = f'<rect x="{-e:.5f}" y="{-e:.5f}" width="{2*e:.5f}" height="{2*e:.5f}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
            f'viewBox="{-e:.5f} {-e:.5f} {2*e:.5f} {2*e:.5f}">{rect}{body}</svg>\n')

def arc_d(cy):
    return f"M{-r:.5f} {cy:.5f} A{r:.5f} {r:.5f} 0 0 1 0 {cy - r:.5f}"

def arcs(color, width=w):
    return (f'<g fill="none" stroke="{color}" stroke-width="{width:.5f}" stroke-linecap="butt">'
            f'<path d="{arc_d(0)}"/><path d="{arc_d(r)}"/></g>')

def mark(arc_color=INK, knob_color=SIGNAL, disc=None):
    d = f'<circle r="{R:.5f}" fill="{disc}"/>' if disc else ""
    return d + f'<circle r="{k:.5f}" fill="{knob_color}"/>' + arcs(arc_color)

def mark_mono(color, disc=None, mid="mono"):
    # knob minus (stem grown by t), then both arcs
    cut = (f'<mask id="{mid}"><rect x="-3" y="-3" width="6" height="6" fill="#fff"/>'
           f'<path d="{arc_d(r)}" fill="none" stroke="#000" stroke-width="{w + 2*t:.5f}"/>'
           f'<rect x="0" y="{-w/2 - t:.5f}" width="{t:.5f}" height="{w + 2*t:.5f}" fill="#000"/></mask>')
    d = f'<circle r="{R:.5f}" fill="{disc}"/>' if disc else ""
    return cut + d + f'<circle r="{k:.5f}" fill="{color}" mask="url(#{mid})"/>' + arcs(color)

SVGS = {
    "forma-symbol.svg":            svg_doc(mark()),
    "forma-symbol-reversed.svg":   svg_doc(mark(arc_color=OBJECT), bg=INK, pad=0.15),
    "forma-badge.svg":             svg_doc(mark(disc=OBJECT)),
    "forma-badge-dark.svg":        svg_doc(mark(arc_color=OBJECT, disc=INK)),
    "forma-symbol-mono-ink.svg":   svg_doc(mark_mono(INK)),
    "forma-symbol-mono-white.svg": svg_doc(mark_mono("#FFFFFF", mid="monow"), bg=INK, pad=0.15),
}

# ---------- PNG (Pillow, 4x supersampled) ----------
SS = 4

def sector(cx, cy, rin, rout, a0, a1, n=240):
    """Annular sector; angle 0 = 9 o'clock, 90 = 12 o'clock (clockwise on screen)."""
    pts = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        pts.append((cx - rout * math.cos(a), cy - rout * math.sin(a)))
    for i in range(n, -1, -1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        pts.append((cx - rin * math.cos(a), cy - rin * math.sin(a)))
    return pts

def render(px, scale_R, kind="color", bg=None, arc_color=INK, knob_color=SIGNAL, disc=None):
    """Square image px wide, knob at the centre, disc radius = scale_R * px."""
    S = px * SS
    u = scale_R * S / R              # pixels per r
    c = S / 2
    P = lambda pts: [(c + x * u, c + y * u) for x, y in pts]
    mode = "RGBA"
    img = Image.new(mode, (S, S), bg if bg else (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    if disc:
        dr.ellipse([c - R * u, c - R * u, c + R * u, c + R * u], fill=disc)
    hook = sector(0, 0, r - w / 2, r + w / 2, 0, 90)
    stem = sector(0, r, r - w / 2, r + w / 2, 0, 90)
    if kind == "color":
        dr.ellipse([c - k * u, c - k * u, c + k * u, c + k * u], fill=knob_color)
    else:  # one colour: knob with the grown stem cut away
        m = Image.new("L", (S, S), 0)
        md = ImageDraw.Draw(m)
        md.ellipse([c - k * u, c - k * u, c + k * u, c + k * u], fill=255)
        md.polygon(P(sector(0, r, r - w / 2 - t, r + w / 2 + t, -2, 90)), fill=0)
        md.polygon(P([(0, -w / 2 - t), (t, -w / 2 - t), (t, w / 2 + t), (0, w / 2 + t)]), fill=0)
        img.paste(Image.new(mode, (S, S), arc_color), (0, 0), m)
    dr = ImageDraw.Draw(img)
    dr.polygon(P(hook), fill=arc_color)
    dr.polygon(P(stem), fill=arc_color)
    return img.resize((px, px), Image.LANCZOS)

# Android adaptive icon: 108 dp canvas, disc = the 66 dp safe circle -> R = 33/108 of the side
SAFE = 33 / 108
PNGS = {
    "android-icon-foreground.png": lambda: render(1024, SAFE),
    "android-icon-background.png": lambda: Image.new("RGB", (1024, 1024), OBJECT),
    "android-icon-monochrome.png": lambda: render(1024, SAFE, kind="mono", arc_color="#000000"),
    "icon.png":                    lambda: render(1024, SAFE, bg=OBJECT).convert("RGB"),
    "splash-icon.png":             lambda: render(1024, 0.40),
    "favicon.png":                 lambda: render(48, 0.47, bg=OBJECT).convert("RGB"),
    "favicon-16.png":              lambda: render(16, 0.48, bg=OBJECT).convert("RGB"),
}

if __name__ == "__main__":
    for name, s in SVGS.items():
        open(os.path.join(HERE, name), "w").write(s)
    for name, f in PNGS.items():
        f().save(os.path.join(HERE, name))
    print(f"r=1  w={w:.4f}  k={k:.4f}  g={g:.4f}  R={R:.4f}  k/g={k/g:.4f}  t={t:.4f}")
    print("wrote", len(SVGS), "svg +", len(PNGS), "png to", HERE)
