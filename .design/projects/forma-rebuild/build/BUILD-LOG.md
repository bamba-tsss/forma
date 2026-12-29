# Build Log
> Phase: build | Project: forma-rebuild | Generated: 2026-12-18 | Branch: forma-rebuild (uncommitted)


---

# Foundations build log
> Phase: build (foundations) | Project: forma-rebuild | Brand: forma | 2026-12-18
> Branch `forma-rebuild`, changes unstaged. Screens not touched (they run on compat aliases).

## Files

Created
- `src/ui/CoachSphere.tsx`: the coach sphere (inner light turns; shadow + gloss fixed).
- `src/ui/coachState.ts`: app-wide coach `busy` / `unread` for the frame (`withCoachBusy`, `setCoachUnread`, `useCoachBusy`, `useCoachUnread`). Not wired into screens yet.
- `src/app/(tabs)/treino.tsx`: placeholder Treino tab (ScreenHeader + one Module).

Modified
- `src/ui/theme.ts`: Forma tokens + deprecated compat names.
- `src/ui/kit.tsx`: new kit + compat components restyled in Forma.
- `src/ui/Icon.tsx`: Material Symbols Rounded 300Light / 300Light_Filled, default 24 dp ink.
- `src/ui/motion.tsx`: `tick(kind)` (expo-haptics, guarded), `useReduceMotion` exported, SwapText uses `motion.fast`.
- `src/ui/Markdown.tsx`: Hanken body 16/24, bold = Hanken Medium, italic = ink 2, code = Plex caps, bullets ink 2.
- `src/app/_layout.tsx`: loads Hanken 300/400/500, Plex Cond 400/500, Symbols 300 (+Filled); `GestureHandlerRootView`; StatusBar dark; ground background, no orb; stack `slide_from_right`. Kept initialRouteName, web focus fix, seed, foreground sync, NotificationTaps.
- `src/app/(tabs)/_layout.tsx`: custom tab bar (pill + coach button).
- `app.json`: `userInterfaceStyle` light, top-level `backgroundColor` #F2F2F0 (native: next APK). Adaptive-icon background left as is (icon art not redone yet).

Babel: no `babel.config.js` added. babel-preset-expo (SDK 58) adds `react-native-worklets/plugin` itself when the package is installed (`build/configs/expo.js`).

## Tokens (`src/ui/theme.ts`)
- `c`: ground, object, highlight, well, seam, ink, ink2, ink3, signal, signalInk, setGreen, setGreenMark, edge, food, back, alert, alertText, coachWarm, coachCool, coachDeep, coachPeach, coachBase, scrim, scrimStrong.
- `depth`: raised (module), key, keyDown, lifted (tab pill / coach button), sheet, well, led, dome. Values follow the approved prototype CSS (`--lifted` for modules, `--raised` for keys, `--sunk` for wells), not the slightly softer STYLE.md strings.
- `dome`: white, signal, food, back, green (prototype dome stops at 34% 28%).
- `r`: xs 4, well 10, key 14, module 20, sheet 28, full.
- `space`: margin 24, module 20, gap 16, keyGap 8, **pairGap 12**, row 12, touch 48, touchWorkout 56. `sp(n)` kept.
- `f`: light, text, medium (Hanken), num, label (Plex Cond). `type`: timer, hero, stat, data, title, heading, body, button, small, label, **code** (Plex 16 caps for key codes), nav. `fontScale` caps.
- `motion`: press 90, fast 150, normal 250, medium 350, slow 400, emphasis 500, coachTurn 4000, coachDrift 9000, coachBusy 2200, smoothOut, easeOut, linear, spring.
- `num(v, unit)`: pt-BR number + no-break space + unit.

Compat (all `@deprecated compat — removed after screen rebuild`): `m3` (all old roles → Forma), `t` (display/h1/h2/title/h3/body/small/label/tiny/num), old `c` keys (bg, card, cardHi, line, text, muted, faint, accent, accentInk, warn, bad, good), old `f` keys (display, displayBold, body, semibold, bold, mono → Hanken/Plex), old `r` keys (sm 10, md 14, lg/xl 20, xxl 28), `motion.quick`, `motion.verySlow`, `motion.bounce` (= smoothOut), `line` (→ seam; amber → ink 3), `glow` (→ depth), `dynamicColors`. `orb` removed (nothing imports it any more).
Note: `motion.fast` is now 150 ms (was 250); its only old user was the tab bar, rewritten.

