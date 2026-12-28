import type { DiscoverFilters } from "@/components/FilterModal";

/**
 * Short US statistics shown in Filters when someone picks something rare.
 * Numbers, sources and rules: docs/FILTER_FACTS.md.
 */

/** Only choices that fit this percent of people or fewer get a fact. */
const RARE_PERCENT = 20;

const MIN_HEIGHT = 48;
const MAX_HEIGHT = 84;

/** Percent of US adults 20 to 59 at each inch, from 4'0" to 7'0" (CDC). */
const HEIGHT_PERCENT = {
  men: [
    0, 0, 0, 0, 0, 0, 0, 0.02, 0, 0, 0.03, 0.1,
    0.35, 0.54, 0.98, 1.9, 3.54, 5.25, 9.62, 12.3, 12.31, 14.8, 12.31, 9.32,
    7.08, 4.38, 2.48, 1.44, 0.63, 0.53, 0.05, 0.03, 0, 0, 0, 0,
    0,
  ],
  women: [
    0, 0, 0, 0, 0.04, 0.01, 0.02, 0.09, 0.32, 1.01, 2.06, 3.91,
    7.29, 9.46, 13.02, 14.63, 13.77, 12.37, 8.79, 7.27, 3.15, 1.52, 0.8, 0.35,
    0.09, 0.01, 0.01, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0,
  ],
};
const AVERAGE_HEIGHT = { men: `5'9"`, women: `5'4"` };

type Shares = Record<string, { men: number; women: number }>;

/** Highest level reached, never-married people 25 and older (Census 2024). */
const EDUCATION: Shares = {
  "High School": { men: 35.3, women: 27.1 },
  "Some College": { men: 14.3, women: 14.9 },
  "Associate's Degree": { men: 9.2, women: 10.7 },
  "Bachelor's Degree": { men: 23, women: 26 },
  "Master's Degree": { men: 6.1, women: 11.1 },
  "Doctoral / PhD": { men: 2, women: 2.4 },
};
const EDUCATION_LEVELS = Object.keys(EDUCATION);
const EDUCATION_TEXT: Record<string, string> = {
  "High School": "have a high school diploma as their highest level",
  "Some College": "have some college but no degree",
  "Associate's Degree": "have an associate's as their highest degree",
  "Bachelor's Degree": "have a bachelor's as their highest degree",
  "Master's Degree": "have a master's as their highest degree",
  "Doctoral / PhD": "have a doctorate or professional degree",
};

/** Ages 20 to 59 (CDC 2021 to 2023). "Sober" is counted as "Never". */
const DRINKING: Shares = {
  Never: { men: 16.3, women: 18.2 },
  Rarely: { men: 19.4, women: 29.9 },
  Daily: { men: 9.4, women: 3.9 },
};
const DRINKING_TEXT: Record<string, string> = {
  Never: "didn't drink at all in the past year",
  Rarely: "drink less than once a month",
  Daily: "drink every day or almost every day",
};

const CIGARETTES: Shares = { Daily: { men: 15.2, women: 10.6 } }; // CDC 2021 to 2023
const MARIJUANA: Shares = { Daily: { men: 10.4, women: 5.1 } }; // CDC 2017 to 2018

export type FactKey =
  | "heightRange"
  | "tattoos"
  | "smokingMarijuana"
  | "smokingCigarettes"
  | "drinking"
  | "diet"
  | "zodiac"
  | "educationLevel";

export interface FilterFact {
  /** Share of people the choice fits, used to tell if it was narrowed further. */
  percent: number;
  title: string;
  text: string;
  loosenLabel: string;
  /** What the loosen button changes. */
  loosen: Partial<DiscoverFilters>;
  keepLabel: string;
}

type Group = "men" | "women" | null;

const feet = (inches: number) => `${Math.floor(inches / 12)}'${inches % 12}"`;

const oneIn = (percent: number) =>
  percent < 1 ? "Fewer than 1 in 100" : `About 1 in ${Math.round(100 / percent)}`;

/** Facts are split by men and women only when just one of them is shown. */
function groupFor(lookingFor: readonly string[]): Group {
  if (lookingFor.length !== 1) return null;
  return lookingFor[0] === "Men" ? "men" : lookingFor[0] === "Women" ? "women" : null;
}

const peopleFor = (group: Group) => (group ? `US ${group}` : "US adults");

/** Total percent for the picked answers, or null if any has no good number. */
function shareOf(picked: readonly string[], shares: Shares, group: Group): number | null {
  if (!picked.length || picked.some((answer) => !shares[answer])) return null;
  return picked.reduce((sum, answer) => {
    const { men, women } = shares[answer];
    return sum + (group === "men" ? men : group === "women" ? women : (men + women) / 2);
  }, 0);
}

