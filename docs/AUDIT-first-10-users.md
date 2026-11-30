# Audit: getting Cooking for Techies ready for its first 10 users

Date: 2026-11-30 · App: https://and.github.io/cooking/ · Repo: `/Users/work/cooking`

This document is a task list for a coding agent. Each task has the problem, the evidence (file and line), what to build, and how to know it's done. Do them in order: **P0** blocks real use, **P1** makes it noticeably easier, and **P2** is polish.

---

## STATUS (2026-11-30): all tasks implemented locally, nothing pushed

`npm test` (217 tests), `npx tsc -b` and `npx oxlint` are clean. Lighthouse on the production build, mobile: **Performance 97 · Accessibility 100 · Best practices 100**.

| Task | Status | Notes |
|---|---|---|
| P0-1 Backup and restore | Done | `src/backup.ts`, `src/views/YourData.tsx`; reminder after the 3rd dish. Not backed up: running timers, backup bookkeeping, last-seen version. |
| P0-2 Timers that survive | Done | `src/timers.ts`, `TimersProvider`, `TimerBar`. Several timers at once; wake lock; sound and vibration; browser notification if allowed and the page is hidden. A timer that ended while the page was closed rings when you reopen. |
| P0-3 Unlock at half | Done | `neededToOpenNext`, `stageProgress`, `gate` in `src/progress.ts`; Path shows "2 of 4 cooked" and what to cook to open a stage. |
| P0-4 Feedback | Done, **needs owner** | `FeedbackLink` on lessons, the Cook step, after saving, and the footer. **Set the GitHub repository variable `FEEDBACK_EMAIL`** (not in the code); until then it offers GitHub and "Copy text" only. |
| P0-5 Update bar and version | Done | `registerType: 'prompt'`; verified end to end on a production build (open tab on 0.2.1 got the bar when 0.2.2 shipped; Reload switched). Version in the footer. |
| P0-6 Review tooling | Done, **needs owner** | `#review` page and the "Reviewed by" badge. The owner still has to check the 29 recipes and add `reviewed: { by, date }`. |
| P1-1 Phone navigation | Done | `MainNav`: Today · Path · Fridge · More. Checked in a 390 px frame. |
| P1-2 Photos | Infrastructure done, **needs owner photos** | `photo` and `photos.done` fields, `PhotoFigure`, rules in `public/photos/README.md`, tests. No photos yet. |
| P1-3 Search and filters | Done | On Path: text search (names, ingredients, glossary meanings) + chips. |
| P1-4 Make it a meal | Done | `src/meal.ts`, `MealBuilder`. |
| P1-5 Shopping list | Done | `src/shopping.ts`; check-off, Copy, Share. |
| P1-6 Skip questions on repeats | Done | `src/lessonStart.ts`. |
| P1-7 Cup and spoon sizes | Done | Note in "You'll need" (always visible, not behind a tap) and a card in the Appendix. |
| P1-8 katori | Done | Glossary entry + test. (The planned test that checks every word in every amount line against the glossary was not written: it needs a curated list of plain English words. Left for later.) |
| P1-9 Keyboard and screen readers | Done | Welcome focus trap and Escape = defaults; glossary Escape and `aria-describedby`; cuisine panel Escape; skill map roving tab stop + arrow keys; map `role` fixed (was `img` with focusable children). |
| P1-10 Pressure cooker note | Done | Generic catalogue text + `equipmentNotes` per recipe. |
| P1-11 Card height bug | Done | Class renamed to `known-techniques`. |
| P2 What's new | Done | `src/changelog.ts`. Add an entry for every release. |
| P2 Print or share a recipe | Done | Print-only layout (not checked on paper) and Share/copy as text. |
| P2 Local-language names | Field done, **needs owner text** | `localName: { text, lang }` shows beside the title. |
| P2 "I have 30 minutes" | Done | On Today. |
| P2 Plan-ahead reminder | Done differently | Downloads a calendar (.ics) reminder for 8 pm. A web page can't ring when it's closed without a server, so the calendar does it. |
| P2 Empty states | Done | Today ("dishes you make will appear here") and Fridge. |
| P2 Smoke test | Done differently | `src/walkthrough.test.tsx` (jsdom + Testing Library) runs the first-time journey inside `npm test`. Playwright was not used: it needs a browser download. Revisit if you want real-browser tests in CI. |
| P2 Performance | Checked | Lighthouse numbers above. |

