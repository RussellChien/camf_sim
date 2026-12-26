// Dish templates: what a dish needs, how long it takes, and how to write its steps.
// Step functions receive a ctx built by generator.js (see buildContext there).

const NOODLES = ["ramen noodles", "udon", "rice noodles", "glass noodles", "soba", "pasta"];
const SOUP_NOODLES = ["ramen noodles", "udon", "rice noodles", "soba", "glass noodles"];
const SALAD_BASE = ["lettuce", "arugula", "spinach", "kale", "cucumber", "cabbage", "napa cabbage", "cherry tomato", "tomato", "radish", "fennel", "bean sprouts", "avocado", "quinoa", "beet"];
const CURRY_BASE = ["coconut milk", "curry powder", "garam masala"];
const SEARABLE = ["chicken", "chicken breast", "chicken thigh", "pork loin", "pork shoulder", "lamb leg", "duck", "steak", "pork", "pork belly", "lamb", "salmon", "white fish", "scallops", "shrimp", "tofu", "squid", "octopus", "sausage", "spam", "mushroom", "shiitake", "cauliflower", "eggplant", "zucchini", "cabbage", "butternut squash"];
const TOUGH = ["beef short rib", "pork", "lamb", "beef chuck", "lamb shoulder", "pork shoulder"];
const BONE_IN = ["chicken drumstick", "whole chicken"];
// How long the main needs in a simmering pot, for slow cuts; null = the dish's usual time.
function slowSimmer(ctx) {
  if (BONE_IN.includes(ctx.main)) return "35–40 minutes, until the meat pulls away from the bone";
  if (TOUGH.includes(ctx.main) && ["beef chuck", "lamb shoulder", "pork shoulder", "beef short rib"].includes(ctx.main)) return ctx.timeLimited ? null : "75–90 minutes, until fork-tender";
  return null;
}
const DELICATE = ["tofu", "egg", "clams", "mussels", "shrimp", "salmon", "white fish", "scallops", "squid", "octopus", "crab", "fish cake", "canned tuna"];
const PROTEIN_ROLES = ["main-protein"];
const MAIN_ROLES = ["main-protein", "main-veg"];

const sentence = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function prepStep(ctx, items, extra = "") {
  const lines = [...new Set(items)]
    .filter((id) => id && ctx.prepOf(id) && ctx.D(id)?.role !== "starch" && id !== "egg")
    .map((id) => `${ctx.N(id)}: ${ctx.prepOf(id)}`);
  if (!lines.length) return extra ? sentence(extra) : null;
  return `Prep. ${sentence(lines.join("; "))}.${extra ? " " + sentence(extra) : ""}`;
}

// Cured/fatty accent proteins (bacon, sausage, spam...) go in first so their fat seasons the pan.
function accentPre(ctx) {
  const a = ctx.accent.filter((x) => x !== "egg");
  if (!a.length) return null;
  const crisp = a.filter((x) => ["bacon", "sausage", "spam", "ham"].includes(x));
  const sea = a.filter((x) => ["shrimp", "crab", "fish cake"].includes(x));
  const anch = a.filter((x) => x === "anchovy");
  const out = [];
  if (crisp.length) out.push(`Start ${ctx.L(crisp.map(ctx.N))} in a cold pan over medium heat and cook until crisp and the fat renders, 4–5 minutes; scoop out and keep the fat for cooking.`);
  if (sea.length) out.push(`Quickly cook ${ctx.L(sea.map(ctx.N))} over high heat until just done (shrimp turn pink in about 2 minutes); set aside and add back at the end.`);
  if (anch.length) out.push(`Melt the anchovy into the warm fat, mashing it until it disappears. It's your secret salt and umami.`);
  return out.join(" ");
}
const hasEggAccent = (ctx) => ctx.accent.includes("egg");

function saltMain(ctx) {
  const m = ctx.main;
  if (!m || ctx.mainRole !== "main-protein" || m === "egg") return "";
  if (["tofu"].includes(m)) return ctx.timeLimited ? "Press the tofu firmly between towels for a minute to squeeze out water so it browns." : "Press the tofu between towels for 10 minutes so it can brown instead of steam.";
  if (["ground beef", "ground pork", "ground chicken"].includes(m)) return "";
  if (["chickpea", "black bean", "white bean", "lentil", "clams", "mussels", "crab", "canned tuna", "fish cake", "spam", "bacon", "ham", "sausage"].includes(m)) return "";
  if (["shrimp", "scallops", "squid", "octopus", "salmon", "white fish"].includes(m)) return `Pat the ${ctx.N(m)} very dry and salt it just before cooking; seafood only needs a few minutes.`;
  return `Salt the ${ctx.N(m)} now, even 10–15 minutes ahead helps the seasoning reach the center; pat it dry so it browns.`;
}

const RAW_FRIENDLY = new Set(["cucumber", "avocado", "lettuce", "arugula", "radish", "tomato", "cherry tomato", "bean sprouts", "spinach", "kale", "cabbage", "napa cabbage", "red onion", "bell pepper", "carrot", "daikon", "fennel", "corn", "enoki", "kimchi", "olives", "capers", "pickles"]);
const isRawFriendly = (ctx, id) => RAW_FRIENDLY.has(id) || (ctx.D(id)?.methods || []).includes("raw") && !["potato", "sweet potato", "eggplant", "butternut squash", "beet", "mushroom", "shiitake", "brussels sprouts", "cauliflower", "broccoli", "zucchini", "asparagus", "green beans", "peas"].includes(id);
const sauceParts = (ctx) => [...ctx.salty, ...ctx.spicy, ...ctx.sweet];
const hasSauce = (ctx) => sauceParts(ctx).length > 0;
const NOODLE_IDS = ["ramen noodles", "udon", "rice noodles", "glass noodles", "soba", "pasta"];
function serveStarch(ctx, verb = "Serve over") {
  if (!ctx.starch) return null;
  const s = ctx.starch;
  if (NOODLE_IDS.includes(s)) return `${verb} ${ctx.N(s)}, boiled per the package and drained.`;
  if (s === "rice") return `${verb} hot steamed rice.`;
  if (s === "quinoa") return `${verb} quinoa (simmer 1 part quinoa to 2 parts salted water, 15 minutes).`;
  if (s === "bread") return `Serve with ${ctx.N(s)}, toasted.`;
  if (["potato", "sweet potato"].includes(s)) return `Serve with ${ctx.N(s)} boiled in well-salted water until a knife slides in (15–20 minutes), then tossed with a little fat and salt.`;
  if (s === "tortilla") return "Serve with warm tortillas.";
  return `Serve with ${ctx.N(s)}.`;
}

function sauceMix(ctx, { water = true } = {}) {
  const parts = sauceParts(ctx);
  if (!parts.length) return null;
  if (parts.length === 1) return `Loosen ${ctx.A(parts[0])} ${ctx.N(parts[0])}${water ? " with 2 tbsp water" : " with a splash of water"} so it coats instead of scorching.`;
  return `Stir together ${ctx.L([...parts.map((id) => ctx.AN(id)), ...(water ? ["2 tbsp water"] : [])])}. Taste it: it should be punchy, a little saltier than you'd eat on its own.`;
}

function finishStep(ctx, { verb = "Finish" } = {}) {
  const bits = [];
  if (ctx.acid.length) bits.push(`${ctx.acidVerb()} to wake everything up`);
  if (ctx.finishFat) bits.push(ctx.finishFat === "butter" ? (["toast", "pancake", "tacos"].includes(ctx.templateId) ? "a little butter melting over the top" : "a knob of butter swirled in for gloss") : `a drizzle of ${ctx.N(ctx.finishFat)} for gloss and aroma`);
  if (ctx.herbs.length) bits.push(`a handful of ${ctx.L(ctx.herbs.map(ctx.N))}`);
  if (ctx.garnish.length || ctx.nuts.length) bits.push(`${ctx.L([...ctx.garnish, ...ctx.nuts].map(ctx.N))} for crunch`);
  const text = bits.length ? `${verb} off the heat with ${ctx.L(bits)}.` : `${verb} off the heat.`;
  return `${text} Taste and adjust: flat → a pinch of salt; heavy → more acid; harsh → a touch of sweetness or fat.`;
}

