// Cooking fundamentals modeled on the four-element framework of Samin Nosrat's
// "Salt, Fat, Acid, Heat", paraphrased into practical rules the engine can use.
// "heat" = cooking temperature and method. Chili spiciness is tracked as "spice".
// Rule `when` values: "always", "role:<ingredient role>", or "template:<template id>".
export const SFAH = {
  salt: {
    principle: "Salt's main job is to make food taste more like itself; season early so it can penetrate, then taste and adjust at the end.",
    rules: [
      { when: "role:main-protein", text: "Salt meat and fish ahead of cooking: large cuts and whole chickens benefit from salting hours or a day ahead, thin fish and seafood just a few minutes before." },
      { when: "template:pasta", text: "Salt the pasta water generously enough that it tastes like a well-seasoned soup; it is the only chance to season the noodle itself." },
      { when: "template:noodles", text: "Cook wheat noodles in salted water, but keep rice and glass noodles in plain water if the sauce is already salty with soy or fish sauce." },
      { when: "template:stew", text: "Season a stew in stages: a little at the start, more once liquid is added, and a final adjustment after it has reduced, since flavors concentrate as it cooks." },
      { when: "template:salad", text: "Salt salad greens and raw vegetables just before dressing; salting cucumbers or cabbage ahead draws out water you can drain away." },
      { when: "role:veg", text: "Salt vegetables as they go into the pan or onto the tray so they season evenly and start releasing moisture for better browning." },
      { when: "always", text: "Count salty condiments (soy, fish sauce, miso, cheese, cured meat, kimchi) as salt: add them first, taste, and only then reach for the salt." },
      { when: "always", text: "Taste right before serving; if the dish seems dull rather than salty, a small pinch of salt usually wakes it up." }
    ]
  },

  fat: {
    principle: "Fat carries flavor, conducts heat, and builds texture, from crisp crusts to silky sauces; choose a cooking fat for the heat level and a finishing fat for flavor.",
    rules: [
      { when: "always", text: "Match the fat to the heat: neutral oil for searing and stir-frying, olive oil or butter for moderate cooking, and flavorful fats raw at the end." },
      { when: "always", text: "Bloom ground and whole spices in hot fat for 20-30 seconds before adding liquids; fat pulls out flavors that water cannot." },
      { when: "role:main-protein", text: "Heat the pan, then the fat, until it shimmers before adding protein, so food sizzles instantly instead of sticking and steaming." },
      { when: "template:seared-pan-sauce", text: "Swirl cold butter into a reduced pan sauce off the heat so it emulsifies into a glossy coating rather than splitting into grease." },
      { when: "template:pasta", text: "Toss pasta with fat and a splash of starchy cooking water over heat so the sauce emulsifies and clings instead of pooling." },
      { when: "template:salad", text: "Build dressings around roughly three parts fat to one part acid, adjusting toward more acid when the ingredients are rich." },
      { when: "always", text: "Finish with a drizzle of good olive oil, toasted sesame oil, or brown butter to add aroma that would be lost during cooking." },
      { when: "always", text: "If a dish feels heavy or greasy, don't add more fat; brighten it with acid or add crunch instead." }
    ],
    cookingFats: {
      high: ["vegetable oil"],
      medium: ["olive oil", "butter", "coconut milk"],
      finishing: ["olive oil", "sesame oil", "butter", "heavy cream", "yogurt", "tahini"]
    }
  },

  acid: {
    principle: "Acid balances richness and saltiness and makes flavors pop; cooking acids go in early to mellow, delicate acids go in at the end to stay bright.",
    rules: [
      { when: "always", text: "Add cooking acids such as wine, tomato, and vinegar for braising early so their sharpness mellows into the dish." },
      { when: "always", text: "Add delicate acids such as citrus juice and rice vinegar right before serving; long cooking dulls them." },
      { when: "always", text: "When a dish tastes rich, heavy, or flat even after salting, a squeeze of lemon or lime is usually what's missing." },
      { when: "template:seared-pan-sauce", text: "Deglaze the fond with wine or vinegar, scraping up the browned bits, and reduce by half before adding stock or butter." },
      { when: "template:stew", text: "Brighten a long-cooked stew at the end with a splash of vinegar, citrus, or something pickled to lift the deep flavors." },
      { when: "template:salad", text: "Soak sliced raw onion or shallot in acid for 10 minutes to soften its bite and make a quick pickle-y dressing base." },
      { when: "always", text: "Layer acids: one cooked in for depth, one fresh at the end, and a pickled or fermented garnish for contrast." }
    ],
    cookingAcids: ["white wine", "red wine", "tomato", "canned tomato", "tomato paste", "red wine vinegar", "apple cider vinegar", "balsamic vinegar", "kimchi", "cooking sake"],
    finishingAcids: ["lemon", "lime", "rice vinegar", "red wine vinegar", "orange", "yogurt", "pickles", "capers", "kimchi"]
  },

  heat: {
    principle: "Heat transforms texture: high, dry heat browns and crisps tender foods, while gentle, wet heat softens tough ones; judge doneness with your senses, not just a timer.",
    methods: {
      raw: { level: "none", text: "Slice or tear thinly and season just before serving so it stays crisp.", goodFor: "salad greens, cucumber, herbs, avocado, thin-sliced onion", doneness: "Crisp, cold and freshly seasoned." },
      saute: { level: "medium-high", text: "Heat a wide pan with a film of fat and keep the food moving in a single layer.", goodFor: "mushrooms, greens, aromatics, shrimp, sliced vegetables", doneness: "Softened with light golden edges and no raw smell." },
      "stir-fry": { level: "high", text: "Get the wok or skillet very hot, cook in small batches, and add sauce only at the end.", goodFor: "thin-sliced meat, tofu, crisp vegetables, noodles, day-old rice", doneness: "Seared spots on the outside, crisp-tender vegetables, sauce just coating." },
      sear: { level: "high", text: "Get the pan smoking hot, lay the food in without crowding, and leave it alone until it releases.", goodFor: "steaks, chops, chicken thighs, scallops, salmon, tofu slabs", doneness: "Deep brown crust that releases easily; rest meat a few minutes before slicing." },
      roast: { level: "medium-high", text: "Roast at 200-220C / 400-425F on a sheet pan with space between pieces so they brown, not steam.", goodFor: "root vegetables, broccoli, cauliflower, whole chicken, sausages", doneness: "Caramelized edges, tender when pierced; chicken juices run clear." },
      braise: { level: "low", text: "Brown first, then cover partway with flavorful liquid and cook gently, lid on, until tender.", goodFor: "short ribs, pork shoulder, chicken legs, cabbage, leeks", doneness: "Meat yields to a fork and the liquid has reduced to a glossy sauce." },
      simmer: { level: "medium-low", text: "Bring to a boil, then lower the heat so only small bubbles break the surface.", goodFor: "stews, soups, curries, sauces, beans, lentils", doneness: "Ingredients tender and flavors melded; liquid slightly thickened." },
      poach: { level: "low", text: "Slip the food into barely trembling liquid and keep it well below a boil.", goodFor: "eggs, chicken breast, white fish, shrimp, fruit", doneness: "Just set and opaque throughout, still moist and tender." },
      steam: { level: "medium", text: "Set the food over (not in) boiling water and cover tightly.", goodFor: "fish, dumplings, bok choy, broccoli, eggs, rice cakes", doneness: "Tender and vivid in color; fish flakes at a gentle press." },
      "pan-fry": { level: "medium-high", text: "Use a shallow layer of fat over medium-high heat and flip once the underside is golden.", goodFor: "pancakes, cutlets, dumplings, fritters, fish fillets, eggs", doneness: "Evenly golden and crisp on both sides, cooked through in the center." },
      blanch: { level: "high", text: "Drop into a large pot of well-salted boiling water briefly, then drain or shock in ice water.", goodFor: "green beans, asparagus, peas, spinach, bean sprouts, broccoli", doneness: "Bright in color and crisp-tender, with no raw crunch." },
      bake: { level: "medium", text: "Cook in a steady 175-190C / 350-375F oven with surrounding dry heat.", goodFor: "casseroles, gratins, egg bakes, desserts, stuffed vegetables", doneness: "Set in the center, golden on top, bubbling at the edges." },
      grill: { level: "high", text: "Preheat the grill or grill pan well, oil the food rather than the grate, and avoid moving it too soon.", goodFor: "steak, chicken, skewers, corn, zucchini, eggplant, peppers", doneness: "Defined char marks, smoky aroma, and juicy interior." },
      broil: { level: "high", text: "Place the food a few inches under the broiler and watch closely, as it browns in minutes.", goodFor: "melting cheese, glazing meat and fish, charring peppers, finishing gratins", doneness: "Bubbling and spotted brown on top, not blackened." },
      "deep-fry": { level: "high", text: "Heat plenty of oil to 175-180C / 350-360F and fry in small batches so the temperature doesn't crash.", goodFor: "chicken wings, battered fish, tempura vegetables, spring rolls", doneness: "Golden and crisp outside, cooked through, drained on a rack and salted immediately." },
      toast: { level: "medium", text: "Toast in a dry pan or oven, shaking often, and pull it the moment it smells nutty.", goodFor: "nuts, seeds, whole spices, breadcrumbs, bread", doneness: "Fragrant and light golden; it keeps cooking off the heat, so move it to a plate." }
    },
    byRole: {
      "main-protein": ["sear", "roast", "braise", "stir-fry", "grill", "pan-fry", "poach", "simmer"],
      "main-veg": ["roast", "sear", "grill", "braise", "stir-fry", "steam"],
      veg: ["saute", "stir-fry", "roast", "blanch", "steam", "raw"],
      starch: ["simmer", "steam", "pan-fry", "bake", "toast"],
      aromatic: ["saute", "stir-fry", "raw"],
      herb: ["raw"],
      garnish: ["toast", "raw"]
    },
    rules: [
      { when: "role:main-protein", text: "Tough, well-worked cuts (short rib, pork shoulder, legs) want low and slow; tender cuts (steak, breast, fish, shrimp) want hot and fast." },
      { when: "always", text: "Don't crowd the pan: food needs space so moisture can escape and surfaces can brown instead of steam. Cook in batches if needed." },
      { when: "role:main-protein", text: "Pat proteins dry and let them come up from fridge-cold before searing for an even, deep crust." },
      { when: "role:main-protein", text: "Rest seared or roasted meat for a few minutes before cutting; carryover heat finishes it and juices settle." },
      { when: "role:aromatic", text: "Add garlic and ginger after onions have softened; they burn quickly and turn bitter in a very hot pan." },
      { when: "template:stir-fry", text: "Prep every ingredient before turning on the heat; stir-frying moves too fast to chop as you go." },
      { when: "template:fried-rice", text: "Use cold, day-old rice and a very hot pan so grains fry and separate rather than turn mushy." },
      { when: "always", text: "Use your senses: listen for a steady sizzle, look for browning, and smell for nuttiness rather than relying only on timers." }
    ]
  },

  // Taste-balancing fixes: what to reach for when a dish leans one way.
  balance: [
    { problem: "too-salty", label: "Too salty", fixes: ["acid", "fat", "sweet"], text: "Dilute with more unsalted base (stock, starch, vegetables), then add a squeeze of acid, a spoon of fat, or a touch of sweetness to soften the salt." },
    { problem: "too-sour", label: "Too sour", fixes: ["fat", "sweet", "salt"], text: "Round sharp acidity with fat like butter, cream, or oil, a pinch of sugar or honey, and a little salt." },
    { problem: "too-sweet", label: "Too sweet", fixes: ["acid", "salt", "spice"], text: "Cut sweetness with acid such as lemon or vinegar, a pinch of salt, or a little chili or black pepper." },
    { problem: "too-bitter", label: "Too bitter", fixes: ["salt", "fat", "sweet", "acid"], text: "Salt is the best bitterness blocker; add fat, a touch of sweetness, or a squeeze of citrus to mask the rest." },
    { problem: "too-spicy", label: "Too spicy", fixes: ["fat", "sweet", "acid"], text: "Calm chili heat with dairy, coconut milk, or other fat, a little sugar, and a squeeze of lime; serve with plain rice or bread." },
    { problem: "flat", label: "Tastes flat", fixes: ["salt", "acid"], text: "Add salt first, taste, then add acid; together they make muted flavors come alive." },
    { problem: "too-rich", label: "Too rich or greasy", fixes: ["acid", "crunch", "herbs"], text: "Cut richness with acid, fresh herbs, or something pickled, and add a raw, crunchy element for contrast." },
    { problem: "one-note-texture", label: "One-note texture", fixes: ["crunch", "herbs"], text: "Add contrast: toasted nuts or seeds, crisp breadcrumbs, raw vegetables, or fresh herbs on top." }
  ],

  // Target ranges for a balanced savory main dish (0-10 summed taste contributions).
  targets: { salt: [3, 7], fat: [3, 8], acid: [1, 5], sweet: [0, 4], umami: [2, 9], spice: [0, 6], crunch: [1, 6] },
  // Target ranges for desserts.
  dessertTargets: { salt: [0, 2], fat: [2, 7], acid: [1, 4], sweet: [3, 8], umami: [0, 2], spice: [0, 2], crunch: [0, 4] }
};
