# Components
> Design System Analysis | Generated: 2026-12-18

## UI Kit Detection

**UI Kit:** none (custom). Hand-built kit in `src/ui/kit.tsx`, named after Material 3 Expressive pieces (connected button group, M3 switch, icon button kinds), skinned with the GSP "minimal dark" preset.
**Source:** `package.json` has no UI-kit dependency; all screens import from `src/ui/kit.tsx`. Kit header comment points to `.design/branding/_style-minimal-dark/patterns/STYLE.md`.

## Existing Components

| Component | Path | Props / Variants | Reusable? | Notes |
|-----------|------|------------------|-----------|-------|
| Card | `src/ui/kit.tsx` | `kind`: filled · high · hero · outlined · warn; `onPress`, `style` | yes | Hero = amber hairline + gradient wash + glow. Pressable variant has no a11y role |
| Button | `src/ui/kit.tsx` | `kind`: primary · ghost · outlined · danger · link; `small`/`large` (40/52/64 h), `icon`, `disabled` | yes | Press morph (radius tighten + scale 0.98), amber glow on primary, slate disabled primary |
| ConfirmButton | `src/ui/kit.tsx` | `title`, `confirmTitle`, `onConfirm`, Button sizes/kinds (default danger) | yes | Two-tap confirm, resets after 4 s. Replaces `Alert`/`confirm()` (project rule) |
| IconButton | `src/ui/kit.tsx` | `kind`: standard · tonal · filled; `size`, `label` (required), `color`, `bg` | yes | Only kit control that forces an a11y label |
| Label | `src/ui/kit.tsx` | `icon`, `right`, `color` | yes | Section title inside a card |
| Avatar | `src/ui/kit.tsx` | `icon`, `bg`, `color`, `size` | yes | Icon on a tonal disc |
| ScreenHeader | `src/ui/kit.tsx` | `title`, `sub` (amber mono kicker), `right` | yes | Tab-screen large title, handles top inset |
| Chip | `src/ui/kit.tsx` | `label`, `on`, `color` (custom selected fill), `icon` | yes | Pill filter, leading check when on |
| ButtonGroup | `src/ui/kit.tsx` | generic `options[{key,label,sub}]`, `value`, `onChange`, `mark`, color overrides | yes | M3 connected single-select, radio a11y roles, animated inner radius |
| Switch | `src/ui/kit.tsx` | `value`, `onChange`, `label`, `disabled` | yes | M3 52×32 switch, replaces RN Switch |
| Stepper | `src/ui/kit.tsx` | `value`, `onChange`, `step`, `suffix`, `width` | yes | −/+ IconButtons + decimal TextInput (accepts comma). TextInput has no a11y label |
| ExerciseImage | `src/ui/kit.tsx` | `images`, `size`: large · thumb, `still` | yes | Start/end photo flip every 1.1 s; hardcoded white backdrop |
| Score | `src/ui/kit.tsx` | `label`, `value` 0–10, `onChange` | yes | Pain/effort picker; good/warn/bad thresholds hardcoded (≤3, ≤5) |
| Bar | `src/ui/kit.tsx` | `label`, `value`, `target`, `unit`, `big` | yes | Animated progress (kcal/protein), red when >108% |
| Badge | `src/ui/kit.tsx` | `label`, `icon`, `tone`: primary · warn · neutral | yes | Uppercase mono label |
| ListItem | `src/ui/kit.tsx` | `icon`, `title`, `sub`, `right`, `onPress` | yes | Settings-style row |
| Row | `src/ui/kit.tsx` | `style` | yes | Horizontal flex helper, gap 8 |
| inputStyle | `src/ui/kit.tsx` | style object | yes | Text field style (not a component) |
| Icon | `src/ui/Icon.tsx` | `name` (Material Symbol), `size`, `color`, `fill` | yes | Single icon language; no emoji/glyph icons |
| Markdown | `src/ui/Markdown.tsx` | `text`, `style`, `color`; `plain()` helper | yes | Bold/italic/lists/headings for coach text, no dependency |
| SwapText | `src/ui/motion.tsx` | `text`, `style`, `numberOfLines`, `distance` | yes | transitions.dev text swap |
| ThinkingStates | `src/ui/motion.tsx` | `states[]`, `style`, `hold` | yes | Cycling "thinking" lines, live region polite |
| BorderBeam | `src/ui/BorderBeam.tsx` | `active`, `radius`, `thickness`, `style`, children | yes | libraries.dev border beam rebuilt with Animated |
| BackCheckCard | `src/ui/BackCheckCard.tsx` | `checks`, `onSaved` | partially | Feature card (daily back check), uses Card/Chip/Score/Avatar |
| DayTypeRow | `src/ui/DayTypeRow.tsx` | `plan`, `date`, `workout`, `today`, `onChange` | partially | Feature row (training vs rest day + switch) |
| NavIcon | `src/app/(tabs)/_layout.tsx` | `name`, `focused` | no | Tab icon with growing amber pill; local to tab layout |
| Field / Trend / BackHistory | `src/app/(tabs)/body.tsx` | various | no | Local to Body screen (Trend = mini bar chart) |
| MealRow | `src/app/(tabs)/food.tsx` | `meal`, `onChanged` | no | Local to Food |
| SetRef / WarmRow | `src/app/workout/[id].tsx` | `line`, `unit`, … | no | Local to the workout screen; also inline rest-timer sheet and superset rail |

> 29 listed (17 kit exports + 8 other `src/ui` pieces + local screen components). No more to summarize.

### Screens (12 route files)

Tabs: Hoje (`index`), Comida (`food`), Coach (`coach`), Corpo (`body`), Mais (`settings`). Stack: `workout/[id]` (524 lines, biggest), `routine/[id]`, `exercise/[id]`, `block/[id]`, `exercises`. Layouts: root `_layout.tsx`, `(tabs)/_layout.tsx`.

## Where to Add

| Type | Location | Pattern |
|------|----------|---------|
| UI component (generic) | `src/ui/kit.tsx` | Named export, PascalCase, props typed inline, styles from `theme.ts` tokens |
| Feature component | `src/ui/<PascalCase>.tsx` | One component per file, named export (e.g. `BackCheckCard.tsx`) |
| Page / Screen | `src/app/` | Expo Router file routes; `(tabs)/` for tabs, `<thing>/[id].tsx` for detail; default export |
| Utility / logic | `src/logic/<camelCase>.ts` | Pure TS, named exports, tested in `*.test.ts` |
| Hook | inline in the file that uses it | No `hooks/` folder yet; e.g. `usePressMorph` lives in `kit.tsx` |
