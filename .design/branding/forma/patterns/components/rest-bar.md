# RestBar (+ WorkoutStrip)
> Custom component (Tier 3) | Brand: forma | Files: `src/ui/RestBar.tsx` → `RestBar`; `src/ui/WorkoutStrip.tsx` → `WorkoutStrip` (added 18 Dec, critique loop 1)

The rest countdown, printed inside the [SetModule](./set-module.md) as a label, a Plex number and a sunk track with tick marks every 15 s. Calm: no orange, no flashing, no full-screen takeover. Its glanceable mirror, the **WorkoutStrip**, is pinned to the bottom of the workout screen so the countdown and "what's next" are visible wherever the page is scrolled.

**Replaces (COMPONENTS.md):** the inline rest-timer sheet in `workout/[id].tsx` (72 dp raw timer, `rgba(0,0,0,0.5)` shadow, amber accents). Rest logic (`scheduleRestEnd`, `restSound.ts` chime on the media stream, `rest-buzz` / `rest-alarm` channels, in-app vibration fallback) is unchanged.

## Anatomy
```
 DESCANSO                                    1:30     ← type.label ink 2 · type.data (Plex 28) ink
 ┌────────────────────────┬──────┬──────┬───────┐   ← well track, height 12, radius 6
 │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│      │      │       │   ← remaining time fill: solid c.ink3
 └────────────────────────┴──────┴──────┴───────┘   ← ticks: 1 dp c.seam every 15 s
 [ −15 S ]          [ PULAR ]          [ +15 S ]     ← code keys lg 56, only while running
```

## Sizes (dp)
| Part | Value |
|---|---|
| Header row | `minHeight` 32; label left, time right (`type.data`, `maxFontSizeMultiplier` 2.0: the rest timer grows with the phone's text size, the owner 18 Dec). When label + time don't fit one line (font scale > 1.5), the time moves under the label on its own line, left-aligned. It lives here, in the scrolling module, never in the strip, so its growth can't crowd the strip (the strip's mirror stays capped at 1.5) |
| Track | full module width, height 12, radius 6, `depth.well` |
| Fill | solid `c.ink3` (4.56:1 on the well; was 35 %, too faint for 1.4.11) |
| Ticks | every 15 s, 1 dp `c.seam`; minutes 2 dp `c.ink2` |
| Keys (while running) | three `Key code lg` 56: `−15 S`, `PULAR`, `+15 S` (`space-between`). Pular is a key, not a link: every workout target is ≥ 56 |
| Keys at large text | font scale > 1.5 **or** content width < 360: two rows, `PULAR` full width on top, `−15 S` and `+15 S` side by side below (each `flex: 1`); key horizontal padding 16; every key stays `minHeight` 56. Never a single overflowing row |

## States
| State | Visual |
|---|---|
| Idle (no rest running) | label `DESCANSO` (superset: `DESCANSO · DEPOIS DE CADA RODADA`), time = the default rest in `c.ink3`, empty track |
| Running | time counts down in ink; fill shrinks linearly (per-second `scaleX`, `motion.linear`) |
| Last 10 s | **no colour change, no flash**: the time stays ink |
| Ended | time `0:00`, track empty, label `DESCANSO ACABOU`; the chime/notification fires as today; the next set's done key is the screen's orange |
| Hold (timed set) | label `POSICIONE-SE` (prep, length from Perfil: 5 / 10 / 15 s) then `SEGURE`, same track counting the hold; keys `Cancelar` and `Feito` (white lg 56); chime at the end |
| Screen locked | handled by the scheduled notification + media-stream chime (no UI) |

Option (not default): the rest as a dial (ticks = 15 s) using [Dial](./dial.md) geometry, if the bar proves too small to read mid-set on the Pixel.

## WorkoutStrip

