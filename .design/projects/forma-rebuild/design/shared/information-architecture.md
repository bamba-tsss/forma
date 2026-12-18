# Information Architecture
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Source: [../../brief/scope.md](../../brief/scope.md), [../../research/ux-patterns.md §9](../../research/ux-patterns.md)

## Hierarchy

```
forma
├── 01 hoje ............................ (tabs)/index        what to do today
│   ├── → workout/[id] ................. start / continue (outside tabs, no tab bar)
│   ├── → routine/[id] ................. edit today's routine (stack)
│   ├── → exercise/[id] ................ tap an exercise in the preview
│   ├── → back check sheet ............. status row "Check das costas"
│   ├── → coach / comida ............... status rows
│   └── → treino ....................... coach row when the block ends / proposal ready
├── 02 treino (new) .................... (tabs)/treino       what I train and how
│   ├── block status + proposal ........ → block/[id]
│   ├── routines ....................... → routine/[id] → exercises?toRoutine → exercise/[id]
│   └── biblioteca ..................... → exercises → exercise/[id]
├── 03 comida .......................... (tabs)/food
├── 04 coach ........................... (tabs)/coach
├── 05 corpo ........................... (tabs)/body          (+ back check, inline)
└── perfil (profile key, top-right) .... settings (stack)     sign-in, sync, food goals, reminders, backup
```

Stack screens (no tab bar, back key top-left): `workout/[id]`, `routine/[id]`, `exercises`, `exercise/[id]`, `block/[id]`, `settings`.

## Content per destination (after the rebuild)

| Destination | Holds | Moved in | Moved out |
|---|---|---|---|
| Hoje | Plate hero (start / continue / done), routine module (swap + preview), status module (≤ 3 rows: coach · comida · costas, signed-out replaces coach) | — | Body summary card (→ Corpo only), block planning card (→ Treino; Today keeps one coach row pointing there), food meters (→ Comida), full back check (→ sheet) |
| Treino | Block hero (cycle track), block module (status, proposal, plan next), routines module (LED on next), library row | Block section + library card from Mais; routine list (was only reachable from Today's edit icon) | — |
| Comida | Day hero (protein + kcal), add-meal module, meals module | — | — |
| Coach | Sphere header, message stream, input | — | BorderBeam |
| Corpo | Weight/waist hero with trend, entry module, back module (check + 21-day strip), history module | — | — |
| Perfil | Account + sync + this phone, food goals, reminders | Everything left in Mais | Block, library (→ Treino) |

## Grouping rationale

- **Treino = what I train + how.** Block, routines and the exercise library are one mental object (Hevy's Workout tab does the same). The block proposal is reviewed where the block lives.
- **Hoje = what to do now.** One action and at most three lines of status. Everything else is one tap away in its own tab.
- **Perfil = rare.** Sign-in, goals, reminders, backup: set once, top-right corner is acceptable (research: never workout actions there).
- **Back check** belongs to Corpo (history) but is triggered daily from Hoje: one component, two hosts (inline on Corpo, sheet from Hoje).

## Kickers (numbered by tab position)

| Screen | Kicker | Title (type.title) |
|---|---|---|
| Hoje | `01 HOJE` | weekday + date, e.g. `Quinta, 18 dez` |
| Treino | `02 TREINO` | `Treino` |
| Comida | `03 COMIDA` | `Hoje` / date |
| Coach | `04 COACH` | `Coach` |
| Corpo | `05 CORPO` | `Corpo` |
| Perfil | `PERFIL` | `Perfil` |
| Workout | `TREINO · CICLO 2/4 · 24 MIN` (no `02`: the live session is launched from Hoje, not inside the Treino tab; position `2 DE 6` is the header key) | exercise name, or `Leg Curl → Hip Thrust` for a bi-set |
| Rotina | `02 TREINO · ROTINA` | routine name (`Lower A - Hinge`) |
| Biblioteca | `02 TREINO · BIBLIOTECA` | `Biblioteca` |
| Exercício | `02 TREINO · EXERCÍCIO` | exercise name |
| Revisão do bloco | `02 TREINO · BLOCO` | proposal name (`Bloco 3`) |

Stack screens reached from Hoje still use their Treino number (they belong to Treino's hierarchy).

## Terminology (binding, from content-strategy §6)
`bloco` > `ciclo` > `treino` > `série`; `ciclo de descarga` (explained once: "metade das séries, mesmo peso"); `aquecimento`; `check das costas`; `o coach` lowercase; outcomes `Já ajustei` / `Sobe sozinho` / `Anotei para o coach no computador`. Exercise names stay English.