// "the potatoes (about 15 minutes, covered at first)": realistic timing for sautéed sides.
function vegCook(ctx, ids) {
  const longest = Math.max(0, ...ids.map((id) => ctx.D(id)?.cookMinutes || 0));
  const roots = ids.filter((id) => ["potato", "sweet potato", "carrot", "beet", "butternut squash"].includes(id));
  if (roots.length) return `${ctx.L(vegOrder(ctx, ids).map(ctx.N))} with salt, covered for the first 8 minutes, until browned outside and tender inside (12–15 minutes; cut small to speed it up)`;
  return `${ctx.L(vegOrder(ctx, ids).map(ctx.N))} with salt until just tender${longest ? ` (about ${Math.max(2, longest)} minutes)` : ""}`;
}

function vegOrder(ctx, ids) {
  return [...ids].sort((a, b) => (ctx.D(b)?.cookMinutes || 0) - (ctx.D(a)?.cookMinutes || 0));
}

function cookMain(ctx, method) {
  const m = ctx.main;
  const mins = Math.max(2, ctx.D(m)?.cookMinutes || 6);
  const name = ctx.N(m);
  if (["ground beef", "ground pork", "ground chicken"].includes(m)) {
    return `Brown the ${name} in ${ctx.N(ctx.cookFat)} over medium-high heat, breaking it into crumbles, 6–8 minutes until no pink remains and it's crisp in spots; spoon off excess fat${method === "stir-fry" ? " and move it to a plate" : ""}.`;
  }
  if (m === "egg") return `Softly scramble the eggs in ${ctx.N(ctx.cookFat)} over medium heat until just set, then slide them onto a plate.`;
  if (["spam", "sausage", "ham", "bacon"].includes(m)) return `Fry the ${name} over medium heat until browned and crisp at the edges, 4–5 minutes${m === "bacon" ? " (start it in a cold pan so the fat renders)" : ""}; set aside.`;
  if (["shrimp", "squid", "scallops", "octopus"].includes(m) && method !== "roast") return `Get the pan very hot with ${ctx.N(ctx.cookFat)}, add the ${name} in a single layer and cook 1½–2 minutes per side, just until opaque; any longer and it turns rubbery. Move to a plate.`;
  if (["salmon", "white fish"].includes(m) && method === "stir-fry") return `Sear the ${name} in chunks in a hot oiled pan, 2 minutes per side, then set aside; flake it in gently at the end so it stays moist.`;
  if (BONE_IN.includes(m) && ["roast", "sear", "pan-fry"].includes(method)) return `Roast the ${name} skin side up at 220°C / 425°F for 35–45 minutes until the skin is crisp and the meat reaches 80°C / 175°F near the bone.`;
  if (["pork shoulder", "pork"].includes(m) && method === "stir-fry") return `Stir-fry the sliced ${name} in a very hot oiled pan in batches, 2–3 minutes, until the edges brown and the fat renders. Move to a plate.`;
  if (["pork loin", "lamb leg"].includes(m) && method === "stir-fry") return `Get a wok or large skillet very hot with ${ctx.N(ctx.cookFat)} and stir-fry the ${name} strips in batches, 1½–2 minutes, just until browned outside${m === "lamb leg" ? " and still pink inside" : " and no longer pink"}; lean meat toughens if it lingers. Move to a plate.`;
  if (m === "beef" && method === "stir-fry") return `Slice the beef thinly against the grain, then sear it in a very hot oiled pan in batches, 1–2 minutes, until browned outside and still pink inside. Move to a plate.`;
  if (ctx.mainRole === "main-veg" && method === "sear") return `Heat ${ctx.N(ctx.cookFat)} in a heavy pan over medium-high and sear the ${name} in a single layer without moving, 3–4 minutes per side, until deeply browned and tender; salt once it's colored.`;
  if (["clams", "mussels"].includes(m)) {
    return `Add the ${name} to a hot pan with ${ctx.N(ctx.cookFat)} and a splash of ${ctx.cookAcid.find((x) => ["white wine", "cooking sake"].includes(x)) ? ctx.N(ctx.cookAcid.find((x) => ["white wine", "cooking sake"].includes(x))) : "water"}, cover, and steam over high heat 4–6 minutes until they open (toss any that stay shut). Save every drop of the briny liquor.`;
  }
  switch (method) {
    case "sear":
      return `Heat ${ctx.N(ctx.cookFat)} in a heavy pan over high heat until it shimmers. Lay in the ${name} and ${["steak", "lamb", "beef", "lamb leg"].includes(m) ? "sear 3–4 minutes per side for medium-rare (52–55°C / 125–130°F inside), a minute or two longer for thick cuts, basting with the fat at the end; rest it 5 minutes before slicing" : m === "duck" ? "start it skin side down over medium heat and render 8–10 minutes until the skin is crisp, then flip for 2–3 minutes; rest 5 minutes" : m === "pork loin" ? "sear 3–4 minutes per side until 63°C / 145°F inside (a thin chop takes less), then rest 3 minutes; lean pork dries out fast" : ["chicken", "chicken breast", "chicken thigh"].includes(m) ? `cook ${Math.max(4, Math.round(mins / 2))}–${Math.max(5, Math.round(mins / 2) + 1)} minutes per side until golden and cooked through (74°C / 165°F)` : ["salmon", "white fish"].includes(m) ? "leave it alone, skin side down, 4–5 minutes until crisp, then flip for 1–2 minutes; it should still be slightly translucent in the center" : ["scallops", "shrimp"].includes(m) ? "sear 1½–2 minutes per side without moving them, until deeply golden" : `leave it alone ${Math.max(2, Math.round(mins / 2))}–${Math.max(3, Math.round(mins / 2) + 2)} minutes per side until a deep brown crust forms${ctx.isRedMeat(m) ? "; rest it 5 minutes before slicing" : ""}`}.`;
    case "stir-fry":
      return `Get a wok or large skillet very hot, add ${ctx.N(ctx.cookFat)}, and spread the ${name} in a single layer (work in batches; crowding steams instead of sears). Cook ${Math.min(mins, 6)} minutes, tossing once it browns, then move to a plate.`;
    case "roast":
      return `Roast the ${name} at 220°C / 425°F for about ${Math.max(15, mins * 2)} minutes, flipping halfway, until browned at the edges${ctx.isMeat(m) ? " and cooked through" : " and tender"}.`;
    case "pan-fry":
      return `Pan-fry the ${name} in ${ctx.N(ctx.cookFat)} over medium-high heat, ${mins} minutes, turning once, until golden.`;
    case "simmer":
    case "braise":
      return null;
    default:
      return `Cook the ${name} in ${ctx.N(ctx.cookFat)} over medium-high heat for ${mins} minutes until browned.`;
  }
}

