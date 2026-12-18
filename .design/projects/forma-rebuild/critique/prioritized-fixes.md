# Prioritized fixes (loop 3)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Why each one matters: [critique.md](./critique.md) · Accessibility details: [accessibility-fixes.md](./accessibility-fixes.md) (auditor) · Previous loop: [loop-2/prioritized-fixes.md](./loop-2/prioritized-fixes.md)
> `[STYLE]` = brand system file (`/gsp-brand-refine` or a direct edit); untagged = screen/design file. All fixes respect the owner's binding decisions (focus + auto-advance, bi-set as one unit, thin strip, hero/timer no cap).

## CRITICAL (must fix before build)
None. Loop-2 C1 is fixed and consistent across screen-03, set-module.md, STYLE and forma.yml.

## IMPORTANT (fix during the build, no new design loop needed)

**I1. Say what the workout sheets do when the keyboard opens.** [../design/screen-03-workout.md](../design/screen-03-workout.md) "Sheets on this screen" + "Type-in sheet"; [../design/shared/responsive.md](../design/shared/responsive.md) Keyboard row.
The type-in sheet (`decimal-pad`) and the Notas note field are in-screen overlays whose bottom edge sits on the strip's top. The app is edge-to-edge, so Android doesn't resize the window. On 915 dp the strip ends at ≈ 777 and the keyboard starts at ≈ 595, so `Usar 75 kg` / `Cancelar` land under the keyboard. At 2.0 + Largest there isn't room for strip + keyboard + sheet at all. Add one rule:
- While the keyboard is visible (`Keyboard` `keyboardDidShow/Hide`), **collapse the WorkoutStrip** (render nothing, or the one-line `1:24 · A SEGUIR` compact kicker if it fits). Let the sheet sit on the keyboard through `KeyboardAvoidingView behavior="padding"` around the sheet layer. The sheet kicker already repeats the rest (`PESO DA SÉRIE 2 · DESCANSO 1:24`), and the global `Descanso acabou` announcement plus the chime still fire.
- The sheet content scrolls if it is still taller than the space left. `Usar 75 kg` is always reachable.
- Add to "Verify on the Pixel": font scale 2.0 + Largest, rest running, tap the weight dial → field, `Usar` and the rest countdown (in the kicker) all visible.

**I2. Bring three build-facing lines in line with loop 2.** Pick-up order matters because U2/U3 build the kit from these files.
- [../design/shared/component-plan.md](../design/shared/component-plan.md) L61 `DoneLine`: "the `FEITO · S3 · … · corrigir` **well** shown during the rest" → "flat 56 dp row at the top of `WorkoutStrip` (one button), from the last set of an exercise until the next exercise's first tick". Or delete the row and list it under `WorkoutStrip`.
- component-plan.md L41 `Sheet`: add the second host mode, e.g. `host="modal"` (RN `Modal`, default) | `host="inline"` (workout: in-screen overlay inside the column, bottom = strip top, `BackHandler`, ScrollView `no-hide-descendants`, strip left live). screen-01 L52 already describes it; the build list doesn't.
- [STYLE] `branding/forma/identity/icon-system.md` L29: "Filled only for the selected bottom-nav item. Not for emphasis, not for state" → add "and the done key's `check_circle` (done = Filled, pending = outline: a11y C2, state not by colour alone)". Update the imports note at L15 to match.

## POLISH (if time allows)

1. **Layout A drawing out of sync.** screen-03 L53–55: RestBar shows `1:30` with the running keys while the strip shows `1:24`. Draw the RestBar at `1:24` (running).
2. **`NO DIAL` three times.** screen-03 L36 and L213, set-module.md L13: the hero label `S2 DE 3 · NO DIAL` repeats what the row tag (`S2 · NO DIAL`) and the dial label (`NO DIAL · S2`) say. Make the hero label `S2 DE 3`. Keep the row tag (it carries the number when the hero scrolls away) and the dial label.
3. **Rest controls at large text.** rest-bar.md "Strip layouts by font scale" (compact): the now line folds into the `1:24 · A SEGUIR` kicker and the whole block opens Sequência, so there's no direct route to `PULAR` / `±15 S`. Make the kicker line its own 56 target (scroll to the RestBar), or state that the A SEGUIR block's long-press does it. Same check at 1.0: consider letting the now-line tap also offer `PULAR` directly if the Pixel test shows the scroll is annoying mid-rest.
4. **When the "ended" now line leaves.** rest-bar.md Now line row + screen-03 WorkoutStrip table: `DESCANSO ACABOU 0:00` has no end. Keep it until the next tick (like FEITO), so the strip changes height only on a tick and scroll-follow never fires while the owner is looking up.
5. **Green for non-set states.** screen-05 L49 (`JÁ AJUSTEI` LED `setGreenMark`) and screen-11 L39 (`Adicionado a Lower A` LED `setGreenMark`): green's one job is "set done / goal hit". Use the ink LED on (as Treino and Bloco do).
6. **Wording leftovers.** screen-06 L75 and screen-09 L77 "Switch slide" → "Switch key-sink (thumb travel)". [STYLE] typography.md L85 `timer` purpose "Rest timer, full-width countdown" → "reserved, unused". component-plan.md L21 Switch screens "Comida, Hoje, Perfil, back check" → "Comida, Perfil, back check (Corpo, Hoje sheet)".

## Still deferred (accepted, not re-scored)
Haptics / `expo-haptics` in the ~27 Dec APK (the owner) · N11 RN API check at build · polish 6 `+ Série` watch · m1 portrait only · m10 `LocaleSpan` · polish 10 plate tick ring.
