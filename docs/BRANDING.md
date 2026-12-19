# Branding

> **Superseded (December 2026):** the brand is now **Finiti** (Gentoo was
> ruled out by a trademark search) and the penguin theme is dropped. Likes
> are plain "likes"; the mascot will be **Guru**, an AI matchmaker, whose
> look isn't designed yet. This document is kept as a record of the Gentoo
> design. Current decisions: `OPEN_ITEMS.md` and `FINITI_WORDING.md`.


Decisions and the shortlist for the app's new name and look. The Gentoo look
is now built into the app with sketch-quality art; the final art comes from
an illustrator (see `docs/ILLUSTRATOR_BRIEF.md`).

Each shortlist option is a complete brand: name, logo and world together.

**Decision (Nov 2026): the app is Gentoo, built around the Gentoo penguin
brand world (option 1 below).** Squeeze and its gradient "S" are no longer
the plan. Open items for Gentoo are listed under option 1.

## Name: Squeeze (unless the Gentoo option is chosen)

- Chosen name for the non-Gentoo options. A "U" to "W" swap (Sqweeze) is the fallback if needed.
- A small dating app called "Squeeze Dating" (Squeeze Dating, LLC, Burlington,
  MA) launched in 2022. It appears to be gone from the App Store; its last
  Android update was March 2023. No registered SQUEEZE trademark for dating
  turned up in a quick search.
- Before launch: check Google Play, search the USPTO, get a trademark
  lawyer's clearance search, and file an intent-to-use application (software
  and dating services). Optionally ask the old founders to release the name.

## Color palette: Antarctic (chosen for Gentoo)

The penguin's own world: ice, sea, and the orange beak against black and
white feathers.

| Color | Hex | Use |
|---|---|---|
| Beak orange | `#C9431C` | Primary buttons ("Send a pebble"); white text (4.9:1) |
| Bright beak | `#E8572A` | Hearts and decoration only (too light for white text); dark-mode buttons with charcoal text (4.9:1) |
| Deep sea | `#1E5A7A` | App icon background, logo text, links |
| Ice | `#CFE8F5` | Badges, chips, soft cards (charcoal text) |
| Snow | `#F5F9FC` | Background |
| Slate | `#4A5560` | Secondary text (7.2:1 on snow) |
| Charcoal | `#17181A` | Text, the penguin |

Dark mode: background Night `#0E1A22`, cards `#16262F`, text Snow, secondary
text `#A9B8C4`, accents Ice text `#8FCBEA`, buttons Bright beak with
charcoal text.

Earlier palette (not chosen): Rust Orange: rust `#B34F2D`, orange
`#F2A15B`, cream `#F7F1E9`, slate `#4A4E52`, charcoal `#17181A`.

## Brand direction shortlist

Brand voice: a mix of classy and fun, never cheeky. The app is for people
who are serious about finding someone. Inspirations: Bumble (one theme
everywhere), Cash App / Spotify / Instagram (one bold, simple symbol), Waze /
Duolingo (a friendly character).

### 1. Gentoo (chosen): a complete name swap

**Name: Gentoo** (said "JEN-too"), replacing Squeeze for this option.

- **Name check:** no dating app called Gentoo turned up. But Gentoo is a
  well-known Linux operating system, and the Gentoo Foundation holds a US
  trademark for GENTOO covering software (Class 9, reg. 2966511, per
  third-party trademark databases), with a separate European holder. A
  dating app is also software, so a trademark lawyer must judge whether a
  dating app named Gentoo would conflict. Web and app store searches for
  "Gentoo" are dominated by the Linux project.
- Fallbacks if the name is blocked: keep the penguin world under another
  name (for example "Gentoo Dating" or a different penguin word), after the
  same checks.

Sketch: `docs/branding/gentoo-world.png` (source: `gentoo-world.html`).

- **Story:** gentoo penguins court by finding the perfect pebble and giving
  it to their partner, and penguins huddle together to stay warm. The app is
  named after the penguin, so the name, the mascot and the world are one
  idea, like Bumble's bee.
- **Character:** a gentoo penguin: white stripe over the eyes, orange beak
  and feet (already the brand colors), holding a pebble with a heart. Used
  as the mascot on match screens, empty screens and celebrations.
- **App icon options:** the pebble with a heart (simple, like Cash App), or
  the gentoo's face (friendly, like Duolingo). Chosen: the pebble.
- **The story (why a penguin):** "When a gentoo penguin finds the one, it
  searches the beach for the perfect pebble and offers it as a gift. If the
  pebble is accepted, the two build a nest together, and many pairs stay
  together season after season. On Gentoo, you give pebbles too, a few a
  day, to people you're truly interested in." One-liner: "Named after the
  gentoo penguin, which courts its partner with the perfect pebble." (Don't
  say "mate for life"; gentoos often, not always, stay together.) Source of
  truth: `artifacts/mobile/constants/story.ts`.
- **Tagline:** "Find your person." (decided November 2026; "Find your
  pebble." was dropped because in the app a pebble is a like you give, not
  a person.)
- **App wording:**

  | Today | Gentoo world |
  |---|---|
  | Send like | Send a pebble |
  | Likes left today | Pebbles left today |
  | It's a Match! | It's a pair! ("You and Emma both gave a pebble.") |
  | Likes tab | Pebbles |
  | Matches tab | Matches (unchanged) |
  | Levels: Spark, Flame, Blaze, Inferno, Legend | Pebble, Waddle, Huddle, Colony, Legend |
  | Watch an ad for likes | Watch a short ad for 3 more pebbles |

- **Decided:** app icon is the pebble (on deep-sea blue); the mascot is
  named **Gus**; the app uses the pebble wording above; colors are the
  Antarctic palette, light and dark mode both approved. "Huddle" and
  "Nest" were turned down for the match moment and the Matches tab.
- **Screen mockups:** `docs/branding/gentoo-screens-light.png` and
  `docs/branding/gentoo-screens-dark.png`.
- **Next step:** a design brief so an illustrator can draw the real penguin
  and icon (the sketch is rough).

### Ruled out so far

Juice box, heart-shaped orange (reads as a peach), the hug "S", holding
hands, two circles, squeezebox, Q monogram, stress-ball heart, squeeze
bottle, "squeeze in" capsule. Still open from round 2 but not chosen: the
held heart ( ♥ ), cozy knit heart, love locks.
