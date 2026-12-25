// Craving / mood understanding: a small lexicon + negation + valence scoring.
// Output drives template choice, cuisine nudges, spice level and time limits.

// Each entry: terms that trigger it, and its effects.
//   tags: descriptive labels shown to the user
//   templates: {templateId: boost}
//   cuisines: {cuisineId: boost}
//   spice: desired chili level 0-3 (null = no opinion)
//   maxMinutes, dessert, diet, weight ("light"|"heavy")
const LEXICON = [
  { key: "cozy", terms: ["cozy", "cosy", "warm", "warming", "hearty", "snuggly", "rainy", "cold", "freezing", "winter", "chilly", "soul"], tags: ["cozy"], templates: { stew: 3, "noodle-soup": 3, curry: 2, "sheet-pan": 1 }, weight: "heavy" },
  { key: "comfort", terms: ["comfort", "comforting", "sad", "bad day", "rough day", "heartbroken", "lonely", "homesick", "nostalgic", "mom", "grandma", "home cooking", "homestyle"], tags: ["comfort"], templates: { stew: 2, "fried-rice": 2, pasta: 2, "egg-dish": 1, "noodle-soup": 2 }, weight: "heavy" },
  { key: "light", terms: ["light", "fresh", "healthy", "clean", "summer", "hot out", "salad", "lean", "low fat", "low-fat", "low calorie", "low-calorie", "calories", "detox", "diet", "low cal", "low-cal", "refreshing", "bright"], tags: ["light"], templates: { salad: 3, "rice-bowl": 2, "stir-fry": 1, "seared-pan-sauce": 1, noodles: 1 }, weight: "light" },
  { key: "heavy", terms: ["heavy", "rich", "indulgent", "decadent", "gut bomb", "greasy", "starving", "famished", "hangry", "big", "filling", "stuffed"], tags: ["rich"], templates: { pasta: 2, "fried-rice": 2, tacos: 1, toast: 1, curry: 1 }, weight: "heavy" },
  { key: "spicy", terms: ["spicy", "spice", "hot", "fiery", "kick", "heat", "burn", "chili", "chilli", "sweat", "mala", "maewoon", "spicey"], tags: ["spicy"], spice: 3, templates: { stew: 1, curry: 1, "stir-fry": 1, noodles: 1 } },
  { key: "mild", terms: ["mild", "not spicy", "no spice", "kid", "kids", "picky"], tags: ["mild"], spice: 0 },
  { key: "quick", terms: ["quick", "fast", "lazy", "tired", "exhausted", "no time", "hurry", "easy", "simple", "15 minutes", "15 min", "weeknight", "minimal effort", "low effort", "can't be bothered", "rushed", "busy", "dead"], tags: ["quick"], maxMinutes: 20, templates: { "egg-dish": 2, "fried-rice": 2, toast: 2, "stir-fry": 2, noodles: 1 } },
  { key: "fancy", terms: ["fancy", "impress", "date", "date night", "romantic", "special", "anniversary", "celebrate", "celebrating", "dinner party", "guests", "restaurant", "elevated", "chef", "fine dining", "fine-dining", "michelin", "elegant", "gourmet", "plated", "restaurant quality", "restaurant-quality", "tasting menu", "upscale", "classy", "bougie"], tags: ["fancy"], templates: { "seared-pan-sauce": 3, pasta: 2, salad: 1, "fruit-dessert": 1 } },
  { key: "hangover", terms: ["hungover", "hangover", "drank", "drunk", "haejang", "last night", "rough morning"], tags: ["hangover cure"], restorative: true, templates: { "noodle-soup": 3, stew: 3, "fried-rice": 2, "egg-dish": 1 }, cuisines: { korean: 2 } },
  { key: "crunchy", terms: ["crunchy", "crispy", "crisp", "fried", "crackly"], tags: ["crispy"], templates: { pancake: 3, tacos: 2, "sheet-pan": 2, toast: 1 }, crunch: true },
  { key: "cheesy", terms: ["cheesy", "cheese", "melty", "gooey"], tags: ["cheesy"], templates: { pasta: 2, toast: 2, "egg-dish": 1, tacos: 1 }, wants: ["mozzarella", "cheddar", "parmesan"] },
  { key: "creamy", terms: ["creamy", "cream sauce", "alfredo", "velvety", "silky", "rich and creamy"], tags: ["creamy"], strong: true, templates: { pasta: 2.5, curry: 2, "egg-dish": 1 }, wants: ["heavy cream", "milk", "coconut milk", "cream cheese", "ricotta", "sour cream", "yogurt", "butter"] },
  { key: "saucy", terms: ["saucy", "brothy", "soupy", "gravy"], tags: ["saucy"], templates: { "noodle-soup": 2, curry: 2, stew: 1, pasta: 1, noodles: 2 } },
  { key: "carby", terms: ["carbs", "carby", "pasta", "bread", "rice", "starchy"], tags: ["carb-loaded"], templates: { pasta: 2, "fried-rice": 2, toast: 1, noodles: 1 } },
  { key: "meaty", terms: ["meat", "meaty", "protein", "high protein", "high-protein", "gains", "gym", "workout", "bbq", "barbecue", "grill", "grilled", "steak"], tags: ["meaty"], templates: { "seared-pan-sauce": 2, "rice-bowl": 2, "sheet-pan": 1, tacos: 1 }, wantsRole: "meat" },
  { key: "veggie", terms: ["vegetarian", "veggie", "meatless", "plant", "plant-based", "no meat"], tags: ["vegetarian"], diet: "vegetarian" },
  { key: "vegan", terms: ["vegan", "plant-based", "plant based"], tags: ["vegan"], diet: "vegan" },
  { key: "lowcarb", terms: ["low carb", "low-carb", "keto", "no carbs", "no carb", "carb free", "carb-free", "paleo"], tags: ["low carb"], lowCarb: true, templates: { salad: 2, "seared-pan-sauce": 2, "egg-dish": 1.5, "sheet-pan": 1.5, "stir-fry": 1, stew: 1 } },
  { key: "sweet", terms: ["sweet", "dessert", "sugar", "sweet tooth", "treat", "chocolate", "cake", "baking"], tags: ["sweet"], dessert: true, templates: { "fruit-dessert": 6 } },
  { key: "cheap", terms: ["cheap", "broke", "budget", "payday", "scraps", "use up", "clean out", "clean the fridge", "empty fridge"], tags: ["fridge clean-out"], cleanOut: true, templates: { "fried-rice": 2, "egg-dish": 1, "stir-fry": 1, pancake: 1 } },
  { key: "street", terms: ["street food", "street-food", "snack", "snacky", "munchies", "late night", "late-night", "drunk food", "handheld", "food truck", "pojangmacha"], tags: ["street food"], templates: { tacos: 1, toast: 1, pancake: 1 } },
  { key: "soup", terms: ["soup", "soupy", "broth", "noodle soup", "pho", "ramen bowl", "stew", "jjigae", "guk"], tags: [], templates: { "noodle-soup": 2, stew: 2 }, strong: true },
  // Concepts: what the food should DO for you, not just how it tastes.
  { key: "restorative", terms: ["power", "powered", "powerful", "energy", "energize", "energise", "energizing", "energising", "energetic", "fuel", "refuel", "recharge", "replenish", "restore", "restorative", "revive", "reviving", "boost", "strength", "strong", "stamina", "vitality", "nourish", "nourishing", "healing", "heal", "recovery", "recover", "post workout", "post-workout", "pick me up", "pick-me-up", "boyang", "boyangsik", "보양", "보양식", "beast mode", "sustaining"], tags: ["restorative"], templates: { "noodle-soup": 2, stew: 2, "rice-bowl": 1.5, curry: 1, "stir-fry": 1 }, restorative: true },
  { key: "tangy", terms: ["tangy", "sour", "zesty", "zingy", "zippy", "citrusy", "lemony", "vinegary", "pickled", "sharp"], tags: ["tangy"], taste: { acid: 1.2 } },
  { key: "savory", terms: ["savory", "savoury", "umami", "salty", "deep flavor", "deep flavour", "rich flavor"], tags: ["savory"], taste: { umami: 1.5, salt: 0.5 } },
  { key: "smoky", terms: ["smoky", "smokey", "charred", "char", "grilled", "flame"], tags: ["smoky"], templates: { "sheet-pan": 1, "seared-pan-sauce": 1, tacos: 1 } },
  { key: "onepan", terms: ["one pan", "one-pan", "one pot", "one-pot", "minimal cleanup", "no dishes", "few dishes"], tags: ["one pan"], maxMinutes: 40, templates: { "sheet-pan": 2, stew: 1, "fried-rice": 1 } },
  { key: "calm", terms: ["zen", "calm", "reset", "clean eating", "balanced", "wholesome", "chilled", "cooling", "heat wave", "heatwave", "hot day"], tags: ["light"], templates: { salad: 2, "rice-bowl": 1.5, noodles: 1 }, weight: "light" },
  { key: "sweetsavory", terms: ["sweet and savory", "sweet and savoury", "sweet-savory", "sweet and salty", "sweet and sour", "honey glazed", "glazed", "sticky"], tags: ["sweet & savory"], strong: true, templates: { "rice-bowl": 2, "stir-fry": 2, "sheet-pan": 1.5, "seared-pan-sauce": 1 }, taste: { sweet: 1.2 }, wants: ["honey", "maple syrup", "brown sugar", "sugar"], glaze: true },
  { key: "classicCNS", terms: ["chicken noodle soup", "chicken soup"], tags: ["classic chicken soup"], cuisines: { american: 4 }, templates: { "noodle-soup": 2 }, restorative: true, spice: 0, wants: ["carrot", "celery", "onion", "chicken stock", "parsley", "dill"], excludeIds: ["doenjang", "gochujang", "kimchi", "miso", "fish sauce", "gochugaru", "chili crisp", "curry powder"] },
  { key: "breakfast", terms: ["breakfast", "brunch", "morning"], tags: ["brunch"], templates: { "egg-dish": 3, toast: 3, pancake: 1 } },
  { key: "korean", terms: ["korean", "k-food", "kfood", "hansik", "kimchi", "bibimbap", "jjigae"], cuisines: { korean: 3 }, tags: ["Korean"] },
  { key: "japanese", terms: ["japanese", "izakaya", "donburi", "ramen", "teriyaki", "umami bomb"], cuisines: { japanese: 3 }, tags: ["Japanese"] },
  { key: "chinese", terms: ["chinese", "sichuan", "szechuan", "cantonese", "takeout", "take-out", "wok"], cuisines: { chinese: 3 }, tags: ["Chinese"] },
  { key: "thai", terms: ["thai", "pad", "larb"], cuisines: { thai: 3 }, tags: ["Thai"] },
  { key: "vietnamese", terms: ["vietnamese", "pho", "banh mi"], cuisines: { vietnamese: 3 }, tags: ["Vietnamese"] },
  { key: "indian", terms: ["indian", "masala", "tikka", "dal", "curry"], cuisines: { indian: 3 }, tags: ["Indian"] },
  { key: "italian", terms: ["italian", "nonna", "pasta night", "risotto"], cuisines: { italian: 3 }, tags: ["Italian"] },
  { key: "french", terms: ["french", "bistro", "parisian", "buttery"], cuisines: { french: 3 }, tags: ["French"] },
  { key: "spanish", terms: ["spanish", "tapas", "paella"], cuisines: { spanish: 3 }, tags: ["Spanish"] },
  { key: "mediterranean", terms: ["mediterranean", "greek", "middle eastern", "levantine", "mezze"], cuisines: { mediterranean: 3 }, tags: ["Mediterranean"] },
  { key: "mexican", terms: ["mexican", "taco", "tacos", "burrito", "quesadilla", "salsa", "tex-mex"], cuisines: { mexican: 3 }, tags: ["Mexican"] },
  { key: "american", terms: ["american", "diner", "southern", "burger", "sandwich"], cuisines: { american: 3 }, tags: ["American"] },
  { key: "fusion", terms: ["fusion", "weird", "creative", "experimental", "surprise", "mash-up", "mashup", "wild", "different", "unexpected", "twist", "plot twist", "something new", "inventive", "avant-garde", "crazy"], cuisines: { fusion: 3 }, tags: ["creative"] },
];

