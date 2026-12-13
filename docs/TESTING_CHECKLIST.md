# Testing checklist

Everything to test in Finiti, kept up to date as features are added or
changed. Check items off as you test them, and un-check them when the feature
changes.

- **Part 1** can be tested now, before the server is connected: in the
  browser preview (demo mode, sample data) or on a phone with Expo Go.
- **Part 2** needs the server and a database.
- **Part 3** is for every release.

**Tips:** the preview remembers what you do in your browser. Open it in a
private/incognito window to start fresh. To test kilometers, set your phone
(or browser) region to a country like France or Canada.

---

## Part 1: Without the server (sample data)

### Sign-up and sign-in (real app only, needs your Clerk key; not in the preview)
- [ ] Register: name (max 50 characters), birthday, gender, Show Me, email,
      password, bio, prompts, photos (6 steps).
- [ ] Prompts step: pick 3 different prompts and answer each (max 150
      characters); Continue stays disabled until all 3 are answered; Change
      swaps a prompt.
- [ ] Under 18 can't continue; exactly 18 today can.
- [ ] Photos: exactly 3 required at sign-up; Continue stays disabled until
      all 3 are added, and the hint counts how many are left.
- [ ] Email verification code: correct code, wrong code, resend.
- [ ] Sign in with email and password; wrong password message. No Spotify or
      Instagram sign-in buttons.
- [ ] Second-factor email code at sign-in, if prompted.
- [ ] Reset password flow.
- [ ] Sign out returns to the login screen.

### Finiti look (name, colors, art)
- [ ] The app is called Finiti everywhere: Discover header ("finiti" with the
      ∞ badge), sign-in screen ("finiti", "Find your person.", "Why
      Finiti?"), and the app name on a phone.
- [ ] Light mode: snow-white background, orange buttons with white text,
      deep-sea blue logo and active tab.
- [ ] Dark mode (phone set to dark): night-blue background, bright orange
      buttons with dark text, ice-blue logo and active tab; all text
      readable.
- [ ] Placeholder art until Guru is designed: an ∞ with a heart (welcome,
      empty Discover, empty Likes tab, "Why Finiti?"), two hearts (match
      pop-ups), a heart on a round badge (like buttons), a heart outline
      (Likes tab icon). All readable in light and dark mode.
- [ ] Nowhere says Gentoo, pebble, Gus or penguin. Likes are "likes", the
      tab is "Likes", and a match shows "It's a match!".

### Dating safety notice
- [ ] Profile > Privacy & Safety opens "Dating safely on Finiti": the
      statement "Finiti does not conduct criminal background screenings of
      its members.", 8 numbered safety tips (the first: "There is no
      substitute for acting with caution..."), and how to report and block.
      Back returns to Profile. Readable in light and dark mode.
- [ ] Sign-up (real app only, needs Clerk): step 7 of 7, "Dating safely",
      shows the same statement and tips, then two checkboxes: "I
      understand..." and "I agree to the Terms of Service and Privacy
      Policy, including the Community Guidelines". Create Account stays
      disabled until both are ticked. Tapping a document name opens it in a
      browser without ticking the box.
- [ ] Privacy & Safety has a Legal section; Terms of Service, Privacy Policy
      and Community Guidelines each open in a browser (pages must be
      published first).

### Age check (app store age signals)
- [ ] Browser preview and demo: the age check is skipped; the app opens as
      before.
- [ ] Real phone build only (needs a development or store build; Expo Go
      can't do it). On opening, the app asks the store for the person's age
      range; on iPhone (iOS 26+) the system may ask the person to share it.
- [ ] Store says under 18 (or Android "supervised" child account): the
      "Finiti is for adults only" screen shows instead of the app, naming
      Apple or Google Play, and nothing else can be reached.
- [ ] Store says 18+: the app opens normally.
- [ ] No answer (person declines to share, region not covered yet, iOS
      older than 26, or the store takes over 10 seconds): the app opens
      normally and the sign-up birthday check (18+) still applies.
- [ ] Android: test each case with Google's fake age signals
      (FakeAgeSignalsManager), since real test accounts may not get a
      signal. iPhone: test with Apple's sandbox or a test account set to
      each age range.

### Welcome cards
- [ ] The first time the app opens after sign-up (and the first time the
      preview opens), the welcome covers the screen: 4 cards with art, dots
      for which card you're on, Next, and Skip (top right; not on the last
      card). Readable in light and dark mode.
- [ ] Card 1 "Why Finiti?" / "Finiti comes from affinity, the natural pull
      between two people, and infinity, forever. It's attraction that's
      meant to last." (∞ heart); card 2 "Likes are how you show interest" /
      "You get 5 a day, so make each one count." (a heart); card 3 "Like
      them back and it's a match" / "Then you can chat." (two hearts); card
      4 "Reply, and you'll rise" with "Start exploring" (∞ heart).
- [ ] Sign-in screen (real app only): a "Why Finiti?" link under "Find your
      person." opens the "Why Finiti?" screen (∞ heart and the story); Back
      returns to sign-in.
- [ ] Start exploring or Skip closes it, and it never shows again on that
      phone, even after reloading.
- [ ] Badge messages (Slow to reply warning, Great Chat) wait until the
      welcome is closed, then show as before.
- [ ] Deleting the account clears it, so a new account on the same phone
      sees it again.

### Notification settings
- [ ] Profile > Account > Notifications opens a screen (no longer a single
      switch) with four switches, all on at first: New matches, Messages,
      Likes (at most once a day), Slow to reply reminders (at most once a
      day). Readable in light and dark mode.
- [ ] Turning switches off sticks after leaving and coming back, and after
      reloading.
- [ ] The quiet hours note (10pm to 8am) and the "use your phone's
      settings to turn off all notifications" line show.
- [ ] No notifications are sent yet; sending comes with the server's
      matches and chat.

### Help & Support
- [ ] Profile > Account > Help & Support opens the help screen with 6
      sections (About Finiti, Likes and matches, Your profile, Levels,
      points and challenges, Safety, Your account). "Why is it called
      Finiti?" shows the Finiti story (affinity + infinity). Back returns to Profile. Readable
      in light and dark mode.
- [ ] Tapping a question shows its answer; tapping another closes the first.
- [ ] Answers match the app's real numbers (5 likes a day, 6 at level 5;
      3 per ad, up to 3 ads a day; free undo from level 4; home city every
      30 days).
