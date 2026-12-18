# Voice and Tone
> Phase: strategy | Brand: forma | Generated: 2026-12-18

**Voice: Exact, calm, plain.** Forma speaks like a precision instrument: the number first, then the reason in one line. No jokes, no hype, no exclamation marks.

Language: app UI and coach in **Brazilian Portuguese**; exercise names stay in **English** (`Romanian Deadlift`, not "levantamento terra romeno"). Routine and block names are data and are not translated. Examples are pt-BR with English glosses in *italics*. Numbers and thresholds in examples illustrate the voice; the real rules live in `../the coaching notes folder/` and `src/logic/`.

---

## 0. Words vs visuals: where the personality lives

The brief's personality is **precise, playful, industrial**. Forma splits it on purpose:

| Trait | In the words | In the visuals |
|---|---|---|
| **Precise** | Yes: numbers, units, reasons | Yes: grid, mono numerals, labels |
| **Industrial** | Lightly: label nouns (`PESO`, `CICLO 2/4`), no adjectives | Yes: hairlines, near-square panels, painted-key orange |
| **Playful** | **No.** No puns, jokes, emoji, wink | **Yes.** TE-style details: numbering (`01 HOJE`, `S1 S2 S3`), lowercase wordmark and nav, figure captions, a haptic click, manual diagrams, the one orange key |

**Rule: playfulness never enters a sentence.** A sentence is read by someone tired, in pain or mid-set; a joke there costs trust. A detail in the layout costs nothing and rewards a second look. If you want to be playful, change the drawing, not the copy.

## 1. Voice attributes

| Attribute | Means | Doesn't mean |
|---|---|---|
| **Exact** | Numbers with units. The reason is a fact from their own log. Say what is known and what is estimated. | Jargon, decimals for show, false precision ("652,3 kcal" from a photo), hedging |
| **Calm** | Even temperature in every state: a new best, a missed week, a red flag. Short sentences, no urgency words. | Cold, indifferent, bureaucratic; never "flat" about pain |
| **Plain** | Everyday Portuguese, "você", one idea per sentence, verbs over nouns. A term like *descarga* is explained the first time. | Childish, slangy ("bora", "mano"), oversimplified to the point of being wrong |

### Exact
| Do | Don't |
|---|---|
| `72,5 kg × 8 · +2,5 kg: bateu 3×8 na última.` *72.5 kg × 8 · +2.5 kg: hit 3×8 last time.* | `Hora de subir a carga! Você está mais forte 💪` *Time to go heavier! You're stronger* |
| `Leg Press fica em 80 kg: joelho marcou 4 ontem.` *Leg Press stays at 80 kg: knee scored 4 yesterday.* | `Pegue mais leve se estiver sentindo algo.` *Go lighter if you feel something.* |
| `Estimativa: ~650 kcal, 38 g proteína (foto, sem balança).` *Estimate: ~650 kcal, 38 g protein (photo, no scale).* | `Essa refeição tem 652,3 kcal.` *This meal has 652.3 kcal.* (false precision) |

### Calm
| Do | Don't |
|---|---|
| `Novo melhor: Back Squat 100 kg × 5. Há 6 semanas: 90 kg.` *New best: Back Squat 100 kg × 5. Six weeks ago: 90 kg.* | `NOVO RECORDE!!! 🎉 Você esmagou!` *NEW RECORD!!! You crushed it!* |
| `Sem treino há 9 dias. Hoje: Lower A, pesos −10% para retomar.` *No training for 9 days. Today: Lower A, weights −10% to ease back in.* | `Sua sequência acabou. Não desista agora!` *Your streak ended. Don't give up now!* |
| `Dor à noite em 2 dias. Vale marcar o médico.` *Night pain on 2 days. Worth booking the doctor.* | `ALERTA: sintomas graves detectados. Procure atendimento médico imediatamente.` *ALERT: serious symptoms detected...* |

### Plain
| Do | Don't |
|---|---|
| `Ciclo de descarga: metade das séries, mesmo peso. O corpo absorve o bloco.` *Deload cycle: half the sets, same weight. The body absorbs the block.* | `Fase de deload com redução volumétrica para supercompensação.` *Deload phase with volumetric reduction for supercompensation.* |
| `Sem conexão. Tudo fica salvo no telefone e sobe quando voltar.` *Offline. Everything stays on the phone and syncs when you're back.* | `Erro de sincronização (código 503). Tente novamente.` *Sync error (code 503). Try again.* |
| `Ontem passou 640 kcal. Próximos 3 dias: −200 kcal cada.` *Yesterday 640 kcal over. Next 3 days: −200 kcal each.* | `Atenção ao seu balanço energético semanal.` *Watch your weekly energy balance.* |

