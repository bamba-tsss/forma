# Forma

An Android training and nutrition app for one person: routines, workout logging with pre-filled
weights, an exercise library with pictures, body measurements, food logging, and a built-in Claude
coach. Installed from an APK (not on the Play Store). See `README.md` for setup.

@AGENTS.md

Personal notes for your own install go in `CLAUDE.local.md` (git-ignored, loaded automatically).

## Privacy rules (open source)
- Never commit personal data: names, health conditions, body numbers, workout history, account ids,
  Supabase URLs or keys. They belong in git-ignored files: `.env.local`, `CLAUDE.local.md`,
  `scripts/my_data.py`, `assets/data/seed.json`, `supabase/functions/coach/brain.ts`, `backups/`.
- Code, comments, tests and prompts speak of "the user" / "the athlete", never a named person.
- Never print or type keys or secrets. The Supabase publishable key is public by design but still
  lives in `.env.local`, not in tracked files. The Anthropic key is a Supabase function secret.

## Language
- The UI is in **Brazilian Portuguese**; **exercise names stay in English** everywhere.
- No i18n library: strings are written in Portuguese in the screens and in `src/logic/*`; tests match them.
- Dates: `src/ui/dates.ts` (`longDate`, `shortDate`, `dayMonth`, `dateTime`, locale pt-BR).
- Library muscles/equipment are shown via `muscleLabel` / `equipmentLabel` in `src/library.ts`.
- "Como fazer" steps in Portuguese: `assets/data/steps-pt.json` (library id → steps), read by `stepsFor()`.
- The coach function's `APP` prompt tells Claude to answer in pt-BR and keep exercise names in English.

## How it's built
- Expo SDK 58, expo-router, expo-sqlite, Supabase. Routes in `src/app/`, logic in `src/logic/` (pure TS,
  `npm test`), local DB `src/db.ts`, queries `src/data.ts`, sync `src/sync.ts`, UI kit `src/ui/`.
- Icons: `src/ui/Icon.tsx` (Material Symbols Rounded, weight 300; Filled only for the selected tab and
  the done `check_circle`). No emoji or text glyphs as icons. Motion tokens in `src/ui/theme.ts`.
- Phone-first: everything is saved in SQLite on the phone (works offline); `dirty` rows are pushed to
  Supabase and changes pulled by `synced_at`. Last edit wins. Trigger `a_keep_newer` (migration 0006)
  keeps the server row when an upsert brings an older `updated_at`.
- When editing routines by SQL, bump `updated_at` only on rows whose prescription changed:
  `progression.ts` treats an item edited after the last session as a new prescription.
- Weights are always stored in **kg**; each exercise has `unit` (kg|lb) for display and `step_kg`.
- Exercise library: `assets/data/library.json` from free-exercise-db (Unlicense), images from GitHub raw.
- Online schema: `supabase/migrations/`. RLS: each row belongs to `auth.uid()`. One user, created in the
  Supabase dashboard; no sign-up in the app (turn sign-ups off in Supabase Auth).
- **Coach:** Edge Function `supabase/functions/coach` (Deno) calls Claude with the user's session, so it
  only sees their rows. Actions: `chat`, `workout`, `meal`, `receipt`, `labels`, `weekly`, `block`. App side: `src/coach.ts`.
