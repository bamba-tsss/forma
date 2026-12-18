"""forma symbol: the two-arc f, the owner's construction made exact. Writes logo-f-arcs-refined.html.

Construction (the owner, 18 Dec), everything on a grid of the arc radius r:
  - one form: a quarter circle, centre-line radius r, stroke w, square ends
  - the hook: centred on the knob
  - the stem: the same arc moved down by exactly r, so its top end is centred on the knob
    (half of its stroke sits above the hook's end line: it "enters" the hook)
  - the disc: centred on the knob, passing through the stem's outer bottom corner
Rule added here: knob -> hook gap = hook -> disc edge gap.
"""
import math, os

INK, SIG, DISC = "#141416", "#FF5A1F", "#F4F4F4"
BLUE = "#2E7CF6"

def system(w, k=None, r=1.0):
    o = r + w / 2
    R = math.hypot(o, r)                   # disc through the stem's outer corner
    g = R - o                              # hook -> edge
    k = r - w / 2 - g if k is None else k  # knob -> hook = g
    return dict(r=r, w=w, k=k, R=R, o=o, g_in=r - w / 2 - k, g_out=g,
                pinch=math.hypot(r - w / 2, r) - o)

def draw(v, size, construction=False, marks=False, ground=None):
    r, w, k, R = v["r"], v["w"], v["k"], v["R"]
    pad = 0.02 * R
    sc = 50 / (R + pad)
    T = lambda x, y: (50 + x * sc, 50 + y * sc)
    def arc(cy):
        x0, y0 = T(-r, cy); x1, y1 = T(0, cy - r)
        return f"M{x0:.3f} {y0:.3f} A{r*sc:.3f} {r*sc:.3f} 0 0 1 {x1:.3f} {y1:.3f}"
    cid = f"c{abs(hash((w, k, size, construction, marks)))}"
    o = [f'<svg width="{size}" height="{size}" viewBox="0 0 100 100">']
    if ground: o.append(f'<rect width="100" height="100" fill="{ground}"/>')
    o += [f'<clipPath id="{cid}"><circle cx="50" cy="50" r="{R*sc:.3f}"/></clipPath>',
          f'<circle cx="50" cy="50" r="{R*sc:.3f}" fill="{DISC}"/>',
          f'<g clip-path="url(#{cid})">',
          f'<circle cx="50" cy="50" r="{k*sc:.3f}" fill="{SIG}"/>',
          f'<g fill="none" stroke="{INK}" stroke-width="{w*sc:.3f}" stroke-linecap="butt">'
          f'<path d="{arc(0)}"/><path d="{arc(r)}"/></g></g>']
    sw = 0.35
    if construction:
        L = lambda a, b, dash="": (f'<line x1="{T(*a)[0]:.2f}" y1="{T(*a)[1]:.2f}" x2="{T(*b)[0]:.2f}" y2="{T(*b)[1]:.2f}" '
                                   f'stroke="{BLUE}" stroke-width="{sw}" {dash}/>')
        d = 'stroke-dasharray="1 1"'
        for x in (-r, 0):
            o.append(L((x, -R), (x, R), d))
        for y in (-r, 0, r):
            o.append(L((-R, y), (R, y), d))
        for cy in (0, r):
            cx, cyy = T(0, cy)
            o.append(f'<circle cx="{cx:.2f}" cy="{cyy:.2f}" r="{r*sc:.2f}" fill="none" stroke="{BLUE}" stroke-width="{sw}" stroke-dasharray="0.6 0.8"/>')
            o.append(f'<circle cx="{cx:.2f}" cy="{cyy:.2f}" r="0.9" fill="{BLUE}"/>')
        # disc radius to the stem's corner
        o.append(L((0, 0), (-v["o"], r)))
        cx, cy = T(-v["o"], r)
        o.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="1.1" fill="none" stroke="{BLUE}" stroke-width=".5"/>')
        t = lambda p, s: f'<text x="{T(*p)[0]:.1f}" y="{T(*p)[1]:.1f}" font-size="3" fill="{BLUE}" font-family="IBM Plex Sans Condensed, sans-serif" font-weight="500">{s}</text>'
        o += [t((0.05 * r, -r - 0.06 * r), "r"), t((-r + 0.05 * r, r * 0.5), "r"), t((0.05 * r, r * 0.92), "r"),
              t((-v["o"] * 0.55 + 0.05 * r, r * 0.55 + 0.1 * r), "disc R")]
    if marks:
        dx, dy = -math.sqrt(.5), -math.sqrt(.5)
        def seg(a, b, label):
            (x0, y0), (x1, y1) = T(dx * a, dy * a), T(dx * b, dy * b)
            return (f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" stroke="{BLUE}" stroke-width=".7"/>'
                    f'<circle cx="{x0:.2f}" cy="{y0:.2f}" r=".7" fill="{BLUE}"/><circle cx="{x1:.2f}" cy="{y1:.2f}" r=".7" fill="{BLUE}"/>'
                    f'<text x="{(x0+x1)/2+1.4:.2f}" y="{(y0+y1)/2-1.2:.2f}" font-size="3.4" fill="{BLUE}" font-family="IBM Plex Sans Condensed, sans-serif" font-weight="500">{label}</text>')
        o.append(seg(k, r - w / 2, "g"))
        o.append(seg(r + w / 2, R, "g"))
    o.append("</svg>")
    return "".join(o)

