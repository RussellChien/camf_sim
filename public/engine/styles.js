// Cooking styles: the same fridge can go homestyle, avant-garde or white-tablecloth,
// like the chefs on Chef & My Fridge taking a guest's request ("something comforting",
// "surprise me", "restaurant-level"). Styles shift dish choice, cuisine, chef match,
// flavor targets, and how the recipe is finished, plated and named.

export const STYLES = {
  comfort: {
    label: "Comfort",
    blurb: "Homestyle, generous, warm. The kind of food that hugs you.",
    templates: { stew: 2.2, "noodle-soup": 2, "fried-rice": 2, pasta: 1.6, curry: 1.6, "egg-dish": 1, toast: 1, "seared-pan-sauce": -1, salad: -1.5 },
    cuisines: { korean: 0.6, american: 0.6, italian: 0.4, japanese: 0.3 },
    limits: { veg: 1, cheese: 1 },
    targets: { fat: 1, salt: 0.5 },
    creativity: [0, 1.5],
    finish: (ctx) => (["toast", "tacos", "pancake", "dumplings", "egg-dish"].includes(ctx.template) ? "Pile it high, eat it hot, and don't share unless you have to." : ctx.template === "fruit-dessert" ? "Eat it warm, straight from the pan, ideally under a blanket." : "Serve it in a big bowl, family style, while it's still too hot. Seconds are mandatory."),
  },
  creative: {
    label: "Creative",
    blurb: "Fusion mash-ups and a plot twist, the way the show's wildest chefs cook.",
    templates: { toast: 1, tacos: 1.5, pancake: 1.5, pasta: 1, "rice-bowl": 1, noodles: 1, "fried-rice": 0.5 },
    cuisines: { fusion: 2.2 },
    limits: {},
    targets: {},
    creativity: [2, 3],
    twist: true,
    finish: () => "Name it something ridiculous before you serve it. On the show, the pun is half the score.",
  },
  "fine-dining": {
    label: "Fine dining",
    blurb: "Precise technique, a proper sauce, and plating worth a photo.",
    templates: { "seared-pan-sauce": 3.5, salad: 1.2, pasta: 1, "fruit-dessert": 1, "noodle-soup": 0.3, "fried-rice": -1.5, toast: -1.5, tacos: -1, "sheet-pan": -1, pancake: -0.5 },
    cuisines: { french: 1.5, italian: 0.5, japanese: 0.6, fusion: 0.4 },
    limits: { veg: -1 },
    targets: { acid: 0.6, crunch: 0.5 },
    creativity: [2, 3],
    plating: true,
    finish: (ctx) => {
      const base = ["fried-rice", "rice-bowl"].includes(ctx.template)
        ? "pack the rice into a small bowl and turn it out into a neat dome, arranging everything else around it"
        : ["pasta", "noodles", "noodle-soup"].includes(ctx.template)
        ? "twirl the noodles into a tall nest with tongs in the center of a warm shallow bowl"
        : ["stew", "curry"].includes(ctx.template)
        ? "ladle into warm shallow bowls and pile the solid components in the center so they peek above the sauce"
        : ["seared-pan-sauce", "sheet-pan", "salad"].includes(ctx.template)
        ? ctx.sliceable ? `slice the ${ctx.mainName} on the bias and fan it out` : `arrange the ${ctx.mainName} in an overlapping line`
        : "build it in the center of the plate with a little height";
      return `Plate it like the finale: ${ctx.template === "salad" ? "chill the plates, " : "warm the plates, "}${ctx.hasSauce && ctx.template === "seared-pan-sauce" ? "spoon a pool of sauce off-center, " : ""}${base}, then place the garnish with intent: odd numbers, a little height, nothing on the rim.`;
    },
  },
  street: {
    label: "Street food",
    blurb: "Loud, saucy, crunchy, eaten standing up.",
    templates: { tacos: 2.5, toast: 2.5, pancake: 2, "fried-rice": 1.5, noodles: 1.5, "rice-bowl": 1, "seared-pan-sauce": -2, salad: -1 },
    cuisines: { mexican: 0.6, korean: 0.6, vietnamese: 0.6, thai: 0.5, fusion: 0.5 },
    limits: { creamy: 1, spicy: 1 },
    targets: { crunch: 1, salt: 0.5 },
    creativity: [1, 3],
    finish: (ctx) =>
      ctx.creamy.length && ctx.spicy.length
        ? `Zigzag ${ctx.creamy[0]} and ${ctx.spicy[0]} over the top like a street cart would, and eat it immediately, standing up.`
        : ctx.creamy.length
        ? `Zigzag ${ctx.creamy[0]} over the top like a street cart would, and eat it immediately, standing up.`
        : ["pasta", "stew", "curry", "seared-pan-sauce", "noodle-soup", "sheet-pan", "salad"].includes(ctx.template)
        ? "Eat it straight out of the pan, no plates required."
        : "Eat it immediately, standing up, ideally over the sink. That's how you know it's street food.",
  },
  healthy: {
    label: "Healthy",
    blurb: "Light, bright, veg-forward, still seasoned properly.",
    templates: { salad: 3, "rice-bowl": 2, "stir-fry": 1.5, "sheet-pan": 1, "noodle-soup": 1, pasta: -1.5, "fried-rice": -1.5, pancake: -2, toast: -1.5, curry: -0.5 },
    cuisines: { japanese: 0.6, vietnamese: 0.6, mediterranean: 0.8, korean: 0.3 },
    limits: { veg: 1, cheese: -1, dairy: -1 },
    targets: { fat: -1.2, acid: 0.5 },
    creativity: [0, 3],
    light: true,
    finish: (ctx) => (ctx.template === "fruit-dessert" ? "Keep the portion small and the fruit generous; let the fruit's own sweetness do most of the work." : ["stew", "noodle-soup", "curry"].includes(ctx.template) ? "Go heavy on the broth and light on any rich add-ons; a last squeeze of acid keeps it tasting clean." : "Load half the plate with the vegetables. Light doesn't mean bland: taste once more for salt and acid before serving."),
  },
};

