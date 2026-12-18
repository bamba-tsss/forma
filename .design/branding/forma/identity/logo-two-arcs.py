"""forma symbol: the two-arc f. Writes logo-two-arcs.html next to this file.

One form only: a quarter circle (radius r, stroke w). Arc 1 (the hook) shares its centre with the
knob (radius k) and the disc (radius R). Arc 2 (stem + crossbar) is the same arc moved down by r and
right by s, so its top end runs into the knob. Gap g is the space we want equal everywhere:
  1. knob -> arc 1           r - w/2 - k
  2. arc 1 -> disc edge      R - r - w/2
  3. pinch: arc 1's inner end corner -> arc 2
  4. arc 2's bottom end -> disc edge
"""
import math, os

INK, SIG, DISC, GROUND, OBJ = "#141416", "#FF5A1F", "#F4F4F4", "#F2F2F0", "#F7F7F5"
BLUE = "#2E7CF6"

def variant(k, w, r, R, s, dy=None):
    dy = r if dy is None else dy
    a = r - w / 2
    gaps = {
        "knob → hook": a - k,
        "hook → edge": R - r - w / 2,
        "pinch": math.hypot(a + s, dy) - (r + w / 2),
        "stem → edge": R - math.hypot(s - r - w / 2, dy),
    }
    return dict(k=k, w=w, r=r, R=R, s=s, dy=dy, a=a, gaps=gaps)

def solve(g, k, w):
    r = k + g + w / 2
    R = r + w / 2 + g
    s = math.sqrt(R * R - r * r) - (r - w / 2)   # pinch == g
    return variant(k, w, r, R, s)

def draw(v, size, marks=False, clip=True, bg=DISC):
    top = v.get('knob_top', False)
    k, w, r, R, s, dy, a = (v[x] for x in "k w r R s dy a".split())
    sc = 50 / R                                  # disc fills a 100 box
    T = lambda x, y: (50 + x * sc, 50 + y * sc)
    def arc(cx, cy):
        x0, y0 = T(cx - r, cy); x1, y1 = T(cx, cy - r)
        return f"M{x0:.3f} {y0:.3f} A{r*sc:.3f} {r*sc:.3f} 0 0 1 {x1:.3f} {y1:.3f}"
    cid = f"c{abs(hash((k, w, r, R, s, size, marks, top)))}"
    out = [f'<svg width="{size}" height="{size}" viewBox="0 0 100 100">',
           f'<clipPath id="{cid}"><circle cx="50" cy="50" r="50"/></clipPath>',
           f'<circle cx="50" cy="50" r="50" fill="{bg}"/>',
           f'<g clip-path="url(#{cid})" ' if clip else '<g ',
           '>',
           '' if top else f'<circle cx="50" cy="50" r="{k*sc:.3f}" fill="{SIG}"/>',
           f'<g fill="none" stroke="{INK}" stroke-width="{w*sc:.3f}" stroke-linecap="butt">',
           f'<path d="{arc(0, 0)}"/><path d="{arc(s, dy)}"/></g>',
           f'<circle cx="50" cy="50" r="{k*sc:.3f}" fill="{SIG}"/>' if top else '',
           '</g>']
    if marks:
        def seg(p, q, label, off=(1.5, 1.2)):
            (x0, y0), (x1, y1) = T(*p), T(*q)
            return (f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" stroke="{BLUE}" stroke-width=".7"/>'
                    f'<circle cx="{x0:.2f}" cy="{y0:.2f}" r=".7" fill="{BLUE}"/><circle cx="{x1:.2f}" cy="{y1:.2f}" r=".7" fill="{BLUE}"/>'
                    f'<text x="{(x0+x1)/2+off[0]:.2f}" y="{(y0+y1)/2+off[1]:.2f}" font-size="3.6" fill="{BLUE}" '
                    f'font-family="IBM Plex Sans Condensed, sans-serif" font-weight="500">{label}</text>')
        g = v["gaps"]; d = (-math.sqrt(.5), -math.sqrt(.5))
        out.append(seg((d[0]*k, d[1]*k), (d[0]*a, d[1]*a), f'{g["knob → hook"]/R*150:.0f}', (1.2, -1.2)))
        out.append(seg((d[0]*(r+w/2), d[1]*(r+w/2)), (d[0]*R, d[1]*R), f'{g["hook → edge"]/R*150:.0f}', (1.2, -1.2)))
        # pinch: from arc 1's inner end corner toward arc 2's centre
        px, py = -a, 0.0
        cx, cy = s, dy
        L = math.hypot(cx - px, cy - py); ux, uy = (cx - px) / L, (cy - py) / L
        gp = g["pinch"]
        out.append(seg((px, py), (px + ux * gp, py + uy * gp), f'{gp/R*150:.0f}', (1.5, 0.5)))
        # stem end: outer corner of arc 2's bottom end, radially to the edge
        ex, ey = s - r - w / 2, dy
        L = math.hypot(ex, ey); ux, uy = ex / L, ey / L
        out.append(seg((ex, ey), (ux * R, uy * R), f'{g["stem → edge"]/R*150:.0f}', (1.5, -0.5)))
    out.append("</svg>")
    return "".join(out)