def fmt(x): return f"{x:.3f}".rstrip("0").rstrip(".")

def table(v, unit=None, unit_name="r"):
    u = unit or v["r"]
    rows = [("arc radius r", v["r"]), ("stroke w", v["w"]), ("knob radius k", v["k"]),
            ("gap knob → hook", v["g_in"]), ("gap hook → edge", v["g_out"]), ("disc radius R", v["R"]),
            ("pinch (hook end → stem)", v["pinch"])]
    body = "".join(f"<tr><td>{n}</td><td class='n'>{fmt(x / u)}</td><td class='n'>{x / v['r'] * 486:.0f}</td></tr>" for n, x in rows)
    return f"<table class='t'><tr><th></th><th class='n'>{unit_name}</th><th class='n'>px (r = 486)</th></tr>{body}</table>"

# The owner's drawing, measured in px (r = 486), as a fraction of r
sketch = dict(r=1, w=214/486, k=233/486, R=770/486, o=1+107/486,
              g_in=146/486, g_out=177/486, pinch=23.3/486)

KW = 0.4274   # stroke at which knob radius == stroke under the equal-gap rule
A = system(KW, r=1)
B = system(10, k=8, r=20)   # stroke = r/2: the hook's inner corner lands exactly on the stem
C = system(10, r=30)        # stroke = r/3: knob and gap come out 5 : 4

def card(title, tag, v, text, unit=None, unit_name="r"):
    return f"""
  <div class="module opt">
    <div>{draw(v, 340, marks=True)}</div>
    <div>
      <div class="caps">{tag}</div><h2>{title}</h2><p>{text}</p>
      {table(v, unit, unit_name)}
      <div class="row">
        <div><div class="launch">{draw(v, 96)}</div><div class="label">96</div></div>
        <div><div class="launch">{draw(v, 48)}</div><div class="label">48</div></div>
        <div>{draw(v, 24)}<div class="label">24</div></div>
        <div>{draw(v, 16)}<div class="label">16</div></div>
      </div>
    </div>
  </div>"""

