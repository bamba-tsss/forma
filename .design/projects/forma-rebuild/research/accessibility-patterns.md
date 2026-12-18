# Accessibility Patterns
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · Target WCAG 2.2 AA (criteria detail lives in the gsp-accessibility skill; this chunk is product-specific). Accepted exceptions: orange knob 2,8:1, food LED 1,4:1 (STYLE.md).

The real user is sighted, in a gym: bright overhead light, sweat, fatigue, one hand, glances of a second. "Situational" accessibility (contrast, target size, low cognitive load) matters every day; TalkBack and large text matter for the open-source fork and for correctness.

---

## 1. The custom dial (adjustable)

| Need | Pattern | RN API |
|---|---|---|
| Announce as a slider | `accessibilityRole="adjustable"` (or `role="slider"`, which takes precedence) | RN accessibility docs |
| Name | `accessibilityLabel="Peso da série 2"` | |
| Value as words | `accessibilityValue={{ text: '72,5 quilos' }}` (`text` overrides min/now/max, so TalkBack doesn't read a percentage) | |
| Step up/down | `accessibilityActions=[{name:'increment'},{name:'decrement'},{name:'activate',label:'Digitar valor'},{name:'longpress',label:'Voltar ao prescrito'}]`; `onAccessibilityAction` switches on `event.nativeEvent.actionName` | TalkBack 9.1+: swipe up/down on the focused control ("Adjust Reading Control"); older TalkBack: volume keys |
| Hint | `accessibilityHint="Gire ou toque para digitar"` once; ticks and caption are decorative (`importantForAccessibility="no-hide-descendants"` on the tick layer) | |
| Typed value | Type-in sheet field labelled `Peso em quilos`, focused on open; closing returns focus to the dial | |
| After a change | Update `accessibilityValue`; TalkBack re-reads the focused node. Don't also live-announce the hero number (double speech) | |
| Single-pointer alternative | Tap-to-type and the NumberField −/+ keys mean no value requires a drag (WCAG 2.5.7 Dragging Movements) | |

Same pattern for the reps dial (`8 repetições`) and the back dial (`Dor 3 de 10`).

## 2. Screen-reader flow: workout screen

Reading order (top → bottom, grouped so a swipe moves one meaningful unit):
1. Back key `Voltar` · header readout (`Treino 2 de 6, ciclo 2 de 4`) as one node.
2. Exercise name (`accessibilityRole="header"`), why line merged into it or right after.
3. Hero number: one node `Série 2 de 3, 72,5 quilos, 8 repetições`. The `NO DIAL` label is visual; don't read it.
4. Set rows, each one node: `Série 2, 72,5 quilos, 8 repetições, atual. Meta 8, última vez 70 quilos vezes 8`; its done key a separate node `Marcar série 2 como feita`, role `checkbox`, `checked`.
5. Weight dial, reps dial (adjustable).
6. RestBar: `Descanso, 1 minuto e 30 segundos`.
7. Notes, knee/lombar scores, add set, finish (ConfirmKey).

Superset header: `accessibilityRole="header"`, `Bi-set A, exercício 1 de 2`. Warm-up rows `Aquecimento 1, 40 quilos, 8 repetições`.

## 3. Live announcements (not too many)

| Event | Announce | How |
|---|---|---|
| Set ticked | `Série 2 feita. Descanso 1 minuto e 30.` | `AccessibilityInfo.announceForAccessibility` once |
| Rest | at 30 s, 10 s, end only (rest-bar.md) | hidden Text with `accessibilityLiveRegion="polite"` updated at those moments, never every second |
| Coach busy → answer | `O coach respondeu` | polite live region on the message list's last item |
| ConfirmKey first tap | the swapped legend (`Toque de novo para apagar`) | live region polite on the key's text |
| Sync failed | Profile key label changes to `Perfil, sincronização falhou` | label, not an announcement |

## 4. Focus management

- Type-in sheet: focus the field on open; on close return accessibility focus to the dial that opened it (`AccessibilityInfo.setAccessibilityFocus(findNodeHandle(ref))`).
- After ticking a set, **don't** move screen-reader focus to the next row automatically (disorienting); the announcement tells what happened. Visual active-row jump is fine.
- Hardware keyboard / switch access (web preview, Chromebook): every Key and Dial focusable; focus ring = 2 dp ink, 2 dp offset (STYLE). Dial: arrow keys ±1 step on web (`onKeyDown`) is a nice-to-have, not required on Android.
- Tabs: `tabBarAccessibilityLabel` capitalised (`Hoje`, `Treino`, `Comida`, `Coach`, `Corpo`); coach unread → `Coach, nova mensagem`. Profile key `Perfil` (+ state).

## 5. Touch

| Rule | Value | Where it bites |
|---|---|---|
| Minimum target | 48 dp; **56 dp on the workout screen** | done keys, `+15 S`, `Pular` link (give the quiet link a 48 dp hit area) |
| Dial area | whole ring (120 / 96 dp) | dead zone 6 dp so a tap isn't a turn |
| Spacing | 8 dp between keys | done key next to row: the row tap (make active) and the done key must not overlap |
| Thumb zone | done key, dials, rest keys in the lower 2/3 of 915 dp | header keys (back, profile) top: rare actions only |
| Edge gestures | keep the dial ≥ 24 dp from the screen edges | Android back gesture lives on the edges |

## 6. Contrast in bright light (computed 18 Dec)

| Pair | Ratio | Verdict |
|---|---|---|
| ink on well (active row, inputs) | 15,1 | read mid-set: use ink |
| ink 2 on well | 6,1 | OK |
| ink 3 on object (pending set values) | 5,2 | AA, but weakest under glare: never for the active set or the rest time |
| ink 3 on well | 4,6 | AA by a hair: avoid ink 3 text inside wells (placeholders only) |
| signalInk on well (current tick, links) | 4,7 | OK for marks |
| setGreenMark on object (goal LED) | 3,6 | OK as a non-text mark, never as text |
| ink on signal / setGreen / back | 5,9 / 5,7 / 4,7 | legends OK |
| **seam on object** | **1,28** | fine for decorative seams; **fails as a state carrier**: an LED "off" ring drawn in seam colour is nearly invisible. Where off vs on means something (goal hit / missed, rotation next), pair the LED with text (already the rule) or draw the off ring in ink 3 |
| **rest fill (ink 3 at 35 %) on well** | **~1,4** | fails 1.4.11 if the track is the information. Today the `1:30` number carries it, so it passes as decoration; if the bar must be read at a glance, fill with ink 3 at 100 % (4,6) |

Glare advice: big numbers (hero 90, timer 120, data 28) carry everything read mid-set, in ink. Don't put mid-set information in ink 3 or in colour.

## 7. Text scaling

`maxFontSizeMultiplier` per role (body 1,5 · labels 1,3 · numbers 1,1) keeps the 90/120 dp numbers from breaking; check at Android font size "Largest" + display size large that set rows wrap (value and done key stay on one line, code above if needed). No text below 12 sp (11 only in chips).

## 8. Motion and cognition

- Reduce motion: coach light stops turning (static light), notch snaps, PhotoWell flip pauses, meters set without fill animation.
- One hero + ≤ 3 surfaces and one orange object per screen is itself the cognitive-load rule: the orange always answers "what do I press now".
- Never colour-only: done = green face **and** check icon **and** row state; red flags = LED **and** printed message.
- Undo instead of confirm for automatic changes (`Desfazer`, 4 s); ConfirmKey (tap twice) for destructive ones. No timeouts that lose input (the rest timer limits nothing).

---

Sources (retrieved 2026-12-18): reactnative.dev/docs/accessibility (adjustable, actions, TalkBack 9.1+ gestures, live regions, importantForAccessibility), WCAG 2.2 (2.5.7, 2.5.8, 1.4.11, 4.1.3) via the gsp-accessibility skill, contrast computed from forma.yml hex values. URLs in [reference-specs.md](./reference-specs.md).
