import { test } from "node:test";
import assert from "node:assert/strict";
import { generateRecipe } from "../public/engine/generator.js";
import { parseIngredients, parseImport, suggestIngredients, extractPromptIngredients } from "../public/engine/normalize.js";
import { parseMood, suggestMoods } from "../public/engine/mood.js";
import { inferStyle, STYLE_IDS } from "../public/engine/styles.js";
import { INGREDIENTS, CHEFS, CUISINES, SFAH, pairStrength } from "../public/engine/knowledge.js";
import { ALL_INGREDIENT_IDS, CUISINE_IDS, TEMPLATE_IDS } from "../public/engine/data/ingredient-ids.js";
import { TEMPLATES } from "../public/engine/templates.js";
import { mulberry32 } from "../public/engine/util.js";

// ------------------------------------------------------------ data integrity
test("every canonical id has ingredient data", () => {
  for (const id of ALL_INGREDIENT_IDS) assert.ok(INGREDIENTS[id], `missing ${id}`);
});

test("chef profiles reference valid ids and carry sources", () => {
  assert.ok(CHEFS.length >= 12, "expected a full cast");
  for (const c of CHEFS) {
    c.cuisines.forEach((x) => assert.ok(CUISINE_IDS.includes(x), `${c.id} cuisine ${x}`));
    c.favoriteIngredients.forEach((x) => assert.ok(INGREDIENTS[x], `${c.id} ingredient ${x}`));
    c.preferredTemplates.forEach((x) => assert.ok(TEMPLATE_IDS.includes(x), `${c.id} template ${x}`));
    assert.ok(c.sources.length >= 1, `${c.id} has no sources`);
    assert.ok(!/["“”]/.test(c.tips.join(" ")), `${c.id} tips look like quotes`);
  }
});

test("chef roster matches the Chef & My Fridge regulars, with years and wiki sourcing", () => {
  const names = CHEFS.map((c) => c.name);
  for (const n of ["Choi Hyun-seok", "Jung Ho-young", "Kim Poong", "Sam Kim", "Lee Yeon-bok", "Oh Se-deuk", "Yoo Hyun-soo", "Kwon Sung-jun (Napoli Matfia)", "Park Eun-young", "Son Jong-won", "Yoon Nam-no", "Lee Chan-oh", "Lee Moon-jung", "Fabrizio Ferrari"])
    assert.ok(names.includes(n), `missing ${n}`);
  for (const c of CHEFS) {
    assert.ok(c.years, `${c.id} has no years`);
    assert.ok(!("confidence" in c), `${c.id} still has a confidence flag`);
    assert.ok(c.sources.some((u) => /wikipedia\.org\/wiki\/(Please_Take_Care|냉장고)/.test(u)), `${c.id} not tied to the show wiki`);
  }
});

test("every cuisine and every template id exists", () => {
  CUISINE_IDS.forEach((c) => assert.ok(CUISINES[c], c));
  TEMPLATE_IDS.forEach((t) => assert.ok(TEMPLATES.find((x) => x.id === t), t));
});

test("pairing graph is symmetric and keeps clashes out", () => {
  assert.equal(pairStrength("pork belly", "kimchi"), pairStrength("kimchi", "pork belly"));
  assert.equal(pairStrength("pork belly", "kimchi"), 3);
  assert.equal(pairStrength("tomato", "basil"), 3);
  assert.equal(pairStrength("fish sauce", "chocolate"), 0);
  assert.equal(pairStrength("anchovy", "strawberry"), 0);
});

test("SFAH heat means cooking method, not chili", () => {
  for (const m of ["sear", "braise", "roast", "simmer", "raw", "stir-fry"]) assert.ok(SFAH.heat.methods[m]?.text, m);
});

// ------------------------------------------------------------ ingredient parsing
test("parses messy free text into canonical ids", () => {
  const r = parseIngredients("2 chicken thighs, half an onion, leftover kimchi\nGochujang; 3 cloves garlic, some green onions");
  for (const id of ["chicken thigh", "onion", "kimchi", "gochujang", "garlic", "scallion"]) assert.ok(r.ids.includes(id), `missing ${id}: ${r.ids}`);
});

test("tolerates typos and reports unknowns", () => {
  const r = parseIngredients("chiken, brocoli, unobtanium");
  assert.ok(r.ids.includes("chicken"));
  assert.ok(r.ids.includes("broccoli"));
  assert.deepEqual(r.unknown, ["unobtanium"]);
});

test("keeps multi-word ingredients intact", () => {
  const r = parseIngredients("canned tuna, soy sauce, sesame oil, pork belly");
  assert.deepEqual(r.ids.sort(), ["canned tuna", "pork belly", "sesame oil", "soy sauce"].sort());
});

test("imports JSON, CSV and plain-text lists", () => {
  assert.ok(parseImport(JSON.stringify({ ingredients: ["eggs", { name: "spinach" }] }), "f.json").ids.includes("spinach"));
  const csv = parseImport("item,qty\ntofu,1\nmiso,2 tbsp\nsalmon fillet,2", "f.csv");
  assert.deepEqual(csv.ids.sort(), ["miso", "salmon", "tofu"]);
  assert.deepEqual(csv.unknown, []);
  assert.ok(parseImport("- rice\n- egg\n", "list.txt").ids.includes("rice"));
});

test("ingredient autocomplete suggests by prefix and skips what you have", () => {
  const s = suggestIngredients("goch", 5);
  assert.ok(s.some((x) => x.id === "gochujang"));
  assert.ok(s.some((x) => x.id === "gochugaru"));
  assert.ok(!suggestIngredients("goch", 5, ["gochujang"]).some((x) => x.id === "gochujang"));
});

// ------------------------------------------------------------ mood / sentiment
test("mood: cravings, negation, time and valence", () => {
  assert.equal(parseMood("something cozy and spicy").spice, 3);
  assert.equal(parseMood("not spicy please").spice, 0);
  assert.equal(parseMood("nothing heavy").weight, "light");
  assert.equal(parseMood("dinner in 10 minutes").maxMinutes, 10);
  assert.ok(parseMood("ugh rough day, so tired").valence < 0);
  assert.ok(parseMood("hungover").templates["noodle-soup"] > 0);
  assert.equal(parseMood("vegan please").diet, "vegan");
  assert.ok(parseMood("something sweet").dessert);
  assert.equal(parseMood("").tags.length, 0);
});

test("mood suggestions autocomplete", () => {
  assert.ok(suggestMoods("hung").some((s) => s.startsWith("hungover")));
  assert.ok(suggestMoods("").length > 0);
});

test("style inference from the prompt", () => {
  assert.equal(inferStyle(parseMood("fancy date night")), "fine-dining");
  assert.equal(inferStyle(parseMood("michelin level, impress me")), "fine-dining");
  assert.equal(inferStyle(parseMood("homestyle comfort like grandma's")), "comfort");
  assert.equal(inferStyle(parseMood("weird fusion plot twist")), "creative");
  assert.equal(inferStyle(parseMood("late-night street food")), "street");
  assert.equal(inferStyle(parseMood("light and fresh")), "healthy");
  assert.equal(inferStyle(parseMood("dinner")), null);
});

// ------------------------------------------------------------ generator behavior
const KFRIDGE = parseIngredients("pork belly, kimchi, egg, rice, scallion, garlic, soy sauce, sesame oil, gochugaru, onion, tofu").ids;

test("classic fridge produces a Korean-leaning dish with kimchi and pork", () => {
  const r = generateRecipe({ fridge: KFRIDGE, mood: "cozy and spicy", cuisineId: "korean", seed: 7 });
  assert.ok(r.ok);
  assert.equal(r.cuisine, "korean");
  assert.ok(r.ingredients.some((i) => i.id === "kimchi"));
  assert.ok(r.steps.length >= 4);
});

test("empty and unusable fridges fail gracefully", () => {
  assert.equal(generateRecipe({ fridge: [] }).ok, false);
  const r = generateRecipe({ fridge: ["soy sauce", "sesame oil"], seed: 1 });
  assert.equal(r.ok, false);
  assert.match(r.message, /protein|starch/i);
});

test("same seed is deterministic; different seeds vary", () => {
  const a = generateRecipe({ fridge: KFRIDGE, seed: 99 });
  const b = generateRecipe({ fridge: KFRIDGE, seed: 99 });
  assert.equal(a.title, b.title);
  const titles = new Set(Array.from({ length: 12 }, (_, i) => generateRecipe({ fridge: KFRIDGE, seed: i * 31 + 1 }).title));
  assert.ok(titles.size >= 4, `only ${titles.size} distinct dishes`);
});

test("reroll avoids repeating the last dish type", () => {
  let same = 0;
  for (let i = 0; i < 20; i++) {
    const a = generateRecipe({ fridge: KFRIDGE, seed: i + 1 });
    const b = generateRecipe({ fridge: KFRIDGE, seed: i + 1000, avoid: { templates: [a.template], mains: [a.main] } });
    if (a.template === b.template && a.main === b.main) same++;
  }
  assert.ok(same <= 4, `rerolls repeated ${same}/20 times`);
});

test("no acid in the fridge -> the engine suggests one (SFAH)", () => {
  const r = generateRecipe({ fridge: ["chicken", "potato", "butter", "onion", "garlic"], seed: 3 });
  assert.ok(r.ok);
  const acidInDish = r.ingredients.some((i) => (INGREDIENTS[i.id]?.taste.acid || 0) >= 2);
  assert.ok(acidInDish || r.extras.some((e) => e.element === "acid"), "expected an acid or an acid suggestion");
});

test("acid in the fridge gets used for a rich dish", () => {
  const r = generateRecipe({ fridge: ["pork belly", "rice", "lime", "garlic", "soy sauce"], seed: 5 });
  assert.ok(r.ingredients.some((i) => i.id === "lime"));
});

test("battle mode keeps it to 15 minutes", () => {
  for (let s = 1; s <= 10; s++) {
    const r = generateRecipe({ fridge: KFRIDGE, battle: true, seed: s });
    assert.equal(r.minutes, 15);
    assert.ok(!["stew", "curry", "sheet-pan"].includes(r.template), `battle allowed ${r.template}`);
    assert.ok(["stir-fry", "fried-rice", "egg-dish", "salad", "toast", "noodles", "rice-bowl", "pasta", "noodle-soup", "pancake", "tacos", "seared-pan-sauce"].includes(r.template), r.template);
  }
});

test("dessert only when asked, and savory fallback is explained", () => {
  const fr = ["banana", "honey", "butter", "yogurt", "walnut", "egg", "bread"];
  const sweet = generateRecipe({ fridge: fr, mood: "something sweet", seed: 2 });
  assert.equal(sweet.template, "fruit-dessert");
  for (let s = 1; s <= 10; s++) assert.notEqual(generateRecipe({ fridge: fr, seed: s }).template, "fruit-dessert");
  const none = generateRecipe({ fridge: ["egg", "rice", "soy sauce"], mood: "something sweet", seed: 1 });
  assert.ok(none.warnings.some((w) => /sweet/i.test(w)));
});

test("chef choice shapes cuisine", () => {
  const yb = CHEFS.find((c) => c.id.includes("lee-yeon-bok"));
  assert.ok(yb, "Lee Yeon-bok profile exists");
  let inRepertoire = 0;
  for (let s = 1; s <= 12; s++) if (yb.cuisines.includes(generateRecipe({ fridge: KFRIDGE, chefId: yb.id, seed: s }).cuisine)) inRepertoire++;
  assert.ok(inRepertoire >= 10, `only ${inRepertoire}/12 in the chef's cuisines`);
});

test("styles change the outcome", () => {
  const fr = parseIngredients("steak, shallot, butter, red wine, thyme, potato, arugula, lemon, rice, egg, garlic").ids;
  let plated = 0;
  for (let s = 1; s <= 10; s++) if (generateRecipe({ fridge: fr, style: "fine-dining", seed: s }).template === "seared-pan-sauce") plated++;
  assert.ok(plated >= 6, `fine dining picked a seared/plated dish only ${plated}/10 times`);
  const r = generateRecipe({ fridge: fr, style: "fine-dining", seed: 1 });
  assert.ok(r.steps.some((x) => /plate/i.test(x)));
  assert.equal(r.style, "fine-dining");
  const c = generateRecipe({ fridge: fr, style: "comfort", seed: 1 });
  assert.ok(c.nickname);
});

test("dumpling wrappers make dumplings, with a cooked-through check", () => {
  const fr = parseIngredients("ground pork, napa cabbage, dumpling wrappers, ginger, scallion, soy sauce, rice vinegar").ids;
  const r = generateRecipe({ fridge: fr, cuisineId: "chinese", seed: 2 });
  assert.equal(r.template, "dumplings");
  assert.ok(r.steps.some((x) => /71–74°C/.test(x)));
  assert.ok(!r.steps.some((x) => /Serve with dumpling wrappers/.test(x)));
});

// ------------------------------------------------------------ regressions from the culinary QA review
test("technique matches the ingredient", () => {
  const all = (fridge, opts = {}) => Array.from({ length: 25 }, (_, i) => generateRecipe({ fridge, seed: i * 17 + 3, ...opts })).filter((r) => r.ok);
  // fish in a stew goes in at the end, never browned-and-simmered
  for (const r of all(parseIngredients("salmon, scallion, ginger, soy sauce, rice").ids, { mood: "need soup" }).filter((r) => r.template === "stew"))
    assert.ok(r.steps.some((x) => /Add the salmon for the last/.test(x)) && !r.steps.some((x) => /Brown the salmon/.test(x)), r.title);
  // ground meat is crumbled, not seared like a steak
  for (const r of all(parseIngredients("ground beef, tortilla, onion, cumin, lime, cilantro").ids).filter((r) => r.main === "ground beef" && !["pancake", "dumplings"].includes(r.template)))
    assert.ok(r.steps.some((x) => /crumbles/.test(x)) && !r.steps.some((x) => /per side/.test(x)), r.title);
  // cucumber/avocado are never cooked
  for (const r of all(parseIngredients("salmon, rice, cucumber, avocado, soy sauce, butter, garlic").ids))
    assert.ok(!r.steps.some((x) => /(sauté|roast|cook|fry)[^.]*\b(cucumber|avocado)/i.test(x)), `${r.title}: ${r.steps.join(" ")}`);
  // salads never use butter as dressing or topping, and never serve raw potato
  for (const r of all(parseIngredients("potato, lettuce, egg, butter, lemon, olive oil, dill").ids, { style: "healthy" }).filter((r) => r.template === "salad")) {
    assert.ok(!r.steps.some((x) => /parts butter|Finish with butter/.test(x)), r.title);
    if (r.ingredients.some((i) => i.id === "potato")) assert.ok(r.steps.some((x) => /Roast[^.]*potato/.test(x)), r.title);
  }
});

test("thin beef is never braised for 90 minutes and steak is never stewed", () => {
  for (let s = 1; s <= 25; s++) {
    const r = generateRecipe({ fridge: parseIngredients("beef, steak, onion, soy sauce, garlic, rice, potato").ids, mood: "cozy stew", seed: s });
    if (r.template === "stew") { assert.notEqual(r.main, "steak"); assert.ok(r.minutes < 90, r.title); }
  }
});

// ------------------------------------------------------------ prompt understanding
test("prompt: concepts, plurals, typos, emoji and intensity", () => {
  const np = parseMood("noodle power");
  assert.ok(np.families.some((f) => f.id === "noodles"), "noodle -> noodles family");
  assert.ok(np.restorative, "power -> restorative");
  assert.ok(parseMood("🍜💪").families.some((f) => f.id === "noodles"));
  assert.equal(parseMood("a little spicy").spice, 1);
  assert.equal(parseMood("super spicy!!").spice, 3);
  assert.equal(parseMood("comfortng and spicey").spice, 3);
  assert.ok(!parseMood("one pan dinner").cuisines.american, "dinner must not fuzzy-match diner");
  const neg = parseMood("no noodles, need energy");
  assert.ok(neg.avoidFamilies.includes("noodles") && neg.restorative, "negation stops at the comma");
  assert.ok(parseMood("tangy and garlicky").taste.acid > 0);
});

test("prompt: named ingredients and category exclusions", () => {
  const a = extractPromptIngredients("something with kimchi, no pork");
  assert.deepEqual(a.wants.map((w) => w.id), ["kimchi"]);
  for (const id of ["pork", "pork belly", "bacon", "spam"]) assert.ok(a.avoids.some((x) => x.id === id), id);
  assert.ok(extractPromptIngredients("no dairy").avoids.some((x) => x.id === "butter"));
  assert.deepEqual(extractPromptIngredients("I want udon").wants.map((w) => w.id), ["udon"]);
  assert.equal(extractPromptIngredients("noodle power").wants.length, 0, "generic family words are not ingredients");
});

const PFRIDGE = parseIngredients("chicken, egg, udon, ramen noodles, rice, scallion, garlic, ginger, soy sauce, sesame oil, spinach, kimchi, pork belly, lemon").ids;
test("noodle power -> a noodle dish with a protein, every time", () => {
  for (let s = 1; s <= 25; s++) {
    const r = generateRecipe({ fridge: PFRIDGE, mood: "noodle power", seed: s });
    assert.ok(["noodle-soup", "noodles", "pasta"].includes(r.template), r.template);
    assert.equal(INGREDIENTS[r.main].role, "main-protein", r.main);
  }
});

test("named ingredients are featured; missing ones and unmakeable dishes are explained", () => {
  for (let s = 1; s <= 10; s++) {
    const r = generateRecipe({ fridge: PFRIDGE, mood: "I want udon", seed: s });
    assert.ok(r.ingredients.some((i) => i.id === "udon"), "udon used");
    const k = generateRecipe({ fridge: PFRIDGE, mood: "something with kimchi, no pork", seed: s });
    assert.ok(k.ingredients.some((i) => i.id === "kimchi"));
    assert.ok(!k.ingredients.some((i) => ["pork belly", "pork"].includes(i.id)), "pork excluded");
  }
  const t = generateRecipe({ fridge: PFRIDGE, mood: "tacos tonight", seed: 1 });
  assert.ok(t.ok && t.warnings.some((w) => /tortillas/.test(w)));
  const m = generateRecipe({ fridge: PFRIDGE, mood: "salmon please", seed: 1 });
  assert.ok(m.warnings.some((w) => /salmon/.test(w) && /not in your fridge/.test(w)));
  const both = generateRecipe({ fridge: PFRIDGE, mood: "chicken noodle soup", seed: 3 });
  assert.equal(both.template, "noodle-soup");
  assert.equal(both.main, "chicken");
});

const BIG = parseIngredients("chicken, egg, pork belly, tofu, shrimp, udon, ramen noodles, rice, pasta, tortilla, bread, onion, garlic, scallion, ginger, carrot, spinach, mushroom, cabbage, potato, tomato, cucumber, kimchi, soy sauce, gochujang, doenjang, sesame oil, olive oil, butter, lemon, lime, rice vinegar, honey, parmesan, mozzarella, milk, cilantro, basil, gochugaru, chili pepper, peanut, banana, chocolate").ids;
test("allergies and diets are hard rules", () => {
  const GLUTEN = ["pasta", "ramen noodles", "udon", "bread", "tortilla", "flour", "soy sauce"];
  const STARCH = ["rice", "pasta", "ramen noodles", "udon", "bread", "tortilla", "flour"];
  for (let s = 1; s <= 30; s++) {
    const ids = (mood) => generateRecipe({ fridge: BIG, mood, seed: s * 7 }).ingredients.map((i) => i.id);
    assert.ok(!ids("allergic to peanuts").some((x) => x === "peanut" || x === "peanut butter"), "peanut allergy");
    assert.ok(!ids("peanut allergy").includes("peanut"), "peanut allergy (suffix form)");
    assert.ok(!ids("gluten free please").some((x) => GLUTEN.includes(x)), "gluten free");
    assert.ok(!ids("keto dinner").some((x) => STARCH.includes(x)), "keto / low carb");
    assert.ok(!ids("no eggs").includes("egg"), "no eggs");
  }
});

test("time limits, servings and 'not too spicy'", () => {
  for (let s = 1; s <= 15; s++) assert.ok(generateRecipe({ fridge: BIG, mood: "quick 10 minute lunch", seed: s }).minutes <= 15);
  assert.ok(generateRecipe({ fridge: BIG, mood: "dinner for 6", seed: 1 }).warnings.some((w) => /multiply everything by 3/.test(w)));
  assert.equal(parseMood("spicy but not too spicy").spice, 1);
  assert.deepEqual(extractPromptIngredients("garlicky shrimp").wants.map((w) => w.id).sort(), ["garlic", "shrimp"]);
});

test("garnishes stay where they belong", () => {
  const NUT_OK = ["stir-fry", "noodles", "salad", "rice-bowl", "curry", "fruit-dessert", "tacos"];
  for (let s = 1; s <= 120; s++) {
    const r = generateRecipe({ fridge: BIG, mood: ["", "cozy", "fancy", "comfort", "street food", "noodle power"][s % 6], seed: s * 13 });
    if (!r.ok) continue;
    if (r.ingredients.some((i) => i.id === "peanut")) assert.ok(NUT_OK.includes(r.template), `peanuts on ${r.template}`);
    assert.ok(!r.steps.some((x) => /Finish with milk|milk on top|drop of butter/.test(x)), r.title);
    if (["stew", "noodle-soup", "dumplings"].includes(r.template)) assert.ok(!r.ingredients.some((i) => ["parmesan", "mozzarella"].includes(i.id)), `cheese in ${r.title}`);
  }
});

test("sugar and flour are assumed pantry staples", () => {
  const r = generateRecipe({ fridge: parseIngredients("cabbage, carrot, scallion, egg, soy sauce, rice vinegar").ids, mood: "crispy pancake", seed: 2 });
  assert.equal(r.template, "pancake");
  const flour = r.ingredients.find((i) => i.id === "flour");
  assert.ok(flour && flour.pantry && !flour.fromFridge, "flour comes from the pantry");
});

// ------------------------------------------------------------ fuzz / property tests
test("fuzz: 600 random fridges never crash and always produce sane recipes", () => {
  const rand = mulberry32(2024);
  const moods = ["", "cozy and spicy", "quick", "fancy", "light", "hungover", "not spicy", "something sweet", "crispy", "vegan", "vegetarian healthy", "weird fusion", "street food", "clean out the fridge", "nothing heavy, 10 minutes"];
  const styles = ["auto", ...STYLE_IDS];
  const pantryOk = new Set(["salt", "black pepper", "vegetable oil", "sugar", "flour"]);
  let ok = 0;
  for (let i = 0; i < 600; i++) {
    const n = 1 + Math.floor(rand() * 16);
    const fridge = Array.from({ length: n }, () => ALL_INGREDIENT_IDS[Math.floor(rand() * ALL_INGREDIENT_IDS.length)]);
    const opts = {
      fridge,
      mood: moods[Math.floor(rand() * moods.length)],
      chefId: rand() < 0.6 ? CHEFS[Math.floor(rand() * CHEFS.length)].id : null,
      cuisineId: rand() < 0.2 ? CUISINE_IDS[Math.floor(rand() * CUISINE_IDS.length)] : null,
      battle: rand() < 0.2,
      diet: rand() < 0.15 ? "vegan" : rand() < 0.15 ? "vegetarian" : null,
      style: styles[Math.floor(rand() * styles.length)],
      seed: Math.floor(rand() * 1e9),
    };
    const r = generateRecipe(opts);
    if (!r.ok) { assert.ok(r.message, "failure needs a message"); continue; }
    ok++;
    const blob = JSON.stringify({ t: r.title, s: r.steps, i: r.ingredients.map((x) => [x.name, x.amount]), w: r.why.map((x) => x.text), n: r.nickname || "" });
    const bad = blob.match(/.{0,60}(undefined|NaN|\[object|\bnull\b).{0,40}/);
    assert.ok(!bad, `bad text in #${i}: ${bad?.[0]}`);
    assert.ok(r.title.length > 2 && r.steps.length >= 2, `thin recipe #${i}`);
    for (const ing of r.ingredients) {
      if (ing.group === "pantry" || ing.group === "chef") continue;
      assert.ok(fridge.includes(ing.id) || pantryOk.has(ing.id), `#${i} invented ${ing.id}`);
      if (opts.diet === "vegan") assert.notEqual(INGREDIENTS[ing.id]?.vegan, false, `#${i} vegan violated by ${ing.id}`);
      if (opts.diet === "vegetarian") assert.notEqual(INGREDIENTS[ing.id]?.vegetarian, false, `#${i} vegetarian violated by ${ing.id}`);
      if (ing.id === "vegetable oil") continue;
      const text = r.steps.join(" ").toLowerCase();
      assert.ok(text.includes(ing.name.toLowerCase()) || text.includes(ing.id), `#${i} ${r.title}: ${ing.id} never used in steps`);
    }
    if (opts.battle) { assert.equal(r.minutes, 15); assert.ok(!["stew", "curry", "sheet-pan"].includes(r.template), `#${i} battle allowed ${r.template}`); }
    for (const k of ["salt", "fat", "acid"]) assert.ok(Number.isFinite(r.sfah[k].value));
  }
  assert.ok(ok > 400, `only ${ok}/600 produced recipes`);
});

// ------------------------------------------------------------ specific meat cuts
test("specific cuts are their own ingredients, with readable autocomplete", () => {
  const ids = parseIngredients("chicken thighs, 2 chicken legs, pork chops, boston butt, brisket, leg of lamb, lamb shank, whole chicken").ids;
  assert.deepEqual(ids, ["chicken thigh", "chicken drumstick", "pork loin", "pork shoulder", "beef chuck", "lamb leg", "lamb shoulder", "whole chicken"]);
  const labels = suggestIngredients("chicken", 10).map((s) => s.label);
  for (const want of ["chicken", "chicken thigh", "chicken drumstick", "whole chicken"]) assert.ok(labels.includes(want), `missing ${want} in ${labels}`);
  assert.equal(suggestIngredients("thigh")[0].label, "chicken thigh");
  assert.ok(pairStrength("garlic", "chicken thigh") >= pairStrength("garlic", "chicken"), "cut should inherit parent pairings");
});

test("chicken thigh stays chicken thigh in the recipe", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const r = generateRecipe({ fridge: ["chicken thigh", "garlic", "soy sauce", "scallion", "rice", "ginger"], seed });
    assert.ok(r.ok);
    assert.equal(r.main, "chicken thigh");
    assert.ok(r.ingredients.some((x) => x.id === "chicken thigh"));
  }
});

test("slow cuts only go into long-cooked dishes, never when short on time", () => {
  const SLOW_OK = { "chicken drumstick": ["stew", "curry", "sheet-pan", "noodle-soup"], "whole chicken": ["stew", "curry", "sheet-pan", "noodle-soup"], "beef chuck": ["stew", "curry"], "lamb shoulder": ["stew", "curry"] };
  for (const [cut, ok] of Object.entries(SLOW_OK)) {
    for (let seed = 1; seed <= 25; seed++) {
      const r = generateRecipe({ fridge: [cut, "onion", "carrot", "potato", "garlic", "soy sauce", "rice", "egg", "curry powder"], seed });
      if (r.main === cut) {
        assert.ok(ok.includes(r.template), `${cut} in ${r.template}`);
        assert.ok(r.minutes >= 55, `${cut} ${r.template} only ${r.minutes} min`);
      }
      const quick = generateRecipe({ fridge: [cut, "onion", "garlic", "soy sauce", "rice", "egg"], mood: "something quick in 30 minutes", seed });
      assert.notEqual(quick.main, cut, `${cut} chosen for a 30-minute meal (${quick.template})`);
    }
  }
});

test("braising cuts get a real braise; lean pork loin never stews", () => {
  const r = generateRecipe({ fridge: ["beef chuck", "onion", "carrot", "potato", "garlic", "soy sauce"], mood: "hearty stew", seed: 3 });
  assert.equal(r.main, "beef chuck");
  assert.equal(r.minutes, 90);
  assert.ok(r.steps.some((s) => /60–90 minutes|75–90 minutes/.test(s)), r.steps.join("\n"));
  for (let seed = 1; seed <= 25; seed++) {
    const p = generateRecipe({ fridge: ["pork loin", "onion", "carrot", "potato", "garlic", "kimchi"], mood: "stew", seed });
    if (p.main === "pork loin") assert.notEqual(p.template, "stew");
  }
});

test("bone-in chicken in a noodle soup is simmered and shredded", () => {
  let seen = 0;
  for (let seed = 1; seed <= 40 && !seen; seed++) {
    const r = generateRecipe({ fridge: ["whole chicken", "ramen noodles", "scallion", "garlic", "ginger", "soy sauce"], mood: "chicken noodle soup", seed });
    if (r.template === "noodle-soup" && r.main === "whole chicken") {
      seen++;
      assert.ok(r.steps.some((s) => /pull the meat into shreds/.test(s)), r.steps.join("\n"));
    }
  }
  assert.ok(seen, "never produced a whole-chicken noodle soup");
});