## Kit exports (`src/ui/kit.tsx`)
New
- `Kicker` — Plex caps kicker (`01 HOJE`).
- `Title` — Hanken Light 38 screen title, role header.
- `Led` (`state` off|on|caution|flag, `color`, `size`) — 8 dp light, no glow.
- `LedLabel` (`state`, `color`, `strong`, `live`) — LED + Plex caps message.
- `Key` (`title`, `icon`, `variant` white|signal|code|icon|done|quiet, `size` md 48|lg 56, `onPress`, `onLongPress`, `disabled`, `label`, `hint`, `done`, `selected`, `held`, `led`, `wide`, `grow`, `iconFill`, `haptic`, `style`) — sinks on press (keyDown + translateY 1 + scale 0.98), haptic tick, never shrinks (`flexShrink: 0`); done variant fills #1A9558 via an opacity overlay (no colour interpolation) and switches check_circle to Filled.
- `ConfirmKey` (`title?`, `confirmTitle`, `onConfirm`, `icon`, `variant` white|quiet, `size`, `label`, `wide`) — tap twice, armed 8 s / 15 s with a screen reader, announces, stays sunk with a ring LED.
- `KeyGroup` (`options[{key,label,sub,a11y}]`, `value`, `onChange`, `onClear` (toggle mode), `mark`, `code`, `size`, `label`) — keys in one well, selected sunk + 2 × 20 ink bar, rotation LED, radiogroup a11y, wraps at font scale > 1.3 or width < 380.
- `Knob` (`color` white|signal|food|back, `size` sm 48|md 56|lg 64|hero 80, `icon`, `legend`, `onPress`, `label`, `disabled`) — domed round key; display-only without `onPress`.
- `Well` (`radius`, `edge`) — recess.
- `Field` (TextInput props + `label`, `helper`, `workout`, `inputStyle`) — well with 1 dp edge, label above, 2 dp ink focus ring that never moves the layout.
- `WellChip` (`label`, `led`, `ledColor`) — read-only code chip.
- `Meter` (`value`, `target`, `label`, `unit`, `fill` food|ink, `height`) — well track, flat fill, ink end cap, ink readout, caution LED over 108 %.
- `Module` (`onPress`, `label`, `flat`, `style`), `Seam` (`inset`), `ModuleHeader` (`title`, `right`, `icon`).
- `StatusRow` (`lead`, `line`, `readout`, `onPress`, `a11y`, `lines`), `StatusModule` — 56 dp rows split by seams.
- `ProfileKey` — `person` icon key → `/settings`; ink-3 ring LED when signed out (`currentEmail()` on focus, as Today/settings do); hidden on `/settings` itself.
- `ScreenHeader` (`title`, `kicker`, `sub` (old name), `right`, `profile` default true, `back` (true or handler), `lead`, `titleLines`) — kicker → title; tab screens get the ProfileKey automatically.
- `Sheet` (`visible`, `onClose`, `kicker`, `title`, `children`, `host` modal|inline, `scrim` normal|strong, `workout` (56 dp close key), `footer`, `maxHeight`) — sheet-rise 250 ms + scrim 150 ms (scrim only with reduce motion), grabber swipe-down, scrim tap, Android back (Modal `onRequestClose`; inline host uses BackHandler), KeyboardAvoidingView padding, scrolling content, a11y focus to the title after opening.
- `Switch` (`value`, `onChange`, `label`, `disabled`) — white dome knob sliding in an edged well, ink LED on the track when on, `translateX` only.
- `NumberField` (`value`, `onChange`, `step`, `unit`, `size` md|workout, `label`, `min`, `width`) — − well + with **12 dp gaps**, keys never shrink, comma parse, invalid text → helper line, nothing saved. Draft text only while focused (fixes the old setText-in-effect lint error).
- `Row` — kept.

Compat aliases (deprecated, restyled in Forma, same props as before): `Card` → Module · `Button` (primary → signal, link → quiet, others → white) · `ConfirmButton` → ConfirmKey · `IconButton` (standard no face, tonal white, filled signal; hitSlop to 48) · `Label` → Plex caps header · `Avatar` → white dome · `Chip` → sunk-when-selected key · `ExerciseImage` → still photo in a well, tap flips start/end (no endless loop) · `Score` → 0–10 keys in a well · `Bar` → Meter · `Badge` → WellChip (+ caution LED for warn) · `ListItem` · `inputStyle` (well + edge) · `ButtonGroup` → KeyGroup (colour props ignored) · `Stepper` → NumberField.

## Other shared pieces
- `src/ui/motion.tsx`: `tick(kind: 'select' | 'press' | 'done')` — Android: Segment_Tick / Virtual_Key, done = light impact; iOS selection / light impact; web and builds without `ExpoHaptics` (checked with `requireOptionalNativeModule`) do nothing. `useReduceMotion()` exported.
- `src/ui/CoachSphere.tsx`: `CoachSphere({ size, busy, drift = true, style })`. Base + fixed shadow; clipped inner light layer (three radial blobs, 160 % of the sphere) rotates 9 s/turn at rest, 2.2 s/turn busy, speed changes continue from the current angle; fixed gloss + 1 dp rim on top. Still with reduce motion.

