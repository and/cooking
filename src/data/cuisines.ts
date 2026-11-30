// Cuisines you can choose to learn. Foundations (dal, rice, heat, salt) are shared by all.
// Which cuisines come next follows what India actually eats and searches for (see Credits: Swiggy, Justdial).
export interface Cuisine {
  id: string
  name: string
  /** live = lessons exist; soon = planned, not written yet. */
  status: 'live' | 'soon'
  examples: string
  /** Dish region values that belong to this cuisine. */
  regions: string[]
}

export const cuisines: Cuisine[] = [
  { id: 'north', name: 'North Indian (Punjabi)', status: 'live', examples: 'Dal tadka, rajma, chapati, tofu matar, aloo gobi, bhurji', regions: ['North India'] },
  { id: 'kerala', name: 'Kerala', status: 'live', examples: 'Thoran, mezhukkupuratti, egg roast, moru curry, appam, puttu', regions: ['Kerala'] },
  { id: 'southTiffin', name: 'South Indian tiffin (Tamil, Udupi)', status: 'soon', examples: 'Idli, dosa, sambar, rasam, upma, pongal', regions: [] },
  { id: 'hyderabadi', name: 'Hyderabadi & Andhra', status: 'soon', examples: 'Veg and egg biryani, pappu, gongura, bagara baingan', regions: [] },
  { id: 'gujarati', name: 'Gujarati', status: 'soon', examples: 'Dhokla, thepla, Gujarati dal, undhiyu', regions: [] },
  { id: 'bengali', name: 'Bengali', status: 'soon', examples: 'Shukto, cholar dal, dimer (egg) curry, luchi', regions: [] },
  { id: 'maharashtrian', name: 'Maharashtrian', status: 'soon', examples: 'Poha, varan bhaat, misal, pithla bhakri', regions: [] },
  { id: 'rajasthani', name: 'Rajasthani', status: 'soon', examples: 'Dal baati, gatte ki sabzi, ker sangri', regions: [] },
]

export interface Diet {
  id: string
  name: string
  status: 'live' | 'soon'
  note: string
}

export const diets: Diet[] = [
  { id: 'veg', name: 'Vegetarian', status: 'live', note: 'No meat, fish or eggs. Dairy (curd, ghee) is used.' },
  { id: 'egg', name: 'Vegetarian + egg', status: 'live', note: 'Adds egg dishes like egg roast and egg bhurji.' },
  { id: 'vegan', name: 'Vegan', status: 'soon', note: 'No dairy: needs swaps for curd and ghee.' },
  { id: 'nonveg', name: 'Non-vegetarian', status: 'soon', note: 'Chicken, fish and meat dishes.' },
]
export const dietById = Object.fromEntries(diets.map((d) => [d.id, d]))

/** A dish is an egg dish if eggs are one of its ingredients. */
export const isEggDish = (ingredients: string[]) => ingredients.includes('egg')

export const liveCuisines = cuisines.filter((c) => c.status === 'live')
export const cuisineById = Object.fromEntries(cuisines.map((c) => [c.id, c]))
