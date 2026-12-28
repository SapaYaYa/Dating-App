# Go-live checklist

Everything that has to happen before Finiti goes live with real users.
Check items off as they're done.

## Database and deploy

- [ ] Run `pnpm --filter @workspace/db run push` to create the new `blocks`
      and `unmatches` tables before deploying the API server.
- [ ] Test the new endpoints against a real database: `POST /blocks`,
      `POST /unmatches`, reporting (which also blocks), and the discovery list
      hiding blocked and unmatched people in both directions. These were
      only tested without a database.
- [ ] The same push also creates the likes and ads tables (`user_progress`,
      `like_allowances`, `ad_sessions`, `ad_views`, `browse_cities`).
- [ ] Never set `ADS_TEST_MODE=1` on the production server. It lets the app
      claim ad rewards without AdMob and is only for development.
- [ ] Make sure production builds never set `EXPO_PUBLIC_DEMO_MODE`. It skips
      sign-in and is only for browser previews.

## Age check (app store age signals)

- [ ] Turn on the **Declared Age Range** capability for the app's ID in the
      Apple Developer account (the app already asks for the
      `com.apple.developer.declared-age-range` entitlement in `app.json`;
      the build fails or the check returns nothing without it).
- [ ] Use a development or store build to test; Expo Go doesn't include
      the age module.
- [ ] Test every case on a real iPhone and Android phone (see the testing
      checklist), including Google's fake age signals.
- [ ] Rate the app 18+ in App Store Connect and Google Play, so the stores
      also block downloads by minors where they do that.
- [ ] Before launch, re-check the state app store laws (Texas in force;
      Utah private lawsuits only; Louisiana and Alabama reportedly 2027)
      and whether `expo-age-range` has a newer version with breaking
      changes (it's labeled alpha).
- [ ] Later: tell the server when the store says someone is under 18, so an
      existing account can be removed, not just blocked on that phone.

## Report review

- [ ] Run the database push: it adds `reviewed_at` and `outcome` to
      reports and the `report_digests` table.
- [ ] Set up a **Resend** account (resend.com, free tier is enough), verify
      the [domain] domain, and set in `functions/.env` (template:
      `functions/.env.example`): `RESEND_API_KEY`, `REPORTS_DIGEST_TO`
      (your email; several allowed, comma-separated) and optionally
      `REPORTS_DIGEST_FROM`. Without them the emails are only written to the
      Cloud Functions log.
- [ ] Reviewing a report: in the Firebase console, open it in `reports` and
      set `outcome` to `no_action` or `action_taken`. Give console access
      only to the people who review reports.
- [ ] Send yourself a test digest and a test serious report before launch.
- [x] Report reasons are the app's 8 everywhere (app, `firestore.rules`,
      `functions/src/reports.ts`). SERIOUS (24h): all except "Fake profile or
      catfish" and "Something else". Confirm that split.
- [ ] Note reports use their own 6 reasons: Rude or insulting; Sexual or
      explicit; Harassment or threats; Hate speech; Scam, spam or asking for
      money; Something else.
- [ ] Until the server has the new reasons, the app sends each report with
      the nearest old reason and starts the note with "Reason: <new
      reason>" (`SERVER_CATEGORY` in
      `artifacts/mobile/components/ReportModal.tsx`). Remove that mapping
      once the server takes the 8 reasons.
- [ ] Discover must also hide auto-hidden people once Discover comes from
      the server's real profiles (`GET /profiles` already does).
- [ ] Later: a simple review page instead of the admin addresses, and
      warn, suspend and ban actions (the outcome is only recorded today).
- [ ] Later: board and post reports on the server, in the same digest.

## Photo verification (off for launch)

- [ ] Keep `PHOTO_VERIFICATION_ENABLED` false in
      `artifacts/mobile/constants/verification.ts` until a real check
      exists; the old Get Verified screen (`app/verify.tsx`) approves
      everyone and must not be reachable.
- [ ] Later: pick an automatic face-match service, research the biometric
      privacy laws first, add it to the Privacy Policy, then turn the
      switch on.

## Push notifications

- [ ] Run the database push: it adds the `notification_settings` table.
- [ ] Sending (after matches and chat are on the server): set up Expo push
      notifications in a phone build, ask permission at a sensible moment
      (e.g. after the first match), save each phone's push token on the
      server, and send: new match and new message right away; likes
      bundled at most once a day; a reply reminder at most once a day when
      matches are waiting on you or a reply badge is close; and a level-up
      message ("You're now a <Level>!") each time someone levels up.
