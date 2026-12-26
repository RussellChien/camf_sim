// The recipe engine: mood + fridge + chef/cuisine -> a balanced recipe.
//   1. Read the craving (mood.js) and pick a cuisine (chef's repertoire, mood, fridge fit).
//   2. Score dish templates for feasibility with what's in the fridge, mood, chef and cuisine.
//   3. Pick a main, then fill flavor groups using the pairing graph (Flavor Bible-style)
//      and the cuisine's flavor base.
//   4. Balance with Salt Fat Acid Heat: measure the taste totals against targets and fix gaps
//      with what's in the fridge first, then flag optional extras.
//   5. Write the title, quantities, steps and the "why this works" notes.
import {
  INGREDIENTS, AFFINITIES, CHEFS, CUISINES, SFAH, GRAPH, pairStrength, info, getChef,
} from "./knowledge.js";
import { CUISINE_IDS, PANTRY_COOKING } from "./data/ingredient-ids.js";
import { extractPromptIngredients } from "./normalize.js";
import { TEMPLATES, TEMPLATE_MAP } from "./templates.js";
import { parseMood, describeMood, FAMILIES } from "./mood.js";
import { amountFor, shortAmount } from "./amounts.js";
import { mulberry32, softPick, listJoin, titleCase, uniq, clamp } from "./util.js";
import { STYLES, inferStyle, battleName } from "./styles.js";

const AROMATIC_IDS = new Set(["onion", "red onion", "scallion", "shallot", "leek", "garlic", "ginger", "lemongrass"]);
const COOK_ACID = new Set(["white wine", "red wine", "cooking sake", "canned tomato", "tomato paste"]);
// Templates where solid pickles (kimchi, capers, olives) are cooked/served like a vegetable rather than stirred into a sauce.
const PICKLE_AS_VEG = new Set(["stir-fry", "noodles", "pancake", "egg-dish", "dumplings", "rice-bowl", "tacos", "toast"]);
const RAW_ONLY = new Set(["cucumber", "avocado", "lettuce", "arugula", "radish"]);
const WOODY = new Set(["thyme", "rosemary", "sage", "bay leaf", "oregano"]);
const WINE = new Set(["white wine", "red wine", "cooking sake"]);
const TEMPLATE_ANCHORS = {
  "noodle-soup": ["dashi", "chicken stock"], stew: ["kimchi", "doenjang", "chicken stock", "canned tomato", "dashi"],
  pasta: ["parmesan", "canned tomato", "pine nut", "clams"], curry: ["coconut milk", "garam masala", "curry powder"],
  salad: ["lettuce", "arugula", "feta", "goat cheese", "cucumber"], "seared-pan-sauce": ["shallot", "red wine", "white wine", "thyme", "butter"],
  "stir-fry": ["oyster sauce", "hoisin", "bok choy", "broccoli"], "fried-rice": ["kimchi", "spam"], "rice-bowl": ["gochujang", "avocado"],
  tacos: ["cilantro", "lime", "sour cream", "jalapeno"], toast: ["avocado", "cheddar", "mozzarella"], pancake: ["kimchi", "scallion"],
  "egg-dish": ["cheddar", "spinach"], dumplings: ["napa cabbage", "ground pork"], "sheet-pan": ["rosemary", "potato"],
};
const NUT_OK = ["stir-fry", "noodles", "salad", "rice-bowl", "curry", "fruit-dessert", "tacos"];
// Signature seasonings that make a dish read as a cuisine, whatever the starting point.
const CUISINE_MARKERS = {
  korean: ["doenjang", "gochujang", "gochugaru", "kimchi", "perilla leaf"],
  japanese: ["miso", "dashi", "mirin", "cooking sake"],
  chinese: ["oyster sauce", "hoisin", "five spice", "sichuan peppercorn", "star anise", "chili crisp"],
  thai: ["lemongrass", "fish sauce", "coconut milk"],
  vietnamese: ["fish sauce", "rice noodles"],
  indian: ["garam masala", "curry powder", "turmeric"],
  mexican: ["tortilla", "chili powder"],
  italian: ["parmesan", "pasta", "basil", "balsamic vinegar"],
  french: ["tarragon", "dijon mustard"],
  mediterranean: ["feta", "tahini", "chickpea"],
};
const CURED = new Set(["bacon", "ham", "sausage", "spam", "anchovy", "fish cake"]);
const ACCENT_OK = new Set(["bacon", "ham", "sausage", "spam", "egg", "shrimp", "fish cake", "crab", "anchovy"]);
const MEAT_IDS = new Set(["chicken thigh", "chicken drumstick", "whole chicken", "beef chuck", "pork shoulder", "pork loin", "lamb shoulder", "lamb leg", "chicken", "chicken breast", "chicken wing", "ground chicken", "duck", "beef", "ground beef", "beef short rib", "steak", "pork", "pork belly", "ground pork", "bacon", "ham", "sausage", "spam", "lamb"]);
const SEAFOOD = new Set(["shrimp", "salmon", "white fish", "canned tuna", "squid", "octopus", "clams", "mussels", "crab", "scallops", "fish cake", "anchovy"]);
const DESSERTY = new Set(["chocolate", "vanilla", "banana", "strawberry", "blueberry", "peach", "mango", "maple syrup"]);
const HIGH_HEAT = new Set(["stir-fry", "sear", "pan-fry", "deep-fry", "grill", "broil"]);

const PLURAL = {
  egg: "eggs", chickpea: "chickpeas", "black bean": "black beans", "white bean": "white beans", lentil: "lentils",
  "canned tomato": "canned tomatoes", "cherry tomato": "cherry tomatoes", "pine nut": "pine nuts", peanut: "peanuts",
  cashew: "cashews", almond: "almonds", walnut: "walnuts", pistachio: "pistachios", "chicken wing": "chicken wings",
  strawberry: "strawberries", blueberry: "blueberries", tortilla: "tortillas", "rice cake": "rice cakes",
  mushroom: "mushrooms", shiitake: "shiitake mushrooms", enoki: "enoki mushrooms", radish: "radishes",
  jalapeno: "jalapeño", "perilla leaf": "perilla leaves", "bay leaf": "bay leaves", tomato: "tomatoes",
  scallion: "scallions", shallot: "shallot", "chili pepper": "chili", potato: "potatoes", "sweet potato": "sweet potato",
  carrot: "carrot", "dumpling wrappers": "dumpling wrappers", "white fish": "white fish", "canned tuna": "tuna",
  "beef short rib": "short rib", "chicken breast": "chicken breast", "chicken thigh": "chicken thighs", "chicken drumstick": "chicken drumsticks", apple: "apple", pear: "pear", peach: "peaches",
  banana: "banana", mango: "mango",
};
export const displayName = (id) => PLURAL[id] || id;

function groupOf(id) {
  const d = INGREDIENTS[id];
  if (!d) return "pantry";
  const t = d.taste;
  if (COOK_ACID.has(id)) return "cookAcid";
  switch (d.role) {
    case "main-protein": return "protein";
    case "main-veg":
    case "veg": return "veg";
    case "aromatic": return t.spice >= 2 ? "spicy" : "aromatic";
    case "herb": return "herbs";
    case "spice":
      if (id === "black pepper") return "pantry";
      if (id === "vanilla") return "spices";
      return t.spice >= 2 ? "spicy" : "spices";
    case "dairy": return "dairy";
    case "cheese": return id === "cream cheese" || id === "ricotta" ? "dairy" : "cheese";
    case "starch": return id === "panko" ? "garnish" : "starch";
    case "fruit": return "fruit";
    case "acid": return "acid";
    case "sweetener": return id === "chocolate" ? "fruit" : "sweet";
    case "fat": return "fat";
    case "stock": return "stock";
    case "nut": return "nuts";
    case "garnish": return "garnish";
    case "pickle": return "salty";
    case "sauce":
      if (t.spice >= 2) return "spicy";
      if (t.fat >= 2 && t.salt <= 1) return "creamy";
      if (t.salt >= 2) return "salty";
      if (t.sweet >= 2) return "sweet";
      if (t.acid >= 1) return "acid";
      return "salty";
    default: return "other";
  }
}

// Weight of each group in the taste totals (how much of the dish it represents).
const GROUP_WEIGHT = {
  main: 1.5, accent: 0.7, veg: 0.6, base: 0.5, aromatics: 0.3, salty: 1, spicy: 1, sweet: 0.7, acid: 1, cookAcid: 0.8,
  cookFat: 0.7, finishFat: 0.6, cheese: 0.9, dairy: 0.9, herbs: 0.3, garnish: 0.7, nuts: 0.7, starch: 0.3, stock: 0.5,
  spices: 0.3, fruit: 0.8, curryBase: 0.7, creamy: 0.8,
};
const TASTES = ["salt", "fat", "acid", "sweet", "bitter", "umami", "spice"];

function passesDiet(id, diet) {
  const d = info(id);
  if (!d || !diet) return true;
  if (diet === "vegan") return d.vegan !== false;
  if (diet === "vegetarian") return d.vegetarian !== false;
  return true;
}

function cuisineLists(c) {
  return new Set([...(c.aromatics || []), ...(c.salt || []), ...(c.fat || []), ...(c.acid || []), ...(c.sweet || []), ...(c.spice || []), ...(c.herbs || []), ...(c.garnish || []), ...(c.staples || [])]);
}

function pairingWith(id, others) {
  let s = 0;
  for (const o of others) s += pairStrength(id, o);
  return s;
}

// ---------------------------------------------------------------- cuisine choice
function chooseCuisine({ chef, cuisineId, mood, available, rand, style, wanted = [] }) {
  if (cuisineId && CUISINES[cuisineId]) return cuisineId;
  const scored = CUISINE_IDS.filter((c) => CUISINES[c]).map((c) => {
    let score = 0;
    if (chef) {
      const idx = chef.cuisines.indexOf(c);
      score += idx === -1 ? -1.3 : 2.6 - idx * 0.7;
    }
    score += (mood.cuisines[c] || 0) * 1.4;
    score += style?.cuisines?.[c] || 0;
    score += wanted.filter((w) => cuisineLists(CUISINES[c]).has(w)).length * 1.5;
    score -= (mood.avoidCuisines[c] || 0) * 1.5;
    const lists = cuisineLists(CUISINES[c]);
    const fit = available.filter((id) => lists.has(id)).length;
    const frac = fit / Math.max(4, available.length);
    score += Math.min(4.5, fit * 0.45) + frac * 3;
    return { item: c, score };
  });
  return softPick(scored, rand, chef ? 0.6 : 0.7);
}

// ---------------------------------------------------------------- template choice
function needsSatisfied(t, available) {
  const picks = {};
  for (const need of t.needs || []) {
    const have = need.ids.filter((x) => available.includes(x));
    if (!have.length) return null;
    picks[need.key] = have;
  }
  return picks;
}

