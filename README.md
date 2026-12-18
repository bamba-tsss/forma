# Forma

A personal training and nutrition app for Android, with a built-in AI coach (Claude).
Built for one person at a time: you run your own copy, with your own database and your own coach.
The interface is in Brazilian Portuguese; exercise names stay in English.

- **Hoje (Today)**: the next workout in your rotation, pre-filled from your last session (double
  progression, deload cycles) with the reason for every number; a morning back check; the coach's
  last note; food and body at a glance.
- **Treino (Workout)**: tick sets, adjust weight and reps, rest and hold timers (a chime that plays over
  your music), warm-ups, supersets, knee and lower-back scores. Finish → a comment from the coach, who
  can set next session's weights within safe limits.
- **Comida (Food)**: meals by text or photo, estimated by the coach; protein and calorie bars; rest and
  training-day targets; "the week is the unit" (a big day is paid back over the next days).
- **Coach**: chat with Claude, which sees your workouts, food, measurements and back checks. A Sunday
  weekly check and next-block proposals you approve in the app.
- **Corpo (Body)**: weight, waist and chest trends, back-check history.
- **Exercise library**: 870+ exercises with pictures from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).

Works offline in the gym: everything is saved on the phone first and synced to your own Supabase
project when online.

## Stack
Expo SDK 58 (React Native, expo-router, expo-sqlite), Supabase (Postgres with row-level security,
Auth, Storage, an Edge Function for the coach), Claude via the Anthropic API.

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
and `backups/`. Phone builds never bundle the seed file.

## Development
`npm test` (logic tests), `npm run typecheck`, `npx expo lint`. Notes for AI coding agents: `CLAUDE.md`.

Forma is a training log and coach, not medical advice.

## License
MIT. Exercise data and images: free-exercise-db (Unlicense).
