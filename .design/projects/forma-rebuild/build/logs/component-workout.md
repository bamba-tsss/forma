# Component build log · workout partition
> Phase: build (component) | Project: forma-rebuild | Brand: forma | 2026-12-18
> Branch `forma-rebuild`, changes unstaged. No screen route built; `src/app/workout/[id].tsx` untouched.

## Files
Created
- `src/ui/Dial.tsx`: `Dial` (weight / reps / back).
- `src/ui/SetModule.tsx`: `SetModule`, `WorkoutHero`, `NotesRow` (+ internal `SetRow`, `GoalLine`, `DoneKey`, `SectionHeader`).
- `src/ui/RestBar.tsx`: `RestBar` (rest + timed hold).
- `src/ui/WorkoutStrip.tsx`: `WorkoutStrip`.
- `src/ui/useClock.ts`: `useClock(on)`, one shared 250 ms interval for every live countdown (reads time in the interval, never in render).
- `src/logic/clock.ts` + `clock.test.ts`: `secondsLeft`, `mmss`, `spokenDuration` (pt-BR), `announceMark` (30 s / 10 s / end), `elapsedShare`.

Not modified: theme.ts, kit.tsx, layouts, sequence.ts.

## Binding decisions applied (STATE.md, 18 Dec prototype feedback)
1. Dial: knob body, dome gradient and shadow are a fixed View; only a transparent `Animated.View` disc carrying the ink notch rotates (Reanimated `rotate`). Checked in the web preview: after a 90° drag the notch turned, the dome highlight stayed top-left.
2. Dials sit inside the active set: active row → goal line → dials in a `Well` (radius 16) → the remaining rows. RestBar is the module's `bottom` slot.
3. Supersets use the same `SetRow` (minHeight 68 everywhere), the same goal line + dials under the active row; only a 2 dp ink-3 left rail and a plain section name (`Agora` on the active one) mark the pair.
4. RestBar key pairs (−15 S · PULAR · +15 S, Cancelar · Feito): 12 dp gaps, keys never shrink (`Key grow`), wrap at font scale > 1.5 or width < 360.

## Props API

### Dial (`src/ui/Dial.tsx`)
| Prop | Type | Notes |
|---|---|---|
| `variant` | `'weight' \| 'reps' \| 'back'` | ring/knob 120/88, 96/68, 120/88 blue; 15° per step (back: 24°, 0–10 absolute, value printed on the face, 0 / 10 at the ends) |
| `value` | number | in the unit shown (kg or lb) |
| `step` | number | `step_kg` in the display unit; reps 1; hold seconds 5; back 1 |
| `min` / `max` | number | clamp; the notch stops too |
| `prescribed` | number \| null | tick 0 (top); long-press target; when the value differs the top tick stays ink 2 |
| `onChange(v)` | | live, each step (hero + row value) |
| `onCommit(v)` | | once on release, on type-in style actions (long-press reset, Desfazer, TalkBack step) |
| `onTapType()` | | tap (< 4 dp, < 450 ms) → type-in sheet |
| `onDragStart` / `onDragEnd` | | lock / unlock the ScrollView |
| `caption` | string | `Fig. 2 · peso · gire ou toque` (shown caps) |
| `label` | string | spoken name (`Peso da série 2`) |
| `spoken(v)` / `format(v)` | fn | spoken value (`72,5 quilos`) / printed value (`72,5 kg`, undo caption, back face) |
| `disabled`, `disabledCaption` | | flat knob, seam ticks, ink-3 notch |

Gestures: RNGH v3 hooks (`usePanGesture` minDistance 6, `useLongPressGesture` 500 ms, `useTapGesture`) in `useExclusiveGestures(pan, longPress, tap)`; pan callbacks are UI-thread worklets, JS work via `scheduleOnRN`. Drag around the ring = angle (atan2); a drag that starts near the centre (< 22 % of the ring) is vertical, up = more, 12 dp per step. Haptic `tick('select')` on each step. Long-press resets to `prescribed` and shows `Voltou para … · Desfazer` (quiet key, 56 dp) for 10 s or until the next touch. A11y: `adjustable`, increment / decrement / activate (`Digitar valor`), `accessibilityValue.text`. Mouse drag works on web (checked: 90° clockwise = 6 steps, 72,5 → 87,5).

Note: the anchor (tick 0) is `prescribed`, else the value at mount. Give the Dial a `key` per active set (e.g. `` `${b}-${i}-${warm}` ``) so it re-anchors when another set becomes active.

