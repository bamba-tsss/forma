# Messaging
> Phase: strategy | Brand: forma | Generated: 2026-12-18

Two languages, two surfaces: **pt-BR inside the app** (the owner, the coach) and **English on GitHub / README / Hacker News** (the tinkerer). Same message, same voice. Every line below passed the swap test: put Hevy, Fitbod or Strong in place of Forma and the line stops being true.

---

## 1. Core message

> **Forma adapts to your body, shows why, and is yours to change.**
> pt-BR: **O treino que se ajusta ao seu corpo, mostra o porquê e é seu para mudar.**

Traces to the brief: frustration *"generic apps treat them like everyone else"* (adapts), trust signal *"honesty about why a number changed"* (shows why), tinkerer frustration *"apps they can't change"* (yours to change).

## 2. Supporting messages

### A. Train the body you have
The rules start from your body, not from an average lifter.

Proof points (shipped):
- Progression rules written for a real body: double progression, cycle-based blocks with deload cycles, knee lifts −20%, hinges never to failure.
- Daily back check (pain 0–10, morning stiffness, night pain) with explicit red flags: night pain on ≥2 days or a week-over-week rise → see the doctor.
- Food targets follow the day: 2.500 kcal on training days, 2.300 on rest days, 170 g protein every day; an over day is paid back over the next days, never punished.
- Blocks run on cycles (full rotations of your routines), not calendar weeks, so a missed week doesn't break the plan.

Persona trace: The owner trains around a sensitive back and knee; "every session has to be smart, not just hard".

### B. Every number explained · *Cada número tem um porquê*
Nothing changes without a reason you can read.

Proof points (shipped):
- Under each set: `Meta 8 reps · última vez 70 kg × 8`, green when the goal is hit.
- After each workout the coach writes one line per exercise: `Já ajustei`, `Sobe sozinho` or `Anotei para o coach no computador`.
- The coach's text and the pre-filled weights come from the same data; the model never writes next-session numbers itself, and it can only move a weight inside guard rails (at most one step up, never up after pain ≥4 or into a deload).
- Every automatic change can be undone (`Desfazer`).

Persona trace: The owner distrusts "vague advice, generic AI tone"; the market research shows nobody in the category makes reasoning visible.

### C. Yours to open up · *Seu para abrir*
You hold the screwdriver.

Proof points (shipped or in preparation for release):
- Open source; self-hosted with your own Supabase project and your own Claude key. No subscription, no tracking, no account with us.
- Rules in readable code (`src/logic/progression.ts`, tested) and the coach's brain in plain Markdown files you edit.
- Offline-first: everything is saved on the phone and syncs when back online.
- One accent token: change it and the whole app is recoloured, still recognisably Forma.

Persona trace: the tinkerer, "paying for apps that don't fit them and that they can't change"; trust signals "clean, readable code and docs; honest README".

**Craft is the proof across all three,** never a message of its own. We don't say "beautifully designed"; the screens and the README show it.

## 3. Elevator pitch

**English (GitHub, 30 seconds):**
> Workout apps are built for the average lifter. You adapt to them, and when a number changes, you never see why. Forma is the opposite: a training instrument tuned to one body. It pre-fills every set from rules written for that body, reads your training, food and back pain together, and when its Claude coach changes a weight, it tells you why in one line. And it's open source: your database, your key, your rules. Fork it and tune it to yours.

**pt-BR (spoken, to a friend):**
> Os apps de treino são feitos para o aluno médio: você se adapta a eles e nunca sabe por que um peso mudou. O Forma é o contrário: um instrumento de treino afinado para um corpo. Ele já preenche cada série com regras feitas para o seu corpo, junta treino, comida e dor nas costas, e quando o coach muda um peso, diz o porquê em uma linha. E é código aberto: seu banco, sua chave, suas regras.

## 4. Tagline directions

