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