def gap_table(v):
    R = v["R"]
    cells = "".join(f'<tr><td>{n}</td><td class="n">{x/R*150:.1f}</td></tr>' for n, x in v["gaps"].items())
    return f'<table class="gaps"><tr><th>Gap</th><th class="n">px at 300</th></tr>{cells}</table>'

def ratio(v, g):
    f = lambda x: f"{x/g:g}" if abs(x/g - round(x/g)) < 1e-6 else f"{x/g:.2f}"
    return f'gap {f(g)} · knob r {f(v["k"])} · stroke {f(v["w"])} · arc r {f(v["r"])} · disc r {f(v["R"])} · shift {v["s"]/g:.2f}'

# The owner's sketch, measured from the SVG (300 px canvas)
sketch = variant(k=45.27, w=41.66, r=94.73, R=150.0, s=0.0)

A = solve(1, 3, 4)      # 1 : 3 : 4 : 6 : 9
A2 = dict(A, knob_top=True)
B = solve(3, 4, 5)      # lighter stroke: 3 : 4 : 5 : 9.5 : 15
# C: keep the sketch's idea that arc 2 ends on the knob centre; even only the two concentric gaps
C = variant(k=3, w=3, r=6.5, R=10, s=0.0)

def card(title, tag, v, note, g=None, marks=True):
    meta = ratio(v, g) if g else ""
    return f"""
  <div class="module opt">
    <div class="big">{draw(v, 300, marks=marks)}</div>
    <div>
      <div class="caps">{tag}</div>
      <h2>{title}</h2>
      <p>{note}</p>
      {f'<p class="meta">{meta}</p>' if meta else ''}
      {gap_table(v)}
      <div class="row">
        <div><div class="launch">{draw(v, 96)}</div><div class="label">96</div></div>
        <div><div class="launch">{draw(v, 48)}</div><div class="label">48</div></div>
        <div>{draw(v, 24)}<div class="label">24</div></div>
        <div>{draw(v, 16)}<div class="label">16</div></div>
      </div>
    </div>
  </div>"""

