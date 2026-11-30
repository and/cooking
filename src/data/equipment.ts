// Cookware, explained for beginners: why you need it, and what to use if you don't have it.
// Draft notes, to be corrected by people who cook these daily.
export interface Equipment {
  id: string
  name: string
  why: string
  without: string
}

export const equipment: Equipment[] = [
  { id: 'heavyPot', name: 'Heavy-bottomed pot with a tight lid (1–2 litres)', why: 'A thick base spreads the heat so rice doesn’t burn on the bottom; a tight lid keeps the steam in, which is what cooks the rice.', without: 'Any pot with a lid on the lowest flame. If the lid is loose, put a sheet of foil under it to seal.' },
  { id: 'rinseBowl', name: 'Bowl for rinsing and soaking', why: 'You swirl the rice in water and pour off the cloudy water a few times.', without: 'A sieve under the tap, or rinse in the cooking pot itself.' },
  { id: 'pressureCookerOpt', name: 'Or a pressure cooker', why: 'Faster and hands-off: many homes cook everyday rice this way.', without: 'Not needed: the pot method works fine.' },
  { id: 'fork', name: 'Fork for fluffing', why: 'Lifts and separates the grains without crushing them.', without: 'A flat spoon, lifted gently from the bottom.' },
  { id: 'largePot', name: 'Large pot (3 litres or more)', why: 'Matta rice swells a lot and is boiled in plenty of water, like pasta.', without: 'Use your biggest pot and top up with boiling water as it reduces.' },
  { id: 'colander', name: 'Colander or strainer', why: 'To drain the cooking water from matta rice.', without: 'Hold the lid slightly open over the sink and tip the water out slowly. Use a cloth: the steam burns.' },
  { id: 'pressureCooker', name: 'Pressure cooker (2–3 litres)', why: 'Cooks dal and beans soft in a fraction of the time.', without: 'A heavy pot with a lid: simmer until soft, adding hot water when it gets thick. It takes much longer than a cooker; the note under this recipe says how long.' },
  { id: 'tadkaPan', name: 'Small pan or tadka ladle', why: 'A little oil heats fast in a small pan, and you can pour the tempering straight onto the dal.', without: 'Your smallest pan, or a steel ladle held over the flame.' },
  { id: 'kadai', name: 'Wide pan or kadai (with a lid if you have one)', why: 'A wide surface lets water escape, so vegetables fry instead of steaming.', without: 'Any wide frying pan. Use a plate as a lid if a step needs one.' },
  { id: 'knifeBoard', name: 'Knife and chopping board', why: 'Even, small pieces cook evenly.', without: 'Kitchen scissors work well for beans.' },
  { id: 'grater', name: 'Grater', why: 'Grated beetroot cooks in minutes and mixes evenly with coconut.', without: 'Chop it very finely: it will need a few more minutes.' },
  { id: 'saucepan', name: 'Saucepan', why: 'For boiling eggs or gently warming curd.', without: 'Any small pot.' },
  { id: 'whisk', name: 'Whisk or fork', why: 'Smooth curd is less likely to split when it warms.', without: 'Shake the curd and water together in a closed jar.' },
  { id: 'tofuPress', name: 'A plate and something heavy (to press tofu)', why: 'Squeezes water out so the tofu sears and holds its shape.', without: 'A few heavy books in a plastic bag, or a cast-iron pan. Extra-firm tofu needs less pressing.' },
  { id: 'nonstick', name: 'Non-stick or iron pan', why: 'Eggs and tofu don’t stick, so they stay in soft pieces.', without: 'Any pan with a little more oil; keep things moving.' },
  { id: 'beatBowl', name: 'Bowl and fork for beating eggs', why: 'Evenly beaten eggs scramble evenly.', without: 'Beat them in a mug.' },
  { id: 'soakBowl', name: 'Bowl for soaking overnight', why: 'Dried beans roughly triple in size; they need room and plenty of water.', without: 'Soak them in the pressure cooker itself.' },
  { id: 'kneadBowl', name: 'Wide bowl or plate for kneading', why: 'Room to mix flour and water without spilling.', without: 'A clean kitchen counter.' },
  { id: 'chaklaBelan', name: 'Rolling board and pin (chakla-belan)', why: 'A thin pin and a round board make it easy to roll evenly.', without: 'Any rolling pin on a clean counter, or a smooth round bottle.' },
  { id: 'tawa', name: 'Tawa or flat pan', why: 'A hot, flat, heavy surface cooks chapatis fast and evenly.', without: 'A heavy flat frying pan.' },
  { id: 'tongs', name: 'Tongs (optional, for puffing)', why: 'To hold the chapati over the flame so it puffs up.', without: 'Press the edges gently with a folded cloth while it’s on the tawa.' },
  { id: 'grinder', name: 'Mixer grinder or blender (small jar)', why: 'Grinds coconut and spices into a paste in seconds.', without: 'Pound it in a mortar and pestle, or use desiccated coconut soaked in a little hot water.' },
  { id: 'blender', name: 'Blender or mixer grinder', why: 'Grinds soaked rice and coconut into a smooth batter.', without: 'Ready-made batter from a shop skips this step.' },
  { id: 'appachatti', name: 'Appachatti, or a small non-stick wok with a lid', why: 'The curved shape lets you swirl batter up the sides for thin, lacy edges.', without: 'A small non-stick kadai with a lid: the edges will be less lacy, but it works.' },
  { id: 'puttuMaker', name: 'Puttu maker (puttu kutti)', why: 'Steam rises up through the tube and cooks the layers of flour and coconut.', without: 'A steamer with a small steel cup or tumbler, or an idli steamer: press the layers in, steam, and tip out.' },
  { id: 'mixer', name: 'Mixer for breaking lumps (optional)', why: 'A quick pulse breaks up lumps in the damp flour.', without: 'Rub the flour between your fingers.' },
]

export const equipmentById = Object.fromEntries(equipment.map((e) => [e.id, e]))
