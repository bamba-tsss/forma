# Screen 08 · Corpo (+ back check)
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Files: `src/app/(tabs)/body.tsx`, `src/ui/BackCheckCard.tsx` → `BackCheck`, new `src/ui/TrendStrip.tsx` · Unit U10
> Specs: [dial.md (back variant)](../../../branding/forma/patterns/components/dial.md) · [knob-led.md](../../../branding/forma/patterns/components/knob-led.md) · [well.md](../../../branding/forma/patterns/components/well.md) · [key.md (KeyGroup)](../../../branding/forma/patterns/components/key.md) · [status-row.md](../../../branding/forma/patterns/components/status-row.md)

## Purpose
Weigh in and measure (morning, after the bathroom, before eating), see the trend, and keep the daily back check with its 3-week history and red flags (`backTrend`, rules from `plans/2026-12.md`, unchanged).

## Layout

```
 05 CORPO                                           [person]◦
 Corpo
 ── Hero (on the ground) ─────────────────────────────────────
 ┌well┐[ Peso ][ Cintura ]┌┐                                    ← KeyGroup 2 keys (selected sunk + 2 dp ink bar)
 78,4 KG                                                       ← type.stat 50 + type.data
 ↳ média de 7 dias · novembro 79,6 kg                          ← why line (7-day average: a month average is noisy on 1–3 Jan)
 ┌ TrendStrip (well, 80 high) ─────────────────────────────┐
 │ ▁ ▂ ▂ ▃ ▂ ▂ ▁ ▁ ▂ ▁ ▁ ▁ ▂ ▁ ▁ ▁ ▁ ▁ ▁ █                 │   ← ink 3 bars, last bar ink
 └─────────────────────────────────────────────────────────┘
 02 NOV                     77,8–80,2 KG          18 DEZ        ← type.label ink 2
                                                FIG. 5 · PESO   ← caption ink 3
 (24)
 ┌ Entry module ────────────────────────────────────────────┐
 │ REGISTRO · DE MANHÃ, ANTES DE COMER                       │
 │ [‹]          Hoje, 18 dez            [›]                  │ ← date stepper (icon keys), replaces free text date
 │ PESO (KG)        CINTURA (CM)      PEITO (CM)             │
 │ [ 78,2   ]       [ 84     ]        [ —      ]             │ ← three Fields, decimal-pad, type.data value
 │ [ Salvar ]                                                │ ← white key (disabled while all empty)
 │ ● Salvo para 18 dez                                       │ ← LedLabel after save
 └──────────────────────────────────────────────────────────┘
 ┌ Back module ─────────────────────────────────────────────┐
 │ COSTAS · CHECK DA MANHÃ                                   │
 │ (today done → one StatusRow:)                             │
 │  ●  Hoje · dor 2 · rigidez 15 min                 editar  │ ← back LED (blue) · quiet key
 │ (today missing → inline BackCheck form, see below)        │
 │ ──────────────────────────────────────────────────────── │
 │ ◎ Rigidez acima de 60 min em 3 dias.                      │ ← backTrend line with its LED (flag/caution/back/off)
 │ ┌ TrendStrip 21 days (well, 64 high) ─────────────────┐  │
 │ │ ▂ ▂ ▃ ▂ ▅ ▃ ▂ · ▂ ▂ ▃ ▂ ▂ ▂ ▃ ▂ ▂ ▂ ▃ ▂ ▂          │  │ ← pain bars ink 3 (≥5: ink); night pain = alert LED dot above the bar
 │ └─────────────────────────────────────────────────────┘  │
 │ HÁ 3 SEMANAS          DOR 0–10 · ● = ACORDOU À NOITE  HOJE│
 └──────────────────────────────────────────────────────────┘
 ┌ History module ──────────────────────────────────────────┐
 │ TODOS OS REGISTROS                                        │
 │ 18 DEZ    78,2 KG · CINTURA 84                    [ × ]   │ ← ConfirmKey icon 48 (was one-tap delete); armed: row text → "Toque de novo para apagar", icon delete Filled + ink ring LED
 │ ──────────────────────────────────────────────────────── │
 │ 11 DEZ    78,6 KG                                 [ × ]   │
 │ … (last 7 back checks are in the strip; full list here: measurements only) │
 └──────────────────────────────────────────────────────────┘
```
Hero (stat + trend) + 3 modules. Colour parts: blue back LED / back dial knob, red LED only for night pain / red flags. No orange.