## Navigation frame
`src/app/(tabs)/_layout.tsx` draws its own `tabBar`: a flex row on the ground under the scene (not absolute, so screens never sit under it): white pill (`depth.lifted`, radius 32) with `hoje` (today) · `treino` (fitness_center) · `comida` (restaurant) · `corpo` (straighten), icons 24 outline ink 2 / Filled ink when selected, Hanken 12 labels (Medium when selected), icon sinks 1 dp on press, haptic tick; plus a separate 64 dp round coach button (`depth.lifted`, 1.5 dp ink ring when on the coach screen, scale 0.96 on press) holding `CoachSphere` 40 (busy from `useCoachBusy`, ink LED for `useCoachUnread`). Bottom padding `insets.bottom + 10`.
Routes: index, treino, food, body, coach, settings. Coach and settings are declared as normal (visible) tab routes but the bar only draws the pill + coach button: in this expo-router a tab with `href: null` is `hidden`, and a focused hidden tab is redirected to the first visible tab, so `/settings` and `/coach` would be unreachable.

## Checks
- `npm test`: 54 pass, 0 fail.
- `npm run typecheck`: passes.
- `npx expo lint`: 4 errors, all `Date.now` during render in `src/app/workout/[id].tsx` (pre-existing, known). The old Stepper setText-in-effect error is gone. 7 warnings, none in the files of this pass (unused imports in food/workout, the `require('@seed')` in `_layout.tsx`, a hook dep in workout).
- Greps in the new foundations (`src/ui` minus BorderBeam, both layouts): no `245,158,11`, `JetBrains`, `SpaceGrotesk`, `Inter_`, `fontWeight`, `bounce` use, `Alert`, `window.confirm`.

## Not done / for later agents
- Screens still import compat names (`m3`, `t`, `Card`, `Button`, …) and will show several orange keys (every old `primary` button maps to signal) until rebuilt.
- `BorderBeam.tsx` still exists (coach screen uses it); delete with the coach screen rebuild.
- Old font packages (`@expo-google-fonts/space-grotesk`, `inter`, `jetbrains-mono`) are no longer imported but still in package.json; remove in U12.
- `settings` stays at `src/app/(tabs)/settings.tsx` (a hidden-from-bar tab route); moving it to a stack screen `src/app/settings.tsx` is for the Perfil screen agent (ProfileKey already pushes `/settings`).
- Stack screens still use the native header (restyled to ground/ink); they switch to `ScreenHeader back` when rebuilt.
- `coachState` is not wired: coach calls should be wrapped in `withCoachBusy(...)` and unread set by the Coach/Hoje screens.
- `Dial`, `PlateHero`, `SetModule`, `RestBar`, `WorkoutStrip`, `PhotoWell`, `TabIcon`, `CycleTrack`, `TrendStrip` not built (component pass).
- Not checked on a device: boxShadow insets, radial-gradient domes, the sphere rotation, Modal `navigationBarTranslucent`, haptics (need the new APK).

---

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

---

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

---

# Component polish log
> 2026-12-18 | branch forma-rebuild, unstaged

1. `Meter` gets `hideReadout`; food.tsx protein meter uses it (big number is the readout). Meter's over-target LED is now `notice`.
2. `Led` has a new state `notice` (2 dp ink ring, non-body caution). `caution` (red ring) and `flag` stay for body warnings only (BackCheckCard trend, Hoje back row). food.tsx: local `InkRing` removed, uses `Led notice`/`off`.
3. `PlateHero`: `state="idle"` (white Knob, `icon` default add, legend default ESCOLHA) and `state="loading"` (same plate, empty white hub, no text, not pressable). `title` is optional. Hoje uses both (no routine: idle with fitness_center icon, opens /treino; first load: loading).
4. `BackCheckCard mode="card" | "sheet"`: pain is now `Dial variant="back"` (0-10) with -/+ icon keys, 12 dp gaps, in both modes; sheet = bare, always the form, signal lg "Salvar". Hoje's Sheet uses `mode="sheet"`. Pain stays null until touched (dial shows a dash).
5. `ConfirmKey onArmedChange`; body.tsx record rows (new `RecordRow`) show "Toque de novo para apagar" while armed.
6. Removed: kit IconButton, Avatar, Chip, Bar, Badge, ListItem, inputStyle, ButtonGroup; theme c.card/cardHi/line/text/faint/accentInk/bad/good, r.sm/xxl, f.display/displayBold/body/semibold/bold/mono, motion.quick/verySlow/bounce, glow, dynamicColors. `npm uninstall` of @expo-google-fonts space-grotesk, inter, jetbrains-mono (no imports).
   Kept (workout/[id].tsx imports): kit Button, Card, ConfirmButton, ExerciseImage (also exercises.tsx), Label, Row, Score, Stepper; theme t, m3, line, sp, c.bg/muted/accent/warn, r.md/lg/xl. Remove when the workout rebuild lands.