- [ ] Add the two new switches to `notification_settings`: "Reply
      reminders" (replaces "Slow to reply reminders") and "Level ups".
- [ ] The "Level ups" switch is saved only on the phone today
      (`artifacts/mobile/utils/notificationSettings.ts`); move it to the
      server with the other switches.
- [ ] Respect each person's switches (`notification_settings`; no row means
      all on) and quiet hours, 10pm to 8am in their time zone (hold until
      8am).
- [ ] Remove push tokens when someone signs out or deletes their account.

## Help & Support

- [ ] Replace the placeholder `SUPPORT_EMAIL` in
      `artifacts/mobile/constants/help.ts` if the final address differs,
      and make sure someone reads that inbox.
- [ ] Publish `docs/legal/HELP_PAGE.md` at [domain]/help (keep it in
      step with `constants/help.ts`) and use it as the support URL in both
      store listings.
- [ ] Re-check the help answers whenever likes, levels, ads, badges or
      cities change, and add the subscription once it exists.

## Pause and delete account

- [ ] Every new Firestore collection that holds someone's data (likes,
      matches, chats, photos in Storage, challenges, boards) must be added
      to `deleteAccount` in `functions/src/account.ts`.
- [x] Discover hides paused people (`nearbyProfiles` leaves them out).
- [ ] While someone is paused, the server refuses their new likes and likes
      back (the app already turns the hearts off), and their reply clock
      stops: chats that wait while they're paused don't count toward a
      reply badge. Matches aren't told they're away.
- [ ] Bans: when banning exists, keep a minimal ban record (not the profile)
      after the banned person deletes their account, so they can't rejoin.
- [ ] Publish the web deletion page (`docs/legal/DELETE_ACCOUNT_PAGE.md`) at
      [domain]/delete-account and set its form to email
      help@[domain].

## Replace sample data with real data

The order to build this in is in `SERVER_WORK_PLAN.md`.

These screens still run on sample data (`MOCK_*` in
`artifacts/mobile/constants/mockData.ts`):

- [ ] **Discover:** load real profiles from `GET /profiles` instead of
      sample profiles.
- [ ] **Matches and chat:** store matches and messages on the server, and
      load them in the app. All badges depend on this.
- [ ] **Likes:** load real likes.
- [ ] **Community:** not launching (boards are switched off); wire them to
      real data when they're turned on.
- [ ] **Challenges (launching, real):** build the challenges in
      `CHALLENGES_PLAN.md` on the server (see "Challenges and levels"
      below). The server already stores
      points in `user_progress`; until challenges are real, everyone on the
      server is level 1. Needs likes and messages on the server first.
- [x] **Photo minimum:** the server accepts 3-8 photos, matching sign-up and
      the Profile screen (`artifacts/mobile/constants/photos.ts`), and a new
      profile must include them. Still to test against a real database.
- [ ] **Photos:** add a photo upload service. Photos are currently saved as
      file paths on the user's phone, which no one else can open.

## Bio and interests

- [ ] Match the server's limits to the app: bio up to 150 characters and up
      to 5 interests from the list in `artifacts/mobile/constants/profileFields.ts`
      (the server currently allows longer bios and 20 free-text interests).

## Basics (profile details)

- [ ] Add the Basics fields to profiles on the server, all optional (blank
      means hidden): job, education, height, ethnicity, sexual orientation,
      body type, tattoos, piercings, looking for, intimacy, family plans,
      has kids, drinking, smoking (type and how often), working out, eating
      habits, pets, religion, political views, zodiac, personality,
      communication style, conflict style, household chores. Several allow
      more than one answer; the answer lists are `OPTS` in
      `artifacts/mobile/components/FilterModal.tsx`, shared by Filters and
      Basics.
