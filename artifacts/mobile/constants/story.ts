// Why the app is called Finiti. The same text is used in the welcome, the
// "Why Finiti?" screen, Help & Support, the help web page and the store
// listings (docs/STORE_LISTING.md); change them together.

export const STORY_TITLE = "Why Finiti?";

export const STORY_PARAGRAPHS = [
  "Finiti comes from two words: affinity, the natural pull between two people, and infinity, forever.",
  "It's attraction that's meant to last.",
  "That's why you get just a few likes a day: they're for people you're truly interested in.",
] as const;

/** All of it in one paragraph (Help & Support, the help web page). */
export const STORY_TEXT = STORY_PARAGRAPHS.join(" ");

/** For store listings and other small spaces. */
export const STORY_ONE_LINER = "Finiti blends affinity and infinity: attraction that's meant to last.";