- [ ] Contact us opens the phone's mail app to help@[domain] with
      the subject "Finiti help" and the app version at the bottom (phones
      only; the browser preview may not open mail).
- [ ] The app version shows under Contact us.

### Pause or delete account
- [ ] Profile > Account has "Pause or delete account"; it opens a screen
      with two cards, Pause my account and Delete my account. Back returns
      to Profile. Readable in light and dark mode.
- [ ] Pause my account: the card changes to "Your account is paused" with
      an Unpause button; the Profile row shows "Paused"; a "Your account is
      paused" banner shows on Profile and Discover. You can still browse
      Discover while paused.
- [ ] The banner's Unpause button (or the one on the screen) unpauses and
      the banner disappears. Paused stays paused after reloading.
- [ ] Delete my account opens "Why are you leaving?" with 6 optional
      choices; tapping a picked one un-picks it. Choosing "I'm taking a
      break" shows "Pause instead", which goes back to the pause card.
- [ ] The subscription note ("Deleting your account doesn't cancel a
      subscription") and Manage subscription link show; the link opens the
      App Store (iPhone) or Google Play (Android) subscriptions page.
- [ ] Continue asks "Delete your account for good?" with Delete my account
      and Keep my account. Keep my account returns to Profile.
- [ ] Demo: Delete my account wipes everything saved on the device and
      starts over with the demo profile.

### Discover (scroll)
- [ ] One person at a time as a scrolling profile: first photo with name and
      age, then the basics card, then answers and photos alternating.
- [ ] Basics card: Great Chat and "Both in ..." tags (no Verified tag while
      photo verification is off); Lives in,
      distance, job, bio and interests. No song, Spotify or Instagram
      anywhere (music is on hold).
- [ ] Every photo and every answer has a heart (like) button; there's no
      swiping.
- [ ] A like button opens the like panel showing that photo or answer,
      with an optional note (140 characters, counter), "Send [name] a like"
      and "N likes left today". With a note it says "Send like with note".
      Cancel sends nothing.
- [ ] Sending a like moves to the next person, starting at the top, with a
      "Like sent to ..." message; the likes counter in the header goes
      down.
- [ ] At 0 likes: the blue "Out of likes" bar shows with a "+3 likes"
      button, and the panel shows "Watch an ad for 3 more likes" instead of
      Send. After 3 ads in a day, both say to complete a challenge instead.
- [ ] X passes to the next person; nothing in the profile is hidden behind
      it for long (you can scroll past it).
- [ ] On a match, the pop-up shows two hearts, "It's a match!" and "You and
      [name] liked each other."; "Say hi to [name]" and "Keep looking" both
      work.
- [ ] Undo (the arrow next to X) brings back the last passed person: free at
      level 4+, and below level 4 it's marked "AD" and plays an ad first
      (5 a day, then it disappears).
- [ ] Blocked and unmatched people never appear.

### Discover filters and distance
- [ ] Maximum distance runs 1-150 mi, default 25 mi. 150 shows "150 mi",
      never "Anywhere".
- [ ] With a kilometer region: 1-240 km, default 40 km; cards say "~3 km away".
- [ ] Lowering the distance hides people farther away; raising it brings
      them back.
- [ ] Age, interests and "verified only" filters hide people who don't match.
- [ ] Nobody left in range: the ∞ heart with "Guru is out looking", "No one new
      within 25 mi right now", and a Widen distance button that opens the
      filters.
- [ ] At the maximum distance, it says "Check back soon" with no button.
- [ ] Filter count badge shows on the filter button when filters are active.
- [ ] Reset all restores the defaults.
- [ ] "Use My Location" asks for permission and shows your city (phone only).

### Browsing another city and home city
- [ ] Pick New York in filters: deck switches to New York people, and
      "Browsing New York, NY" shows at the top. Distances are from New York.
- [ ] Clearing the city or using your location returns to your local deck.
- [ ] A picked city that isn't your home city shows "Tap ✕ to go back to
      your area."
- [ ] "Use My Location" with location denied or unavailable (always the case
      in the preview) turns on anyway with "Couldn't get your location, so
      using your home city (...)" and returns to your local deck.
- [ ] Picking a different city within a week shows the "browse a new city
      again on ..." message; the same city or your location is still allowed.
- [ ] That message has "Watch 2 short ads to browse ... now". After both ads
      the city changes and a new week starts. Only once a week: next time the
      message says this week's ad was already used, with no button.
- [ ] Profile → Home city: change it, then reopening says it's locked for a
      month with the next date.
- [ ] "Lives in City, ST" appears on cards, full profiles and in Likes.
      City and state only.

### Likes tab
- [ ] The tab has a heart outline icon and is titled "Likes"; with none,
      the ∞ heart shows with "No likes yet".
- [ ] Each like shows who, "Lives in City, ST" (plus distance for local
      people), what it was for ("Like for your photo" with that photo, or
      "Like for your answer" with that answer) and their note if any.
- [ ] A like from another city (Maya, Brooklyn) is mixed in with local
      ones, with no distance.
- [ ] Tapping one opens their full profile with what they gave the like to
      at the top; X and "Give a like back" are fully visible (no tab bar
      over them).
- [ ] "Give a like back" shows the "It's a match!" pop-up; X removes them.
- [ ] Report note: a reason is required before Report note works; Cancel
      reports nothing; after reporting, the like disappears with a thank-you
      message and stays gone after leaving and coming back.
- [ ] Notes from someone you block afterwards disappear with their like.

### Matches and chat
- [ ] New Matches row and Conversations list show the right people.
- [ ] Ghost badge on Slow to reply matches; Great Chat badge on Great Chat
      matches; neither on others.
- [ ] Messages read oldest at the top, newest at the bottom; a sent message
      appears at the bottom.
- [ ] No ice-breakers anywhere (chat, profiles, Matches).
- [ ] A new match's empty chat shows their match note card ("Luna's match
      note") and "Say hi to Luna"; both disappear once the first message is
      sent. Without a note, only "Say hi to ...".
- [ ] A conversation row with no messages says "Say hi".
- [ ] Voice messages: record, preview, send, play back (phone only).
- [ ] Message length limit is enforced.
- [ ] Sending a text or voice message doesn't change your points (XP).

### Report, block and unmatch
- [ ] Chat "..." menu shows Report, Block and Unmatch on iOS, Android and web.
- [ ] Block and Unmatch ask to confirm; Cancel does nothing.
- [ ] Block: back to Matches, the person is gone everywhere (Discover, Likes,
      Matches, boards).
- [ ] Unmatch: same, the person is gone everywhere.
- [ ] The "..." button reads "More options" to screen readers.
- [ ] Report reasons: Fake Profile, Harassment, Spam, Inappropriate
      Photos, Violence, Catfishing, Impersonation, Underage, and Scam or
      asking for money. All 9 fit on a normal phone; on a small phone the
      list scrolls and shows a scroll bar.
- [ ] Report: pick a category, add a note, submit (needs the server; fails
      in the preview). The confirmation says they've been blocked; Done
      leaves the chat.

### Slow to reply badge
- [ ] Others see it only after matching: match pop-up notice, chat warning
      bar, ghost by the name, ghost on the photo in Matches. Never on Discover.
- [ ] Wording uses the person's name, never "he/she/her".
- [ ] Closing the chat warning bar keeps it closed for that person; the ghost
      by the name stays.
- [ ] Your own: the one-time "You've earned the badge" message, the profile
      card with "6 of 8 unanswered", and "See matches".
- [ ] Waiting on you: Reply and Unmatch clear matches; after 2, the badge goes
      away and the wording switches to the warning.
- [ ] The advance warning appears once when reaching 3 unanswered without the
      badge (needs a fresh start or the server to see in full).

### Great Chat badge
- [ ] Shown before and after matching: "Great Chat" on
      Discover cards, on the full profile, by the name in chat, on the photo
      in Matches.
- [ ] Your own card shows no numbers, only the badge and a short explanation.
- [ ] Late replies to waiting matches never earn Great Chat.
- [ ] Rating card ("How's your conversation with Jake going?") appears inside
      a chat with 10+ messages and 4+ from each person, and nowhere else.
- [ ] Great / Okay / Not great each save and show "Thanks! Jake won't see your
      answer." Reopening the chat never asks again.
- [ ] Not now hides it; it comes back once, 3+ days later, only if there are
      new messages; a second Not now hides it for good.
- [ ] Never asked after a block, report or unmatch.

### Boards switched off (launch setting)
- [ ] With `BOARDS_ENABLED` false (`constants/features.ts`): 5 tabs
      (Discover, Likes, Matches, Challenges, Profile), no Community tab.
- [ ] Discover cards show no "Both in ..." tag, and board-mates aren't moved
      up the deck.
- [ ] Profile has no "Show my boards on Discover" switch.
- [ ] Challenges shows no board challenge ("Community Voice").
- [ ] Help & Support's ads answer doesn't mention boards.

### Community boards
*Only when `BOARDS_ENABLED` is true (not at launch).*
- [ ] Community shows boards only; no Events tab.
- [ ] Trending, Your Boards and All Boards sections; search finds boards by
      name, category or description.
- [ ] Join and Leave stick after leaving and coming back.
- [ ] Create Board: name, description, category and icon are required;
      character counters work.
- [ ] Same name after tidying is blocked with a link to the existing board
      ("Music Fans" vs "Music Lovers").
- [ ] Close names show "Similar boards. Join one instead?"
- [ ] A 4th board is refused while you have 3.
- [ ] Board page: description, members, Join/Leave, posts and comments. You
      must join to post or comment.
- [ ] Posts and comments show first name and photo only; tapping a name or
      photo does nothing (no profile, like or message).
- [ ] Delete your own post; report someone else's (it disappears for you
      with a thank-you note).
