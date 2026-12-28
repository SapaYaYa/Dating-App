# Filter facts: statistics to show in Filters

Checked December 2026. Built in the app (`constants/filterFacts.ts`); change
the numbers in both places. **United States only** (not Canada or Mexico):
they describe the country, not who is on Finiti or in Atlanta. Opening in
another country needs its own numbers.

## Rules (decided)

- Show a fact only when the choice fits about 1 in 5 people or fewer.
- State the fact. Never predict how many matches someone will get.
- The vegan fact is welcoming, not a warning.
- Never talk anyone out of wanting commitment: no fact on relationship goal.
- Never on ethnicity, religion, orientation, kids or family plans.
- One fact at a time, with a "loosen" button and a "keep" button. After
  "keep" it stays away unless they narrow that filter further. After
  "loosen" it doesn't follow up with another fact.

## Height: share of people at every inch

Works for any range: add up the inches in the range for the gender in "Show
me". Example: men 6'0" to 7'0" is 16.6%, about 1 in 6; women 5'0" to 5'2" is
29.8%, too common for a fact. No height fact when both men and women are
shown.

| Height | Men | Women |
|---|---|---|
| 4'4" | 0.00% | 0.04% |
| 4'5" | 0.00% | 0.01% |
| 4'6" | 0.00% | 0.02% |
| 4'7" | 0.02% | 0.09% |
| 4'8" | 0.00% | 0.32% |
| 4'9" | 0.00% | 1.01% |
| 4'10" | 0.03% | 2.06% |
| 4'11" | 0.10% | 3.91% |
| 5'0" | 0.35% | 7.29% |
| 5'1" | 0.54% | 9.46% |
| 5'2" | 0.98% | 13.02% |
| 5'3" | 1.90% | 14.63% |
| 5'4" | 3.54% | 13.77% |
| 5'5" | 5.25% | 12.37% |
| 5'6" | 9.62% | 8.79% |
| 5'7" | 12.30% | 7.27% |
| 5'8" | 12.31% | 3.15% |
| 5'9" | 14.80% | 1.52% |
| 5'10" | 12.31% | 0.80% |
| 5'11" | 9.32% | 0.35% |
| 6'0" | 7.08% | 0.09% |
| 6'1" | 4.38% | 0.01% |
| 6'2" | 2.48% | 0.01% |
| 6'3" | 1.44% | 0.00% |
| 6'4" | 0.63% | 0.00% |
| 6'5" | 0.53% | 0.00% |
| 6'6" | 0.05% | 0.00% |
| 6'7" | 0.03% | 0.00% |

Average: men 5'9", women 5'4". CDC measurements of 8,601 people aged 20 to
59 (2017 to March 2020 and August 2021 to August 2023), combined with the
survey's weights. An inch covers everyone up to the next one (5'2" includes
5'2.9"). Real profiles will run taller, because people round up.

## Other filters with good numbers

| Filter answer | Men | Women | Source |
|---|---|---|---|
| High school | 35.3% | 27.1% | Census 2024 |
| Some college | 14.3% | 14.9% | Census 2024 |
| Associate's | 9.2% | 10.7% | Census 2024 |
| Bachelor's | 23.0% | 26.0% | Census 2024 |
| Master's | 6.1% | 11.1% | Census 2024 |
| Doctoral / PhD (with professional degrees) | 2.0% | 2.4% | Census 2024 |
| Drinking: never / sober (none in the past year) | 16.3% | 18.2% | CDC 2021 to 2023 |
| Drinking: rarely (less than monthly) | 19.4% | 29.9% | CDC 2021 to 2023 |
| Drinking: daily (every or nearly every day) | 9.4% | 3.9% | CDC 2021 to 2023 |
| Cigarettes: daily | 15.2% | 10.6% | CDC 2021 to 2023 |
| Marijuana: daily (20+ days a month; older data) | 10.4% | 5.1% | CDC 2017 to 2018 |
| Vegan (all adults) | 1% | 1% | Gallup 2023 |
| Vegetarian (all adults) | 4% | 4% | Gallup 2023 |
| Tattoos: exactly one (all adults, 32% minus 22%) | 10% | 10% | Pew 2023 |
| One zodiac sign | 1 in 12 | 1 in 12 | simple division |

Education is never-married people 25 and older, by highest level reached.
CDC drinking and smoking figures are ages 20 to 59. The Gallup gender split
is too small a sample to use.

## Good numbers, but never rare enough for a fact

- Politics: conservative 35%, moderate 33%, liberal 28% (Gallup 2025).
- Not smoking cigarettes: 80% of men, 87% of women (CDC).
- No tattoos: 73% of men, 62% of women (Pew 2023).

## No good number found

- Should have one, still missing: vaping, hookah, how often people
  exercise (the CDC's questions don't match our answers), pescatarian,
  keto, paleo, halal, kosher, gluten-free, number of tattoos beyond one,
  piercings, trade school, libertarian and progressive.
- No fair statistic exists: personality type, communication style, conflict
  style, chores, intimacy preferences, interests, dog or cat person.
- Left out on purpose: body type (would read as a comment on weight), age
  and distance (almost every normal range is under 1 in 5, so it would nag
  everyone).

## Sources

- CDC NHANES: body measures, alcohol, smoking, drug use, demographics,
  wwwn.cdc.gov/nchs/nhanes
- Check on height: CDC Series 3, Number 46, tables 10 and 12
  (www.cdc.gov/nchs/data/series/sr_03/sr03-046-508.pdf)
- Census, Educational Attainment 2024, table 2 (www2.census.gov)
- Gallup: news.gallup.com/poll/510038 (diet), 700499 (politics)
- Pew: tattoos, August 2023 (www.pewresearch.org/short-reads)
