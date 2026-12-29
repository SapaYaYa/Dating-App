# Open items

Everything still to hash out, from the full review in November 2026. We work
through these one at a time; check an item off when it's decided (and note
the decision), and move build work to `GO_LIVE_CHECKLIST.md` once it's
agreed.

## 1. Decisions that block launch

- [x] **NEW NAME (decided December 2026): Finiti** (from *affinity* +
      *infinity*: attraction that lasts; say "fin-EE-tee"). Trademark-clean
      for dating in our USPTO and app store checks. Before committing money:
      a lawyer's clearance search (including the Infiniti car brand
      sound-alike), then domains and social handles, then the trade name
      filing for For Happiness LLC. Launch US-only. The rebrand wording is
      built into the app and docs (approved text in `FINITI_WORDING.md`).
  - [x] The like (decided): a plain **"like"** ("Send a like", "5 likes a
        day"), replacing "pebble" everywhere, along with level names,
        challenge names, the welcome cards and the story (all approved and
        built; match pop-up says "It's a match!").
  - [x] Level names (decided for now; may revisit): **Listener →
        Confidant → Companion → Partner → Soulmate** (levels 1–5, same
        points and perks as `CHALLENGES_PLAN.md`). Ranks describe what kind
        of partner you are, never how many people want you.
  - [x] Tagline (decided December 28, 2026): **"Love, on your terms."**,
        replacing "Find your person.", which can still be used as a
        supporting line in posts and captions. ("Finite likes. Infinite
        possibilities." was considered and passed on.)
- [ ] **REBRAND (December 2026): "Gentoo" is out** (the
      trademark search ruled it out) and **the penguin theme is dropped**.
      The app, legal drafts, help page and store text now say Finiti and
      likes. Still open: the logo, colors, app icon and Guru's look (the
      app shows placeholder ∞ and heart art), and the domain (shown as
      "[domain]" until chosen). Older entries below keep their original
      Gentoo wording as a record.
  - **Mascot (decided): "Guru"**, a play on "love guru". What it looks like
    is still open. Avoid "The Love Guru" itself (a 2008 film title).
  - **Guru will be the AI-powered matchmaker** (back burner: not designed
    or built yet).
  - **Finalists (December 2026): Finiti, Phero, Kova, Lyra.** After USPTO
    (official database) and app store checks: Phero clean (PHERO is perfume;
    Pheramor dating app shut down, not registered); Finiti clean for dating
    (FINITI is supplements; AFINITI is call-center software; a lawyer
    should check the Infiniti sound-alike); Kova mostly clean (KOVA apps are
    productivity and telehealth; KOPA is health social networking); Lyra
    depends on whether "Dating App - LYRA" (Google Play, no updates since
    2021) is abandoned. Next: lawyer clearance search on the pick, then
    domains and handles; launch US-only.
  - **Name possibles, in rank order:** Yours, Ara, Ito, Doki, Cygnus,
    Aquila, Chameleon (Chamaeleon constellation), Ren, Cara, Lyra,
    Kova, Dipple, Afyn, Finiti, Sero, Phero.
    Checks so far (December 2026): Ara and Ito are each already used by an
    AI dating service (Ara Inc., withara.com; ito, meetito.com); Lyra has
    no US dating trademark but an older dating app and Lyra Health's marks
    to weigh; Altair (not on the list yet) came back clear for dating, with
    Siemens' ALTAIR software marks to check with a lawyer; Vega was too
    crowded. Ruled out: Giddy, Mojo, love-letter
    names (too on the nose) and matchmaker names (boring).
  - Then: check the shortlist (trademarks, app stores), pick the name,
    replace the pebble theme (the like, level names, story, logo, colors),
    and update the admin checklist.

- [x] *(Superseded by Finiti, December 2026.)* **Name (decided):** the brand is **Gentoo Dating**, "Gentoo" for
      short, run by **For Happiness LLC** under a DBA. No lawyer. Our own
      search found no dating app named Gentoo; the Gentoo Foundation's US
      software trademark (GENTOO, reg. 2966511) is the known risk.
  - [ ] Register the DBA "Gentoo Dating" (and "Gentoo" if used publicly) for
        For Happiness LLC in its state, plus county if required.
  - [ ] Optional: file a USPTO trademark for GENTOO DATING ourselves
        ($350 per class; dating services class 45, app class 9).
  - [ ] Search the USPTO database (tmsearch.uspto.gov) for live GENTOO marks.
  - [ ] Check domains and social handles for Gentoo Dating.
  - [ ] Apple and Google developer accounts in the LLC's name (Apple needs a
        D-U-N-S number for an organization account).
  - [ ] Add the DBA to the LLC's bank account.
  - [x] State online-dating safety laws: decided **no criminal background
        checks**; the statement and 8 safety tips are built into sign-up
        (step 7, must be acknowledged) and Profile > Privacy & Safety.
  - Paperwork items (trade name filing, accounts, legal documents) now live
    in `ADMIN_CHECKLIST.md`.
