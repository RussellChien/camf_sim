// Ingredient knowledge base for the rule-based engine.
// Taste values (0-3) describe what an ingredient CONTRIBUTES to a dish, using
// Salt Fat Acid Heat fundamentals plus bitter / sweet / umami / chili pungency.
// Keys must match ALL_INGREDIENT_IDS exactly.
import { INGREDIENT_IDS } from "./ingredient-ids.js";

const CATEGORY_OF = {};
for (const [group, ids] of Object.entries(INGREDIENT_IDS)) {
  for (const id of ids) CATEGORY_OF[id] = group;
}

const WEIGHTS = { l: "light", m: "medium", h: "heavy" };
const TASTE_KEYS = ["salt", "fat", "acid", "sweet", "bitter", "umami", "spice"];

// e(role, aliases "a|b", taste "salt fat acid sweet bitter umami spice" as 7 digits,
//   crunch, weight l|m|h, methods "a b", bestHeat, cookMinutes, prep, addAt, note,
//   diet: "vg" = vegan + vegetarian, "v" = vegetarian only, "" = neither)
function e(role, aliases, taste, crunch, weight, methods, bestHeat, cookMinutes, prep, addAt, note, diet) {
  const t = {};
  TASTE_KEYS.forEach((k, i) => { t[k] = Number(taste[i]); });
  return {
    role,
    aliases: aliases ? aliases.split("|") : [],
    taste: t,
    crunch,
    weight: WEIGHTS[weight],
    methods: methods.split(" "),
    bestHeat,
    cookMinutes,
    prep,
    addAt,
    note,
    vegetarian: diet === "v" || diet === "vg",
    vegan: diet === "vg"
  };
}