export const TEMPLATES = [
  {
    id: "stir-fry",
    vegMethods: ["stir-fry", "saute"],
    name: "Stir-Fry",
    minutes: 20,
    main: { roles: MAIN_ROLES },
    limits: { veg: 3, aromatics: 3, salty: 2, sweet: 1, spicy: 1, herbs: 1, garnish: 2, cheese: 0, dairy: 0, accent: 1 },
    method: "stir-fry",
    serveWith: ["rice", "rice noodles", "ramen noodles", "udon"],
    nouns: { default: "Stir-Fry", korean: "Bokkeum", chinese: "Stir-Fry", thai: "Pad-style Stir-Fry", japanese: "Itame" },
    steps(ctx) {
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        sauceMix(ctx),
        accentPre(ctx),
        hasEggAccent(ctx) ? "Heat the wok with a little oil and softly scramble 2 eggs until just set; slide them onto a plate (they go back in at the end)." : null,
        cookMain(ctx, "stir-fry"),
        `Add a little more fat, then ${ctx.L(ctx.aromatics.map(ctx.N)) || "the vegetables"}; stir 30 seconds until fragrant.${ctx.veg.length ? ` Add ${ctx.L(vegOrder(ctx, ctx.veg).map(ctx.N))} (hardest first) and toss over high heat until crisp-tender, 2–4 minutes.` : ""}`,
        `Return the ${ctx.N(ctx.main)}${hasSauce(ctx) ? ", pour in the sauce" : ", season with salt"}${hasEggAccent(ctx) ? ", fold the eggs back in" : ""}${ctx.accent.filter((x) => x !== "egg").length ? ` and the ${ctx.L(ctx.accent.filter((x) => x !== "egg").map(ctx.N))}` : ""} and toss for a minute until glossy and coated.`,
        finishStep(ctx),
        serveStarch(ctx),
      ];
    },
  },
  {
    id: "fried-rice",
    vegMethods: ["stir-fry", "saute"],
    name: "Fried Rice",
    minutes: 20,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "starch", ids: ["rice"] }],
    limits: { veg: 3, aromatics: 2, salty: 2, sweet: 0, spicy: 1, herbs: 1, garnish: 2, cheese: 1, dairy: 0, accent: 1 },
    method: "stir-fry",
    nouns: { default: "Fried Rice", korean: "Bokkeumbap", japanese: "Chahan", thai: "Khao Pad", indian: "Masala Fried Rice" },
    steps(ctx) {
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], "Use cold, day-old rice if you have it; break up any clumps with your hands."),
        accentPre(ctx),
        !ctx.hasMain || ctx.main === "egg" ? null : cookMain(ctx, "stir-fry"),
        `${(!ctx.hasMain || ctx.main === "egg") && !ctx.accent.filter((x) => x !== "egg").length ? `Heat ${ctx.N(ctx.cookFat)} in a wok or large pan over high heat and sizzle` : "In the same hot pan, sizzle"} ${ctx.L(ctx.aromatics.map(ctx.N)) || "a little extra oil"} for 30 seconds${ctx.veg.length ? `, then add ${ctx.L(vegOrder(ctx, ctx.veg).map(ctx.N))} and cook 2–3 minutes` : ""}${ctx.salty.includes("kimchi") ? ". Add the chopped kimchi and let it fry 2–3 minutes until its edges caramelize" : ""}.`,
        `Add the rice, press it flat and let it sit 1–2 minutes so it toasts, then toss. Repeat twice for crispy bits.`,
        `Season with ${ctx.L([...ctx.salty.filter((x) => x !== "kimchi"), ...ctx.spicy].map((id) => ctx.AN(id))) || (ctx.salty.includes("kimchi") ? "a splash of the kimchi juice and salt to taste" : "salt")}, drizzled around the hot edge of the pan so it sizzles before you toss.${!ctx.hasMain || ctx.main === "egg" ? "" : ` Return the ${ctx.N(ctx.main)}`}${ctx.accent.filter((x) => x !== "egg").length ? `${!ctx.hasMain || ctx.main === "egg" ? " Return the " : " and "}${ctx.L(ctx.accent.filter((x) => x !== "egg").map(ctx.N))}` : ""}${(ctx.hasMain && ctx.main !== "egg") || ctx.accent.filter((x) => x !== "egg").length ? "." : ""}`,
        ctx.main === "egg" || ctx.accent.includes("egg")
          ? "Push the rice aside, scramble 2 eggs in the gap until just set, then fold through (or fry them separately sunny-side up for the top)."
          : null,
        ctx.cheese.length ? `Scatter ${ctx.N(ctx.cheese[0])} over the top, cover 1 minute to melt.` : null,
        finishStep(ctx),
      ];
    },
  },
  {
    id: "pasta",
    vegMethods: ["saute", "simmer", "stir-fry"],
    name: "Pasta",
    minutes: 25,
    main: { roles: MAIN_ROLES, allowStarchMain: true, exclude: ["potato", "sweet potato", "beet", "butternut squash", "chickpea", "black bean", "lentil", "egg"] },
    needs: [{ key: "starch", ids: ["pasta"] }],
    limits: { veg: 2, aromatics: 2, salty: 1, sweet: 0, spicy: 1, herbs: 1, garnish: 1, cheese: 1, dairy: 1, accent: 1 },
    method: "saute",
    nouns: { default: "Pasta", italian: "Pasta", korean: "Fusion Pasta", fusion: "Pasta", french: "Pâtes" },
    steps(ctx) {
      const tomato = [...ctx.cookAcid, ...ctx.veg].find((x) => ["canned tomato", "tomato", "cherry tomato", "tomato paste"].includes(x));
      const cream = ctx.dairy.find((x) => ["heavy cream", "milk", "cream cheese", "ricotta", "sour cream"].includes(x));
      const style = tomato ? "tomato" : cream ? "cream" : "oil";
      return [
        `Bring a big pot of water to a boil and salt it until it tastes like a well-seasoned soup (about 1 tbsp salt per 2 L / 2 qt).`,
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        accentPre(ctx),
        !ctx.hasMain ? null : ctx.mainRole === "main-protein" ? cookMain(ctx, ctx.D(ctx.main)?.methods?.includes("sear") ? "sear" : "pan-fry") : `Cook the ${ctx.N(ctx.main)} in ${ctx.N(ctx.cookFat)} over medium-high heat until browned and tender, 5–7 minutes.`,
        `${ctx.hasMain ? "Lower the heat to medium, add" : `Warm ${ctx.N(ctx.cookFat)} in a wide pan over medium heat and add`} ${ctx.L(ctx.aromatics.map(ctx.N)) || (ctx.hasMain ? "a little more fat" : "a pinch of salt")}${ctx.spicy.length ? ` and ${ctx.N(ctx.spicy[0])}` : ""} and cook gently until soft and fragrant; don't let garlic brown.${ctx.veg.filter((x) => x !== tomato).length ? ` Add ${ctx.L(ctx.veg.filter((x) => x !== tomato).map(ctx.N))} and cook until just tender.` : ""}`,
        style === "tomato"
          ? `Add the ${ctx.N(tomato)}${ctx.cookAcid.includes("white wine") || ctx.cookAcid.includes("red wine") ? ` (after a splash of wine, reduced by half)` : ""} and simmer 8–10 minutes until thick and jammy.${cream ? ` Stir in a splash of ${ctx.N(cream)} for a creamy rosé sauce.` : ""}`
          : style === "cream"
          ? `Stir in ${ctx.N(cream)} and let it bubble gently 2 minutes${ctx.salty.length ? ` with ${ctx.L(ctx.salty.map(ctx.N))}` : ""}.`
          : `${ctx.cookAcid.find((x) => ["white wine", "red wine", "cooking sake"].includes(x)) ? `Splash in the ${ctx.N(ctx.cookAcid.find((x) => ["white wine", "red wine", "cooking sake"].includes(x)))} and let it bubble until reduced by half. ` : ""}Keep the fat in the pan; this becomes the sauce with starchy pasta water${ctx.salty.length ? ` and ${ctx.L(ctx.salty.map(ctx.N))}` : ""}.`,
        `Cook the ${ctx.N(ctx.starch)} 1 minute short of the package time. Save a mug of pasta water, then move the pasta straight into the sauce pan.`,
        `Toss hard over medium heat with splashes of pasta water until the sauce turns glossy and clings${ctx.cheese.length ? `, then off the heat toss in ${ctx.N(ctx.cheese[0])}` : ""}.`,
        ctx.hasMain && ctx.mainRole === "main-protein" ? `Return the ${ctx.N(ctx.main)}${["salmon", "white fish", "canned tuna"].includes(ctx.main) ? ", flaked into big pieces," : ["chicken", "chicken breast", "chicken thigh", "steak", "pork", "pork loin", "pork shoulder", "lamb leg", "duck"].includes(ctx.main) ? ", sliced," : ""} and toss gently to warm through.` : null,
        hasEggAccent(ctx) && style !== "tomato" ? `Off the heat, quickly toss in 2 yolks whisked with ${ctx.cheese.length ? ctx.N(ctx.cheese[0]) : "a splash of pasta water"} and lots of black pepper; the residual heat turns them silky, not scrambled.` : null,
        ctx.accent.filter((x) => x !== "egg" && x !== "anchovy").length ? `Toss the ${ctx.L(ctx.accent.filter((x) => x !== "egg" && x !== "anchovy").map(ctx.N))} back in.` : null,
        finishStep(ctx),
      ];
    },
  },
  {
    id: "stew",
    vegMethods: ["simmer", "braise", "stir-fry", "saute"],
    name: "Stew",
    minutes: 35,
    main: { roles: MAIN_ROLES, exclude: ["egg", "canned tuna", "steak", "scallops", "chicken breast", "pork loin"] },
    limits: { veg: 3, aromatics: 3, salty: 2, sweet: 0, spicy: 1, herbs: 1, garnish: 1, cheese: 0, dairy: 0, accent: 1 },
    method: "simmer",
    serveWith: ["rice", "udon", "ramen noodles", "glass noodles", "bread"],
    nouns: { default: "Stew", korean: "Jjigae", japanese: "Nabe", french: "Ragoût", italian: "Spezzatino", spanish: "Guiso", mexican: "Guisado", indian: "Stew", chinese: "Hot Pot", thai: "Tom" },
    steps(ctx) {
      const korean = ctx.cuisineId === "korean";
      const base = ctx.stock ? ctx.N(ctx.stock) : "water";
      const tough = TOUGH.includes(ctx.main);
      const t = BONE_IN.includes(ctx.main) ? `simmer ${slowSimmer(ctx)}` : tough ? (ctx.timeLimited ? "slice it thin against the grain so it's tender in 25 minutes" : "simmer 60–90 minutes until fork-tender") : "simmer 15–20 minutes";
      const kimchi = ctx.salty.includes("kimchi") || ctx.veg.includes("kimchi");
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        accentPre(ctx),
        kimchi
          ? `In a pot over medium-high heat, fry the ${ctx.N(ctx.main)} with the kimchi in ${ctx.N(ctx.cookFat)} for 5 minutes; frying the kimchi first deepens its sour, savory flavor.`
          : ["ground beef", "ground pork", "ground chicken"].includes(ctx.main)
          ? cookMain(ctx, "saute").replace("over medium-high heat", "in a heavy pot over medium-high heat")
          : ctx.mainRole === "main-protein" && !DELICATE.includes(ctx.main)
          ? `Brown the ${ctx.N(ctx.main)} in ${ctx.N(ctx.cookFat)} in a heavy pot over medium-high heat, in batches. Browning builds the stew's backbone.`
          : `Warm ${ctx.N(ctx.cookFat)} in a pot over medium heat.`,
        `Add ${ctx.L([...ctx.aromatics, ...ctx.spices, ...ctx.spicy].map(ctx.N)) || "the aromatics"}; stir 1–2 minutes until fragrant (blooming spices in fat makes them taste stronger).`,
        ctx.cookAcid.length
          ? `Deglaze with ${ctx.L(ctx.cookAcid.map(ctx.N))}, scraping up the browned bits, and let it reduce for a minute.`
          : null,
        `Pour in about 3 cups ${base}${ctx.salty.filter((x) => x !== "kimchi").length ? `, stir in ${ctx.L(ctx.salty.filter((x) => x !== "kimchi").map((id) => ctx.AN(id)))}` : ""}${[...(ctx.mainRole === "main-veg" ? [ctx.main] : []), ...ctx.veg.filter((x) => (ctx.D(x)?.cookMinutes || 0) >= 8)].length ? `, add ${ctx.L([...(ctx.mainRole === "main-veg" ? [ctx.main] : []), ...ctx.veg.filter((x) => (ctx.D(x)?.cookMinutes || 0) >= 8)].map(ctx.N))} (they need the full simmer)` : ""}, bring to a boil, then lower to a steady simmer and ${t}.`,
        ctx.veg.filter((x) => (ctx.D(x)?.cookMinutes || 0) < 8).length ? `Add ${ctx.L(vegOrder(ctx, ctx.veg.filter((x) => (ctx.D(x)?.cookMinutes || 0) < 8)).map(ctx.N))} for the last 5 minutes so they stay bright.` : null,
        DELICATE.includes(ctx.main)
          ? `Add the ${ctx.N(ctx.main)} for the last ${ctx.main === "tofu" ? "5" : ["clams", "mussels"].includes(ctx.main) ? "4–6 minutes, covered, until the shells open" : "3–4"}${["clams", "mussels"].includes(ctx.main) ? "" : " minutes"}, just until ${ctx.main === "tofu" ? "heated through" : "cooked"}; gentle heat keeps it tender.`
          : null,
        hasEggAccent(ctx) ? "Crack the eggs straight into the simmering stew for the last 3 minutes so the yolks stay soft." : null,
        ctx.accent.filter((x) => x !== "egg" && x !== "anchovy").length ? `Stir the ${ctx.L(ctx.accent.filter((x) => x !== "egg" && x !== "anchovy").map(ctx.N))} back in.` : null,
        `Taste the broth: it should be savory enough to sip on its own. Adjust with salt${ctx.salty.length ? ` or more ${ctx.N(ctx.salty[0])}` : ""}.`,
        finishStep(ctx, { verb: "Finish" }),
        ctx.starch ? `Serve bubbling hot with ${ctx.N(ctx.starch)}.` : null,
      ];
    },
  },
  {
    id: "noodle-soup",
    vegMethods: ["simmer", "blanch", "poach", "raw", "steam"],
    name: "Noodle Soup",
    minutes: 25,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "starch", ids: SOUP_NOODLES }],
    limits: { veg: 2, aromatics: 3, salty: 2, sweet: 0, spicy: 1, herbs: 2, garnish: 2, cheese: 0, dairy: 0, accent: 1 },
    method: "simmer",
    nouns: { default: "Noodle Soup", korean: "Guksu", japanese: "Ramen", vietnamese: "Noodle Soup", thai: "Noodle Soup", chinese: "Noodle Soup" },
    steps(ctx) {
      const base = ctx.stock ? ctx.N(ctx.stock) : "water";
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        accentPre(ctx),
        `In a pot, sweat ${ctx.L(ctx.aromatics.map(ctx.N)) || "the aromatics"} in ${ctx.N(ctx.cookFat)} over medium heat for 2 minutes${ctx.spices.length ? `, adding ${ctx.L(ctx.spices.map(ctx.N))} to toast` : ""}.`,
        `Add 4 cups ${base}${ctx.salty.length ? ` and ${ctx.L(ctx.salty.map((id) => ctx.AN(id)))}` : ""}${ctx.spicy.length ? ` and ${ctx.N(ctx.spicy[0])}` : ""}; simmer 10 minutes to build flavor.`,
        BONE_IN.includes(ctx.main)
          ? `Add the ${ctx.N(ctx.main)} to the broth and simmer gently ${slowSimmer(ctx)}. Lift it out, pull the meat into shreds (discard skin and bones), and return it to the pot.`
          : ctx.mainRole === "main-protein" && ["chicken", "chicken breast", "chicken thigh", "pork loin", "pork shoulder", "pork", "beef", "shrimp", "white fish", "clams", "mussels", "fish cake", "tofu", "squid", "ground pork", "ground chicken", "ground beef"].includes(ctx.main)
          ? `Slide the ${ctx.N(ctx.main)} into the simmering broth (thin slices or bite-size) and poach gently until just cooked, 3–6 minutes. Gentle heat keeps it tender.`
          : ctx.main === "egg"
          ? "Soft-boil eggs for 6½ minutes, chill in cold water, peel and halve."
          : cookMain(ctx, "sear"),
        ctx.veg.length ? `Add ${ctx.L(vegOrder(ctx, ctx.veg).map(ctx.N))} to the broth${ctx.veg.some((x) => (ctx.D(x)?.cookMinutes || 0) >= 8) ? ", hardest first, simmering until tender" : " for the last 2–3 minutes"}.` : null,
        hasEggAccent(ctx) ? "Soft-boil 2 eggs for 6½ minutes, cool in cold water, peel and halve for the top." : null,
        `Meanwhile cook the ${ctx.N(ctx.starch)} separately per the package, drain, and divide between bowls. Cooking them apart keeps the broth clear.`,
        `Taste the broth and season until it's slightly saltier than you think; the noodles will mute it. Ladle over the noodles${[...(ctx.main === "egg" ? ["egg"] : []), ...ctx.accent].length ? ` and add the ${ctx.L([...(ctx.main === "egg" ? ["egg"] : []), ...ctx.accent].map(ctx.N))}` : ""}.`,
        finishStep(ctx, { verb: "Top" }),
      ];
    },
  },
  {
    id: "salad",
    vegMethods: ["raw", "roast", "grill", "blanch"],
    name: "Salad",
    minutes: 15,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "base", ids: SALAD_BASE, count: 1 }],
    limits: { veg: 3, aromatics: 1, salty: 1, sweet: 1, spicy: 1, herbs: 2, garnish: 2, cheese: 1, dairy: 0, accent: 1 , creamy: 1 },
    method: "raw",
    nouns: { default: "Salad", korean: "Muchim", thai: "Yum", vietnamese: "Salad", mediterranean: "Salad", japanese: "Salad" },
    steps(ctx) {
      const needsCook = ctx.mainRole === "main-protein" && !["canned tuna", "chickpea", "white bean", "black bean", "crab"].includes(ctx.main);
      const acid = ctx.acid[0] || null;
      const cooked = [...ctx.base, ...ctx.veg].filter((x) => !isRawFriendly(ctx, x));
      const oil = [ctx.finishFat, ctx.cookFat].find((f) => f && f !== "butter") || "vegetable oil";
      return [
        prepStep(ctx, [ctx.main, ...ctx.base, ...ctx.veg, ...ctx.aromatics], "Slice the aromatics paper-thin; a 5-minute soak in the acid tames raw onion or shallot."),
        needsCook
          ? cookMain(ctx, ctx.D(ctx.main)?.methods?.includes("sear") ? "sear" : "pan-fry")
          : ctx.mainRole === "main-veg"
          ? cookMain(ctx, ctx.D(ctx.main)?.methods?.includes("roast") ? "roast" : "sear")
          : null,
        accentPre(ctx),
        hasEggAccent(ctx) ? "Jammy eggs: boil 7 minutes, cool in ice water, peel and halve." : null,
        cooked.length ? `Roast ${ctx.L(cooked.map(ctx.N))} with a little oil and salt at 220°C / 425°F until browned and tender (${cooked.some((x) => ["potato", "sweet potato", "beet", "butternut squash", "carrot"].includes(x)) ? "25–30" : "12–15"} minutes), then cool slightly.` : null,
        `Dressing: whisk 1 part ${acid ? ctx.N(acid) : "any vinegar or citrus you have"} to 3 parts ${ctx.N(oil)} with a good pinch of salt${ctx.creamy.length ? `, a spoon of ${ctx.N(ctx.creamy[0])} for body` : ""}${ctx.salty.length ? ` and a little ${ctx.N(ctx.salty[0])}` : ""}${ctx.sweet.length ? ` and a touch of ${ctx.N(ctx.sweet[0])}` : ""}${ctx.spicy.length ? ` and ${ctx.N(ctx.spicy[0])}` : ""}. Taste it on a leaf, not a spoon.`,
        `Season the greens and vegetables with salt first, then toss with just enough dressing to coat; use your hands so every piece gets some.`,
        `Top with the ${ctx.L([ctx.main, ...ctx.accent].map(ctx.N))}${ctx.cheese.length ? `, crumbled ${ctx.N(ctx.cheese[0])}` : ""}${ctx.herbs.length ? `, torn ${ctx.L(ctx.herbs.map(ctx.N))}` : ""}${ctx.garnish.length || ctx.nuts.length ? ` and ${ctx.L([...ctx.garnish, ...ctx.nuts].map(ctx.N))}` : ""}. Contrast in temperature and crunch is what makes it a meal.`,
      ];
    },
  },
  {
    id: "rice-bowl",
    vegMethods: ["saute", "stir-fry", "raw", "pickle", "roast"],
    name: "Rice Bowl",
    minutes: 25,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "starch", ids: ["rice", "quinoa"] }],
    limits: { veg: 3, aromatics: 2, salty: 2, sweet: 1, spicy: 1, herbs: 1, garnish: 2, cheese: 0, dairy: 0, accent: 1 , creamy: 1 },
    method: "sear",
    nouns: { default: "Rice Bowl", korean: "Deopbap", japanese: "Donburi", chinese: "Rice Bowl", mexican: "Burrito Bowl", indian: "Rice Bowl", vietnamese: "Com Bowl" },
    steps(ctx) {
      return [
        `Cook or reheat the ${ctx.N(ctx.starch)}${ctx.starch === "rice" ? " (rinse until the water runs clear if cooking fresh)" : ""}.`,
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        sauceMix(ctx, { water: false }),
        accentPre(ctx),
        ctx.main === "egg" ? null : cookMain(ctx, ctx.D(ctx.main)?.methods?.includes("sear") ? "sear" : "stir-fry"),
        ctx.main === "egg"
          ? (hasSauce(ctx) ? "Keep the sauce on the side to spoon over the eggs at the table." : null)
          : hasSauce(ctx)
          ? `Lower the heat, add ${ctx.L(ctx.aromatics.map(ctx.N)) || "the sauce"}${ctx.aromatics.length ? " for 30 seconds, then the sauce" : ""}, and let it bubble into a sticky glaze around the ${ctx.N(ctx.main)}.`
          : `Lower the heat${ctx.aromatics.length ? `, add ${ctx.L(ctx.aromatics.map(ctx.N))} for 30 seconds` : ""} and season the ${ctx.N(ctx.main)} well with salt and pepper.`,
        ctx.veg.length
          ? ctx.bibimbap ? `Namul-style vegetables: cook ${ctx.L(ctx.veg.map(ctx.N))} one at a time (a quick sauté or a 30-second blanch), then season each separately with a pinch of salt, a little garlic and a drop of sesame oil. Arrange them in sections around the rice.`
          : [ctx.veg.filter((x) => !isRawFriendly(ctx, x)).length ? `Quickly sauté ${ctx.L(ctx.veg.filter((x) => !isRawFriendly(ctx, x)).map(ctx.N))} with a pinch of salt.` : "", ctx.veg.filter((x) => isRawFriendly(ctx, x)).length ? `Slice ${ctx.L(ctx.veg.filter((x) => isRawFriendly(ctx, x)).map(ctx.N))} thinly and keep raw for crunch${ctx.acid.length ? `, tossed with a little ${ctx.N(ctx.acid[0])} and salt as a quick pickle` : ""}.` : ""].filter(Boolean).join(" ")
          : null,
        ctx.accent.includes("egg") || ctx.main === "egg" ? "Fry an egg with crispy edges and a runny yolk for each bowl. The yolk becomes extra sauce." : null,
        `Build bowls: ${ctx.N(ctx.starch)}, ${ctx.main === "egg" ? "the fried eggs on top" : `the ${ctx.N(ctx.main)}${hasSauce(ctx) ? " and its glaze" : ""}`}, vegetables in neat piles.`,
        ctx.creamy.length ? `Drizzle with ${ctx.N(ctx.creamy[0])}${ctx.spicy.length ? ` stirred with a little ${ctx.N(ctx.spicy[0])}` : ""}${ctx.creamy[0] === "tahini" ? " loosened with water and lemon" : ""}.` : null,
        finishStep(ctx, { verb: "Top" }),
      ];
    },
  },
  {
    id: "egg-dish",
    vegMethods: ["saute", "stir-fry", "pan-fry"],
    name: "Eggs",
    minutes: 15,
    main: { ids: ["egg"] },
    limits: { veg: 2, aromatics: 2, salty: 1, sweet: 0, spicy: 1, herbs: 1, garnish: 1, cheese: 1, dairy: 1, accent: 1 },
    method: "pan-fry",
    serveWith: ["bread", "rice", "tortilla"],
    nouns: { default: "Omelet", korean: "Gyeran-mari", japanese: "Tamagoyaki-style Omelet", italian: "Frittata", spanish: "Tortilla-style Omelet", mexican: "Huevos Revueltos", french: "Omelette", mediterranean: "Shakshuka", indian: "Masala Omelet", chinese: "Egg Stir-Fry" },
    steps(ctx) {
      const tomato = [...ctx.cookAcid, ...ctx.veg].find((x) => ["canned tomato", "tomato", "cherry tomato"].includes(x));
      const shakshuka = tomato && ["mediterranean", "indian", "mexican", "spanish"].includes(ctx.cuisineId);
      const fillings = [...ctx.accent, ...ctx.veg].filter((x) => x !== "egg");
      if (shakshuka) {
        return [
          prepStep(ctx, [...fillings, ...ctx.aromatics]),
          `Soften ${ctx.L(ctx.aromatics.map(ctx.N)) || "the aromatics"} in ${ctx.N(ctx.cookFat)} over medium heat; add ${ctx.L([...ctx.spices, ...ctx.spicy].map(ctx.N)) || "a pinch of salt"} and toast 30 seconds.`,
          `Add the ${ctx.N(tomato)}${fillings.length ? ` and ${ctx.L(fillings.filter((x) => x !== tomato).map(ctx.N))}` : ""}; simmer 8 minutes until thick. Season well, since the eggs need it.`,
          `Make 4 wells, crack an egg into each, salt the eggs, cover and cook on low 5–7 minutes until whites set and yolks are still runny.`,
          ctx.cheese.length ? `Crumble ${ctx.N(ctx.cheese[0])} over the top.` : null,
          finishStep(ctx, { verb: "Finish" }),
        ];
      }
      return [
        prepStep(ctx, [...fillings, ...ctx.aromatics], "Beat 4–5 eggs with a pinch of salt 15 minutes ahead if you can; salted eggs cook up more tender."),
        fillings.length || ctx.aromatics.length
          ? `Cook ${ctx.L([...ctx.aromatics, ...fillings].map(ctx.N))} in ${ctx.N(ctx.cookFat)} over medium heat until soft and any moisture is gone, then spread evenly in the pan.`
          : null,
        ctx.dairy.length ? `Whisk a splash of ${ctx.N(ctx.dairy[0])} into the eggs for a softer curd.` : null,
        `Turn the heat to medium-low (eggs want gentle heat) and pour in the eggs. Stir slowly with a spatula, pulling the set edges to the center, until barely set and still glossy; ${ctx.cuisineId === "korean" || ctx.cuisineId === "japanese" ? "then roll it up in layers into a log and slice." : "then fold."}`,
        ctx.cheese.length ? `Add ${ctx.N(ctx.cheese[0])} just before folding so it melts from residual heat.` : null,
        [...ctx.salty, ...ctx.spicy].length ? `Serve with ${ctx.L([...ctx.salty, ...ctx.spicy].map(ctx.N))} on the side or drizzled over.` : null,
        finishStep(ctx, { verb: "Finish" }),
        ctx.starch ? `Eat with ${ctx.N(ctx.starch)}.` : null,
      ];
    },
  },
  {
    id: "tacos",
    vegMethods: ["raw", "grill", "sear", "saute", "roast"],
    name: "Tacos",
    minutes: 25,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "starch", ids: ["tortilla"] }],
    limits: { veg: 2, aromatics: 2, salty: 1, sweet: 0, spicy: 1, herbs: 1, garnish: 2, cheese: 1, dairy: 1 , creamy: 1 },
    method: "sear",
    nouns: { default: "Tacos", korean: "Korean Tacos", mexican: "Tacos", fusion: "Tacos", japanese: "Tacos", indian: "Kathi-style Wraps" },
    steps(ctx) {
      const onion = ctx.aromatics.find((x) => ["onion", "red onion", "shallot"].includes(x));
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        onion && ctx.acid.length
          ? `Quick pickle: toss thin-sliced ${ctx.N(onion)} with ${ctx.N(ctx.acid[0])} and a pinch of salt and sugar; let it sit while you cook.`
          : null,
        `Season the ${ctx.N(ctx.main)} with salt${ctx.spices.length ? `, ${ctx.L(ctx.spices.map(ctx.N))}` : ""}${ctx.spicy.length ? ` and ${ctx.N(ctx.spicy[0])}` : ""}${ctx.salty.length ? `, plus a splash of ${ctx.N(ctx.salty[0])}` : ""}.`,
        cookMain(ctx, ctx.D(ctx.main)?.methods?.includes("sear") ? "sear" : "pan-fry"),
        ctx.veg.length ? `Char ${ctx.L(ctx.veg.map(ctx.N))} in the same pan until blistered.` : null,
        `Warm the tortillas directly over a gas flame or in a dry pan, 20 seconds a side, then wrap in a towel.`,
        `Chop the ${ctx.N(ctx.main)} and pile into tortillas${ctx.cheese.length ? ` with ${ctx.N(ctx.cheese[0])}` : ""}${[...ctx.dairy, ...ctx.creamy].length ? ` and a spoon of ${ctx.N([...ctx.dairy, ...ctx.creamy][0])}${ctx.creamy.includes("mayonnaise") && ctx.acid.length ? ` (mayo + ${ctx.N(ctx.acid[0])} = instant crema)` : ""}` : ""}.`,
        finishStep(ctx, { verb: "Top" }),
      ];
    },
  },
  {
    id: "curry",
    vegMethods: ["simmer", "braise", "saute"],
    name: "Curry",
    minutes: 35,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "curryBase", ids: CURRY_BASE }],
    limits: { veg: 3, aromatics: 3, salty: 1, sweet: 1, spicy: 1, herbs: 1, garnish: 1, cheese: 0, dairy: 1 },
    method: "simmer",
    serveWith: ["rice", "bread"],
    nouns: { default: "Curry", indian: "Curry", thai: "Curry", japanese: "Kare", korean: "Curry", fusion: "Curry" },
    steps(ctx) {
      const liquid = ctx.curryBase.includes("coconut milk") ? "coconut milk" : ctx.cookAcid.includes("canned tomato") ? "canned tomato" : ctx.stock ? ctx.stock : "water";
      const spices = ctx.curryBase.filter((x) => x !== "coconut milk").concat(ctx.spices);
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        `Heat ${ctx.N(ctx.cookFat)} in a pot over medium heat and cook ${ctx.L(ctx.aromatics.map(ctx.N)) || "the aromatics"} until soft and golden, 5–6 minutes. Patience here = depth later.`,
        `Add ${ctx.L(spices.map(ctx.N)) || "your spices"}${ctx.spicy.length ? ` and ${ctx.N(ctx.spicy[0])}` : ""} and stir for 1 minute. Blooming spices in fat is what makes a curry taste like a curry.`,
        ctx.mainRole === "main-protein" && !["shrimp", "white fish", "tofu", "egg", "chickpea", "lentil"].includes(ctx.main)
          ? `Add the ${ctx.N(ctx.main)} and turn to coat; cook 3–4 minutes until the outside is no longer raw.`
          : null,
        `Pour in ${liquid === "water" ? "2 cups water" : `the ${ctx.N(liquid)}`}${liquid !== "coconut milk" && ctx.curryBase.includes("coconut milk") ? " and coconut milk" : ""}${ctx.salty.length ? ` and ${ctx.N(ctx.salty[0])}` : ""}${ctx.sweet.length ? ` and a little ${ctx.N(ctx.sweet[0])}` : ""}; simmer ${slowSimmer(ctx) || "15 minutes"}${ctx.veg.length ? `, adding ${ctx.L(vegOrder(ctx, ctx.veg).map(ctx.N))} along the way (hardest first)` : ""}.`,
        ["shrimp", "white fish", "tofu", "egg", "chickpea", "lentil"].includes(ctx.main) || ctx.mainRole === "main-veg"
          ? `Add the ${ctx.N(ctx.main)} and simmer until ${ctx.mainRole === "main-veg" ? "tender" : "just cooked"}.`
          : null,
        ctx.dairy.length ? `Stir in a spoon of ${ctx.N(ctx.dairy[0])} off the heat for creaminess.` : null,
        finishStep(ctx),
        ctx.starch ? `Serve with ${ctx.N(ctx.starch)}.` : null,
      ];
    },
  },
  {
    id: "sheet-pan",
    vegMethods: ["roast", "bake"],
    name: "Sheet-Pan Roast",
    minutes: 40,
    main: { roles: MAIN_ROLES, exclude: ["egg", "canned tuna", "lentil", "black bean", "white bean", "fish cake", "clams", "mussels", "crab", "scallops", "squid", "octopus", "ground beef", "ground pork", "ground chicken"] },
    limits: { veg: 3, aromatics: 2, salty: 1, sweet: 1, spicy: 1, herbs: 2, garnish: 1, cheese: 1, dairy: 1 },
    method: "roast",
    oven: true,
    nouns: { default: "Sheet-Pan Roast", italian: "Arrosto", french: "Rôti", mediterranean: "Tray Bake", american: "Sheet-Pan Dinner", indian: "Tandoori-style Tray Bake", korean: "Oven-Roast" },
    steps(ctx) {
      return [
        "Heat the oven to 220°C / 425°F with a sheet pan inside; a preheated pan gives a better sear.",
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], "Cut everything into similar-size pieces so they finish together."),
        `Toss the ${ctx.N(ctx.main)} and ${ctx.L(ctx.veg.map(ctx.N)) || "vegetables"} with ${ctx.N(ctx.cookFat)}, salt${ctx.spices.length ? `, ${ctx.L(ctx.spices.map(ctx.N))}` : ""}${ctx.spicy.length ? ` and ${ctx.N(ctx.spicy[0])}` : ""}${ctx.aromatics.length ? ` and ${ctx.L(ctx.aromatics.map(ctx.N))}` : ""}. Use enough fat to coat everything; dry spots won't brown.`,
        `Spread in one layer with space between pieces (use two pans if needed) and roast ${BONE_IN.includes(ctx.main) ? "35–45" : ctx.isMeat(ctx.main) ? "25–35" : "20–30"} minutes, flipping once, until deeply browned${ctx.isMeat(ctx.main) ? " and cooked through" : ""}.`,
        ctx.salty.length || ctx.sweet.length
          ? `For the last 5 minutes, brush with ${ctx.L([...ctx.salty, ...ctx.sweet].map(ctx.N))} to glaze.`
          : null,
        ctx.cheese.length ? `Shower with ${ctx.N(ctx.cheese[0])} as it comes out.` : null,
        ctx.dairy.length ? `Serve with a cool spoon of ${ctx.N(ctx.dairy[0])}${ctx.acid.length ? ` stirred with a squeeze of ${ctx.N(ctx.acid[0])}` : ""}.` : null,
        finishStep(ctx),
      ];
    },
  },
  {
    id: "seared-pan-sauce",
    vegMethods: ["saute", "sear", "roast", "blanch", "steam"],
    name: "Seared with Pan Sauce",
    minutes: 25,
    main: { ids: SEARABLE },
    limits: { veg: 2, aromatics: 2, salty: 1, sweet: 1, spicy: 0, herbs: 1, garnish: 1, cheese: 0, dairy: 1 },
    method: "sear",
    serveWith: ["potato", "rice", "bread", "pasta", "quinoa"],
    nouns: { default: "with Pan Sauce", french: "with Pan Sauce", italian: "with Butter Sauce", korean: "with Soy-Butter Pan Sauce", japanese: "with Soy-Butter Sauce", fusion: "with Pan Sauce" },
    titleMode: "with",
    steps(ctx) {
      const deglaze = ctx.cookAcid.find((x) => ["white wine", "red wine", "cooking sake", "mirin"].includes(x)) || ctx.stock || null;
      const butter = ctx.finishFat === "butter" || ctx.dairy.includes("butter") ? "butter" : null;
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        ctx.veg.length ? `Start the side first: in a second pan, sauté ${vegCook(ctx, ctx.veg)}.` : null,
        cookMain(ctx, "sear"),
        `Pour off all but a spoonful of fat. Over medium heat, add ${ctx.L(ctx.aromatics.map(ctx.N)) || "a minced aromatic if you have one"} and cook 1 minute.`,
        `Deglaze with ${deglaze ? ctx.N(deglaze) : "a splash of water"}${ctx.salty.length ? ` and ${ctx.D(ctx.salty[0])?.role === "pickle" ? "the" : "a little"} ${ctx.N(ctx.salty[0])}` : ""}, scraping up every browned bit (that's the flavor), and reduce by half.`,
        butter || ctx.dairy.length
          ? `${butter && ctx.dairy.filter((x) => x !== "butter").length ? `Stir in a splash of ${ctx.N(ctx.dairy.filter((x) => x !== "butter")[0])} and let it bubble for a minute. ` : ""}Off the heat, swirl in ${butter ? "a cold knob of butter" : `a spoon of ${ctx.N(ctx.dairy[0])}`} until the sauce turns glossy${ctx.acid.length ? `, then sharpen with ${ctx.N(ctx.acid[0])}` : ""}.`
          : `Let it bubble until syrupy enough to coat a spoon${ctx.acid.length ? `, then sharpen with ${ctx.N(ctx.acid[0])}` : ""}.`,
        `${ctx.isMeat(ctx.main) && !["shrimp", "scallops", "squid"].includes(ctx.main) ? "Slice" : "Plate"} the ${ctx.N(ctx.main)}, spoon the sauce over${ctx.herbs.length ? ` and scatter ${ctx.L(ctx.herbs.map(ctx.N))}` : ""}.`,
        serveStarch(ctx, "Serve with"),
        ctx.garnish.length || ctx.nuts.length ? `Finish with ${ctx.L([...ctx.garnish, ...ctx.nuts].map(ctx.N))} for crunch.` : null,
      ];
    },
  },
  {
    id: "noodles",
    vegMethods: ["stir-fry", "saute", "raw", "blanch"],
    name: "Noodles",
    minutes: 20,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "starch", ids: NOODLES.filter((n) => n !== "pasta") }],
    limits: { veg: 3, aromatics: 2, salty: 2, sweet: 1, spicy: 1, herbs: 1, garnish: 2, cheese: 0, dairy: 0, accent: 1 },
    method: "stir-fry",
    nouns: { default: "Stir-Fried Noodles", korean: "Japchae-style Noodles", japanese: "Yaki Udon-style Noodles", chinese: "Lo Mein-style Noodles", thai: "Pad-style Noodles", vietnamese: "Stir-Fried Noodles" },
    steps(ctx) {
      return [
        `Cook the ${ctx.N(ctx.starch)} until just shy of done, rinse under cold water and toss with a few drops of oil so they don't stick.`,
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        sauceMix(ctx),
        accentPre(ctx),
        ctx.main === "egg" || hasEggAccent(ctx) ? "Scramble the eggs in a hot oiled pan until just set; move to a plate." : null,
        ctx.hasMain && ctx.main !== "egg" ? cookMain(ctx, "stir-fry") : null,
        `Stir-fry ${ctx.L([...ctx.aromatics, ...vegOrder(ctx, ctx.veg)].map(ctx.N)) || "the vegetables"} over high heat until crisp-tender.`,
        `Add the noodles, ${ctx.L([...(ctx.hasMain ? [ctx.main] : []), ...ctx.accent].map((x) => "the " + ctx.N(x)).concat(["the sauce"]))}. Toss with tongs over high heat until the noodles drink up the sauce and start to char in spots, 2–3 minutes.`,
        finishStep(ctx),
      ];
    },
  },
  {
    id: "pancake",
    vegMethods: ["pan-fry", "saute", "stir-fry", "deep-fry"],
    name: "Savory Pancake",
    minutes: 25,
    main: { roles: MAIN_ROLES, exclude: ["egg", "steak", "salmon", "beef short rib", "lamb", "lamb leg", "lamb shoulder", "beef chuck", "chicken drumstick", "whole chicken", "duck", "chicken breast", "chicken wing", "clams", "mussels", "lentil", "chickpea", "black bean", "white bean", "canned tuna"] },
    needs: [{ key: "starch", ids: ["flour"] }],
    limits: { veg: 3, aromatics: 2, salty: 1, sweet: 0, spicy: 1, herbs: 1, garnish: 0, cheese: 1, dairy: 0, accent: 1 },
    method: "pan-fry",
    nouns: { default: "Savory Pancake", korean: "Jeon", japanese: "Okonomiyaki-style Pancake", chinese: "Scallion-style Pancake", indian: "Chilla-style Pancake", american: "Fritters", italian: "Frittelle" },
    steps(ctx) {
      const dip = [...ctx.salty, ...ctx.acid, ...ctx.spicy];
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], "Cut everything small or into thin matchsticks so it cooks through in the batter."),
        `Batter: whisk ⅔ cup flour with ½ cup ice-cold water${ctx.accent.includes("egg") || ctx.main === "egg" ? ", 1 egg" : ""} and a pinch of salt until just combined (lumps are fine; cold water = crispier).`,
        `Fold in the ${ctx.L([ctx.main, ...ctx.accent, ...ctx.veg, ...ctx.aromatics].filter((x) => x !== "egg").map(ctx.N))}; there should be more filling than batter.${ctx.cheese.length ? ` Add ${ctx.N(ctx.cheese[0])} too.` : ""}`,
        `Heat a generous layer of ${ctx.N(ctx.cookFat)} in a skillet over medium-high. Spread the batter thin and cook 3–4 minutes until the edge is lacy and brown; flip, press down, and cook 3 more. Add more oil when you flip, since the oil is what makes it crisp.${["ground beef", "ground pork", "ground chicken", "chicken", "chicken thigh", "pork", "pork shoulder", "pork loin", "shrimp"].includes(ctx.main) ? " Make it no thicker than 1 cm so the meat cooks through (no pink in the center)." : ""}`,
        dip.length
          ? `Dipping sauce: ${ctx.L([...dip.map((id) => ctx.AN(id)), ...(ctx.finishFat ? [`a drop of ${ctx.N(ctx.finishFat)}`] : [])])}. The acid cuts the fried richness.`
          : "Serve with a little soy or vinegar for dipping if you have it.",
        `Cut into wedges and eat immediately while it crackles.${ctx.herbs.length ? ` Scatter ${ctx.L(ctx.herbs.map(ctx.N))} over the top.` : ""}`,
      ];
    },
  },
  {
    id: "toast",
    vegMethods: ["raw", "saute", "pan-fry", "roast", "grill"],
    name: "Loaded Toast",
    minutes: 15,
    main: { roles: MAIN_ROLES },
    needs: [{ key: "starch", ids: ["bread"] }],
    limits: { veg: 2, aromatics: 1, salty: 1, sweet: 1, spicy: 1, herbs: 1, garnish: 1, cheese: 1, dairy: 1, accent: 1 , creamy: 1 },
    method: "pan-fry",
    nouns: { default: "Toast", korean: "Street Toast", french: "Tartine", italian: "Bruschetta", american: "Melt", spanish: "Tosta", mediterranean: "Toast" },
    steps(ctx) {
      return [
        prepStep(ctx, [ctx.main, ...ctx.veg, ...ctx.aromatics], saltMain(ctx)),
        accentPre(ctx),
        ctx.creamy.length ? `Spread a thin layer of ${ctx.N(ctx.creamy[0])} on the bread first; it browns and keeps the toast from going soggy.` : null,
        `Toast thick slices of bread in ${ctx.finishFat === "butter" || ctx.cookFat === "butter" ? "butter" : ctx.N(ctx.cookFat)} in a pan over medium heat until golden on both sides.${ctx.aromatics.includes("garlic") ? " Rub the hot toast with a cut garlic clove." : ""}`,
        !ctx.hasMain ? null : ctx.main === "egg"
          ? `Fry or soft-scramble the eggs${ctx.veg.length ? ` with ${ctx.L(ctx.veg.map(ctx.N))}` : ""} over medium-low heat until just set.`
          : cookMain(ctx, ctx.D(ctx.main)?.methods?.includes("sear") ? "sear" : "pan-fry") || `Warm the ${ctx.N(ctx.main)} in the pan.`,
        `Pile ${ctx.L([...(ctx.hasMain ? [ctx.main] : []), ...(ctx.main !== "egg" ? ctx.veg : []), ...ctx.accent.filter((x) => x !== "egg")].map((x) => "the " + ctx.N(x))) || "everything"} onto the toast${ctx.cheese.length ? `, top with ${ctx.N(ctx.cheese[0])} and broil or cover the pan 1–2 minutes to melt` : ""}.`,
        hasEggAccent(ctx) && ctx.main !== "egg" ? "Top each toast with a fried egg, runny yolk and all." : null,
        [...ctx.salty, ...ctx.spicy, ...ctx.sweet].length ? `Drizzle with ${ctx.L([...ctx.salty, ...ctx.spicy, ...ctx.sweet].map(ctx.N))}.` : null,
        finishStep(ctx, { verb: "Finish" }),
      ];
    },
  },
  {
    id: "fruit-dessert",
    name: "Dessert",
    minutes: 15,
    dessert: true,
    main: { roles: ["fruit"], ids: ["chocolate", "sweet potato"], exclude: ["lemon", "lime"] },
    limits: { veg: 0, aromatics: 0, salty: 0, sweet: 1, spicy: 0, herbs: 1, garnish: 1, cheese: 1, dairy: 1, fruit: 1 },
    method: "pan-fry",
    nouns: { default: "Dessert" },
    steps(ctx) {
      const m = ctx.main;
      const warm = ctx.spices.filter((x) => ["cinnamon", "vanilla", "nutmeg", "star anise", "five spice"].includes(x));
      if (m === "chocolate") {
        return [
          `Melt the chocolate gently in a bowl over barely simmering water (or 20-second microwave bursts), stirring until smooth. Low heat keeps it glossy.`,
          ctx.dairy.length ? `Stir in a splash of warm ${ctx.N(ctx.dairy[0])} to make it a dippable ganache.` : null,
          `Add a pinch of salt; it makes chocolate taste more like chocolate.`,
          `Dip or drizzle over ${ctx.L(ctx.fruit.map(ctx.N)) || "whatever fruit you have"}${ctx.nuts.length ? `, then roll in chopped ${ctx.L(ctx.nuts.map(ctx.N))}` : ""}. Chill 10 minutes to set.`,
        ];
      }
      return [
        `Slice the ${ctx.N(m)}${ctx.fruit.filter((x) => x !== "chocolate").length ? ` and ${ctx.L(ctx.fruit.filter((x) => x !== "chocolate").map(ctx.N))}` : ""} into thick pieces.`,
        ctx.fruit.includes("chocolate") ? "Melt the chocolate gently (short microwave bursts or a bowl over simmering water) to drizzle over at the end." : null,
        `Melt ${ctx.finishFat === "butter" || ctx.dairy.includes("butter") ? "butter" : ctx.N(ctx.cookFat)} in a pan over medium heat, add ${ctx.sweet.length ? ctx.N(ctx.sweet[0]) : "a spoon of sugar"}${warm.length ? ` and ${ctx.L(warm.map(ctx.N))}` : ""}, then the fruit. Cook 3–5 minutes, turning once, until caramelized at the edges and just soft.`,
        `Add a pinch of salt${ctx.acid.length ? ` and a squeeze of ${ctx.N(ctx.acid[0])}` : ""}; salt and acid keep sweet things from tasting flat.`,
        ctx.fruit.includes("chocolate") ? "Drizzle the melted chocolate over the warm fruit." : null,
        `Spoon into bowls${ctx.dairy.filter((x) => x !== "butter").length ? ` over ${ctx.N(ctx.dairy.filter((x) => x !== "butter")[0])}` : ""}${ctx.cheese.length ? ` with ${ctx.N(ctx.cheese[0])}` : ""}${ctx.nuts.length ? `, scatter toasted ${ctx.L(ctx.nuts.map(ctx.N))}` : ""}${ctx.herbs.length ? ` and torn ${ctx.N(ctx.herbs[0])}` : ""}.`,
      ];
    },
  },
];