// Cuts whose prep depends on the dish: thin pieces for quick cooking, bigger pieces otherwise.
const QUICK_CUT_TEMPLATES = new Set(["stir-fry", "fried-rice", "noodles", "noodle-soup", "pancake", "pasta", "rice-bowl", "tacos", "salad", "egg-dish", "toast", "dumplings"]);
const CUT_PREP = {
  "chicken thigh": { quick: "trim, pat dry, and cut into bite-size pieces", whole: "trim and pat dry; leave whole, or halve large thighs" },
  "pork shoulder": { quick: "slice paper-thin across the grain (partly freezing it for 20 minutes makes this easy)", whole: "cut into 4 cm chunks and pat dry" },
  "pork loin": { quick: "slice into thin strips across the grain", whole: "pat dry; cook chops whole or cut tenderloin into 3 cm medallions" },
  "lamb leg": { quick: "slice into thin strips across the grain", whole: "cut into 2–3 cm thick steaks or 4 cm cubes; pat dry" },
};
// Slow cuts (bone-in chicken, braising beef and lamb) only make sense in dishes with a
// long simmer or roast, and never when the cook is short on time.
const SLOW_CUTS = {
  "chicken drumstick": ["stew", "curry", "sheet-pan", "noodle-soup"],
  "whole chicken": ["stew", "curry", "sheet-pan", "noodle-soup"],
  "beef chuck": ["stew", "curry"],
  "lamb shoulder": ["stew", "curry"],
};
function mainCandidates(t, available, needPicks, { maxMinutes = null } = {}) {
  const usedByNeeds = new Set(Object.values(needPicks).flat());
  return available.filter((id) => {
    if (usedByNeeds.has(id)) return false;
    const d = INGREDIENTS[id];
    if (!d) return false;
    if (SLOW_CUTS[id] && (!SLOW_CUTS[id].includes(t.id) || (maxMinutes && maxMinutes < 60))) return false;
    if (t.main.exclude?.includes(id)) return false;
    if (t.main.ids?.includes(id)) return true;
    if (t.main.roles?.includes(d.role)) return true;
    return false;
  });
}

function scoreTemplates({ available, mood, chef, cuisine, cuisineId, maxMinutes, avoid, rand, battle, style, styleChosen, wanted = [], fridge = available }) {
  // A style the user explicitly picked outranks the dish nudges from their mood text.
  const moodW = styleChosen ? 0.45 : 1.4;
  const out = [];
  for (const t of TEMPLATES) {
    const needPicks = needsSatisfied(t, available);
    if (!needPicks) continue;
    let mains = mainCandidates(t, available, needPicks, { maxMinutes });
    const starchLed = !mains.length && ["pasta", "fried-rice", "noodles", "toast"].includes(t.id) && Object.keys(needPicks).includes("starch");
    if (!mains.length && !starchLed) continue;
    if (t.dessert && !mood.dessert) continue;
    if (battle && t.minutes > 25) continue; // 15-minute battle: long braises and roasts are off the table
    let score = 1;
    // A slow cut in the fridge is the obvious star: prefer dishes that can actually cook it.
    const slowHere = available.filter((id) => SLOW_CUTS[id] && !(maxMinutes && maxMinutes < 60) && !battle);
    if (slowHere.length && !slowHere.some((id) => mains.includes(id))) score -= 3;
    const cIdx = (cuisine.templates || []).indexOf(t.id);
    score += cIdx === -1 ? (mood.strongTemplates?.[t.id] ? 0 : -2) : 2.5 - cIdx * 0.3;
    if (chef?.preferredTemplates?.includes(t.id)) score += 1.6;
    score += (mood.templates[t.id] || 0) * moodW + (mood.strongTemplates?.[t.id] || 0) * (styleChosen ? 1.4 : 1.0);
    score -= (mood.avoidTemplates[t.id] || 0) * 1.5;
    score += (style?.templates?.[t.id] || 0) * 1.7;
    if (t.dessert && mood.dessert) score += 4;
    if (!t.dessert && mood.dessert) score -= 3;
    if (t.needs?.some((n) => n.key === "starch" || n.key === "curryBase")) score += 0.6; // uses something specific you have
    // A main that is a classic with the required starch (clams + pasta, beef + udon) makes the template a natural fit.
    const needIds = Object.values(needPicks).flat();
    if (needIds.length && mains.length) score += Math.max(...mains.map((m) => Math.max(...needIds.map((x) => pairStrength(m, x))))) * 0.45;
    if (maxMinutes && t.minutes > maxMinutes + 5) score -= battle ? 4 : 2.5;
    if (mood.weight === "light" && ["stew", "curry", "pasta"].includes(t.id)) score -= 0.8;
    if (mood.weight === "heavy" && t.id === "salad") score -= 1.5;
    if (starchLed) score -= 1.2;
    score += Math.min(1.5, (TEMPLATE_ANCHORS[t.id] || []).filter((x) => available.includes(x)).length * 0.5);
    if (avoid.templates?.includes(t.id)) score -= 2.2;
    // Ingredients named in the prompt: dishes that can feature them win.
    const needIds2 = Object.values(needPicks).flat();
    if (wanted.some((w) => mains.includes(w))) score += 2.5;
    if (mood.glaze && ["fried-rice", "stew", "noodle-soup", "salad", "pasta"].includes(t.id)) score -= 2;
    if (wanted.some((w) => needIds2.includes(w))) score += 4;
    // Soft wants from concepts ("cheesy", "creamy"): dishes with a slot for them get a nudge.
    const soft = (mood.wants || []).filter((w) => available.includes(w));
    if (soft.length && soft.some((w) => (t.limits?.[groupOf(w) === "creamy" ? "creamy" : groupOf(w)] || 0) > 0)) score += 1.5;
    if (mood.avoidFamilies?.length && FAMILIES.filter((f) => mood.avoidFamilies.includes(f.id)).some((f) => f.templates.includes(t.id))) score -= 6;
    // Flour now comes from the pantry: don't let pancakes take over every fridge.
    if (t.id === "pancake" && !fridge.includes("flour") && !mood.crunch && !mood.families?.some((f) => f.id === "pancake")) score -= 0.8;
    out.push({ item: { t, needPicks, mains, starchLed }, score });
  }
  return out;
}

// ---------------------------------------------------------------- main choice
function chooseMain({ mains, available, mood, chef, cuisine, template, avoid, rand, style }) {
  const scored = mains.map((id) => {
    const d = INGREDIENTS[id];
    let s = d.role === "main-protein" ? 2.6 : d.role === "main-veg" ? 0.9 : 0.5;
    if (d.role === "main-veg" && (mood.diet || mood.weight === "light")) s += 1.2;
    if (style?.light && (d.role === "main-veg" || ["tofu", "white fish", "chicken breast", "shrimp", "chickpea", "lentil"].includes(id))) s += 0.8;
    if (style?.light && ["pork belly", "bacon", "spam", "sausage", "beef short rib", "beef chuck", "lamb shoulder", "pork shoulder"].includes(id)) s -= 2.5;
    else if (mood.weight === "light" && ["pork belly", "bacon", "spam", "sausage", "beef short rib", "beef chuck", "lamb shoulder", "pork shoulder"].includes(id)) s -= 1.5;
    if (template.dessert) s = DESSERTY.has(id) ? 1.5 : 0.8;
    if (mood.wantsRole === "meat" && MEAT_IDS.has(id)) s += 1.5;
    if (mood.diet && d.role === "main-veg") s += 0.5;
    if (cuisine.staples?.includes(id)) s += 1;
    if (chef?.favoriteIngredients?.includes(id)) s += 1.2;
    if (d.methods?.includes(template.method)) s += 0.6;
    const realProteins = mains.some((m) => !CURED.has(m) && m !== "egg" && INGREDIENTS[m].role === "main-protein");
    if (CURED.has(id) && realProteins) s -= 0.8;
    if (id === "egg" && template.id !== "egg-dish" && realProteins) s -= 1.6;
    const others = available.filter((x) => x !== id);
    const pairs = others.map((o) => pairStrength(id, o)).sort((a, b) => b - a).slice(0, 6);
    s += pairs.reduce((a, b) => a + b, 0) / 6;
    if (avoid.mains?.includes(id)) s -= 2;
    if (mood.wants?.includes(id)) s += 1;
    if (mood.promptWants?.includes(id)) s += 4;
    if (mood.restorative && d.role === "main-protein" && !CURED.has(id)) s += 1;
    if (SLOW_CUTS[id]) s += 2.5; // nobody buys a chuck roast or drumsticks to use them as a side
    const lean = ["chicken", "chicken breast", "chicken thigh", "whole chicken", "pork loin", "tofu", "shrimp", "egg", "salmon", "white fish", "lentil", "chickpea", "steak", "beef"];
    if ((mood.restorative || mood.wantsRole === "meat" || style?.light) && lean.includes(id)) s += 0.9;
    if ((mood.restorative || mood.wantsRole === "meat") && ["pork belly", "bacon", "spam", "sausage"].includes(id)) s -= 1;
    return { item: id, score: s };
  });
  return softPick(scored, rand, 0.7);
}

// ---------------------------------------------------------------- component selection
function pickGroup({ group, pool, limit, chosen, mainId, cuisineList, chef, rand, minScore = 1, cleanOut = false, methods = null }) {
  if (!limit) return [];
  if (methods) pool = pool.filter((id) => (INGREDIENTS[id]?.methods || []).some((m) => methods.includes(m)) && (methods.includes("raw") || !RAW_ONLY.has(id)));
  const picked = [];
  const cands = pool.map((id) => {
    let s = pairStrength(id, mainId) * 1.0 + pairingWith(id, chosen) * 0.35;
    if (cuisineList?.includes(id)) s += 2 - Math.min(1.2, cuisineList.indexOf(id) * 0.2);
    if (chef?.favoriteIngredients?.includes(id)) s += 0.8;
    if (DESSERTY.has(id) && group !== "fruit") s -= 2.5;
    s += rand() * 0.6;
    return { id, s };
  });
  cands.sort((a, b) => b.s - a.s);
  for (const c of cands) {
    if (picked.length >= limit) break;
    if (c.s < (cleanOut ? minScore - 1 : minScore)) continue;
    picked.push(c.id);
    chosen.push(c.id);
  }
  return picked;
}

// ---------------------------------------------------------------- taste math
function tasteTotals(groups, mainId, mainRole) {
  const tot = Object.fromEntries([...TASTES, "crunch"].map((k) => [k, 0]));
  const contributors = Object.fromEntries([...TASTES, "crunch"].map((k) => [k, []]));
  const add = (id, w) => {
    const d = info(id);
    if (!d) return;
    if (WINE.has(id)) w *= 0.4; // reduced in the pan: flavor stays, sharpness mostly cooks off
    for (const k of TASTES) {
      const v = (d.taste?.[k] || 0) * w;
      tot[k] += v;
      if (v >= 1) contributors[k].push(id);
    }
    const cr = (d.crunch || 0) * w;
    tot.crunch += cr;
    if (cr >= 1) contributors.crunch.push(id);
  };
  if (mainId) add(mainId, mainRole === "starch" ? 0.6 : GROUP_WEIGHT.main);
  for (const [g, ids] of Object.entries(groups)) {
    const w = GROUP_WEIGHT[g];
    if (!w) continue;
    for (const id of [].concat(ids || [])) if (id && id !== mainId) add(id, w);
  }
  for (const k of Object.keys(tot)) tot[k] = Math.round(tot[k] * 10) / 10;
  return { tot, contributors };
}