// Valence words: negative mood leans toward comfort; positive/excited leans toward fun/fancy.
const NEGATIVE = ["sad", "tired", "stressed", "exhausted", "awful", "terrible", "bad", "rough", "depressed", "anxious", "sick", "ugh", "meh", "bored", "lonely", "cranky", "hangry", "annoyed", "drained", "burnt out", "burned out"];
const POSITIVE = ["happy", "great", "excited", "celebrate", "celebrating", "amazing", "good mood", "pumped", "fun", "awesome", "love", "yay", "promoted", "payday"];
const SICK = ["sick", "cold", "flu", "sore throat", "under the weather"];
const NEGATORS = ["not", "no", "nothing", "without", "don't", "dont", "never", "less", "hate", "avoid", "skip", "isn't", "nothin", "zero"];

// Emoji -> words, so "🍜💪" reads as "noodles power".
const EMOJI = { "😭": " sad ", "😢": " sad ", "😩": " tired ", "🥲": " sad ", "😴": " tired ", "🤒": " sick ", "🤧": " sick ", "🔥": " spicy ", "🌶": " spicy ", "🥵": " spicy ", "🥶": " cold ", "❄": " cold ", "🎉": " celebrate ", "🥳": " celebrate ", "💪": " power ", "🍜": " noodles ", "🍝": " pasta ", "🍚": " rice ", "🍛": " curry ", "🍲": " soup ", "🌮": " tacos ", "🌯": " burrito ", "🥗": " salad ", "🥟": " dumplings ", "🍳": " eggs ", "🥞": " pancake ", "🍰": " sweet ", "🍫": " chocolate sweet ", "🍩": " sweet ", "🥪": " sandwich ", "🍞": " toast ", "😍": " love ", "🤤": " love " };

