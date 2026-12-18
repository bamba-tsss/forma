# Competitive Audit
> Phase: discover | Brand: forma | Generated: 2026-12-18

Two groups: **category competitors** (what Forma must not look like) and **reference brands** (Teenage Engineering, ElevenLabs: what Forma borrows from). The reference brands were studied from their live stylesheets on 18 Dec 2026, so values below are measured, not guessed.

Note on certainty: competitor visual details marked *(observed)* come from public store screens and reviews; app fonts are not published by Hevy, Strong or Fitbod.

---

## 1. Category competitors

| App | Positioning | Strengths | Weaknesses | Visual style |
|---|---|---|---|---|
| **Hevy** | Free social gym log + "Trainer" AI | Fast logging, keeps your place mid-set, huge exercise library, native look since Jul 2026 | Generic logic; social feed, streak calendar, PR share cards, user-vs-user charts; AI bolted on | Bright UI blue (icon #3B6DF6), white or dark cards, set tables with checkmarks, system type *(observed)* |
| **Strong** | "Simplest interface" logbook | No fluff, trusted by veterans, Watch app | Paywall at 3 templates; no coaching; feels like a spreadsheet | iOS-blue on white/black, system fonts, list tables *(observed)* |
| **Fitbod** | Algorithm builds your workout | Recovery heatmap per muscle (0–100%), auto progression | Black box: you don't see why; generic body | Dark-first, glossy 3D muscle avatar, red/orange heat colours *(observed)* |
| **MacroFactor (+ Workouts)** | Science-led nutrition coach expanding to training | Rigorous algorithm, Pentagram identity, custom **Macro Sans**, customisable dashboard | Subscription only; "bizarre design decisions" in Workouts per reviewers; space-themed illustrations feel off-topic | Black/white wordmark, bold precise marks, illustrated onboarding |
| **Liftosaur** | Open-source, scriptable (Liftoscript), offline PWA | The tinkerer's tool: every program editable; AGPL | Looks like a utility; mascot name/dino; little visual craft | Plain web UI *(observed)* |
| **Gentler Streak** | Humane, recovery-first fitness | Apple Design Award 2024; warm, encouraging | Activity/cardio, not lifting; pastel/illustrated can drift childish | Soft colours, character illustration, rounded |

### Where they all converge
1. **One saturated UI blue or red/orange heat colour** on white or near-black.
2. **System or generic geometric sans**, no typographic point of view; numbers set like body text.
3. **Tables of sets with checkmark circles**, which is fine functionally but identical everywhere.
4. **Dark mode as the "serious" look** (Fitbod, Strong, Hevy dark) or **social/gamified chrome** (Hevy feed, streaks, PR confetti).
5. **Illustration either absent or off-brand** (MacroFactor's space theme, Fitbod's glossy avatar, Liftosaur's dino).
6. **Opaque reasoning.** Numbers change without a visible why.

## 2. Positioning map

Axes: **Conservative ↔ Progressive** (how far the product/tone departs from category norms) × **Traditional ↔ Modern** (visual language).

```
                         MODERN (visual)
                              ^
                              |
        MacroFactor           |              FORMA (target)
        (Pentagram, science)  |        light instrument + calm AI
                              |
          Fitbod (dark,       |        Gentler Streak
          glossy avatar)      |        (humane, illustrated)
CONSERVATIVE -----------------+----------------------- PROGRESSIVE
 (category norms)             |                       (rethinks the category)
          Hevy (social        |
          logger, native)     |
                              |        Liftosaur
          Strong (classic     |        (open, scriptable,
          logbook)            |         plain utility)
                              v
                        TRADITIONAL (visual)
```

**White space (top-right):** a product that is progressive in *what it is* (open source, adapts to one body, transparent coach) and modern in *how it looks*, without going pastel-humane (Gentler Streak) or plain utility (Liftosaur). Nobody in fitness occupies "precision instrument". The nearest visual neighbours are outside the category: TE hardware, Nothing phones, ElevenLabs.

## 3. Reference brand study: Teenage Engineering

Measured from `teenage.engineering` CSS (18 Dec 2026):

| Element | Finding |
|---|---|
| **Typefaces** | Custom cuts of **Univers Next** (`te-20` = Univers Next Thin/Light "TE20T/TE20L"; `te-40` = "TE40T/TE40L"; CSS even references `UniversNextPro-Thin`). Only weights 100 and 300 are loaded for the site: TE's web voice is *thin, light Univers*, not bold. A custom display face **TechnoType** (400/500/700) for product graphics, plus one-off fonts for campaigns (swingus, riddim, franxurter). Japanese fallback to Hiragino. Note: a widely shared blog claims TE uses "only monospace"; the live CSS contradicts that. Mono appears on devices and manuals, the site is Univers. |
| **Colour tokens** | `--te-white #f5f5f5` (off-white, not pure), `--te-black #0f0e12`, greys `#e5e5e5 / #ccc / #b2b2b2 / #a1a7af / #767676 / #7f7f7f / #4d4d4d / #272727`, and a hardware palette: `--te-orange #f05a24`, `--te-yellow #fab413`, `--te-blue #0071bb`, `--te-green #006837`, `--te-red #b81d13`. Colour is flat and used like painted controls on a device: one colour per function. |
| **Grid** | Base design width 980 with every size expressed as a fraction of viewport width (`calc(.0102 * var(--client-width))`): the whole page scales like a drawing. Grid dividers are hairlines (`--grid-divider-color: grey-300`, ~1px; borders 0.5–1.5px). |
| **Type scale** | Named by size: `--fs-10, 15, 20, 25, 30, 40`. Tight letter-spacing on large type (−0.02 to −0.03em); 1.2px tracking on small caps. |
| **Case** | Navigation and footer in **lowercase**; campaign/system copy in **UPPERCASE**. Brand wordmark lowercase. |
| **Shape** | Near-square: corner radius ~0.6% of width; field radius 0 on desktop. Buttons have a 48px minimum click area. |
| **Motion** | Short and mechanical: `transform .2s ease-in`, `opacity .15s`, `transform .25s`, one hero move `.7s cubic-bezier(.3,0,.2,1)`. No bounce. |
| **Details** | Numbered assets (door-01…door-25), product renders on clean ground, specs as label/value grids, playful one-off campaigns (advent calendar) inside a strict system. Playfulness comes from content and colour, not from rounded shapes. |
| **Principles** (secondary source) | Constraints as aesthetic; show how it works; "not flat, not skeuomorphic"; modular. OP-1: every mode takes the whole screen, four parameters visible at once mapped to four knobs, every function ≤ 2 presses away. |

**Take for Forma:** off-white device surfaces, hairline grids, label/value pairs, one flat function colour, lowercase/UPPERCASE as a system, near-square corners, fast mechanical motion, and the OP-1 idea of "one screen = one mode, the few parameters that matter, big".

## 4. Reference brand study: ElevenLabs

Measured from `elevenlabs.io` HTML/CSS (18 Dec 2026):

| Element | Finding |
|---|---|
| **Typefaces** | **KMR Waldenburg** (Kimera foundry, Munich; designer Michael Clasen; 24-style grotesque balancing humanist warmth with geometric construction) for headings, including a **Fett Halbschmal** (bold semi-condensed) cut; **Inter** for body; **Geist Mono** for code/labels. Waldenburg is commercial; Inter and Geist Mono are OFL. |
| **Colour** | Warm stone neutrals, not cool grey: page `#FDFCFC`, surfaces `#F5F3F1`, `#EBE8E4`, `#E0DFDD`, borders `#D7D2CC`, muted text `#A59F97` / `#777169`, ink `#1C1917`. Product blues `#0A59D2`, `#2B7FFF`, `#052F70` and a red `#F41A2F` are the most frequent accents (product/UI states). |
| **Gradients / orbs** | Radial gradients used as soft "voice" objects (e.g. `radial-gradient(50% 50% at 50% 50%, #0588a2 0, #fff 99%)`, sage `#d3dac6 → #8f9c7e → #5f6b54`). The 2024–25 basement.studio refresh built Chladni-pattern sound-wave visuals and a generator to remix them: the brand is "playable". |
| **Shape** | Pill buttons (`9999px`), cards 16–24px (`1rem`, `1.5rem`), small chips 4–8px. |
| **Motion** | Material standard `cubic-bezier(.4,0,.2,1)` most often; expressive out-curves `(.16,1,.3,1)` and `(.31,.325,0,.92)` for reveals. Calm, never bouncy. |
| **Layout** | Generous white space, editorial headlines, product screenshots as the hero, feature cards, a dated research timeline (a nice "lab notebook" detail). |

**Take for Forma:** the warm stone neutral ramp (warmer and kinder than TE's grey under gym lights), one refined grotesque for headlines, mono for data, and a soft radial "presence" reserved for the AI coach only.

## 5. Competitive gaps (white space)

1. **Light, crafted, instrument-like fitness app.** No lifting app looks like a well-made device. TE/Nothing-style hardware language is unclaimed in fitness.
2. **Visible reasoning.** Labelled values with a one-line "why" (e.g. `PRÓXIMA · 72,5 kg · bateu 3×8`) is a visual signature no competitor has.
3. **Recovery as a first-class instrument**, not a heatmap toy: back check as a gauge/readout, calm and factual (neither clinical nor cute).
4. **Open-source craft.** Liftosaur proves the demand; Forma can be the open tracker that looks designed, with a themeable accent so forks feel owned.
5. **AI that has a place, not a takeover.** The coach gets one distinctive material (a soft gradient presence); the rest of the app stays a precise tool.

Sources: [teenage.engineering](https://teenage.engineering/) (live CSS), [elevenlabs.io](https://elevenlabs.io/) (live CSS), [Teenage Engineering design guide (Blake Crosley)](https://blakecrosley.com/guides/design/teenage-engineering), [What font does TE use (Made Good Designs)](https://madegooddesigns.com/?p=18854), [Waldenburg by Kimera (Abduzeedo)](https://abduzeedo.com/node/89236), [ElevenLabs font (Made Good Designs)](https://madegooddesigns.com/elevenlabs-font/), [ElevenLabs rebrand (basement.studio)](https://basement.studio/showcase/elevenlabs-visual-rebrand-for-the-voice-of-ai.md), [Hevy screens](https://screensdesign.com/apps/hevy-workout-tracker-gym-log/?vs=212387), [MacroFactor new look](https://macrofactor.com/new-look/), [Fitbod recovery](https://fitbod.me/blog/muscle-recovery/), [Liftosaur](https://github.com/astashov/liftosaur), [Gentler Streak](https://developer.apple.com/news/?id=3m0ht22s)