function targetsFor({ chef, mood, cuisine, template, style }) {
  const base = template.dessert ? SFAH.dessertTargets : SFAH.targets;
  const t = {};
  for (const [k, [lo, hi]] of Object.entries(base)) t[k] = [lo, hi];
  if (chef?.flavorBias) {
    for (const k of ["salt", "fat", "acid", "sweet", "umami"]) {
      const b = chef.flavorBias[k];
      if (b == null || !t[k]) continue;
      const shift = (b - 1.5) * 0.7;
      t[k] = [Math.max(0, t[k][0] + shift), t[k][1] + shift];
    }
  }
  for (const [k, d] of Object.entries(style?.targets || {})) if (t[k]) t[k] = [Math.max(0, t[k][0] + d), Math.max(0.5, t[k][1] + d)];
  const level = spiceLevel({ chef, mood, cuisine, template });
  t.spice = [[0, 0.8], [0.5, 3], [2, 5.5], [3.5, 8.5]][level];
  return t;
}

function spiceLevel({ chef, mood, cuisine, template }) {
  if (template?.dessert) return 0;
  if (mood.spice != null) return mood.spice;
  const c = cuisine.defaultSpice ?? 1;
  const b = chef?.flavorBias?.spice;
  return clamp(Math.round(b == null ? c : (c + b) / 2), 0, 3);
}

// ---------------------------------------------------------------- SFAH balancing
function rulesFor(element, { template, mainRole, groups }) {
  const rules = SFAH[element]?.rules || [];
  const roleSet = new Set([mainRole, groups.veg?.length ? "veg" : null, groups.aromatics?.length ? "aromatic" : null]);
  const specific = rules.filter((r) => r.when === `template:${template.id}`);
  const byRole = rules.filter((r) => r.when.startsWith("role:") && roleSet.has(r.when.slice(5)));
  const always = rules.filter((r) => r.when === "always");
  return [...specific, ...byRole, ...always];
}

function balance(ctx, rng) {
  const { groups, available, cuisine, template, targets, used, diet } = ctx;
  const extras = []; // suggestions not in fridge
  const adjustments = []; // human-readable fixes the engine applied
  const unusedAvail = () => available.filter((id) => !used.has(id) && passesDiet(id, diet));
  const take = (group, id, why) => {
    groups[group] = [...(groups[group] || []), id];
    used.add(id);
    adjustments.push({ element: why.element, text: why.text, id });
  };
  const suggest = (id, element, text) => {
    if (!id || extras.find((e) => e.id === id) || !passesDiet(id, diet) || used.has(id) || id === ctx.main) return;
    extras.push({ id, element, text });
  };

  let { tot } = tasteTotals(groups, ctx.main, ctx.mainRole);

  // ACID: below target -> add a finishing acid from the fridge, else suggest one.
  if (tot.acid < targets.acid[0]) {
    const order = uniq([...(cuisine.acid || []), ...SFAH.acid.finishingAcids]);
    const fromFridge = unusedAvail()
      .filter((id) => (INGREDIENTS[id]?.taste.acid || 0) >= 2 && !COOK_ACID.has(id) && (template.dessert || !DESSERTY.has(id)) && (INGREDIENTS[id]?.role !== "fruit" || ["orange"].includes(id)))
      .sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)) || pairStrength(b, ctx.main) - pairStrength(a, ctx.main));
    if (fromFridge.length) {
      const id = fromFridge[0];
      const g = groupOf(id) === "salty" ? "garnish" : "acid";
      take(g, id, { element: "acid", text: `Added ${displayName(id)} as the finishing acid; without it the dish would taste heavy.` });
    } else {
      const inDish = [...used].filter((id) => !WINE.has(id) && (INGREDIENTS[id]?.taste.acid || 0) >= 2);
      if (inDish.length) adjustments.push({ element: "acid", text: `Be generous with the ${displayName(inDish[0])} at the end; the dish wants more brightness.` });
      else {
        const s = order.find((id) => INGREDIENTS[id] && !COOK_ACID.has(id) && !used.has(id));
        suggest(s, "acid", `No acid in your fridge; a squeeze of ${displayName(s)} (or any vinegar) at the end would lift this.`);
      }
    }
  }

  // FAT: below target -> finishing fat, cheese or nuts from the fridge.
  ({ tot } = tasteTotals(groups, ctx.main, ctx.mainRole));
  if (tot.fat < targets.fat[0]) {
    const fin = unusedAvail().filter((id) => {
      const g = groupOf(id);
      if (!["fat", "cheese", "nuts", "dairy"].includes(g) || id === "milk") return false;
      if (id === "heavy cream" && !["pasta", "stew", "curry", "noodle-soup", "egg-dish", "fruit-dessert", "seared-pan-sauce"].includes(template.id)) return false;
      if ((template.dessert ? false : DESSERTY.has(id)) || (id === "butter" && template.method === "raw")) return false;
      if (["cheese", "dairy"].includes(g) && !(template.limits?.[g] > 0)) return false;
      if (g === "nuts" && (pairStrength(id, ctx.main) < 1 || !(template.limits?.garnish > 0) || !NUT_OK.includes(template.id))) return false;
      if (ctx.light && ["cheese", "dairy"].includes(g)) return false;
      return true;
    })
      .sort((a, b) => pairStrength(b, ctx.main) - pairStrength(a, ctx.main));
    if (fin.length) {
      const id = fin[0];
      const g = groupOf(id) === "fat" ? "finishFat" : groupOf(id);
      if (g === "finishFat") { ctx.finishFat = id; used.add(id); adjustments.push({ element: "fat", text: `Finishing with ${displayName(id)} for richness and aroma.`, id }); }
      else take(g, id, { element: "fat", text: `Added ${displayName(id)} for richness; the dish was running lean.` });
    } else {
      suggest((cuisine.fat || []).find((x) => x !== "vegetable oil") || "olive oil", "fat", "A finishing drizzle of fat would round this out.");
    }
  }

  // SALT / UMAMI: savory dishes need a salty-umami backbone beyond plain salt when possible.
  ({ tot } = tasteTotals(groups, ctx.main, ctx.mainRole));
  if (!template.dessert && tot.umami < targets.umami[0]) {
    const WESTERN = ["italian", "french", "spanish", "mediterranean", "american", "mexican"];
    const umami = unusedAvail().filter((id) => (INGREDIENTS[id]?.taste.umami || 0) >= 2 && ["salty", "cheese"].includes(groupOf(id)))
      // Western dishes get their savory depth from their own pantry (parmesan, anchovy, capers), not soy sauce.
      .filter((id) => !WESTERN.includes(ctx.cid) || (cuisine.salt || []).includes(id) || (groupOf(id) === "cheese" && (template.limits?.cheese || 0) > 0))
      .sort((a, b) => (cuisine.salt?.includes(b) ? 2 : 0) - (cuisine.salt?.includes(a) ? 2 : 0) || pairStrength(b, ctx.main) - pairStrength(a, ctx.main));
    if (umami.length) take(groupOf(umami[0]), umami[0], { element: "salt", text: `Seasoned with ${displayName(umami[0])} instead of only salt for savory depth (umami).` });
    else {
      const u = (cuisine.salt || []).find((x) => INGREDIENTS[x] && x !== "salt" && passesDiet(x, diet));
      suggest(u, "salt", `A little ${displayName(u)} would add savory depth (umami); otherwise just season well with salt.`);
    }
  }

  // CRUNCH: texture contrast.
  ({ tot } = tasteTotals(groups, ctx.main, ctx.mainRole));
  if (tot.crunch < targets.crunch[0] && !["stew", "curry", "noodle-soup"].includes(template.id)) {
    const c = unusedAvail().filter((id) => ["garnish", "nuts"].includes(groupOf(id)) && (INGREDIENTS[id].crunch || 0) >= 2 && (pairStrength(id, ctx.main) >= 1 || (cuisine.garnish || []).includes(id)) && (groupOf(id) !== "nuts" || NUT_OK.includes(template.id)));
    if (c.length) take(groupOf(c[0]), c[0], { element: "texture", text: `Topped with ${displayName(c[0])} for crunch; every bite needs a contrast.` });
    else suggest((cuisine.garnish || []).find((x) => INGREDIENTS[x] && INGREDIENTS[x].crunch >= 2) || "panko", "texture", "Something crunchy on top would give it contrast.");
  }

  // Over-target handling: spice, salt, fat.
  ({ tot } = tasteTotals(groups, ctx.main, ctx.mainRole));
  const warnings = [];
  if (tot.spice > targets.spice[1] && (groups.spicy || []).length > 1) {
    const dropped = groups.spicy.pop();
    used.delete(dropped);
    adjustments.push({ element: "spice", text: `Left out ${displayName(dropped)}; it would have pushed the heat past what you asked for.` });
    ({ tot } = tasteTotals(groups, ctx.main, ctx.mainRole));
  }
  if (tot.salt > targets.salt[1] + 1.5) {
    const salty = (groups.salty || []).map(displayName);
    warnings.push(`This leans salty${salty.length ? ` (${listJoin(salty)})` : ""}: use the lower amounts, hold the extra salt until you taste at the end, and let the acid balance it.`);
  }
  if (!template.dessert && tot.fat > targets.fat[1] + 1.5 && tot.acid < targets.acid[0]) warnings.push("This is a rich one: keep the acid generous and serve with something fresh or crunchy.");
  if (tot.spice < targets.spice[0] && ctx.spiceWanted >= 2 && ctx.moodSpice >= 2) {
    const sp = unusedAvail().filter((id) => groupOf(id) === "spicy");
    if (sp.length) take("spicy", sp[0], { element: "spice", text: `Added ${displayName(sp[0])}: you asked for heat.` });
    else warnings.push("You wanted it spicy but there's no chili in your fridge; add hot sauce or chili flakes if you have any.");
  }
  ({ tot } = tasteTotals(groups, ctx.main, ctx.mainRole));
  return { extras, adjustments, warnings, tot };
}

function statusOf(v, [lo, hi]) {
  if (v < lo) return "low";
  if (v > hi) return "high";
  return "good";
}