// Dish families: naming one makes it a requirement (templates outside the family are dropped when possible).
export const FAMILIES = [
  { id: "noodles", label: "noodles", terms: ["noodle", "noodles", "noodly", "ramen", "ramyeon", "ramyun", "udon", "soba", "pho", "lo mein", "chow mein", "japchae", "naengmyeon", "jjamppong", "jjajangmyeon", "slurp", "slurpy", "spaghetti", "pasta"], templates: ["noodle-soup", "noodles", "pasta"] },
  { id: "pasta", label: "pasta", terms: ["pasta", "spaghetti", "linguine", "penne", "rigatoni", "fettuccine", "carbonara", "aglio olio", "mac and cheese"], templates: ["pasta"] },
  { id: "rice", label: "rice", terms: ["rice", "fried rice", "bibimbap", "donburi", "rice bowl", "bokkeumbap", "deopbap", "risotto"], templates: ["fried-rice", "rice-bowl"] },
  { id: "soup", label: "soup", terms: ["soup", "soupy", "stew", "broth", "brothy", "jjigae", "guk", "tang", "hot pot", "hotpot", "nabe", "chowder"], templates: ["noodle-soup", "stew", "curry"] },
  { id: "tacos", label: "tacos", terms: ["taco", "tacos", "burrito", "burritos", "wrap", "wraps", "quesadilla"], templates: ["tacos"] },
  { id: "salad", label: "salad", terms: ["salad", "salads", "slaw"], templates: ["salad"] },
  { id: "curry", label: "curry", terms: ["curry", "curries", "masala", "korma", "dal"], templates: ["curry"] },
  { id: "toast", label: "sandwich/toast", terms: ["sandwich", "sandwiches", "toast", "toastie", "melt", "bruschetta", "grilled cheese"], templates: ["toast"] },
  { id: "pancake", label: "savory pancake", terms: ["pancake", "pancakes", "jeon", "pajeon", "buchimgae", "fritter", "fritters", "okonomiyaki"], templates: ["pancake"] },
  { id: "dumplings", label: "dumplings", terms: ["dumpling", "dumplings", "mandu", "gyoza", "potsticker", "potstickers", "jiaozi", "wonton", "wontons"], templates: ["dumplings"] },
  { id: "eggs", label: "eggs", terms: ["omelet", "omelette", "frittata", "scramble", "scrambled eggs", "shakshuka", "eggy", "egg dish"], templates: ["egg-dish"] },
  { id: "stirfry", label: "stir-fry", terms: ["stir fry", "stir-fry", "stirfry", "stir fried", "wok"], templates: ["stir-fry", "noodles", "fried-rice"] },
  { id: "seared", label: "pan-seared", terms: ["pan sauce", "pan-seared", "seared", "steakhouse"], templates: ["seared-pan-sauce"] },
  { id: "roast", label: "roast", terms: ["roast", "roasted", "tray bake", "traybake", "sheet pan", "sheet-pan", "oven"], templates: ["sheet-pan"] },
];

