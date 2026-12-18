# Concerns
> Design System Analysis | Generated: 2026-12-18

## Design Debt

| Issue | File(s) | Severity | Fix Approach |
|-------|---------|----------|--------------|
| Shipped tokens (minimal dark: slate + amber `#F59E0B`, Space Grotesk / Inter / JetBrains Mono) contradict the new Forma identity (light, orange `#FF5A1F`, Hanken Grotesk + IBM Plex Sans Condensed caps, no monospace) | `src/ui/theme.ts`, `src/app/_layout.tsx` (fonts), `app.json`, `.design/branding/forma/identity/*` | high | In the guidelines phase, map Forma tokens onto the existing `m3` role names so screens re-theme from one file; swap font loading; then fix the leftovers below |
| Amber literal `rgba(245,158,11,…)` hardcoded 17× outside the token (glows, superset rail, tab pill, hero wash, chip/badge tint, Bar glow) | `src/ui/kit.tsx`, `src/app/workout/[id].tsx` (`SUPERSET_LINE`, rest sheet), `src/app/(tabs)/_layout.tsx`, `index.tsx`, `body.tsx`, `coach.tsx` | high | Add tokens (`accentTint`, `accentLine`, `glow.sheet`, `glow.bar`) and replace literals; otherwise a re-theme leaves amber behind |
| Monospace `t.tiny` (JetBrains Mono, uppercase) used 13× for kickers, badges, units; Forma rules out mono | `src/ui/theme.ts`, `kit.tsx` (ScreenHeader, Badge, ButtonGroup sub, Stepper suffix, image tag), 6 files | medium | Repoint `t.tiny` / `f.mono` to Plex Sans Condensed caps; one-line change if call sites keep using the token |
| `t.num` sets `fontVariant: ['tabular-nums']`; Forma typography notes say neither Hanken nor Plex has the feature (Plex figures are tabular by default) | `src/ui/theme.ts`, `kit.tsx` stepInput | low | Drop `fontVariant` when fonts change |
| Raw font sizes on top of the scale (≈25: 10, 12, 13, 15, 20, 22, 40, 72) | `workout/[id].tsx` (7), `index.tsx`, `coach.tsx`, `block/[id].tsx`, `food.tsx`, `body.tsx` | medium | Add missing steps to `t` (caption 12–13, `timer`, `hero`, `stat` from Forma scale) and use them |
| Tab bar background `#0E0E14` and native colors outside the token file | `src/app/(tabs)/_layout.tsx`, `app.json` (`#0A0A0F`, `#F59E0B`), app icon PNGs | medium | Token for nav bar surface; native colors/icon need the next APK anyway |
| Two color vocabularies (`m3.*` roles and `c.*` aliases) used side by side | all screens | low | Pick one (keep `m3` roles as the seam) and alias the rest |
| `r.xl === r.lg` (16); `motion.bounce` exists although the style says "no bounce" | `src/ui/theme.ts` | low | Clean up when re-theming |

## Component Fragility

| Issue | File(s) | Severity | Fix Approach |
|-------|---------|----------|--------------|
| Workout screen is 524 lines with the rest-timer sheet, superset rail, set rows and warm-up rows inline | `src/app/workout/[id].tsx` | medium | Extract `RestTimerSheet`, `SetRow`, `SupersetFrame` into `src/ui/` before the redesign |
| `kit.tsx` holds 17 exports in one 437-line file | `src/ui/kit.tsx` | low | Fine for now; split per component if it grows with the Forma kit |
| Score thresholds (≤3 good, ≤5 warn) are UI-level rules | `src/ui/kit.tsx` `Score` | low | Accept a `tone(n)` prop or move rule to `src/logic/back.ts` |
| Known lint errors: `Date.now` in render, `setText` in an effect (`Stepper`) | `workout/[id].tsx`, `kit.tsx` | low | Fix when touching those files |

## Accessibility Gaps

