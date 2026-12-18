# GSP Design Exports

> Load this file first, then load only the chunks needed for your task.

## Usage

This file is the entry point for coding agents consuming GSP design output.

1. Read this file to find chunk paths for your task
2. Load only the chunks relevant to your current screen or component
3. Each chunk is self-contained — follow `## Related` links for cross-references

## Quick Reference

- Building a screen? → Design table → load screen chunk + referenced components
- Need a component spec? → Components table (in brand system)
- Need color/type/spacing? → Foundations table (in brand system)
- Need project scope? → Brief table
- Need UX patterns or reference specs? → Research table

## Design System (Brand-Level)

<!-- BEGIN:system -->
| Section | Chunk | Lines |
|---------|-------|-------|
| _(populated by /gsp-brand-system — lives in brand directory)_ | | |

### Foundations

| Foundation | File | Tokens |
|------------|------|--------|
| | | |

### Components

| Component | File | States | Variants |
|-----------|------|--------|----------|
| | | | |
<!-- END:system -->

## Project Brief

<!-- BEGIN:brief -->
| Section | File |
|---------|------|
| Scope | [scope.md](../brief/scope.md) |
| Target Adaptations | [target-adaptations.md](../brief/target-adaptations.md) |
| Gap Analysis | [gap-analysis.md](../brief/gap-analysis.md) |
| File References | [file-references.md](../brief/file-references.md) |
<!-- END:brief -->

## Project Research

<!-- BEGIN:research -->
| Section | File |
|---------|------|
| UX Patterns | [ux-patterns.md](../research/ux-patterns.md) |
| Competitor UX | [competitor-ux.md](../research/competitor-ux.md) |
| Technical Research | [technical-research.md](../research/technical-research.md) |
| Accessibility Patterns | [accessibility-patterns.md](../research/accessibility-patterns.md) |
| Content Strategy | [content-strategy.md](../research/content-strategy.md) |
| Reference Specs | [reference-specs.md](../research/reference-specs.md) |
| Recommendations | [recommendations.md](../research/recommendations.md) |
<!-- END:research -->

## Design

<!-- BEGIN:design -->
### Screens

| # | Screen | File | Components Used |
|---|--------|------|-----------------|
| 01 | Frame and navigation | [screen-01-frame-navigation.md](../design/screen-01-frame-navigation.md) | TabBar, ScreenHeader, ProfileKey, Sheet |
| 02 | Hoje | [screen-02-hoje.md](../design/screen-02-hoje.md) | PlateHero, KeyGroup, StatusModule, BackCheck sheet |
| 03 | Workout (+ summary) | [screen-03-workout.md](../design/screen-03-workout.md) | SetModule, Dial, RestBar, ConfirmKey |
| 04 | Treino (new tab) | [screen-04-treino.md](../design/screen-04-treino.md) | CycleTrack, StatusRow, Module |
| 05 | Rotina | [screen-05-rotina.md](../design/screen-05-rotina.md) | Module, NumberField, ConfirmKey, LedLabel |
| 06 | Comida | [screen-06-comida.md](../design/screen-06-comida.md) | Meter, DayTypeRow, Knob food, Field |
| 07 | Coach | [screen-07-coach.md](../design/screen-07-coach.md) | CoachSphere, Module/Well messages, Field |
| 08 | Corpo (+ back check) | [screen-08-corpo.md](../design/screen-08-corpo.md) | TrendStrip, Dial back, KeyGroup, Switch |
| 09 | Perfil (was Mais) | [screen-09-perfil.md](../design/screen-09-perfil.md) | Module, Field, NumberField, Switch |
| 10 | Biblioteca | [screen-10-biblioteca.md](../design/screen-10-biblioteca.md) | Field, Key code, PhotoWell |
| 11 | Exercício | [screen-11-exercicio.md](../design/screen-11-exercicio.md) | PhotoWell, Module, Key signal |
| 12 | Revisão do bloco | [screen-12-revisao-bloco.md](../design/screen-12-revisao-bloco.md) | CoachSphere, LedLabel diffs, Key signal, ConfirmKey |

Design index (decisions + brand self-check): [../design/INDEX.md](../design/INDEX.md)

### Shared

| Section | File |
|---------|------|
| Personas | [shared/personas.md](../design/shared/personas.md) |
| Information architecture | [shared/information-architecture.md](../design/shared/information-architecture.md) |
| Navigation | [shared/navigation.md](../design/shared/navigation.md) |
| Micro-interactions | [shared/micro-interactions.md](../design/shared/micro-interactions.md) |
| Responsive | [shared/responsive.md](../design/shared/responsive.md) |
| Component plan | [shared/component-plan.md](../design/shared/component-plan.md) |
<!-- END:design -->

## Design Critique

<!-- BEGIN:critique -->
| Section | File |
|---------|------|
| Critique | [critique.md](../critique/critique.md) |
| Prioritized Fixes | [prioritized-fixes.md](../critique/prioritized-fixes.md) |
| Alternative Directions | [alternative-directions.md](../critique/alternative-directions.md) |
| Strengths | [strengths.md](../critique/strengths.md) |
| Accessibility Audit | [accessibility-audit.md](../critique/accessibility-audit.md) |
| Accessibility Fixes | [accessibility-fixes.md](../critique/accessibility-fixes.md) |
<!-- END:critique -->

## Build

<!-- BEGIN:build -->
| Section | File |
|---------|------|
| _(populated by /gsp-project-build)_ | |
<!-- END:build -->

## QA Review

<!-- BEGIN:review -->
| Section | File |
|---------|------|
| _(populated by /gsp-project-review)_ | |
<!-- END:review -->