// ---------------------------------------------------------------- writing
function flavorWord(groups, main, rand) {
  const signature = ["kimchi", "gochujang", "miso", "doenjang", "chili crisp", "lemon", "lime", "honey", "garlic", "ginger", "butter", "sesame oil", "curry powder", "parmesan", "basil", "cilantro", "soy sauce", "balsamic vinegar", "coconut milk", "tahini", "harissa", "smoked paprika", "gochugaru", "fish sauce", "hoisin", "cheddar", "mozzarella", "feta", "maple syrup", "cumin", "sriracha", "yogurt", "perilla leaf", "dill", "mint", "sichuan peppercorn", "five spice", "olives", "capers", "white wine", "red wine", "dijon mustard"];
  const all = new Set([...(groups.salty || []), ...(groups.spicy || []), ...(groups.acid || []), ...(groups.herbs || []), ...(groups.cheese || []), ...(groups.aromatics || []), ...(groups.spices || []), ...(groups.sweet || []), ...(groups.curryBase || []), ...(groups.cookAcid || []), ...(groups.dairy || []), groups.finishFat].filter(Boolean));
  const found = signature.filter((s) => all.has(s) && s !== main);
  if (!found.length) return "";
  const first = found[0];
  const second = found.slice(1).find((x) => x !== first && rand() < 0.5);
  const name = (id) => titleCase(id === "soy sauce" ? "soy" : id === "balsamic vinegar" ? "balsamic" : id === "sesame oil" ? "sesame" : id === "coconut milk" ? "coconut" : id === "curry powder" ? "curry" : id === "dijon mustard" ? "dijon" : displayName(id));
  return second ? `${name(first)}-${name(second)}` : name(first);
}

const TITLE_NAME = { "canned tuna": "Tuna", "beef short rib": "Short Rib", "chicken wing": "Chicken Wings", "white fish": "Fish", "ground beef": "Beef", "ground pork": "Pork", "ground chicken": "Chicken", clams: "Clam", mussels: "Mussel", scallops: "Scallop", "green beans": "Green Bean", peas: "Pea", "bean sprouts": "Bean Sprout", "brussels sprouts": "Brussels Sprout", jalapeno: "Jalapeño", "perilla leaf": "Perilla" };
const titleName = (id) => TITLE_NAME[id] || titleCase(id);