function heightFact(f: DiscoverFilters, group: Group): FilterFact | null {
  // Height differs too much between men and women for one shared number.
  if (!group || (f.heightMin <= MIN_HEIGHT && f.heightMax >= MAX_HEIGHT)) return null;
  const at = (inch: number) => HEIGHT_PERCENT[group][inch - MIN_HEIGHT] ?? 0;
  const share = (from: number, to: number) => {
    let sum = 0;
    for (let inch = from; inch <= to; inch++) sum += at(inch);
    return sum;
  };
  const percent = share(f.heightMin, f.heightMax);
  if (percent > RARE_PERCENT) return null;

  const openTop = share(f.heightMax + 1, MAX_HEIGHT) < 0.05;
  const openBottom = share(MIN_HEIGHT, f.heightMin - 1) < 0.05;
  const range =
    f.heightMin === f.heightMax ? feet(f.heightMin)
    : openTop ? `${feet(f.heightMin)} or taller`
    : openBottom ? `${feet(f.heightMax)} or shorter`
    : `between ${feet(f.heightMin)} and ${feet(f.heightMax)}`;

  // Widen one inch at a time toward the more common heights until the range
  // is no longer rare and fits about twice as many people.
  let min = f.heightMin;
  let max = f.heightMax;
  const target = Math.max(RARE_PERCENT + 0.5, percent * 2);
  while (share(min, max) < target) {
    const below = min > MIN_HEIGHT ? at(min - 1) : -1;
    const above = max < MAX_HEIGHT ? at(max + 1) : -1;
    if (below >= above) min--;
    else max++;
  }
  const wider = openTop ? `${feet(min)} and up` : openBottom ? `up to ${feet(max)}` : `${feet(min)} to ${feet(max)}`;

  return {
    percent,
    title: "Good to know",
    text: `${oneIn(percent)} ${peopleFor(group)} are ${range}. The average is ${AVERAGE_HEIGHT[group]}.`,
    loosenLabel: `Try ${wider}`,
    loosen: { heightMin: min, heightMax: max },
    keepLabel: "Keep mine",
  };
}

/** The fact for one filter's current choice, or null when there's nothing worth saying. */
export function getFilterFact(key: FactKey, f: DiscoverFilters): FilterFact | null {
  const group = groupFor(f.lookingFor);
  const people = peopleFor(group);

  const addAnswer = (field: Exclude<FactKey, "heightRange">, answer: string, percent: number, text: string): FilterFact | null =>
    percent > RARE_PERCENT ? null : {
      percent,
      title: "Good to know",
      text,
      loosenLabel: `Add ${answer}`,
      loosen: { [field]: [...f[field], answer] },
      keepLabel: "Keep mine",
    };

  switch (key) {
    case "heightRange":
      return heightFact(f, group);

    case "educationLevel": {
      const percent = shareOf(f.educationLevel, EDUCATION, group);
      if (percent === null) return null;
      const lowest = Math.min(...f.educationLevel.map((level) => EDUCATION_LEVELS.indexOf(level)));
      const next = EDUCATION_LEVELS[lowest - 1] ?? EDUCATION_LEVELS.find((level) => !f.educationLevel.includes(level));
      if (!next) return null;
      const what =
        f.educationLevel.length === 1 ? EDUCATION_TEXT[f.educationLevel[0]]
        : EDUCATION_LEVELS[lowest] === "Master's Degree" ? "have a master's or higher"
        : "match these education levels";
      return addAnswer(key, next, percent, `${oneIn(percent)} never-married ${people} 25 and older ${what}.`);
    }

    case "drinking": {
      const answers = [...new Set(f.drinking.map((answer) => (answer === "Sober" ? "Never" : answer)))];
      const percent = shareOf(answers, DRINKING, group);
      if (percent === null) return null;
      const next = answers.length > 1 || answers[0] === "Daily" ? "Regularly" : answers[0] === "Never" ? "Rarely" : "Never";
      const what = answers.length > 1 ? "match these answers" : DRINKING_TEXT[answers[0]];
      return addAnswer(key, next, percent, `${oneIn(percent)} ${people} ${what}.`);
    }

    case "smokingCigarettes": {
      const percent = shareOf(f.smokingCigarettes, CIGARETTES, group);
      if (percent === null) return null;
      return addAnswer(key, "Regularly", percent, `${oneIn(percent)} ${people} smoke cigarettes every day.`);
    }

    case "smokingMarijuana": {
      const percent = shareOf(f.smokingMarijuana, MARIJUANA, group);
      if (percent === null) return null;
      return addAnswer(key, "Regularly", percent, `${oneIn(percent)} ${people} use marijuana 20 or more days a month.`);
    }

    case "diet": // Gallup 2023
      if (f.diet.length !== 1) return null;
      if (f.diet[0] === "Vegan") {
        return {
          percent: 1,
          title: "You're in the right place 🌱",
          text: "Only about 1 in 100 Americans is vegan. Finding each other is why we're here.",
          loosenLabel: "Include vegetarians too",
          loosen: { diet: ["Vegan", "Vegetarian"] },
          keepLabel: "Just vegan",
        };
      }
      return f.diet[0] === "Vegetarian" ? addAnswer(key, "Vegan", 4, "About 1 in 25 Americans is vegetarian.") : null;

    case "tattoos": // Pew 2023
      return f.tattoos.length === 1 && f.tattoos[0] === "One"
        ? addAnswer(key, "A few", 10, "About 1 in 10 Americans has exactly one tattoo.")
        : null;

    case "zodiac": {
      const signs = f.zodiac.length;
      if (signs !== 1 && signs !== 2) return null;
      return {
        percent: (signs * 100) / 12,
        title: "Good to know",
        text: signs === 1 ? "One sign is about 1 in 12 people." : "Two signs are about 1 in 6 people.",
        loosenLabel: "Any sign",
        loosen: { zodiac: [] },
        keepLabel: "Keep mine",
      };
    }
  }
}