- [ ] Make Discover filters use these fields on the server (today filters
      ask about things profiles don't have).
- [ ] Make dealbreakers work in Discover (decided, see `OPEN_ITEMS.md`).
      A regular filter is a preference: people who match it come first,
      but others can still appear lower down. A filter marked as a
      dealbreaker is a hard rule: people who don't match never appear.
      Smoking has a separate dealbreaker for each type (Marijuana,
      Cigarettes, Hookah, Vaping). Today the app saves dealbreakers in
      the filters but nothing reads them.
- [ ] Dealbreaker limit (built in the app, see `OPEN_ITEMS.md`): enforce it
      on the server too: at most 4 counted dealbreakers, smoking counting
      as one.
- [ ] Filter facts: once a year, check for newer numbers (`FILTER_FACTS.md`).
- [ ] Search meter (decided, same place): Wide open / Focused / Very
      narrow. The server works out the share of people left; the app never
      shows a count.
- [ ] Ethnicity, religion, sexual orientation and political views are
      sensitive personal data: have a lawyer review how they're asked,
      stored and shown, and add them to the Privacy Policy before launch.

## Scroll Discover, likes and prompts

- [ ] Store prompts on the server (3 per profile, question from the list,
      answer up to 150 characters) and require them when a profile is
      created. The API has no prompts field yet.
- [ ] Store likes on the server with what was liked (which photo or which
      answer) and the optional note (up to 140 characters). Today likes and
      notes aren't sent anywhere.
- [ ] Load real likes into the Likes tab, including what was liked and the
      note.
- [ ] Mutual likes: liking someone in Discover who already liked you makes a
      match right away and removes them from your Likes tab. Confirm that
      someone who already liked you can still appear in your Discover stack,
      and that liking them there makes the match instead of sending a second
      like. Liking back from the Likes tab also makes a match and, as in the
      app today, doesn't use a daily like.
- [ ] Send note reports, with their reason, to your team for review.
      Reporting a note also removes the person for the reporter, the same
      as any report (both directions, every device).
- [ ] Hide likes and notes from people the user has blocked or unmatched,
      including ones sent before the block.

## Match notes

- [ ] Store each user's match note (up to 150 characters) on the server.
      Today it's saved only on the user's phone, so no match ever sees it.
- [ ] Send a person's match note only to people they've matched with, never
      in Discover or to anyone else.
- [ ] Show real match notes in the "It's a Match!" pop-ups (Discover and
      Likes) and under New Matches, instead of the sample text.

## Discover distance

- [ ] Load Discover from `GET /profiles` and apply every filter on the server
      (distance, age, Show Me and the rest). Today filters are saved but
      never change who appears.
- [ ] Discover order (decided, see "Discover order" in `OPEN_ITEMS.md`).
      Replace closest-first (`functions/src/nearby.ts`) with a daily deck:
      dealbreakers remove people first; one shuffle a day, fixed within
      the day; people shown least this week are dealt earlier; every 5
      cards = 2 best filter fit, 1 active at the same times, 1 newer
      member, 1 wildcard; Priority and Plus "likes go first" as decided.
- [ ] Today's pick (decided, same entry): the 5th card each day, chosen by
      the pick rules (two-way fit, most filters matched, same active
      times, good reply record, each person someone's pick at most once
      a day, nobody your pick twice). Look: constellation reveal ("Tap to
      reveal") flipping into the night sky card; mock-up in
      `docs/mockups/todays-pick-reveal.png`. Later becomes "Guru's pick".
- [ ] Save each user's location and maximum distance on the server: GPS
      ("Use My Location") or a searched city/ZIP.
- [ ] Only show two people to each other when both distance limits are met:
      each is within the other's maximum distance.
- [ ] Maximum distance is 1 to 150 miles, default 25 miles. The top of the
      range is a real limit, never "Anywhere".
- [ ] Show distances in miles or kilometers based on the user's country
      (150 miles is about 240 km, 25 miles about 40 km). The server
      calculates in kilometers today; convert for display.
- [ ] Replace the sample "2 mi away" text with each card's real rounded
      distance from the server.
- [ ] Board boost only reorders people already within both distance limits;
      it never adds anyone from farther away.

## Home city and browsing another city

- [ ] Store each user's home city ("Lives in ..."): set from their phone's
      location at sign-up, changeable in profile settings at most once a
      month. Store the city's coordinates, not just its name.
- [ ] Show "Lives in City, ST" on Discover cards, full profiles and in Likes.
      City and state only, never a neighborhood or exact location.
- [ ] Browsing city: users can pick another city in Discover filters at most
      once a week. Switching back to "Use My Location" is always allowed.
- [ ] While browsing another city, Discover shows people there, with
      distances measured from that city.
- [ ] Browsing users never appear in the other city's Discover. Their likes
      still reach the person they liked and show up in that person's Likes,
      mixed in with local likes (no separate section).
- [ ] "Both distance limits met" applies to Discover only. Likes can come
      from any distance.
- [ ] Replace the fixed US city and ZIP lists with a real city search that
      covers cities worldwide and returns coordinates.

## Badges

Two reply badges (only matches see them, never anyone in Discover) and four
good badges (everyone sees them, including in Discover). Update the rules in
`artifacts/mobile/constants/replyBadge.ts` and
`artifacts/mobile/constants/greatChat.ts` to match, and calculate them on
the server.

- [ ] Record when each message is sent and by whom. Only chats where the
      other person sent the last message count toward reply badges; new
      matches with no messages don't count.
- [ ] Slow to reply (hourglass): of someone's last 10 replies (within about
      2 months, at least 5 replies to judge), 5 or more came 3+ days late.
      It clears once they reply within 3 days enough times.
- [ ] Often doesn't reply (ghost): 3 or more chats left 7+ days without a
      reply. It clears when they reply to or unmatch all of them.
- [ ] Quick replier: replied within 24 hours to at least 8 of every 10
      matches who messaged, over the last 2 weeks.
- [ ] Always replies: no match who messaged waited more than 3 days, over
      the last 2 weeks.
- [ ] Keeps it going: 3 or more chats with 30+ messages, 12+ from each
      person, each going on for 3+ different days.
- [ ] Great Chat: held Quick replier, Always replies and Keeps it going at
      the same time for 4 weeks in a row. Others then see only Great Chat.
      No ratings (the chat rating card is already gone from the app).
- [ ] Each good badge needs at least 5 chats to judge. Any reply badge hides
      all good badges until it clears.
- [ ] Pausing stops the clock: chats that wait while someone is paused
      don't count.
- [ ] Return each profile's badges from the API and show those instead of
      the sample badges. Never send reply badges with Discover profiles;
      confirm no reply badge appears anywhere in Discover.
- [ ] Send the one-time badge messages (matches waiting, got a reply badge,
      earned each good badge) from the server's numbers.
- [ ] "Waiting on you" list: **Reply** should open the chat, and the match
      should clear once a reply is actually sent. In the sample version it
      clears instantly.

## Community boards

*Not launching: `BOARDS_ENABLED` is false in
`artifacts/mobile/constants/features.ts`. Keep it off at launch; the items
below are for when boards are turned on.*

- [ ] Store boards, memberships, posts and comments on the server. They're
      sample data saved on the phone, so boards someone creates are visible
      only to them.
- [ ] Enforce the board rules on the server too (`artifacts/mobile/constants/boards.ts`):
      name and description limits, 3 boards per person, the duplicate-name
      check, and owners deleting only boards with fewer than 10 members.
- [ ] Send board and post reports to your team for review. Today a report
      only hides the board or post on the reporter's phone.
- [ ] Compute "Both in ..." tags and the Discover boost on the server,
      respecting each person's "Show my boards on Discover" setting.
- [ ] Hide blocked and unmatched people in boards on the server, not just
      on the phone.

## Ads

Rules live in `artifacts/mobile/constants/ads.ts`; the app plays ads through
`artifacts/mobile/context/AdsContext.tsx`, which shows fake ads today.

- [ ] Create the AdMob account and app, with ad units for rewarded ads and
      native ads (Discover cards and board posts).
- [ ] Add the AdMob SDK (`react-native-google-mobile-ads`). It needs a
      development or store build; it doesn't work in Expo Go or the browser.
- [ ] Replace the fake ad player and sponsored cards with real AdMob ads,
      keeping the "Sponsored" label.
- [ ] Request non-personalized ads only. Send no profile details (gender,
      Show Me, age, interests) and no location to the ad network.
- [ ] Block sensitive ad categories in AdMob: dating and personals, gambling,
      sexual content, and anything else that looks like a scam to users.
- [ ] Europe and UK: set up a consent screen (Google's consent tool works
      with AdMob) before any ad is shown.
- [ ] iPhone: no tracking means no "Allow tracking?" prompt; confirm the
      SDK is set up that way.
- [ ] Fill in Apple's privacy labels and Google Play's data safety form to
      match what the ad SDK collects.
- [ ] Check AdMob's current rules on rewarded ads, including playing 2 ads
      back to back for the city skip.
- [x] Server: own each person's daily likes (5, or 6 at level 5+, plus
      extras), reset at midnight in their time zone, and check every like
      against it (`GET /likes/allowance`, `POST /likes/spend`).