| # | Tagline | pt-BR | Rationale | Swap test |
|---|---|---|---|---|
| 1 (chosen by the owner, 18 Dec) | **Train the body you have.** | (kept in English everywhere) | Honest and human: someone with a sensitive back and a temperamental knee trains the body they have, not an imagined one. The smart session beats the heroic one. Calm imperative, no shouting. Works under the wordmark, on the README, on the icon caption. | Gym apps sell the body you want; Hevy and Fitbod treat every body the same. The line is false for them. |
| 1b (rejected) | Tuned to one body. | Afinado para um corpo. | Rejected by the owner on 18 Dec: "boring". | — |
| 2 | **Your body, your rules, your code.** | **Seu corpo, suas regras, seu código.** | The manifesto line. Strongest for GitHub and the tinkerer: ends on *code*, which no fitness brand can say. Best as README subtitle or launch-post headline. | No closed app can claim "your code". |
| 3 | **Every number has a why.** | **Cada número tem um porquê.** | The Sage promise, the most concrete and testable. Good for in-app onboarding and the first screenshot caption. | Fitbod's black box and Hevy's logger can't claim it. |

Suggested system: **#1 "Train the body you have." as the tagline, in English** (the owner, 18 Dec), #2 as the open-source manifesto (README, launch post), #3 as the onboarding/feature line. All three respect the voice: no exclamation marks, no imperatives shouting at the reader.

Rejected directions (and why): "Train smarter" (any competitor), "Your AI personal trainer" (Fitbod/Hevy Trainer territory, and hype), "Built different" (gym-bro), "Lift. Log. Learn." (generic triplet).

## 5. Audience mapping

| | **The owner** | **The tinkerer** | *(Channel) Portfolio viewer* |
|---|---|---|---|
| Motivation | Be told what to do today, safely, with a tool the owner enjoys holding | Own a coach that fits their goal; no subscription, no lock-in | See how a designer thinks end to end |
| Key message | `Hoje: Lower A · 6 exercícios · ~60 min` (the app *is* the message) | "Train the body you have. Fork it and tune it to yours." | "A training instrument for one body: designed, built and used daily by its designer." |
| Supporting messages | A (body) and B (why), shown in the UI, never told | C (open) first, then B and A as what they get | B (visible reasoning) and the craft of the system |
| Tone shift | pt-BR, terse, numbers only mid-set; slightly fuller in coach chat and weekly check | English, plain, a touch more explanatory; the owner's first-person "I built this for my back" honesty | English, editorial, still no hype |
| Proof | Their own log: `última vez 70 kg × 8`, the back-check trend, the week's kcal balance | README: screenshot of a real set, the rules file, setup in N steps, licence | Case study: before (Hevy, minimal-dark preset) → after; the voice and guard-rail decisions |
| Channel | The app (Pixel), notifications | GitHub README, Hacker News "Show HN", design/maker communities | a design case study |

### Sample lines per surface

**In-app (pt-BR):**
- Today card: `Lower A - Hinge · próximo da rotação` / `↳ ciclo 2 de 4 · descarga depois`
- Pre-filled set: `Romanian Deadlift · S1 · 80 kg × 8` / `↳ +2,5 kg: bateu 3×8 na última`
- Food: `Hoje: 2.500 kcal · dia de treino. Faltam 820 kcal, 64 g proteína.`
- Onboarding (a fresh fork): `Forma começa vazio. Você define as regras: rotinas, metas, o que conta como dia de treino.` *Forma starts empty. You set the rules: routines, goals, what counts as a training day.*

**GitHub (English):**
- About: *"Open-source strength training app that adapts to your body. Expo + Supabase + Claude."* (plain, for search)
- README title block: **forma** · *Train the body you have.* · "Your body, your rules, your code."
- First README paragraph: "I built Forma because no workout app knew my back. It pre-fills every set from my own rules, explains every change in one line, and runs on my own database. It's yours to fork and re-tune."
