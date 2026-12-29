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

### Sign-up and sign-in (real app only, needs the Firebase project; not in the preview)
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

### finiti look (name, colors, art)
- [ ] The name is lowercase "finiti" everywhere people read it (Discover
      header, sign-in, Why finiti?, Help, Safety, the app name on a phone).
- [ ] Opening the app (phone build) shows the navy splash with the ribbon
      and "finiti", in light and dark mode. Android 12 and newer show it in
      a circle; nothing is cut off.
- [ ] The app icon on the home screen is the ribbon on navy (phone build).
      On Android it looks right in every icon shape (circle, rounded
      square). The browser tab shows the same icon.
- [ ] Light mode: white background, blue buttons with white text, blue logo
      and active tab. Dark mode (phone set to dark): night-blue background,
      light-blue buttons with dark text. All text readable in both.
- [ ] Headings and buttons use sentence case ("Edit profile", not "Edit
      Profile"); section bands in capitals stay.
- [ ] Every back button is a left chevron.
- [ ] Switch knobs are white when on and off.
- [ ] Typing in any text box (report, like comment, prompts, bio, match
      note, chat) never shows a black outline pressed against the text.
- [ ] Nowhere says Gentoo, pebble, Gus or penguin.

### Dating safety notice
- [ ] Profile > Privacy & Safety opens "Dating safely on finiti": the
      statement "finiti does not conduct criminal background screenings of
      its members.", 8 numbered safety tips (the first: "There is no
      substitute for acting with caution..."), and "Reporting and unmatching"
      (unmatch or report from the ••• menu).
      Back returns to Profile. Readable in light and dark mode.
- [ ] Sign-up (real app only, needs Firebase): step 7 of 7, "Dating safely",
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
      "finiti is for adults only" screen shows instead of the app, naming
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
- [ ] Card 1 "Why finiti?" / "finiti comes from affinity, the natural pull
      between two people, and infinity, forever. It's attraction that's
      meant to last." (∞ heart); card 2 "Likes are how you show interest" /
      "You get 5 a day, so make each one count." (a heart); card 3 "Like
      them back and it's a match" / "Then you can chat." (two hearts); card
      4 "Reply, and you'll rise" with "Start exploring" (level-up badge).
- [ ] Sign-in screen (real app only): a "Why finiti?" link under "Love, on
      your terms." opens the "Why finiti?" screen (∞ heart and the story); Back
      returns to sign-in.
- [ ] Start exploring or Skip closes it, and it never shows again on that
      phone, even after reloading.
- [ ] Badge messages (matches waiting, got a reply badge, earned a good
      badge) wait until the welcome is closed.
- [ ] Deleting the account clears it, so a new account on the same phone
      sees it again.

### Notification settings
- [ ] Profile > Account > Notifications has five switches, all on at
      first: New matches (person-plus icon), Messages, Likes (heart icon,
      at most once a day), Reply reminders ("When matches are waiting on
      you or a badge is close, at most once a day") and Level ups. Chevron
      back. Readable in light and dark mode.
- [ ] Turning switches off sticks after leaving and coming back, and after
      reloading.
- [ ] The quiet hours note (10pm to 8am) and the "use your phone's
      settings to turn off all notifications" line show.
- [ ] No notifications are sent yet; sending comes with the server's
      matches and chat.

### Help & support
- [ ] Profile > Account > Help & support opens the help screen with 6
      sections (About finiti, Likes and matches, Your profile, Levels, XP
      and challenges, Safety, Your account). Chevron back. The answers match
      the public help page word for word, including the three badge
      questions, "How do challenges work?" and "How do I report or unmatch
      someone?".
- [ ] Tapping a question shows its answer; tapping another closes the first.
- [ ] Answers match the app's real numbers (5 likes a day, 6 at level 5;
      3 per ad, up to 3 ads a day; free undo from level 4; home city every
      30 days).
- [ ] Contact us opens the phone's mail app to help@[domain] with
      the subject "finiti help" and the app version at the bottom (phones
      only; the browser preview may not open mail).
- [ ] The app version shows under Contact us.

### Pause or delete account
- [ ] Profile > Account has "Pause or delete account"; it opens a screen
      with two cards, Pause my account and Delete my account. Back returns
      to Profile. Readable in light and dark mode.
- [ ] Pause my account: the card changes to "Your account is paused" with
      an Unpause button; the Profile row shows "Paused"; a "Your account is
      paused" banner shows on Profile and Discover. You can still browse
      Discover while paused, but not like anyone.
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
- [ ] The pause card says your reply clock stops and matches aren't told
      you're away. The delete text says "likes, XP and levels".
- [ ] While paused: the banner says "New people can't see you, and your
      reply clock is stopped. Your matches and chats are still here." The
      hearts in Discover are gray; tapping one opens "You're paused" with
      Unpause and Cancel. "Like back" on the Likes tab does the same. You
      can still scroll and pass.
- [ ] Demo: Delete my account wipes everything saved on the device and
      starts over with the demo profile.

### Discover (scroll)
- [ ] One person at a time: their name (no age) above the first photo, the
      bio in its own box right under it, then the Basics card, then answers
      and photos alternating.
- [ ] Basics card: good badges at the top (green Quick replier, Always
      replies, Keeps it going; violet Great Chat, shown alone when they have
      it), then age, Lives in, distance, job, ethnicity, Looking for,
      education, height, religion, then pills (drinking, smoking, pets and
      the rest) and Interests. Anything they left blank isn't shown. No
      reply badges (ghost or hourglass) anywhere in Discover.
- [ ] Every photo and every answer has a heart (like) button; there's no
      swiping.
- [ ] Tapping a heart turns it solid and opens a comment box right under
      that photo or answer: "Add a comment for [name] (optional)", a
      140-character counter, Cancel, and "Send like" (or "Send with comment"
      once you type). The ✕ hides while the box is open. Cancel sends
      nothing.
- [ ] Sending moves to the next person with "Like sent to ...", and the
      header's like count goes down.
- [ ] At 0 likes, the comment box button becomes "Watch ad for 3 likes"
      with "Your comment stays here"; after the ad the comment is still
      there to send. After 3 ads that day it becomes "See challenges" with
      "They come back at midnight". The blue bar at the top uses the same
      wording.
- [ ] X passes to the next person; nothing in the profile is hidden behind
      it for long (you can scroll past it).
- [ ] On a match: two hearts, "It's a match!", the person's badges as big
      icons with names only (good ones green or violet, reply badges gray),
      "Say hi to [name]" opens your chat with them, "Keep looking" closes.
- [ ] Undo (the arrow next to X) brings back the last passed person: free at
      level 4+, and below level 4 it's marked "AD" and plays an ad first
      (5 a day, then it disappears).
- [ ] The sponsored card (every 15 profiles) shows a full sample ad with
      "Sponsored" and a "Next profile" button.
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
- [ ] Dealbreaker limit: "Dealbreakers 0 of 4" with four dots shows under
      the Filters title and counts up as you check boxes.
- [ ] Show me, orientation, age, distance, ethnicity, religion, has kids and
      family plans never count. All four smoking boxes together count as 1.
- [ ] Checking a 5th opens "Pick your top 4". Swap out replaces that one
      (Smoking clears every smoking box); "Keep as a preference" or tapping
      outside changes nothing.
- [ ] Filter facts: with Show me on Men only, a 6'0" minimum shows "About 1 in
      6 US men are 6'0" or taller. The average is 5'9"." It changes as you
      drag and disappears when more than about 1 in 5 people fit.
- [ ] Women only, up to 5'0": "About 1 in 7". Everyone, or men and women
      together: no height fact.
- [ ] "Try 5'10" and up" moves the slider and the fact goes away. "Keep mine"
      hides it unless you narrow the height further.
- [ ] Vegan alone: "You're in the right place 🌱", with "Include vegetarians
      too" and "Just vegan".
- [ ] Facts also show for: master's or PhD, never or daily drinking, daily
      cigarettes, daily marijuana, vegetarian, exactly one tattoo, and one or
      two zodiac signs. Only one shows at a time.
- [ ] No facts on relationship goal, body type, religion, ethnicity,
      orientation, kids or family plans.
- [ ] In a desktop browser, each slider can be dragged several times in a row.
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
- [ ] Picking a different city within a week shows a box "One new city a
      week": "You can pick a new city on [date]. Until then, browse [city]
      or your own area." with a blue "Watch 2 ads to browse [city] now".
      After both ads the city changes and a new week starts.
- [ ] A second time that week, the box adds "You've already skipped the
      wait this week." and has no button.
- [ ] The same city or your location is always allowed.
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
- [ ] "Give a like back" shows the match pop-up with the person's badges (icons
      and names only); "Say hi to [name]" opens your chat with them; "Back
      to Likes" closes.
