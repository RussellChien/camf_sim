// Dumps how the engine interprets a set of free-text prompts: node tools/dump-prompts.mjs > out.txt
import { generateRecipe } from "../public/engine/generator.js";
import { parseIngredients, extractPromptIngredients } from "../public/engine/normalize.js";
import { parseMood, describeMood } from "../public/engine/mood.js";

const FRIDGE = parseIngredients(
  "chicken, egg, pork belly, tofu, shrimp, udon, ramen noodles, rice, pasta, tortilla, bread, " +
  "onion, garlic, scallion, ginger, carrot, spinach, mushroom, cabbage, potato, tomato, cucumber, kimchi, " +
  "soy sauce, gochujang, doenjang, sesame oil, olive oil, butter, lemon, lime, rice vinegar, honey, " +
  "parmesan, mozzarella, milk, cilantro, basil, gochugaru, chili pepper, peanut, banana, chocolate"
).ids;

const PROMPTS = [
  "noodle power", "chicken noodle soup vibes", "I want udon", "something with kimchi, no pork", "no dairy please",
  "need a pick-me-up 💪", "rough day 😭 need carbs", "a little spicy please", "super spicy!!", "not spicy at all, kid friendly",
  "tangy and garlicky", "sweet and savory glazed", "one pan, minimal cleanup", "fancy date night but I'm lazy", "hangover cure",
  "post workout protein", "something light, it's a heat wave", "cold rainy night", "crispy and salty snack", "late-night street food",
  "cheesy comfort food", "tacos tonight", "dumplings please", "I'm sick, need soup", "something sweet",
  "vegan and filling", "no meat, but hearty", "give me rice", "bibimbap vibes", "pasta but not tomato",
  "spicy tofu but not with mushrooms", "quick 10 minute lunch", "comfortng and spicey", "eggs for breakfast", "brothy and warming",
  "something with shrimp and garlic", "I hate cilantro", "impress my parents", "cheap and fast", "korean home cooking",
  "light lunch with chicken", "energy for a long night", "sad and tired", "celebrating a promotion!!", "smoky grilled something",
  "no noodles, need energy", "soup but not spicy", "pork belly feast", "healthy fried rice", "I want something creamy",
];

let seed = 2026;
for (const [i, p] of PROMPTS.entries()) {
  const m = parseMood(p);
  const x = extractPromptIngredients(p);
  const r = generateRecipe({ fridge: FRIDGE, mood: p, seed: (seed += 7919) });
  console.log(`\n#${i + 1} PROMPT: "${p}"`);
  console.log(`  READ: ${describeMood(m).join(", ") || "(nothing)"} | spice=${m.spice ?? "-"} weight=${m.weight ?? "-"} valence=${m.valence} restorative=${m.restorative} diet=${m.diet ?? "-"} maxMin=${m.maxMinutes ?? "-"}`);
  console.log(`  WANTS: ${x.wants.map((w) => w.id).join(", ") || "-"} | AVOIDS: ${[...new Set(x.avoids.map((a) => a.word))].join(", ") || "-"} | families=${m.families.map((f) => f.id).join("+") || "-"} avoidFamilies=${m.avoidFamilies.join("+") || "-"}`);
  if (!r.ok) { console.log(`  RESULT: NO RECIPE: ${r.message}`); continue; }
  console.log(`  RESULT: ${r.title} [${r.templateName} / ${r.cuisineName} / ${r.minutes} min / style ${r.styleLabel || "-"}] main=${r.main}`);
  console.log(`  INGREDIENTS: ${r.ingredients.filter((i) => i.group !== "pantry").map((i) => i.name).join(", ")}`);
  if (r.warnings.length) console.log(`  WARN: ${r.warnings.join(" | ")}`);
  console.log(`  STEPS: ${r.steps.map((s, k) => `(${k + 1}) ${s}`).join(" ")}`);
}