The workout screen's bottom strip ("option B, thin strip", the owner 18 Dec). It is **frame**, like the tab bar: not a module, no shadow, not counted in the surface budget. It holds at most three rows: the `FEITO` row (only after an exercise ends), the now line and A SEGUIR. Dials and the done key never move here (they stay in the scrolling SetModule).

```
══════════════════════════════════════════════════════════  ← 1 dp c.seam on top, c.object
 ○ FEITO · S3 · Romanian Deadlift · 72,5 × 8   corrigir      ← FEITO row (56, only after an exercise ends)
 ──────────────────────────────────────────────────────────  ← seam
 DESCANSO                                           1:24      ← now line (56, only while something runs)
 ──────────────────────────────────────────────────────────  ← seam
 A SEGUIR · DEPOIS DO BI-SET                                  ← type.label ink 2
 Back Extension                          3 × 12           ›   ← type.heading ink · type.label ink · chevron 20 ink 2
 ░░░░░░░░░░░░░░░░░░░░ insets.bottom ░░░░░░░░░░░░░░░░░░░░░░░
```

| Part | Spec |
|---|---|
| Frame | a **flex sibling below the ScrollView** in a column (`View flex:1` → `ScrollView flex:1` + `WorkoutStrip`), never `position: absolute`. The scroll viewport ends at the strip's top edge, so no content, focus ring or TalkBack focus can sit under it (WCAG 2.4.11). `c.object`, `borderTopWidth: 1`, `borderTopColor: c.seam`, no `boxShadow`; padding X 24, bottom `insets.bottom`. ScrollView bottom padding is a plain 24 (no measuring). When the strip changes height (a row appears), the viewport shrinks from the bottom; nothing above moves, and scroll-follow re-checks the active row |
| FEITO row | `minHeight` 56; appears when the last working set of an exercise/group is ticked, stays until the **first tick of the next exercise** or a tap. Flat row (not a well): 8 dp LED 2 dp ink 3 ring + `FEITO · S3` `type.label` ink + `Romanian Deadlift · 72,5 × 8` `type.small` ink 2 (1 line, ellipsis on the name only) + `corrigir` quiet text right. The **whole row is one button** (no nested Pressable). Tap → focus goes back to that exercise with that row active; the row hides. Lives in the strip so its arrival and departure never move the page |
| Now line | `minHeight` 56; shows only while a rest, a hold or a superset hop is active. Rest: `DESCANSO` `type.label` ink 2 + `1:24` `type.data` ink (right). Ended: `DESCANSO ACABOU` + `0:00`. Hold: `POSICIONE-SE` / `SEGURE` + time. Superset hop: `SEM DESCANSO` `type.label` ink 2 + `emende em Hip Thrust` `type.heading` ink. Rest/hold lines are pressable (role `button`, hint `Mostra o cronômetro e os botões de descanso`): scroll the RestBar into view (`scroll-to`) |
| A SEGUIR row | `minHeight` 56, always; kicker `A SEGUIR` (`· DEPOIS DO BI-SET` while a group is focused), name `type.heading` up to 2 lines (never ellipsised below 2), readout `3 × 12` / `3 RODADAS` `type.label` ink, never truncated; `chevron_right`. Press → Sequência sheet. **Last position**: `A SEGUIR · FIM DA SEQUÊNCIA` with name `Terminar treino`; press → `scroll-to` the `Terminar treino` key (it does not finish) |
| Colour | none: no orange, no green, no coloured LED. It reports; the next key to press is in the module |
| Source | all rows come from `src/logic/sequence.ts` (`nextActive`, `upNext`): the same function writes the lock-screen rest notification, so the phone never says two different "next" things |
| Text cap | every Text in the strip `maxFontSizeMultiplier` 1.5 |
| **Max height** | 25 % of the window height (≈ 229 dp on 915) excluding `insets.bottom`. Over it: the FEITO row leaves the strip and becomes the first row of the Sequência sheet (`Corrigir: S3 · Romanian Deadlift`); then the readout drops to the sheet |

