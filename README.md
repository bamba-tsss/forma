# Forma

A personal training and nutrition app for Android, with a built-in AI coach (Claude).
Built for one person at a time: you run your own copy, with your own database and your own coach.
The interface is in Brazilian Portuguese; exercise names stay in English.

- **Hoje (Today)**: the next workout in your rotation as a big "plate" with a COMEÇAR key,
  pre-filled from your last session (double progression, deload cycles) with the reason for every
  number; a morning back check; food and body at a glance.
- **Workout screen**: one exercise (or one superset) at a time, in order, with each warm-up right
  before its own first set. Weight and reps are set with two dials under the active set (with a
  haptic tick per step); rest and hold timers (a chime that plays over your music); a strip at the
  bottom shows what's done, the rest countdown and what comes next. Finish → a comment from the
  coach, who can set next session's weights within safe limits.
- **Treino**: the current block and its cycles, next-block proposals you approve in the app, your
  routines, and an exercise library of 870+ exercises with pictures from
  [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).
- **Comida (Food)**: meals by text or photo, estimated by the coach; protein and calorie bars; rest and
  training-day targets; "the week is the unit" (a big day is paid back over the next days).
- **Corpo (Body)**: weight, waist and chest trends, back-check history.
- **Coach**: the round button beside the tab bar. Chat with Claude, which sees your workouts, food,
  measurements and back checks; a Sunday weekly check.
- **Perfil**: settings, sign-in and targets, opened from the person key at the top right.

Works offline in the gym: everything is saved on the phone first and synced to your own Supabase
project when online.

## Stack
Expo SDK 58 (React Native, expo-router, expo-sqlite), Supabase (Postgres with row-level security,
Auth, Storage, an Edge Function for the coach), Claude via the Anthropic API. The dials and haptics
use react-native-gesture-handler, Reanimated and expo-haptics, so the app needs a native build
(APK), not Expo Go.

## Design
The look is the **Forma** brand: white objects on a white ground, like a piece of studio hardware.
Hanken Grotesk for text and numbers, IBM Plex Sans Condensed in capitals for labels, one signal
orange (#FF5A1F) per screen for "press this next", green for done, Material Symbols Rounded icons.
The logo is the "two-arc f" (one quarter circle used twice around an orange knob). Tokens live in
`src/ui/theme.ts`, components in `src/ui/`. The brand book, the clickable prototype, the design
critiques and the build log are in `.design/` (start with `.design/branding/forma/patterns/STYLE.md`
and `.design/projects/forma-rebuild/STATE.md`).

## Run your own
1. **Supabase**: create a project, run the SQL files in `supabase/migrations/` in order, create your
   user in Authentication → Users, and turn **off** "Allow new users to sign up" (the app has no sign-up,
   and anyone with an account could use your coach).
2. **App settings**: copy `.env.example` to `.env.local` and fill in your project URL and publishable key.
3. **Coach**: write your coaching notes as Markdown in a folder (`CLAUDE.md`: who you are, goals,
   injuries, rules; `nutrition.md`; `plans/YYYY-MM.md`), then
   `python3 -I scripts/build_brain.py --coach /path/to/that/folder`. This writes
   `supabase/functions/coach/brain.ts`, which is git-ignored because it holds your health data.
   Deploy the `coach` function (files `index.ts`, `brain.ts`, `logic/*.ts`, JWT verification off: the
   function checks the user itself) and set the `ANTHROPIC_API_KEY` secret in the Supabase dashboard.
4. **Run**: `npm install`, then `npx expo start --web` for a browser preview, or build an APK with EAS
   (`npx eas-cli@latest build -p android --profile apk`) after `eas init` with your own Expo account
   (replace `owner` and `extra.eas.projectId` in `app.json`) and with the two Supabase values set as
   EAS environment variables.

Optional: import a Hevy export with `scripts/build_data.py` (see `scripts/my_data.example.py`).

## Privacy
Your data never goes into the repository. Personal files are git-ignored: `.env.local`,
`CLAUDE.local.md`, `scripts/my_data.py`, `assets/data/seed.json`, `supabase/functions/coach/brain.ts`
and `backups/`. `.easignore` keeps the same files out of EAS build uploads, and phone builds never
bundle the seed file.

## Development
`npm test` (logic tests), `npm run typecheck`, `npx expo lint`. Notes for AI coding agents: `CLAUDE.md`.

Forma is a training log and coach, not medical advice.

## License
MIT. Exercise data and images: free-exercise-db (Unlicense).
