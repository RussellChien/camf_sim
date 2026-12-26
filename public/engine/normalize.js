// Turns free text ("2 chicken thighs, half an onion, leftover kimchi") into canonical ingredient ids.
import { ALIASES, ALL_NAMES } from "./knowledge.js";
import { levenshtein, uniq } from "./util.js";

const STOP = new Set([
  "a", "an", "the", "some", "of", "fresh", "frozen", "leftover", "leftovers", "chopped", "diced", "sliced",
  "minced", "large", "small", "medium", "big", "half", "whole", "bag", "box", "can", "cans", "canned", "jar",
  "pack", "package", "bunch", "handful", "piece", "pieces", "few", "couple", "lots", "lot", "little", "bit",
  "old", "raw", "cooked", "organic", "about", "approx", "x", "lb", "lbs", "pound", "pounds", "oz", "ounce",
  "ounces", "g", "gram", "grams", "kg", "ml", "l", "cup", "cups", "tbsp", "tsp", "tablespoon", "tablespoons",
  "teaspoon", "teaspoons", "clove", "cloves", "stalk", "stalks", "head", "heads", "block", "blocks", "slice",
  "slices", "sheet", "sheets", "stick", "sticks", "dozen", "my", "i", "have", "got", "and", "also", "plus",
  "maybe", "like", "kinda", "random", "one", "two", "three", "four", "five", "six", "half-used", "opened",
]);