TEMPLATES.push({
  id: "dumplings",
  vegMethods: ["raw", "saute", "stir-fry", "steam", "pan-fry"],
  name: "Dumplings",
  minutes: 40,
  main: { roles: MAIN_ROLES, ids: ["ground pork", "ground beef", "ground chicken", "shrimp", "tofu", "crab", "mushroom", "shiitake", "cabbage", "napa cabbage"], exclude: ["egg", "steak", "beef short rib", "chicken drumstick", "whole chicken", "beef chuck", "lamb shoulder", "lamb leg", "pork loin", "pork shoulder", "pork belly", "salmon", "clams", "mussels", "potato", "sweet potato", "beet", "butternut squash", "chickpea", "black bean", "white bean", "lentil"] },
  needs: [{ key: "starch", ids: ["dumpling wrappers", "flour"] }],
  limits: { veg: 2, aromatics: 3, salty: 2, sweet: 0, spicy: 1, herbs: 1, garnish: 1, cheese: 0, dairy: 0 },
  method: "pan-fry",
  nouns: { default: "Potstickers", korean: "Mandu", chinese: "Jiaozi Potstickers", japanese: "Gyoza", fusion: "Dumplings" },
  steps(ctx) {
    const watery = ctx.veg.filter((x) => ["napa cabbage", "cabbage", "zucchini", "kimchi"].includes(x));
    const filling = [...(ctx.main === "egg" ? [] : [ctx.main]), ...ctx.veg, ...ctx.aromatics];
    const dip = [...ctx.salty.filter((x) => ["soy sauce"].includes(x)), ...ctx.acid, ...ctx.spicy];
    return [
      `Prep the filling: chop ${ctx.L(filling.filter((x) => !["ground pork", "ground beef", "ground chicken"].includes(x)).map(ctx.N)) || "everything"} very finely.${watery.length ? ` Toss the ${ctx.L(watery.map(ctx.N))} with a pinch of salt, wait 10 minutes, then squeeze out as much water as you can (wet filling = soggy, bursting dumplings).` : ""}`,
      `Mix ${ctx.L(filling.map(ctx.N))}${ctx.salty.length ? ` with ${ctx.L(ctx.salty.map((id) => ctx.AN(id)))}` : " with salt"}${ctx.finishFat ? ` and a little ${ctx.N(ctx.finishFat)}` : ""}; stir in one direction for a minute until sticky so it holds together.`,
      "Test the seasoning like a pro: fry a teaspoon of filling, taste, and adjust salt before you fold all of them.",
      ctx.starch === "flour" ? "No wrappers? Make them: mix 2 cups flour with about ¾ cup just-boiled water and a pinch of salt, knead 5 minutes until smooth, rest 15 minutes covered, then roll into a log, cut into 24 pieces and roll each into a thin 8 cm circle." : null,
      `Fold the ${ctx.starch === "flour" ? "wrappers" : "dumpling wrappers"}: put a heaped teaspoon of filling in the center of each one, wet the edge with water, fold and pinch shut (pleat if you like). Keep them under a towel.`,
      `Potsticker method: heat ${ctx.N(ctx.cookFat)} in a nonstick pan over medium-high, set the dumplings flat side down, and fry 2 minutes until golden. Add ⅓ cup water, cover immediately, and steam 6–7 minutes until the water is gone and the filling is cooked through${["ground pork", "ground chicken"].includes(ctx.main) ? " (71–74°C / 160–165°F)" : ""}. Uncover and fry 1 more minute to re-crisp the bottoms.`,
      dip.length ? `Dipping sauce: ${ctx.L([...dip.map(ctx.N), ...(ctx.finishFat ? [`a drop of ${ctx.N(ctx.finishFat)}`] : [])])}. The acid cuts the fried richness.` : "Serve with soy sauce and a splash of vinegar for dipping.",
      ctx.herbs.length || ctx.garnish.length ? `Scatter ${ctx.L([...ctx.herbs, ...ctx.garnish].map(ctx.N))} over the top and serve crispy side up.` : "Serve crispy side up, straight from the pan.",
    ];
  },
});

export const TEMPLATE_MAP = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));
export { SALAD_BASE, CURRY_BASE, SEARABLE, TOUGH };
