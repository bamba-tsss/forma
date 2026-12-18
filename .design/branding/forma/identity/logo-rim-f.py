import math, sys

INK, SIG, GROUND, OBJ, SEAM = "#141416", "#FF5A1F", "#F2F2F0", "#F7F7F5", "#DCDCD8"

def geo(w=10.0, k=None, r=None, gapk=None):
    """Rim f on a 100x100 grid. w = stroke, k = knob radius (= w), r = hook radius (= 2w)."""
    k = w if k is None else k
    r = 2 * w if r is None else r
    top = r + w / 2            # hook outer edge above the knob centre
    stem = 5 * w               # knob centre line to the bottom of the stem
    ky = 50 - (stem - top) / 2 # centre the height
    sx_rel = -r                # stem centre relative to knob
    left = sx_rel - w / 2 - w  # crossbar stub = one stroke past the stem
    a = math.radians(30)
    right = r * math.sin(a) + (w / 2) * math.sin(a)
    kx = 50 - (left + right) / 2
    sx = kx + sx_rel
    tx, ty = kx + r * math.sin(a), ky - r * math.cos(a)
    return dict(w=w, k=k, r=r, kx=kx, ky=ky, sx=sx, bottom=ky + stem, cl=kx + left, tx=tx, ty=ty)

def f_paths(g, stroke=None, color=INK, extra=""):
    s = g["w"] if stroke is None else stroke
    return (f'<g fill="none" stroke="{color}" stroke-width="{s:.2f}" stroke-linecap="butt" {extra}>'
            f'<path d="M{g["sx"]:.2f} {g["bottom"]:.2f} V{g["ky"]:.2f} A{g["r"]:.2f} {g["r"]:.2f} 0 0 1 {g["tx"]:.2f} {g["ty"]:.2f}"/>'
            f'<path d="M{g["cl"]:.2f} {g["ky"]:.2f} H{g["kx"]:.2f}"/></g>')

def notch(g, color=INK, k=None):
    k = g["k"] if k is None else k
    nw, y0, y1 = 0.18 * k, 0.25 * k, 0.85 * k
    return (f'<rect x="{g["kx"]-nw/2:.2f}" y="{g["ky"]-y1:.2f}" width="{nw:.2f}" height="{y1-y0:.2f}" rx="{nw/2:.2f}" '
            f'fill="{color}" transform="rotate(30 {g["kx"]:.2f} {g["ky"]:.2f})"/>')

def knob(g, fill, k=None, shadow=False):
    k = g["k"] if k is None else k
    s = ""
    if shadow:
        s = f'<circle cx="{g["kx"]+0.5:.2f}" cy="{g["ky"]+1.3:.2f}" r="{k:.2f}" fill="{INK}" opacity=".28" filter="url(#blur)"/>'
    return s + f'<circle cx="{g["kx"]:.2f}" cy="{g["ky"]:.2f}" r="{k:.2f}" fill="{fill}"/>'

def mark(kind, g=None, ink=INK):
    g = g or geo()
    if kind == "render":
        return f_paths(g, color=ink) + knob(g, "url(#g-knob)", shadow=True) + notch(g)
    if kind == "flat":
        return f_paths(g, color=ink) + knob(g, SIG) + notch(g)
    if kind == "micro":
        m = dict(g)
        return f_paths(m, stroke=g["w"] * 1.3, color=ink) + knob(m, SIG, k=g["k"] * 1.05)
    if kind == "mono":  # one colour: knob cut free by a ring, notch is a gap
        return (f'<mask id="mk{id(g)}{ink[1:]}"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/>'
                f'<circle cx="{g["kx"]:.2f}" cy="{g["ky"]:.2f}" r="{g["k"]+g["w"]*0.35:.2f}" fill="#000"/></mask>'
                f'<g mask="url(#mk{id(g)}{ink[1:]})">{f_paths(g, color=ink)}</g>'
                f'<mask id="mn{id(g)}{ink[1:]}"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/>{notch(g, "#000")}</mask>'
                f'<g mask="url(#mn{id(g)}{ink[1:]})">{knob(g, ink)}</g>')
    if kind == "reversed":
        return f_paths(g, color=OBJ) + knob(g, SIG) + notch(g)
    raise ValueError(kind)

def svg(inner, size, vb="0 0 100 100", style=""):
    return f'<svg width="{size}" height="{size}" viewBox="{vb}" style="{style}">{inner}</svg>'

G = geo()

