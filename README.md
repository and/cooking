# Cooking for Techies

Learn Kerala and North Indian home cooking the way you learned to code: small reusable **techniques**, combined into **patterns**, configured into **dishes**. Vegetarian + egg. Tofu instead of paneer.

**Live prototype:** https://and.github.io/cooking/

This is a concept prototype to visualise the idea. It is not the finished app yet.

## The model

| Code idea | Cooking idea | Example |
|---|---|---|
| function | **Technique**: learn once, reuse everywhere | Kerala tempering, onion bhuna |
| class | **Pattern**: a pipeline of techniques with open slots | Thoran = tempering → *vegetable* → salt late → coconut → dry finish |
| config | **Dish**: a pattern with its slots filled and some steps overridden | Cabbage thoran, beans thoran |
| instance | **Cook log**: one real attempt, scored, with one thing to fix next time | Tuesday's thoran: "too watery, salt later" |

Dishes are built by **composition, not deep inheritance**. Egg roast is a masala-curry pattern with Kerala tempering swapped in, so it belongs to two families at once. One technique learned (onion bhuna) unlocks both Kerala egg roast and North Indian curries.

## The path

1. Foundations: heat, salt timing, mise en place, pressure cooker
2. Tempering: dal tadka, cabbage thoran
3. Kerala dry: thoran variants, mezhukkupuratti
4. The bridge: egg roast (teaches the masala base)
5. Kerala wet: moru curry
6. North masala: tofu matar, bhurji, aloo gobi, rajma
7. Finishing and fixing

Each lesson goes **Learn → Check → Cook → Log**. It never quizzes you on something it has not taught yet.

## What's in the prototype

- **Skill map**: mark techniques as learned and watch dishes unlock.
- **Dish classes**: each dish shown as inherited, swapped, slot and override blocks, with a code view.
- **Try a lesson**: cabbage thoran end to end, with a timer and a cook log (stored on your device only).
- **Fridge**: tick ingredients and get dishes, including new ones improvised from pattern slots.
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

Content lives in `src/data/` (techniques, patterns, dishes, credits) as typed data, separate from the UI. The engine (`src/engine.ts`) resolves dishes into steps, tracks unlocks and matches the fridge.

## License

Code: MIT. Credited works belong to their authors. This project only references them.