- [x] Server: receive AdMob's signed "ad finished" message at
      `/api/ads/admob-callback`, check the signature, count each message
      once, and only then grant the reward.
- [x] Server: enforce the limits (3 extra-likes ads and 5 undo ads a day;
      1 city skip a week) and move the browsing city and its weekly lock to
      the server (`/browse-city`).
- [ ] In AdMob, set the server-side verification URL to
      `https://<api domain>/api/ads/admob-callback` for each rewarded ad unit,
      and have the app pass the signed-in user's ID as `user_id` and the
      server's ad session ID as `custom_data`.
- [ ] Test those three against the production database with real AdMob
      messages. They were tested on a local database with test signatures.
- [x] Time zones: decided to ignore it. Changing the phone's time zone gains
      at most about one extra day of likes and ad rewards, once.
- [ ] Test the full flow on a real phone with AdMob's test ads before
      switching to real ones.
- [ ] Later: an ad-free paid subscription that removes sponsored cards and
      posts (decide what it does for rewarded ads).

## Challenges and levels

- [ ] Build the challenges in `CHALLENGES_PLAN.md` on the server, checked
      automatically from real likes, messages and profile data. The app no
      longer has a "Mark complete" button and already lists the planned
      challenges, but their progress is sample data except the milestones
      the phone can check itself (profile, prompts, photos, Safety opened).
