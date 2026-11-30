import type { Credit } from './types'

// Every idea this project borrows, credited to the people behind it.
// Rule: if the origin is uncertain or collective, say so. Never invent a name.
export const credits: Credit[] = [
  {
    id: 'nosrat',
    concept: 'Teach the principles, not just recipes',
    who: 'Samin Nosrat',
    work: 'Salt, Fat, Acid, Heat (2017)',
    url: 'https://www.saltfatacidheat.com/',
    note: 'Cooking framed as a few elements you learn to control. Our salt timing, heat control and finishing ideas follow this thinking.',
  },
  {
    id: 'ruhlman',
    concept: 'Cooking as ratios',
    who: 'Michael Ruhlman',
    work: 'Ratio: The Simple Codes Behind the Craft of Everyday Cooking (2009)',
    url: 'https://ruhlman.com/',
    note: 'Inspired the idea that a pattern can be written as proportions you scale.',
  },
  {
    id: 'chu',
    concept: 'An engineer’s view of recipes, and the inspiration for our name',
    who: 'Michael Chu',
    work: 'Cooking For Engineers (cookingforengineers.com, since 2004)',
    url: 'https://www.cookingforengineers.com/',
    note: 'Known for tabular recipe diagrams that show how ingredients combine. Our name, “Cooking for Techies”, is a nod to his site.',
  },
  {
    id: 'currymap',
    concept: 'One fixed method order, “ready” signs, fix-it tips, scored practice',
    who: 'BIG BANG! Spices',
    work: 'The Curry Map™ Recipe Vault',
    url: 'https://www.bigbangspices.co.uk/products/the-curry-map-12-recipe-vault',
    note: 'Every curry follows the same stages; you score each attempt and improve one thing. Our lesson Log screen is built on this idea.',
  },
  {
    id: 'duolingo',
    concept: 'Bite-sized, game-like daily lessons',
    who: 'Duolingo (Luis von Ahn and Severin Hacker)',
    work: 'Duolingo',
    url: 'https://www.duolingo.com/',
  },
  {
    id: 'parsnip',
    concept: 'Duolingo-style learning applied to cooking',
    who: 'Parsnip',
    work: 'Parsnip: Learn to Cook',
    url: 'https://www.parsnip.ai/',
    note: 'Its reviewers taught us what to avoid too: quizzing before teaching.',
  },
  {
    id: 'gof',
    concept: 'Favour composition over inheritance',
    who: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    work: 'Design Patterns: Elements of Reusable Object-Oriented Software (1994)',
    note: 'Why our dishes are pipelines of techniques, not a deep class tree.',
  },
  {
    id: 'ericsson',
    concept: 'Deliberate practice: focused attempts with feedback, one weakness at a time',
    who: 'K. Anders Ericsson (with Ralf Krampe and Clemens Tesch-Römer; later Robert Pool)',
    work: 'The Role of Deliberate Practice in the Acquisition of Expert Performance (1993); Peak (2016)',
    note: 'The “fix one thing next time” note in every cook log.',
  },
  {
    id: 'skilltree',
    concept: 'Skill trees and prerequisite maps',
    who: 'Role-playing game tradition; in learning apps, popularised by tools such as Khan Academy’s knowledge map',
    work: 'Collective game-design and education practice',
    note: 'No single inventor.',
  },
  {
    id: 'miseenplace',
    concept: 'Mise en place: everything in its place before the heat goes on',
    who: 'Classical French professional kitchens',
    work: 'Kitchen tradition, codified in the brigade system associated with Auguste Escoffier',
    note: 'A tradition, not one person’s invention.',
  },
  {
    id: 'kerala',
    concept: 'Thoran, mezhukkupuratti, moru curry, egg roast, coconut-oil tempering',
    who: 'Home cooks of Kerala',
    work: 'Traditional Kerala home cooking, which varies by district and by family',
    note: 'These dishes have no single inventor. The versions here are general drafts, to be corrected by people who cook them.',
  },
  {
    id: 'north',
    concept: 'Tadka, bhuna, dal tadka, rajma, aloo gobi, bhurji',
    who: 'Home cooks of North India',
    work: 'Traditional North Indian home cooking',
    note: 'Collective tradition. Tofu in place of paneer is this project’s own personal choice, not a traditional rule.',
  },
  {
    id: 'popularity',
    concept: 'Which cuisines to add next',
    who: 'Swiggy and Justdial (public reports)',
    work: '“How India Swiggy’d 2025” annual report; Justdial food search trends',
    url: 'https://www.swiggy.com/corporate/press-release/how-india-swiggyd-2025-a-feast-for-the-fast-the-foodie-and-the-future/',
    note: 'Biryani, idli and dosa top national orders; regional searches lean Gujarati, Maharashtrian, Andhra and Udupi. We used these signals to order the “coming soon” cuisines.',
  },
  {
    id: 'reviewers',
    concept: 'What learners actually struggle with',
    who: 'App Store and Google Play reviewers',
    work: 'Reviews of cooking-learning apps, read November 2026',
    note: 'Their complaints (quizzes before teaching, US-only units, no vegetarian depth, paywalls) shaped this design.',
  },
]

export const creditById = Object.fromEntries(credits.map((c) => [c.id, c]))
