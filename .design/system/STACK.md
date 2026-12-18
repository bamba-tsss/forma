# Stack
> App: `trainer-app/` (product name **Forma**, was "Coach"; package `forma`) | Repo type: single
> Design System Analysis | Generated: 2026-12-18

## Classification

**Codebase type:** `existing`
**Rationale:** Live Android app (APK on a Pixel, EAS Updates) with 12 route files (~2,200 lines), a hand-built UI kit (`src/ui/kit.tsx`, 17 exports), a token file (`src/ui/theme.ts`), pure-TS logic with tests, SQLite + Supabase sync and an Edge Function coach.

## Tech Stack

| Layer | Value |
|-------|-------|
| Framework | Expo SDK 58 (`expo ~58.1.1`), React Native 0.88.1, React 19.3, react-native-web 0.21 (web preview only) |
| Language | TypeScript 6.0 (`strict`, `allowImportingTsExtensions`) |
| Styling | Inline style objects + one `StyleSheet.create` (in `kit.tsx`); tokens imported from `src/ui/theme.ts`. RN `boxShadow` and `backgroundImage` (CSS gradients) used for glow/orb |
| UI Kit | None (no third-party kit). Custom kit in `src/ui/kit.tsx`, M3 Expressive-inspired, restyled to GSP "minimal dark" |
| Icons | Material Symbols Rounded via `expo-symbols` + `@expo-google-fonts/material-symbols-rounded` (500 Medium, regular + filled) |
| Fonts | `@expo-google-fonts` Space Grotesk (600/700), Inter (400/500/600/700), JetBrains Mono (500); loaded with `useFonts` in `src/app/_layout.tsx` |
| Package Manager | npm (`package-lock.json`) |
| Build Tool | Metro (custom `metro.config.js`: wasm + ogg assets, COEP/COOP headers, `@seed` alias for web only); EAS Build (APK) + EAS Update |
| Lint / test | ESLint 9 flat (`eslint-config-expo`), `node --test src/logic/*.test.ts`, `tsc --noEmit` |

## Architecture Patterns

| Pattern | Value |
|---------|-------|
| Component style | Function components, props typed inline; no forwardRef/compound components |
| State management | `useState`/`useEffect` per screen; module-level state in `src/sync.ts`, `src/coach.ts`; kv table in SQLite for prefs |
| Data fetching | Local-first: `expo-sqlite` (`src/db.ts`, `src/data.ts`), dirty rows pushed to Supabase (`src/sync.ts`); coach via Supabase Edge Function (`src/coach.ts`). Screens reload with `useFocusEffect` |
| Routing | Expo Router (`src/app/`), tabs group `(tabs)` + stack screens `workout/[id]`, `routine/[id]`, `exercise/[id]`, `block/[id]`, `exercises` |
| File organization | Type-based: `src/app` (routes), `src/ui` (kit + tokens), `src/logic` (pure TS rules), top-level `src/*.ts` services |
| Motion | RN `Animated` only (no Reanimated / Skia); tokens in `theme.motion`; reduce-motion respected via `AccessibilityInfo` |
| Language | UI in pt-BR, hardcoded strings (no i18n); exercise names English |
| Theme mode | Dark only (`userInterfaceStyle: "dark"` in `app.json`) |

## Key Paths

| Path | Purpose |
|------|---------|
| Components | `src/ui/kit.tsx` (kit), `src/ui/*.tsx` (Icon, Markdown, BorderBeam, motion, BackCheckCard, DayTypeRow) |
| Layouts | `src/app/_layout.tsx` (root stack, fonts, header style), `src/app/(tabs)/_layout.tsx` (tab bar, orb background) |
| Pages / Screens | `src/app/(tabs)/{index,food,coach,body,settings}.tsx`, `src/app/workout/[id].tsx`, `routine/[id].tsx`, `exercise/[id].tsx`, `block/[id].tsx`, `exercises.tsx` |
| Tokens / Theme | `src/ui/theme.ts` (`m3`, `c`, `line`, `glow`, `orb`, `r`, `sp`, `f`, `t`, `motion`) |
| Dates / formatting | `src/ui/dates.ts` (pt-BR) |
| Config | `app.json`, `eas.json`, `metro.config.js`, `tsconfig.json`, `eslint.config.js` |
| Public / Assets | `assets/` (icons, adaptive icon layers, `sounds/rest-chime.ogg`, `data/library.json`, `data/steps-pt.json`) |
| Brand / style docs | `.design/branding/_style-minimal-dark/` (shipped style), `.design/branding/forma/` (new brand, identity done, patterns pending) |
