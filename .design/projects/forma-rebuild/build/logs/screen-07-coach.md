# Screen 07 coach
Files: src/app/(tabs)/coach.tsx (rebuilt); src/ui/BorderBeam.tsx deleted (no other user).
Changes: ScreenHeader with CoachSphere 48 lead (busy); coach messages = Module (kind label, Markdown, time), user = Well; day separators in type.label; busy row with sphere 32 + ThinkingStates; empty state with sphere 96; Field + Key lg send on c.object strip; errors as ink line + ring Led, signed-out reworded with "Abrir Perfil" key; waiting -> quiet Key. send/retry wrapped in withCoachBusy; setCoachUnread(false) on focus. Kept: KeyboardAvoidingView padding, scroll-to-end on focus (retries) and keyboardDidShow, load/refresh flow.
Deferred: "O coach respondeu" polite announcement and outcome LedLabels (no outcome data per message in CoachMessage); 150 ms cross-fade of new messages; per-node a11y label for coach messages beyond the user's. Signed-out detection matches the message prefix "Entre" from coach.ts.
Checks: typecheck clean, lint clean, tests pass.