## 2. The shape of a Forma sentence

```
[number + unit] · [reason in one line, from their own data]   →  [next step, if any]
72,5 kg × 8       · bateu 3×8 na última                          
```
1. **Number first.** The value is the headline; the reason is the footnote (`↳` in UI).
2. **One reason, one line.** If it needs two, the screen links to the detail.
3. **Next step last,** as a plain instruction: `Hoje: mobilidade, 25 min.`
4. **Source honesty.** Estimates say so (`~`, `estimativa`); facts from the log don't.

## 3. Where warmth comes from (without humour)

"Exact, calm, plain" risks reading cold, the clinical lane the brief forbids. Warmth is designed in through four sources, never through jokes or cheerleading.

1. **Respect.** No blame, no guilt, no "você falhou". A missed day is data. The owner is an adult who chose to train; the instrument never nags or performs disappointment. Every automatic change offers `Desfazer` (*undo*): respect is leaving the last word to them.
2. **Care on hard days.** On pain, bad sleep, a red flag: acknowledge in two or three words, adjust the plan, give the next step. Care is the action, not adjectives.
   - `Dia ruim de costas. Hoje: mobilidade, 25 min. O treino pesado espera.` *Bad back day. Today: mobility, 25 min. The heavy session can wait.*
   - Not: `Sinto muito que você esteja com dor 😔 Cuide-se!` *So sorry you're in pain. Take care!*
3. **Precision as attention.** Remembering exactly what the owner did is how a good coach shows it knows you. `última vez 70 kg × 8` is warmer than "great job", because it proves the owner was seen.
4. **Plain "você", first names never.** Close, everyday register (not "o usuário", not "prezado"); the warmth of being spoken to directly, in their own language.

