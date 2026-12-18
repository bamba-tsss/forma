# Project Brief

## Project
- **Name:** Forma Rebuild
- **Type:** Visual rebuild of an existing app (plus one navigation change)
- **Date:** 2026-12-18
- **Brand:** forma (`.design/branding/forma/patterns/`)

## What We're Building
- **Description:** Rebuild every screen of the owner's training app (was "Coach", now **Forma**) in the Forma brand: white objects on white (Teenage Engineering), raised keys and knobs, weight/reps dials, the plate hero on Today, the coach as a white sphere, Hanken Grotesk + IBM Plex Sans Condensed (caps), no monospace. Replaces the dark "minimal-dark" look entirely (system strategy: fresh start, old kit not reused; its working behaviours are kept).
- **Platforms:** Android (Pixel 11, ~412 × 915 dp). Web preview only for checking.
- **Key screens/flows:** all 11 routes: Today (`(tabs)/index`), workout (`workout/[id]`), food, coach, body, settings (Mais), routine (`routine/[id]`), exercise library (`exercises`), exercise detail (`exercise/[id]`), block review (`block/[id]`), plus layouts (`_layout`, `(tabs)/_layout`).
- **Navigation change (the owner, 18 Dec):** new **treino** tab (routines + exercise library). Tabs become: hoje · treino · comida · coach · corpo. **Mais** leaves the tab bar and becomes a **profile button in the top navigation** (opens the settings screen).

## Audience
- **Primary:** the owner, logging sets mid-workout on their Pixel (sweaty thumbs, bright gym light).
- **Secondary:** the "tinkerer" who forks the open-source app.

## Goals
- **Business goal:** the owner enjoys and trusts their own app every day.
- **Design goal:** Every screen reads as the Forma instrument: one hero + at most 3 surfaces, one orange key per screen, big readable numbers.
- **Success metrics:** the owner is happy with the look on the phone; a full workout can be logged without friction; no regressions in sync, progression, coach or rest alarms.

## Constraints
- **Platform:** Android first; edge-to-edge, gesture-bar insets, KeyboardAvoidingView padding on both platforms.
- **Tech stack:** Expo SDK 58, RN 0.88 (new architecture: boxShadow, backgroundImage radial-gradient; no blur/Skia without a new APK). Fonts via @expo-google-fonts (JS update OK). Icons: Material Symbols Rounded, Light 300.
- **Timeline:** No deadline. **Rollout: all at once** (the owner's choice): one phone update after every screen is rebuilt and checked. The owner is away for a while and trains daily: the shipped workout screen must not break mid-session.
- **Native-only pieces wait for the next APK** (~27 Dec): new app icon, app name "Forma", splash colour. The 3D renders (plate etc.) don't exist yet: use a code-drawn plate until they do.
- **Accessibility:** WCAG 2.2 AA. Accepted exceptions: orange knob 2.8:1 and food LED 1.4:1 on white (see brand STYLE.md).
- **Project rules (trainer-app/CLAUDE.md):** pt-BR UI, English exercise names; never `fontWeight` (use font families per weight); no Alert/confirm (ConfirmButton tap-twice); keep the web preview signed out when testing workouts; phone updates only with the owner's OK via `scripts/update.sh`.

## Scope
- **Design scope:** full
- **Target screens:** ALL
- **Codebase type:** existing
- **Implementation target:** code (own RN kit)

## Deliverables
- [x] Design system + tokens (brand guidelines)
- [ ] UI/UX screens
- [ ] Implementation specs
- [ ] Design review
- [ ] Code components
- [ ] Marketing assets (out of scope)

## Notes
- Brand system: `forma.yml`, `STYLE.md`, `components/` (12 specs + `token-mapping.md`), `guidelines.html`.
- Codebase scan: `.design/system/` (29 components, top concerns: hardcoded amber ×17, off-scale font sizes, monospace ×13, missing a11y labels).