- **Coach brain:** `scripts/build_brain.py` copies a folder of Markdown notes (`CLAUDE.md`, `nutrition.md`,
  latest `plans/YYYY-MM.md`) into `brain.ts` (git-ignored). Rebuild and redeploy after changing them.
  Deploy sends `index.ts`, `brain.ts` and `logic/*.ts` (the deploy replaces all files), `verify_jwt: false`
  (the function checks the user itself). After a deploy: OPTIONS answers 200, an unsigned POST 401, and the files read back
  equal the local ones (`types.ts` isn't returned: types only).
- **Shared logic:** the function runs copies of `src/logic/{types,units,progression,adjust,pantry}.ts`
  (`sh scripts/sync_logic.sh`; `npm test` fails when they differ).
- **Post-workout:** Claude returns a comment plus one decision per exercise; `src/logic/adjust.ts` applies
  guard rails and writes the "Na próxima vez" lines, so text and pre-filled numbers come from the same
  data. Never let the model write next-session numbers itself. Changes go to `coach_changes`.
- **Food:** `dayPlan` / `weekSummary` in `src/logic/food.ts` ("the week is the unit"): rest and training-day
  targets from Settings, a big day is paid back over the next days, low protein adds some the next day.
- **Pantry:** a receipt photo (Comida → Despensa, `src/app/pantry.tsx`) becomes `pantry_items` rows (values per 100 g,
  first estimated by Claude; the photo is not stored). Then `labels` replaces the estimates with real label values, 3 products per call:
  Open Food Facts first, web search second. `source` holds the page (or `fresh` / `none`); a url counts only if it was in the search results. Meals use those values and lower `left_pct` on their first estimate only;
  chat suggests food from the list. Rules in `src/logic/pantry.ts`: a meal can only lower a level, the same receipt twice adds nothing.
  Search results list the product's `marks` (organic associations), since a receipt often prints the mark, not the variety. A wrong product
  is worse than none. To correct a row by SQL, leave `updated_at` alone: the phone pulls by `synced_at`.
- **Meal field suggestions:** while a meal is typed, `mealHints` (`src/logic/mealInput.ts`) offers matching pantry products under the
  field; a tap puts the exact name in and leaves ", " for the next food (`mealText` drops it on save). On the phone only, no AI call.
  It is only a shortcut: `meal` sends the free text with the whole pantry list, and Claude matches by meaning.
- **Back check:** table `back_checks`, card `src/ui/BackCheckCard.tsx`, red flags in `src/logic/back.ts`.
- **Blocks run on cycles** (full rotations of the routines), not calendar weeks (`blockStatus`, `blockState`).
- Ship order when a change spans them: migration → phone update → function.

## Behaviour to keep
- **Auto-sync:** every save marks the row dirty and `scheduleSync` pushes ~3 s later, retrying every minute
  offline. No "Sync" button.
- **Booleans:** SQLite stores 0/1, Postgres true/false. Boolean columns are listed under `bool` in `TABLES`
  (`db.ts`); a new boolean column must be added there.
- **No system pop-ups** (`Alert`/`window.confirm`): destructive actions use `ConfirmKey` (`kit.tsx`, tap twice).
- **Coach text is Markdown:** render with `Markdown` (`src/ui/Markdown.tsx`); one-line previews use `plain()`.
- **Back always works:** `_layout.tsx` sets `unstable_settings.anchor = '(tabs)'`.
- **Sign-out** uses `scope: 'local'` (the default global sign-out revokes the phone's session too).
- **Keyboard:** edge-to-edge Android doesn't resize for the keyboard: screens with a text box at the bottom
  need `KeyboardAvoidingView behavior="padding"` on both platforms.
- **Fonts:** use `f.*` families, never `fontWeight` (Android fakes bold from the regular file).
- **Colors** are `ColorValue`: never build colors by string concatenation or interpolate them in `Animated`.

## Design (Forma brand, since 1.1.0)
- Brand book: `.design/branding/forma/patterns/STYLE.md` (rules) and `guidelines.html`; the redesign
  project (decisions, prototype, critiques, build log) is `.design/projects/forma-rebuild/`. The
  decisions under "Decisions" in its `STATE.md` are binding.
- Tokens in `src/ui/theme.ts`: surfaces `c.ground` #F2F2F0 → `c.object` #F7F7F5 → `c.highlight` #FFFFFF,
  ink #141416, **one signal orange #FF5A1F per screen** (the next thing to press), done green, food yellow,
  back blue, red only for body warnings. Depth comes from `depth.*` box shadows; light falls from the
  top-left and never moves.
- Fonts: Hanken Grotesk (text, numbers), IBM Plex Sans Condensed in caps (labels, `type.label`). No monospace.
- Kit (`src/ui/kit.tsx`): `Key`, `ConfirmKey`, `KeyGroup`, `Knob`, `Led`, `Well`, `Field`, `Meter`, `Module`,
  `Seam`, `StatusRow`, `ProfileKey`, `ScreenHeader`, `Sheet` (host modal|inline), `Switch`, `NumberField`.
  −/+ pairs sit `space.pairGap` (12 dp) apart and keys never shrink.
- Navigation (`src/app/(tabs)/_layout.tsx`): four tabs (hoje · treino · comida · corpo) in a white pill that
  floats over the content (no bar background; selected tab in signal orange), plus the coach as its own
  round button (`CoachSphere`, colours drift; faster while it answers). Tab screens pad their bottom with
  `useTabBarSpace()` (`src/ui/tabBar.ts`). Perfil (`settings`) is a tab route hidden from the bar, opened by
  the profile key; the bar is hidden there.
- Workout screen (`src/app/workout/[id].tsx`): one exercise or superset at a time, order from
  `src/logic/sequence.ts` (tested: supersets run in rounds starting on the first exercise, each warm-up
  right before its own first set, no rest between exercises of a round). Dials (`Dial.tsx`, gesture-handler
  + Reanimated) sit under the active set; only the dial's mark layer rotates, never its shadow.
  `SetModule`, `RestBar`, `WorkoutStrip` (FEITO / rest / A SEGUIR), clock maths in `src/logic/clock.ts`.
- Motion (`src/ui/motion.tsx`, transitions.dev recipes ported to RN Animated; no blur, no bounce):
  `SwapText`, `ThinkingStates`, `SubtleNumber` (rest-timer digits), the success check on the done key
  (`SetModule.tsx`). Haptics: `tick('select'|'press'|'done')` (expo-haptics, guarded). Respect
  `useReduceMotion()`. Soft press = scale 0.98.
- Native modules (gesture-handler, reanimated, worklets, expo-haptics, @expo/ui, expo-splash-screen since 1.1.0;
  react-native-android-widget since 1.2.0) ship only in an APK. `runtimeVersion` follows the app version, so updates
  never reach an older APK: adding a native module means a version bump and a new APK.
- App icon, adaptive icons, splash (`expo-splash-screen` in `app.json`) and favicon are the "two-arc f";
  masters and generator in `.design/branding/forma/identity/logo/`.

## Home screen widget (since 1.2.0)
- `react-native-android-widget`, configured in `app.json` (name `FormaTreino`, fonts, sizes, preview image). It shows the
  next workout, the running one, or "Treino feito", read from the phone's SQLite with the same queries as Hoje (no network).
- Words: `src/logic/widget.ts` (tested). Data: `src/widget/state.ts`. Look: `src/widget/FormaWidget.tsx` + `plate.ts` (SVG).
- `index.ts` is the app entry: it registers the widget's task handler before the router. `refreshWidget()` redraws it when the
  app comes to the front or goes to the background; Android also asks every 3 h.
- The hub opens `forma://start?routine=<id>` (`src/app/start.tsx`: opens the running workout or starts that routine).
- Files with an `.android.tsx` twin must be `.tsx` too: Metro finds `x.ts` before `x.android.tsx` and the widget would be empty.
- Changes to the widget's words or look are JS (phone update); its `app.json` settings (name, sizes, fonts, preview
  image) are native (new APK). The web preview has no widget: check it on a phone.
- Widget components are plain functions turned into a picture: no hooks, no React Native views, only the library's widgets.

## Watch app (Wear OS, since 1.3.0, first step)
- `watch/` is a small native Kotlin app (plain Android views, no Compose): the set to do now, the rest countdown, a done key.
  `plugins/withWatch.js` adds it to the generated `android/` as `:watch`; the phone APK does not contain it.
- Android links the two only when **applicationId and signing key match**: both APKs come from the same EAS project.
- Phone side: `modules/watch-link` (local Expo module: messages, last state and an inbox on disk) → `src/watch/link.ts` →
  the workout screen (`complete()`), or straight into the database when that screen is closed. Rules: `src/logic/watch.ts` (tested).
- The phone sends the remaining sets as an ordered queue, each with its rest, so the watch goes on alone; it never decides the order.
  A ticked set is resent until the phone has it on disk (`ack`) and stays hidden until the phone's state lists it in `applied`.
- Timed sets run on the watch: prep, hold, then the set ticks itself at zero (`Store.startHold`; one system alarm for the next buzz).
- The round screen is 192 dp and never scrolls: every line in `MainActivity` has a fixed height and shrinks its text to fit.
- Only messages to a nearby device (`Node.isNearby`): no DataClient (it is backed up to Google's cloud), no Google Fit / Health Connect.
- JS timers stop behind the lock screen: `publishWatch` sends at once when the app is not active.
- Build: `npx eas-cli@latest build -p android --profile watch`; install with `adb install -r` over Wi-Fi. Raise `versionCode` in
  `watch/build.gradle` with each version. EAS Updates never reach the watch: keep the message format compatible or reinstall it.

## Personal data in the web preview
`assets/data/seed.json` (built by `scripts/build_data.py`) is only used in the local **web** preview:
`metro.config.js` resolves `@seed` to it only for `platform === 'web'`; Android bundles always get
`seed.empty.json`. Real installs start empty and pull from Supabase.
Without `seed.json`, or with `FORMA_DEMO=1`, the web preview loads `assets/data/seed.demo.json`: a made-up
athlete (`python3 -I scripts/build_demo_seed.py`, dated up to the day it runs). README screenshots
(`docs/screenshots/`) and images (`docs/brand/`, rendered from `docs/brand/art.html`) use only that demo
data: never take screenshots of a real account. The "demo" entry in `.claude/launch.json` (port 8102)
serves it. The browser keeps the first demo data per address, and only one tab can hold its database: for fresh data, or on a
`createSyncAccessHandle` error, open another address such as `http://test1.localhost:8102`.

## Commands
- `npm test` (logic tests), `npm run typecheck`, `npx expo lint`
- Web preview: `CI=1 npx expo start --web --port 8099`, or the entries in `.claude/launch.json`.
  Keep it signed out when testing workouts, or test data lands in the real account.
- Coach brain: `python3 -I scripts/build_brain.py --coach PATH`, then redeploy the `coach` function.
- Backup: `node scripts/backup.mjs` → `backups/YYYY-MM-DD/` (git-ignored).
- APK: `npx eas-cli@latest build -p android --profile apk` (Supabase settings as EAS environment variables).
- Phone update (JS only): `sh scripts/update.sh "what changed"`. Don't call `eas update` by hand: with
  `--environment` it drops `.env.local` and ships a bundle that cannot reach Supabase.

## Docs images (README)
- Screenshots (`docs/screenshots/`) and brand images (`docs/brand/hero.png`, `social.png` for GitHub's social
  preview, `palette.png`, rendered from `docs/brand/art.html`) come only from the demo athlete.
- Rebuild: `npm i --no-save playwright && npx playwright install chromium` once; start the demo preview
  (`FORMA_DEMO=1 CI=1 npx expo start --web --port 8102`, or the "demo" launch entry); then
  `node scripts/docs_images.cjs shots` and `node scripts/docs_images.cjs brand`. Refresh the demo's dates first
  with `python3 -I scripts/build_demo_seed.py` (and restart the preview: `CI=1` doesn't watch files).
- Logo files in `docs/brand/*.svg` are copies from `.design/branding/forma/identity/logo/`; keep them in step.

## Web preview vs the phone
The preview is react-native-web; notifications, the home screen widget, the gesture-bar inset, the keyboard and
native sound can only be checked on a phone.
