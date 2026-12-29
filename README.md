<p align="center">
  <img src="docs/brand/hero.png" alt="forma: Train the body you have. Your body, your rules, your code." width="100%">
</p>

<p align="center">
  <b>A training and nutrition app for Android, with a built-in AI coach (Claude).</b><br>
  Built for one person at a time: you run your own copy, with your own database and your own coach.
</p>

<p align="center">
  <img alt="Android" src="https://img.shields.io/badge/platform-Android-141416?style=flat-square">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-141416?style=flat-square">
  <img alt="Supabase" src="https://img.shields.io/badge/backend-Supabase-141416?style=flat-square">
  <img alt="Claude" src="https://img.shields.io/badge/coach-Claude-FF5A1F?style=flat-square">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-141416?style=flat-square">
</p>

Forma tells you what to do today (weights, sets, food, recovery) from your own rules and history,
shows you why every number changed, and lets a coach adjust the plan within limits you set. It
replaces a generic workout tracker with an instrument tuned to one body: the interface is in
Brazilian Portuguese, exercise names stay in English, and everything works offline in the gym.

## Screens

| Hoje (Today) | Treino ativo (Workout) | Coach |
|:---:|:---:|:---:|
| <img src="docs/screenshots/hoje.png" width="260" alt="Today: the next workout as a plate with a start key"> | <img src="docs/screenshots/treino-ativo.png" width="260" alt="Workout: one exercise at a time, weight and reps on two dials"> | <img src="docs/screenshots/coach.png" width="260" alt="Coach: a post-workout comment and a chat"> |
| **Treino (Block)** | **Comida (Food)** | **Corpo (Body)** |
| <img src="docs/screenshots/treino.png" width="260" alt="Training block: cycles and routines"> | <img src="docs/screenshots/comida.png" width="260" alt="Food: protein and calorie bars, rest-day target"> | <img src="docs/screenshots/corpo.png" width="260" alt="Body: weight trend and morning entry"> |

<sub>Screenshots from the web preview with a made-up demo athlete (`assets/data/seed.demo.json`), never real data.</sub>

## What it does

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
- **Comida (Food)**: meals by text or photo, estimated by the coach; a pantry filled from supermarket
  receipts, with label values from [Open Food Facts](https://world.openfoodfacts.org) (ODbL) or the web, and suggested by name while you type a meal; protein and calorie bars; rest and
  training-day targets; "the week is the unit" (a big day is paid back over the next days).
- **Corpo (Body)**: weight, waist and chest trends, back-check history.
- **Home screen widget**: the next workout, the one in progress (one slot of the plate per exercise)
  or "Treino feito", with a key that starts or continues it. Resizable; reads the phone's own
  database, so it works offline.
- **Coach**: the round button beside the tab bar. Chat with Claude, which sees your workouts, food,
  measurements and back checks; a Sunday weekly check.
- **Perfil**: settings, sign-in and targets, opened from the person key at the top right.

## How it works

```
  your coaching notes ──► coach brain ─┐
  (Markdown: goals,                    ▼
   injuries, rules)          ┌──────────────────┐    comment + next weights
                             │  Claude (coach)  │ ─────────────────────────┐
  phone (SQLite, offline) ──►│  Edge Function   │                          │
   workouts · food · body    └──────────────────┘                          ▼
        │      ▲                                              guard rails in the app
        │      └──────────── sync (your Supabase) ◄────────── (src/logic/adjust.ts)
        ▼
  pre-filled session: double progression, deload cycles, knee and back rules
```

1. **The rules are yours.** Progression, deloads and safety limits live in plain TypeScript
   (`src/logic/`), tested, and the coach reads your own notes (who you are, goals, injuries).
2. **The phone decides the numbers.** Every session is pre-filled by the app's own rules, with a
   one-line reason. Nothing to compute mid-set.
3. **The coach can only nudge.** After a workout Claude proposes one decision per exercise; the app
   applies guard rails (at most one step up, never up after pain or into a deload) and writes the
   "next time" lines from the same data, so the text and the numbers always agree.
4. **Offline first.** Everything is saved in SQLite on the phone and synced to your own Supabase
   project when online. Last edit wins.

## Design

<p>
  <img src="docs/brand/forma-badge.svg" width="64" alt="forma logo">&nbsp;
  <img src="docs/brand/forma-badge-dark.svg" width="64" alt="forma logo on ink">
</p>

The look is the **Forma** brand: white objects on a white ground, like a piece of studio hardware.
Hanken Grotesk for text and numbers, IBM Plex Sans Condensed in capitals for labels, one signal
orange (#FF5A1F) per screen for "press this next", green for done, Material Symbols Rounded icons.
The logo is the "two-arc f" (one quarter circle used twice around an orange knob).

<img src="docs/brand/palette.png" alt="Forma colours: ground, object, well, ink, signal, done, food, back" width="100%">

Tokens live in `src/ui/theme.ts`, components in `src/ui/`. The brand book, the clickable prototype,
the design critiques and the build log are in `.design/` (start with
`.design/branding/forma/patterns/STYLE.md` and `.design/projects/forma-rebuild/STATE.md`). Logo
files are in `docs/brand/`; the README images are rendered from `docs/brand/art.html`. Forking?
Recolour the `signal` token and the start key and the logo knob change together.

## Stack
Expo SDK 58 (React Native, expo-router, expo-sqlite), Supabase (Postgres with row-level security,
Auth, Storage, an Edge Function for the coach), Claude via the Anthropic API. The dials and haptics
use react-native-gesture-handler, Reanimated and expo-haptics, and the home screen widget uses
react-native-android-widget, so the app needs a native build (APK), not Expo Go.

## Try it in the browser
```bash
npm install
FORMA_DEMO=1 npx expo start --web
```
The web preview opens with the demo athlete (six weeks of workouts, meals, back checks and coach
messages), no account needed. The coach and sync need your own setup below.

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
4. **Build**: an APK with EAS (`npx eas-cli@latest build -p android --profile apk`) after `eas init`
   with your own Expo account (replace `owner` and `extra.eas.projectId` in `app.json`) and with the
   two Supabase values set as EAS environment variables.

Optional: import a Hevy export with `scripts/build_data.py` (see `scripts/my_data.example.py`).

## Privacy
Your data never goes into the repository. Personal files are git-ignored: `.env.local`,
`CLAUDE.local.md`, `scripts/my_data.py`, `assets/data/seed.json`, `supabase/functions/coach/brain.ts`
and `backups/`. `.easignore` keeps the same files out of EAS build uploads, and phone builds never
bundle any seed file (the web preview uses your own `seed.json` if you built one, otherwise the demo).

## Development
`npm test` (logic tests), `npm run typecheck`, `npx expo lint`. Notes for AI coding agents: `CLAUDE.md`.
The demo data is generated by `python3 -I scripts/build_demo_seed.py`; the README screenshots and
images are rebuilt with `node scripts/docs_images.cjs shots|brand` (see `CLAUDE.md`, "Docs images").

Forma is a training log and coach, not medical advice.

## License
MIT. Exercise data and images: [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
(Unlicense). Fonts: Hanken Grotesk and IBM Plex Sans Condensed (SIL Open Font License).
