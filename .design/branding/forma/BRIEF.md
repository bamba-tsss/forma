# Brand Brief

## Brand
- **Name:** Forma
- **Date:** 2026-12-18

## Company
- **Company name:** Forma (personal project by the owner; was "Coach")
- **Industry:** Fitness / personal health: strength training, nutrition, recovery
- **Founded:** 2026
- **Size:** One person (the owner) plus Claude agents
- **Stage:** MVP in daily use (on the owner's Pixel since 4 Dec 2026), going open source
- **Existing brand?** No real brand. Current look is a borrowed "minimal dark" style preset (16 Dec) the owner is not happy with; amber "C" icon. Starting from scratch.

## Brand Mode
- **Mode:** new
- **Reason:** New name (Forma) and a new direction: from a private tool to an open-source app that adapts to its owner. Visuals rebuilt from zero.

### Existing Brand State (evolve only)
N/A — new brand

### Evolution Scope (evolve only)
N/A — new brand

## Business
- **Problem:** Workout apps like Hevy are generic logbooks. They don't know your body, injuries, plan or goals: you adapt to the app, it never adapts to you.
- **Solution:** A phone-first coach app shaped around one person: routines with pre-filled weights from its own progression rules, food judged by the week, daily back check, and a Claude coach that sees your data and acts on it (adjusts next session's weights within guard rails). Open source, so anyone can download it and reshape it to their own goals.
- **Business model:** None. Free, open source, self-hosted (own Supabase project, own Claude key). Value is personal use.
- **Defensibility:** Not a business, so not about defensibility. What's hard to copy is the depth of personalisation: rules written for a real body, a coach with real data, and an honest open codebase.

## Personas

### Primary: The owner
- **Role:** Product designer, experienced lifter (gym, CrossFit, Olympic weightlifting)
- **Age range:** 40
- **Day-in-the-life:** Trains ~4 times a week, about 60 min, on a rotation of routines; logs every set on their Pixel mid-workout, sometimes with sweaty hands and music playing. Logs meals by text or photo, does a quick back check each morning. Trains around a sensitive back and knee, so every session has to be smart, not just hard.
- **Frustration:** Generic apps that treat them like everyone else: they don't know their back, their knee or their plan, and they look either like loud gym-bro culture or like spreadsheets.
- **Aspiration:** Stay strong and pain-free for the long run, with a tool that adapts to them and just tells them what to do today, and that they enjoy holding because it's beautifully made.
- **Discovery:** The owner builds it. The owner judges it as a designer would: craft, coherence, taste.
- **Trust signals:** Precision, honesty about why a number changed, things that work offline in the gym. Distrust: hype, gamification, vague advice, generic AI tone.

### Secondary: The tinkerer
- **Role:** Self-directed lifter who's a bit technical (developer, designer, maker)
- **Age range:** 25–50
- **Day-in-the-life:** Trains with a goal of their own (strength, cutting, rehab, running), probably uses a mainstream tracker and is annoyed by subscriptions and one-size-fits-all logic.
- **Frustration:** Paying for apps that don't fit them and that they can't change.
- **Aspiration:** A personal coach app they own: download it, plug in their own database and Claude key, change the rules and make it theirs.
- **Discovery:** GitHub, Hacker News, design and maker communities, word of mouth.
- **Trust signals:** Clean, readable code and docs; honest README; a product that looks crafted, not a template. Distrust: lock-in, tracking, dark patterns.

## Brand Essence

### Emotional Compass
- **brand_heartbeat:** "A precision instrument tuned to one body, and you hold the screwdriver."

### Promise
- **Core promise:** Whenever you open Forma, you should feel it knows you, and that it's yours to change.
- **Functional promise:** Tells you exactly what to do today (weights, sets, food) based on your body and history; nothing to calculate.
- **Emotional promise:** Seen, in control, quietly confident; the pleasure of using a well-made tool.

### Point of View
- **Category disagreement:** Fitness apps are built for the average user and sold by subscription; you adapt to them. Forma disagrees: the app should adapt to the body, and the owner should be able to open it up.
- **Underestimated truth:** For someone training around a bad back, the smart session beats the hard session, and good tools make discipline feel easy, not heroic.
- **Manifesto line:** "Your body, your rules, your code."

### Personality
- **Personality:** precise, playful, industrial
- **Personality reference:** Teenage Engineering meets ElevenLabs
- **Not us:** bro, clinical
- **Never be:** gym-bro / aggressive, clinical / medical, gamified / childish, generic SaaS dark-mode template
- **Tone:** Short, exact, quietly witty. Numbers first, then the why in one line. Brazilian Portuguese in the UI; exercise names stay in English.

## Competitive Landscape
- **Direct competitors:** Hevy (the app Forma replaced). Indirectly Strong, Fitbod, MacroFactor.
- **What sets you apart?** Adapts to one specific body and plan; a coach that sees real data and acts within guard rails; training, food and recovery in one place; open source and self-owned; designed with real craft.
- **Brands admired:** Teenage Engineering (https://teenage.engineering/), ElevenLabs (https://elevenlabs.io/)

## Visual Direction
- **Mood / aesthetic:** Light. An engineered, playful instrument (TE): grids, labels, monospaced numerals, product-manual diagrams, one confident accent colour; with ElevenLabs' calm editorial polish: generous white space, refined type, soft gradients where the AI coach lives.
- **Reference links:** https://teenage.engineering/, https://elevenlabs.io/
- **Texture / atmosphere:** Off-white "device" surfaces, hairline rules, flat colour blocks, small technical labels; soft gradient/orb only for the coach. No glow, no glass, no stock photos.
- **Anti-patterns:** Black-and-red aggression, flames, motivational shouting; hospital blue and medical icons; streaks, badges, confetti, mascots; glowing dark-mode SaaS dashboards (the current look).

## Inspiration
- **Styles liked:** Teenage Engineering (OP-1, product pages, manuals), ElevenLabs (site and product UI)
- **Styles to avoid:** Generic dark SaaS, gym-bro, clinical health, gamified fitness
- **Existing assets:** Amber "C" weight-plate icon (16 Dec), not kept. Free-exercise-db images (Unlicense) in the library.

## Constraints
- **Timeline:** No deadline. Visual changes ship as JS updates; native effects and the new icon need the next APK (planned around 27 Dec).
- **Budget:** Zero. Fonts and assets must be free and open-licence (OFL etc.), since the project goes open source.
- **Must-haves:** Android first (Pixel, ~412 × 915). Readable mid-set in the gym: big numbers, large touch targets, works with sweaty thumbs. pt-BR UI with English exercise names. React Native / Expo (no web-only effects; no blur/Skia without a new APK).
- **Non-negotiables:** Open-licence assets. Must stay legible in bright gym light. WCAG AA contrast.

## Goals
- **Business goal:** The owner enjoys using the app every day; it is published as an open-source project.
- **Brand goal:** A distinctive, crafted identity that reads as "made for you" and "yours to shape", nothing like generic fitness or SaaS apps.
- **Success metrics:** the owner is happy with how it looks and feels; it still reads clearly mid-workout; strangers on GitHub recognise it as well designed.

## Deliverables
- [ ] Discovery & research
- [ ] Brand strategy & voice
- [ ] Visual identity
- [ ] Design system

## Notes
- The app has a Claude coach (chat, post-workout comments, weekly check, block proposals): the natural place for the ElevenLabs-style soft gradient.
- Name "Forma" (Portuguese/Latin for form/shape): the body you shape, good form in a lift, and the form of the app you reshape.
- The current "_style-minimal-dark" preset is to be replaced, not evolved.
