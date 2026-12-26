// Loads the research data and builds the lookup structures the engine uses.
import { INGREDIENTS } from "./data/ingredients.js";
import { PAIRINGS, AFFINITIES } from "./data/pairings.js";
import { CHEFS } from "./data/chefs.js";
import { CUISINES } from "./data/cuisines.js";
import { SFAH } from "./data/sfah.js";
import { PANTRY_BASICS } from "./data/ingredient-ids.js";

export { INGREDIENTS, AFFINITIES, CHEFS, CUISINES, SFAH, PANTRY_BASICS };

// Symmetric pairing graph: GRAPH.get(a).get(b) = strength 1..3 (max of both directions).
export const GRAPH = new Map();
function addEdge(a, b, s) {
  if (a === b) return;
  if (!GRAPH.has(a)) GRAPH.set(a, new Map());
  const m = GRAPH.get(a);
  m.set(b, Math.max(m.get(b) || 0, s));
}
for (const [a, partners] of Object.entries(PAIRINGS)) {
  for (const [b, s] of Object.entries(partners)) {
    addEdge(a, b, s);
    addEdge(b, a, s);
  }
}
// Affinity groups imply pairings among their members (strength 2) if not already known.
for (const aff of AFFINITIES) {
  for (const a of aff.items) for (const b of aff.items) if (a !== b && !(GRAPH.get(a)?.get(b))) addEdge(a, b, 2);
}

// Specific cuts inherit their parent ingredient's pairings, cuisine lists and chef
// favourites, so a fridge with "chicken thigh" scores like one with "chicken".
export const CUT_PARENT = {
  "chicken thigh": "chicken", "chicken drumstick": "chicken", "whole chicken": "chicken",
  "pork shoulder": "pork", "pork loin": "pork", "beef chuck": "beef", "lamb shoulder": "lamb", "lamb leg": "lamb",
};
for (const [cut, parent] of Object.entries(CUT_PARENT)) {
  for (const [b, s] of GRAPH.get(parent) || []) if (b !== cut) { addEdge(cut, b, s); addEdge(b, cut, s); }
  for (const aff of AFFINITIES) if (aff.items.includes(parent) && !aff.items.includes(cut)) aff.items.push(cut);
  for (const c of Object.values(CUISINES)) for (const v of Object.values(c)) if (Array.isArray(v) && v.includes(parent) && !v.includes(cut)) v.push(cut);
  for (const ch of CHEFS) if (ch.favoriteIngredients?.includes(parent) && !ch.favoriteIngredients.includes(cut)) ch.favoriteIngredients.push(cut);
}

export function pairStrength(a, b) {
  return GRAPH.get(a)?.get(b) || 0;
}

export function partnersOf(id) {
  return [...(GRAPH.get(id) || new Map()).entries()].sort((x, y) => y[1] - x[1]);
}

// Synthetic entries for pantry basics so the engine can treat them uniformly.
export const PANTRY_INFO = {
  salt: { role: "salt", taste: { salt: 3, fat: 0, acid: 0, sweet: 0, bitter: 0, umami: 0, spice: 0 }, crunch: 0, weight: "light", vegetarian: true, vegan: true },
  water: { role: "liquid", taste: { salt: 0, fat: 0, acid: 0, sweet: 0, bitter: 0, umami: 0, spice: 0 }, crunch: 0, weight: "light", vegetarian: true, vegan: true },
};

export function info(id) {
  return INGREDIENTS[id] || PANTRY_INFO[id] || null;
}

export function getChef(id) {
  return CHEFS.find((c) => c.id === id) || null;
}

// Alias index: lowercase phrase -> canonical id. Includes ids themselves plus naive plurals.
export const ALIASES = new Map();
function addAlias(phrase, id) {
  const p = phrase.toLowerCase().trim();
  if (p && !ALIASES.has(p)) ALIASES.set(p, id);
}
for (const [id, d] of Object.entries(INGREDIENTS)) addAlias(id, id);
for (const [id, d] of Object.entries(INGREDIENTS)) {
  for (const a of d.aliases || []) addAlias(a, id);
  if (!id.endsWith("s")) addAlias(id + "s", id);
  if (id.endsWith("o")) addAlias(id + "es", id);
  if (id.endsWith("y")) addAlias(id.slice(0, -1) + "ies", id);
}
// A few generic words people type that map sensibly.
const GENERIC = {
  cheese: "cheddar", noodles: "ramen noodles", noodle: "ramen noodles", "instant ramen": "ramen noodles",
  ramen: "ramen noodles", greens: "spinach", herbs: "parsley", pepper: "bell pepper", peppers: "bell pepper",
  chili: "chili pepper", chilies: "chili pepper", chilli: "chili pepper", fish: "white fish", meat: "beef",
  oil: "vegetable oil", vinegar: "rice vinegar", wine: "white wine", stock: "chicken stock", broth: "chicken stock",
  "chicken broth": "chicken stock", cream: "heavy cream", tuna: "canned tuna", tomatoes: "tomato",
  "green onion": "scallion", "green onions": "scallion", "spring onion": "scallion", "spring onions": "scallion",
  cilantro: "cilantro", coriander: "cilantro", eggs: "egg", rice: "rice", "steamed rice": "rice", "leftover rice": "rice",
  "cooked rice": "rice", "day old rice": "rice", "sesame": "sesame seeds", "spaghetti": "pasta", "penne": "pasta",
  "linguine": "pasta", "macaroni": "pasta", "fettuccine": "pasta", "rigatoni": "pasta", "chorizo": "sausage",
};
for (const [k, v] of Object.entries(GENERIC)) if (INGREDIENTS[v] || PANTRY_INFO[v]) addAlias(k, v);
for (const p of PANTRY_BASICS) addAlias(p, p);

export const ALL_NAMES = [...ALIASES.keys()];