def construction():
    g = G
    c = "#2E7CF6"
    lines = []
    lines.append(f'<circle cx="{g["kx"]}" cy="{g["ky"]}" r="{g["r"]}" fill="none" stroke="{c}" stroke-width=".25" stroke-dasharray="1 1"/>')
    lines.append(f'<line x1="{g["kx"]}" y1="{g["ky"]}" x2="{g["kx"]+34*math.sin(math.radians(30)):.2f}" y2="{g["ky"]-34*math.cos(math.radians(30)):.2f}" stroke="{c}" stroke-width=".25"/>')
    lines.append(f'<line x1="{g["kx"]}" y1="{g["ky"]-34}" x2="{g["kx"]}" y2="{g["ky"]}" stroke="{c}" stroke-width=".25" stroke-dasharray="1 1"/>')
    for y in (g["ky"] - g["r"] - g["w"]/2, g["ky"], g["bottom"]):
        lines.append(f'<line x1="2" y1="{y:.2f}" x2="98" y2="{y:.2f}" stroke="{c}" stroke-width=".2" stroke-dasharray="0.6 0.8"/>')
    lines.append(f'<line x1="{g["sx"]}" y1="2" x2="{g["sx"]}" y2="98" stroke="{c}" stroke-width=".2" stroke-dasharray="0.6 0.8"/>')
    t = lambda x, y, s: f'<text x="{x:.1f}" y="{y:.1f}" font-size="2.6" fill="{c}" font-family="IBM Plex Sans Condensed">{s}</text>'
    lines.append(t(g["kx"] + 9, g["ky"] - 27, "30°"))
    lines.append(t(g["kx"] + 12, g["ky"] + 4, "knob r = w"))
    lines.append(t(g["kx"] - 4, g["ky"] - g["r"] + 9, "hook r = 2w"))
    lines.append(t(3, g["bottom"] - 1.2, "baseline"))
    lines.append(t(3, g["ky"] - 1.2, "crossbar = knob centre"))
    lines.append(t(g["sx"] + 6.5, g["bottom"] - 8, "stem 5w"))
    return f'<g opacity=".35">{mark("flat")}</g>' + "".join(lines)

# ---- Android adaptive icon (108 dp canvas) ----
def adaptive(scale=0.64, kind="flat", bg=GROUND, safe=False):
    t = 54 - 50 * scale
    s = f'<rect width="108" height="108" fill="{bg}"/>'
    s += f'<g transform="translate({t:.2f} {t:.2f}) scale({scale})">{mark(kind)}</g>'
    if safe:
        s += '<circle cx="54" cy="54" r="33" fill="none" stroke="#2E7CF6" stroke-width=".4" stroke-dasharray="1.5 1.5"/>'
        s += '<rect x="0.2" y="0.2" width="107.6" height="107.6" fill="none" stroke="#2E7CF6" stroke-width=".4" stroke-dasharray="1.5 1.5"/>'
    return s

def launcher(px, shape="circle", kind="flat", bg=GROUND):
    # show the 72 dp centre of the 108 canvas, as launchers do
    radius = "50%" if shape == "circle" else "30%"
    return (f'<div class="launch" style="width:{px}px;height:{px}px;border-radius:{radius}">'
            f'<svg width="{px}" height="{px}" viewBox="18 18 72 72">{adaptive(kind=kind, bg=bg)}</svg></div>')

def old_plate(px):
    return (f'<div class="launch" style="width:{px}px;height:{px}px;border-radius:50%"><svg width="{px}" height="{px}" viewBox="18 18 72 72">'
            f'<rect width="108" height="108" fill="{GROUND}"/><circle cx="54" cy="54" r="30" fill="{OBJ}" stroke="{SEAM}" stroke-width="1"/>'
            f'<circle cx="54" cy="54" r="24.6" fill="#F1F1EF" stroke="{SEAM}" stroke-width=".8"/><circle cx="54" cy="54" r="8.4" fill="{SIG}"/>'
            f'<rect x="52.75" y="46.8" width="2.5" height="5.2" rx="1.25" fill="{INK}" transform="rotate(30 54 54)"/></svg></div>')

def lockup(font_px, box_ex=2.6):
    """Symbol box = 3.4 ex of the wordmark, its centre on the centre of the x-height band."""
    g = G
    u = box_ex / 100                               # 1 grid unit in ex
    right_pad = 100 - (g["tx"] + g["w"] / 2 * 0.5)
    gap = 2.5 * g["k"]                             # a knob diameter and a bit, optically
    return (f'<span class="lock" style="font-size:{font_px}px">'
            f'<svg viewBox="0 0 100 100" style="height:{box_ex}ex;width:{box_ex}ex;vertical-align:{-(100-g["bottom"])*u:.3f}ex;'
            f'margin-left:{-(g["cl"])*u:.3f}ex;margin-right:{(gap-right_pad)*u:.3f}ex">{mark("flat")}</svg>forma</span>')

XH = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5   # Hanken Grotesk x-height / em
WM_W = float(sys.argv[2]) if len(sys.argv) > 2 else 2.6  # width of "forma" / em