### Strip layouts by font scale
| Font scale | Layout |
|---|---|
| ≤ 1.3 (regular) | as drawn: up to three rows, A SEGUIR with name and readout on one line (name 2 lines max) |
| > 1.3 (compact) | **one block, stacked**: line 1 = kicker with the now line folded in, `1:24 · A SEGUIR` (hold `SEGURE 0:32 · A SEGUIR`, hop `SEM DESCANSO · A SEGUIR`); line 2 = the next name **alone on a full-width line** (`type.heading`, up to 2 lines); line 3 = readout `3 × 12`. The FEITO row, if shown, is one line above it (`FEITO · S3 · corrigir`). In the hop case the name line is the hop target (`emende em Hip Thrust`) and the after-group name moves to the readout line (`DEPOIS: Back Extension`) |

```
 compact, font scale 2.0 (text capped at 1.5), 412 wide
══════════════════════════════════════════════════════════
 FEITO · S3 · corrigir                                  ← 1 line, 56 target
 ──────────────────────────────────────────────────────────
 1:24 · A SEGUIR                                         ← label 18 dp
 Back Extension                                       ›  ← heading 31 dp, full width, up to 2 lines
 3 × 12                                                  ← label 18 dp
 insets.bottom
```
Compact heights at 2.0 (capped 1.5): FEITO 56 + A SEGUIR block ≈ 24 + 84 + 24 + 16 padding ≈ 148 → total ≈ 204 dp, under the 229 cap. The −15 S / PULAR / +15 S keys are never in the strip at any size: they stay in the RestBar (two rows at large text, above); the now line / `1:24` tap scrolls to them.

## RN notes
- Drive from an end timestamp (`restEndsAt`), not an interval counter, so a backgrounded app resumes correctly; re-render each second with one `setInterval` while mounted (one interval shared by RestBar and the strip). Fixes the `Date.now` in render lint error by reading time inside the interval.
- Fill: `transform: scaleX` with `transformOrigin: 'left'` and the native driver.
- Keep the alarm when refreshing (`doRefresh`), as today.

## Accessibility
- RestBar `accessibilityLabel="Descanso, 1 minuto e 30 segundos restantes"`; announce politely only at 30 s, 10 s and end (`accessibilityLiveRegion="polite"` on a hidden text updated at those moments, not every second). The strip's now line uses the same label and **no** live region of its own (no double announcements).
- Keys `Menos 15 segundos` / `Pular descanso` / `Mais 15 segundos`.
- A SEGUIR: `accessibilityRole="button"`, `A seguir, depois do bi-set: Back Extension, 3 séries de 12. Ver sequência`.
- Superset hop line: `Sem descanso: emende em Hip Thrust` (announced once when it appears, with the set-done announcement).
- Strip now line: role `button`, label updates only at 30 s / 10 s / end (not every second).
- Rest end: announce `Descanso acabou` with `AccessibilityInfo.announceForAccessibility` (global), not only through the live region, so it is heard while a sheet is open (the background is hidden from TalkBack then).
- FEITO row: one button, label `Feito: série 3 de Romanian Deadlift, 72,5 quilos vezes 8. Corrigir`.
- The strip stays outside the sheet's `no-hide-descendants` subtree: it remains readable and live while a workout sheet is open.

## Sheets and the strip
Workout sheets (type-in, Sequência, Notas) are laid out **above the strip**: the sheet's bottom edge sits on the strip's top seam, the scrim covers only the page above, and the strip stays visible and pressable (now line → closes the sheet and scrolls to the RestBar; A SEGUIR → swaps to the Sequência sheet). The sheet kicker also repeats a running rest (`NOTAS · LEG CURL · DESCANSO 1:24`), for TalkBack and in case the strip is short of room.

## Tokens
`c.object`, `c.well`, `c.ink`, `c.ink2`, `c.ink3`, `c.seam`, `depth.well`, `type.label`, `type.data`, `type.heading`, `motion.linear`, `space.touchWorkout`.