Checks: npm test 59 pass; typecheck clean; expo lint clean on touched files. Not run on a device.

---

# Screen 02 · Hoje build log
> Phase: build (screen) | Project: forma-rebuild | 2026-12-18 | Branch forma-rebuild, unstaged

## Files
- `src/app/(tabs)/index.tsx` (rewritten). No kit/component/logic files touched.

## What changed
- Off the compat API: no `m3`, `t`, `Card`, `Button`, `Badge`, `Bar`, `Avatar`, `Label`, `ButtonGroup`; uses `type`, `c`, `space`, `num`, Module, ModuleHeader, Key, KeyGroup, Led, Seam, StatusModule, StatusRow, Sheet, ScreenHeader, PlateHero, CoachSphere.
- Header: `ScreenHeader kicker="01 Hoje"`, title "Quinta, 18 dez" (derived from `longDate`), ProfileKey automatic.
- Hero = PlateHero: start (COMEÇAR → `startWorkout` → workout) · continue (open workout, "em andamento desde HH:MM") · done (finished workout started today → green FEITO, "próximo: X", press → `workout/<last.id>`). Start lines: meta, deload why-line, "último: Upper B, 16 dez"; chip `Ciclo 2/4` / `Descarga` / "<bloco> concluído". Block name + session-in-cycle are in the hub's spoken label (the old badges).
- Routine module (hidden while a workout is open, as in the prototype): ModuleHeader "Rotina" + edit icon key → `routine/[id]`; KeyGroup (code keys, `tag()` labels, LED on the rotation's next one); SwapText "Próximo da rotação" / "Trocado hoje · a rotação diz X"; preview rows (max 6, then "+ N exercícios" → routine), readout from `suggestion.sets[0]`, supersets = 2 dp ink-3 rail + "BI-SET A" label.
- After today's workout is done, picking any routine in the KeyGroup turns the hub back into COMEÇAR (so a second workout can still start from Hoje; the prototype hid the module there).
- StatusModule rows in priority order (max 4): back red flag (`backTrend` bad, flag LED, opens sheet) → signed out ("Não conectado…", ENTRAR → /settings; replaces the coach row as specced) → one coach row with CoachSphere 32 (proposal → weekly busy ThinkingStates / error TENTAR retries `writeWeekly` / first sentence of the weekly → post-workout note (4 days) → last-cycle nudge, PLANEJAR runs `askBlockProposal` with ThinkingStates, error TENTAR) → Comida (food LED when meals logged; "faltam / passou X kcal" · "eaten / target KCAL" or "nada registrado" · "META X KCAL") → back check (missing: off LED "Check das costas · 30 s"; caution pain ≥ 5 or stiffness ≥ 60) → Corpo (waist + date, readout avg of last 4 weights).
- Back check opens a `Sheet` (kicker "Check das costas", strong scrim) holding `BackCheckCard`; save closes and reloads.
- Coach calls wrapped with `withCoachBusy` (weekly, block); `setCoachUnread(true)` after a freshly written weekly check.
- Load errors → module "Não deu para ler os dados do telefone." + "Tentar de novo" key. First focus keeps an empty 308 dp space (no spinner).
- All queries, the weekly in-flight guard, `dueWeek`, the 4-day note window, signed-out logic and navigation targets kept.

## Deviations / dropped / deferred
- **Corpo row added** (spec has max 3 rows and no body row): the old screen had a Corpo card; the brief says keep every card. Lowest priority, so it is the one that drops when 5 rows qualify.
- Food row drops the protein bar, `plan.why` and the DayTypeRow (spec: DayTypeRow lives on Comida). Protein and the day type are in the row's spoken label.
- Preview rows drop the per-exercise `suggestion.reason` lines (spec: they live on the workout screen).
- Coach row shows one item only (spec); when a proposal or weekly check exists, the post-workout note is reachable via Coach.
- No-routine and error heroes are Modules, not the plate: PlateHero has no white-hub variant (`add ROTINAS` / `TENTAR`) nor a loading (white, no legend) state. Kit ask: `PlateHero state="idle"` with white Knob + custom icon/legend.
- Back sheet holds `BackCheckCard` as is, so it is a Module (with its own header) inside the sheet; pain is still the compat `Score`. Kit ask: `BackCheckCard mode="sheet"` (bare, no module, Dial variant="back", signal Salvar) — screen 08 owns it.
- Done detection compares `started_at.slice(0,10)` with `todayIso()` (same assumption the old note check made).

## Checks
- `npm run typecheck`: pass. `npx expo lint src/app/(tabs)/index.tsx`: clean. `npm test`: 59 pass, 0 fail.
- Not checked on a device or in the web preview (no dev server per brief).

---

# Screen 03 · Workout (build log)
> Phase: build (screen) | Project: forma-rebuild | 2026-12-18 | branch forma-rebuild, unstaged

## Files
- `src/app/workout/[id].tsx` (rewritten). No kit/component/logic file touched.

## What changed
- Frame: column = page area (`ScrollView` + inline `Sheet`) above `WorkoutStrip` (flex sibling, never absolute). Native header off; own top row: back `Key icon lg` + `≡ N DE M` code key (→ Sequência). Kicker `TREINO · CICLO c/C · N MIN` from a small `ElapsedKicker` on `useClock` (no `Date.now` in render: the 4 old lint errors are gone).
- Focus = one exercise or one superset group (`groups`/`groupOf` from `src/logic/sequence.ts`, blocks mapped with `toSeq`). Start on `firstActive`; reload on focus keeps the active set if it still exists.
- Tick → `complete()`: save (kind warmup/normal, set_index as before) → `nextActive()` → hop (no rest, strip `SEM DESCANSO · emende em X`, alarm cancelled) / rest (warm-up `WARMUP_REST_S`, otherwise the group's round rest = max `rest_s`) via `scheduleRestEnd(end, describe(next))` / nothing when all done → FEITO row when the exercise/group is left (working sets) → calm (white) next done key while that rest runs → one queued `announceForAccessibility` → scroll-follow (to the top on auto-advance). Untick moves focus to that set only.
- Scroll-follow (both directions): measures the active block (`activeRef` of SetModule) and the hero relative to the content; hero + row together when they fit, else the row; never during a dial drag or with a sheet open (re-runs on close); also on strip height change. Instant with reduce motion.
- FEITO `corrigir`: closes sheets, unticks that set (soft-delete as before), focuses it; ticking it again re-runs auto-advance. When the strip hides FEITO (`onFeitoHidden`), `Corrigir: S3 · name` sits at the top of Sequência.
- Dials inside the active set (SetModule): weight (step = `step_kg` in the display unit, lb rounded to 5) + reps; holds: one seconds dial (step 5); bodyweight / light warm-ups: reps only. `prescribed` = the pre-filled value; `key` per active set; ScrollView locked while dragging; commit saves a done set.
- Type-in sheet (dial tap): `− Field +` (12 dp gaps, 56 dp keys, decimal-pad, comma accepted, selected), error `Digite um número, ex.: 72,5`, `Usar X kg` / `Cancelar`. Strip collapses with the keyboard (WorkoutStrip does it); the Sheet's KeyboardAvoidingView padding puts the sheet on the keyboard.
- Sequência sheet: every exercise / bi-set as one row (LED green all done · ink ring some · ink-3 ring none, rail for bi-sets, `agora`, done/total), tap = focus that group + scroll to top; `Adicionar exercício` closes then pushes `/exercises?pickFor=`.
- Notas sheet: per exercise of the group: coach flags (LedLabel), item note, Joelho/Lombar NumberField 0–10 (only for `knee` / `hinge` tags, as before), note Field (saves on end editing / blur, as before), `− Série` / `+ Série` keys lg, 12 dp gap. Sheet kickers repeat a running rest (`· DESCANSO 1:24`).
- Hold timer: prep from kv `iso_prep_s` (5–15, default 5; replaces PREP_MS), RestBar hold mode (Cancelar · Feito), vibration 300 ms at hold start, vibration + `playChimeNow()` + auto-tick with the held seconds at zero (timeouts + `useEffectEvent`, no render clock).
- Rest: `rest` keeps `endsAt` and stays as "acabou" until the next tick (polish 4); ±15 s reschedules the alarm; Pular cancels it. Vibration fallback at the end only when no alarm was scheduled (as before). Leaving the screen cancels the alarm (as before).
- Footer: `Adicionar exercício`, `Terminar treino` (ConfirmKey; signal once every set is done, see below), `Apagar treino` (ConfirmKey quiet). All-done state: title `Tudo feito` + line, no module (prototype). Empty ad-hoc workout: `Nenhum exercício ainda.` + signal `Adicionar exercício`, strip `add`. Missing workout row: `Este treino não existe mais.` + `Voltar para hoje`.
- Summary (same route): back → `dismissTo('/')`, kicker `Treino · concluído`, title, `18 SÉRIES · 12.450 KG · 58 MIN` (stat), warm-ups / skipped / `Terminado em` line, coach Module with CoachSphere 48 (busy while asking), Markdown comment (it already carries the `renderLines` "Na próxima vez" lines), ThinkingStates, error + `Perguntar ao coach`. Coach call wrapped in `withCoachBusy`. Stats come from the blocks (also for a finished workout reopened later).
- One-time hints: `seen_autoadvance`, `seen_biset` (kv).

## Kept
Sets save/delete, warm-up parsing, `coach_changes` overrides (via `planFor`), goal/última vez text, ad-hoc exercises (`extra_<id>`), ± série (removing a done set soft-deletes), knee/lombar, notes, `scheduleRestEnd`/`cancelRestEnd`/chime rules (in notify/restSound, untouched), vibration fallback, discard, post-workout coach action.

## Deviations / for the kit
- `ConfirmKey` has no signal face; a local `SignalConfirm` (Key signal, tap twice, 8 s, announced) is used for `Terminar treino` when every set is done. Suggest a `variant="signal"` on ConfirmKey later.
- The exercise photo is no longer on the workout screen (spec: title opens the exercise detail).
- Rest after the very last set is not started (prototype); the old screen started one ending in "terminar o treino".
- Dial edits on a pending set are not saved until ticked (as before); a reload on focus (coming back from exercise detail) still resets unsaved edits of pending sets, as the old screen did.
- Sequência a11y focus-return/announce order is simplified (announce on row pick).
- Hero text-swap not used (SetModule's plain hero, per component log).

## Checks
- `npm test`: 59 pass, 0 fail.
- `npm run typecheck`: clean.
- `npx expo lint src/app/workout/[id].tsx`: clean (0 errors, 0 warnings).
- Not run in a browser or on the Pixel (brief: no dev server). Verify on the phone: Dial gestures (need the new APK with gesture-handler/reanimated), scroll-follow, keyboard over the type-in sheet, alarm/chime, font scale 2.0.

---

# Screens 04 Treino + 12 Revisão do bloco
Files: src/app/(tabs)/treino.tsx (rebuilt), src/app/block/[id].tsx (rebuilt). Unstaged.

## Treino
CycleTrack hero (or "Nenhum bloco ainda."), Block module (proposal row with sphere lead -> /block/<id>, concluded / last-cycle / deload rows, plan key "Planejar o próximo bloco" with sphere + ThinkingStates while busy, error line), Routines module (LED on = next in rotation, "próximo" label, count + ~min readout, -> /routine/<id>), Library row (-> /exercises, count from getLibrary()). Reloads on focus. askBlockProposal wrapped in withCoachBusy. No orange. No history list (not in spec).

## Moved from settings.tsx (settings.tsx NOT edited)
The whole "Bloco de treino" Card: state `bs` (blockState), `proposal` (openProposal), `blockBusy`, `blockErr`, `planBlock()` (askBlockProposal -> router.push /block/<id>), the proposal button ("Revisar X" / "X: aprovado, começa ..."), the ThinkingStates lines, and the "Normalmente isso aparece em Hoje..." hint. Also the library card (`router.push('/exercises')`, "Biblioteca de exercícios"). The Perfil agent should delete these plus the now-unused imports (blockState, openProposal, BlockState, BlockProposal, askBlockProposal, ThinkingStates, ActivityIndicator, niceDate if unused).

## Block review
All logic kept (diffRoutine, diffSummary, otherChanges, applyProposal, setProposalStatus, askBlockProposal(feedback) now in withCoachBusy, refreshNotifications, dismissTo('/'), replace on rework). New: ScreenHeader back, WellChips (dates/cycles/status), sphere hero module (turns while reworking), changes module with LED + word (novo / mantém / sai strikethrough, no colour), Field + white key for feedback, signal Key for Aprovar (the one orange; disabled while busy), ConfirmKeys for "Começar hoje mesmo" and "Descartar", KeyboardAvoidingView padding. Missing-proposal state added ("Esta proposta não existe mais." + Voltar). Rework error shown in ink.

## Differences
- Sections for Upper A etc. are all expanded (prototype collapses them); no expand/collapse added.
- "Aprovado" status shows only via chip (no extra LED line as in prototype).
- The "Plano" hint line under the plan key shows only when a block exists.

## Checks
npm test pass; typecheck: only errors in src/app/routine/[id].tsx (another agent's file); lint on both files clean. Not seen on device.

---

# Screens 05 rotina, 10 biblioteca, 11 exercício
Branch forma-rebuild, unstaged.

## Files
- src/app/routine/[id].tsx, src/app/exercises.tsx, src/app/exercise/[id].tsx

## What changed
All three hide the native header (`Stack.Screen headerShown:false`) and use `ScreenHeader back` with kickers `02 TREINO · ROTINA / BIBLIOTECA / EXERCÍCIO`. Off all deprecated kit names except `ExerciseImage` (thumbs in the library list; no PhotoWell exists).
- Rotina: one Module of items split by seams, accordion (one open), readout `3 × 8–10 · 72,5 KG · 2:00`, editor in a Well with NumberField rows (12 dp −/+ gaps), up/down icon keys, quiet "Ver exercício", ConfirmKey "Tirar da rotina" (was a one-tap delete). Coach change: green LedLabel + quiet Desfazer + coach text. Bi-set rail + `BI-SET A` label (letter from `superset`, same as Hoje/workout). Missing routine and empty states. KeyboardAvoidingView padding. All data wiring kept (save, undo on weight edit, move, soft delete, `toRoutine` param).
- Biblioteca: flat rows on the ground split by seams (no per-row shadows), Field 56 with search icon and clear key, code-key muscle filters (toggle), SEUS/BIBLIOTECA headers, picker LedLabel, empty-search line, same search logic and params. Picker mode keeps the chevron.
- Exercício: local PhotoWell hero (still start frame, tap plays 2 cycles then rests, skipped with reduce motion), FIG. caption + `INÍCIO / FIM` code key, meta line, signal key only in picker mode, How module (cues with dot bullets, steps with Plex numerals), history module (pt-BR numbers, `RECORDE`), add-to-routine keys + LedLabel confirmation, not-found state. `ensureMine`, `addToWorkout`, `addToThisRoutine`, `addToRoutine` unchanged.

## Deferred / notes
- ExerciseImage (compat) still used for library thumbs; swap when PhotoWell exists. Hero PhotoWell is local to the exercise screen: promote to the kit if another screen needs it.
- Spec's saturate/contrast wrapper on photos not applied (RN `filter` unverified); multiply blend only.
- Not checked on a device.

## Checks
npm run typecheck clean; expo lint on the three files clean; npm test passes.

---

# Screen 06 comida
File: src/app/(tabs)/food.tsx (rebuilt; DayTypeRow untouched, already restyled).
Kept: all data wiring (mealsOn, recentMeals, foodPlan, addMeal/editMeal/estimateMeal/mealPhoto/pickPhoto, softDelete, verdict/weekLine/favourites, day navigation, copyFrom favourites).
Changed: Forma layout (hero Module with day nav, DayTypeRow, protein stat + Meters, verdict, why, week line; Add Module with Field, camera/gallery keys, food Knob; horizontal favourites keys; Meals module with one-open-at-a-time accordion, NumberField kcal/protein, ConfirmKey delete). estimateMeal calls wrapped in withCoachBusy. KeyboardAvoidingView padding on both platforms. Title "Comida", kicker "03 Comida".
Empty day shows the "Nada registrado" module; over 108 % kcal shows "Passou N kcal" with an ink ring.
Deviations / issues:
- Protein number appears twice (big stat and the Meter's own readout): Meter has no option to hide the readout. Kit change suggestion: `hideReadout` prop.
- Knob size sm (48) used for add, not 56 from the spec; the 56 "md" would also fit, change `size` if wanted.
- Verdict warn ring is a local 2 dp ink ring (Led 'caution' is red). Offline message is matched by a regex on the error text.
- Thinking states (ThinkingStates) not used: plain "O coach está estimando…" line.
- Not checked on device.
Checks: npm test pass, typecheck clean, expo lint on food.tsx clean.

---

# Screen 07 coach
Files: src/app/(tabs)/coach.tsx (rebuilt); src/ui/BorderBeam.tsx deleted (no other user).
Changes: ScreenHeader with CoachSphere 48 lead (busy); coach messages = Module (kind label, Markdown, time), user = Well; day separators in type.label; busy row with sphere 32 + ThinkingStates; empty state with sphere 96; Field + Key lg send on c.object strip; errors as ink line + ring Led, signed-out reworded with "Abrir Perfil" key; waiting -> quiet Key. send/retry wrapped in withCoachBusy; setCoachUnread(false) on focus. Kept: KeyboardAvoidingView padding, scroll-to-end on focus (retries) and keyboardDidShow, load/refresh flow.
Deferred: "O coach respondeu" polite announcement and outcome LedLabels (no outcome data per message in CoachMessage); 150 ms cross-fade of new messages; per-node a11y label for coach messages beyond the user's. Signed-out detection matches the message prefix "Entre" from coach.ts.
Checks: typecheck clean, lint clean, tests pass.

---

# Screens 08 Corpo + 09 Perfil
Files: src/app/(tabs)/body.tsx, src/app/(tabs)/settings.tsx (route /settings kept; not moved to a stack screen).

## Corpo
Hero (KeyGroup peso/cintura, Plex stat, why line "média de 7 dias · <mês passado> X", TrendStrip + FIG. 5 caption), entry Module (date stepper with chevron keys, three Fields, Salvar disabled while empty, LedLabel after save), BackCheckCard, back TrendStrip module (21 days, 0-10, night-pain marks), history Module with ConfirmKey per row. All data wiring kept (measurements/backChecks/upsert/softDelete, comma parse, merge into existing day).
Deferred / dropped:
- Back strip is its own module under BackCheckCard (the card is its own module and I may not edit it); the trend line stays inside the card.
- Last-7 back-check list dropped (the spec drops it; the strip carries it).
- ConfirmKey armed state cannot swap the row text to "Toque de novo para apagar" (state is internal to the kit): the text is the confirm announcement only.
- Pain still uses the compat Score in BackCheckCard (no Dial yet).
- Date stepper cannot go past today (next key disabled).

## Perfil
Account module (LED + email, sync line, Sincronizar agora, Sair as ConfirmKey quiet scope local; signed-out Fields + signal Entrar lg; fork-not-configured line), "Neste celular" counts + backup (LedLabel BACKUP PRONTO/BAIXADO), Food goals module (NumberField steps 50/50/5, 12 dp pair gap from kit), isometric prep (5-15 s, kv `iso_prep_s`, exported const ISO_PREP_KEY), Reminders module (switch rows, permission states). Block/proposal section and Biblioteca card removed (Treino owns them). Header: ScreenHeader back (router.back, falls back to /). Dynamic-colour remnants gone.
Open:
- The workout screen still uses a fixed PREP_MS = 5000; its agent must read kv `iso_prep_s` (seconds) to honour the setting.
- "Sincronização falhou" state is not shown: sync.ts exposes no failure flag.
- Perfil still lives in the (tabs) group (hidden-from-bar route), per foundations.
- Not checked on a device.

## Checks
npm test 59 pass; expo lint on both files clean; typecheck clean for both files (errors only in src/app/routine/[id].tsx, not mine).

---

## Orchestrator pass (18 Dec)
- Removed the compat layer (old theme/kit names); kept ExerciseImage (library thumbnails).
- Fixes after the web-preview check: Sheet a11y focus guarded on web; KeyGroup labels wrap (2 lines, 4 dp padding); Meter readout pt-BR thousands; Treino caption duplicate; routine names 2 lines; kickers 04 Corpo / Coach (no number); whole-minute durations read "5 min".
- Comments no longer name the user.
- Checks: npm test 59/59, typecheck clean, lint 0 errors (1 pre-existing require warning in _layout.tsx).

---

## After the build (18 Dec)
- Tab bar floats with no background; coach sphere fills its button; selected tab in signal orange (`src/app/(tabs)/_layout.tsx`, `src/ui/tabBar.ts`, tab screens' bottom padding).
- Success check on the done key (`SuccessCheck` in `src/ui/SetModule.tsx`), `SubtleNumber` rolling digits (`src/ui/motion.tsx`) in `RestBar` and `WorkoutStrip`.
- Launch screen uses the two-arc f (`expo-splash-screen` in `app.json`); `expo-asset`, `expo-font` added; `npx expo install --fix`; router `anchor`.
- `.easignore` keeps personal files out of EAS uploads. APK 1.1.0 build 3df5ed1c started.
- Checks: npm test 59/59, typecheck clean, lint 0 errors, expo-doctor 20/20.

---

## Home screen widget (28 Dec, app 1.2.0)
- `react-native-android-widget`: `src/widget/` (look, data, refresh, task handler), `src/logic/widget.ts` (words, tested), `index.ts` as app entry, `src/app/start.tsx` for the hub's deep link.
- Native code: shipped as a new APK (build 49ce0453, same keystore), not as an update. The owner tested it on the phone; merged to main (5db06c4).
- Checks: npm test 64/64, typecheck clean, lint 0 errors, Android bundle contains the widget. expo-doctor: one warning (8 Expo packages one patch behind, left as is).

---

## Pantry (28-29 Dec, app 1.2.0, phone updates only)
- Comida → Despensa (`src/app/pantry.tsx`): receipt photo to a list of products with four levels (Cheio, Metade, Pouco, Acabou), values per 100 g and their source ("do rótulo", "valor típico", "estimado").
- Meal field: matching products appear under it as white keys, label "Da despensa", at most 3. They wrap instead of scrolling sideways, so two similar products are both visible. A tap keeps the amount and puts the cursor back at the end.
- `Key` text now wraps when the key has a maximum width; `Field` takes a `ref` (`src/ui/kit.tsx`).
- Checks: npm test 78/78, typecheck clean, lint 0 errors (1 known require warning). Keyboard and cursor after a tap: only a phone can show it.