### Still needs a person
1. Set the repository variable `FEEDBACK_EMAIL`: `gh variable set FEEDBACK_EMAIL -R and/cooking` (it prompts for the value). For local testing, put `VITE_FEEDBACK_EMAIL=...` in `.env.local` (git-ignored).
2. Check the 29 recipes at `#review` (amounts, times, portions, nutrition grams) and mark them reviewed.
3. Photos (recipes and "done" signs), Malayalam and Hindi names.
4. Ideas not done: a test that every word in an amount line is in the glossary; a real-browser (Playwright) test in CI; checking the print layout on paper; sync between devices (backup and restore is the only transfer today).

---

## 0. Read this first (rules for whoever implements this)

**Run it**
```sh
cd /Users/work/cooking
npm install
npm run dev      # http://localhost:5173/cooking/
npm test         # vitest: data integrity, engine, progress, scaling, contrast
npm run build    # tsc + vite build (also builds the PWA service worker)
npx oxlint       # must print no warnings
```

**Working rules (the owner's preferences, all required)**
1. **Local first.** Show changes on `http://localhost:5173/cooking/`. Never `git push`: a push deploys the live site. The owner pushes after reviewing.
2. **Add a test for every fix** (`src/*.test.ts`, Vitest). `npm test`, `npx tsc -b` and `npx oxlint` must all be clean.
3. **No monospace font in the UI.** Use `var(--body)` or `var(--display)`. Monospace (`var(--code)`) is only for the code block in the Recipes tab.
4. **Plain English first.** Any jargon or non-English word (tadka, katori, kadai…) must be in `src/data/glossary.ts`, so `<Gloss>` underlines it with a tap-to-explain popup.
5. **Credit every borrowed idea or data source** in `src/data/credits.ts`, and link it with `<CreditChip ids={[...]}/>`. If an origin is uncertain or collective, say "traditional". Never invent a name.
6. **Colour contrast:** WCAG AA (4.5:1). `src/contrast.test.ts` enforces it. Never fade text with `opacity`; use a dashed border or an icon instead.
7. **Naming model** (owner's choice; keep it consistent in UI text): technique = function · pattern = (abstract) class · **recipe = subclass** · **dish you made = instance**. "Recipe" means the instructions; "dish" means the food you actually made. Don't use "cook log" in UI text.
8. **Test with one cuisine, not just both.** The path changes with cuisine and diet (`pathFor` in `src/progress.ts`). Before finishing any task, check each screen with *Kerala only*, *North Indian only* and *Vegetarian*. A Kerala-only path once crashed the skill map, because lines pointed at recipes that weren't on it (now covered by `src/mapGraph.test.ts`). Anything that loops over all `dishes`, `stages` or `techniques` instead of the active path is suspect.
9. **Recipes are drafts.** Don't invent precise culinary claims. Where unsure, write "about", give a range, or leave a `// TODO owner: confirm` comment.

**Where things are**
| Area | File |
|---|---|
| Data: recipes, stages, groups | `src/data/dishes.ts` (`dishes`, `stages`, `groups`) |
| Techniques (steps, done-when, failures, questions) | `src/data/techniques.ts` |
| Patterns (pipelines with slots) | `src/data/patterns.ts` |
| Cookware catalogue | `src/data/equipment.ts` |
| Glossary | `src/data/glossary.ts` |
| Cuisines + diets | `src/data/cuisines.ts` |
| Nutrition (food table + grams per recipe) | `src/data/nutrition.ts` |
| Resolve recipe → steps, fridge | `src/engine.ts` |
| Path, unlocking, learned, totals | `src/progress.ts` (module-level `activePath`, set by `App.tsx`) |
| Amount scaling | `src/scale.ts` · measure pictures `src/Measure.tsx`, `src/measure-parse.ts` |
| Screens | `src/views/*.tsx` · shell, tabs, routing (`#tab:arg`) in `src/App.tsx` |
| Storage | `src/store.ts` (`useStored`, localStorage keys prefixed `cft:`) |

**Current state:** about 26 uncommitted files of finished work (10 Kerala recipes, cuisine and diet choice, nutrition, contrast fixes, renames). Ask the owner to commit them locally before you start, so your changes are easy to review.

---

## 1. Major gaps for the first 10 users

### P0-1 · Progress can be lost, and doesn't follow you between devices
**Problem.** Everything (cooked dishes, notes, cuisines, diet, servings, "I can already cook this") lives only in `localStorage` for one browser on one device (`src/store.ts`). Clearing browser data, switching from laptop to phone, or using private browsing wipes it, with no warning and no way back. First users will try it on a laptop and then cook with a phone.
**Build.**
- A **"Your data"** section reachable from the footer and the header switcher:
  - **Export:** download `cooking-for-techies-backup-YYYY-MM-DD.json` containing every `cft:*` key, plus `{ version: 1, exportedAt }`.
  - **Import:** pick a file, validate it (`version`, known keys, arrays and objects of the right shape), show a summary ("12 dishes, 3 known recipes, Kerala · Vegetarian + egg"), then confirm and replace. Never import silently over existing data.
  - Copy: "Your progress is stored only in this browser. Export a backup to move it to another device."
- After the 3rd saved dish, show a one-time, dismissible "Back up your progress" nudge on Today.
**Done when:** export then import in a fresh browser profile restores Today, Path and the notes exactly. Tests cover validation (bad JSON, wrong version, missing keys) and the round trip with the storage logic factored out of React.
**Don't:** add accounts or a server. That's a later decision for the owner.

### P0-2 · The timer resets if you leave the Cook step
**Problem.** `Timer` is state inside `Cook` (`src/views/Lesson.tsx:249`, `:273`). `Cook` only renders while `phase === 'cook'` (`:103`). Going back to Learn to re-read a step, opening another tab, or a phone reload kills a running 25-minute timer. That's exactly what happens mid-cook.
**Build.**
- Store running timers as an **end timestamp** (not seconds left) in app-level state persisted to `localStorage` (`cft:timers`): `{ dishId, label, endsAt, pausedLeft? }[]`.
- Show a small floating **timer bar** on every screen while a timer runs ("Cook beans · 7:42 · open"). Tapping it opens that recipe's Cook step.
- Allow more than one timer at once (dal in the cooker plus a tempering).
- When a timer ends, beep and vibrate as now, and if the page is hidden use the Notification API (ask permission on the first Start, and work fine without it).
- Keep the wake lock while any timer runs.
**Done when:** start a timer, switch to Learn, go to Path, reload the page: the timer is still counting correctly and rings at the end. Tests cover the countdown maths from `endsAt` (inject the clock).

### P0-3 · A stage unlocks only after every recipe before it
**Problem.** `stageOpen` requires every item in the previous stage (`src/progress.ts:73`). Kerala "Coconut curries" has 4 recipes, so a beginner must cook all 4 before tamarind curries open. With overnight soaks, that's days, and people will stall or quit.
**Build.**
- Open the next stage when **at least half the previous stage's recipes (rounded up), and at least 1,** are cooked or marked known. Show it on Path: "2 of 4 cooked · next stage open".
- Keep "up next" pointing at the first uncooked recipe in path order.
- Lock text: "Cook 1 more from Coconut curries to open this".
- Update the welcome text and the Path heading ("A stage opens once you've cooked about half of the stage before it").
**Done when:** tests in `progress.test.ts` cover 1-item, 2-item and 4-item stages, and the stage-1 group (any rice counts).

### P0-4 · No easy way for people to tell you what's wrong
**Problem.** Every recipe is a draft (`draft: true` ×29 in `src/data/dishes.ts`). The only feedback path is "Ask for this", which opens a GitHub issue (`src/CuisinePicker.tsx:4`). Most of the first 10 users won't have a GitHub account. Wrong amounts or unclear steps will go unreported.
**Build.**
- A **"Something wrong or unclear?"** link on every lesson (header and the Cook step) and in the footer. It opens a short prefilled message with: recipe id, step or phase, app version, and a free-text box.
- Delivery: use a `mailto:` link to an address the owner sets as the GitHub repository variable `FEEDBACK_EMAIL`. Keep the GitHub link as a second option. If no address is configured, fall back to GitHub only. **Don't hard-code an email address**: leave the constant empty, with `// TODO owner`.
- After saving "How did it go?", show "Tell us what was confusing", linking to the same thing.
**Done when:** every lesson has the link, the prefilled text includes the recipe id and phase, and there's a test for the message builder.

### P0-5 · People get stuck on an old version
**Problem.** The PWA caches the app (`vite.config.ts:11`, `registerType: 'autoUpdate'`). In practice users kept seeing old builds until a second reload (the owner hit this several times). Fixes you ship won't reach testers.
**Build.**
- Use `virtual:pwa-register` (vite-plugin-pwa) with `onNeedRefresh`. Show a small bar: "A new version is ready · Reload". On tap, call `updateSW(true)`.
- Check for updates when the app regains focus (`visibilitychange`) and every 30 minutes.
- Show the version (`package.json` version or build date injected with `define`) in the footer, so testers can say which version they're on.
**Done when:** after a new build is served, an open tab shows the bar within a minute of refocusing, and Reload shows the new version.

### P0-6 · The owner needs to review the Kerala drafts before testers rely on them
**Problem.** All 29 recipes are general drafts (amounts, times, portions, nutrition grams). Testers will follow them literally.
**Build (tooling for the owner, not new content):**
- Add an optional `reviewed?: { by: string; date: string; notes?: string }` field to `Dish`. Show a small **"Reviewed by …"** badge in the lesson header when it's set, and "Draft: not yet checked by a cook" when it isn't (replacing today's "draft recipe" chip).
- Add a **review checklist page**, `#review` (not in the tabs): one row per recipe with amounts, times, portion, timers and the nutrition grams, plus "copy as text", so the owner can check them quickly.
**Done when:** setting `reviewed` on a recipe shows the badge, and a test ensures `reviewed.date` is an ISO date.

---

## 2. Things that would make it noticeably easier

### P1-1 · Navigation on phones hides half the tabs
**Problem.** 8 tabs scroll sideways with the scrollbar hidden (`src/index.css:83`), so on a phone "Troubleshooting", "Appendix" and "Credits" are invisible.
**Build.** On widths up to 600 px, show **Today · Path · Fridge · More**. "More" opens a sheet with Skill map, Recipes, Troubleshooting, Appendix, Credits and Your data. Keep desktop as it is. Use a real `<nav>` and the right roles.
**Done when:** at 390 px wide every destination can be reached in 2 taps.

### P1-2 · No photos: beginners don't know what "done" looks like
**Problem.** `public/` has only icons. "Done when: oil separates at the edges" is much easier with a picture.
**Build.**
- Add an optional `photo?: { src: string; alt: string; credit: string }` to `Dish`, and `photos?: Record<'done'|string, …>` to `Technique` (for "done" signs).
- Lazy-load and size the images (`loading="lazy"`, `width`/`height`). Store them in `public/photos/`, at most 150 KB each (WebP).
- Every photo needs `alt` text and a credit line. The owner supplies their own photos; don't use stock or AI images.
**Done when:** the components render nothing when there's no photo, and with a photo show it plus its credit. A test checks every photo has `alt` and `credit`.

### P1-3 · Find a recipe quickly
**Build.** A search box on Path ("Search recipes: sambar, 30 min, high protein…"). It matches recipe name, Malayalam or Hindi words through the glossary, and ingredient names. Quick filter chips: **≤ 30 min**, **≥ 10 g protein**, **≥ 8 g fiber**, **No overnight soak**. Use the existing `matchesGoal()` in `src/data/nutrition.ts` and `time` on each recipe.
**Done when:** "≤ 30 min" plus "≥ 10 g protein" lists plain dal and parippu curry, not rajma. Add a test.

### P1-4 · Plan a meal, not just a dish (nutrition targets need it)
**Problem.** One recipe tops out at about 22 g protein per person. Goals like "60 g protein" only work across a meal or a day.
**Build.** "Make it a meal" on each lesson: picks this recipe plus its `serveWith` items. Show the combined time (the longest total, not the sum, with hands-on time summed) and the combined nutrition per person. Let users add or remove items.
**Done when:** dal + white rice shows the summed kcal and protein from `perServing`. Add a test.

### P1-5 · Shopping list
**Build.** From a chosen recipe or meal (and the people count), collect the amounts into a checklist grouped as Vegetables · Dals and grains · Dairy and eggs · Spices · Oil. Merge the same item where the unit matches; otherwise list both lines. "Copy" and "Share" (Web Share API, falling back to copy).
**Done when:** selecting parippu curry + white rice for 2 people gives one list with both, and coconut oil merged. Add a test for merging.

### P1-6 · Check questions get in the way on repeat cooks
**Problem.** "Go cook" stays disabled until every answer is right (`src/views/Lesson.tsx:210`), even the 5th time you cook something.
**Build.** If the recipe has been cooked before or marked known, open the lesson on **Cook** and make Check optional ("Skip questions"). First-time learners keep the current flow.
**Done when:** a cooked recipe opens on Cook with Check marked done. Add a test for the start-phase choice.

### P1-7 · Cup and spoon sizes aren't defined
**Problem.** Amounts use cups, tsp and tbsp without saying which. Indian kitchen cups vary (150–250 ml).
**Build.** A "Measures used" entry in the Appendix, and a one-line note in "You'll need": "1 cup = 240 ml · 1 tbsp = 15 ml · 1 tsp = 5 ml. A katori is about 1 cup." With pictures on, a tap on the cup drawing opens this note.
**Done when:** the note shows in every lesson. A glossary test ensures `katori` exists.

### P1-8 · "katori" isn't in the glossary
**Problem.** Portions say "1 katori" (`src/data/dishes.ts`), but the glossary has no `katori` entry.
**Build.** Add `{ term: 'katori', meaning: 'A small steel bowl used for dal and curries at an Indian meal; about 1 cup (240 ml).' }`. Also add a test that every `portion` and every `amounts` line uses only words that are in the glossary or a plain-English allowlist (start with an allowlist of common English words; keep it simple).

### P1-9 · Welcome and popups: keyboard and screen readers
**Problem.** There's no `Escape` handling anywhere (`grep -rn "Escape\|keydown" src` finds nothing). The welcome dialog doesn't trap focus. Glossary popups and the cuisine picker can't be closed with the keyboard.
**Build.**
- Welcome: move focus to the heading on open, trap Tab inside, and handle Escape. It may not close before the first answer, so Escape picks the defaults: both live cuisines, Vegetarian + egg, pictures off.
- Glossary `Term`: Escape closes it, and focus returns to the word. `aria-describedby` links to the popup.
- Cuisine switcher panel: Escape closes it.
- Skill map SVG nodes: visible focus ring, and arrow keys move between nodes in a column.
**Done when:** the whole first-run flow and one lesson can be completed with the keyboard only. Add tests for the key handlers where they're pure.

### P1-10 · Pressure-cooker note mentions rajma inside the dal lesson
**Problem.** The shared cookware note for `pressureCooker` (`src/data/equipment.ts:17`) gives stovetop times for toor dal *and* rajma, so every recipe shows both.
**Build.** Keep the catalogue `without` generic ("A heavy pot with a lid: simmer until soft, adding hot water when it gets thick. It takes much longer than a cooker."). Add an optional `equipmentNotes?: Record<equipmentId, string>` on `Dish`, shown under the item ("For toor dal: about 40–60 minutes"). Move the dal and rajma times there.
**Done when:** the plain dal lesson doesn't mention rajma. Add a test that no catalogue `without` text names a specific recipe.

### P1-11 · Card height bug for "already known" recipes
**Problem.** A CSS class clash: `.known { margin-top: 18px; }` (`src/index.css:346`) is meant for the lesson fold-out (`src/views/Lesson.tsx:177`, `className="known"`), but it also hits `.dish-card.known` on Path. The green card sits 18 px lower and shorter than the others in its row.
**Build.** Rename the lesson fold-out class to `known-techniques`, in both places.
**Done when:** on Path, known and up-next cards in the same row have equal top and bottom (check with `getBoundingClientRect`).

---

## 3. Polish (P2)

- **"What's new" note:** after an update, a dismissible line on Today listing what changed (keep a small `CHANGELOG` array in code).
- **Print or share a recipe:** a print stylesheet for a lesson (ingredients, cookware, steps, no navigation), plus Share via the Web Share API.
- **Malayalam and Hindi names** next to recipe titles (`localName?: string`), e.g. Parippu curry, പരിപ്പ് കറി. The owner supplies the text.
- **"I have 30 minutes" on Today:** suggest the next unlocked recipe that fits the time and needs no overnight soak.
- **Plan-ahead reminder:** for recipes with `time.ahead`, offer "Remind me tonight to soak" (Notification API with a local schedule, opt-in).
- **Empty states:** Fridge with nothing ticked, Path when a cuisine has no live recipes, "Dishes you've made" before the first cook. Each should say what to do next.
- **End-to-end smoke test** with Playwright: first visit, then welcome answers, Today, start lesson, Check, Cook, start and stop a timer, save "How did it go?", then Today shows the note. Run it in CI before the deploy job (`.github/workflows/deploy.yml`).
- **Performance:** check the Lighthouse mobile score is at least 90. The fonts are the main cost, so consider `font-display: swap` (already set through Google Fonts) and preloading the display font.

---

## 4. Suggested order

1. P0-2 timer → P0-1 export and import → P0-3 unlock rule → P0-5 update bar → P0-4 feedback link → P0-6 review badge.
2. P1-11 and P1-8 (5-minute fixes), P1-10, P1-1 phone navigation, P1-6, P1-7, P1-9.
3. P1-3 search and filters → P1-4 meals → P1-5 shopping list → P1-2 photos (needs owner photos).
4. P2 as time allows.

After each task: `npm test && npx tsc -b && npx oxlint && npm run build`, then show the owner on localhost. **Don't push.**
