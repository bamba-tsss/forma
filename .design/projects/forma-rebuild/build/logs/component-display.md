# Component pass: display (PlateHero, CycleTrack, TrendStrip, BackCheckCard, DayTypeRow)
Branch forma-rebuild, unstaged. No new dependencies (react-native-svg not used; plain Views).

## Files
- src/ui/PlateHero.tsx (new), src/ui/CycleTrack.tsx (new), src/ui/TrendStrip.tsx (new)
- src/ui/BackCheckCard.tsx, src/ui/DayTypeRow.tsx (restyled, same props and data calls)

## API
PlateHero({ state: 'start'|'continue'|'done', title, lines?: {text, why?}[], chip?, figLabel?, onPress?, a11y?, bleed = 24 })
  <PlateHero state="start" title="Lower A - Hinge" lines={[{text:'6 exercícios · ~60 min'},{text:'último: ontem',why:true}]} chip="Ciclo 2/4" figLabel="Lower A" onPress={start} a11y="Começar treino Lower A - Hinge" />
  Extends `bleed` dp past its parent's right padding so the hub stays inside its bounds (touch). Hub = signal Knob hero (COMEÇAR / CONTINUAR); done = green dome check FEITO (local DoneKnob). Plate = 24 tick Views, groove ring, notch, "20 KG", sunk hub well.
CycleTrack({ name, cycle, cycles, perCycle, inCycle, deloadCycles?, since?, over?, caption? })
  <CycleTrack name="Bloco 2 - Força" cycle={st.cycle} cycles={block.weeks} perCycle={st.perCycle} inCycle={st.inCycle} deloadCycles={block.deload_weeks} since="01 dez" over={st.over} />
  One accessible node (spoken summary). D label on deload segments, "D · descarga" chip when current.
TrendStrip({ values: (number|null)[], color?, marks?: number[], height = 80, min?, max?, highlight?, startLabel?, middleLabel?, endLabel?, caption?, strongFrom? })
  Weight: <TrendStrip values={kg} startLabel="02 nov" middleLabel="78,2–80,2 kg" endLabel="hoje" caption="FIG. 5 · PESO" />
  Back: <TrendStrip values={pains} min={0} max={10} highlight={5} color={c.back} marks={nightIdx} height={64} startLabel="há 3 semanas" middleLabel="dor 0–10" endLabel="hoje" />
  Last bar ink (or `color`), others ink 3, >= highlight ink; null = flat seam gap; marks = red LED above a bar. accessible={false}.
BackCheckCard({ checks, onSaved }) and DayTypeRow({ plan, date, workout, today, onChange }): unchanged props.
  BackCheckCard: Module + header, StatusRow with blue LED when done, trend line with LED (bad flag, warn caution, good blue, none ring), pain via compat Score (swap to Dial variant="back" when it exists), stiffness KeyGroup code keys 0/15/30/60/120 (toggle), night Switch with flag LED, Salvar Key. Signal variant for the Sheet is not applied (screen 08 owns that: pass-through prop not added).
  DayTypeRow: LED (on = training day) + Plex caps label + Switch.

## Checks
npm test: 54 pass. npm run typecheck: pass. expo lint on the five files: clean.

## Open issues
- Nothing checked on device (domes, inset shadows, rotated ticks); plate geometry follows the prototype CSS (330 dp, right -110).
- Plate text block is 178 dp wide and overlaps the plate's left rim slightly at 412 dp (same as prototype).
- The done knob is green per the brief; the prototype used white. One-line change in PlateHero if white is preferred.
- BackCheckCard keeps the old Score until Dial exists; Hoje screen still shows it as a card (screen rebuild may use it in a Sheet).