- [ ] Report this note: "What's wrong with it? [name] won't know it was
      you.", 6 reasons (one required), "Reporting also removes [name]...",
      and "Send report". Afterwards "Report sent. We'll review [name]'s
      note. You won't see each other on finiti again." The person is gone
      from Likes and never shows in Discover.
- [ ] Notes from someone you block afterwards disappear with their like.

### Matches and chat
- [ ] New Matches row and Conversations list show the right people.
- [ ] Reply badges (gray ghost, gray hourglass) and good badges show on
      matches; none on people without them.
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

### Report and unmatch
- [ ] Chat "..." menu has two choices: Unmatch [name] ("End the chat. You
      won't see each other again.") and Report [name] ("Tell us about a
      problem. This also unmatches you."). No Block. Same on a match's full
      profile.
- [ ] Unmatch asks "Unmatch [name]? Your chat ends and you won't see each
      other on finiti again. [name] won't get a notification."; Cancel does
      nothing; Unmatch removes them everywhere.
- [ ] The "..." button reads "More options" to screen readers.
- [ ] Report: "What's going on? [name] won't know it was you.", 8 reasons
      (Fake profile or catfish; Harassment or threats; Sexual photos or
      messages; Hate speech; Scam, spam or asking for money; Under 18;
      Something that happened in person; Something else) and "In danger
      right now? Call 911". The list fits or scrolls on a small phone.
- [ ] Details step: "Tell us what happened (optional)", 500-character
      counter, "Reporting also unmatches [name]..." above "Send report".
      Needs the server; fails in the preview. Then "Report sent" and Done
      leaves the chat.

### Badges
- [ ] Reply badges are gray: ghost "Often doesn't reply" and hourglass
      "Slow to reply". Others see them only after matching (match pop-up,
      chat, Matches), never in Discover. Good badges show everywhere,
      including Discover.
- [ ] Wording uses the person's name, never "he/she/her".
- [ ] Your Profile shows your badge icons by your name and a "Your badges"
      card: earned ones in color with a check, the rest gray with a hint
      and progress ("Long chats: 2 of 3", "2 of 4 weeks"). No percentages.
      With a reply badge, it shows that badge, how to clear it, and that
      your good badges are hidden.
- [ ] One-time messages: "3 matches are waiting on you" (warns about Often
      doesn't reply); "You got the ... badge" (gray, says good badges are
      hidden); "You earned [badge]!" for each good badge (main button
      "Nice!", link "See my badges"); Great Chat explains the 4-week rule.
- [ ] Waiting on you: Reply and Unmatch clear matches; clearing them all
      removes Often doesn't reply.
- [ ] No "rate this chat" card anywhere.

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
- [ ] My prompts shows your 3 answers; Edit prompts opens the editor; Save
      stays disabled until all 3 have answers; saved answers show on Profile.
- [ ] Edit profile (Account section, the My bio card, or Add/Edit under My
      interests) opens the editor with your current bio and interests.
- [ ] My prompts: Change opens "Choose a prompt" with a "Replacing [prompt].
      Your answer to it will be cleared." box and a Cancel button. "I'm
      looking for..." isn't in the list.
- [ ] Edit profile has a Basics section on top, in 5 groups. Each row opens
      a picker with Clear and Done; some allow several answers. Smoking asks
      which kinds, then how often for each (Rarely, Socially, Regularly,
      Daily). Drinking: Never, Rarely, Socially, Regularly, Daily, Sober.
      Religion has Other and Prefer not to say, no Centrist. Saved answers
      show on your profile's Basics card; blank ones don't.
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
- [ ] Profile has no streak pill and no gear button, and has a "Preview my
      profile" button. Level and Priority (level 5+) show correctly.

### Challenges
- [ ] No "Mark complete" buttons: challenges complete on their own.
- [ ] Finishing one shows a top banner "Challenge complete: [name]" with
      the XP and likes earned; tapping it opens Challenges. A dot shows on
      the Challenges tab until you open it.
- [ ] Leveling up shows "You're now a [Level]!" with what it unlocks. Level
      names: Listener, Confidant, Companion, Partner, Soulmate.

### Ads (fake ads in the preview)
- [ ] Rewarded ads show "Ad" (or "Ad 1 of 2"), count down 5 seconds each,
      then "Reward earned · Close" gives the reward.
- [ ] Closing an ad early asks to confirm; Leave gives no reward and doesn't
      use up a daily ad.
- [ ] Extra likes: +3 likes per ad, 3 ads a day. Watching from the
      comment box keeps your comment there to send.
- [ ] Completing a challenge gives its likes with no offer to double them.
- [ ] Discover shows a "Sponsored" card after every 15 profiles (given a
      like or passed), even when out of likes; "Next profile" moves on.
- [ ] Boards show a "Sponsored" post after every 15 posts.
- [ ] Daily ad limits reset at midnight; the city skip resets after 7 days.

### Crash screen
- [ ] If the app hits an error, it shows the ∞ heart, "Something went
      wrong", "Sorry about that. Reload finiti to keep going. Your matches
      and chats are safe." and a "Reload finiti" button that reloads.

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
- [ ] The server refuses likes and likes back from a paused person.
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
- [ ] The server refuses more than 4 counted dealbreakers.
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
- [ ] Note reports (with their reason) reach your team, and the person is
      removed for the reporter on every device.
- [ ] Liking back creates a match for both people.
- [ ] Liking someone in Discover who already liked you makes a match right
      away and removes them from your Likes.
- [ ] Your match note reaches the person you matched with: it shows in
      their match pop-up and under New Matches.
- [ ] Your match note never shows to someone you haven't matched with
      (Discover, Likes, full profile).
- [ ] Messages send and arrive in real time on both phones.

### Safety
- [ ] Report saves on the server with one of the 8 new reasons, and
      unmatches the person in the same step.
- [ ] Unmatch saves on the server; the person disappears for both people,
      on every device.
- [ ] Unmatching twice doesn't error.
- [ ] You can't report or unmatch yourself.
- [ ] Board and post reports reach your team.

### Report review
- [ ] Someone reported by 3 different people disappears from everyone's
      Discover. Several reports from the same person count once.
- [ ] Marking their reports reviewed (Firebase console: set `outcome` on
      each report to `no_action` or `action_taken`) brings them back once
      fewer than 3 people have open reports; `reviewedAt` is filled in.
- [ ] Reporting someone also blocks them for the reporter (a
      `blocks/{you}_{them}` document appears).
- [ ] Other members can't read reports, blocks, locations or anyone else's
      profile directly (only through Discover).
- [ ] The daily email arrives once a day after 8am Eastern, only when there
      are open reports, and lists every open report most urgent first:
      category, SERIOUS for every reason except "Fake profile or catfish"
      and "Something else",
      "due in" or "OVERDUE by" (24h serious, 3 days the rest), who was
      reported, how many people reported them, whether they're hidden, who
      reported, when, and the note.
- [ ] A serious report is also emailed right away ("Finiti: serious report
      (category)", with who, by whom, the note and the review deadline);
      other reports wait for the daily email. A failed instant email doesn't
      stop the report from saving.
- [ ] Restarting the server the same day doesn't send a second email; if
      sending fails, it tries again within the hour.

### Badges
- [ ] All six badges are calculated on the server from real messages, with
      the rules in the go-live checklist.
- [ ] A reply badge hides every good badge until it clears; each good badge
      needs 5+ chats.
- [ ] Time while paused doesn't count toward a reply badge.
- [ ] Discover never receives anyone's reply badges.
- [ ] The one-time badge messages are based on real numbers.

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