| Issue | File(s) | Severity | Fix Approach |
|-------|---------|----------|--------------|
| Pressables without role/label: `Card onPress`, `ListItem`, exercise list rows, meal row toggle, "remover foto", retry link, exercise name links | `kit.tsx`, `exercises.tsx`, `food.tsx`, `coach.tsx`, `routine/[id].tsx`, `workout/[id].tsx` | medium | Add `accessibilityRole="button"` + label in the kit (Card/ListItem) and on raw Pressables |
| Text inputs without labels (Stepper field, Body fields, coach input, search) | `kit.tsx`, `body.tsx`, `coach.tsx`, `exercises.tsx` | medium | `accessibilityLabel` on every `TextInput` |
| `outline #71717A` on `#0A0A0F` ≈ 4.1:1, used for 12 dp inactive tab labels, timestamps, stepper suffix (10 dp) | `theme.ts`, `(tabs)/_layout.tsx`, `coach.tsx`, `kit.tsx` | medium | Use `onSurfaceVariant` for text; keep `outline` for borders. Recheck all pairs on the light Forma palette |
| Hardcoded 10–11 dp text (mono labels, timestamps) | `kit.tsx`, `coach.tsx` | low | Forma rule: never under 11 sp; raise to 11–12 |
| Reduce-motion handled in kit, motion.tsx, BorderBeam, but not in `NavIcon` or ExerciseImage flip | `(tabs)/_layout.tsx`, `kit.tsx` | low | Check `reduceMotion` there too |

## Token Coverage Gaps

| Category | Status | Details |
|----------|--------|---------|
| Colors | partial | Roles tokenized; 17 amber literals + tab bar + black drop shadow + `#fff` image backdrop hardcoded |
| Typography | partial | Families and 10-step scale tokenized; ~25 raw `fontSize` overrides |
| Spacing | partial | `sp()` used ~59×, ~24 raw padding/margin/gap numbers |
| Radii | tokenized | `r.*`, a few literals (`borderRadius: 24/32/6`) in coach/body |
| Shadows | partial | Amber `glow.*` tokenized; neutral elevation not |
| Motion | tokenized | `motion.*` durations/easings/spring used throughout |

## Dark Mode Gaps

| Issue | File(s) | Severity | Fix Approach |
|-------|---------|----------|--------------|
| App is dark-only and Forma is light-only: there is no theme switch, so this is a full palette swap, not a mode | `theme.ts`, `app.json userInterfaceStyle: "dark"`, `StatusBar` | high | Change values behind the `m3` roles; set `userInterfaceStyle: "light"`, status bar style, splash/adaptive icon bg (native, next APK) |
| Effects assume a dark ground: amber glows (`boxShadow`), radial `orb`, white hairlines `rgba(255,255,255,…)` vanish on white | `theme.ts` (`line`, `glow`, `orb`), `kit.tsx` hero card | high | Replace with Forma's "white on white" depth (soft neutral shadows, tonal steps); drop orb |
| `ExerciseImage` forces a white box (fits the light brand, jarring on dark today) | `kit.tsx` | low | Becomes native to Forma; keep |

## Responsive Gaps

| Issue | File(s) | Severity | Fix Approach |
|-------|---------|----------|--------------|
| Fixed sizes tuned for one phone (Pixel ~412 dp): 72 dp timer, 64 dp buttons, 11-segment Score row | `workout/[id].tsx`, `kit.tsx` | low | Acceptable for a single-device app; Forma's 120/90 dp `timer`/`hero` sizes need a check at 360 dp and with large font scale |
| `ios.supportsTablet: true` but no tablet layout | `app.json` | low | Set false or ignore (Android only) |

## Naming Inconsistencies

| Issue | File(s) | Severity | Fix Approach |
|-------|---------|----------|--------------|
| Product renamed to Forma (`package.json`, `app.json name/scheme`) but code and docs still say Coach / minimal-dark (kit header, theme comments, slug `trainer-app`, Android package `com.bambatsss.coach`, CLAUDE.md) | `src/ui/kit.tsx`, `src/ui/theme.ts`, `src/app/_layout.tsx`, `app.json` | low | Update comments with the re-theme; leave package id/slug (changing them breaks updates on the installed APK) |
| CLAUDE.md says superset rail is "lime"; code uses amber `SUPERSET_LINE` | `CLAUDE.md`, `workout/[id].tsx` | low | Fix the doc line |
| Components named after M3 (`m3`, "M3 switch", "connected button group") while the style is no longer M3 | `theme.ts`, `kit.tsx` | low | Keep role names as the API, just update comments |

## Summary

- **High severity:** 4
- **Medium severity:** 9
- **Low severity:** 14
- **Overall health:** needs-attention. The kit and token file are clean and well used (no `fontWeight`, no `Alert`, one icon language), but the system is built for the old dark style. Moving to Forma's light identity is a token swap plus clearing about 40 hardcoded amber, size and color values.
