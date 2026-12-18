# Conventions
> Design System Analysis | Generated: 2026-12-18

## Naming Patterns

| Convention | Value |
|------------|-------|
| Components | PascalCase function names; feature components in PascalCase files (`BackCheckCard.tsx`); the kit is one lowercase file (`kit.tsx`) |
| Files | Routes lowercase (`food.tsx`, `[id].tsx`, `(tabs)`); services/logic camelCase (`restSound.ts`, `progression.ts`) |
| Utilities | camelCase named exports (`plain`, `longDate`, `stepsFor`, `muscleLabel`) |
| Tokens | Short lowercase objects: `m3`, `c`, `line`, `glow`, `orb`, `r`, `sp`, `f`, `t`, `motion` |
| Styles | No class names. Style objects inline or in a local `const s = StyleSheet.create` |

## Export Style

| Pattern | Usage |
|---------|-------|
| Default exports | Route screens and layouts only (Expo Router requirement) |
| Named exports | Everything in `src/ui`, `src/logic`, services |
| Barrel files | none; import from `../ui/kit`, `../ui/theme` directly |

## Styling Approach

| Aspect | Value |
|--------|-------|
| Primary method | Inline style objects composed with arrays: `[t.small, { color: m3.primary }]` |
| Class merging | n/a (RN style arrays, conditional `cond && {...}`) |
| Component styling | Token imports from `theme.ts`; `StyleSheet.create` only in `kit.tsx` |
| Fonts | Always `fontFamily: f.*` (weight in the family name). **Never `fontWeight`** (Android fakes bold). Zero `fontWeight` uses found |
| Effects | RN `boxShadow` strings (glow), `backgroundImage` CSS gradients (orb, hero wash). No blur/noise (needs native module) |
| Motion | `Animated` with `motion.*` tokens; `useNativeDriver: false` (animating layout/colors); respect reduce-motion |
| Colors | Pass `ColorValue`, never build colors by string concatenation or interpolate them in `Animated` (platform colors) |
| Dialogs | **No `Alert` / `window.confirm`**: use `ConfirmButton` (two taps). Zero uses found |
| Icons | `Icon` with Material Symbols Rounded names; no emoji or text glyphs as icons |
| Copy | pt-BR strings inline; exercise names English; dates via `src/ui/dates.ts` (`pt-BR`), never `toLocaleDateString('en-GB')` |
| Responsive approach | Single phone layout (Pixel ~412×915 dp), flex + `%` widths; safe-area insets for top/bottom (edge-to-edge); `KeyboardAvoidingView behavior="padding"` on both platforms |

## Import Aliases

| Alias | Maps to |
|-------|---------|
| `@seed` | `assets/data/seed.json` on web, `seed.empty.json` on Android (Metro resolver, `metro.config.js`) |
| (none else) | Relative imports everywhere (`../../ui/kit`); `tsconfig` extends `expo/tsconfig.base`, no `paths` |

## File Organization

**Pattern:** type-based, flat inside each folder.

`src/app/` routes (tabs group + detail stacks) · `src/ui/` kit, tokens, presentational/feature components · `src/logic/` pure rules + tests (mirrored into `supabase/functions/coach/logic/` by `scripts/sync_logic.sh`) · `src/*.ts` services (db, data, sync, coach, notify, restSound, library) · `supabase/` migrations + Edge Function · `scripts/` build/deploy helpers.

## Where to Add

| Type | Location | Naming | Example |
|------|----------|--------|---------|
| Component (generic) | `src/ui/kit.tsx` | PascalCase named export | `SegmentedStat` |
| Component (feature) | `src/ui/` | PascalCase file + export | `src/ui/RestTimerSheet.tsx` |
| Page | `src/app/` or `src/app/(tabs)/` | lowercase route file, default export | `src/app/history/[id].tsx` |
| Utility | `src/logic/` (pure) or `src/ui/` (format) | camelCase | `src/logic/volume.ts` |
| Token / Theme | `src/ui/theme.ts` | add to existing object (`m3`, `line`, `glow`, `t`, `motion`) | `glow.sheet` |