html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>forma · symbol: the two-arc f</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400&family=IBM+Plex+Sans+Condensed:wght@500&display=swap');
:root {{ --ground:#F2F2F0; --object:#F7F7F5; --ink:#141416; --ink-2:#55555A;
  --shadow-raised: inset 0 1px 0 #FFFFFF, 1px 2px 4px rgba(20,20,22,0.06), 4px 14px 24px -8px rgba(20,20,22,0.12); }}
* {{ box-sizing:border-box; }}
body {{ margin:0; background:var(--ground); color:var(--ink); font-family:'Hanken Grotesk',system-ui,sans-serif; }}
.wrap {{ max-width:1180px; margin:0 auto; padding:56px 32px 96px; }}
.caps, .label, th {{ font-family:'IBM Plex Sans Condensed',sans-serif; font-weight:500; font-size:12px; letter-spacing:.08em; text-transform:uppercase; color:var(--ink-2); }}
.label {{ margin-top:8px; text-align:center; }}
h1 {{ font-weight:300; font-size:56px; letter-spacing:-.02em; margin:12px 0; }}
h2 {{ font-weight:400; font-size:28px; margin:6px 0 8px; }}
p {{ font-size:16px; line-height:24px; color:var(--ink-2); margin:0 0 12px; max-width:62ch; }}
.lede {{ font-size:19px; line-height:28px; margin-bottom:40px; }}
.meta {{ font-family:'IBM Plex Sans Condensed',sans-serif; font-size:14px; color:var(--ink); }}
.module {{ background:var(--object); border-radius:20px; box-shadow:var(--shadow-raised); padding:32px; margin-bottom:24px; }}
.opt {{ display:grid; grid-template-columns:300px 1fr; gap:40px; align-items:start; }}
.row {{ display:flex; gap:22px; align-items:end; margin-top:18px; }}
.launch {{ border-radius:50%; box-shadow:0 1px 2px rgba(0,0,0,.18), 0 4px 10px rgba(0,0,0,.12); line-height:0; }}
.gaps {{ border-collapse:collapse; font-size:15px; margin-top:4px; }}
.gaps td, .gaps th {{ padding:5px 18px 5px 0; border-bottom:1px solid #DCDCD8; text-align:left; }}
.gaps .n {{ text-align:right; font-variant-numeric:tabular-nums; }}
@media (max-width:760px) {{ .opt {{ grid-template-columns:1fr; }} }}
</style></head><body><div class="wrap">
  <div class="caps">01 · Logo · the two-arc f · 18 Dec</div>
  <h1>One form, four gaps.</h1>
  <p class="lede">Your f is one quarter circle used twice. The top one (the hook) shares its centre with the knob and the disc. The bottom one (stem and crossbar) is the same arc dropped by its radius, so its end lands on the knob. There are four gaps to make equal, marked in blue in px at 300.</p>
  {card("Your sketch, measured", "Start", sketch, "The two gaps you named are 29 and 34. Two more matter: the inner corner of the hook's end almost touches the stem (about 5 px), and the stem's bottom end almost touches the disc edge (under 1 px). Those two pinch points make it feel unsettled more than the 29 vs 34 does.")}
  {card("A · 1 : 3 : 4 : 6 : 9", "Rational · all four gaps equal", A, "Gap 1, knob radius 3, stroke 4, arc radius 6, disc radius 9. To open the pinch, the stem arc also moves right by 2.7 units, so the crossbar runs past the knob's centre and stops just short of its right edge. Every gap is then exactly the same, and the numbers are whole. The catch: the stroke gets heavier than in your sketch. With all four gaps equal, the stroke always ends up a bit thicker than the knob radius.", g=1)}
  {card("A2 · 1 : 3 : 4 : 6 : 9, knob on top", "Rational · knob whole", A2, "Same numbers as A, but the knob sits on top of the stem, so the crossbar runs into the knob and disappears under it, the way the crossbar ran into the hub in the Rim f. The orange stays a full circle. One flaw: the stem’s square end is 4 tall, so its two corners poke out past the knob by a hair (about 6 px at 300). Hiding them means a shorter shift, which closes the pinch to about 0.65 of a gap.", g=1)}
  {card("B · 3 : 4 : 5 : 9.5 : 15", "Rational · lighter", B, "Same rule with a thinner stroke and a smaller knob compared to the disc, so there is more air. Closer to your sketch's weight. Here the stem covers most of the knob, and with the knob on top the stem's end would poke out past it (4.6 vs radius 4).", g=1)}
  {card("C · your offset kept, two gaps equal", "Rational · partial", C, "Keeps your rule that the stem arc ends exactly on the knob centre, and evens only the two gaps you named (knob 3, gap 2, stroke 3, disc 10). The pinch and the stem end can't be made equal this way: the stem runs off the disc edge (here clipped by the circle) and the hook still nearly touches it.")}
</div></body></html>"""

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo-two-arcs.html")
open(out, "w").write(html)
for n, v in (("sketch", sketch), ("A", A), ("B", B), ("C", C)):
    print(n, {x: round(y / v["R"] * 150, 1) for x, y in v["gaps"].items()}, "s", round(v["s"], 3))
