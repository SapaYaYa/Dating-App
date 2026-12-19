import { AD_RULES, REWARD_RULES } from "@/constants/ads";
import { BOARDS_ENABLED } from "@/constants/features";
import { SITE_DOMAIN } from "@/constants/legal";
import { STORY_TEXT } from "@/constants/story";
import { LOCATION_RULE } from "@/constants/location";
import { POSITIVE_BADGE_RULE as P } from "@/constants/greatChat";
import { NO_REPLY_RULE as N, SLOW_REPLY_RULE as S } from "@/constants/replyBadge";

// Help & support answers. The same text is on the website's help page
// (docs/legal/HELP_PAGE.md); change both together.

export const SUPPORT_EMAIL = `help@${SITE_DOMAIN}`; // placeholder until the domain is chosen

export interface HelpTopic {
  question: string;
  answer: string;
}

export interface HelpSection {
  title: string;
  topics: HelpTopic[];
}

export const HELP_SECTIONS: HelpSection[] = [
  {
    title: "About finiti",
    topics: [
      {
        question: "Why is it called finiti?",
        answer: STORY_TEXT,
      },
    ],
  },
  {
    title: "Likes and matches",
    topics: [
      {
        question: "How do likes work?",
        answer:
          "Tap the heart on any photo or answer in someone's profile to like it, and add a comment if you want. Liking something specific gives them something to talk about.",
      },
      {
        question: "How many likes do I get?",
        answer: `You get 5 likes a day (6 at the Soulmate level). They reset at midnight. Need more? Watch a short ad for ${AD_RULES.EXTRA_LIKES_PER_AD} more (up to ${REWARD_RULES.extraLikes.limit} times a day), or complete a challenge.`,
      },
      {
        question: "How do I get a match?",
        answer:
          "When someone likes you, they show up in the Likes tab. Like them back and it's a match. If they show up in Discover, liking them there makes the match too. Then you can start chatting.",
      },
      {
        question: "Can I undo a pass?",
        answer: `Yes, tap undo right after passing. It takes a short ad, or it's free once you reach the Partner level.`,
      },
    ],
  },
  {
    title: "Your profile",
    topics: [
      {
        question: "How do I change my profile?",
        answer:
          "Go to Profile. Add or remove photos (3 to 8) and edit your prompts there. Tap Edit profile for your Basics (job, height, what you're looking for, lifestyle and more), your bio and your interests. Every Basics question is optional; anything you skip stays off your profile.",
      },
      {
        question: "Can I change my home city?",
        answer: `Yes, under Profile > Home city, once every ${LOCATION_RULE.HOME_CITY_CHANGE_DAYS} days. To look around another city without moving, use the filters on Discover.`,
      },
      {
        question: "What are badges?",
        answer:
          "Badges show how someone handles their chats. There are good badges, which everyone can see, and reply badges, which only your matches can see. Your Profile shows which ones you have and how close you are to the rest.",
      },
      {
        question: "What are the good badges?",
        answer: [
          `Quick replier: you replied within a day to at least ${P.QUICK.MIN_QUICK} of every ${P.QUICK.LAST} matches who messaged you in the last 2 weeks.`,
          `Always replies: in the last 2 weeks, no match who messaged you waited more than ${P.ALWAYS.MAX_WAIT_DAYS} days.`,
          `Keeps it going: you've had ${P.KEEPS.MIN_CHATS} or more long chats (${P.KEEPS.MIN_MESSAGES}+ messages, ${P.KEEPS.MIN_EACH}+ from each of you) that went on for at least ${P.KEEPS.MIN_DAYS} different days.`,
          `Great Chat: you've kept the other three for ${P.GREAT.WEEKS_IN_A_ROW} weeks in a row. Then people see Great Chat in their place.`,
          `Each badge needs at least ${P.MIN_CHATS} chats before it can be judged.`,
        ].join("\n"),
      },
      {
        question: "What are the reply badges?",
        answer: `There are two, and only your matches can see them. "Slow to reply" shows when ${S.BADGE_MIN_LATE} or more of your last ${S.LAST_REPLIES} replies came ${S.LATE_AFTER_DAYS} or more days late; reply within ${S.LATE_AFTER_DAYS} days to clear it. "Often doesn't reply" shows when ${N.BADGE_MIN_CHATS} or more matches have waited over a week for a reply; reply to them or unmatch them to clear it. Only chats where the other person sent the last message count. While you have a reply badge, your good badges are hidden. Pausing your account stops the clock.`,
      },
    ],
  },
  {
    title: "Levels, XP and challenges",
    topics: [
      {
        question: "How do challenges work?",
        answer:
          "Challenges finish on their own as you use finiti; there's nothing to tap. Daily ones reset at midnight, weekly ones reset on Monday, and milestones only happen once. Each one earns XP, and most also earn you extra likes.",
      },
      {
        question: "How do levels work?",
        answer:
          "XP raises your level, from Listener up to Soulmate. Higher levels unlock perks like free undo, an extra daily like and a Priority badge. See the Challenges tab.",
      },
    ],
  },
  {
    title: "Safety",
    topics: [
      {
        question: "How do I report or unmatch someone?",
        answer:
          "In a chat, tap the menu (•••) to unmatch or report. You can also report from someone's profile or from a comment sent with a like. Either way, you won't see each other on finiti again, and they won't know it was you who reported them.",
      },
      {
        question: "Does finiti do background checks?",
        answer:
          "No. finiti does not conduct criminal background screenings of its members. Read our safety tips under Profile > Privacy & safety. If you're ever in danger, call 911.",
      },
    ],
  },
  {
    title: "Your account",
    topics: [
      {
        question: "How do I take a break?",
        answer:
          "Go to Profile > Pause or delete account and tap Pause my account. New people won't see you, your reply clock stops, and your matches and chats stay. You can't send likes while paused. Unpause anytime.",
      },
      {
        question: "How do I delete my account?",
        answer:
          `Go to Profile > Pause or delete account and tap Delete my account. Can't get into the app? Visit ${SITE_DOMAIN}/delete-account. Deleting doesn't cancel a subscription; cancel that in your App Store or Google Play settings.`,
      },
      {
        question: "Why do I see ads?",
        answer:
          `Ads keep finiti free. You'll see an occasional sponsored card on Discover${BOARDS_ENABLED ? " and sponsored posts in boards" : ""}, and you can choose to watch short ads for rewards like extra likes.`,
      },
    ],
  },
];