```tsx
<Dial key={refKey} variant="weight" value={toDisplay(kg, unit)} step={stepDisplay} prescribed={toDisplay(planned, unit)}
  onChange={(v) => setDraft({ weight: v })} onCommit={(v) => saveWeight(fromDisplay(v, unit))}
  onTapType={() => openTypeIn('weight')} onDragStart={() => setScroll(false)} onDragEnd={() => setScroll(true)}
  caption="Fig. 2 · peso · gire ou toque" label="Peso da série 2"
  format={(v) => `${num(v)} ${unit}`} spoken={(v) => `${num(v)} ${unit === 'kg' ? 'quilos' : 'libras'}`} />
```

### SetModule (`src/ui/SetModule.tsx`)
```ts
type SetRowData = { key: string; value: string; done: boolean; hold?: boolean; spoken?: string };
type SetExercise = { b: number; name: string; warm: SetRowData[]; sets: SetRowData[] };   // b = block index (SetRef.b)
type SetGoal = { text: string; hit: boolean };
SetModule props: {
  exercises: SetExercise[];            // 1 = single, 2+ = superset group (groups() order)
  active: SetRef | null;               // from sequence.ts
  supersetLetter?: string | null;      // 'A' → active tag `A1 · S2 · no dial`
  calm?: boolean;                      // active key white (rest after auto-advance / another orange visible)
  goal?: SetGoal | null;               // under the active WORKING row
  dials?: ReactNode;                   // the Dial pair, laid out in a Well under the goal line
  bottom?: ReactNode;                  // <RestBar/>
  header?: WorkoutHeroProps | null;    // title + hero above the module
  notes?: NotesRowProps | null;        // 56 dp row under the module
  footer?: ReactNode;                  // add exercise / finish / discard
  onFocusRow(ref); onTick(ref); onHold?(ref); onOpenExercise?(b);
  activeRef?: Ref<HostInstance>;       // the active block (row + goal + dials) for scroll-follow
}
WorkoutHeroProps: { kicker?, title: string | string[], onTitlePress?, activeLine?, position?, hero?: { number, unit?, spoken? }, why?, hint? }
NotesRowProps: { text, flag?, readout?, onPress, style? }
```
Mapping from the current screen (`Block` in `workout/[id].tsx`): `exercises = group.map(b => ({ b, name: blocks[b].exercise.name, warm: blocks[b].warm.map(lineToRow), sets: blocks[b].lines.map(lineToRow) }))`, `lineToRow = (l) => ({ key: l.id, done: l.done, hold: l.duration_s != null, value: l.duration_s != null ? `${l.duration_s} s` : weight ? `${num(toDisplay(l.weight_kg, unit))} ${unit} × ${l.reps}` : `× ${l.reps}` })`; `goal` from `refs[i]` (the old `SetRef` text: `Meta X · última vez …`, `hit` = done && reps ≥ target); `onTick(ref)` → `update(ref.b, ref.i, { done: !done }, ref.warm)` then `nextActive()`; `onHold(ref)` → `startHold`. Hero: `{ number: num(toDisplay(kg)), unit: `${unit} × ${reps}` }`, bodyweight `{ number: `× ${reps}`, unit: 'peso corporal' }`, hold `{ number: '45', unit: 's' }`.

Row: code column (Plex 14) + tag line (active only) + value (Plex 20 caps, ink 3 pending), 68 dp min; active tap area is a sunk well bleeding 8 dp left, ending 8 dp before the key; code moves above the value above font scale 1.3. Done key: own `DoneKey` (56, role checkbox): white / signal dome (active, not calm) / green overlay by opacity over 250 ms + Filled icon; `timer` icon for a pending hold. Hero number: `type.hero` (`type.stat` under 760 dp tall), `maxFontSizeMultiplier={0}` (no cap), wraps the unit, shrinks only to fit the width (`adjustsFontSizeToFit`, min = stat).

```tsx
<SetModule header={{ title: ex.name, onTitlePress, position: 'S2 de 3 · no dial', hero: { number: '72,5', unit: 'kg × 8' }, why }}
  exercises={[{ b: 1, name: 'Romanian Deadlift', warm, sets }]} active={active} calm={calm}
  goal={{ text: 'Meta 8 · última vez 70 kg × 8', hit: false }} dials={<><Dial … /><Dial variant="reps" … /></>}
  bottom={<RestBar … />} notes={{ text: 'Notas, dor e séries', onPress: openNotes }} footer={footerKeys}
  onFocusRow={focus} onTick={tickSet} onHold={startHold} activeRef={activeRowRef} />
```

