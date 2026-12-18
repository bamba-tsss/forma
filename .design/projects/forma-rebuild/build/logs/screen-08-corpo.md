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