// Keep "canned tuna"/"canned tomato" style ids intact by matching full phrases before stripping words.
function cleanTokens(text) {
  return text
    .toLowerCase()
    .replace(/[()[\]{}"“”]/g, " ")
    .replace(/[\d½¼¾⅓/.%-]+(?=\s|$)/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function exactOrFuzzy(phrase) {
  if (ALIASES.has(phrase)) return { id: ALIASES.get(phrase), exact: true };
  if (phrase.length < 4) return null;
  let best = null;
  for (const name of ALL_NAMES) {
    if (Math.abs(name.length - phrase.length) > 2) continue;
    const d = levenshtein(name, phrase);
    const limit = phrase.length >= 8 ? 2 : 1;
    if (d <= limit && (!best || d < best.d)) best = { id: ALIASES.get(name), d };
  }
  return best ? { id: best.id, exact: false } : null;
}

// Match one chunk ("2 boneless chicken thighs") -> list of ids found (greedy longest n-gram first).
export function matchChunk(chunk) {
  const raw = chunk.toLowerCase().trim();
  if (!raw) return { ids: [], unknown: [] };
  const whole = exactOrFuzzy(raw.replace(/\s+/g, " "));
  if (whole?.exact) return { ids: [whole.id], unknown: [] };

  const toks = cleanTokens(raw);
  const ids = [];
  const leftover = [];
  let i = 0;
  while (i < toks.length) {
    let matched = false;
    for (let n = Math.min(4, toks.length - i); n >= 1; n--) {
      const phrase = toks.slice(i, i + n).join(" ");
      if (n === 1 && STOP.has(phrase)) break;
      const m = exactOrFuzzy(phrase);
      if (m && (m.exact || n === 1)) {
        ids.push(m.id);
        i += n;
        matched = true;
        break;
      }
    }
    if (!matched) {
      if (!STOP.has(toks[i])) leftover.push(toks[i]);
      i++;
    }
  }
  // Leftover words only count as "unknown" if nothing in the chunk matched.
  return { ids: uniq(ids), unknown: ids.length ? [] : leftover.length ? [leftover.join(" ")] : [] };
}

export function parseIngredients(text) {
  if (!text) return { ids: [], unknown: [] };
  const chunks = String(text)
    .split(/[\n,;•|\t]+|\band\b|\s\+\s|&/i)
    .map((s) => s.replace(/^[\s*\-•\d.)]+/, "").trim())
    .filter(Boolean);
  const ids = [];
  const unknown = [];
  for (const c of chunks) {
    const r = matchChunk(c);
    ids.push(...r.ids);
    unknown.push(...r.unknown);
  }
  return { ids: uniq(ids), unknown: uniq(unknown) };
}

// Ingredients named in the craving prompt: "chicken noodle soup", "something with kimchi, no pork".
// Generic words that are really dish families or moods ("noodles", "cheese", "hot") are skipped.
const PROMPT_SKIP = new Set(["noodle", "noodles", "meat", "fish", "cheese", "pepper", "peppers", "oil", "vinegar", "wine", "stock", "broth",
  "herbs", "greens", "chili", "chilli", "chilies", "chillies", "curry", "sweet", "hot", "cream", "power", "date", "rice cake", "light", "sauce", "seafood"]);
// "no pork" / "no dairy" / "no seafood" exclude the whole category, not just one id.
const AVOID_CATEGORIES = {
  pork: ["pork", "pork shoulder", "pork loin", "pork belly", "ground pork", "bacon", "ham", "sausage", "spam"],
  beef: ["beef", "beef chuck", "ground beef", "steak", "beef short rib"],
  chicken: ["chicken", "chicken breast", "chicken thigh", "chicken drumstick", "whole chicken", "chicken wing", "ground chicken", "chicken stock"],
  meat: ["chicken", "chicken breast", "chicken thigh", "chicken drumstick", "whole chicken", "beef chuck", "pork shoulder", "pork loin", "lamb shoulder", "lamb leg", "chicken wing", "ground chicken", "duck", "beef", "ground beef", "beef short rib", "steak", "pork", "pork belly", "ground pork", "bacon", "ham", "sausage", "spam", "lamb"],
  dairy: ["butter", "milk", "heavy cream", "sour cream", "yogurt", "parmesan", "mozzarella", "cheddar", "feta", "goat cheese", "cream cheese", "ricotta"],
  cheese: ["parmesan", "mozzarella", "cheddar", "feta", "goat cheese", "cream cheese", "ricotta"],
  seafood: ["shrimp", "salmon", "white fish", "canned tuna", "squid", "octopus", "clams", "mussels", "crab", "scallops", "anchovy", "fish cake", "fish sauce", "oyster sauce", "dashi"],
  fish: ["salmon", "white fish", "canned tuna", "anchovy", "fish cake", "fish sauce", "dashi"],
  shellfish: ["shrimp", "clams", "mussels", "crab", "scallops", "squid", "octopus", "oyster sauce"],
  nuts: ["peanut", "cashew", "almond", "walnut", "pine nut", "pistachio", "peanut butter"],
  gluten: ["pasta", "ramen noodles", "udon", "bread", "tortilla", "flour", "dumpling wrappers", "panko", "soy sauce"],
  mushroom: ["mushroom", "shiitake", "enoki"],
  peanut: ["peanut", "peanut butter"],
  egg: ["egg"],
  soy: ["soy sauce", "tofu", "miso", "doenjang", "gochujang"],
  spicy: [],
};
const PROMPT_NEG = ["no", "not", "without", "hate", "avoid", "skip", "allergic", "minus", "zero", "except"];
const ADJECTIVES = { garlicky: "garlic", lemony: "lemon", gingery: "ginger", buttery: "butter", limey: "lime", minty: "mint", peppery: "black pepper", tomatoey: "tomato", mushroomy: "mushroom", eggy: "egg", herby: "parsley" };
export function extractPromptIngredients(text) {
  const out = { wants: [], avoids: [] };
  if (!text) return out;
  let t0 = String(text).toLowerCase();
  // "peanut allergy", "gluten-free", "dairy free" -> avoid that category.
  t0 = t0.replace(/\b([a-z]+(?: [a-z]+)?)[ -](?:allergy|allergies|free|intolerance|intolerant)\b/g, (m, w) => ` without ${w} , `);
  for (const [adj, id] of Object.entries(ADJECTIVES)) if (new RegExp(`\\b${adj}\\b`).test(t0) && !out.wants.find((x) => x.id === id) && ALIASES.has(id)) out.wants.push({ id, word: adj });
  const clauses = t0.split(/[,.;!?]|\bbut\b/);
  for (const clause of clauses) {
    const toks = clause.replace(/[^a-z\s'-]/g, " ").split(/\s+/).filter(Boolean);
    let negated = false;
    let i = 0;
    while (i < toks.length) {
      if (PROMPT_NEG.includes(toks[i])) { negated = true; i++; continue; }
      const cat = toks[i].replace(/s$/, "");
      if (negated && (AVOID_CATEGORIES[toks[i]] || AVOID_CATEGORIES[cat])) {
        for (const id of AVOID_CATEGORIES[toks[i]] || AVOID_CATEGORIES[cat]) if (!out.avoids.find((x) => x.id === id)) out.avoids.push({ id, word: toks[i] });
        i++;
        continue;
      }
      let hit = null;
      for (let n = Math.min(3, toks.length - i); n >= 1; n--) {
        const phrase = toks.slice(i, i + n).join(" ");
        const sing = n === 1 ? phrase.replace(/(ies)$/, "y").replace(/s$/, "") : phrase;
        if (PROMPT_SKIP.has(phrase) || PROMPT_SKIP.has(sing)) { if (n === 1) break; continue; }
        const id = ALIASES.get(phrase) || (n === 1 && phrase.length > 3 ? ALIASES.get(sing) : null);
        if (id) { hit = { id, word: phrase, n }; break; }
      }
      if (hit) {
        const list = negated ? out.avoids : out.wants;
        // "no pork" also covers pork belly, bacon...
        const expand = negated ? AVOID_CATEGORIES[hit.word] || AVOID_CATEGORIES[hit.word.replace(/s$/, "")] || [hit.id] : [hit.id];
        for (const id of expand) if (!list.find((x) => x.id === id)) list.push({ id, word: hit.word });
        i += hit.n;
      } else i++;
    }
  }
  out.wants = out.wants.filter((w) => !out.avoids.find((a) => a.id === w.id));
  return out;
}

// Parse imported files: plain text / CSV (first column or any cell) / JSON array or {ingredients: []}.
export function parseImport(content, filename = "") {
  const name = filename.toLowerCase();
  if (name.endsWith(".json") || /^\s*[[{]/.test(content)) {
    try {
      const data = JSON.parse(content);
      const arr = Array.isArray(data) ? data : data.ingredients || data.items || data.fridge || [];
      const strings = arr.map((x) => (typeof x === "string" ? x : x?.name || x?.ingredient || "")).filter(Boolean);
      return parseIngredients(strings.join("\n"));
    } catch {
      /* fall through to text */
    }
  }
  const text = content.replace(/"/g, "");
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  // CSV: use the first column and drop a header row like "item,qty" / "name,quantity".
  if (name.endsWith(".csv") || (lines.length > 1 && lines.filter((l) => l.includes(",")).length >= lines.length * 0.8)) {
    const rows = lines.map((l) => l.split(",")[0].trim());
    if (/^(item|items|name|ingredient|ingredients|product|food|description)s?$/i.test(rows[0] || "")) rows.shift();
    return parseIngredients(rows.join("\n"));
  }
  return parseIngredients(text);
}

// Autocomplete: prefix matches first, then substring matches. Returns canonical ids with the label typed.
export function suggestIngredients(query, limit = 8, exclude = []) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const ex = new Set(exclude);
  const scored = [];
  const seen = new Set();
  for (const name of ALL_NAMES) {
    const id = ALIASES.get(name);
    if (ex.has(id)) continue;
    let score = -1;
    if (name === q) score = 100;
    else if (name.startsWith(q)) score = 80 - name.length;
    else if (name.split(" ").some((w) => w.startsWith(q))) score = 60 - name.length;
    else if (q.length >= 3 && name.includes(q)) score = 40 - name.length;
    if (score < 0) continue;
    scored.push({ id, label: name, score: score + (name === id ? 5 : 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  // Rank each ingredient by its best-matching name, but label it with its own
  // canonical name whenever that matches too ("chicken drumstick", not "chicken leg").
  const idMatched = new Set(scored.filter((s) => s.label === s.id).map((s) => s.id));
  const out = [];
  for (const s of scored) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    out.push({ id: s.id, label: idMatched.has(s.id) ? s.id : s.label });
    if (out.length >= limit) break;
  }
  return out;
}
