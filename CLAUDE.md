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
- Icons: `src/ui/Icon.tsx` (Material Symbols Rounded). No emoji or text glyphs as icons.
  Motion tokens in `src/ui/theme.ts`.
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
  only sees their rows. Actions: `chat`, `workout`, `meal`, `weekly`, `block`. App side: `src/coach.ts`.
- **Coach brain:** `scripts/build_brain.py` copies a folder of Markdown notes (`CLAUDE.md`, `nutrition.md`,
  latest `plans/YYYY-MM.md`) into `brain.ts` (git-ignored). Rebuild and redeploy after changing them.
  Deploy sends `index.ts`, `brain.ts` and `logic/*.ts` (the deploy replaces all files), `verify_jwt: false`
  (the function checks the user itself).
- **Shared logic:** the function runs copies of `src/logic/{types,units,progression,adjust}.ts`
  (`sh scripts/sync_logic.sh`; `npm test` fails when they differ).
- **Post-workout:** Claude returns a comment plus one decision per exercise; `src/logic/adjust.ts` applies
  guard rails and writes the "Na próxima vez" lines, so text and pre-filled numbers come from the same
  data. Never let the model write next-session numbers itself. Changes go to `coach_changes`.
- **Food:** `dayPlan` / `weekSummary` in `src/logic/food.ts` ("the week is the unit"): rest and training-day
  targets from Settings, a big day is paid back over the next days, low protein adds some the next day.
- **Back check:** table `back_checks`, card `src/ui/BackCheckCard.tsx`, red flags in `src/logic/back.ts`.
- **Blocks run on cycles** (full rotations of the routines), not calendar weeks (`blockStatus`, `blockState`).
- Ship order when a change spans them: migration → phone update → function.

## Behaviour to keep
- **Auto-sync:** every save marks the row dirty and `scheduleSync` pushes ~3 s later, retrying every minute
  offline. No "Sync" button.
- **Booleans:** SQLite stores 0/1, Postgres true/false. Boolean columns are listed under `bool` in `TABLES`
  (`db.ts`); a new boolean column must be added there.
- **No system pop-ups** (`Alert`/`window.confirm`): destructive actions use `ConfirmButton` (`kit.tsx`).
- **Coach text is Markdown:** render with `Markdown` (`src/ui/Markdown.tsx`); one-line previews use `plain()`.
- **Back always works:** `_layout.tsx` sets `unstable_settings.initialRouteName = '(tabs)'`.
- **Sign-out** uses `scope: 'local'` (the default global sign-out revokes the phone's session too).
- **Keyboard:** edge-to-edge Android doesn't resize for the keyboard: screens with a text box at the bottom
  need `KeyboardAvoidingView behavior="padding"` on both platforms.
- **Fonts:** use `f.*` families, never `fontWeight` (Android fakes bold from the regular file).
- **Colors** are `ColorValue`: never build colors by string concatenation or interpolate them in `Animated`.

## Personal data in the web preview
`assets/data/seed.json` (built by `scripts/build_data.py`) is only used in the local **web** preview:
`metro.config.js` resolves `@seed` to it only for `platform === 'web'`; Android bundles always get
`seed.empty.json`. Real installs start empty and pull from Supabase.

## Commands
- `npm test` (logic tests), `npm run typecheck`, `npx expo lint`
- Web preview: `CI=1 npx expo start --web --port 8099`, or the entries in `.claude/launch.json`.
  Keep it signed out when testing workouts, or test data lands in the real account.
- Coach brain: `python3 -I scripts/build_brain.py --coach PATH`, then redeploy the `coach` function.
- Backup: `node scripts/backup.mjs` → `backups/YYYY-MM-DD/` (git-ignored).
- APK: `npx eas-cli@latest build -p android --profile apk` (Supabase settings as EAS environment variables).
- Phone update (JS only): `sh scripts/update.sh "what changed"`. Don't call `eas update` by hand: with
  `--environment` it drops `.env.local` and ships a bundle that cannot reach Supabase.

## Web preview vs the phone
The preview is react-native-web; notifications, the gesture-bar inset, the keyboard and native sound can
only be checked on a phone.
