import type { LikeTarget, PromptAnswer } from "@/constants/prompts";
import type { ProfileBasics } from "@/constants/profileFields";
import type { ProfileBadge } from "@/constants/replyBadge";

export interface Profile {
  id: string;
  name: string;
  /** Where they're based, "City, ST". Shown on cards, profiles and Likes. */
  homeCity: string;
  age: number;
  distance: string;
  occupation: string;
  bio: string;
  images: string[];
  interests: string[];
  /** Their 3 prompt answers, shown between photos in Discover. */
  prompts: PromptAnswer[];
  verified: boolean;
  likesYou?: boolean;
  likeNote?: string;
  /** For people who liked you: which of your photos or answers they liked. */
  likedTarget?: LikeTarget;
  matchNote?: string;
  /** Bad badges show after matching only; good badges show everywhere. */
  badges?: ProfileBadge[];
  /** Optional Basics answers (see constants/profileFields). */
  basics?: ProfileBasics;
  /** False if they turned off "Show my boards on Discover". */
  showsBoardsOnDiscover?: boolean;
}

export interface Match {
  id: string;
  profile: Profile;
  matchedAt: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  matchNote?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
  type?: "text" | "voice";
  audioUri?: string;
  duration?: number;
}

export interface Board {
  id: string;
  title: string;
  description: string;
  members: number;
  posts: number;
  category: string;
  emoji: string;
  trending: boolean;
  /** Sample profiles known to be in this board (Discover's "Both in" tag). */
  memberIds?: string[];
  /** Set for boards users created. */
  creatorId?: string;
  creatorName?: string;
}

export interface BoardComment {
  id: string;
  /** A profile id, or "me" for the signed-in user. */
  authorId: string;
  text: string;
  time: string;
}