- [ ] Owner: Edit description saves; Delete board asks to confirm and only
      appears under 10 members.
- [ ] Report a board you don't own; it disappears for you.
- [ ] Blocked and unmatched people's posts and comments are hidden.

### Boards and Discover
*Only when `BOARDS_ENABLED` is true (not at launch).*
- [ ] "Both in Coffee & Conversations" on Discover cards for people who share
      a board with you.
- [ ] Board-mates appear earlier in your deck, but only people already in it.
- [ ] Profile → "Show my boards on Discover" off removes the tags and the
      boost; on brings them back.
- [ ] People who turned it off themselves (Sofia) never show the tag.

### Profile
- [ ] Add and remove photos: up to 8; deleting is blocked at 3 (the minimum),
      with a lock icon on each photo.
- [ ] Match note saves when you tap away (max 150 characters) and is still
      there after leaving and coming back.
- [ ] Sample match notes show in the "It's a match!" pop-up (Discover and
      Likes) and under New Matches.
- [ ] My Prompts shows your 3 answers; Edit prompts opens the editor; Save
      stays disabled until all 3 have answers; saved answers show on Profile.
- [ ] Edit Profile (Account section, the My Bio card, or Add/Edit under My
      Interests) opens the editor with your current bio and interests.
- [ ] Bio stops at 150 characters and the counter matches; saved bio shows
      in My Bio and is still there after reloading.