weights = ""
for w, note in ((8, "light"), (10, "chosen"), (12, "heavy")):
    g = dict(geo(10), w=w)  # same skeleton, only the stroke changes
    weights += (f'<div class="cell"><div class="tile">{svg(mark("flat", g), 150)}</div>'
                f'<div class="row tight">'
                f'<div class="launch" style="width:48px;height:48px;border-radius:50%"><svg width="48" height="48" viewBox="18 18 72 72">'
                f'<rect width="108" height="108" fill="{GROUND}"/><g transform="translate(22 22) scale(0.64)">{mark("flat", g)}</g></svg></div>'
                f'{svg(mark("flat", g), 24)}{svg(mark("micro", g), 16)}</div>'
                f'<div class="label">w = {w} · {note}</div></div>')

html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>forma · symbol: Rim f (refined)</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400&family=IBM+Plex+Sans+Condensed:wght@500&display=swap');
:root {{ --ground:#F2F2F0; --object:#F7F7F5; --seam:#DCDCD8; --ink:#141416; --ink-2:#55555A; --signal:#FF5A1F;
  --shadow-raised: inset 0 1px 0 #FFFFFF, 1px 2px 4px rgba(20,20,22,0.06), 4px 14px 24px -8px rgba(20,20,22,0.12); }}
* {{ box-sizing:border-box; }}
body {{ margin:0; background:var(--ground); color:var(--ink); font-family:'Hanken Grotesk',system-ui,sans-serif; }}
.wrap {{ max-width:1180px; margin:0 auto; padding:56px 32px 96px; }}
.caps, .label {{ font-family:'IBM Plex Sans Condensed',sans-serif; font-weight:500; font-size:12px; letter-spacing:.08em; text-transform:uppercase; color:var(--ink-2); }}
.label {{ margin-top:10px; }}
h1 {{ font-weight:300; font-size:56px; letter-spacing:-.02em; margin:12px 0; }}
h2 {{ font-weight:400; font-size:28px; letter-spacing:-.01em; margin:0 0 8px; }}
p {{ font-size:16px; line-height:24px; color:var(--ink-2); margin:0 0 12px; max-width:64ch; }}
.lede {{ font-size:19px; line-height:28px; margin-bottom:40px; }}
.module {{ background:var(--object); border-radius:20px; box-shadow:var(--shadow-raised); padding:32px; margin-bottom:24px; }}
.split {{ display:grid; grid-template-columns:1fr 1fr; gap:40px; align-items:center; }}
.grid {{ display:grid; gap:20px; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); }}
.tile {{ background:var(--ground); border-radius:14px; display:grid; place-items:center; padding:16px; }}
.tile.dark {{ background:#141416; }}
.row {{ display:flex; gap:22px; align-items:center; flex-wrap:wrap; margin-top:16px; }}
.row.tight {{ gap:14px; }}
.launch {{ overflow:hidden; box-shadow:0 1px 2px rgba(0,0,0,.18), 0 4px 10px rgba(0,0,0,.12); flex:none; }}
.wall {{ border-radius:20px; padding:28px; display:flex; gap:26px; align-items:center; flex-wrap:wrap; }}
.lock {{ font-weight:300; letter-spacing:-.01em; line-height:1; white-space:nowrap; color:var(--ink); }}
.rules li {{ font-size:15px; line-height:23px; color:var(--ink-2); margin-bottom:6px; }}
.rules b {{ color:var(--ink); font-weight:400; }}
@media (max-width:760px) {{ .split {{ grid-template-columns:1fr; }} }}
</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>
<radialGradient id="g-knob" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FF8A5C"/><stop offset=".5" stop-color="#FF5A1F"/><stop offset="1" stop-color="#E64A12"/></radialGradient>
<filter id="blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs></svg>
<div class="wrap">
  <div class="caps">01 · Logo · Rim f · refined 18 Dec</div>
  <h1>Rim f.</h1>
  <p class="lede">The hook of the f is a piece of the plate's rim, drawn round the orange knob. The crossbar runs into the hub; the hook ends at 30°, and the notch points straight at it. Everything is built from one number: the stroke, <b>w</b>.</p>

  <div class="module split">
    <div class="tile">{svg(construction(), 420)}</div>
    <div>
      <h2>Construction</h2>
      <ul class="rules">
        <li><b>Stroke w</b> = 10 on a 100 grid. Square ends everywhere, like a cut bar.</li>
        <li><b>Knob radius = w</b> (diameter 2w). The knob centre is the centre of the whole system.</li>
        <li><b>Hook radius = 2w</b> on the stroke's centre line, drawn round the knob. That leaves a gap of exactly w/2 between knob and hook.</li>
        <li><b>Hook ends at 30°</b>, cut square to the curve. The notch sits at 30° too, so it points at the end of the letter.</li>
        <li><b>Crossbar on the knob's centre line</b>, one stroke-length past the stem on the left, ending under the knob on the right.</li>
        <li><b>Stem: 5w</b> below the crossbar. The crossbar sits at one third of the height.</li>
        <li><b>Notch</b>: 0.18 × knob radius wide, from 0.25 to 0.85 of the radius, ink. Same as the old plate.</li>
        <li><b>Centred by its box</b> (47.5 × 75 units), then nothing moves.</li>
      </ul>
    </div>
  </div>

  <div class="module">
    <h2>Weight</h2>
    <p>Three stroke weights at 150, 48 (launcher), 24 and 16 px. Same skeleton, only the stroke changes. 8 looks refined big but thins out to a hairline at 16 px; 12 nearly closes the gap between hook and knob, so the knob stops reading as a separate part. 10 keeps that gap at exactly half a stroke and still holds at 16 px.</p>
    <div class="grid">{weights}</div>
  </div>

  <div class="module">
    <h2>Versions</h2>
    <p>The knob is the only colour. The f is ink on light grounds and object white on dark ones.</p>
    <div class="grid">
      <div><div class="tile">{svg(mark("render"), 140)}</div><div class="label">Rendered · ≥ 64 px · domed knob, contact shadow</div></div>
      <div><div class="tile">{svg(mark("flat"), 140)}</div><div class="label">Flat · 24–63 px · the master</div></div>
      <div><div class="tile"><div class="row tight" style="margin:0">{svg(mark("micro"), 32)}{svg(mark("micro"), 20)}{svg(mark("micro"), 16)}</div></div><div class="label">Micro · 16–23 px · stroke ×1.3, no notch</div></div>
      <div><div class="tile">{svg(mark("mono"), 140)}</div><div class="label">One colour · knob cut free, notch as a gap</div></div>
      <div><div class="tile dark">{svg(mark("reversed"), 140)}</div><div class="label">Reversed · f in object white, knob stays orange</div></div>
      <div><div class="tile dark">{svg(mark("mono", ink="#F7F7F5"), 140)}</div><div class="label">One colour reversed · notification icon, themed icon</div></div>
    </div>
  </div>

  <div class="module split">
    <div class="tile" style="padding:24px">{svg(adaptive(safe=True), 300, vb="0 0 108 108")}</div>
    <div>
      <h2>Android icon</h2>
      <p>108 dp canvas. Background flat ground <code>#F2F2F0</code>. Foreground: the flat f at 0.64 scale (about 48 dp tall), centred, every point inside the 66 dp safe circle (dashed). Monochrome layer: the one-colour version. Replaces the plate set in <code>assets/</code> with the next APK.</p>
      <div class="row">
        {launcher(96)}{launcher(96, "squircle")}{launcher(48)}{launcher(48, "squircle")}
        {launcher(48, kind="mono", bg="#D9E2F7")}
      </div>
      <div class="label">96 and 48 px · circle and squircle masks · themed (wallpaper-tinted)</div>
    </div>
  </div>

  <div class="module">
    <h2>On a home screen</h2>
    <p>Before and after at 48 px on a light and a dark wallpaper.</p>
    <div class="wall" style="background:linear-gradient(135deg,#E9EEF5,#F5EFE8)">
      <div style="text-align:center">{old_plate(48)}<div class="label">before</div></div>
      <div style="text-align:center">{launcher(48)}<div class="label">after</div></div>
      <div style="width:24px"></div>
    </div>
    <div class="wall" style="background:linear-gradient(135deg,#1F2630,#3A3030);margin-top:12px">
      <div style="text-align:center">{old_plate(48)}<div class="label" style="color:#AAA">before</div></div>
      <div style="text-align:center">{launcher(48)}<div class="label" style="color:#AAA">after</div></div>
    </div>
  </div>

  <div class="module">
    <h2>Lockup</h2>
    <p>The symbol stands on the wordmark's baseline and rises about a third above its tall letters (symbol height = 1.95 × x-height), so it reads as a mark beside the word, not as an extra letter in it. Gap = one and a quarter knob diameters. The symbol is heavier than the Light wordmark on purpose: the symbol is the object, the word is the label.</p>
    <div class="tile" style="padding:48px;justify-content:start">{lockup(120)}</div>
    <div class="row">
      <div class="tile" style="padding:20px 24px">{lockup(48)}</div>
      <div class="tile" style="padding:14px 18px">{lockup(24)}</div>
    </div>
  </div>
</div></body></html>"""
open(sys.argv[3] if len(sys.argv) > 3 else "/dev/stdout", "w").write(html)