function buildTitle({ template, cuisineId, main, mainRole, groups, rand }) {
  let noun = template.nouns?.[cuisineId] || template.nouns?.default || template.name;
  const st = (groups.starch || [])[0] || (mainRole === "starch" ? main : null);
  if (template.id === "noodle-soup" && st && cuisineId === "korean") noun = { udon: "Udon Guksu", "ramen noodles": "Ramyeon", "glass noodles": "Dangmyeon Guk" }[st] || "Guksu";
  else if (template.id === "noodle-soup" && st) noun = { udon: "Udon Soup", soba: "Soba Soup", "ramen noodles": cuisineId === "japanese" ? "Ramen" : noun, "rice noodles": cuisineId === "vietnamese" ? "Pho-style Noodle Soup" : "Rice Noodle Soup", "glass noodles": "Glass Noodle Soup" }[st] || noun;
  if (template.id === "noodles" && st && cuisineId === "korean") noun = { udon: "Udon Bokkeum", "glass noodles": "Japchae-style Noodles", "ramen noodles": "Ramyeon Bokkeum" }[st] || "Bokkeum Noodles";
  else if (template.id === "noodles" && st) noun = { udon: cuisineId === "japanese" ? "Yaki Udon" : "Stir-Fried Udon", soba: "Yakisoba-style Noodles", "glass noodles": "Japchae-style Noodles", "rice noodles": cuisineId === "thai" ? "Pad-style Rice Noodles" : "Stir-Fried Rice Noodles" }[st] || (noun.includes("Udon") || noun.includes("Japchae") ? "Stir-Fried Noodles" : noun);
  if (/Masala/.test(noun) && !(groups.spices || []).length && !(groups.curryBase || []).length) noun = template.nouns?.default || template.name;
  let flavor = flavorWord(groups, main, rand);
  // Don't say "Curry Curry".
  const nounWords = noun.toLowerCase().split(/[\s-]+/);
  if (flavor) flavor = flavor.split("-").filter((w) => !nounWords.includes(w.toLowerCase())).join("-");
  const mainName = mainRole === "starch" || (template.id === "egg-dish" && main === "egg") ? "" : titleName(main);
  const veg = (groups.veg || []).find((v) => v !== main && rand() < 0.55);
  const vegName = veg && mainRole !== "starch" ? ` & ${titleName(veg)}` : "";
  if (template.titleMode === "with") return [flavor, mainName + vegName, noun].filter(Boolean).join(" ").replace(/\s+/g, " ");
  if (template.dessert) return `${flavor ? flavor + " " : ""}Caramelized ${mainName}${template.id === "fruit-dessert" && main === "chocolate" ? " Dip" : ""}`.replace(/\s+/g, " ").trim();
  return [flavor, mainName + vegName, noun].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

function whyItWorks({ main, groups, cuisineId, tot, targets, template, adjustments, chef, twist, twistVia }) {
  const chosen = uniq([main, ...Object.values(groups).flat()].filter(Boolean));
  const notes = [];
  if (twist) notes.push({ kind: "twist", text: twistVia
    ? `Plot twist: ${displayName(twist)} doesn't usually meet ${displayName(main)}, but it bridges through ${displayName(twistVia)}, which loves both. That's the kind of leap that wins a 15-minute battle.`
    : `Plot twist: ${displayName(twist)} isn't the obvious move here, but it's a proven match with ${displayName(main)}. That's the kind of bridge that wins a 15-minute battle.` });
  // Pairings involving the main first, strongest first.
  const edges = [];
  for (let i = 0; i < chosen.length; i++) for (let j = i + 1; j < chosen.length; j++) {
    const s = pairStrength(chosen[i], chosen[j]);
    if (s >= 2) edges.push({ a: chosen[i], b: chosen[j], s, main: chosen[i] === main || chosen[j] === main });
  }
  edges.sort((x, y) => (y.main - x.main) || (y.s - x.s));
  for (const e of edges.slice(0, 3)) {
    notes.push({ kind: "pairing", text: `${titleCase(displayName(e.a))} + ${displayName(e.b)}: ${e.s === 3 ? "a classic pairing" : "a great match"}.` });
  }
  // Affinities: groups of ingredients known to sing together.
  const set = new Set(chosen);
  const affs = AFFINITIES.map((a) => ({ a, hit: a.items.filter((x) => set.has(x)).length }))
    .filter(({ a, hit }) => hit >= 3 && hit >= a.items.length - 1)
    .sort((x, y) => y.hit / y.a.items.length - x.hit / x.a.items.length || y.hit - x.hit);
  if (affs.length) {
    const { a, hit } = affs[0];
    const have = a.items.filter((x) => set.has(x));
    const label = hit === a.items.length ? `Built on a classic combo (${a.name})` : `Echoes a classic combo (${a.name})`;
    notes.push({ kind: "affinity", text: `${label}: ${listJoin(have.map(displayName))}${a.cuisine ? ` (${CUISINES[a.cuisine]?.name || a.cuisine})` : ""}.` });
  }
  // SFAH logic.
  const rich = tot.fat >= targets.fat[0] + 1;
  const acidItems = [...(groups.acid || []), ...(groups.salty || []).filter((x) => (INGREDIENTS[x]?.taste.acid || 0) >= 2), ...(groups.cookAcid || [])];
  if (rich && acidItems.length) notes.push({ kind: "sfah", text: `Acid vs. fat: ${listJoin(uniq(acidItems).map(displayName))} ${uniq(acidItems).length > 1 || /s$/.test(displayName(uniq(acidItems)[0])) ? "cut" : "cuts"} through the richness so each bite stays bright.` });
  const saltItems = (groups.salty || []).filter((x) => (INGREDIENTS[x]?.taste.umami || 0) >= 2);
  if (saltItems.length) notes.push({ kind: "sfah", text: `Salt with depth: ${listJoin(saltItems.map(displayName))} ${saltItems.length > 1 ? "season the dish and add" : "seasons the dish and adds"} umami, so it tastes savory, not just salty.` });
  if ((groups.garnish || []).length || (groups.nuts || []).length) notes.push({ kind: "texture", text: `Texture: ${listJoin([...(groups.garnish || []), ...(groups.nuts || [])].map(displayName))} on top ${[...(groups.garnish || []), ...(groups.nuts || [])].length > 1 ? "give" : "gives"} crunch against the soft parts.` });
  for (const a of adjustments.filter((x) => x.element !== "spice").slice(0, 2)) notes.push({ kind: "balance", text: a.text });
  return notes;
}

// ---------------------------------------------------------------- main entry
export function generateRecipe(opts = {}) {
  const {
    fridge = [], mood: moodText = "", chefId = null, cuisineId = null, seed = Date.now(),
    battle = false, diet: dietOpt = null, avoid = {}, servings = 2, style: styleOpt = "auto",
  } = opts;
  const rand = mulberry32(seed);
  const mood = parseMood(moodText);
  const diet = dietOpt || mood.diet;
  const styleId = styleOpt && STYLES[styleOpt] ? styleOpt : inferStyle(mood);
  const style = STYLES[styleId] || null;
  const styleSource = styleOpt && STYLES[styleOpt] ? "chosen" : styleId ? "mood" : null;
  const chef = chefId ? getChef(chefId) : null;
  const prompt = extractPromptIngredients(moodText);
  const avoidIds = [...prompt.avoids.map((a) => a.id), ...(mood.excludeIds || []).filter((id) => !prompt.wants.find((w) => w.id === id))];
  const fridgeIds = uniq(fridge.filter((id) => INGREDIENTS[id] && passesDiet(id, diet) && !avoidIds.includes(id)));
  // Sugar and flour are assumed pantry staples: usable even when not listed.
  const available = uniq([...fridgeIds, ...PANTRY_COOKING.filter((id) => INGREDIENTS[id] && passesDiet(id, diet) && !avoidIds.includes(id))]);
  const droppedForDiet = uniq(fridge.filter((id) => INGREDIENTS[id] && !passesDiet(id, diet)));
  const avoidedByPrompt = uniq(fridge.filter((id) => prompt.avoids.some((a) => a.id === id)));
  if (mood.lowCarb) for (let i = available.length - 1; i >= 0; i--) if (INGREDIENTS[available[i]]?.role === "starch" && !prompt.wants.find((w) => w.id === available[i])) available.splice(i, 1);
  const wanted = prompt.wants.map((w) => w.id).filter((id) => available.includes(id) && !PANTRY_COOKING.includes(id));
  const wantedMissing = prompt.wants.filter((w) => !available.includes(w.id) && !["salt", "black pepper", "vegetable oil", "water"].includes(w.id));
  mood.promptWants = wanted;

  if (!fridgeIds.length) {
    return { ok: false, reason: "empty", message: fridge.length ? "Everything in your fridge conflicts with the diet you picked." : "Your fridge is empty. Add a few things (or load a sample fridge) and try again.", mood: describeMood(mood) };
  }

  let cid = chooseCuisine({ chef, cuisineId, mood, available, rand, style, wanted });
  let cuisine = CUISINES[cid];
  const maxMinutes = battle ? 15 : mood.maxMinutes;

  let scored = scoreTemplates({ available, mood, chef, cuisine, cuisineId: cid, maxMinutes, avoid, rand, battle, style, styleChosen: styleSource === "chosen", wanted, fridge: fridgeIds });
  // Dish families named in the prompt are requirements: keep only matching dishes when any can be made.
  // With several families ("chicken noodle soup"), prefer dishes that satisfy all of them.
  let timeNote = null;
  if (mood.maxMinutes && !battle) {
    const fits = scored.filter((x) => x.item.t.minutes <= mood.maxMinutes);
    if (fits.length) scored = fits;
    else {
      const quickest = Math.min(...scored.map((x) => x.item.t.minutes));
      scored = scored.filter((x) => x.item.t.minutes === quickest);
      timeNote = `Nothing real cooks in ${mood.maxMinutes} minutes; this is the fastest option at about ${quickest}.`;
    }
  }
  let familyUnmet = null;
  if (mood.families.length) {
    const sets = mood.families.map((f) => new Set(f.templates));
    const all = scored.filter((x) => sets.every((st) => st.has(x.item.t.id)));
    const any = scored.filter((x) => sets.some((st) => st.has(x.item.t.id)));
    if (all.length) scored = all;
    else if (any.length) scored = any;
    else familyUnmet = mood.families;
  }
  let dessertFallback = false;
  if (!scored.length && !mood.dessert) {
    const alt = scoreTemplates({ available, mood: { ...mood, dessert: true }, chef, cuisine, cuisineId: cid, maxMinutes, avoid, rand, battle, style, styleChosen: styleSource === "chosen" });
    if (alt.length) { scored.push(...alt); dessertFallback = true; }
  }
  if (!scored.length) {
    const hint = mood.dessert ? "For dessert, add some fruit or chocolate." : "Add a protein (eggs, tofu, chicken...) or a hearty vegetable, or a starch like rice or pasta.";
    const dietNote = droppedForDiet.length ? ` (Your ${diet} filter set aside: ${droppedForDiet.map(displayName).join(", ")}.)` : "";
    return { ok: false, reason: "no-dish", message: `Not enough to build a dish from. ${hint}${dietNote}`, mood: describeMood(mood), cuisine: cid };
  }
  const { t: template, needPicks, mains, starchLed } = softPick(scored, rand, 0.85);
  // If the chosen dish isn't part of that cuisine's repertoire (e.g. "French fried rice"), relabel it with
  // the best-fitting cuisine that does make it, preferring the chef's own cuisines.
  if (!cuisineId && !(cuisine.templates || []).includes(template.id)) {
    const fits = CUISINE_IDS.filter((c) => CUISINES[c]?.templates?.includes(template.id));
    if (fits.length) {
      const lists = (c) => cuisineLists(CUISINES[c]);
      const scoreC = (c) => (chef?.cuisines?.includes(c) ? 5 - chef.cuisines.indexOf(c) : 0) + (mood.cuisines[c] || 0) * 2 + available.filter((id) => lists(c).has(id)).length * 0.5 + wanted.filter((w) => lists(c).has(w)).length;
      cid = fits.sort((a, b) => scoreC(b) - scoreC(a))[0];
      cuisine = CUISINES[cid];
    }
  }

  // Main
  let main;
  let mainRole;
  if (starchLed) {
    main = needPicks.starch[0];
    mainRole = "starch";
  } else {
    main = chooseMain({ mains, available, mood, chef, cuisine, template, avoid, rand, style });
    mainRole = INGREDIENTS[main].role === "main-protein" || INGREDIENTS[main].role === "main-veg" ? INGREDIENTS[main].role : INGREDIENTS[main].role;
  }

  const used = new Set([main]);
  const groups = {};
  // Needed items (starch / salad base / curry base).
  for (const [key, ids] of Object.entries(needPicks)) {
    const pool = ids.filter((x) => !used.has(x));
    const count = key === "base" ? 2 : 1;
    const ranked = pool.sort((a, b) => (wanted.includes(b) ? 10 : 0) - (wanted.includes(a) ? 10 : 0) || pairStrength(b, main) - pairStrength(a, main) + (cuisine.staples?.includes(b) ? 1 : 0) - (cuisine.staples?.includes(a) ? 1 : 0));
    groups[key] = ranked.slice(0, key === "curryBase" ? 2 : count);
    groups[key].forEach((x) => used.add(x));
  }
  if (groups.starch) groups.starch = groups.starch.slice(0, 1);

  const lim = { ...template.limits };
  if (mood.cleanOut) lim.veg = (lim.veg || 0) + 2;
  if (mood.glaze) lim.sweet = Math.max(lim.sweet || 0, 1);
  for (const [k, d] of Object.entries(style?.limits || {})) if (d < 0 || (lim[k] || 0) > 0 || ["veg", "spicy"].includes(k)) lim[k] = Math.max(0, (lim[k] || 0) + d);
  if (template.dessert) { lim.veg = 0; lim.aromatics = 0; lim.salty = 0; lim.spicy = 0; lim.creamy = 0; }
  const spiceWanted = spiceLevel({ chef, mood, cuisine, template });
  if (spiceWanted === 0) lim.spicy = 0;
  const lightMode = mood.weight === "light" || !!style?.light;
  if (lightMode) { lim.cheese = 0; lim.creamy = 0; lim.dairy = Math.min(lim.dairy || 0, 1); }
  else if (spiceWanted >= 3) lim.spicy = Math.max(lim.spicy || 0, 2);

  const chosen = [main, ...Object.values(groups).flat()];
  const byGroup = {};
  for (const id of available) {
    if (used.has(id)) continue;
    const g = groupOf(id);
    (byGroup[g] = byGroup[g] || []).push(id);
  }
  // Western dishes (not fusion) keep Asian sauces out unless the user named them.
  const ASIAN_SAUCES = ["soy sauce", "fish sauce", "oyster sauce", "doenjang", "gochujang", "miso", "hoisin", "chili crisp", "gochugaru", "kimchi"];
  if (["italian", "french", "spanish", "mediterranean", "american", "mexican"].includes(cid)) for (const g of ["salty", "spicy", "sweet"]) byGroup[g] = (byGroup[g] || []).filter((id) => !ASIAN_SAUCES.includes(id) || wanted.includes(id));
  if (spiceWanted === 0) for (const g of Object.keys(byGroup)) byGroup[g] = byGroup[g].filter((id) => (INGREDIENTS[id]?.taste.spice || 0) < 2 || wanted.includes(id));
  // A little spicy: one chili source at most.
  if (spiceWanted === 1) { let kept = 0; for (const g of ["salty", "spicy"]) byGroup[g] = (byGroup[g] || []).filter((id) => (INGREDIENTS[id]?.taste.spice || 0) < 2 || wanted.includes(id) || kept++ < 1); }
  // Toast and rice bowls don't roast: no hard vegetables that would end up raw.
  if (["toast", "rice-bowl", "tacos", "pasta"].includes(template.id)) byGroup.veg = (byGroup.veg || []).filter((id) => !["potato", "sweet potato", "beet", "butternut squash"].includes(id) || wanted.includes(id));
  // Bibimbap: namul-style vegetables, not tomato or potato.
  if (mood.bibimbap && template.id === "rice-bowl") byGroup.veg = (byGroup.veg || []).filter((id) => !["tomato", "cherry tomato", "potato"].includes(id));
  // A salad under a time limit can't wait for roasted vegetables: raw-friendly ones only.
  const NEEDS_ROAST = ["potato", "sweet potato", "eggplant", "butternut squash", "beet", "mushroom", "shiitake", "brussels sprouts", "cauliflower", "broccoli", "zucchini", "asparagus", "green beans", "peas"];
  if (template.id === "salad" && (mood.maxMinutes || battle) && (mood.maxMinutes || 15) < 30) byGroup.veg = (byGroup.veg || []).filter((id) => !NEEDS_ROAST.includes(id) || wanted.includes(id));
  if (lightMode) { byGroup.veg = (byGroup.veg || []).filter((id) => !["potato", "sweet potato"].includes(id) || wanted.includes(id)); byGroup.dairy = (byGroup.dairy || []).filter((id) => ["yogurt"].includes(id) || wanted.includes(id)); }
  const sel = (g, poolKey, limit, list, minScore, methods = null) =>
    (groups[g] = pickGroup({ group: g, pool: (byGroup[poolKey] || []).filter((x) => !used.has(x)), limit, chosen, mainId: main, cuisineList: list, chef, rand, minScore, cleanOut: mood.cleanOut, methods }))
      .forEach((x) => used.add(x));

  const dessert = !!template.dessert;
  sel("aromatics", "aromatic", lim.aromatics ?? 2, cuisine.aromatics, 0.5);
  // Ensure at least one aromatic for savory dishes when one exists.
  if (!dessert && !groups.aromatics.length && (byGroup.aromatic || []).length && lim.aromatics) {
    const a = byGroup.aromatic.find((x) => !used.has(x));
    if (a) { groups.aromatics.push(a); used.add(a); }
  }
  sel("veg", "veg", lim.veg ?? 2, cuisine.staples, 1.5, template.vegMethods || null);
  if (!dessert && lim.accent) {
    const accentPool = main === "egg" ? [] : (byGroup.protein || []).filter((x) => ACCENT_OK.has(x) && x !== main && !used.has(x) && (!["shrimp", "crab"].includes(x) || wanted.includes(x)) && !(x === "egg" && template.id === "pasta" && !wanted.includes("egg")));
    const acc = pickGroup({ group: "accent", pool: accentPool, limit: lim.accent, chosen, mainId: main, cuisineList: cuisine.staples, chef, rand, minScore: 2.2 });
    groups.accent = acc;
    acc.forEach((x) => used.add(x));
  } else groups.accent = [];
  // Eggs are often a topping for rice dishes.
  if (lim.accent && ["fried-rice", "rice-bowl", "noodle-soup", "toast", "pancake", "noodles"].includes(template.id) && available.includes("egg") && !used.has("egg") && passesDiet("egg", diet) && rand() < 0.75 && !groups.accent.length) {
    groups.accent.push("egg");
    used.add("egg");
  }
  sel("salty", "salty", lim.salty ?? 1, cuisine.salt, 1.5);
  sel("spicy", "spicy", lim.spicy ?? 1, cuisine.spice, 1.2);
  sel("sweet", "sweet", lim.sweet ?? 0, cuisine.sweet, 1.5);
  sel("cookAcid", "cookAcid", ["stew", "pasta", "curry", "seared-pan-sauce", "egg-dish"].includes(template.id) ? 1 : 0, SFAH.acid.cookingAcids, 1.5);
  // A finishing acid only if nothing sour is already in the dish (kimchi, tomato, wine...); balance() adds one if still short.
  const alreadySour = [...(groups.salty || []), ...(groups.cookAcid || []), ...(groups.veg || []), ...(groups.dairy || [])].some((x) => !WINE.has(x) && (INGREDIENTS[x]?.taste.acid || 0) >= 2);
  // ...unless a citrus/vinegar in the fridge is a strong match for the main (salmon + lemon), which always earns its place.
  const strongAcid = (byGroup.acid || []).some((x) => !used.has(x) && pairStrength(x, main) >= 2);
  sel("acid", "acid", alreadySour && !strongAcid ? 0 : 1, cuisine.acid, alreadySour ? 2 : 1.5);
  if (["salad", "toast", "tacos", "fruit-dessert"].includes(template.id)) byGroup.herbs = (byGroup.herbs || []).filter((x) => !WOODY.has(x));
  sel("herbs", "herbs", lim.herbs ?? 1, cuisine.herbs, 1.5);
  sel("garnish", "garnish", lim.garnish ?? 1, cuisine.garnish, 1.5);
  // Nuts only where they belong (stir-fries, noodles, salads, bowls, curries, desserts) and when the cuisine or main calls for them.
  const NUT_CUISINES = ["thai", "vietnamese", "chinese", "indian", "fusion", "american", "mediterranean"];
  byGroup.nuts = (byGroup.nuts || []).filter((x) => wanted.includes(x) || (NUT_OK.includes(template.id) && ((cuisine.garnish || []).includes(x) || (NUT_CUISINES.includes(cid) && pairStrength(x, main) >= 2))));
  sel("nuts", "nuts", Math.min(1, lim.garnish ?? 1), [], 2);
  const CHEESE_OK = { pasta: ["parmesan", "mozzarella", "ricotta", "feta", "goat cheese"], tacos: ["cheddar", "feta", "mozzarella"], "fried-rice": ["mozzarella", "cheddar"], salad: ["feta", "goat cheese", "parmesan"], "sheet-pan": ["parmesan", "feta", "goat cheese"], "fruit-dessert": ["ricotta", "cream cheese", "goat cheese"], pancake: ["mozzarella", "cheddar", "parmesan"] };
  if (CHEESE_OK[template.id]) byGroup.cheese = (byGroup.cheese || []).filter((x) => CHEESE_OK[template.id].includes(x) || wanted.includes(x));
  sel("cheese", "cheese", lim.cheese ?? 0, cuisine.staples, 1.5);
  // Milk and cream only go where there's a sauce or broth to take them (cream also tops desserts).
  const LIQUID_OK = { milk: ["pasta", "stew", "curry", "noodle-soup", "egg-dish"], "heavy cream": ["pasta", "stew", "curry", "noodle-soup", "egg-dish", "fruit-dessert", "seared-pan-sauce"] };
  byGroup.dairy = (byGroup.dairy || []).filter((x) => !LIQUID_OK[x] || LIQUID_OK[x].includes(template.id) || wanted.includes(x));
  sel("dairy", "dairy", lim.dairy ?? 0, cuisine.fat, 1.8);
  sel("creamy", "creamy", lim.creamy ?? 0, cuisine.fat, 1.5);
  sel("spices", "spices", ["curry", "tacos", "sheet-pan", "stew", "noodle-soup", "fruit-dessert", "egg-dish"].includes(template.id) ? 2 : 0, [], 1);
  sel("fruit", "fruit", lim.fruit ?? 0, [], 1.5);
  if (["stew", "noodle-soup", "curry", "seared-pan-sauce"].includes(template.id)) {
    const stocks = (byGroup.stock || []).filter((x) => !used.has(x) && (x !== "coconut milk" || template.id === "curry"));
    if (stocks.length) { groups.stock = [stocks.sort((a, b) => pairStrength(b, main) - pairStrength(a, main))[0]]; used.add(groups.stock[0]); }
  }
  // Optional starch to serve with.
  if (!groups.starch && template.serveWith) {
    const s = template.serveWith.find((x) => available.includes(x) && !used.has(x));
    if (s) { groups.starch = [s]; used.add(s); }
  }

  for (const id of (mood.wants || []).filter((w) => available.includes(w) && !used.has(w))) {
    const g = groupOf(id) === "fat" ? "finishFat" : groupOf(id);
    if (g === "finishFat" || !(lim[g] > 0) || (groups[g] || []).length >= lim[g]) continue;
    groups[g] = [...(groups[g] || []), id];
    used.add(id);
    break; // one is enough
  }
  // Every ingredient named in the prompt makes it into the dish (the safety net writes it into the method).
  for (const id of wanted) {
    if (used.has(id) || dessert !== !!template.dessert) continue;
    if (dessert && !["fruit", "sweet", "dairy", "nuts", "cheese"].includes(groupOf(id))) continue;
    let g = groupOf(id);
    if (g === "protein") g = "accent";
    if (g === "starch") g = groups.starch?.length ? "accent" : "starch";
    if (g === "fat") continue;
    groups[g] = [...(groups[g] || []), id];
    used.add(id);
  }

  // Fats: cooking fat chosen for the heat level, finishing fat for flavor.
  const method = template.method;
  const fats = (byGroup.fat || []).filter((x) => !used.has(x));
  let cookFat = "vegetable oil";
  if (!HIGH_HEAT.has(method)) {
    const pref = template.id === "salad" ? null : [...(cuisine.fat || []), ...SFAH.fat.cookingFats.medium].find((f) => fats.includes(f) && f !== "sesame oil" && f !== "coconut milk");
    if (pref) cookFat = pref;
  } else if (fats.includes("vegetable oil")) cookFat = "vegetable oil";
  if (cookFat !== "vegetable oil") used.add(cookFat);
  let finishFat = null;
  const finOrder = [...(cuisine.fat || []), ...SFAH.fat.cookingFats.finishing].filter((f) => INGREDIENTS[f]?.role === "fat" && f !== "vegetable oil");
  // Butter finishes Western-style dishes; dumplings, noodles, soups and stir-fries get sesame or olive oil.
  const BUTTER_OK = ["pasta", "seared-pan-sauce", "egg-dish", "toast", "stew", "sheet-pan", "fried-rice", "fruit-dessert", "curry"];
  const ASIAN = ["korean", "japanese", "chinese", "thai", "vietnamese", "indian"];
  const fin = finOrder.find((f) => fats.includes(f) && f !== cookFat && !(f === "butter" && (template.method === "raw" || !BUTTER_OK.includes(template.id) || ASIAN.includes(cid))) && pairStrength(f, main) + (cuisine.fat?.includes(f) ? 2 : 0) >= 2);
  if (fin && !dessert && !(lightMode && fin === "butter")) { finishFat = fin; used.add(fin); }
  if (dessert && fats.includes("butter")) { cookFat = "butter"; used.add("butter"); }

  // Creative style: one plot-twist ingredient that bridges cuisines (a known-good but unexpected pairing).
  let twist = null;
  let twistVia = null;
  if (style?.twist && !dessert) {
    const lists = cuisineLists(cuisine);
    const cands = available.filter((id) => !used.has(id) && passesDiet(id, diet) && ["salty", "spicy", "sweet", "cheese", "creamy", "herbs", "garnish", "nuts", "dairy", "fruit"].includes(groupOf(id)) && !DESSERTY.has(id))
      // Same rules as everything else: liquid dairy only into sauces/broths, cheese only where the dish takes cheese.
      .filter((id) => !["milk", "heavy cream"].includes(id) || ["pasta", "stew", "curry", "noodle-soup", "egg-dish"].includes(template.id))
      .filter((id) => groupOf(id) !== "cheese" || (template.limits?.cheese || 0) > 0)
      .filter((id) => groupOf(id) !== "nuts" || NUT_OK.includes(template.id))
      .map((id) => {
        // Direct (non-classic) match with the main, or a "bridge" through something already in the dish.
        const direct = pairStrength(id, main);
        const bridgeVia = chosen.filter((c) => c !== main && pairStrength(id, c) >= 2).sort((a, b) => pairStrength(id, b) - pairStrength(id, a))[0] || null;
        return { id, direct, bridgeVia, s: (lists.has(id) ? 0 : 1.5) + (direct ? 1 : 0) + (bridgeVia ? 0.6 : 0) + rand() };
      })
      .filter((c) => (c.direct >= 1 && c.direct <= 2) || (c.direct === 0 && c.bridgeVia))
      .sort((a, b) => b.s - a.s);
    if (cands.length) {
      twist = cands[0].id;
      twistVia = cands[0].direct ? null : cands[0].bridgeVia;
      const g0 = groupOf(twist);
      const g = g0 === "fruit" ? "garnish" : g0;
      groups[g] = [...(groups[g] || []), twist];
      used.add(twist);
    }
  }
  const targets = targetsFor({ chef, mood, cuisine, template, style });
  const bctx = { groups, available, cuisine, cid, template, targets, used, diet, main, mainRole, finishFat, spiceWanted, moodSpice: mood.spice ?? -1, light: lightMode };
  groups.cookFat = [cookFat];
  groups.finishFat = finishFat ? [finishFat] : [];
  const bal = balance(bctx, rand);
  finishFat = bctx.finishFat || finishFat;
  groups.finishFat = finishFat ? [finishFat] : [];
  const tot = bal.tot;

  // Label honesty: if the dish's signature seasonings clearly belong to another cuisine (doenjang, kimchi ->
  // Korean), relabel it, unless the user picked the cuisine themselves.
  if (!cuisineId) {
    const inDish = new Set([main, ...Object.values(groups).flat()].filter(Boolean));
    // Pastes and sauces are strong signals; a few herbs or pantry items only weakly suggest a cuisine.
    const WEAK = new Set(["basil", "chickpea", "coconut milk", "fish sauce", "rice noodles", "balsamic vinegar", "dijon mustard"]);
    const count = (c) => (CUISINE_MARKERS[c] || []).filter((x) => inDish.has(x)).reduce((a, x) => a + (WEAK.has(x) ? 0.4 : 1), 0);
    const best = Object.keys(CUISINE_MARKERS).filter((c) => CUISINES[c]).sort((a, b) => count(b) - count(a))[0];
    if (best && count(best) >= 0.8 && count(best) > count(cid) && best !== cid && (cid !== "fusion" || !chef)) {
      // A chef cooking outside their lane reads as fusion; otherwise use the seasoning's cuisine.
      const westernBest = ["italian", "french", "spanish", "mediterranean", "american", "mexican"].includes(best);
      const asianSauce = ["soy sauce", "fish sauce", "oyster sauce", "doenjang", "gochujang", "miso", "hoisin", "kimchi", "sesame oil"].some((x) => inDish.has(x));
      cid = (chef && !chef.cuisines.includes(best) && chef.cuisines.includes("fusion")) || (westernBest && asianSauce) ? "fusion" : best;
      cuisine = CUISINES[cid];
    } else if (["italian", "french", "mediterranean", "american", "spanish", "mexican"].includes(cid) && count(cid) < 1 && (inDish.has("soy sauce") || ["sesame oil", "rice vinegar", "ginger"].filter((x) => inDish.has(x)).length >= 2)) {
      cid = "fusion"; // soy + sesame + ginger is not Italian
      cuisine = CUISINES[cid];
    }
  }

  // After the final label is known: Korean/Japanese/Chinese/Thai/Vietnamese/Indian dishes don't get a butter
  // finish, peanuts only where the cuisine uses them, and Western herbs don't land on Korean/Japanese food.
  {
    const ASIAN_FINAL = ["korean", "japanese", "chinese", "thai", "vietnamese", "indian"];
    const drop = (g, id) => { groups[g] = (groups[g] || []).filter((x) => x !== id); used.delete(id); };
    if (ASIAN_FINAL.includes(cid) && cookFat === "butter") { used.delete("butter"); cookFat = "vegetable oil"; groups.cookFat = [cookFat]; }
    if (ASIAN_FINAL.includes(cid)) for (const g of ["dairy", "creamy"]) if ((groups[g] || []).includes("butter") && !wanted.includes("butter")) drop(g, "butter");
    if (ASIAN_FINAL.includes(cid) && finishFat === "butter") {
      finishFat = available.includes("sesame oil") && !used.has("sesame oil") && cid !== "indian" ? "sesame oil" : null;
      groups.finishFat = finishFat ? [finishFat] : [];
      if (finishFat) used.add(finishFat);
    }
    if (["korean", "japanese"].includes(cid)) {
      for (const n of (groups.nuts || []).filter((x) => !wanted.includes(x))) drop("nuts", n);
      for (const h of (groups.herbs || []).filter((x) => ["basil", "cilantro", "dill", "oregano", "rosemary", "thyme", "tarragon", "sage", "parsley"].includes(x) && !wanted.includes(x))) drop("herbs", h);
    }
    if ((groups.herbs || []).includes("basil") && (groups.herbs || []).includes("cilantro")) drop("herbs", wanted.includes("basil") ? "cilantro" : "basil");
    // Bibimbap needs its gochujang.
    if (mood.bibimbap && available.includes("gochujang") && !(groups.spicy || []).includes("gochujang") && passesDiet("gochujang", diet)) { groups.spicy = ["gochujang", ...(groups.spicy || []).slice(0, 0)]; used.add("gochujang"); }
  }

  // ------------------------------------------------ context for step writing
  const allGroups = { ...groups };
  const N = (id) => displayName(id);
  const ctx = {
    main, mainRole, hasMain: mainRole !== "starch", cuisineId: cid, cuisine, chef, templateId: template.id, bibimbap: !!mood.bibimbap,
    accent: groups.accent || [],
    // Solid pickles (kimchi, olives, capers, pickles) are cooked/added like vegetables, not stirred into a sauce.
    pickles: (groups.salty || []).filter((x) => INGREDIENTS[x]?.role === "pickle"),
    veg: [...(groups.veg || []), ...(PICKLE_AS_VEG.has(template.id) ? (groups.salty || []).filter((x) => INGREDIENTS[x]?.role === "pickle") : [])], base: groups.base || [], aromatics: [...(groups.aromatics || []), ...(groups.spicy || []).filter((x) => INGREDIENTS[x]?.role === "aromatic"), ...(groups.herbs || []).filter((x) => WOODY.has(x))],
    starch: mainRole === "starch" ? main : (groups.starch || [])[0] || null, creamy: groups.creamy || [], salty: (groups.salty || []).filter((x) => !PICKLE_AS_VEG.has(template.id) || INGREDIENTS[x]?.role !== "pickle"), spicy: (groups.spicy || []).filter((x) => INGREDIENTS[x]?.role !== "aromatic"), sweet: groups.sweet || [],
    acid: groups.acid || [], cookAcid: groups.cookAcid || [], cookFat, finishFat, herbs: (groups.herbs || []).filter((x) => !WOODY.has(x)),
    saltyAll: groups.salty || [],
    garnish: groups.garnish || [], nuts: groups.nuts || [], cheese: groups.cheese || [], dairy: groups.dairy || [],
    stock: (groups.stock || [])[0] || null, spices: groups.spices || [], curryBase: groups.curryBase || [], fruit: groups.fruit || [],
    timeLimited: !!maxMinutes && maxMinutes < 40,
    N, L: (arr) => listJoin(arr), D: (id) => INGREDIENTS[id],
    prepOf: (id) => CUT_PREP[id]?.[QUICK_CUT_TEMPLATES.has(template.id) ? "quick" : "whole"] || (INGREDIENTS[id]?.prep && !["measure and add", "spoon", "whisk in"].includes(INGREDIENTS[id].prep) ? INGREDIENTS[id].prep : null),
    A: (id) => shortAmount(id, Object.entries(groups).find(([, v]) => [].concat(v).includes(id))?.[0] || "salty"),
    AN: (id) => {
      const a = shortAmount(id, Object.entries(groups).find(([, v]) => [].concat(v).includes(id))?.[0] || "salty");
      const n = displayName(id);
      return a.toLowerCase().includes(n.toLowerCase()) || a.toLowerCase().includes(id) ? a : `${a} ${n}`;
    },
    isMeat: (id) => MEAT_IDS.has(id) || SEAFOOD.has(id),
    isRedMeat: (id) => MEAT_IDS.has(id),
    acidVerb: () => {
      const a = (groups.acid || [])[0];
      if (!a) return "";
      return ["lemon", "lime", "orange"].includes(a) ? `a squeeze of ${N(a)}` : `a splash of ${N(a)}`;
    },
  };
  const steps = template.steps(ctx).filter(Boolean);
  // Safety net: every chosen ingredient must show up in the method. Fold any the template didn't mention into a sensible step.
  {
    const text = steps.filter((x) => !x.startsWith("Prep. ")).join(" ").toLowerCase();
    const mentioned = (id) => text.includes(N(id).toLowerCase()) || text.includes(id.toLowerCase());
    const missing = {};
    for (const [g, ids] of Object.entries(groups)) {
      if (g === "cookFat") continue;
      for (const id of [].concat(ids || [])) if (id && id !== main && !mentioned(id)) (missing[g] = missing[g] || []).push(id);
    }
    const L = (ids) => listJoin(ids.map(N));
    const cookedDish = template.method !== "raw" && !dessert;
    const woodyMissing = (missing.herbs || []).filter((x) => WOODY.has(x));
    if (woodyMissing.length) missing.herbs = (missing.herbs || []).filter((x) => !WOODY.has(x));
    const aromaticsMissing = [...(missing.aromatics || []), ...(cookedDish ? woodyMissing : []), ...(missing.spicy || []).filter((x) => INGREDIENTS[x]?.role === "aromatic")];
    if (missing.spicy) missing.spicy = missing.spicy.filter((x) => INGREDIENTS[x]?.role !== "aromatic");
    const ASSEMBLY = /^(Build|Top |Chop the|Pile|Slice the|Plate|Serve|Spoon|Ladle|Toss with|Season the greens|Dressing:|Finish off|Top off|Fold the dumpling|Warm the tortillas|Cut into wedges|Eat |Scatter)/;
    let assemblyIdx = steps.findIndex((x, i) => i > 0 && ASSEMBLY.test(x));
    if (assemblyIdx === -1) assemblyIdx = steps.length;
    const insertions = [];
    // Aromatics join the first step that heats fat; in raw dishes they're sliced thin into the mix.
    if (aromaticsMissing.length) {
      const heatIdx = steps.findIndex((x) => /\b(Heat|Warm|hot pan|skillet|wok|pot over|over medium|over high)\b/i.test(x) && !x.startsWith("Prep. "));
      if (cookedDish && heatIdx >= 0) insertions.push({ at: heatIdx + 1, text: `Add ${L(aromaticsMissing)} to the pan and cook until soft and fragrant, 1–2 minutes.` });
      else {
        const g = aromaticsMissing.filter((x) => ["garlic", "ginger"].includes(x));
        const other = aromaticsMissing.filter((x) => !g.includes(x));
        const dressIdx = steps.findIndex((x) => x.startsWith("Dressing:"));
        const at = dressIdx >= 0 ? dressIdx + 1 : assemblyIdx;
        if (g.length) insertions.push({ at, text: `Grate a little ${L(g)} into the dressing; raw, half a clove or a small knob is plenty.` });
        if (other.length) insertions.push({ at, text: `Stir the prepped ${L(other)} into the dressing for a few minutes so ${other.length > 1 || /s$/.test(N(other[0])) ? "they mellow" : "it mellows"} before tossing.` });
      }
    }
    if (missing.accent) {
      insertions.push({ at: Math.min(2, steps.length), text: `Cook ${L(missing.accent)} first and set aside.` });
      insertions.push({ at: assemblyIdx, text: `Add the ${L(missing.accent)} back in just before serving.` });
    }
    const vegMissing = [...(missing.veg || []), ...(missing.base || [])];
    if (vegMissing.length && !dessert) {
      const raw = vegMissing.filter((x) => RAW_ONLY.has(x) || template.method === "raw");
      const cooked = vegMissing.filter((x) => !raw.includes(x));
      if (raw.length) insertions.push({ at: assemblyIdx, text: `Slice ${L(raw)} and add raw for crunch.` });
      if (cooked.length) insertions.push({ at: assemblyIdx, text: `Cook ${L(cooked)} in the pan with a pinch of salt until tender, hardest first, before you assemble.` });
    }
    if (missing.stock) insertions.push({ at: assemblyIdx, text: `Use ${L(missing.stock)} as the cooking liquid instead of water.` });
    // Cooking acids (wine, tomato paste) go in early to reduce, right after the first step that heats the pan.
    if (missing.cookAcid?.length && cookedDish) {
      const heatIdx2 = steps.findIndex((x) => /\b(Heat|Warm|hot pan|skillet|wok|pot over|over medium|over high)\b/i.test(x) && !x.startsWith("Prep. "));
      insertions.push({ at: heatIdx2 >= 0 ? heatIdx2 + 1 : Math.min(2, steps.length), text: `Add ${L(missing.cookAcid)} and let it bubble for a minute or two to cook off the raw edge.` });
      missing.cookAcid = [];
    }
    const season = [...(missing.salty || []), ...(missing.spicy || []), ...(missing.sweet || []), ...(missing.spices || []), ...(missing.cookAcid || []), ...(missing.curryBase || [])];
    if (season.length) {
      const seasonIdx = steps.findIndex((x) => /^(Season|Stir together|Loosen|Pour in|Add the|Toss|Mix|Dressing:)/.test(x) && [...ctx.salty, ...ctx.spicy].some((id) => x.includes(N(id))));
      const at = seasonIdx >= 0 && seasonIdx < assemblyIdx ? seasonIdx + 1 : assemblyIdx;
      insertions.push({ at, text: `Work ${L(season)} into the seasoning a little at a time, tasting as you go${(missing.sweet || []).length ? "; a touch of sweetness rounds off salt and chili" : ""}.` });
    }
    const liquidDairy = (missing.dairy || []).filter((x) => ["milk", "heavy cream"].includes(x));
    if (liquidDairy.length && !dessert && ["pasta", "stew", "curry", "noodle-soup", "egg-dish"].includes(template.id)) insertions.push({ at: assemblyIdx, text: `Stir a splash of ${L(liquidDairy)} into the sauce or broth at the end for a softer, creamier finish.` });
    if (missing.dairy) missing.dairy = missing.dairy.filter((x) => !liquidDairy.includes(x));
    const finish = [...(missing.acid || []), ...(missing.dairy || []), ...(missing.creamy || []), ...(missing.cheese || []), ...(missing.herbs || []), ...(missing.garnish || []), ...(missing.nuts || []), ...(missing.finishFat || []), ...(missing.fruit || []), ...(cookedDish ? [] : woodyMissing.length ? [] : [])];
    const end = [];
    if (finish.length) end.push(`Finish with ${L(finish)} on top.`);
    if (missing.starch) end.push(`Serve with ${L(missing.starch)}.`);
    // Insert from the back so indices stay valid.
    insertions.sort((x, y) => y.at - x.at).forEach((ins) => steps.splice(ins.at, 0, ins.text));
    steps.push(...end);
  }
  if (style?.finish) {
    const extra = style.finish({ sliceable: (MEAT_IDS.has(main) || ["salmon", "white fish", "duck"].includes(main)) && !["ground beef", "ground pork", "ground chicken", "bacon", "spam", "sausage"].includes(main), template: template.id, hasSauce: ["seared-pan-sauce", "pasta", "curry", "stew", "stir-fry", "rice-bowl"].includes(template.id), mainName: N(main), creamy: ctx.creamy.map(N), spicy: ctx.spicy.filter((x) => ["sauce"].includes(INGREDIENTS[x]?.role)).map(N) });
    if (extra) steps.push(extra);
  }

  // ------------------------------------------------ ingredient list
  const GROUP_LABEL = {
    main: "Main", accent: "Main", veg: "Vegetables", base: "Vegetables", aromatics: "Aromatics", starch: "Base",
    salty: "Seasoning", spicy: "Seasoning", sweet: "Seasoning", cookAcid: "Seasoning", spices: "Seasoning", curryBase: "Seasoning",
    stock: "Liquid", dairy: "Richness", cheese: "Richness", acid: "Finish", herbs: "Finish", garnish: "Finish", nuts: "Finish",
    finishFat: "Finish", cookFat: "Cooking fat", fruit: "Main", creamy: "Richness",
  };
  const list = [];
  const pushIng = (id, group) => {
    if (!id || list.find((x) => x.id === id)) return;
    const fromFridge = fridge.includes(id);
    list.push({
      id, name: N(id), group, label: GROUP_LABEL[group] || "Other",
      amount: amountFor(id, group === "main" ? "main" : group, { role: INGREDIENTS[id]?.role, template: template.id }),
      fromFridge, pantry: !fromFridge, note: INGREDIENTS[id]?.note || "",
    });
  };
  pushIng(main, mainRole === "starch" ? "starch" : "main");
  for (const g of ["accent", "fruit", "starch", "base", "veg", "aromatics", "curryBase", "stock", "cookAcid", "salty", "spicy", "sweet", "spices", "dairy", "creamy", "cheese", "cookFat", "acid", "herbs", "garnish", "nuts", "finishFat"]) {
    for (const id of [].concat(groups[g] || [])) pushIng(id, g);
  }
  list.push({ id: "salt", name: "salt", group: "pantry", label: "Pantry", amount: "to taste", fromFridge: false, pantry: true });
  if (!dessert) list.push({ id: "black pepper", name: "black pepper", group: "pantry", label: "Pantry", amount: "to taste", fromFridge: fridge.includes("black pepper"), pantry: true });

  // ------------------------------------------------ SFAH report
  const { contributors } = tasteTotals(groups, main, mainRole);
  const heatMethod = SFAH.heat.methods[method] || SFAH.heat.methods.saute;
  const pickRule = (el) => {
    let r = rulesFor(el, { template, mainRole, groups });
    // Keep heat advice relevant to the actual method (no searing tips for a simmered stew).
    if (el === "heat" && !["sear", "stir-fry", "pan-fry", "roast", "grill", "broil"].includes(method)) r = r.filter((x) => !/sear|crust|crowd/i.test(x.text));
    if (el === "heat" && ["raw"].includes(method)) r = r.filter((x) => !/pan|heat/i.test(x.text) || /raw/i.test(x.text));
    return r.length ? r[Math.floor(rand() * Math.min(2, r.length))].text : "";
  };
  const sfah = {
    salt: tot.salt < targets.salt[0]
      ? { value: Math.round(targets.salt[0] * 10) / 10, target: targets.salt, status: "good", sources: uniq([...contributors.salt, "salt"]), rule: pickRule("salt"), note: "topped up with salt to taste" }
      : { value: tot.salt, target: targets.salt, status: statusOf(tot.salt, targets.salt), sources: uniq(contributors.salt), rule: pickRule("salt") },
    fat: { value: tot.fat, target: targets.fat, status: statusOf(tot.fat, targets.fat), sources: uniq([...contributors.fat, cookFat]), rule: pickRule("fat") },
    acid: { value: tot.acid, target: targets.acid, status: statusOf(tot.acid, targets.acid), sources: uniq(contributors.acid), rule: pickRule("acid") },
    heat: { method, level: heatMethod.level, text: heatMethod.text, doneness: heatMethod.doneness, rule: pickRule("heat") },
  };
  const tastes = {};
  for (const k of ["sweet", "umami", "spice", "bitter", "crunch"]) tastes[k] = { value: tot[k], target: targets[k] || null, sources: uniq(contributors[k] || []) };

  // ------------------------------------------------ chef flavor
  let chefTip = null;
  let finishingTouch = null;
  if (chef) {
    chefTip = chef.tips?.length ? chef.tips[Math.floor(rand() * chef.tips.length)] : null;
    const ft = (chef.finishingTouches || []).filter((f) => available.includes(f.ingredient) || f.ingredient === "salt");
    finishingTouch = ft.length ? ft[Math.floor(rand() * ft.length)] : null;
    if (finishingTouch && !list.find((x) => x.id === finishingTouch.ingredient) && INGREDIENTS[finishingTouch.ingredient]) {
      list.push({ id: finishingTouch.ingredient, name: N(finishingTouch.ingredient), group: "chef", label: "Chef's touch", amount: "a little", fromFridge: true, pantry: false, note: "" });
    }
  }

  let title = buildTitle({ template, cuisineId: cid, main, mainRole, groups, rand });
  if (mood.bibimbap && template.id === "rice-bowl") title = `${titleName(main)} Bibimbap-style Bowl`;
  if (styleId === "fine-dining" && mainRole !== "starch" && !dessert && ["seared-pan-sauce", "salad", "sheet-pan"].includes(template.id)) {
    // Menu-style: "Steak, Red Wine & Shallot, Thyme" - main, its defining flavors, then a fresh component.
    const plain = new Set(["soy sauce", "vegetable oil", "salt", "black pepper", "sugar"]);
    const comps = uniq([...(groups.cookAcid || []), ...(groups.salty || []), ...(groups.spicy || []), groups.finishFat?.[0], ...(groups.acid || []), ...(groups.aromatics || [])].filter((x) => x && !plain.has(x))).slice(0, 2).map(titleName);
    const side = [...(groups.veg || []), ...(groups.herbs || []), ...(groups.garnish || [])].filter(Boolean)[0];
    const sauceWord = template.id === "seared-pan-sauce" ? "Pan Sauce" : template.id === "salad" ? "Dressing" : "Glaze";
    title = `${titleName(main)}${comps.length ? ` with ${comps.join("–")} ${sauceWord}` : ""}${side ? ` & ${titleName(side)}` : ""}`;
  }
  const nickname = battleName({ style: styleId, battle, mainName: mainRole === "starch" ? null : titleName(main), flavor: flavorWord(groups, main, rand).split("-")[0] || null, noun: template.nouns?.default || template.name, rand });
  if (wantedMissing.length) bal.warnings.unshift(`You mentioned ${listJoin(wantedMissing.map((w) => w.word))}, but ${wantedMissing.length > 1 ? "they're" : "it's"} not in your fridge, so this works with what you have.`);
  if (familyUnmet) {
    const HINT = { noodles: "ramen, udon, soba, rice noodles or pasta", pasta: "pasta", rice: "rice", tacos: "tortillas", dumplings: "dumpling wrappers", toast: "bread", curry: "coconut milk or curry powder", salad: "salad greens or crunchy vegetables", eggs: "eggs" };
    const need = familyUnmet.map((f) => HINT[f.id]).filter(Boolean);
    bal.warnings.unshift(`You asked for ${listJoin(familyUnmet.map((f) => f.label))}, but nothing in your fridge makes that${need.length ? ` (add ${listJoin(need, "or")})` : ""}, so here's the closest thing.`);
  }
  if (timeNote) bal.warnings.unshift(timeNote);
  if (mood.servings && mood.servings !== 2) bal.warnings.push(`Amounts are for 2; multiply everything by ${Math.round((mood.servings / 2) * 10) / 10} to feed ${mood.servings}.`);
  if (avoidedByPrompt.length) bal.warnings.push(`Left out ${listJoin(avoidedByPrompt.map(displayName))}, as you asked.`);
  if (dessertFallback) bal.warnings.unshift("Nothing savory can be built from this fridge, so here's dessert instead.");
  if (mood.dessert && !dessert) bal.warnings.unshift("You wanted something sweet, but there's no fruit or chocolate in your fridge, so here's a savory pick instead.");
  let minutes = template.minutes;
  if (["stew", "curry"].includes(template.id) && ["beef short rib", "pork", "lamb", "beef chuck", "lamb shoulder", "pork shoulder"].includes(main) && !ctx.timeLimited) minutes = 90;
  if (["stew", "curry", "sheet-pan", "noodle-soup"].includes(template.id) && ["chicken drumstick", "whole chicken"].includes(main)) minutes = Math.max(minutes, 55);
  if (template.id === "salad" && steps.some((x) => x.startsWith("Roast "))) minutes += steps.some((x) => /25–30 minutes/.test(x)) ? 25 : 12;
  if (battle) minutes = 15;
  if (!list.find((x) => x.id === "vegetable oil") && steps.some((x) => x.includes("vegetable oil"))) list.splice(list.length - 2, 0, { id: "vegetable oil", name: "vegetable oil", group: "pantry", label: "Pantry", amount: "2 tbsp", fromFridge: fridge.includes("vegetable oil"), pantry: true });

  const usedIds = new Set(list.map((x) => x.id));
  return {
    ok: true,
    seed,
    title,
    nickname,
    style: styleId,
    styleLabel: style?.label || null,
    styleSource,
    twist,
    template: template.id,
    templateName: template.name,
    cuisine: cid,
    cuisineName: dessert ? "Dessert" : cuisine.name,
    chef: chef ? { id: chef.id, name: chef.name, nameKo: chef.nameKo, tagline: chef.tagline } : null,
    main,
    minutes,
    battle,
    servings,
    mood: describeMood(mood),
    moodRaw: mood,
    understood: {
      families: mood.families.map((f) => f.label), familyUnmet: !!familyUnmet,
      wants: wanted, wantedMissing: wantedMissing.map((w) => w.word), avoids: avoidIds, restorative: mood.restorative,
      tags: mood.tags,
    },
    spiceLevel: spiceWanted,
    ingredients: list,
    steps,
    sfah,
    tastes,
    why: whyItWorks({ main, groups, cuisineId: cid, tot, targets, template, adjustments: bal.adjustments, chef, twist, twistVia }),
    adjustments: bal.adjustments,
    warnings: bal.warnings,
    extras: bal.extras.map((e) => ({ ...e, name: N(e.id) })),
    chefTip,
    finishingTouch,
    unused: available.filter((id) => !usedIds.has(id)),
    droppedForDiet,
    unknownChef: chefId && !chef ? chefId : null,
  };
}

export { groupOf };
