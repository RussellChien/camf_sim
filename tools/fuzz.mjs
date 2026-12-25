// Fuzz the engine and print problems: node tools/fuzz.mjs [n]
import { generateRecipe } from "../public/engine/generator.js";
import { INGREDIENTS, CHEFS } from "../public/engine/knowledge.js";
import { ALL_INGREDIENT_IDS, CUISINE_IDS } from "../public/engine/data/ingredient-ids.js";
import { STYLE_IDS } from "../public/engine/styles.js";
import { mulberry32 } from "../public/engine/util.js";
const rand = mulberry32(2024);
const moods = ["", "cozy and spicy", "quick", "fancy", "light", "hungover", "not spicy", "something sweet", "crispy", "vegan", "vegetarian healthy", "weird fusion", "street food", "clean out the fridge", "nothing heavy, 10 minutes"];
const styles = ["auto", ...STYLE_IDS];
const N = Number(process.argv[2] || 600);
const problems = {};
let ok = 0;
for (let i = 0; i < N; i++) {
  const n = 1 + Math.floor(rand() * 16);
  const fridge = Array.from({ length: n }, () => ALL_INGREDIENT_IDS[Math.floor(rand() * ALL_INGREDIENT_IDS.length)]);
  const opts = { fridge, mood: moods[Math.floor(rand() * moods.length)], chefId: rand() < 0.6 ? CHEFS[Math.floor(rand() * CHEFS.length)].id : null, cuisineId: rand() < 0.2 ? CUISINE_IDS[Math.floor(rand() * CUISINE_IDS.length)] : null, battle: rand() < 0.2, diet: rand() < 0.15 ? "vegan" : rand() < 0.15 ? "vegetarian" : null, style: styles[Math.floor(rand() * styles.length)], seed: Math.floor(rand() * 1e9) };
  let r;
  try { r = generateRecipe(opts); } catch (e) { (problems.crash = problems.crash || []).push(`#${i} ${e.stack.split("\n").slice(0, 3).join(" ")}`); continue; }
  if (!r.ok) continue;
  ok++;
  const blob = JSON.stringify({ t: r.title, s: r.steps, w: r.why, n: r.nickname || "" });
  const m = blob.match(/.{0,60}(undefined|NaN|\[object|\bnull\b).{0,40}/);
  if (m) (problems.badText = problems.badText || []).push(`#${i} ${m[0]}`);
  const text = r.steps.join(" ").toLowerCase();
  for (const ing of r.ingredients) {
    if (["pantry", "chef"].includes(ing.group) || ing.id === "vegetable oil") continue;
    if (!text.includes(ing.name.toLowerCase()) && !text.includes(ing.id)) (problems.unused = problems.unused || []).push(`#${i} ${r.template}: ${ing.id} (${ing.group})`);
  }
}
console.log(`ok ${ok}/${N}`);
for (const [k, v] of Object.entries(problems)) { console.log(`\n== ${k} (${v.length})`); v.slice(0, 12).forEach((x) => console.log("  " + x)); }