### RestBar (`src/ui/RestBar.tsx`)
```ts
{ rest?: { endsAt: number; total: number } | null;            // running, or ended once endsAt passed
  hold?: { prepEndsAt: number; endsAt: number; prep: number; total: number } | null;
  idleSeconds: number; superset?: boolean;
  onAdjust?(±15); onSkip?(); onHoldCancel?(); onHoldDone?();
  announceEnd?: boolean (default true); seam?: boolean (default true); style? }
```
States: idle (`DESCANSO` / `· DEPOIS DE CADA RODADA`, time ink 3, empty track), running (ink time, track fills with elapsed time, ticks every 15 s, minute ticks 2 dp ink 2, keys −15 S · PULAR · +15 S), ended (`DESCANSO ACABOU`, 0:00, full track, no keys), prep / hold (`POSICIONE-SE` / `SEGURE`, Cancelar · Feito). Time `type.data`, cap 2.0, moves under the label above 1.5. Hidden polite live region changes only at 30 s / 10 s / end; `announceForAccessibility('Descanso acabou')` once at the end. Alarm, chime, vibration and the auto-tick at hold end stay in the screen.

```tsx
<RestBar rest={restEnd ? { endsAt: restEnd, total: restTotal } : null} hold={hold && { prepEndsAt: hold.holdStart, endsAt: hold.end, prep: 5, total: secs }}
  idleSeconds={item.rest_s} superset={isGroup} onAdjust={(d) => moveRestEnd(d)} onSkip={skipRest}
  onHoldCancel={() => endHold(false)} onHoldDone={() => endHold(true)} />
```

### WorkoutStrip (`src/ui/WorkoutStrip.tsx`)
```ts
{ feito?: { key; code: 'S3'; name; value: '72,5 × 8'; spoken?; onPress } | null;
  now?: { kind: 'rest'; endsAt; total } | { kind: 'hold'; prepEndsAt; endsAt; prep; total } | { kind: 'hop'; target: 'Hip Thrust' } | null;
  onNowPress?();                              // scroll to the RestBar (close a sheet first)
  next: { kind: 'next'; name; readout?; spokenReadout?; onPress } | { kind: 'end'; onPress } | { kind: 'add'; onPress };
  inGroup?: boolean;                          // kicker `A SEGUIR · DEPOIS DO BI-SET`
  onFeitoHidden?(hidden) }                    // FEITO left the strip (25 % cap): show `Corrigir: …` in Sequência
```
Flex sibling below the ScrollView (`View flex:1` → `ScrollView flex:1` + `<WorkoutStrip/>`), `c.object`, top seam, padding X 24, bottom `insets.bottom`. Regular layout: FEITO row (one button) · now line (rest/hold pressable; hop line not) · A SEGUIR row (kicker, name 2 lines, readout, chevron). Compact above font scale 1.3: one stacked button (`1:24 · A SEGUIR` / name / readout; hop: `SEM DESCANSO · A SEGUIR` / `emende em X` / `Depois: Y`), FEITO one line. All text capped 1.5. Over 25 % of the window height (measured `onLayout`): FEITO drops (reported via `onFeitoHidden(true)`), then the readout. Renders `null` while the keyboard is visible. No colour.

## Checks
- `npm test`: 59 pass, 0 fail (5 new in `clock.test.ts`).
- `npm run typecheck`: passes.
- `npx eslint` on the 7 new files: clean.
- Web preview (temporary route, removed afterwards; headless browser, 412 wide): module renders as the prototype (warm-up, done rows green, active S2 well + orange key, goal line, dials well, S3 pending, RestBar running with keys, Notas row, back dial, strip FEITO / DESCANSO / A SEGUIR); a 90° mouse drag on the weight dial moved 72,5 → 87,5 with only the notch turning; no console errors.

## Open issues / for the screen agent
- Native code: Dial needs gesture-handler + reanimated + worklets in an APK (the current phone APK does not have them). On web it works.
- Hero number is a plain Text (no SwapText): a text swap on every dial step would stutter. The bi-set `activeLine` uses SwapText.
- Tap threshold is 450 ms (spec said 250) so a slow sweaty tap still opens the type-in; long-press stays at 500 ms.
- Weight/reps dials have no absolute range: tick 0 = prescription, the ring is 24 ticks all round (prototype). Back is absolute 0–10.
- Scroll-follow, auto-advance, announcements queue, sheets and the type-in sheet are screen work. `activeRef` is attached to the active block for `measureLayout`.
- The strip's spoken rest label buckets at 30 s / 10 s (`Descanso, mais de 30 segundos` above 30 s) so it never changes every second.
- Not verified on the Pixel: font scale 2.0 layouts (row code above value, strip compact, RestBar keys in two rows), haptics, TalkBack.