- [ ] Interests: pick up to 5 from the list; tapping a 6th shows the limit
      message and doesn't add it; tapping a picked one removes it.
- [ ] Saved interests show under My Interests. With none, it shows only
      "Add interests" (no made-up interests).
- [ ] Photo verification is off: no Get Verified card and no Verified or
      Pending badge on Profile (even if a status was saved before), no
      Verified tag on Discover cards, and no "Verified profiles only" filter
      (an old saved filter is ignored and not counted).
- [ ] There's no Profile Strength score on Profile.
- [ ] Level, streak and Priority (level 5+) badges show correctly.

### Challenges
- [ ] Completing a challenge marks it done and adds the right number of
      likes and points.
- [ ] Level goes up with points. Level names: Listener, Confidant,
      Companion, Partner, Soulmate.

### Ads (fake ads in the preview)
- [ ] Rewarded ads show "Ad" (or "Ad 1 of 2"), count down 5 seconds each,
      then "Reward earned · Close" gives the reward.
- [ ] Closing an ad early asks to confirm; Leave gives no reward and doesn't
      use up a daily ad.
- [ ] Extra likes: +3 likes per ad, 3 ads a day. Watching from the
      like panel reopens it with your note still there.
- [ ] Completing a challenge gives its likes with no offer to double them.
- [ ] Discover shows a "Sponsored" card after every 15 profiles (given a
      like or passed), even when out of likes; Continue moves on.