export interface BoardPost {
  id: string;
  boardId: string;
  /** A profile id, or "me" for the signed-in user. */
  authorId: string;
  text: string;
  time: string;
  comments: BoardComment[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  category: string;
  free: boolean;
  price?: string;
  hostImage: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  /** Daily: reset at midnight. Weekly: reset Monday. Milestone: once. */
  type: "daily" | "weekly" | "milestone";
  /** XP earned. */
  points: number;
  /** Extra likes earned, if any. */
  likes?: number;
  progress: number;
  total: number;
  completed: boolean;
  icon: string;
}

export const MOCK_PROFILES: Profile[] = [
  {
    id: "1",
    name: "Emma",
    basics: { goal: ["Long-term relationship"], education: ["Master's Degree"], height: [`5'5"`], religion: ["Spiritual"], ethnicity: ["Mixed"], family: ["Open to children"], kids: ["No kids"], drinking: ["Socially"], smoking: ["Hookah:Socially"], fitness: ["Weekly"], pets: ["Dog person"], diet: ["Vegetarian"], personality: ["Introvert", "Creative"], comm: ["Phone calls"], conflict: ["Cool down first"] },
    homeCity: "Atlanta, GA",
    age: 24,
    distance: "2 mi away",
    occupation: "Software Engineer",
    bio: "Coffee addict, dog lover, and aspiring chef. Looking for someone to explore farmers markets with on Sunday mornings.",
    images: [
      "https://randomuser.me/api/portraits/women/44.jpg",
      "https://randomuser.me/api/portraits/women/47.jpg",
      "https://randomuser.me/api/portraits/women/50.jpg",
    ],
    interests: ["Coffee", "Cooking", "Dogs", "Travel", "Yoga"],
    prompts: [
      { question: "My ideal Sunday is...", answer: "Farmers market then cooking something new" },
      { question: "My love language is...", answer: "Acts of service and quality time" },
      { question: "A typical Friday night...", answer: "Dinner with friends, then pretending I'm not tired by 10." },
    ],
    verified: true,
    badges: ["greatChat"],
  },
  {
    id: "2",
    name: "Jake",
    basics: { goal: ["Long-term relationship"], education: ["Bachelor's Degree"], height: [`6'0"`], religion: ["Christian"], ethnicity: ["White / Caucasian"], family: ["Want children"], kids: ["No kids"], drinking: ["Socially"], smoking: ["None"], fitness: ["Several times a week"], pets: ["Dog person"], personality: ["Ambivert", "Adventurer"], comm: ["Heavy texter"], conflict: ["Discuss right away"] },
    homeCity: "Decatur, GA",
    age: 27,
    distance: "5 mi away",
    occupation: "Photographer",
    bio: "Chasing golden hour light and good conversations. Film photography enthusiast. Always planning the next adventure.",
    images: [
      "https://randomuser.me/api/portraits/men/32.jpg",
      "https://randomuser.me/api/portraits/men/35.jpg",
      "https://randomuser.me/api/portraits/men/38.jpg",
    ],
    interests: ["Photography", "Travel", "Music", "Outdoors", "Film"],
    prompts: [
      { question: "A perfect date for me...", answer: "Sunset picnic with vinyl records playing" },
      { question: "My biggest passion is...", answer: "Capturing moments before they're gone" },
      { question: "I geek out on...", answer: "Maps. Old ones, new ones, the ones in airports." },
    ],
    verified: true,
    likesYou: true,
    likedTarget: { kind: "photo", index: 1 },
    matchNote: "Let's find our golden hour together — I'll bring the camera.",
    likeNote: "Your travel photos are stunning!",
  },
  {
    id: "3",
    name: "Sofia",
    homeCity: "Atlanta, GA",
    age: 22,
    distance: "1 mi away",
    occupation: "Art Student",
    bio: "Gallery hopping by day, studio chaos by night. I paint feelings, not things. Looking for someone who appreciates the weird and wonderful.",
    images: [
      "https://randomuser.me/api/portraits/women/17.jpg",
      "https://randomuser.me/api/portraits/women/20.jpg",
      "https://randomuser.me/api/portraits/women/23.jpg",
    ],
    interests: ["Art", "Museums", "Coffee", "Indie Music", "Books"],
    prompts: [
      { question: "Two truths and a lie...", answer: "I speak 3 languages, own 7 plants, hate coffee (lie!)" },
      { question: "I'm looking for...", answer: "Someone who will visit galleries and share playlists with me" },
      { question: "A green flag I look for...", answer: "You ask a follow-up question instead of waiting to talk." },
    ],
    verified: false,
    showsBoardsOnDiscover: false,
    badges: ["quickReplier", "alwaysReplies"],
    matchNote: "I paint feelings — and right now I'm feeling pretty excited about this.",
  },
  {
    id: "4",
    name: "Marcus",
    basics: { ethnicity: ["Hispanic / Latino"] },
    homeCity: "Atlanta, GA",
    age: 29,
    distance: "3 mi away",
    occupation: "Executive Chef",
    bio: "Michelin-trained chef who cooks for love, not stars. My kitchen is always open. Let me cook you dinner on the first date.",
    images: [
      "https://randomuser.me/api/portraits/men/75.jpg",
      "https://randomuser.me/api/portraits/men/78.jpg",
      "https://randomuser.me/api/portraits/men/81.jpg",
    ],
    interests: ["Cooking", "Wine", "Travel", "Jazz", "Fitness"],
    prompts: [
      { question: "My superpower is...", answer: "Making anyone feel at home with food" },
      { question: "The way to my heart is...", answer: "Appreciate the meal I cooked you" },
      { question: "My simple pleasures...", answer: "Clean sheets, a good playlist and the first sip of coffee." },
    ],
    verified: true,
    badges: ["keepsItGoing"],
    likesYou: true,
    likedTarget: { kind: "prompt", index: 0 },
    matchNote: "First date is dinner at my place. I'll cook — that's a promise.",
  },
  {
    id: "5",
    name: "Ava",
    homeCity: "Marietta, GA",
    age: 25,
    distance: "4 mi away",
    occupation: "Yoga Instructor",
    bio: "Chasing balance, not perfection. Morning person who loves farmers markets, meditation, and hiking new trails.",
    images: [
      "https://randomuser.me/api/portraits/women/68.jpg",
      "https://randomuser.me/api/portraits/women/71.jpg",
      "https://randomuser.me/api/portraits/women/74.jpg",
    ],
    interests: ["Yoga", "Hiking", "Meditation", "Health", "Nature"],
    prompts: [
      { question: "I'm weirdly good at...", answer: "Headstands and parallel parking" },
      { question: "Ideal weekend...", answer: "Hiking a new trail, then soaking in the views" },
      { question: "I'll know it's a match if...", answer: "We lose track of time on our first date." },
    ],
    verified: true,
  },
  {
    id: "6",
    name: "Liam",
    homeCity: "Atlanta, GA",
    age: 26,
    distance: "6 mi away",
    occupation: "Musician",
    bio: "Plays guitar in a band you've probably heard of once. Writes songs at 2am and regrets it at 7am. Seeking my muse.",
    images: [
      "https://randomuser.me/api/portraits/men/11.jpg",
      "https://randomuser.me/api/portraits/men/14.jpg",
      "https://randomuser.me/api/portraits/men/17.jpg",
    ],
    interests: ["Music", "Songwriting", "Vinyl", "Concerts", "Coffee"],
    prompts: [
      { question: "Song that defines me...", answer: "Changes weekly honestly" },
      { question: "First date idea...", answer: "Record store, then live music" },
      { question: "My unpopular opinion...", answer: "Breakfast for dinner beats dinner for dinner." },
    ],
    verified: false,
  },
  {
    id: "7",
    name: "Zara",
    basics: { ethnicity: ["Black / African American"] },
    homeCity: "Decatur, GA",
    age: 23,
    distance: "2 mi away",
    occupation: "UX Designer",
    bio: "I care deeply about how things work AND look. Design obsessed. Plant mom. Amateur ceramicist. Looking for real conversations.",
    images: [
      "https://randomuser.me/api/portraits/women/90.jpg",
      "https://randomuser.me/api/portraits/women/93.jpg",
      "https://randomuser.me/api/portraits/women/96.jpg",
    ],
    interests: ["Design", "Ceramics", "Plants", "Architecture", "Coffee"],
    prompts: [
      { question: "I'm known for...", answer: "Having too many plants and strong opinions on fonts" },
      { question: "My simple pleasure...", answer: "Finding a perfect color palette in nature" },
      { question: "The best trip I've taken...", answer: "A last-minute road trip with no plan at all." },
    ],
    verified: true,
    badges: ["slowToReply"],
    likesYou: true,
    likedTarget: { kind: "photo", index: 0 },
    matchNote: "I designed my ideal match in my head for years. Glad you showed up.",
  },
  {
    id: "8",
    name: "Noah",
    homeCity: "Atlanta, GA",
    age: 28,
    distance: "8 mi away",
    occupation: "Emergency Doctor",
    bio: "Save lives by day, amateur sommelier by night. Life is short — drink good wine, travel often, love deeply.",
    images: [
      "https://randomuser.me/api/portraits/men/45.jpg",
      "https://randomuser.me/api/portraits/men/48.jpg",
      "https://randomuser.me/api/portraits/men/51.jpg",
    ],
    interests: ["Wine", "Travel", "Reading", "Cooking", "Cycling"],
    prompts: [
      { question: "Best advice I've received...", answer: "Say yes to things that make you nervous" },
      { question: "I'm reading...", answer: "The Midnight Library and loving every page" },
      { question: "Together, we could...", answer: "Find the best tacos in the city, one place at a time." },
    ],
    verified: true,
  },
  {
    id: "9",
    name: "Mia",
    homeCity: "Atlanta, GA",
    age: 24,
    distance: "3 mi away",
    occupation: "Travel Blogger",
    bio: "32 countries, 1 suitcase. I find beauty in train stations and street food. Life's a trip — come along.",
    images: [
      "https://randomuser.me/api/portraits/women/63.jpg",
      "https://randomuser.me/api/portraits/women/66.jpg",
      "https://randomuser.me/api/portraits/women/69.jpg",
    ],
    interests: ["Travel", "Photography", "Street Food", "Writing", "Languages"],
    prompts: [
      { question: "Next destination on my list...", answer: "Japan in cherry blossom season" },
      { question: "I can't live without...", answer: "My camera and a window seat" },
      { question: "A random fact I love...", answer: "Octopuses have three hearts." },
    ],
    verified: true,
    matchNote: "Pack light and let's go. I'll show you somewhere you've never been.",
  },
  {
    id: "10",
    name: "Ethan",
    homeCity: "Marietta, GA",
    age: 30,
    distance: "7 mi away",
    occupation: "Startup Founder",
    bio: "Building things that matter. Failed 2x, succeeded 1x. Learner, runner, bad dancer but enthusiastic about it.",
    images: [
      "https://randomuser.me/api/portraits/men/22.jpg",
      "https://randomuser.me/api/portraits/men/25.jpg",
      "https://randomuser.me/api/portraits/men/28.jpg",
    ],
    interests: ["Startups", "Running", "Books", "Coffee", "Podcasts"],
    prompts: [
      { question: "My 5-year plan...", answer: "Exit one startup, start another, travel more" },
      { question: "I admire people who...", answer: "Do scary things anyway" },
      { question: "My go-to karaoke song...", answer: "Anything I can get the whole room singing." },
    ],
    verified: true,
  },
  {
    id: "11",
    name: "Luna",
    homeCity: "Atlanta, GA",
    age: 22,
    distance: "1 mi away",
    occupation: "Actress",
    bio: "Method actor, professional overthinker, and accidental plant killer. Theatre kid who never grew out of it.",
    images: [
      "https://randomuser.me/api/portraits/women/26.jpg",
      "https://randomuser.me/api/portraits/women/29.jpg",
      "https://randomuser.me/api/portraits/women/32.jpg",
    ],
    interests: ["Theatre", "Film", "Reading", "Yoga", "Coffee"],
    prompts: [
      { question: "The last thing that made me cry...", answer: "A dog commercial, obviously" },
      { question: "I could talk about...", answer: "Character motivation for hours" },
      { question: "A typical Friday night...", answer: "Dinner with friends, then pretending I'm not tired by 10." },
    ],
    verified: false,
    badges: ["oftenNoReply", "slowToReply"],
    likesYou: true,
    likedTarget: { kind: "prompt", index: 2 },
    matchNote: "You matched me! Now I'm somehow more nervous than before an audition.",
  },
  {
    id: "12",
    name: "Kai",
    homeCity: "Atlanta, GA",
    age: 27,
    distance: "9 mi away",
    occupation: "Marine Biologist",
    bio: "I study ocean currents and collect sea glass. More comfortable underwater than at parties. Passionate about our blue planet.",
    images: [
      "https://randomuser.me/api/portraits/men/59.jpg",
      "https://randomuser.me/api/portraits/men/62.jpg",
      "https://randomuser.me/api/portraits/men/65.jpg",
    ],
    interests: ["Ocean", "Diving", "Science", "Hiking", "Photography"],
    prompts: [
      { question: "Most amazing thing I've seen...", answer: "A whale shark in the wild. Life-changing." },
      { question: "My unpopular opinion...", answer: "The ocean is more interesting than outer space" },
      { question: "I geek out on...", answer: "Maps. Old ones, new ones, the ones in airports." },
    ],
    verified: true,
  },
  {
    id: "13",
    name: "Jade",
    homeCity: "Decatur, GA",
    age: 25,
    distance: "4 mi away",
    occupation: "Pediatric Nurse",
    bio: "I heal kids by day and do pottery by night. Big heart, strong coffee, cannot handle sad movie endings.",
    images: [
      "https://randomuser.me/api/portraits/women/12.jpg",
      "https://randomuser.me/api/portraits/women/15.jpg",
      "https://randomuser.me/api/portraits/women/18.jpg",
    ],
    interests: ["Pottery", "Kids", "Cooking", "Running", "Art"],
    prompts: [
      { question: "I'm basically a...", answer: "Human golden retriever" },
      { question: "Guilty pleasure...", answer: "Reality TV and premium ice cream at 11pm" },
      { question: "A green flag I look for...", answer: "You ask a follow-up question instead of waiting to talk." },
    ],
    verified: true,
  },
  {
    id: "14",
    name: "Finn",
    homeCity: "Atlanta, GA",
    age: 28,
    distance: "5 mi away",
    occupation: "Architect",
    bio: "I design spaces that make people feel things. Amateur bread baker and very serious chess player (not really). Gentle giant.",
    images: [
      "https://randomuser.me/api/portraits/men/88.jpg",
      "https://randomuser.me/api/portraits/men/91.jpg",
      "https://randomuser.me/api/portraits/men/94.jpg",
    ],
    interests: ["Architecture", "Chess", "Baking", "Museums", "Jazz"],
    prompts: [
      { question: "My most controversial take...", answer: "Comic Sans has its place and I'll die on this hill" },
      { question: "I'm happiest when...", answer: "There's fresh bread in the oven" },
      { question: "My simple pleasures...", answer: "Clean sheets, a good playlist and the first sip of coffee." },
    ],
    verified: false,
  },
  {
    id: "15",
    name: "Aria",
    basics: { ethnicity: ["Hispanic / Latino"] },
    homeCity: "Atlanta, GA",
    age: 23,
    distance: "2 mi away",
    occupation: "Professional Dancer",
    bio: "Ballet trained, hip-hop at heart. I express myself best when music is playing. Looking for someone with rhythm in their soul.",
    images: [
      "https://randomuser.me/api/portraits/women/33.jpg",
      "https://randomuser.me/api/portraits/women/36.jpg",
      "https://randomuser.me/api/portraits/women/39.jpg",
    ],
    interests: ["Dance", "Music", "Fitness", "Fashion", "Film"],
    prompts: [
      { question: "I feel most alive when...", answer: "On stage with the lights on" },
      { question: "Dealbreaker for me...", answer: "Someone who says they have no rhythm" },
      { question: "I'll know it's a match if...", answer: "We lose track of time on our first date." },
    ],
    verified: true,
    likesYou: true,
    likedTarget: { kind: "photo", index: 2 },
    matchNote: "Yes! Now tell me — what song are we dancing to first?",
    likeNote: "Your profile is so real and refreshing",
  },
];

export const MOCK_MATCHES: Match[] = [
  {
    id: "m1",
    profile: MOCK_PROFILES[1],
    matchedAt: "2025-04-30",
    lastMessage: "Can't wait for Saturday!",
    lastMessageTime: "2m ago",
    unreadCount: 2,
    matchNote: "We matched on travel photography!",
  },
  {
    id: "m2",
    profile: MOCK_PROFILES[3],
    matchedAt: "2025-04-29",
    lastMessage: "I'll cook you that pasta dish",
    lastMessageTime: "1h ago",
    unreadCount: 0,
  },
  {
    id: "m3",
    profile: MOCK_PROFILES[6],
    matchedAt: "2025-04-28",
    lastMessage: "Serif for body, sans-serif for headings. Fight me.",
    lastMessageTime: "3h ago",
    unreadCount: 1,
  },
  {
    id: "m4",
    profile: MOCK_PROFILES[10],
    matchedAt: "2025-04-27",
    lastMessage: undefined,
    lastMessageTime: undefined,
    unreadCount: 0,
  },
  {
    id: "m5",
    profile: MOCK_PROFILES[14],
    matchedAt: "2025-04-26",
    lastMessage: "My fave is anything by Childish Gambino",
    lastMessageTime: "Yesterday",
    unreadCount: 0,
  },
  {
    id: "m6",
    profile: MOCK_PROFILES[0],
    matchedAt: "2025-05-01",
    lastMessage: undefined,
    lastMessageTime: undefined,
    unreadCount: 0,
  },
];

export const MOCK_CHAT_MESSAGES: { [matchId: string]: ChatMessage[] } = {
  m1: [
    { id: "1", senderId: "jake", text: "Hey! Your travel photos are amazing btw", timestamp: "10:20 AM", isOwn: false },
    { id: "2", senderId: "me", text: "Thank you! I see you shoot film too, love that", timestamp: "10:22 AM", isOwn: true },
    { id: "3", senderId: "jake", text: "Yeah! There's something magical about it. Do you develop your own?", timestamp: "10:24 AM", isOwn: false },
    { id: "4", senderId: "me", text: "Not yet but I want to learn! Any good darkrooms nearby?", timestamp: "10:25 AM", isOwn: true },
    { id: "5", senderId: "jake", text: "There's one downtown! I could show you sometime", timestamp: "10:27 AM", isOwn: false },
    { id: "6", senderId: "me", text: "I'd love that! When are you free?", timestamp: "10:28 AM", isOwn: true },
    { id: "6a", senderId: "jake", text: "There's a film swap there Saturday afternoon. Want to come?", timestamp: "10:31 AM", isOwn: false },
    { id: "6b", senderId: "me", text: "Perfect, count me in! I'll bring my old Pentax", timestamp: "10:33 AM", isOwn: true },
    { id: "7", senderId: "jake", text: "Can't wait for Saturday!", timestamp: "2:15 PM", isOwn: false },
    { id: "8", senderId: "jake", text: "Also do you prefer morning or afternoon?", timestamp: "2:16 PM", isOwn: false },
  ],
  m2: [
    { id: "1", senderId: "marcus", text: "You mentioned you like Italian food in your profile!", timestamp: "Yesterday", isOwn: false },
    { id: "2", senderId: "me", text: "It's my weakness honestly. Pasta, pizza, all of it.", timestamp: "Yesterday", isOwn: true },
    { id: "3", senderId: "marcus", text: "What if I cooked for you on our first date?", timestamp: "Yesterday", isOwn: false },
    { id: "4", senderId: "me", text: "You had me at 'I'll cook'. What are you making?", timestamp: "Yesterday", isOwn: true },
    { id: "5", senderId: "marcus", text: "I'll cook you that pasta dish", timestamp: "1h ago", isOwn: false },
  ],
  m3: [
    { id: "1", senderId: "zara", text: "Serif or sans-serif? This is important.", timestamp: "Yesterday", isOwn: false },
    { id: "2", senderId: "me", text: "Depends on context. But I lean sans-serif.", timestamp: "Yesterday", isOwn: true },
    { id: "3", senderId: "zara", text: "Bold. I respect that but we need to discuss more.", timestamp: "Yesterday", isOwn: false },
    { id: "4", senderId: "zara", text: "Serif for body, sans-serif for headings. Fight me.", timestamp: "3h ago", isOwn: false },
  ],
  m5: [
    { id: "1", senderId: "aria", text: "Ok so the ice breaker got me thinking...", timestamp: "Yesterday", isOwn: false },
    { id: "2", senderId: "me", text: "What song makes you want to dance? Right?", timestamp: "Yesterday", isOwn: true },
    { id: "3", senderId: "aria", text: "Yes!! It changes literally every week for me", timestamp: "Yesterday", isOwn: false },
    { id: "4", senderId: "aria", text: "My fave is anything by Childish Gambino", timestamp: "Yesterday", isOwn: false },
  ],
};

export const MOCK_BOARDS: Board[] = [
  {
    id: "b1",
    memberIds: ["1", "3", "7"],
    title: "Coffee & Conversations",
    description: "For those who believe every great connection starts with a good cup.",
    members: 4821,
    posts: 312,
    category: "Lifestyle",
    emoji: "☕",
    trending: true,
  },
  {
    id: "b2",
    memberIds: ["2", "6", "9"],
    title: "Adventure Seekers",
    description: "Hiking, travel, and outdoor experiences. Find your adventure partner.",
    members: 6203,
    posts: 547,
    category: "Travel",
    emoji: "🏔️",
    trending: true,
  },
  {
    id: "b3",
    memberIds: ["4", "1"],
    title: "Foodie Dates",
    description: "Restaurant recommendations, cooking dates, and food adventures.",
    members: 8941,
    posts: 1230,
    category: "Food",
    emoji: "🍜",
    trending: false,
  },
  {
    id: "b4",
    memberIds: ["5", "11"],
    title: "Night Owls",
    description: "Late night conversations, 2am thoughts, finding your fellow insomniac.",
    members: 3156,
    posts: 892,
    category: "Social",
    emoji: "🌙",
    trending: false,
  },
  {
    id: "b5",
    memberIds: ["3", "13"],
    title: "Bookworms & Beyond",
    description: "Share your reading list, discuss stories, find your literary soulmate.",
    members: 5672,
    posts: 423,
    category: "Culture",
    emoji: "📚",
    trending: true,
  },
  {
    id: "b6",
    memberIds: ["6", "15"],
    title: "Music Lovers",
    description: "Share playlists, concert experiences, and find your music match.",
    members: 7344,
    posts: 876,
    category: "Music",
    emoji: "🎵",
    trending: false,
  },
];

export const MOCK_EVENTS: Event[] = [
  {
    id: "e1",
    title: "Singles Wine Tasting",
    description: "An intimate evening exploring 6 curated wines from around the world. Meet fellow wine lovers.",
    date: "Fri, May 9",
    time: "7:00 PM",
    location: "Vino Bar, Downtown",
    attendees: 24,
    category: "Food & Drink",
    free: false,
    price: "$35",
    hostImage: "https://randomuser.me/api/portraits/women/55.jpg",
  },
  {
    id: "e2",
    title: "Morning Yoga in the Park",
    description: "Start your weekend right with a group yoga session followed by coffee and connections.",
    date: "Sat, May 10",
    time: "8:30 AM",
    location: "Central Park, East Lawn",
    attendees: 38,
    category: "Wellness",
    free: true,
    hostImage: "https://randomuser.me/api/portraits/women/68.jpg",
  },
  {
    id: "e3",
    title: "Photography Walk: City at Dusk",
    description: "Explore the city with your camera as the sun goes down. All skill levels welcome.",
    date: "Sat, May 10",
    time: "6:00 PM",
    location: "Brooklyn Bridge",
    attendees: 15,
    category: "Arts",
    free: true,
    hostImage: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    id: "e4",
    title: "Cooking Class: Pasta from Scratch",
    description: "Learn to make authentic Italian pasta from a professional chef. Hands-on and delicious.",
    date: "Sun, May 11",
    time: "3:00 PM",
    location: "Chef's Kitchen Studio",
    attendees: 12,
    category: "Food & Drink",
    free: false,
    price: "$65",
    hostImage: "https://randomuser.me/api/portraits/men/75.jpg",
  },
  {
    id: "e5",
    title: "Board Game Mixer",
    description: "Casual evening of board games, laughs, and meeting new people. Beginners welcome!",
    date: "Thu, May 8",
    time: "6:30 PM",
    location: "The Social Lounge",
    attendees: 31,
    category: "Social",
    free: false,
    price: "$10",
    hostImage: "https://randomuser.me/api/portraits/men/22.jpg",
  },
];

// The challenges from docs/CHALLENGES_PLAN.md. They finish on their own;
// daily and weekly progress here is sample data until the server tracks it.
// Milestones the phone can check (photos, bio, match note, safety tips,
// first match, Great Chat) finish from the user's own data.
export const MOCK_CHALLENGES: Challenge[] = [
  { id: "d1", title: "Thoughtful Like", description: "Send a like with a note (20+ characters)", type: "daily", points: 10, likes: 1, progress: 1, total: 1, completed: true, icon: "edit-3" },
  { id: "d2", title: "No One Waiting", description: "Reply to every match who's waiting on you", type: "daily", points: 15, likes: 1, progress: 2, total: 6, completed: false, icon: "inbox" },
  { id: "d3", title: "Say Hello", description: "Send the first message to a new match", type: "daily", points: 10, likes: 1, progress: 0, total: 1, completed: false, icon: "message-circle" },
  { id: "w1", title: "Real Conversation", description: "Have a chat reach 10 messages, with each of you sending at least 4", type: "weekly", points: 30, likes: 3, progress: 7, total: 10, completed: false, icon: "message-square" },
  { id: "w2", title: "Quick Replier", description: "Reply within 24 hours to everyone who messages you this week", type: "weekly", points: 25, likes: 2, progress: 3, total: 4, completed: false, icon: "clock" },
  { id: "w3", title: "Steady Week", description: "Send a like or a message on 5 of the 7 days", type: "weekly", points: 20, likes: 2, progress: 3, total: 5, completed: false, icon: "calendar" },
  { id: "m1", title: "First Match", description: "Get your first match", type: "milestone", points: 25, progress: 0, total: 1, completed: false, icon: "heart" },
  { id: "m2", title: "Tell Your Story", description: "Write a bio and add 3 interests", type: "milestone", points: 25, progress: 0, total: 1, completed: false, icon: "book-open" },
  { id: "m3", title: "Picture Perfect", description: "Have 5 or more photos", type: "milestone", points: 25, progress: 0, total: 5, completed: false, icon: "image" },
  { id: "m4", title: "Leave a Note", description: "Set your match note", type: "milestone", points: 10, progress: 0, total: 1, completed: false, icon: "bookmark" },
  { id: "m5", title: "Stay Safe", description: "Open the safety tips", type: "milestone", points: 10, progress: 0, total: 1, completed: false, icon: "shield" },
  { id: "m6", title: "Great Chat", description: "Earn the Great Chat badge", type: "milestone", points: 75, likes: 3, progress: 0, total: 1, completed: false, icon: "award" },
];



// Sample reply history for the signed-in user. Of their last 10 replies, 2
// came 3 or more days late. These 6 matches are still waiting on a reply.
export const MOCK_REPLY_HISTORY = { recentReplies: 10, lateReplies: 2 };

// Sample numbers for the positive badges (see constants/greatChat.ts).
export const MOCK_POSITIVE_STATS = {
  chats: 9,
  quickReplies: 8,
  longChats: 2,
  weeksHoldingAllThree: 2,
};

export const MOCK_WAITING_ON_YOU: { profile: Profile; lastMessage: string; waitingDays: number }[] = [
  { profile: MOCK_PROFILES[7], lastMessage: "So are we still on for that taco place?", waitingDays: 4 },
  { profile: MOCK_PROFILES[8], lastMessage: "Haha okay your turn, best concert ever?", waitingDays: 5 },
  { profile: MOCK_PROFILES[9], lastMessage: "Hey! Loved your hiking photos", waitingDays: 6 },
  { profile: MOCK_PROFILES[11], lastMessage: "What are you up to this weekend?", waitingDays: 8 },
  { profile: MOCK_PROFILES[12], lastMessage: "Okay that's a great answer", waitingDays: 9 },
  { profile: MOCK_PROFILES[13], lastMessage: "Did you end up trying that ramen spot?", waitingDays: 11 },
];

// The signed-in user starts out in these boards.
export const MOCK_JOINED_BOARD_IDS = ["b1", "b2"];

export const MOCK_BOARD_POSTS: BoardPost[] = [
  {
    id: "p1", boardId: "b1", authorId: "1", time: "2h ago",
    text: "Best spot for a first-date coffee that isn't too loud? Asking for... me.",
    comments: [
      { id: "c1", authorId: "7", text: "Anywhere with a window seat. Easy to people-watch if it gets quiet.", time: "1h ago" },
      { id: "c2", authorId: "3", text: "Somewhere you can walk to a park after!", time: "45m ago" },
    ],
  },
  {
    id: "p2", boardId: "b1", authorId: "7", time: "Yesterday",
    text: "Hot take: oat milk is better than regular milk in a cortado.",
    comments: [{ id: "c3", authorId: "1", text: "Correct and I will not be taking questions.", time: "Yesterday" }],
  },
  {
    id: "p3", boardId: "b2", authorId: "2", time: "5h ago",
    text: "Planning a sunrise hike this Saturday. Any trails with a good view and a short drive?",
    comments: [{ id: "c4", authorId: "6", text: "The ridge loop! 40 min drive, worth it.", time: "4h ago" }],
  },
  {
    id: "p4", boardId: "b2", authorId: "9", time: "2 days ago",
    text: "Just got back from a week of camping. Ask me anything about packing light.",
    comments: [],
  },
  {
    id: "p5", boardId: "b3", authorId: "4", time: "3h ago",
    text: "Cooking date idea: each person brings one surprise ingredient.",
    comments: [{ id: "c5", authorId: "1", text: "Love this. Chaos in the best way.", time: "2h ago" }],
  },
  {
    id: "p6", boardId: "b4", authorId: "5", time: "1:12 AM",
    text: "Who else is wide awake thinking about whether fish get thirsty?",
    comments: [],
  },
  {
    id: "p7", boardId: "b5", authorId: "13", time: "Yesterday",
    text: "Currently reading something I can't put down. What's the last book that kept you up?",
    comments: [{ id: "c6", authorId: "3", text: "Anything by Sally Rooney, every time.", time: "Yesterday" }],
  },
  {
    id: "p8", boardId: "b6", authorId: "15", time: "6h ago",
    text: "Drop the song you'd play on a road trip first date.",
    comments: [{ id: "c7", authorId: "6", text: "Electric Feel. No notes.", time: "5h ago" }],
  },
];

// People in other cities, for browsing another city in Discover. Their
// distances are measured from their own city.
export const MOCK_CITY_PROFILES: Profile[] = [
  {
    id: "ny1",
    name: "Maya",
    basics: { ethnicity: ["White / Caucasian"] },
    homeCity: "Brooklyn, NY",
    age: 27,
    distance: "3 mi away",
    occupation: "Product Designer",
    bio: "Bodega coffee, long walks over the bridge, and gallery openings I pretend to understand.",
    images: [
      "https://randomuser.me/api/portraits/women/21.jpg",
      "https://randomuser.me/api/portraits/women/24.jpg",
      "https://randomuser.me/api/portraits/women/27.jpg",
    ],
    interests: ["Art", "Coffee", "Travel"],
    prompts: [
      { question: "My ideal Sunday is...", answer: "Flea market, then a slice" },
      { question: "My unpopular opinion...", answer: "Breakfast for dinner beats dinner for dinner." },
      { question: "The best trip I've taken...", answer: "A last-minute road trip with no plan at all." },
    ],
    verified: true,
    likesYou: true,
    likedTarget: { kind: "prompt", index: 0 },
    likeNote: "Your hiking photos are amazing. Visiting NYC soon?",
  },
  {
    id: "ny2",
    name: "Daniel",
    homeCity: "New York, NY",
    age: 29,
    distance: "2 mi away",
    occupation: "Chef",
    bio: "I cook for a living and still burn toast at home.",
    images: [
      "https://randomuser.me/api/portraits/men/41.jpg",
      "https://randomuser.me/api/portraits/men/44.jpg",
      "https://randomuser.me/api/portraits/men/47.jpg",
    ],
    interests: ["Cooking", "Wine", "Music"],
    prompts: [
      { question: "I'm known for...", answer: "Hosting dinner for twelve in a tiny apartment" },
      { question: "Together, we could...", answer: "Find the best tacos in the city, one place at a time." },
      { question: "A random fact I love...", answer: "Octopuses have three hearts." },
    ],
    verified: true,
  },
  {
    id: "ny3",
    name: "Priya",
    homeCity: "Queens, NY",
    age: 26,
    distance: "6 mi away",
    occupation: "Data Analyst",
    bio: "Subway-map nerd. Will plan our whole weekend in a spreadsheet.",
    images: [
      "https://randomuser.me/api/portraits/women/52.jpg",
      "https://randomuser.me/api/portraits/women/55.jpg",
      "https://randomuser.me/api/portraits/women/58.jpg",
    ],
    interests: ["Reading", "Hiking", "Coffee"],
    prompts: [
      { question: "A perfect date...", answer: "Trying a new neighborhood's food" },
      { question: "My go-to karaoke song...", answer: "Anything I can get the whole room singing." },
      { question: "A typical Friday night...", answer: "Dinner with friends, then pretending I'm not tired by 10." },
    ],
    verified: true,
  },
  {
    id: "ny4",
    name: "Chris",
    homeCity: "Jersey City, NJ",
    age: 30,
    distance: "8 mi away",
    occupation: "Architect",
    bio: "I notice the buildings so you don't have to.",
    images: [
      "https://randomuser.me/api/portraits/men/63.jpg",
      "https://randomuser.me/api/portraits/men/66.jpg",
      "https://randomuser.me/api/portraits/men/69.jpg",
    ],
    interests: ["Architecture", "Photography", "Film"],
    prompts: [
      { question: "Two truths and a lie...", answer: "I've lived in 4 countries, I can't swim, I love jazz" },
      { question: "I geek out on...", answer: "Maps. Old ones, new ones, the ones in airports." },
      { question: "A green flag I look for...", answer: "You ask a follow-up question instead of waiting to talk." },
    ],
    verified: true,
  },
  {
    id: "la1",
    name: "Sienna",
    homeCity: "Los Angeles, CA",
    age: 25,
    distance: "4 mi away",
    occupation: "Screenwriter",
    bio: "Writing rom-coms, hoping for some research material.",
    images: [
      "https://randomuser.me/api/portraits/women/36.jpg",
      "https://randomuser.me/api/portraits/women/39.jpg",
      "https://randomuser.me/api/portraits/women/42.jpg",
    ],
    interests: ["Film", "Writing", "Yoga"],
    prompts: [
      { question: "My simple pleasure...", answer: "Sunset at the beach after work" },
      { question: "My simple pleasures...", answer: "Clean sheets, a good playlist and the first sip of coffee." },
      { question: "I'll know it's a match if...", answer: "We lose track of time on our first date." },
    ],
    verified: true,
  },
  {
    id: "la2",
    name: "Mateo",
    homeCity: "Santa Monica, CA",
    age: 28,
    distance: "7 mi away",
    occupation: "Surf Instructor",
    bio: "Early mornings in the water, late nights at taco trucks.",
    images: [
      "https://randomuser.me/api/portraits/men/52.jpg",
      "https://randomuser.me/api/portraits/men/55.jpg",
      "https://randomuser.me/api/portraits/men/58.jpg",
    ],
    interests: ["Surfing", "Outdoors", "Travel"],
    prompts: [
      { question: "I'm looking for...", answer: "Someone who'll try anything once" },
      { question: "My unpopular opinion...", answer: "Breakfast for dinner beats dinner for dinner." },
      { question: "The best trip I've taken...", answer: "A last-minute road trip with no plan at all." },
    ],
    verified: true,
  },
];

/** Which sample people show up when browsing each city (its metro area). */
export const MOCK_CITY_DECKS: Record<string, string[]> = {
  "New York, NY": ["ny1", "ny2", "ny3", "ny4"],
  "Los Angeles, CA": ["la1", "la2"],
};

/** The sample user's home city. */
export const MOCK_HOME_CITY = "Atlanta, GA";