export const STYLE_IDS = Object.keys(STYLES);

// Infer a style from the parsed mood (mood.js output). Returns a style id or null.
export function inferStyle(mood) {
  const tags = new Set(mood.tags || []);
  const score = { comfort: 0, creative: 0, "fine-dining": 0, street: 0, healthy: 0 };
  if (tags.has("fancy") || tags.has("celebratory")) score["fine-dining"] += 3;
  if (tags.has("comfort") || tags.has("needs comfort")) score.comfort += 3;
  if (tags.has("cozy") || tags.has("hangover cure")) score.comfort += 2;
  if (tags.has("rich") || tags.has("carb-loaded") || tags.has("cheesy")) score.comfort += 1;
  if (tags.has("creative")) score.creative += 3;
  if (tags.has("street food")) score.street += 3;
  if (tags.has("crispy")) score.street += 1;
  if (tags.has("light")) score.healthy += 3;
  if (tags.has("vegetarian") || tags.has("vegan")) score.healthy += 1;
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  return best[1] >= 2 ? best[0] : null;
}

// Show-style punny "battle names" (the show's dishes always get a joke name).
const NAME_PATTERNS = {
  creative: ["{Main}: Plot Twist", "{Main} Gone Rogue", "Not Your Mom's {Noun}", "The {Flavor} Experiment", "{Main} Remix", "Wait, {Flavor}?!"],
  street: ["Midnight {Main} Situation", "{Main} on the Run", "The {Flavor} Hustle", "Stand-Up {Noun}", "Back-Alley {Main}"],
  comfort: ["Grandma Would Approve", "{Main} Hug in a Bowl", "Sunday {Noun}", "The Couch {Main}", "Rainy Day {Noun}"],
  "fine-dining": ["{Main}, Trust the Process", "Michelin-ish {Main}", "{Main} in a Tuxedo", "The {Flavor} Tasting Menu", "{Main}, Reserved"],
  healthy: ["Glow-Up {Main}", "{Main} That Loves You Back", "The Clean {Flavor} Plate", "{Main}, Lightly"],
  battle: ["Fifteen-Minute {Main} Miracle", "Beat the Clock {Noun}", "{Main} Under Pressure", "Buzzer-Beater {Main}"],
};

export function battleName({ style, battle, mainName, flavor, noun, rand }) {
  const pools = [];
  if (battle) pools.push(...NAME_PATTERNS.battle);
  if (style && NAME_PATTERNS[style]) pools.push(...NAME_PATTERNS[style]);
  if (!pools.length) return null;
  const pat = pools[Math.floor(rand() * pools.length)];
  const main = mainName || noun;
  const fl = flavor || main;
  if (pat.includes("{Flavor}") && !flavor) return pat.replace("{Flavor}", main).replace("{Main}", main).replace("{Noun}", noun);
  return pat.replace("{Main}", main).replace("{Flavor}", fl).replace("{Noun}", noun);
}