- [ ] Boards show a "Sponsored" post after every 15 posts.
- [ ] Daily ad limits reset at midnight; the city skip resets after 7 days.

### Demo mode (preview only)
- [ ] Opens signed in as the sample user, Alex.
- [ ] Sign Out resets the sample profile instead of showing a login screen.

---

## Part 2: With the server

### Accounts and profiles
- [ ] Sign-up saves the profile to the server; signing in on another device
      shows the same profile and photos.
- [ ] Photo upload works, and other people can see your photos.
- [ ] Server rejects fewer than 3 or more than 8 photos.
- [ ] Creating a profile without photos is rejected; later updates without
      photos (e.g. only the bio) are accepted.
- [ ] Editing bio and interests on Profile saves to the server and shows on
      another device.
- [ ] Server rejects: age under 18 or over 120, bad birthday format, invalid
      coordinates, over-long name/bio/occupation, or more than 20 interests.
- [ ] Another user's exact birthday and coordinates are never returned.
- [ ] Unknown address returns a JSON "Not found"; broken JSON returns a JSON
      error; server errors never show stack traces.
- [ ] Requests without sign-in get 401.

### Notification settings
- [ ] `GET /notification-settings` returns all four on for someone who
      never changed them; `PUT` saves all four and they come back on the
      next `GET`, on any device.
- [ ] Missing or non-true/false values are rejected; no sign-in gets 401.
- [ ] Deleting the account removes the saved settings.

### Pause and delete account
- [ ] Pausing saves on the server: a paused person disappears from everyone
      else's Discover, and shows again after unpausing. Their matches and
      chats keep working.
- [ ] Paused stays paused after signing in on another device.
- [ ] Deleting removes the profile, likes, points, ad history, browse city,
      blocks and unmatches (in both directions), then the sign-in account,
      and signs the person out. Signing in with the same email afterwards
      starts a brand-new account.
- [ ] Reports made by or about the person are kept.
- [ ] The reason, if chosen, is saved once in `account_deletions` with no
      link to the person.
- [ ] If removing the sign-in account fails, the app shows "Your data was
      deleted, but signing you out of Finiti failed. Please try again." and
      Try again finishes the job.
- [ ] Once matches, chats, likes, photos and boards are on the server,
      deleting removes those too (see the go-live checklist).

### Discover
- [ ] Discover loads real profiles from the server.
- [ ] Every filter is applied on the server (distance, age, Show Me and the
      rest).
- [ ] Both distance limits must be met in Discover: you're within their limit
      and they're within yours.
- [ ] Real distances on cards, rounded, in the right unit.
- [ ] Browsing another city: you see people there; they never see you in
      their Discover; your likes still reach them.
- [ ] Weekly browsing limit and monthly home city limit enforced on the
      server, not just the phone.
- [ ] City search covers cities worldwide, not just the US list.

### Ads
- [ ] Real ads play in the phone app (iPhone and Android) and pay out in the
      AdMob dashboard.
- [ ] Rewards (likes, undo, city skip) are granted by the server only after
      AdMob's "ad finished" message, never from the phone.
- [ ] The server enforces the limits: 3 extra-likes ads and 5 undo ads a
      day; 1 city skip a week; repeated "ad finished" messages count once.