Visual warmth backs this up (warm stone surfaces, the coach's soft gradient), but the words never borrow it.

## 4. Tone spectrum

Defaults (1–5):

```
Formal         1 ── 2 ──[3]── 4 ── 5  Casual        neutral "você", no slang
Serious        1 ──[2]── 3 ── 4 ── 5  Playful       words serious; play lives in visuals
Authoritative  1 ──[2]── 3 ── 4 ── 5  Friendly      it decides, then explains
Technical      1 ── 2 ──[3]── 4 ── 5  Simple        numbers and units, terms explained once
Reserved      [1]── 2 ── 3 ── 4 ── 5  Enthusiastic  never excited, never alarmed
```

### Context shifts

| Context | Formal↔Casual | Serious↔Playful | Auth↔Friendly | Technical↔Simple | Example (pt-BR) |
|---|:-:|:-:|:-:|:-:|---|
| Mid-set (workout screen) | 3 | 1 | 1 | 3 | `S2 · 72,5 kg × 8` / `Meta 8 reps · última vez 70 kg × 8` |
| After-workout comment | 3 | 2 | 2 | 3 | `Rows subiram 2 de 3 séries. Já ajustei: 75 kg na próxima.` |
| New best | 3 | 2 | 3 | 4 | `Novo melhor: Deadlift 140 kg × 3.` (no exclamation, no badge) |
| Bad back day / pain | 3 | 1 | 4 | 4 | `Dor 6 hoje. Treino vira mobilidade, 25 min.` |
| Red flag | 2 | 1 | 2 | 4 | `Dor à noite em 2 dias seguidos. Marque o médico esta semana.` |
| Food over / under | 3 | 2 | 2 | 3 | `Semana: −300 kcal no saldo. Proteína ok em 5 de 7 dias.` |
| Offline / error | 3 | 1 | 3 | 5 | `Sem conexão. Tudo fica salvo no telefone.` |
| Empty state | 3 | 2 | 3 | 4 | `Nenhum treino ainda. Comece por uma rotina ou crie a sua.` |
| Notification | 3 | 1 | 2 | 4 | `Descanso acabou · S3 de Romanian Deadlift` |
| Weekly check / block proposal | 3 | 2 | 2 | 2 | `Bloco 3 · 4 ciclos. Squat +5 kg na base, Hinge mantém.` |
| README / GitHub (English) | 3 | 2 | 3 | 3 | "Forma is a training instrument for one body. Fork it and tune it to yours." |

## 5. Do / Don't (quick chart)

| Do | Don't |
|---|---|
| Lead with the number and unit | Lead with praise or a feeling |
| Give one reason from their own log | Cite "studies" or generic advice |
| Say `estimativa` when it is one | Fake decimals |
| Acknowledge pain in a few words, then act | Pity, alarm or medical boilerplate |
| Offer `Desfazer` on every automatic change | Change things silently |
| Use `você`, everyday Portuguese | Slang (`bora`, `mano`, `monstro`), English filler ("let's go") |
| Name the next step | End on a motivational line |

## 6. Style rules

| Rule | Forma |
|---|---|
| Exclamation marks | **Never**, anywhere (UI, coach, notifications, README) |
| Emoji | **Never** (icons are Material Symbols; no text glyphs as icons) |
| Humour, puns, wordplay | Never in copy. Playfulness lives in visuals only |
| Person | App chrome: impersonal or "você". Coach: implicit first person singular in verbs (`Ajustei`, `Anotei`), never "nós". README: The owner's "I" (it's a personal project) |
| Address | `você`; never the user's name in routine copy, never "usuário" |
| Sentence length | UI ≤ 12 words; "why" lines fit one line (~45 characters); coach chat ≤ 3 short paragraphs unless asked |
| Numbers | Always digits (`3 séries`, not "três séries"); pt-BR decimals with comma (`72,5 kg`), thousands with dot (`2.500 kcal`); space before units (`25 min`, `170 g`) |
| Symbols | `×` for sets × reps and weight × reps; true minus `−` for decreases; `→` for "becomes"; `·` as separator; `~` for estimates; `↳` to start a "why" line |
| Case | Sentence case for prose; **UPPERCASE mono** only for labels and units (`PESO`, `REPS`, `AQUECIMENTO`); **lowercase** for the wordmark and nav (`forma`, `hoje`) |
| Exercise names | English, as in the library, Title Case (`Romanian Deadlift`). Never translated, never abbreviated in prose (abbreviations allowed in tight labels: `RDL`) |
| Hedging | Only when uncertainty is real, and then say what is unknown (`foto, sem balança`). No "talvez você queira considerar" |
| Medical | Plain words (`dor`, `rigidez`, `dor à noite`), a clear threshold, a named next step. No diagnosis, no hospital icons, no legal boilerplate in the flow |
| Banned words | `arrasou`, `esmagou`, `monstro`, `bora`, `sem dor sem ganho`, `inteligente`/`smart`, `revolucionário`, `incrível`, `jornada`, "AI-powered" |

## 7. Nomenclature

| Thing | Name | Notes |
|---|---|---|
| Product | **forma** (wordmark, lowercase) / **Forma** (in prose) | Never "Forma App", "Forma AI", "FORMA" |
| Descriptor | `instrumento de treino` / *training instrument* | Travels with the name in any outward context (see positioning.md) |
| Navigation | lowercase nouns: `hoje`, `treino`, `comida`, `corpo`, `coach`, `mais` | Proposal; final tab set is a product decision |
| The coach | **o coach** (lowercase, common noun) | No human name, no persona, no avatar face. Its visual place is the soft gradient |
| Training structure | `bloco` (block) → `ciclo` (one full rotation) → `treino` (session) → `série` (set) | `ciclo de descarga` for deload; never "semana" for a cycle |
| Set labels | `S1 S2 S3`; warm-ups `W1 W2` under `AQUECIMENTO` | Numbering is part of the visual play |
| Reasons | "why" line, marked `↳` | Internal name: *footnote* |
| Coach outcomes | `Já ajustei` (applied), `Sobe sozinho` (auto progression), `Anotei para o coach no computador` (flagged) | Already shipped; keep |
| Back check | `check das costas`; values `dor 0–10`, `rigidez`, `dor à noite` | A readout, not a "health score" |
| Features | Plain nouns only | No branded feature names ("SmartLoad", "Forma Insights", "AI Coach Pro") |
| Forks | "your Forma" / *sua forma* | The name doubles as "your form": a fork is literally someone's own forma |
