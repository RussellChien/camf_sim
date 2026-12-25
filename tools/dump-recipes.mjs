// Dumps a batch of generated recipes as text for review: node tools/dump-recipes.mjs [count] > out.txt
import { generateRecipe } from "../public/engine/generator.js";
import { parseIngredients } from "../public/engine/normalize.js";
import { CHEFS } from "../public/engine/knowledge.js";
const FRIDGES = [
  "pork belly, kimchi, egg, rice, scallion, garlic, soy sauce, sesame oil, gochugaru, onion, tofu",
  "chicken thighs, lemon, garlic, thyme, potato, butter, olive oil, onion, carrot, white wine",
  "pasta, canned tomato, garlic, basil, parmesan, olive oil, red pepper flakes, onion",
  "salmon, rice, cucumber, avocado, soy sauce, rice vinegar, sesame seeds, scallion, ginger, mayonnaise",
  "ground beef, tortilla, cheddar, lime, cilantro, red onion, jalapeno, cumin, sour cream",
  "tofu, broccoli, garlic, ginger, soy sauce, rice, sesame oil, chili crisp, scallion",
  "shrimp, rice noodles, fish sauce, lime, peanut, bean sprouts, egg, garlic, cilantro, sugar",
  "eggs, bread, cheddar, butter, spinach, mushroom, onion",
  "chickpea, coconut milk, curry powder, onion, garlic, ginger, spinach, rice, lime, cilantro",
  "steak, shallot, butter, red wine, thyme, potato, arugula, lemon",
  "spam, kimchi, rice, egg, mozzarella, gochujang, scallion",
  "banana, strawberry, chocolate, yogurt, honey, walnut, butter",
  "cabbage, carrot, flour, egg, scallion, soy sauce, rice vinegar, gochugaru",
  "lamb, yogurt, cumin, garlic, mint, lemon, cucumber, red onion, bread",
  "clams, pasta, garlic, white wine, parsley, butter, chili pepper, lemon",
  "udon, beef, onion, scallion, soy sauce, mirin, dashi, egg",
];
const MOODS = ["", "cozy and spicy", "quick and lazy", "fancy date night", "light and fresh", "hungover, need soup", "not spicy, comfort food", "something sweet", "crispy", "vegetarian and healthy"];
const n = Number(process.argv[2] || 40);
let seed = 12345;
for (let i = 0; i < n; i++) {
  const f = FRIDGES[i % FRIDGES.length];
  const mood = MOODS[(i * 7) % MOODS.length];
  const chef = i % 3 === 2 ? null : CHEFS[(i * 5) % CHEFS.length];
  const style = ["auto", "comfort", "creative", "fine-dining", "street", "healthy"][i % 6];
  const r = generateRecipe({ fridge: parseIngredients(f).ids, mood, chefId: chef?.id || null, seed: seed += 7919, battle: i % 11 === 10, style });
  console.log(`\n#${i + 1} FRIDGE: ${f}\nMOOD: "${mood}" | CHEF: ${chef?.name || "(none)"} | battle: ${i % 11 === 10} | style: ${["auto", "comfort", "creative", "fine-dining", "street", "healthy"][i % 6]}`);
  if (!r.ok) { console.log("NO RECIPE:", r.message); continue; }
  console.log(`TITLE: ${r.title}${r.nickname ? ` ("${r.nickname}")` : ""}  [${r.styleLabel || "no style"} / ${r.cuisineName} / ${r.templateName} / ${r.minutes} min / spice ${r.spiceLevel}]`);
  console.log("INGREDIENTS: " + r.ingredients.map((x) => `${x.name} (${x.amount}${x.fromFridge ? "" : ", not from fridge"})`).join("; "));
  r.steps.forEach((s, k) => console.log(`  ${k + 1}. ${s}`));
  console.log("SFAH: " + ["salt", "fat", "acid"].map((k) => `${k}=${r.sfah[k].value} ${r.sfah[k].status} [${r.sfah[k].target.map((x) => x.toFixed(1)).join("-")}]`).join(", ") + `, heat=${r.sfah.heat.method}`);
  console.log("WHY: " + r.why.map((w) => w.text).join(" | "));
  if (r.extras.length) console.log("EXTRAS: " + r.extras.map((e) => e.name + ": " + e.text).join(" | "));
  if (r.warnings.length) console.log("WARN: " + r.warnings.join(" | "));
  if (r.chefTip) console.log("TIP: " + r.chefTip);
}