- [ ] Likes left come from the server and match on every device; sending a
      like at 0 is refused even if the phone shows more.
- [ ] Daily likes and ad limits reset at midnight in your own time zone.
- [ ] Free undo and the 6th daily like follow the level the server has (level
      1 for everyone until challenges are real).
- [ ] Browsing a new city within a week is refused by the server unless both
      city-skip ads finished; going home is always allowed; the browse city
      and its lock are the same on another device.
- [ ] Development only: with `ADS_TEST_MODE=1` on the server, the fake ads
      grant rewards; without it, they don't.
- [ ] Ads are non-personalized; no profile details or location are sent to
      the ad network.
- [ ] Europe/UK: the consent screen shows before any ad.

### Likes, matches and chat
- [ ] A like reaches the other person's Likes from any distance, mixed in
      with local likes, showing which photo or answer was liked and the note.
- [ ] Prompts save on the server and show to others; a profile can't be
      created without 3 answered prompts.
- [ ] Note reports (with their reason) reach your team; the reported like
      stays hidden on every device.
- [ ] Liking back creates a match for both people.
- [ ] Your match note reaches the person you matched with: it shows in
      their match pop-up and under New Matches.
- [ ] Your match note never shows to someone you haven't matched with
      (Discover, Likes, full profile).
- [ ] Messages send and arrive in real time on both phones.

### Safety
- [ ] Report saves on the server and blocks the person, in one step.
- [ ] Block and unmatch save on the server; the person disappears for both
      people, on every device.
- [ ] Blocking or unmatching twice doesn't error.
- [ ] You can't report, block or unmatch yourself.
- [ ] Board and post reports reach your team.

### Report review
- [ ] Someone reported by 3 different people disappears from everyone's
      Discover. Several reports from the same person count once.
- [ ] Marking their reports reviewed
      (`POST /api/admin/profiles/<id>/reports/review` with
      `{"outcome": "no_action"}` or `"action_taken"`) brings them back.
- [ ] Admin addresses need `Authorization: Bearer <ADMIN_TOKEN>`; without
      it (or with `ADMIN_TOKEN` unset) they answer "Not found". A wrong
      outcome is rejected.
- [ ] The daily email arrives once a day after 8am Eastern, only when there
      are open reports, and lists every open report most urgent first:
      category, SERIOUS for Harassment, Violence, Inappropriate Photos,
      Underage, and Scam or asking for money,
      "due in" or "OVERDUE by" (24h serious, 3 days the rest), who was
      reported, how many people reported them, whether they're hidden, who
      reported, when, and the note.
- [ ] `GET /api/admin/reports/digest` shows the same text on demand.
- [ ] A serious report is also emailed right away ("Finiti: serious report
      (category)", with who, by whom, the note and the review deadline);
      other reports wait for the daily email. A failed instant email doesn't
      stop the report from saving.
- [ ] Restarting the server the same day doesn't send a second email; if
      sending fails, it tries again within the hour.

### Badges
- [ ] Slow to reply is calculated on the server from real messages: 3+ days
      unanswered, last 2 weeks, 5+ and over 60%, warning at 3.
- [ ] A late reply, unmatch, block or report clears an unanswered match.
- [ ] Great Chat is calculated on the server: timely replies (within 24
      hours), long balanced conversations, and ratings over 30 days.
- [ ] Ratings are saved on the server and never shown to the person rated.
- [ ] Badges show for other people based on the server, not sample data.
- [ ] The warning and "earned" messages are based on real numbers.

### Community
*Only when `BOARDS_ENABLED` is true (not at launch).*
- [ ] Boards, posts and comments are shared: a board one person creates is
      visible to everyone.
- [ ] Board rules enforced on the server (limits, duplicates, 3 per person,
      owner delete under 10 members).
- [ ] "Both in ..." tags and the boost come from the server and respect
      everyone's opt-out.

---

## Part 3: Every release

- [ ] Test on a real iPhone and a real Android phone, not just the browser.
- [ ] Small (iPhone SE size) and large screens: nothing hidden or overlapping.
- [ ] Light and dark mode: all text readable, badges visible.
- [ ] Slow or no internet: the app doesn't crash; blocks and unmatches still
      apply on the phone.
- [ ] Screen reader (VoiceOver/TalkBack): buttons and badges are announced.
- [ ] Production builds never have demo mode turned on.
- [ ] Everything on the go-live checklist (`docs/GO_LIVE_CHECKLIST.md`) is done
      before launch.
