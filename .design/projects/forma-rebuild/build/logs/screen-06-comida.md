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
