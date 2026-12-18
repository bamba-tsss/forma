# Content Strategy
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · Derived only from `.design/branding/forma/strategy/voice-and-tone.md` and `messaging.md` (cited as V§ / M§). New strings below follow those rules; they are proposals for the design phase, not new voice.

Voice: **exact, calm, plain** (V§1). pt-BR UI, English exercise names (V intro). Number first, reason in one line, next step last (V§2). No exclamation marks, no emoji, no jokes (V§6).

---

## 1. Mid-set microcopy (workout screen, tone column "Mid-set": serious 1, authoritative 1, V§4)

| Slot | Pattern | Example | Rule source |
|---|---|---|---|
| Header readout | `TREINO n DE N · CICLO c/C` (caps label) | `02 TREINO · CICLO 2/4 · 2 DE 6` | V§7 `bloco → ciclo → treino → série`; set-module.md |
| Set position | `Sn DE N` | `S2 DE 3` | V§7 set labels |
| Hero | number + unit (no-break space) + `×` reps | `72,5 KG × 8` | V§6 numbers, symbols |
| Why line | `[change]: [fact from their log]`, ≤ ~45 chars | `+2,5 kg: bateu 3×8 na última` | V§2, M§5 sample lines |
| Goal line | `Meta n · última vez X kg × n` | `Meta 8 · última vez 70 kg × 8` | V§4 mid-set example |
| Goal missed | `Meta 8 · fez 6` | (no judgement word) | V§3 respect |
| Active-row label | `NO DIAL ↑` | caps, visual only | set-module.md |
| Dial captions | `FIG. 2 · PESO · GIRE OU TOQUE`, `FIG. 3 · REPS` | | STYLE vocabulary |
| Warm-ups | `AQUECIMENTO · não conta na progressão` | shipped string, keep | V§7 |
| Superset | `BI-SET A · 1 DE 2` + `Sem descanso: emende em Leg Curl` / `Depois descanse 1:30 e volte para Romanian Deadlift` | shipped strings, keep | V§2 next step last |
| Rest | `DESCANSO 1:30` → `DESCANSO ACABOU`; hold: `SEGURE 0:45` | | rest-bar.md |
| Rest keys | `−15 S`, `+15 S`, `Pular` | true minus | V§6 symbols |
| Notification | `Descanso acabou · S3 de Romanian Deadlift` | | V§4 notification |
| Done (spoken) | `Série 2 feita.` | | a11y chunk |
| Finish | `Terminar treino` → `Toque de novo para terminar` | shipped | ConfirmKey |
| Discard | `Apagar treino` → `Toque de novo para apagar, nada é salvo` | shipped | V§1 exact |
| Reset after long-press | `Voltou para 72,5 kg · Desfazer` | | V§3 Desfazer on every automatic change |
| Type-in sheet | title `Peso da série 2`, field label `PESO (KG)`, key `Usar 75 kg` | verb + value, sentence case | V§1 plain |

Labels are **nouns**, keys are **verbs** (`Começar`, `Salvar`, `Usar`, `Desfazer`). Mid-set lines ≤ 12 words (V§6).

## 2. Today and Treino

| Slot | Example | Source |
|---|---|---|
| Hero key legend | `COMEÇAR` (on the knob); in progress `CONTINUAR`; done today `FEITO HOJE` | STYLE hero key; caps label layer |
| Routine line | `Lower A - Hinge · próximo da rotação` / `↳ ciclo 2 de 4 · descarga depois` | M§5 |
| Swap | `Trocado hoje · rotação diz Lower B` | shipped |
| Session preview | `6 exercícios · ~60 min` | M§5 key message |
| Status rows | `Coach · 2 exercícios ajustados` + `VER` / `Comida · faltam 820 kcal` + `1.680 / 2.500 KCAL` / `Costas · dor 2` | status-row.md, V§6 |
| Block status (Treino) | `CICLO 2/4` chip, `Ciclo de descarga: metade das séries, mesmo peso.` (term explained once) | V§1 plain |
| Block proposal row | `Bloco 3 · 4 ciclos. Squat +5 kg na base, Hinge mantém.` | V§4 |

## 3. Navigation and Perfil

- Tabs lowercase: `hoje · treino · comida · coach · corpo` (V§7, BRIEF order). Spoken labels capitalised.
- Profile key: icon only, spoken `Perfil`; screen title `Perfil`, kicker `PERFIL`.
- Replace every "aba Mais": `Entre pelo Perfil, no canto de cima.` (file-references.md wording). Not-signed-in row on Today: `Não conectado · tudo fica salvo no telefone.` + `ENTRAR`.

## 4. States

| State | Example (pt-BR) | Source |
|---|---|---|
| Offline | `Sem conexão. Tudo fica salvo no telefone e sobe quando voltar.` | V§1 plain |
| Sync failed | `Sincronização falhou · nova tentativa em 1 min. Tudo fica salvo no telefone.` | V§1 plain; app chrome is impersonal (first person is only the coach, V§6) |
| Empty routines | `Nenhum treino ainda. Comece por uma rotina ou crie a sua.` | V§4 empty state |
| Empty food day | `Nada registrado hoje. Meta: 2.500 kcal · dia de treino.` | M§5 food sample |
| Coach waiting | existing ThinkingStates lines | keep |
| Pain / red flag | `Dor à noite em 2 dias seguidos. Marque o médico esta semana.` | V§4 red flag |
| New best | `Novo melhor: Deadlift 140 kg × 3.` (no badge, no exclamation) | V§4 |

## 5. Information density

| Screen type | Density | Rule |
|---|---|---|
| Workout | Lowest text, biggest numbers | Hero + why + rows + dials; secondary (coach flags, notes) collapsed or below |
| Today | One action + 3 status lines | Numbers in readouts, sentences ≤ 12 words |
| Treino / Rotina / Biblioteca | List density, 56 dp rows | name (English) + one caps readout (`4 × 8–10 · 2,5 KG`) |
| Coach | Prose | ≤ 3 short paragraphs (V§6), Markdown |
| Perfil | Form | label above, caps; help text one line |

## 6. Terminology (binding, V§7)

`bloco` > `ciclo` (never "semana" for a cycle) > `treino` > `série`; `ciclo de descarga`; `aquecimento`; `check das costas` (`dor 0–10`, `rigidez`, `dor à noite`); `o coach` lowercase; outcomes `Já ajustei` / `Sobe sozinho` / `Anotei para o coach no computador`. Exercise names in English Title Case, abbreviations (`RDL`) only in tight labels. Banned: `arrasou`, `bora`, `monstro`, `incrível`, `jornada`, `smart`.

## 7. Formatting rules for the build

- `num()` → `Intl.NumberFormat('pt-BR')` + **U+00A0** before the unit (U+202F is missing in both fonts: see technical-research §1).
- Caps come from `textTransform`, strings stay natural case (screen readers read words, not letters).
- `×` U+00D7, `−` U+2212, `·` U+00B7, `→` U+2192 all present in Hanken and Plex. `↳` only via the icon.
- TalkBack strings spell units: `quilos`, `libras`, `repetições`, `segundos`; never `kg` read as "k g".

---

Sources: `voice-and-tone.md` (V), `messaging.md` (M), brand component specs, shipped strings in `src/app/workout/[id].tsx`. No external sources.