// Specific words narrow a family: "udon" means an Asian noodle dish (not pasta), "fried rice" means fried rice.
const ASIAN_NOODLES = { label: "noodles", templates: ["noodle-soup", "noodles"] };
const TERM_TEMPLATES = {
  ramen: { label: "ramen", templates: ["noodle-soup", "noodles"] }, ramyeon: ASIAN_NOODLES, ramyun: ASIAN_NOODLES, udon: { label: "udon", templates: ["noodle-soup", "noodles"] },
  soba: { label: "soba", templates: ["noodle-soup", "noodles"] }, pho: { label: "pho", templates: ["noodle-soup"] }, "lo mein": { label: "lo mein", templates: ["noodles"] },
  "chow mein": { label: "chow mein", templates: ["noodles"] }, japchae: { label: "japchae", templates: ["noodles"] }, naengmyeon: ASIAN_NOODLES, jjamppong: { label: "jjamppong", templates: ["noodle-soup"] },
  jjajangmyeon: { label: "jjajangmyeon", templates: ["noodles"] },
  "fried rice": { label: "fried rice", templates: ["fried-rice"] }, bokkeumbap: { label: "fried rice", templates: ["fried-rice"] },
  "rice bowl": { label: "rice bowl", templates: ["rice-bowl"] }, bibimbap: { label: "bibimbap-style bowl", templates: ["rice-bowl"] }, donburi: { label: "donburi", templates: ["rice-bowl"] }, deopbap: { label: "rice bowl", templates: ["rice-bowl"] },
  stew: { label: "stew", templates: ["stew", "curry"] }, jjigae: { label: "jjigae", templates: ["stew"] },
};

