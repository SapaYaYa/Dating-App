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
      the [domain] domain, and set on the server:
      `RESEND_API_KEY`, `REPORTS_DIGEST_TO` (your email; several allowed,
      comma-separated) and optionally `REPORTS_DIGEST_FROM` (default
      "Finiti Reports <reports@[domain]>"). Without
      `REPORTS_DIGEST_TO` the daily email is off; without the key it's only
      written to the server log.
- [ ] Set `ADMIN_TOKEN` to a long random secret (24+ characters) to turn on
      the admin addresses; keep it private.
- [ ] Send yourself a test digest and a test serious report before launch.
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
      bundled at most once a day; Slow to reply reminder at most once a day
      before the badge would appear.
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

- [ ] Run the database push before deploying: it adds the `paused` column
      to profiles and the `account_deletions` table.
- [ ] The production server needs `CLERK_SECRET_KEY` so deleting an account
      can also remove the sign-in account.
- [ ] Every new server table that holds someone's data (likes, matches,
      chats, prompts, photos in storage, challenges, boards) must be added
      to `DELETE /profiles/me` in `artifacts/api-server/src/routes/account.ts`.
- [ ] Discover must also hide paused people once Discover comes from the
      server's real profiles (`GET /profiles` already does).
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
      load them in the app. Both badges depend on this.
- [ ] **Likes:** load real likes.
- [ ] **Community:** not launching (boards are switched off); wire them to
      real data when they're turned on.
- [ ] **Challenges (launching, real):** build the challenges in
      `CHALLENGES_PLAN.md` on the server and remove the "Mark Complete"
      button (see "Challenges and levels" below). The server already stores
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

## Scroll Discover, likes and prompts

- [ ] Store prompts on the server (3 per profile, question from the list,
      answer up to 150 characters) and require them when a profile is
      created. The API has no prompts field yet.
- [ ] Store likes on the server with what was liked (which photo or which
      answer) and the optional note (up to 140 characters). Today likes and
      notes aren't sent anywhere.
- [ ] Load real likes into the Likes tab, including what was liked and the
      note.
- [ ] Send note reports, with their reason, to your team for review; keep
      the reported like hidden for the reporter on every device.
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

## Slow to reply badge

- [ ] Track unanswered matches on the server: the other person's last
      message is 3+ days old with no reply, and no unmatch, block or report.
- [ ] Calculate the badge on the server using the rule in
      `artifacts/mobile/constants/replyBadge.ts` (last 2 weeks, 5+ unanswered
      and over 60%, warning at 3).
- [ ] Return each profile's badges from the API, and show those in the app
      instead of the sample badges.
- [ ] Send the warning and "you've earned the badge" messages based on the
      server's numbers (and decide whether they should also be push
      notifications).
- [ ] "Waiting on you" list: **Reply** should open the chat, and the match
      should clear once a reply is actually sent. In the sample version it
      clears instantly.

## Great Chat badge

- [ ] Store chat ratings (Great / Okay / Not great) on the server. They're
      currently saved only on the phone. Individual ratings must never be
      shown to the person who was rated.
- [ ] Track what the rule needs on the server: timely reply rate, conversations
      with 10+ messages and 4+ from each side, and each person's share of
      messages.
- [ ] Calculate the badge on the server using the rule in
      `artifacts/mobile/constants/greatChat.ts` (activity over 2 weeks,
      ratings over 30 days).
- [ ] Record when each reply is sent, so the server can tell timely replies
      (within 24 hours) from late ones. Only timely replies count toward
      Great Chat's reply rate; late replies still clear Slow to reply.
- [ ] Send the "you've earned Great Chat" message based on the server's
      numbers.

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
      automatically from real likes, messages and profile data; remove
      the "Mark Complete" button and the placeholder challenges.
- [ ] Change levels from 500 points each to 250 / 750 / 1,300 / 2,000
      (level 5 is the top) in both the server (`lib/rewards.ts`) and the
      app; free undo stays at level 4 and the 6th like and Priority at 5.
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
- [ ] Replace the placeholder art (∞ heart, hearts, heart badge) with the
      final logo, app icon and Guru, the mascot, from an illustrator. Today's
      art is drawn in code in `artifacts/mobile/components/BrandArt.tsx`.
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
- [ ] Set production environment variables: Clerk keys, `DATABASE_URL`,
      and the API domain.
