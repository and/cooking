# Cooking for Techies

Learn Indian home cooking the way you learned to code: small reusable **techniques**, combined into **patterns**, specialised into **recipes**. Pick the cuisines you want (Kerala and North Indian live, more coming). Vegetarian and egg.

**App:** https://and.github.io/cooking/

### Install it on your phone
Open the link, then:
- **Android (Chrome):** menu ⋮ → *Add to Home screen* / *Install app*.
- **iPhone (Safari):** Share → *Add to Home Screen*.

It works offline after the first visit. Your progress is stored on your device only: no account, no tracking.

## The model

| Code idea | Cooking idea | Example |
|---|---|---|
| function | **Technique**: learn once, reuse everywhere | Kerala tempering, onion bhuna |
| abstract class | **Pattern**: a pipeline of techniques with open slots | Thoran = tempering → *vegetable* → salt late → coconut → dry finish |
| subclass | **Recipe**: a pattern with its slots filled and some steps swapped or overridden | `class CabbageThoran extends Thoran` |
| instance | **Dish**: the food you actually made, one time, with your notes: a score and one thing to fix | Tuesday's `new CabbageThoran()`: "too watery, salt later" |

Dishes are built by **composition, not deep inheritance**. Egg roast is a masala-curry pattern with Kerala tempering swapped in, so it belongs to two families at once. One technique learned (onion bhuna) unlocks both Kerala egg roast and North Indian curries.

## The path

1. Foundations: heat, salt timing, prep, pressure cooker, rice. First full meal: dal + rice (pick everyday white Sona Masoori, Kerala matta or basmati)
2. Tempering: dal tadka, cabbage thoran
3. Kerala dry: thoran variants, mezhukkupuratti
4. The bridge: egg roast (teaches the masala base)
5. Kerala curries: moru curry
6. Chapati: dough, rolling, tawa
7. North masala: tofu matar, bhurji, aloo gobi, rajma
8. Kerala breakfasts: appam, puttu
9. Finishing and fixing

Every dish says what to **serve it with**, so you cook meals, not just dishes.

Each lesson goes **Learn → Check → Cook → Log**. It never quizzes you on something it has not taught yet.

## What's in the app

- **Choose your cuisines**: on first visit, pick what to learn. North Indian (Punjabi) and Kerala are live; South Indian tiffin, Hyderabadi & Andhra, Gujarati, Bengali, Maharashtrian and Rajasthani are coming soon ("Ask for this" opens a GitHub issue). Foundations are shared; each cuisine is its own track. Pick a diet too (vegetarian, or vegetarian + egg). Change both any time from the header.
- **Already know a recipe?** Tap "I can already cook this": it counts as done and unlocks the next steps. Undo any time.
- **Cookware**: every dish lists what to get out; tap an item for why you need it and what to use if you don't have one.
- **Timers that keep running**: leave the Cook step, switch screens or reload; a bar shows them everywhere.
- **Search and filters** on Path: by name, ingredient or word meaning; ≤ 30 min, ≥ 10 g protein, ≥ 8 g fiber, no overnight soak.
- **Make it a meal**: combine recipes, see nutrition and time for the plate, get a shopping list (check off, copy, share).
- **Your data**: back up and restore your progress (it lives only in your browser).
- **Print or share** any recipe; remind yourself to soak by adding a calendar reminder.
- **Today**: your next dish, things to cook again (with last time's "fix next time" note), progress.
- **Path**: 9 stages. A stage opens once every dish in the stage before it is cooked. Locked lessons can still be read.
- **Lessons for all 19 dishes**: ingredients scaled to however many people you cook for (default 1), the techniques that are new to you (the ones you know are folded away), check questions only on what was taught, a step-by-step cook mode with timers that beep and keep the screen on, and a log.
- **Measuring pictures**: on first visit the app asks whether pictures help you. If yes, every cup, teaspoon and tablespoon amount gets a drawing: the cup or spoon split into equal parts with the right number filled (¼ cup = 4 parts, 1 filled). A switch in each lesson turns it on or off.
- **Real progress**: a technique counts as learned only once you've cooked a dish that uses it (or you tick "I already know this" on the skill map).
- **Skill map**: see how techniques feed patterns and dishes.
- **Recipes**: each recipe as inherited, swapped, slot and override blocks, with a code view.
- **Fridge**: tick ingredients and get dishes, including new ones improvised from pattern slots.
- **Troubleshooting**: a searchable symptom → cause → fix table ("bitter", "watery", "flat").
- **Appendix**: search and A–Z, plain-English meanings for every kitchen or non-English word. In the app these words are underlined: tap to see the meaning.
- **Credits**: where every idea comes from.

All recipes are **drafts**: general versions, not any one family's or district's recipe. Corrections are welcome. Please open an issue.

## Credits

Nothing here is invented from scratch. Full list in the app (Credits tab) and in [`src/data/credits.ts`](src/data/credits.ts).

- **Samin Nosrat**, *Salt, Fat, Acid, Heat*: teach principles, not just recipes.
- **Michael Ruhlman**, *Ratio*: cooking as proportions.
- **Michael Chu**, [Cooking For Engineers](https://www.cookingforengineers.com/): an engineer's view of recipes, and the inspiration for this project's name.
- **BIG BANG! Spices**, [The Curry Map™](https://www.bigbangspices.co.uk/products/the-curry-map-12-recipe-vault): one fixed method order, "ready" signs, fix-it tips, scored practice.
- **Duolingo** (Luis von Ahn, Severin Hacker): bite-sized game-like lessons. **Parsnip**: the same idea applied to cooking.
- **Gamma, Helm, Johnson, Vlissides**, *Design Patterns*: favour composition over inheritance.
- **K. Anders Ericsson** et al.: deliberate practice, fixing one weakness at a time.
- **Role-playing games and learning tools** such as Khan Academy's knowledge map: skill trees and prerequisites (collective, no single inventor).
- **Classical French kitchens**: mise en place (a tradition).
- **Home cooks of Kerala and North India**: the techniques and dishes themselves. These are collective traditions with no single inventor.
- **App Store and Google Play reviewers** of cooking apps: their complaints shaped this design.

If a credit is missing or wrong, please open an issue.

## Run locally

```sh
npm install
npm run dev     # http://localhost:5173/cooking/
npm test        # data integrity + engine tests
npm run build
```

Content lives in `src/data/` (techniques, patterns, dishes, glossary, credits) as typed data, separate from the UI. The engine (`src/engine.ts`) resolves dishes into steps and matches the fridge. `src/progress.ts` derives what you've learned from your cook logs and opens stages.

## License

Code: MIT. Credited works belong to their authors. This project only references them.