- [ ] **Legal and safety basics:**
  - [x] Terms of Service, Privacy Policy and Community Guidelines drafted
        in `docs/legal/` (no lawyer, by choice).
  - [x] Disputes (decided): **courts, no arbitration.** Georgia law,
        Fulton County courts, small claims allowed, 60-day talk-first
        period. Revisit with a lawyer once there's real revenue (e.g. when
        the subscription launches); adding arbitration later needs users to
        accept the updated Terms.
  - [x] Sign-up: "I agree to the Terms of Service and Privacy Policy"
        checkbox built (last step, required to create an account); the
        documents are also linked under Profile > Privacy & Safety.
  - [x] Delete account from inside the app (Apple requires it): built under
        Profile > Pause or delete account, with a pause option and an
        optional "Why are you leaving?" question. Web deletion page text is
        in `docs/legal/DELETE_ACCOUNT_PAGE.md` (a form that emails us; we
        delete by hand within 30 days).
  - [x] "Privacy & Safety" on Profile now shows the safety tips and how to
        report and block.
  - [x] "Help & Support" (decided: option C): an in-app help screen with
        13 common questions and a Contact us email button, plus the same
        text for gentoodating.com/help (`docs/legal/HELP_PAGE.md`), which
        doubles as the stores' support URL.
  - [x] Age (decided: option B): the birthday check at sign-up, plus the
        App Store's and Google Play's age signals (`expo-age-range`). If the
        store says someone is under 18, the app shows an adults-only screen
        instead. No answer from the store falls back to the birthday. Needs
        a real phone to test.
  - [x] Report review (decided): a daily email of open reports to you;
        serious reports reviewed within 24 hours, the rest within 3 days;
        anyone reported by 3 different people is hidden from Discover until
        reviewed. Serious reports (now including Underage, and Scam or asking
        for money) are also emailed instantly. Still open: warn, suspend and
        ban actions, and a review page (today you mark reports reviewed with
        an admin address).
  - [x] Photo verification (decided: option C): turned off for launch, so
        no Verified badge, Get Verified card or "Verified only" filter
        (`PHOTO_VERIFICATION_ENABLED` in `constants/verification.ts`).
        Later, once there's revenue: an automatic face match (Amazon
        Rekognition, AWS Face Liveness or Persona), after researching the
        biometric privacy laws (Illinois, Texas, Washington) and costs.
- [x] **Challenges (decided):** the full plan is in `CHALLENGES_PLAN.md`:
      4 daily, 3 weekly (reset Monday) and 6 one-time challenges, all
      checked automatically; levels at 250 / 750 / 1,300 / 2,000 points, so
      Priority takes an active user about 3 months. Building it needs
      likes and chat on the server first.
  - [ ] Later: **Event Goer** challenge, once community events exist.
- [x] **Free vs. paid (decided):** launch **free with ads**; add a
      subscription a few months after launch, designed using real usage.
  - [ ] Later: the subscription's price and perks. Ideas so far: no ads, a
        few more likes a day, free undo at any level, see who liked you
        first, browse another city more often. Never sell levels or
        Priority (that would undercut challenges).

## 2. Product questions

- [x] Level 3 name (decided): keep **"Huddle"**. "Pair" would clash with
      the "It's a pair!" match pop-up.
- [x] Priority (level 5) (decided): **shown to more people.** Among people
      whose filters they fit, Priority profiles come up a bit earlier in
      Discover, capped at 1 in 4 cards; never shown to anyone outside
      their filters. The label stays private (only they see it). Not
      buildable until Discover uses the server's real profiles.
- [x] Community boards and events (decided): **launch without boards.**
      Add them once enough people use Finiti in a city. Events come later
      still (with the Event Goer challenge).
- [x] Push notifications (decided):
  - New match and new message: on, sent right away.
  - New likes: on, bundled at most once a day ("3 people liked you").
  - Slow to reply warning: on, at most once a day, before the badge would
    appear.
  - Badge or level earned, and daily likes refreshed: no notification
    (shown in the app).
  - Quiet hours 10pm to 8am in the person's time zone; anything due then
    waits until 8am.
  - Settings: one switch per type instead of the single Notifications
    switch.
  - Sending needs the server (matches and chat on the server first) and a
    phone build with Expo push notifications.