## BackCheck (shared content: inline on Corpo, Sheet from Hoje)

```
 DOR NA LOMBAR AGORA
        ( back dial 120: blue dome knob, value "3" on the face )
            0 ·············· 5 ·············· 10
                       DOR 0–10
 A RIGIDEZ DA MANHÃ DUROU (MIN)
 [ 0 ][ 15 ][ 30 ][ 60 ][ 120 ]                                ← KeyGroup code keys, toggle (tap again = none); wraps 3 + 2 at width < 380 or font scale > 1.3
 A dor me acordou esta noite                          (◯───●)  ← Switch row
 [ Salvar ]                                                    ← white key lg (signal inside the Sheet, see below)
 ↳ o coach acompanha isso; bons dados para o seu médico também.
```
- Pain: `Dial variant="back"` (11 ticks 0–10, value printed on the knob face, `type.data`), tap-to-type, adjustable a11y (`Dor 3 de 10`). Empty state: knob face `—`, notch at 0 drawn in ink 3 until touched (so "not answered" ≠ 0).
- Stiffness: KeyGroup `0 · 15 · 30 · 60 · 120` (`stiffnessLabel` values; `MIN` lives in the kicker so five keys fit at 360 dp), selected = sunk + 2 dp ink bar; keys `minHeight` 48, ≥ 48 wide; spoken `15 minutos`.
- Night pain: Switch (was a red chip); when on, the row gets a filled `alert` LED before the text (body flag: red is allowed).
- Save: white key lg, disabled until any answer; `saveBackCheck` unchanged. **In the Sheet** (from Hoje) the save key is `signal`: it is the one "press next" on that layer.

## States

| State | What shows |
|---|---|
| Default | as drawn |
| No measurements | hero `— KG` + why `↳ pese-se de manhã, antes de comer`; strip hidden; History module hidden |
| One point | stat shown, strip shows a single ink bar, range label hidden |
| Back check missing today | form inline in the Back module |
| Back caution / flag | trend line LED `caution` (2 dp alert ring) or `flag` (filled alert), text in ink: `Dor à noite em 2 dias. Marque o médico esta semana.` |
| No back checks | Back module: form only, no strip |
| Loading | hero with empty well, modules with headers and seams |
| Save error | ink line under the Salvar key (`alert` role, assertive) |
| Saved | `● Salvo para 18 dez` LedLabel, polite live region |

## Interactions
KeyGroup peso/cintura swaps stat, why line and strip (text-swap; bars switch instantly). Dial-turn on the back dial. Entry Fields: decimal-pad, comma accepted (`num()` parse as today), KeyboardAvoidingView padding. ConfirmKey on delete.

## Accessibility
Hero one node: `Peso, média de 7 dias 78,4 quilos, novembro 79,6`. Entry Fields carry the 1 dp `c.edge` and persistent labels; rows use `minHeight` (2.0 text scale). Strip `accessible={false}` with a summary label on the hero; back strip summary in the trend line. Fields labelled `Peso em quilos`, `Cintura em centímetros`, `Peito em centímetros`; date keys `Dia anterior` / `Próximo dia`. Back dial adjustable; KeyGroup radiogroup `Rigidez`; switch `A dor me acordou esta noite`. Red/blue LEDs always with words.

## Image resources
None (bars drawn in wells).

## Brand techniques
Blue = back (dial knob, LED), red only for the body flags, Plex stat + readouts, wells for trend strips and fields, `FIG. 5` caption, KeyGroup with sunk selection.