const INTENSIFIERS = ["really", "very", "so", "super", "extra", "extremely", "insanely", "crazy", "seriously", "mega", "ultra", "hella"];
const DIMINISHERS = ["a little", "a bit", "slightly", "mildly", "kinda", "kind of", "somewhat", "lightly", "not too", "not very"];

const singular = (w) => (w.endsWith("ies") ? w.slice(0, -3) + "y" : w.endsWith("es") && /(sh|ch|x|o)es$/.test(w) ? w.slice(0, -2) : w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
function variants(term) {
  if (term.includes(" ") || /[^a-z-]/.test(term)) return [term];
  const v = new Set([term, singular(term)]);
  if (!term.endsWith("s")) v.add(term + "s");
  return [...v];
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

function findTerm(text, term) {
  const re = new RegExp(`(^|[^a-z])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^a-z])`, "g");
  const hits = [];
  let m;
  while ((m = re.exec(text))) hits.push(m.index + m[1].length);
  return hits;
}

function isNegated(text, idx) {
  // Negation scope ends at punctuation or a contrast word: "no noodles, need energy" only negates noodles.
  let win = text.slice(Math.max(0, idx - 22), idx);
  const cut = Math.max(win.lastIndexOf(","), win.lastIndexOf("."), win.lastIndexOf(";"), win.lastIndexOf("!"), win.lastIndexOf("?"), win.search(/\b(but|and|need|want)\b(?!.*\b(but|and|need|want)\b)/));
  if (cut >= 0) win = win.slice(cut + 1);
  const before = win.split(/[^a-z']+/).filter(Boolean).slice(-3);
  return before.some((w) => NEGATORS.includes(w));
}

export function parseMood(input) {
  let raw = String(input || "").toLowerCase();
  for (const [e, w] of Object.entries(EMOJI)) raw = raw.split(e).join(w);
  const text = ` ${raw.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ")} `;
  const res = {
    tags: [], templates: {}, cuisines: {}, spice: null, maxMinutes: null, dessert: false,
    diet: null, weight: null, crunch: false, wants: [], wantsRole: null, cleanOut: false,
    avoidTemplates: {}, avoidCuisines: {}, valence: 0, matched: [], strongTemplates: {},
    families: [], avoidFamilies: [], taste: {}, restorative: false, fuzzy: [], lowCarb: false, servings: null, glaze: false,
  };
  if (!input || !input.trim()) return res;

  // Longest terms first so "not spicy" wins over "spicy", "date night" over "date".
  const flat = [];
  for (const e of LEXICON) for (const t0 of e.terms) for (const t of variants(t0)) flat.push({ e, t });
  flat.sort((a, b) => b.t.length - a.t.length);
  const used = []; // [start, end) ranges already consumed

  for (const { e, t } of flat) {
    for (const idx of findTerm(text, t)) {
      const end = idx + t.length;
      if (used.some(([s, en]) => idx < en && end > s)) continue;
      used.push([idx, end]);
      const softened = e.spice != null && e.spice >= 2 && /(not too|not very|not overly|not super|not crazy)\s*$/.test(text.slice(Math.max(0, idx - 16), idx).trimEnd() + " ".slice(1));
      const neg = !softened && isNegated(text, idx) && e.key !== "mild";
      res.matched.push({ term: t, key: e.key, negated: neg });
      if (neg) {
        if (e.spice != null) res.spice = e.spice >= 2 ? 0 : 2;
        for (const [k] of Object.entries(e.templates || {})) res.avoidTemplates[k] = (res.avoidTemplates[k] || 0) + 2;
        for (const [k] of Object.entries(e.cuisines || {})) res.avoidCuisines[k] = (res.avoidCuisines[k] || 0) + 3;
        if (e.weight) res.weight = e.weight === "heavy" ? "light" : "heavy";
        if (e.dessert) res.dessert = false;
        res.tags.push(`no ${e.tags?.[0] || t}`);
        continue;
      }
      for (const [k, v] of Object.entries(e.templates || {})) res.templates[k] = (res.templates[k] || 0) + v;
      if (e.strong) for (const [k, v] of Object.entries(e.templates || {})) res.strongTemplates[k] = (res.strongTemplates[k] || 0) + v;
      for (const [k, v] of Object.entries(e.cuisines || {})) res.cuisines[k] = (res.cuisines[k] || 0) + v;
      if (e.spice != null) res.spice = e.spice;
      if (e.maxMinutes) res.maxMinutes = Math.min(res.maxMinutes || 999, e.maxMinutes);
      if (e.dessert) res.dessert = true;
      if (e.diet) res.diet = res.diet === "vegan" ? "vegan" : e.diet;
      if (e.weight) res.weight = e.weight;
      if (e.crunch) res.crunch = true;
      if (e.cleanOut) res.cleanOut = true;
      if (e.wants) res.wants.push(...e.wants);
      if (e.wantsRole) res.wantsRole = e.wantsRole;
      if (e.restorative) res.restorative = true;
      if (e.lowCarb) res.lowCarb = true;
      if (e.excludeIds) res.excludeIds = [...(res.excludeIds || []), ...e.excludeIds];
      if (e.glaze) res.glaze = true;
      for (const [k, d] of Object.entries(e.taste || {})) res.taste[k] = (res.taste[k] || 0) + d;
      // Intensity: "a little spicy" -> mild heat; "super spicy" stays hot.
      if (e.spice != null && e.spice >= 2) {
        const before = text.slice(Math.max(0, idx - 14), idx);
        if (softened || DIMINISHERS.some((d) => before.includes(d))) res.spice = 1;
      }
      for (const tag of e.tags || []) if (!res.tags.includes(tag)) res.tags.push(tag);
    }
  }

  // Typo tolerance: unmatched words within one edit of a lexicon term ("spicey", "comfortng").
  const words = text.split(/[^a-z가-힣'-]+/).filter((w) => w.length >= 5);
  for (const w of words) {
    const at = text.indexOf(w);
    if (used.some(([s0, en]) => at < en && at + w.length > s0)) continue;
    const hit = w.length >= 6 && flat.find(({ t }) => !t.includes(" ") && t.length >= 6 && lev(w, t) === 1);
    if (!hit || isNegated(text, at)) continue;
    used.push([at, at + w.length]);
    res.fuzzy.push({ word: w, term: hit.t });
    const e = hit.e;
    for (const [k, v0] of Object.entries(e.templates || {})) res.templates[k] = (res.templates[k] || 0) + v0;
    for (const [k, v0] of Object.entries(e.cuisines || {})) res.cuisines[k] = (res.cuisines[k] || 0) + v0;
    if (e.spice != null) res.spice = e.spice;
    if (e.restorative) res.restorative = true;
    if (e.weight) res.weight = e.weight;
    if (e.dessert) res.dessert = true;
    for (const [k, d] of Object.entries(e.taste || {})) res.taste[k] = (res.taste[k] || 0) + d;
    for (const tag of e.tags || []) if (!res.tags.includes(tag)) res.tags.push(tag);
  }

  // Dish families named in the prompt ("noodle power" -> noodles required).
  for (const f of FAMILIES) {
    for (const t0 of f.terms) {
      for (const t of variants(t0)) {
        const hits = findTerm(text, t);
        if (!hits.length) continue;
        if (hits.every((i) => isNegated(text, i))) { if (!res.avoidFamilies.includes(f.id)) res.avoidFamilies.push(f.id); continue; }
        const narrow = TERM_TEMPLATES[t] || TERM_TEMPLATES[t0];
        const prev = res.families.find((x) => x.id === f.id);
        if (!prev) res.families.push({ id: f.id, label: narrow?.label || f.label, word: t, templates: narrow?.templates || f.templates });
        else if (narrow && prev.templates.length > narrow.templates.length) Object.assign(prev, { label: narrow.label, word: t, templates: narrow.templates });
      }
    }
  }
  if (findTerm(text, "bibimbap").length) {
    res.cuisines.korean = (res.cuisines.korean || 0) + 3;
    res.wants.push("gochujang", "sesame oil", "egg");
    res.bibimbap = true;
  }
  // Multi-word terms ("fried rice") beat their single-word parts ("rice"): narrow to the most specific.
  for (const f of res.families) for (const [term, spec] of Object.entries(TERM_TEMPLATES)) if (term.includes(" ") && findTerm(text, term).length && spec.templates.every((t) => f.templates.includes(t))) Object.assign(f, { label: spec.label, word: term, templates: spec.templates });
  // "pasta" also matches the broader noodle family; keep the specific one only.
  if (res.families.find((f) => f.id === "pasta") && res.families.find((f) => f.id === "noodles")?.word.match(/^(pasta|spaghetti)/)) res.families = res.families.filter((f) => f.id !== "noodles");

  // Valence (simple lexicon sentiment), scaled by intensifiers and exclamation marks.
  let v = 0;
  for (const w of NEGATIVE) for (const idx of findTerm(text, w)) v -= isNegated(text, idx) ? -1 : 1;
  for (const w of POSITIVE) for (const idx of findTerm(text, w)) v += isNegated(text, idx) ? -1 : 1;
  const intense = INTENSIFIERS.some((w) => findTerm(text, w).length) || /!{2,}/.test(text);
  if (intense) v = Math.round(v * 1.5);
  res.valence = Math.max(-3, Math.min(3, v));
  if (res.valence <= -1 && !res.tags.includes("comfort") && !res.tags.includes("light")) {
    res.tags.push("needs comfort");
    for (const [k, b] of Object.entries({ stew: 1, "noodle-soup": 1, pasta: 1, "fried-rice": 1 })) res.templates[k] = (res.templates[k] || 0) + b;
  }
  if (res.valence >= 2 && !res.tags.includes("fancy")) {
    res.tags.push("celebratory");
    res.templates["seared-pan-sauce"] = (res.templates["seared-pan-sauce"] || 0) + 1;
  }
  // Sick: gentle, restorative food (broths), mild heat unless asked otherwise.
  if (SICK.some((w) => findTerm(text, w).some((i) => !isNegated(text, i)))) {
    res.restorative = true;
    if (res.spice == null) res.spice = 1;
    if (!res.tags.includes("restorative")) res.tags.push("restorative");
  }
  if (SICK.some((w) => findTerm(text, w).some((i) => !isNegated(text, i))) && !res.tags.includes("cozy")) {
    res.templates["noodle-soup"] = (res.templates["noodle-soup"] || 0) + 2;
    res.templates.stew = (res.templates.stew || 0) + 1;
  }
  const sv = text.match(/\b(?:for|feeds?|serves?|feeding)\s+(\d{1,2})\b(?!\s*(?:min|minute))/);
  if (sv) res.servings = Math.max(1, Math.min(20, parseInt(sv[1], 10)));
  // Minutes like "in 10 minutes" / "under 30 min".
  const mm = text.match(/(\d{1,3})\s*(?:-|\s)?\s*(?:min|mins|minute|minutes)\b/);
  if (mm) res.maxMinutes = Math.min(res.maxMinutes || 999, Math.max(10, parseInt(mm[1], 10)));
  return res;
}

export function describeMood(m) {
  const parts = [...m.families.map((f) => `${f.label} (required)`), ...m.tags];
  if (m.maxMinutes && !parts.includes("quick")) parts.push(`≤ ${m.maxMinutes} min`);
  return parts;
}

// Suggestions for the craving box (shown as chips and used for autocomplete).
export const MOOD_SUGGESTIONS = [
  "something cozy and spicy",
  "hungover, need soup",
  "quick and lazy, 15 minutes",
  "light and fresh",
  "fancy date night",
  "cheesy comfort food",
  "clean out the fridge",
  "crispy and salty",
  "not spicy, kid friendly",
  "Korean home cooking",
  "creative fusion, surprise me",
  "something sweet",
  "rough day, need carbs",
  "protein after the gym",
  "vegetarian and healthy",
  "slurpy noodles",
  "brunch vibes",
  "Italian but nothing heavy",
  "michelin-level, impress me",
  "late-night street food",
  "homestyle comfort, like grandma's",
  "weird fusion plot twist",
  "noodle power",
  "tangy and garlicky",
  "need a pick-me-up 💪",
  "one pan, minimal cleanup",
  "chicken noodle soup vibes",
];

export function suggestMoods(query, limit = 6) {
  const q = String(query || "").toLowerCase().trim();
  if (!q) return MOOD_SUGGESTIONS.slice(0, limit);
  const last = q.split(/\s+/).pop();
  const starts = MOOD_SUGGESTIONS.filter((s) => s.toLowerCase().startsWith(q));
  const has = MOOD_SUGGESTIONS.filter((s) => !starts.includes(s) && s.toLowerCase().includes(last));
  return [...starts, ...has].slice(0, limit);
}
