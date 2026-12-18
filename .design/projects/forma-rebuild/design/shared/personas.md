# Personas
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Source: [../../BRIEF.md](../../BRIEF.md) (audience), [../../research/accessibility-patterns.md](../../research/accessibility-patterns.md) (gym conditions)

Two people use Forma. Every screen is designed for the first; the second decides only defaults and empty states.

---

## 1. The owner, mid-set (primary)

| | |
|---|---|
| Who | The app's owner and only real user. Designer, not a developer. Trains on a rotation of 4 routines (Lower A/B, Upper A/B), blocks of cycles with a deload cycle. Inflammatory back pain under watch: daily back check, red flags matter. Food targets per rest / training day, one protein target |
| Device | Pixel 11, ~412 × 915 dp, portrait, edge-to-edge, gesture bar. Spotify playing, phone often locked between sets |
| Context | Bright overhead gym light, sweaty thumbs, one hand, glances of a second, 60–90 s between sets. At home: morning back check, meals through the day, coach chat in the evening |
| Goals | 1. Log a set with one tap on a pre-filled number. 2. Know at a glance what to press next and how long to rest. 3. Trust the numbers (progression, food week, back trend). 4. Enjoy holding the app: it should feel like a well-made object |
| Pain points (today's dark app) | Many small steppers per set; the active set isn't obvious; amber everywhere so nothing says "press this"; dark UI in daylight; five stacked cards on Today; Mais tab holds the block, which the owner looks for under training |
| Success | A full session with no thinking about the app; Today read in 3 s; the owner likes how it looks on the phone |

### Moments that shape the design

| Moment | Screen | What must be true |
|---|---|---|
| 07:00 back check, half awake | Hoje → back sheet | Three inputs, 10 s, one hand |
| Opening the app at the gym | Hoje | The orange hub of the plate is the first thing seen; one tap starts |
| Between sets, locked phone | (notification + chime) | Rest alarm rings on the media stream; unchanged |
| A set with a different weight | Workout | Turn the dial 2 detents or tap the number and type; done key still the obvious next press |
| Superset | Workout | The pair in one module; "Sem descanso: emende em X" |
| After the session | Workout summary | Coach comment appears in place with the sphere turning |
| Sunday evening | Hoje / Coach | Weekly check writes itself; one row on Today points to it |
| End of block | Treino | Block status and the coach's proposal live together |

---

## 2. The tinkerer (secondary, open source)

| | |
|---|---|
| Who | A developer-lifter who forks the repo, installs the APK, connects their own Supabase |
| First run | Empty database, signed out, no routines, no block |
| Goals | Understand the app's model in one screen each; change the signal colour and see the brand follow; find where to sign in |
| Pain points | Empty screens with no next step; jargon (`ciclo de descarga`) without explanation |
| Design consequences | Every screen has an empty state that names one next step; Perfil reachable from every tab (profile key); terms explained once where they first appear; colours only through tokens (`c.signal`) |

---

## Design rules derived from the personas

1. **Thumb zone.** Everything used mid-workout sits in the lower two-thirds of 915 dp. The top bar holds only rare actions (back, profile).
2. **Glare.** Anything read mid-set is ink, ≥ 28 dp (hero 90, data 28, timer 120 option). Ink 3 never for the active set or the rest time.
3. **One answer to "what now".** One orange object per screen, always the next press.
4. **Calm.** No celebration, no streaks, no exclamation; numbers first, one reason line.
5. **Offline first.** Nothing blocks on sign-in; the signed-out state is a quiet row, not a wall.