html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>forma · symbol: the two-arc f, refined</title>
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
p, li {{ font-size:16px; line-height:24px; color:var(--ink-2); }}
p {{ margin:0 0 12px; max-width:62ch; }}
.lede {{ font-size:19px; line-height:28px; margin-bottom:40px; }}
.module {{ background:var(--object); border-radius:20px; box-shadow:var(--shadow-raised); padding:32px; margin-bottom:24px; }}
.opt {{ display:grid; grid-template-columns:340px 1fr; gap:40px; align-items:start; }}
.row {{ display:flex; gap:22px; align-items:end; margin-top:18px; }}
.launch {{ border-radius:50%; line-height:0; box-shadow:0 1px 2px rgba(0,0,0,.18), 0 4px 10px rgba(0,0,0,.12); }}
.t {{ border-collapse:collapse; font-size:15px; }}
.t td, .t th {{ padding:5px 20px 5px 0; border-bottom:1px solid #DCDCD8; text-align:left; }}
.t .n {{ text-align:right; font-variant-numeric:tabular-nums; }}
li b {{ color:var(--ink); font-weight:400; }}
@media (max-width:760px) {{ .opt {{ grid-template-columns:1fr; }} }}
</style></head><body><div class="wrap">
  <div class="caps">01 · Logo · two-arc f · refined 18 Dec</div>
  <h1>Your f, made exact.</h1>
  <p class="lede">Nothing new is added to your construction. Every point already sits on a grid of the arc's radius; what was loose were the sizes of the stroke, the knob and the disc. Below: the construction, your drawing measured, and two exact versions.</p>

  <div class="module opt">
    <div>{draw(A, 340, construction=True)}</div>
    <div>
      <h2>Construction</h2>
      <ul>
        <li><b>One form:</b> a quarter circle with radius r (to the middle of the stroke), square ends.</li>
        <li><b>Hook:</b> centred on the knob. Its two ends sit on the grid lines one r left of and one r above the knob centre.</li>
        <li><b>Stem:</b> the same arc moved down by exactly r. Its top end is centred on the knob, so half its stroke rises above the hook's end line: the stem enters the hook.</li>
        <li><b>Disc:</b> centred on the knob, its edge passing exactly through the stem's outer bottom corner (the small blue ring).</li>
        <li><b>Equal gaps:</b> knob → hook = hook → disc edge. Once r and the stroke are set, this fixes the knob's size.</li>
      </ul>
    </div>
  </div>

  {card("Your drawing, measured", "Start", sketch, "Grid, offset and disc are already right: the disc misses the stem's corner by 3 px out of 770. The two gaps are 146 and 177: the knob is a bit big for that stroke, by 30 px in radius.")}
  {card("A · knob radius = stroke", "Refined · closest to yours", A, "With equal gaps there is one stroke at which the knob's radius comes out equal to the stroke: 0.427 r. That's 208 px against your 214, and the knob 208 against your 233. Three rules, no free numbers: grid r, disc through the corner, equal gaps, knob = stroke.")}
  {card("B · stroke = half of r", "Refined · locked", B, "The stroke is exactly half of r. Then the hook's inner end corner falls exactly on the stem's outer edge, a 3-4-5 triangle, so the two arcs lock together instead of nearly touching. Whole numbers on a grid of 20: stroke 10, knob 8, gaps 7, disc 32. A bit heavier, smaller knob.", unit=1, unit_name="units (r = 20)")}
  {card("C · stroke = a third of r", "Refined · lighter, knob in step with the gap", C, "The stroke is exactly a third of r. With the other rules kept (grid, disc through the corner, equal gaps), the knob comes out 1.25 × the gap: knob and gap in a 5 : 4 ratio, so the orange grows and shrinks with the space around it. The lightest of the three, and the knob is close to your original size (225 px against 233). A knob exactly equal to the gap is only possible with a stroke of two thirds of r, heavier than B, so 5 : 4 is the nearest light version.", unit=1, unit_name="units (r = 30)")}
</div></body></html>"""

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo-f-arcs-refined.html")
open(out, "w").write(html)
for n, v in (("sketch", sketch), ("A", A), ("B", B), ("C", C)):
    print(n, {x: round(v[x] / v["r"], 4) for x in ("w", "k", "g_in", "g_out", "R", "pinch")})