- [x] Time zone loophole (decided): **ignore it.** Switching the phone to a
      time zone where it's already tomorrow gets tomorrow's likes early,
      but time zones span only about 26 hours and each date's allowance can
      be used once, so the most anyone gains is about one extra day of
      likes and ad rewards, once. Not worth extra code or annoying
      travelers.
- [x] Onboarding (decided; reworded for Finiti in December 2026: "Why
      Finiti?", likes, "It's a match"); originally a short welcome from Gus, four cards shown
      once right after sign-up, with Skip:
      0. "Why a penguin?" and the penguin story (added November 2026).
      1. "Pebbles are how you like someone. You get 5 a day, so make each
         one count."
      2. "Give a pebble back and it's a pair. Then you can chat."
      3. "Reply, and you'll rise. Good conversations earn badges, levels and
         perks."
- [x] Filters vs dealbreakers (decided, December 2026): a **regular
      filter is a preference**: people who match it come first, but others
      can still appear lower down. A **dealbreaker is a hard rule**: people
      who don't match never appear. Smoking keeps a separate dealbreaker
      for each type (Marijuana, Cigarettes, Hookah, Vaping). Build work is
      in `GO_LIVE_CHECKLIST.md` (Basics section).
- [x] Dealbreaker limit (decided, December 2026): filters stay unlimited,
      but each person can mark **at most 4 dealbreakers** from the counted
      list, so nobody filters everyone away.
  - Never count: Show me, sexual orientation, age, distance, ethnicity,
    religion, has kids, family plans.
  - Count: everything else, including politics, relationship goal,
    smoking and diet. Smoking counts as **one**, however many of its four
    types (marijuana, cigarettes, hookah, vaping) are marked.
  - At the limit, a "Pick your top 4" pop-up offers to swap one out or
    keep the new one as a preference.
  - Built in the app, December 2026; the server still has to enforce it.
- [x] Search meter (decided, December 2026): instead of a live count, the
      filter screen shows **Wide open → Focused → Very narrow**, based on
      the share of people the filters leave, not a number of people.
- [x] Filter facts (decided and built in the app, December 2026): a short,
      friendly US statistic when someone picks something rare, for men and
      women, with one tap to loosen and one to keep. Rules, numbers and
      sources are in `FILTER_FACTS.md`.
- [x] Discover order (decided, December 2026): **a daily deck
      that deals everyone a fair turn.** Today the server sorts nearby
      people closest first and sends the 100 nearest
      (`functions/src/nearby.ts`), so everyone in an area sees the same
      few people first; nothing is random. Decided instead (build work
      in `GO_LIVE_CHECKLIST.md`, Discover distance section):
  1. Dealbreakers remove people first (decided above).
  2. One shuffle a day, fixed within the day: reopening the app doesn't
     reshuffle, so nobody can re-roll for new people; tomorrow is a fresh
     order.
  3. Fair turns: people shown the least this week are dealt earlier, so
     attention spreads beyond the most popular or closest profiles.
  4. A pattern in every 5 cards: 2 who match the most of your regular
     filters, 1 active at the same times of day as you, 1 newer member,
     1 wildcard (anyone who passes your dealbreakers). Priority (level 5,
     at most 1 in 4 cards) and finiti Plus "your likes go first" still
     apply as decided.
  5. **Today's pick:** one special card a day, refreshed every 24 hours
     (like Hinge's "Most Compatible").
     **Look (approved, December 2026; mock-up in
     `docs/mockups/todays-pick-reveal.png`):**
     - It's the **5th card** in Discover, not the first.
     - **Constellation reveal:** it arrives face down as a Night Navy card
       with stars forming the finiti infinity (traced from the logo, so
       it is lopsided like the logo: smaller left loop, bigger right loop), "✦ once a day ✦",
       "Today's pick" and a **Tap to reveal** button.
     - Tapping flips it into the **night sky card**: the whole card turns
       Night Navy with stars, the photo gets a periwinkle glow, and
       "✦ Today's pick" sits above the name. Like, pass and the profile
       work as on any card.
     - No reasons and no countdown on the card.
     Rules until Guru exists,
     among people who pass your dealbreakers and haven't been shown to
     you yet:
     - Two-way fit: they fit your filters and you fit theirs.
     - Most of your regular filters matched, then most of theirs.
     - Both active recently, at similar times of day.
     - A good reply record (good badges, no slow-reply badges).
     - Fairness: each person is someone's pick at most once a day, and
       nobody is your pick twice.
     **Later, Today's pick becomes Guru's job** ("Guru's pick"): Guru,
     the AI matchmaker, learns from who you like and pass, profile
     answers and how your chats go, and picks from there. Building the
     simple rules first gives Guru a place in the app to take over; the
     card keeps the same look, with "Guru's pick" in place of
     "Today's pick".
- [ ] Later (idea, December 2026; not for now): **a short note on profile
      answers.** People read answers differently ("Christian", "Drinks
      socially", "Open to children"), so let people add a few words of
      their own under an answer in their profile's Basics, e.g.
      "Christian, but not strict" or "Socially means a glass of wine at
      dinner." Shown on the profile under that answer. Filters keep using
      the chosen option only; the note never changes who matches.
      To decide before building:
  - Which answers get a note: all of them, or the ones most often read
    differently (religion, politics, drinking, smoking, intimacy, family
    plans, looking for).
  - Length limit (e.g. 80 characters) and how many notes a profile can
    show.
  - Checking notes for contact details and abuse, like prompts and bios.
  - Mock-up (now vs suggested) to approve first.

- [ ] Later: **interview 10 to 15 single Atlanta men** about why they skip
      dating apps and singles events. Questions are ready in
      `docs/MEN_INTERVIEW_QUESTIONS.md`.

## 3. Server work (in this order)

The full plan, with what each step includes and when it's done, is in
`SERVER_WORK_PLAN.md`. Photos and profile details now come first: nobody
can see anyone's photos today, and likes can be sent on prompt answers.
Its technical decisions (photo storage, city search, real-time chat,
hosting and the rest) are left for the technical person who builds it.

- [ ] 1. Profile essentials: photo uploads, prompts, match note, home city,
      location and maximum distance.
- [ ] 2. Discover from real profiles, every filter and both distance limits.
- [ ] 3. Likes (what they were for, the note) and the Likes tab.
- [ ] 4. Matches and chat, with real-time messages.
- [ ] 5. Badges: Slow to reply and Great Chat.
- [ ] 6. Challenges, levels and the Priority boost (`CHALLENGES_PLAN.md`).
- [ ] 7. Push notifications.
- [ ] 8. Safety follow-ups: warn, suspend and ban; ban records; under-18
      signals on the server.
- [ ] 9. Production setup and automated tests.

## 4. Ads

- [ ] AdMob account, the SDK in a phone build, the Europe consent screen,
      and the server's "ad finished" address set in AdMob.
- [ ] Make sure the ad test mode is never on in production.

## 5. Brand

- [ ] Hire the illustrator with `ILLUSTRATOR_BRIEF.md`; full ownership of
      the art. Meanwhile, refine the app icon and logo.
- [ ] **PINNED: the app's permanent ID** (discuss with the technical
      person). Must be decided before the first build goes to either store;
      it can never change after that.
  - Options: `com.forhappiness.finiti` (recommended: tied to the company,
    which won't change, and fits future apps) or one based on the Finiti
    domain once chosen (best only if we own it).
  - It sets the iPhone bundle ID and the Android package name (use the same
    one for both), and shows in the Google Play web address.
  - Set up with it: the Apple App ID and its capabilities (Declared Age
    Range, push notifications), push notification keys, AdMob, Google Play
    Age Signals, sign-in (Clerk) redirects, and app links from
    the Finiti website.
  - Also rename the app's `slug` and `scheme` from "mobile" (link name
    `finiti://`); those can change later but should be fixed first.
- [x] *(Replaced by "Why Finiti?", December 2026.)* The penguin story (decided): "Why a penguin?" in the welcome, a "Why
      Gentoo?" link on the sign-in screen, a Help question, and the store
      listings and website. Text in `constants/story.ts`.
- [ ] App Store and Google Play listings: descriptions drafted in
      `STORE_LISTING.md`; screenshots still to make from a phone build.
- [x] *(Replaced by "Love, on your terms.", December 2026.)* Tagline
      (decided): **"Find your person."** ("Find your pebble."
      was dropped: in the app a pebble is a like you give, not a person.)

## 6. Housekeeping

- [ ] Test on a real iPhone and Android phone (only the browser preview so
      far).
- [ ] Review and merge PR #1 into main.
- [ ] Add automated tests (server tests so far were one-off scripts).
- [ ] Production setup: Firebase project (Blaze plan), deploy rules, indexes and functions.
- [ ] Small leftovers: the preview's daily likes never reset; music is on
      hold; Instagram is dropped.