- [ ] Change levels from 500 points each to 250 / 750 / 1,300 / 2,000
      (level 5 is the top) on the server (`lib/rewards.ts`). The app already
      uses these steps (`artifacts/mobile/constants/challenges.ts`); free
      undo stays at level 4 and the 6th like and Priority at 5.
- [ ] Save completed challenges and XP on the server; today they're saved
      only on the phone.
- [ ] Weekly challenges reset Monday at local midnight (the screen says
      Wednesday today).
- [ ] Priority boost in Discover (server): among profiles that fit the
      viewer's filters, put level-5 people earlier, at most 1 in every 4
      cards; never widen anyone's filters; no "Priority" tag on other
      people's cards.
- [ ] After launch, compare real time-to-Priority with the plan's estimate
      (about 13 weeks for an active user) and adjust points if needed.

## Finiti brand

- [ ] Trademark: have a lawyer run a clearance search for "Finiti" for a
      dating app (our own USPTO check found only FINITI for supplements;
      check the Infiniti car brand sound-alike), then file an intent-to-use
      application.
- [ ] Choose the domain and set `SITE_DOMAIN` in
      `artifacts/mobile/constants/legal.ts` (it's the placeholder "[domain]"
      today, which the Help screen shows and the legal links use).
- [ ] Have the new logo (the ribbon) redrawn as a clean vector by a
      professional, then replace the logo images with it. Guru, the mascot,
      still needs an illustrator.
- [ ] Android 12 and newer show the splash image inside a circle on the
      navy background; check on a real Android phone that the ribbon and
      "finiti" aren't cut off, and that the app icon looks right in every
      icon shape. When the vector redraw is done, regenerate `icon.png`,
      `adaptive-icon.png` and `splash-icon.png` in
      `artifacts/mobile/assets/images/` from it.
- [ ] Have the lawyer also clear the logo, not just the name.
- [ ] Set the app's slug, bundle ID / package name and URL scheme before the
      first store build (`artifacts/mobile/app.json` still says "mobile");
      the permanent ID is pinned in `OPEN_ITEMS.md`.
- [ ] App Store and Google Play listings (`docs/STORE_LISTING.md`) and
      screenshots in the Finiti look and wording.

## Terms acceptance

- [ ] Save proof that each person agreed to the Terms: the version (effective
      date) and the time they ticked the box at sign-up, stored on the
      server with their account. Courts and subscription laws can ask for it.
- [ ] When the Terms or Privacy Policy change in an important way, ask people
      to accept the new version in the app (and save that too).

## On hold

- [ ] **Music (theme song or top artists):** on hold. Spotify limits new
      apps to a few test users and no longer gives song previews; Apple's
      free iTunes Search API has previews but its terms say they're for
      promoting songs in Apple's store, which needs a legal review. Revisit
      when there's legal help.
- [ ] **Instagram:** not planned for now.

## Quality

- [ ] Add automated tests. The project has none; at minimum cover the two
      badge rules and the API routes.
- [ ] Fix the type error in `artifacts/mockup-sandbox`
      that makes the workspace-wide `pnpm run typecheck` fail.
- [ ] Test the app on real iOS and Android devices, not only the browser
      preview.

## Release

- [ ] **Before the first store build:** set the permanent app ID (pinned in
      `OPEN_ITEMS.md`, Brand) as `ios.bundleIdentifier` and
      `android.package` in `artifacts/mobile/app.json`, and rename `slug`
      and `scheme` from "mobile". The ID can never change once a build is
      uploaded.

- [ ] Review and merge pull request #1 into `main`.
- [ ] Firebase production setup: Blaze plan, Email/Password sign-in on,
      `firestore.rules`, `firestore.indexes.json` and the functions deployed
      (`firebase deploy --only firestore,functions`), `functions/.env` set,
      and the app's `EXPO_PUBLIC_FIREBASE_*` values in the EAS build.