const RAW = {
  // ---------------- protein ----------------
  "chicken": e("main-protein", "whole chicken|chicken thigh|chicken thighs|chicken legs|chicken drumsticks|dak", "0100010", 0, "m", "saute stir-fry roast grill braise simmer deep-fry pan-fry", "medium", 8, "cut thighs into bite-size pieces and pat dry", "early", "Thighs stay juicy and forgive overcooking; cook to 165F.", ""),
  "chicken breast": e("main-protein", "chicken breasts|boneless chicken breast|chicken tenders|chicken cutlet", "0000010", 0, "l", "saute stir-fry grill poach pan-fry bake sear", "medium", 7, "slice thin or pound to an even thickness", "early", "Lean and dries out fast; pull at 160F and let it rest.", ""),
  "chicken wing": e("main-protein", "chicken wings|wings|wingettes|drumettes", "0200010", 1, "h", "roast deep-fry grill bake braise broil", "high", 25, "pat very dry and season ahead", "early", "Dry skin is the key to crisp; a pinch of baking powder helps.", ""),
  "ground chicken": e("main-protein", "minced chicken|chicken mince", "0100010", 0, "m", "saute stir-fry pan-fry", "medium", 6, "break up in the pan as it cooks", "early", "Mild; lean on aromatics and a salty sauce for depth.", ""),
  "duck": e("main-protein", "duck breast|duck breasts|duck legs|ori", "0300020", 1, "h", "sear roast braise confit grill", "medium", 15, "score the skin and season well", "early", "Start skin-side down in a cold pan to render the fat slowly.", ""),
  "beef": e("main-protein", "beef chuck|stew beef|beef strips|sirloin|sogogi|bulgogi beef", "0200020", 0, "h", "stir-fry sear braise simmer grill roast", "high", 8, "slice thin across the grain", "early", "Stir-fry hot and fast in small batches so it sears, not steams.", ""),
  "ground beef": e("main-protein", "minced beef|beef mince|hamburger meat|ground chuck", "0200020", 0, "h", "saute pan-fry simmer braise grill", "medium", 8, "break up and brown well", "early", "Let it brown undisturbed before stirring for real flavor.", ""),
  "beef short rib": e("main-protein", "short ribs|short rib|galbi|kalbi|flanken ribs|la galbi", "0300020", 0, "h", "braise grill sear broil simmer", "high", 12, "use thin flanken cut; marinate 30 min if possible", "early", "Thin galbi cut grills in ~12 min; thick ribs need a ~90 min braise.", ""),
  "steak": e("main-protein", "ribeye|strip steak|flank steak|skirt steak|sirloin steak|beef steak", "0200020", 0, "h", "sear grill broil pan-fry", "high", 10, "pat dry, salt well, and let it lose its chill", "early", "Rest 5 minutes after searing, then slice against the grain.", ""),
  "pork": e("main-protein", "pork shoulder|pork loin|pork chop|pork chops|pork tenderloin|dwaeji gogi", "0100010", 0, "m", "stir-fry saute braise roast grill sear simmer", "medium", 8, "slice thin or cut into bite-size pieces", "early", "Shoulder suits braises; loin and chops want a quick sear.", ""),
  "pork belly": e("main-protein", "samgyeopsal|pork belly slices|side pork", "0300010", 1, "h", "pan-fry roast braise grill sear simmer", "medium", 8, "slice about 1 cm thick", "early", "Render slowly until golden; save the fat for cooking vegetables.", ""),
  "ground pork": e("main-protein", "minced pork|pork mince", "0200010", 0, "m", "stir-fry saute pan-fry simmer steam", "medium", 6, "break up in the pan as it cooks", "early", "Richer than chicken; a great base for dumplings and mapo-style sauces.", ""),
  "bacon": e("main-protein", "bacon strips|lardons|pancetta|streaky bacon|smoked bacon", "3300020", 2, "h", "pan-fry bake roast saute", "medium", 7, "cut into lardons", "early", "Start in a cold pan; render the fat and cook vegetables in it.", ""),
  "ham": e("main-protein", "deli ham|smoked ham|ham steak|prosciutto|cooked ham", "3100020", 0, "m", "saute pan-fry bake raw simmer", "medium", 4, "dice or slice", "middle", "Already cooked and salty; season the dish after adding it.", ""),
  "sausage": e("main-protein", "sausages|italian sausage|bratwurst|chorizo|kielbasa|hot dog", "2200011", 0, "h", "pan-fry grill roast saute simmer", "medium", 10, "slice into coins or squeeze from the casing", "early", "Brown well; its seasoned fat flavors the whole dish.", ""),
  "spam": e("main-protein", "luncheon meat|canned luncheon meat", "3200020", 1, "h", "pan-fry sear saute braise", "medium", 5, "slice or cube", "middle", "Sear until crusty; loves kimchi, eggs and rice.", ""),
  "lamb": e("main-protein", "lamb chops|lamb shoulder|ground lamb|leg of lamb|lamb leg|minced lamb", "0200020", 0, "h", "grill sear roast braise stir-fry", "high", 10, "trim excess fat; cut into pieces or cook chops whole", "early", "Loves cumin, garlic, mint and yogurt.", ""),
  "shrimp": e("main-protein", "prawns|prawn|shrimps|saeu|jumbo shrimp", "0001010", 0, "l", "saute stir-fry grill poach deep-fry steam broil", "high", 3, "peel, devein and pat dry", "late", "Cooks in 2-3 minutes; pull when just pink and curled into a C.", ""),
  "salmon": e("main-protein", "salmon fillet|salmon fillets|yeoneo|salmon steak", "0200010", 0, "m", "sear roast bake grill poach raw broil", "medium", 8, "pat dry and season the skin side", "middle", "Cook skin-side down most of the way for crisp skin.", ""),
  "white fish": e("main-protein", "cod|tilapia|halibut|sea bass|pollock|haddock", "0000010", 0, "l", "pan-fry bake steam poach deep-fry", "medium", 6, "pat dry and season", "middle", "Delicate; flip once and handle gently.", ""),
  "canned tuna": e("main-protein", "tuna|tinned tuna|tuna can|chamchi|tuna in oil", "1100020", 0, "m", "raw saute simmer bake", "low", 0, "drain and flake", "late", "Already cooked; fold in at the end so it does not dry out.", ""),
  "squid": e("main-protein", "calamari|squid rings|ojingeo|squid tubes", "0000010", 0, "l", "stir-fry grill deep-fry saute braise", "high", 2, "score and cut into rings or strips", "late", "Cook under 2 minutes or over 30; anything between is rubbery.", ""),
  "octopus": e("main-protein", "baby octopus|nakji|jjukkumi|tako", "0000010", 0, "l", "grill stir-fry braise simmer", "high", 4, "use pre-cooked, or blanch baby octopus first", "late", "Baby octopus stir-fries fast; large octopus needs a long simmer first.", ""),
  "clams": e("main-protein", "clam|littleneck clams|manila clams|jogae|vongole", "1000020", 0, "l", "steam simmer saute", "high", 5, "scrub and soak in salted water to purge sand", "middle", "Cover and cook until they open; discard any that stay shut.", ""),
  "mussels": e("main-protein", "mussel|blue mussels|honghap", "1000020", 0, "l", "steam simmer", "high", 5, "scrub and pull off the beards", "middle", "Steam with wine and aromatics; the released liquor is your sauce.", ""),
  "crab": e("main-protein", "crab meat|crabmeat|imitation crab|crab sticks|lump crab|kani", "1001010", 0, "l", "raw saute steam simmer bake", "low", 2, "pick through for bits of shell", "late", "Sweet and delicate; warm it through gently rather than cooking hard.", ""),
  "scallops": e("main-protein", "scallop|sea scallops|bay scallops|garibi", "0001010", 0, "l", "sear grill poach raw", "high", 3, "remove the side muscle and pat very dry", "late", "Sear in a very hot pan, undisturbed, about 90 seconds per side.", ""),
  "anchovy": e("sauce", "anchovies|anchovy fillets|myeolchi|dried anchovies|anchovy paste", "3100030", 0, "l", "raw saute confit stir-fry", "low", 1, "mince or mash into the oil", "early", "Melts into warm oil and leaves deep savoriness, not fishiness.", ""),
  "fish cake": e("main-protein", "fish cakes|eomuk|odeng|kamaboko|fish balls", "2001010", 0, "m", "stir-fry simmer braise pan-fry", "medium", 4, "slice into strips or bite-size pieces", "middle", "Already cooked; it soaks up broth and spicy sauces.", ""),
  "egg": e("main-protein", "eggs|large egg|egg yolk|egg yolks|gyeran|egg whites", "0200010", 0, "m", "pan-fry poach steam bake simmer saute", "medium", 3, "crack into a bowl first", "late", "Low heat for tender scrambles; high heat for crisp-edged fried eggs.", "v"),
  "tofu": e("main-protein", "firm tofu|soft tofu|silken tofu|bean curd|dubu|extra firm tofu", "0100000", 0, "l", "pan-fry stir-fry braise simmer deep-fry steam raw", "medium", 8, "press dry and cut into cubes", "middle", "Press out water before frying so it browns instead of steaming.", "vg"),
  "chickpea": e("main-protein", "chickpeas|garbanzo beans|garbanzo|chana", "0000000", 0, "m", "simmer roast saute mash braise", "medium", 10, "drain and rinse canned chickpeas", "middle", "Roast dry until crisp, or simmer so they soak up sauce.", "vg"),
  "black bean": e("main-protein", "black beans|turtle beans|frijoles negros", "0000010", 0, "m", "simmer mash saute braise", "medium", 8, "drain and rinse", "middle", "Mash a few into the pot to thicken the sauce.", "vg"),
  "lentil": e("main-protein", "lentils|red lentils|green lentils|brown lentils|dal|masoor", "0000000", 0, "m", "simmer braise", "medium", 20, "rinse and pick over", "early", "Red lentils collapse in ~15 min; green and brown hold shape at ~25.", "vg"),
  "white bean": e("main-protein", "white beans|cannellini|cannellini beans|navy beans|great northern beans|butter beans", "0000000", 0, "m", "simmer braise mash saute bake", "medium", 8, "drain and rinse", "middle", "Simmer with garlic and olive oil until creamy; finish with lemon.", "vg"),

  // ---------------- vegetable ----------------
  "onion": e("aromatic", "onions|yellow onion|white onion|brown onion|yangpa", "0001000", 1, "l", "saute stir-fry roast grill raw braise pickle deep-fry", "medium", 6, "halve and thinly slice or dice", "early", "Cook low and slow for sweetness, or hot and fast for char.", "vg"),
  "red onion": e("aromatic", "red onions|purple onion|purple onions", "0001001", 2, "l", "raw pickle grill roast saute", "medium", 4, "slice thin; soak in cold water to tame the bite", "late", "Quick-pickle in vinegar and salt for 10 min for a bright topping.", "vg"),
  "scallion": e("aromatic", "scallions|green onion|green onions|spring onion|spring onions|jjokpa", "0000001", 1, "l", "raw stir-fry grill saute", "high", 1, "slice whites and greens separately", "finish", "Cook the whites with aromatics; scatter the raw greens at the end.", "vg"),
  "shallot": e("aromatic", "shallots|eschalot|french shallot", "0001000", 0, "l", "saute raw confit roast deep-fry pickle", "medium", 3, "mince finely", "early", "Gentler than onion; ideal raw in vinaigrettes or melted into pan sauces.", "vg"),
  "leek": e("aromatic", "leeks|baby leek|baby leeks", "0001000", 0, "l", "saute braise roast grill simmer", "medium", 8, "halve, rinse out grit, and slice thin", "early", "Sweat gently in butter; grit hides between the layers, so rinse well.", "vg"),
  "carrot": e("veg", "carrots|baby carrots|danggeun", "0001000", 2, "l", "raw roast saute stir-fry simmer braise steam pickle", "medium", 6, "peel and cut into coins or matchsticks", "early", "Roast hot for caramel sweetness; shred raw for crunch in salads.", "vg"),
  "celery": e("veg", "celery stalks|celery stalk|celery ribs|celery sticks", "0000100", 3, "l", "raw saute braise simmer stir-fry", "medium", 5, "slice thin on a bias", "early", "Adds savory backbone to stews; raw, it brings crisp freshness.", "vg"),
  "potato": e("main-veg", "potatoes|russet potatoes|yukon gold|baby potatoes|gamja|new potatoes", "0000000", 0, "h", "roast mash deep-fry pan-fry simmer bake braise steam", "medium", 20, "cut into even chunks", "early", "Salt the cooking water well; potatoes take seasoning from within.", "vg"),
  "sweet potato": e("main-veg", "sweet potatoes|yam|yams|goguma", "0002000", 0, "h", "roast bake mash steam deep-fry simmer", "high", 20, "peel and cut into wedges or cubes", "early", "Roast hot so the sugars caramelize; pair with chili and lime.", "vg"),
  "cabbage": e("main-veg", "green cabbage|red cabbage|savoy cabbage|cabbages|yangbaechu", "0001000", 3, "l", "raw stir-fry saute roast braise pickle steam", "high", 6, "core and slice into ribbons", "middle", "Char wedges hard for sweetness, or shred raw for slaw.", "vg"),
  "napa cabbage": e("veg", "napa|chinese cabbage|baechu|wombok|nappa cabbage", "0001000", 2, "l", "raw stir-fry simmer braise pickle steam", "medium", 4, "slice stems and leaves separately", "middle", "Stems need a head start; the leaves wilt in seconds.", "vg"),
  "spinach": e("veg", "baby spinach|spinach leaves|sigeumchi", "0000100", 0, "l", "raw saute blanch steam simmer", "medium", 2, "rinse well and drain", "late", "Wilts to a fraction; squeeze dry after blanching and season with sesame.", "vg"),
  "kale": e("veg", "lacinato kale|tuscan kale|curly kale|cavolo nero", "0000200", 2, "l", "raw saute roast braise simmer bake", "medium", 5, "strip leaves from stems and chop", "middle", "Massage raw with salt and acid to tenderize it.", "vg"),
  "lettuce": e("veg", "romaine|iceberg|butter lettuce|lettuce leaves|sangchu|little gem", "0000000", 2, "l", "raw grill", "none", 0, "wash, dry well, and tear", "finish", "Dry leaves well so dressing clings; use whole leaves as wraps.", "vg"),
  "arugula": e("veg", "rocket|baby arugula|roquette", "0000201", 1, "l", "raw", "none", 0, "wash and dry", "finish", "Peppery bite cuts rich dishes; toss in at the very end.", "vg"),
  "bok choy": e("veg", "baby bok choy|pak choi|bok choi|pak choy|cheongyeongchae", "0000100", 2, "l", "stir-fry steam blanch braise grill saute", "high", 3, "halve or quarter and rinse grit from the base", "middle", "Stir-fry with garlic until the stems are crisp-tender.", "vg"),
  "broccoli": e("main-veg", "broccoli florets|broccolini|tenderstem broccoli|broccoli crowns", "0000100", 2, "l", "roast stir-fry steam blanch saute", "high", 6, "cut into florets; peel and slice the stems", "middle", "Roast hot until the edges char; finish with lemon and chili.", "vg"),
  "cauliflower": e("main-veg", "cauliflower florets|cauli|cauliflower rice", "0000000", 1, "m", "roast steam mash stir-fry deep-fry simmer", "high", 15, "cut into florets", "early", "Roast hot until deeply browned; it turns nutty and sweet.", "vg"),
  "zucchini": e("main-veg", "courgette|courgettes|zucchinis|summer squash|hobak|aehobak", "0000000", 1, "l", "saute grill roast stir-fry raw pan-fry", "high", 5, "cut into half-moons", "middle", "Salt it and cook hot and fast; crowded zucchini goes watery.", "vg"),
  "eggplant": e("main-veg", "aubergine|aubergines|eggplants|japanese eggplant|gaji|brinjal", "0000100", 0, "m", "roast grill stir-fry braise deep-fry saute steam", "high", 10, "cut into chunks or batons", "early", "Thirsty for oil; roast or steam first so it turns creamy, not greasy.", "vg"),
  "bell pepper": e("veg", "bell peppers|red bell pepper|green bell pepper|capsicum|sweet pepper|red pepper", "0001000", 2, "l", "raw stir-fry roast grill saute", "high", 5, "seed and slice into strips", "middle", "Char under the broiler and peel for silky, smoky strips.", "vg"),
  "jalapeno": e("aromatic", "jalapenos|jalapeño|jalapeños|serrano|serrano pepper", "0000002", 1, "l", "raw grill roast saute pickle stir-fry", "medium", 2, "seed for less heat and mince", "early", "Heat lives in the seeds and ribs; remove them for a milder dish.", "vg"),
  "chili pepper": e("aromatic", "chili|chilies|chillies|thai chili|red chili|cheongyang gochu", "0000003", 1, "l", "raw stir-fry saute pickle", "medium", 1, "slice thin", "early", "Bloom in oil early for rounded heat; add raw at the end for sharp heat.", "vg"),
  "tomato": e("veg", "tomatoes|roma tomato|roma tomatoes|beefsteak tomato|heirloom tomato|vine tomatoes", "0021010", 0, "l", "raw roast simmer saute grill braise", "medium", 8, "core and dice", "middle", "Salt raw tomatoes 10 minutes ahead to concentrate their flavor.", "vg"),
  "cherry tomato": e("veg", "cherry tomatoes|grape tomatoes|grape tomato|baby tomatoes", "0012010", 1, "l", "raw roast saute grill", "high", 5, "halve", "late", "Blister in a hot pan until they burst into a quick sauce.", "vg"),
  "cucumber": e("veg", "cucumbers|english cucumber|persian cucumber|kirby cucumber|korean cucumber", "0000000", 3, "l", "raw pickle", "none", 0, "slice, or smash and salt", "finish", "Smash, salt and drain 10 minutes so dressings soak in.", "vg"),
  "mushroom": e("main-veg", "mushrooms|button mushrooms|cremini|portobello|oyster mushroom|beoseot", "0000020", 0, "m", "saute roast grill stir-fry braise simmer", "high", 7, "wipe clean and slice", "early", "Don't crowd the pan, and salt only after they brown.", "vg"),
  "shiitake": e("main-veg", "shiitake mushrooms|shiitakes|dried shiitake|pyogo|shitake", "0000030", 0, "m", "saute stir-fry simmer braise roast grill", "high", 6, "remove tough stems and slice the caps", "early", "Soak dried ones in warm water; the liquid is a free umami broth.", "vg"),
  "enoki": e("veg", "enoki mushrooms|enokitake|golden needle mushroom|paengi beoseot", "0000010", 1, "l", "simmer stir-fry pan-fry steam", "medium", 2, "trim the root base and pull apart", "late", "Needs only a minute or two; great in hot pots and soups.", "vg"),
  "corn": e("veg", "sweet corn|corn kernels|corn on the cob|frozen corn|oksusu", "0002000", 1, "l", "grill roast saute simmer steam", "high", 4, "cut the kernels off the cob", "middle", "Char in a dry pan until spotted; pairs with lime, chili and butter.", "vg"),
  "peas": e("veg", "green peas|frozen peas|garden peas|snow peas|sugar snap peas|snap peas", "0001000", 1, "l", "blanch saute simmer steam stir-fry", "medium", 2, "use straight from frozen", "late", "Add at the end; they need only a minute or two to heat.", "vg"),
  "green beans": e("veg", "string beans|haricots verts|french beans|snap beans|green bean", "0000000", 2, "l", "blanch saute stir-fry roast steam", "high", 5, "trim the ends", "middle", "Blanch, then sear hot with garlic for crisp-tender beans.", "vg"),
  "asparagus": e("veg", "asparagus spears|green asparagus|white asparagus", "0000100", 2, "l", "roast grill blanch saute steam", "high", 5, "snap off the woody ends", "middle", "Roast or grill hot and fast; lemon and a salty cheese are classic.", "vg"),
  "avocado": e("veg", "avocados|hass avocado|haas avocado|ripe avocado", "0300000", 0, "m", "raw grill", "none", 0, "halve, pit and slice", "finish", "Salt it and add lime right away to keep it bright.", "vg"),
  "radish": e("veg", "radishes|red radish|red radishes|french breakfast radish", "0000101", 3, "l", "raw pickle roast", "none", 0, "trim and slice thin", "finish", "Thin raw slices bring peppery crunch to rich bowls.", "vg"),
  "daikon": e("veg", "mu|moo|korean radish|white radish|mooli|daikon radish", "0000000", 3, "l", "raw simmer braise pickle", "medium", 15, "peel and cut into thick slices or matchsticks", "early", "Simmered daikon turns sweet and soaks up broth.", "vg"),
  "bean sprouts": e("veg", "mung bean sprouts|soybean sprouts|kongnamul|sukju|bean sprout", "0000000", 3, "l", "blanch stir-fry raw simmer", "high", 2, "rinse and drain", "late", "Cook briefly to keep the crunch; dress with sesame oil and salt.", "vg"),
  "beet": e("main-veg", "beets|beetroot|beetroots|golden beets", "0002000", 1, "m", "roast steam pickle raw", "medium", 30, "scrub; roast whole or grate raw", "early", "Roast whole in foil then peel, or grate raw into salads for speed.", "vg"),
  "butternut squash": e("main-veg", "butternut|winter squash|squash|kabocha|pumpkin|danhobak", "0002000", 0, "m", "roast simmer mash bake steam", "high", 25, "peel, seed and cube", "early", "Roast hot until caramelized; sage, butter and chili love it.", "vg"),
  "brussels sprouts": e("main-veg", "brussel sprouts|brussels sprout|brussel sprout", "0000200", 1, "l", "roast pan-fry saute deep-fry raw", "high", 15, "trim and halve", "early", "Roast cut-side down hard; finish with acid and something sweet.", "vg"),
  "fennel": e("veg", "fennel bulb|florence fennel|finocchio", "0001000", 3, "l", "raw roast braise grill saute", "medium", 10, "trim and slice thin", "middle", "Shave raw for salads, or roast until soft and sweet.", "vg"),
  "seaweed": e("garnish", "nori|gim|kim|laver|wakame|kelp", "1000020", 1, "l", "raw toast simmer", "none", 0, "crumble or cut into strips; rehydrate wakame", "finish", "Crumble roasted gim over rice; soak wakame 10 minutes for soups.", "vg"),

  // ---------------- aromatic ----------------
  "garlic": e("aromatic", "garlic clove|garlic cloves|minced garlic|maneul|garlic bulb", "0000011", 0, "l", "saute roast raw confit stir-fry", "medium", 2, "thinly slice or mince", "early", "Burns fast; add after onions soften.", "vg"),
  "ginger": e("aromatic", "fresh ginger|ginger root|grated ginger|saenggang", "0000001", 0, "l", "saute stir-fry raw simmer braise", "medium", 1, "peel with a spoon, then grate or julienne", "early", "Grate for sauces and marinades; julienne for stir-fries and broths.", "vg"),
  "lemongrass": e("aromatic", "lemon grass|lemongrass stalk|lemongrass stalks|takrai", "0010000", 0, "l", "simmer stir-fry braise saute", "medium", 5, "trim, bruise and slice the tender core thin", "early", "Simmer bruised stalks whole, or mince the tender core for pastes.", "vg"),

  // ---------------- herb ----------------
  "basil": e("herb", "fresh basil|thai basil|sweet basil|basil leaves", "0000000", 0, "l", "raw", "none", 0, "tear leaves just before using", "finish", "Add off the heat; heat turns it black and dulls it.", "vg"),
  "cilantro": e("herb", "coriander leaves|fresh coriander|coriander|cilantro leaves|gosu", "0000000", 0, "l", "raw", "none", 0, "chop leaves and tender stems", "finish", "The stems are tender and flavorful; chop them in too.", "vg"),
  "parsley": e("herb", "flat-leaf parsley|italian parsley|curly parsley|fresh parsley", "0000000", 0, "l", "raw", "none", 0, "chop leaves and tender stems", "finish", "Brightens heavy dishes; use a lot, stems and all.", "vg"),
  "mint": e("herb", "fresh mint|mint leaves|spearmint", "0000000", 0, "l", "raw", "none", 0, "tear or slice leaves", "finish", "Pairs with lamb, peas, yogurt and chili; tear at the last second.", "vg"),
  "dill": e("herb", "fresh dill|dill weed|dill fronds", "0000000", 0, "l", "raw", "none", 0, "chop the fronds", "finish", "A natural partner for salmon, cucumber, yogurt and potatoes.", "vg"),
  "thyme": e("herb", "fresh thyme|dried thyme|thyme sprigs", "0000000", 0, "l", "roast braise simmer saute", "medium", 0, "strip leaves or add whole sprigs", "early", "Woody herb; add early so it can infuse braises and roasts.", "vg"),
  "rosemary": e("herb", "fresh rosemary|rosemary sprigs|dried rosemary", "0000100", 0, "l", "roast braise grill confit", "medium", 0, "strip and finely chop the needles", "early", "Potent; a little goes far. Strong with lamb, potatoes and white beans.", "vg"),
  "sage": e("herb", "fresh sage|sage leaves", "0000100", 1, "l", "saute roast pan-fry", "medium", 2, "pick the leaves", "middle", "Fry leaves in butter until crisp for an instant brown-butter sauce.", "vg"),
  "oregano": e("herb", "dried oregano|fresh oregano|mexican oregano", "0000100", 0, "l", "raw simmer roast grill", "medium", 0, "crumble dried or chop fresh", "early", "Dried is stronger than fresh; crumble it in early.", "vg"),
  "chives": e("herb", "chive|fresh chives|garlic chives|buchu", "0000000", 0, "l", "raw stir-fry", "none", 0, "snip into short lengths", "finish", "Snip over eggs, potatoes and creamy dishes right before serving.", "vg"),
  "perilla leaf": e("herb", "perilla leaves|perilla|kkaennip|sesame leaves|shiso|ggaennip", "0000100", 0, "l", "raw pickle pan-fry", "none", 0, "stack, roll and slice into ribbons", "finish", "Minty-anise Korean herb; wrap grilled meat or slice into ribbons.", "vg"),
  "bay leaf": e("herb", "bay leaves|dried bay leaf|bay laurel", "0000100", 0, "l", "simmer braise", "medium", 0, "add whole", "early", "Simmer whole, then fish it out before serving.", "vg"),
  "tarragon": e("herb", "fresh tarragon|french tarragon|estragon", "0000000", 0, "l", "raw saute", "none", 0, "chop the leaves", "late", "Anise-like; perfect with chicken, eggs and creamy sauces.", "vg"),

  // ---------------- spice ----------------
  "black pepper": e("spice", "ground black pepper|black peppercorns|cracked pepper|peppercorns|cracked black pepper", "0000001", 0, "l", "raw toast", "none", 0, "grind fresh", "finish", "Grind fresh at the end; pre-ground loses its aroma fast.", "vg"),
  "red pepper flakes": e("spice", "chili flakes|crushed red pepper|pepper flakes|chilli flakes|red chili flakes", "0000002", 0, "l", "saute raw", "medium", 0, "use a pinch", "early", "Bloom in warm oil to spread the heat evenly.", "vg"),
  "gochugaru": e("spice", "korean chili flakes|korean red pepper flakes|korean chili powder|gochu garu", "0000002", 0, "l", "saute simmer raw", "medium", 0, "measure by the spoonful", "early", "Fruity, mild-to-medium heat; the backbone of kimchi and stews.", "vg"),
  "cumin": e("spice", "ground cumin|cumin seed|cumin seeds|jeera", "0000100", 0, "l", "toast saute roast", "medium", 1, "toast whole seeds or bloom ground in oil", "early", "Toast until fragrant; an earthy partner for lamb, beans and carrots.", "vg"),
  "coriander seed": e("spice", "ground coriander|coriander seeds|dhania", "0000000", 0, "l", "toast saute roast", "medium", 1, "toast and crush", "early", "Warm and citrusy; toast and crush for curries and rubs.", "vg"),
  "paprika": e("spice", "sweet paprika|hungarian paprika|ground paprika", "0001000", 0, "l", "saute simmer roast", "medium", 0, "bloom briefly in fat", "early", "Scorches easily; add off high heat and stir constantly.", "vg"),
  "smoked paprika": e("spice", "pimenton|pimentón|smoked spanish paprika|hot smoked paprika", "0000001", 0, "l", "saute simmer roast", "medium", 0, "bloom briefly in fat", "early", "Smoky depth for beans, eggs, potatoes and chorizo-style dishes.", "vg"),
  "chili powder": e("spice", "chile powder|ancho powder|chili seasoning|ancho chili powder", "0000002", 0, "l", "saute simmer roast", "medium", 0, "bloom briefly in fat", "early", "American-style blend with cumin and oregano; built for chili and tacos.", "vg"),
  "curry powder": e("spice", "madras curry powder|japanese curry powder|curry spice|curry", "0000101", 0, "l", "saute simmer roast", "medium", 1, "bloom in oil for a minute", "early", "Cook it in oil for a minute so it tastes toasted, not raw.", "vg"),
  "garam masala": e("spice", "garam massala|garam-masala", "0000001", 0, "l", "simmer saute", "medium", 0, "measure and stir in", "late", "Warm finishing blend; stir in near the end to keep it aromatic.", "vg"),
  "turmeric": e("spice", "ground turmeric|haldi|turmeric powder|fresh turmeric", "0000100", 0, "l", "saute simmer", "medium", 0, "bloom in fat", "early", "Earthy and stains everything; a little goes far.", "vg"),
  "cinnamon": e("spice", "ground cinnamon|cinnamon stick|cinnamon sticks|cassia", "0001000", 0, "l", "simmer bake braise", "medium", 0, "add a stick or a pinch", "early", "A stick in a braise adds warmth without dessert sweetness.", "vg"),
  "star anise": e("spice", "star aniseed|whole star anise|star anise pods", "0001000", 0, "l", "simmer braise", "low", 0, "add whole pods", "early", "Use one or two pods; it dominates braises and broths quickly.", "vg"),
  "five spice": e("spice", "chinese five spice|five spice powder|five-spice|five-spice powder", "0001001", 0, "l", "roast braise stir-fry", "medium", 0, "use sparingly", "early", "Pairs with pork, duck and honey; a little is plenty.", "vg"),
  "sichuan peppercorn": e("spice", "szechuan peppercorn|sichuan pepper|sichuan peppercorns|szechuan pepper|huajiao", "0000002", 0, "l", "toast stir-fry", "medium", 1, "toast and grind", "early", "Toast before grinding; it numbs the tongue as much as it heats.", "vg"),
  "nutmeg": e("spice", "ground nutmeg|whole nutmeg", "0000000", 0, "l", "simmer bake", "low", 0, "grate a little", "late", "Grate a whisper into cream sauces, spinach and squash.", "vg"),
  "cayenne": e("spice", "cayenne pepper|ground cayenne|red pepper powder", "0000003", 0, "l", "saute simmer roast raw", "medium", 0, "add a pinch at a time", "early", "Pure heat with little flavor; build it up slowly.", "vg"),
  "fennel seed": e("spice", "fennel seeds|ground fennel|saunf", "0001000", 0, "l", "toast saute roast", "medium", 1, "toast and lightly crush", "early", "Toasted fennel seed tastes like Italian sausage; great with pork.", "vg"),
  "sesame seeds": e("garnish", "toasted sesame seeds|sesame seed|white sesame|black sesame|kkae", "0100000", 2, "l", "toast raw", "low", 0, "toast in a dry pan", "finish", "Toast until golden; crush lightly to release their oil.", "vg"),
  "vanilla": e("spice", "vanilla extract|vanilla bean|vanilla pod|vanilla essence", "0001000", 0, "l", "bake simmer raw", "low", 0, "add a splash", "late", "Rounds out fruit and chocolate; add it off the heat.", "vg"),

  // ---------------- dairy ----------------
  "butter": e("fat", "unsalted butter|salted butter|ghee|beoteo", "0300000", 0, "h", "saute pan-fry bake sear roast", "medium", 0, "cut into cubes", "middle", "Brown it for nutty depth, or swirl in cold at the end to gloss a sauce.", "v"),
  "milk": e("dairy", "whole milk|2% milk|skim milk|uyu", "0101000", 0, "m", "simmer bake poach", "low", 0, "warm before adding to a hot pan", "middle", "Keep below a boil to prevent scorching and curdling.", "v"),
  "heavy cream": e("dairy", "cream|heavy whipping cream|double cream|whipping cream", "0301000", 0, "h", "simmer bake", "medium", 3, "use straight from the fridge", "late", "Reduces into a sauce on its own; a squeeze of acid brightens it.", "v"),
  "sour cream": e("dairy", "soured cream|creme fraiche|crème fraîche", "0220000", 0, "h", "raw", "none", 0, "dollop", "finish", "Add off the heat or it can split; it tames chili heat.", "v"),
  "yogurt": e("dairy", "greek yogurt|plain yogurt|yoghurt|natural yogurt|labneh", "0120000", 0, "m", "raw", "none", 0, "stir until smooth", "finish", "Cooling counterpoint to spice; temper before adding to hot sauces.", "v"),
  "parmesan": e("cheese", "parmigiano|parmigiano-reggiano|parmesan cheese|grana padano|pecorino|pecorino romano", "3200030", 0, "m", "raw bake", "none", 0, "finely grate", "finish", "Grate over at the end; rinds add savoriness to simmering soups.", ""),
  "mozzarella": e("cheese", "fresh mozzarella|shredded mozzarella|buffalo mozzarella|burrata|bocconcini", "1200000", 0, "h", "raw bake broil", "medium", 0, "tear or shred", "late", "Fresh is for raw dishes; low-moisture shreds melt and stretch best.", "v"),
  "cheddar": e("cheese", "cheddar cheese|sharp cheddar|shredded cheese|american cheese|colby", "2200010", 0, "h", "raw bake broil", "medium", 0, "shred", "late", "Sharp cheddar adds tang; melt gently so it doesn't turn greasy.", "v"),
  "feta": e("cheese", "feta cheese|crumbled feta", "3210000", 0, "m", "raw bake", "none", 0, "crumble", "finish", "Salty and tangy; season the rest of the dish lightly.", "v"),
  "goat cheese": e("cheese", "chevre|chèvre|goats cheese|soft goat cheese", "1220000", 0, "m", "raw bake", "none", 0, "crumble", "finish", "Tangy and creamy; pairs with beets, honey and walnuts.", "v"),
  "cream cheese": e("cheese", "soft cheese|cream cheese spread|neufchatel", "1310000", 0, "h", "raw bake simmer", "low", 0, "soften at room temperature", "late", "Melts into pan sauces for instant creaminess.", "v"),
  "ricotta": e("cheese", "ricotta cheese|whole milk ricotta|fresh ricotta", "0201000", 0, "m", "raw bake", "none", 0, "season and dollop", "finish", "Season with salt, lemon zest and olive oil before dolloping.", "v"),

  // ---------------- starch ----------------
  "rice": e("starch", "white rice|jasmine rice|short grain rice|cooked rice|basmati|bap", "0000000", 0, "m", "steam simmer stir-fry", "medium", 18, "rinse until the water runs clear", "early", "Day-old rice fries best; fresh rice is for bowls.", "vg"),
  "pasta": e("starch", "spaghetti|penne|linguine|rigatoni|fettuccine|macaroni", "0000000", 0, "h", "simmer bake", "high", 10, "boil in well-salted water", "early", "Save a cup of starchy water; it binds the sauce to the pasta.", "vg"),
  "ramen noodles": e("starch", "ramen|instant noodles|ramyeon|ramyun|instant ramen", "0000000", 0, "m", "simmer stir-fry", "high", 3, "cook until just tender", "middle", "Undercook slightly; they keep softening in hot broth.", "vg"),
  "udon": e("starch", "udon noodles|frozen udon|sanuki udon", "0000000", 0, "h", "simmer stir-fry", "high", 3, "loosen in hot water", "middle", "Frozen udon has the best chew; loosen it in hot water first.", "vg"),
  "rice noodles": e("starch", "rice vermicelli|pad thai noodles|rice sticks|pho noodles|bun noodles", "0000000", 0, "m", "simmer stir-fry blanch", "medium", 5, "soak in hot water until pliable", "middle", "Soak, don't boil, for stir-fries; they finish cooking in the pan.", "vg"),
  "glass noodles": e("starch", "dangmyeon|sweet potato noodles|cellophane noodles|mung bean noodles|japchae noodles", "0000000", 0, "l", "simmer stir-fry blanch", "medium", 6, "boil 6 minutes, rinse, and cut with scissors", "middle", "They absorb sauce greedily; dress them while still warm.", "vg"),
  "soba": e("starch", "soba noodles|buckwheat noodles|memil guksu", "0000000", 0, "l", "simmer blanch", "high", 5, "boil, then rinse in cold water", "middle", "Rinse well in cold water to wash off the surface starch.", "vg"),
  "bread": e("starch", "sourdough|baguette|sliced bread|white bread|ciabatta|crusty bread", "0000000", 2, "m", "toast bake grill pan-fry", "medium", 3, "slice thick", "late", "Toast in olive oil until golden, then rub with raw garlic.", "vg"),
  "tortilla": e("starch", "tortillas|corn tortillas|flour tortillas|wraps|tortilla wraps", "0000000", 0, "m", "toast pan-fry bake deep-fry", "high", 1, "warm in a dry pan", "late", "Char briefly over a flame or in a dry pan so they turn pliable.", "vg"),
  "flour": e("starch", "all-purpose flour|plain flour|wheat flour|ap flour|milgaru", "0000000", 0, "m", "pan-fry deep-fry bake", "medium", 0, "whisk into batter or use to dredge", "early", "A light dredge helps proteins brown and thickens the sauce.", "vg"),
  "rice cake": e("starch", "tteok|garaetteok|rice cakes|korean rice cake|tteokbokki rice cakes", "0000000", 0, "h", "simmer pan-fry stir-fry grill", "medium", 8, "soak hard rice cakes in warm water 10 minutes", "middle", "Simmer in sauce until soft and chewy; they thicken the sauce too.", "vg"),
  "quinoa": e("starch", "white quinoa|red quinoa|tricolor quinoa", "0000000", 1, "m", "simmer toast", "medium", 15, "rinse well to remove bitterness", "early", "Toast before simmering for nuttier flavor; fluff and rest 5 minutes.", "vg"),
  "dumpling wrappers": e("starch", "dumpling skins|gyoza wrappers|wonton wrappers|mandu wrappers|potsticker wrappers|mandu pi", "0000000", 1, "m", "steam pan-fry deep-fry simmer", "medium", 8, "keep covered with a damp towel", "middle", "Seal edges with water; pan-fry, add water and cover to steam-fry.", "vg"),
  "panko": e("starch", "panko breadcrumbs|breadcrumbs|bread crumbs|japanese breadcrumbs", "0000000", 3, "l", "deep-fry pan-fry bake toast", "medium", 3, "toast in a little fat", "finish", "Toast in butter or oil with garlic for a crunchy topping.", "vg"),

  // ---------------- fruit ----------------
  "lemon": e("acid", "lemons|lemon juice|lemon zest|meyer lemon", "0030000", 0, "l", "raw", "none", 0, "zest first, then juice", "finish", "Zest for aroma, juice for brightness; add just before serving.", "vg"),
  "lime": e("acid", "limes|lime juice|lime zest|key lime", "0030000", 0, "l", "raw", "none", 0, "zest first, then juice", "finish", "Essential with fish sauce, chili and herbs in Southeast Asian dishes.", "vg"),
  "orange": e("fruit", "oranges|orange juice|orange zest|mandarin|clementine|tangerine", "0012000", 0, "l", "raw simmer", "medium", 0, "zest, then juice or segment", "late", "Zest and juice brighten glazes for duck, pork and carrots.", "vg"),
  "apple": e("fruit", "apples|green apple|granny smith|fuji apple|sagwa", "0012000", 3, "l", "raw roast bake saute", "medium", 5, "core and slice", "late", "Grated apple sweetens marinades; raw slices add crunch.", "vg"),
  "pear": e("fruit", "pears|asian pear|korean pear|nashi pear|bae", "0002000", 3, "l", "raw bake poach", "medium", 0, "peel and grate or slice", "late", "Grated Asian pear tenderizes galbi marinades; raw, it's crisp and juicy.", "vg"),
  "pineapple": e("fruit", "pineapples|pineapple chunks|canned pineapple|fresh pineapple", "0022000", 1, "l", "raw grill roast stir-fry", "high", 4, "peel, core and cube", "middle", "Sear to caramelize; its enzymes tenderize marinades fast.", "vg"),
  "mango": e("fruit", "mangoes|mangos|ripe mango|green mango", "0013000", 0, "l", "raw", "none", 0, "cut off the cheeks and dice", "finish", "Pairs with chili, lime and herbs for salsas and salads.", "vg"),
  "banana": e("fruit", "bananas|ripe banana|ripe bananas", "0003000", 0, "m", "raw bake pan-fry", "medium", 3, "slice", "late", "Caramelize in butter and brown sugar for a fast dessert.", "vg"),
  "strawberry": e("fruit", "strawberries|fresh strawberries|frozen strawberries", "0022000", 0, "l", "raw", "none", 0, "hull and halve", "finish", "A splash of balsamic and black pepper deepens their flavor.", "vg"),
  "blueberry": e("fruit", "blueberries|fresh blueberries|frozen blueberries", "0012000", 0, "l", "raw bake simmer", "low", 0, "rinse and pick over", "finish", "Simmer briefly with lemon for a quick compote.", "vg"),
  "peach": e("fruit", "peaches|nectarine|nectarines|canned peaches", "0012000", 0, "l", "raw grill bake", "medium", 4, "pit and slice", "late", "Grill halves until caramelized; great with soft cheese and basil.", "vg"),
  "coconut": e("fruit", "shredded coconut|desiccated coconut|coconut flakes|toasted coconut|fresh coconut", "0201000", 1, "m", "toast raw bake", "low", 3, "toast in a dry pan until golden", "finish", "Watch closely when toasting; it goes from golden to burnt in seconds.", "vg"),

  // ---------------- condiment ----------------
  "soy sauce": e("sauce", "soy|shoyu|tamari|ganjang|light soy sauce|dark soy sauce", "3000030", 0, "l", "raw simmer braise stir-fry", "medium", 0, "measure and add", "middle", "Salty and savory; add in stages and taste as you go.", "vg"),
  "fish sauce": e("sauce", "nam pla|nuoc mam|aekjeot|anchovy sauce|fish-sauce", "3000030", 0, "l", "raw simmer stir-fry", "medium", 0, "measure and add", "late", "Smells fierce but tastes savory; balance with lime and sugar.", ""),
  "oyster sauce": e("sauce", "oyster-flavored sauce|oyster flavoured sauce|hao you", "2001030", 0, "m", "stir-fry simmer braise", "high", 0, "measure and add", "late", "Glossy and sweet-savory; add at the end of stir-fries.", ""),
  "gochujang": e("sauce", "korean chili paste|korean red pepper paste|hot pepper paste|gochu jang", "2001022", 0, "m", "simmer braise stir-fry raw", "medium", 0, "loosen with a little water or vinegar", "middle", "Sweet, savory and spicy; it scorches, so thin it before high heat.", "vg"),
  "doenjang": e("sauce", "korean soybean paste|soybean paste|fermented soybean paste|daenjang", "3000030", 0, "m", "simmer braise raw", "medium", 0, "dissolve in a little broth", "middle", "Funkier than miso; dissolve into stew broth and simmer.", "vg"),
  "miso": e("sauce", "white miso|red miso|shiro miso|miso paste|yellow miso", "2001030", 0, "m", "raw simmer roast broil", "low", 0, "whisk into warm liquid", "late", "Don't boil after adding; whisk it into warm liquid off the heat.", "vg"),
  "kimchi": e("pickle", "napa kimchi|baechu kimchi|cabbage kimchi|sour kimchi|kimchee", "2020022", 2, "l", "raw stir-fry simmer pan-fry braise", "medium", 5, "chop and keep the juice", "middle", "Older, sour kimchi is best for stews and fried rice.", ""),
  "rice vinegar": e("acid", "rice wine vinegar|seasoned rice vinegar|komezu", "0020000", 0, "l", "raw pickle", "none", 0, "measure and add", "finish", "The mildest common vinegar; great for quick pickles and dressings.", "vg"),
  "red wine vinegar": e("acid", "red vinegar|wine vinegar", "0030000", 0, "l", "raw pickle", "none", 0, "measure and add", "finish", "Bold; balances rich meats and makes a classic vinaigrette.", "vg"),
  "balsamic vinegar": e("acid", "balsamic|aged balsamic|balsamic glaze", "0022000", 0, "l", "raw simmer", "low", 0, "drizzle or reduce", "finish", "Reduce to a syrup, or drizzle aged balsamic straight.", "vg"),
  "apple cider vinegar": e("acid", "cider vinegar|acv|apple vinegar", "0030000", 0, "l", "raw pickle simmer", "none", 0, "measure and add", "finish", "Fruity tang for slaws, pork and pan sauces.", "vg"),
  "white wine": e("acid", "dry white wine|cooking wine|sauvignon blanc|pinot grigio|chardonnay", "0020000", 0, "l", "simmer braise poach", "medium", 3, "deglaze and reduce by half", "middle", "Deglaze and reduce until the raw alcohol smell is gone.", "vg"),
  "red wine": e("acid", "dry red wine|cabernet|merlot|pinot noir|cooking red wine", "0020100", 0, "m", "simmer braise", "medium", 5, "deglaze and reduce by half", "middle", "Reduce before adding stock; its tannins love beef and lamb.", "vg"),
  "mirin": e("sweetener", "sweet rice wine|hon mirin|aji mirin|mirim", "0002000", 0, "l", "simmer braise stir-fry grill", "medium", 0, "measure and add", "middle", "Adds gloss and gentle sweetness; balances soy in glazes.", "vg"),
  "cooking sake": e("sauce", "sake|rice wine|cheongju|ryorishu|japanese rice wine", "0000010", 0, "l", "simmer braise steam stir-fry", "medium", 0, "measure and add", "middle", "Softens fishy or gamey notes and adds depth; let it cook off.", "vg"),
  "ketchup": e("sauce", "tomato ketchup|catsup", "1022010", 0, "l", "raw simmer stir-fry", "medium", 0, "measure and add", "middle", "A sweet-tangy base for glazes; cook it briefly to deepen it.", "vg"),
  "mayonnaise": e("sauce", "mayo|japanese mayonnaise|japanese mayo|aioli", "1310000", 0, "h", "raw bake", "none", 0, "spoon", "finish", "Mix with chili sauce or garlic for an instant creamy dip.", "v"),
  "dijon mustard": e("sauce", "dijon|mustard|whole grain mustard|grainy mustard|yellow mustard", "1010001", 0, "l", "raw simmer", "none", 0, "whisk in", "finish", "Emulsifies vinaigrettes and pan sauces; add it off the boil.", "vg"),
  "sriracha": e("sauce", "sriracha sauce|rooster sauce|chili garlic sauce", "1011002", 0, "l", "raw stir-fry", "none", 0, "squeeze in to taste", "finish", "Garlicky heat; whisk into mayo or stir into sauces at the end.", "vg"),
  "hoisin": e("sauce", "hoisin sauce|haixian sauce", "2002010", 0, "m", "raw stir-fry roast grill braise", "medium", 0, "thin with soy or lime", "late", "Sweet and thick; thin it before glazing so it doesn't burn.", "vg"),
  "worcestershire": e("sauce", "worcestershire sauce|worcester sauce|woostershire", "2011020", 0, "l", "simmer braise raw", "medium", 0, "add a few dashes", "middle", "A few dashes deepen beef, gravies and dressings.", ""),
  "honey": e("sweetener", "raw honey|clover honey|wildflower honey|kkul", "0003000", 0, "m", "raw roast bake grill", "medium", 0, "measure and drizzle", "late", "Burns quickly; brush on glazes only in the last few minutes.", "v"),
  "maple syrup": e("sweetener", "maple|pure maple syrup", "0003000", 0, "m", "raw roast bake", "medium", 0, "measure and drizzle", "late", "Earthy sweetness for roasted vegetables, bacon and glazes.", "vg"),
  "sugar": e("sweetener", "white sugar|granulated sugar|caster sugar|seoltang", "0003000", 0, "l", "raw simmer bake", "medium", 0, "measure and add", "middle", "A pinch balances acid and salt, even in savory dishes.", "vg"),
  "brown sugar": e("sweetener", "light brown sugar|dark brown sugar|muscovado|palm sugar|coconut sugar", "0003000", 0, "m", "raw simmer bake braise", "medium", 0, "measure and pack", "middle", "Molasses notes suit glazes, braises and Thai-style sauces.", "vg"),
  "tahini": e("sauce", "sesame paste|tahina|chinese sesame paste", "0200100", 0, "h", "raw", "none", 0, "whisk with lemon and water", "finish", "Whisk with lemon and water; it seizes, then turns silky.", "vg"),
  "peanut butter": e("sauce", "smooth peanut butter|crunchy peanut butter|natural peanut butter|peanut paste", "1301010", 0, "h", "raw simmer", "low", 0, "loosen with hot water", "late", "Loosen with hot water, soy and lime for a quick satay-style sauce.", "vg"),
  "coconut milk": e("stock", "coconut cream|canned coconut milk|light coconut milk|full-fat coconut milk", "0301000", 0, "h", "simmer braise", "medium", 10, "shake the can well", "middle", "Simmer gently; a hard boil can split it.", "vg"),
  "chicken stock": e("stock", "chicken broth|bone broth|chicken bouillon|bouillon", "1000020", 0, "l", "simmer braise poach", "medium", 10, "warm before adding", "early", "Use low-sodium so you control the salt.", ""),
  "tomato paste": e("sauce", "tomato puree|tomato concentrate|double concentrated tomato paste", "0011020", 0, "m", "saute simmer braise", "medium", 2, "fry in oil until brick red", "early", "Cook it in the fat until it darkens to unlock deep savoriness.", "vg"),
  "canned tomato": e("sauce", "canned tomatoes|crushed tomatoes|diced tomatoes|whole peeled tomatoes|passata|tomato sauce", "0021010", 0, "m", "simmer braise bake", "medium", 15, "crush by hand", "middle", "Simmer at least 10 minutes to cook out the tinny edge.", "vg"),
  "capers": e("pickle", "caper|capers in brine|caperberries|nonpareil capers", "3020000", 1, "l", "raw pan-fry", "medium", 0, "rinse if salt-packed", "finish", "Fry in oil until they bloom and crisp for a briny garnish.", "vg"),
  "olives": e("pickle", "olive|kalamata olives|kalamata|green olives|black olives|castelvetrano", "3110100", 0, "l", "raw roast bake", "none", 0, "pit and tear or chop", "finish", "Briny and rich; tear or chop and add at the end.", "vg"),
  "chili crisp": e("sauce", "chili oil|chilli oil|chilli crisp|chili crunch|spicy chili crisp", "1200022", 2, "m", "raw", "none", 0, "spoon over", "finish", "Spoon over eggs, noodles and dumplings right before eating.", "vg"),
  "hot sauce": e("sauce", "louisiana hot sauce|chili sauce|pepper sauce|habanero sauce|buffalo sauce", "1020002", 0, "l", "raw", "none", 0, "add a few dashes", "finish", "Vinegary heat; a few dashes brighten eggs, beans and fried food.", "vg"),
  "dashi": e("stock", "dashi stock|instant dashi|bonito stock|dashi powder|myeolchi yuksu", "1000030", 0, "l", "simmer poach", "low", 10, "dissolve or warm gently", "early", "Gentle, smoky-sea savoriness; keep it below a hard boil.", ""),
  "chocolate": e("sweetener", "dark chocolate|chocolate chips|cocoa|cocoa powder|semisweet chocolate|milk chocolate", "0202200", 0, "h", "bake raw simmer", "low", 2, "chop and melt gently", "late", "Melt low and slow; a pinch of salt sharpens its flavor.", "v"),
  "pickles": e("pickle", "pickle|dill pickles|pickled cucumbers|gherkins|cornichons|danmuji", "2030000", 3, "l", "raw", "none", 0, "chop or slice", "finish", "Chop into sauces and salads for briny acid and crunch.", "vg"),

  // ---------------- fat ----------------
  "olive oil": e("fat", "extra virgin olive oil|evoo|extra-virgin olive oil|light olive oil", "0300100", 0, "m", "raw saute roast confit pan-fry grill bake", "medium", 0, "measure", "early", "Cook with regular; drizzle good extra-virgin raw at the end.", "vg"),
  "vegetable oil": e("fat", "canola oil|neutral oil|sunflower oil|grapeseed oil|cooking oil|peanut oil", "0300000", 0, "m", "saute stir-fry sear deep-fry pan-fry roast", "high", 0, "heat until shimmering", "early", "Neutral with a high smoke point; use it for searing and frying.", "vg"),
  "sesame oil": e("fat", "toasted sesame oil|chamgireum|dark sesame oil|sesame seed oil", "0300000", 0, "m", "raw stir-fry", "low", 0, "drizzle", "finish", "A finishing oil; high heat dulls its nutty aroma.", "vg"),

  // ---------------- nut ----------------
  "peanut": e("nut", "peanuts|roasted peanuts|crushed peanuts|ttangkong|groundnut", "0200010", 3, "m", "toast raw stir-fry", "medium", 3, "toast and roughly chop", "finish", "Crushed roasted peanuts add crunch to noodles and salads.", "vg"),
  "cashew": e("nut", "cashews|cashew nuts|roasted cashews", "0201000", 3, "m", "toast stir-fry raw", "medium", 3, "toast until golden", "late", "Toss into stir-fries at the end so they stay crisp.", "vg"),
  "almond": e("nut", "almonds|sliced almonds|slivered almonds|almond flakes", "0200000", 3, "m", "toast raw bake", "medium", 3, "toast until golden", "finish", "Toast slivers for green beans, fish and salads.", "vg"),
  "walnut": e("nut", "walnuts|walnut halves|chopped walnuts|hodu", "0200100", 3, "m", "toast raw bake", "medium", 4, "toast and roughly chop", "finish", "Toast to tame bitterness; great with beets, goat cheese and honey.", "vg"),
  "pine nut": e("nut", "pine nuts|pignoli|pinoli|pinenuts|jat", "0200000", 2, "m", "toast raw", "low", 3, "toast in a dry pan", "finish", "Toast gently and watch closely; they burn quickly.", "vg"),
  "pistachio": e("nut", "pistachios|shelled pistachios|pistachio nuts", "0200000", 3, "m", "toast raw", "medium", 3, "shell and roughly chop", "finish", "Chop over yogurt, roast vegetables and lamb for color and crunch.", "vg")
};

export const INGREDIENTS = {};
for (const [id, data] of Object.entries(RAW)) {
  INGREDIENTS[id] = { category: CATEGORY_OF[id], ...data };
}
