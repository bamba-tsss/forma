# Tokens
> Design System Analysis | Generated: 2026-12-18

## Token Source

**Token source:** `src/ui/theme.ts` (single file)
**Format:** JS objects/constants imported by every screen. No CSS variables, no JSON tokens, no Tailwind. Native values (`app.json`) duplicate a few colors.

## Token Coverage

| Category | Defined? | Details |
|----------|----------|---------|
| Colors | yes | `m3` (Material 3 role names, 35 roles, minimal-dark values) + `c` short aliases (bg, card, text, muted, accent, warn, bad, good…) + `line` hairlines + `glow` shadows + `orb` gradient |
| Typography | yes | `f` font families (weight baked into family name) + `t` scale: display 44, h1 32, h2 24, title 21, h3 16, body 16, small 14, label 14, tiny 11 (mono), `num` (tabular figures) |
| Spacing | partial | `sp(n) = n*4`. Used ~59× in screens, but ~24 raw padding/margin/gap numbers remain |
| Radii | yes | `r`: xs 4, sm 8, md 12, lg 16, xl 16 (same as lg), xxl 24, full 999 |
| Shadows | yes | `glow.button`, `glow.buttonPressed`, `glow.card` (amber glows via RN `boxShadow`); no neutral elevation token (raw `rgba(0,0,0,0.5)` drop shadow used in workout sheet) |
| Motion | yes | `motion`: quick 150, fast 250, medium 350, slow 400, verySlow 500 ms; easings smoothOut, bounce, easeOut; critically damped `spring` |
| Dark mode | dark only | `app.json userInterfaceStyle: "dark"`; `dynamicColors = false` (Material You off since 16 Dec). No light theme |

## Theme Configuration

```ts
// colors (excerpt) — m3 roles, minimal-dark
primary '#F59E0B'  onPrimary '#0A0A0F'  primaryContainer '#2A1F0C'  onPrimaryContainer '#FCEBD0'
tertiary '#D9BE94' (warm-ups)  error '#F87171'  good '#4ADE80'  warn '#FB923C'
surface '#0A0A0F' → surfaceContainer '#12121A' → surfaceContainerHigh '#1A1A24' → Highest '#22222D'
onSurface '#FAFAFA'  onSurfaceVariant '#A1A1AA'  outline '#71717A'  outlineVariant 'rgba(255,255,255,0.08)'

line = { soft .06, mid .10, strong .15 white; amber 'rgba(245,158,11,0.28)' }
orb  = radial-gradient amber 11% → 0 (screen background, set in (tabs)/_layout sceneStyle)

f = { display SpaceGrotesk_600SemiBold, displayBold SpaceGrotesk_700Bold,
      body Inter_400Regular, medium Inter_500Medium, semibold Inter_600SemiBold, bold Inter_700Bold,
      mono JetBrainsMono_500Medium }
```

Native duplicates in `app.json`: `backgroundColor` and adaptive icon `#0A0A0F`, notification color `#F59E0B`.
Tab bar background `#0E0E14` is a raw value in `src/app/(tabs)/_layout.tsx` (not in `m3`).

## Prior GSP Tokens

| Brand / style | Path | Status | Token categories |
|---|---|---|---|
| `_style-minimal-dark` (style preset) | `.design/branding/_style-minimal-dark/patterns/{STYLE.md,_style-minimal-dark.yml}` | **Shipped** (16 Dec), source of current `theme.ts` | colors (slate layers, amber), radii, glow, type (Space Grotesk / Inter / JetBrains Mono), motion |
| `forma` (new brand) | `.design/branding/forma/identity/{palettes.json,color-system.md,typography.md}` | Identity complete 18 Dec; `patterns/` empty (guidelines phase next) | OKLCH 11-stop palettes: primary orange `#FF5A1F`, success `#1FA463`, food `#FFC21A`, …; **light** theme ("white objects on white", TE + ElevenLabs refs); type Hanken Grotesk + IBM Plex Sans Condensed (all caps, tabular by default), **no monospace**; scale `timer 120 / hero 90 / stat 50 / data 28 …` |

The Forma identity and the shipped tokens disagree on every axis (light vs dark, orange vs amber, Hanken/Plex vs Space Grotesk/Inter/Mono). The `m3` role names are the seam to re-theme through; see CONCERNS.md.
