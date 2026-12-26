// Canonical ingredient ids. Every data file (ingredients, pairings, chefs, cuisines)
// must reference ingredients ONLY by these exact strings.
export const INGREDIENT_IDS = {
  protein: [
    "chicken", "chicken breast", "chicken thigh", "chicken drumstick", "whole chicken",
    "chicken wing", "ground chicken", "duck",
    "beef", "beef chuck", "ground beef", "beef short rib", "steak",
    "pork", "pork shoulder", "pork loin", "pork belly", "ground pork", "bacon", "ham", "sausage", "spam",
    "lamb", "lamb shoulder", "lamb leg", "shrimp", "salmon", "white fish", "canned tuna", "squid", "octopus",
    "clams", "mussels", "crab", "scallops", "anchovy", "fish cake", "egg", "tofu",
    "chickpea", "black bean", "lentil", "white bean"
  ],
  vegetable: [
    "onion", "red onion", "scallion", "shallot", "leek", "carrot", "celery",
    "potato", "sweet potato", "cabbage", "napa cabbage", "spinach", "kale",
    "lettuce", "arugula", "bok choy", "broccoli", "cauliflower", "zucchini",
    "eggplant", "bell pepper", "jalapeno", "chili pepper", "tomato",
    "cherry tomato", "cucumber", "mushroom", "shiitake", "enoki", "corn", "peas",
    "green beans", "asparagus", "avocado", "radish", "daikon", "bean sprouts",
    "beet", "butternut squash", "brussels sprouts", "fennel", "seaweed"
  ],
  aromatic: ["garlic", "ginger", "lemongrass"],
  herb: [
    "basil", "cilantro", "parsley", "mint", "dill", "thyme", "rosemary", "sage",
    "oregano", "chives", "perilla leaf", "bay leaf", "tarragon"
  ],
  spice: [
    "black pepper", "red pepper flakes", "gochugaru", "cumin", "coriander seed",
    "paprika", "smoked paprika", "chili powder", "curry powder", "garam masala",
    "turmeric", "cinnamon", "star anise", "five spice", "sichuan peppercorn",
    "nutmeg", "cayenne", "fennel seed", "sesame seeds", "vanilla"
  ],
  dairy: [
    "butter", "milk", "heavy cream", "sour cream", "yogurt", "parmesan",
    "mozzarella", "cheddar", "feta", "goat cheese", "cream cheese", "ricotta"
  ],
  starch: [
    "rice", "pasta", "ramen noodles", "udon", "rice noodles", "glass noodles",
    "soba", "bread", "tortilla", "flour", "rice cake", "quinoa",
    "dumpling wrappers", "panko"
  ],
  fruit: [
    "lemon", "lime", "orange", "apple", "pear", "pineapple", "mango", "banana",
    "strawberry", "blueberry", "peach", "coconut"
  ],
  condiment: [
    "soy sauce", "fish sauce", "oyster sauce", "gochujang", "doenjang", "miso",
    "kimchi", "rice vinegar", "red wine vinegar", "balsamic vinegar",
    "apple cider vinegar", "white wine", "red wine", "mirin", "cooking sake",
    "ketchup", "mayonnaise", "dijon mustard", "sriracha", "hoisin",
    "worcestershire", "honey", "maple syrup", "sugar", "brown sugar", "tahini",
    "peanut butter", "coconut milk", "chicken stock", "tomato paste",
    "canned tomato", "capers", "olives", "chili crisp", "hot sauce", "dashi",
    "chocolate", "pickles"
  ],
  fat: ["olive oil", "vegetable oil", "sesame oil"],
  nut: ["peanut", "cashew", "almond", "walnut", "pine nut", "pistachio"]
};

export const ALL_INGREDIENT_IDS = Object.values(INGREDIENT_IDS).flat();

// Assumed to be in every kitchen; never required from the user's fridge.
export const PANTRY_BASICS = ["salt", "black pepper", "vegetable oil", "water", "sugar", "flour"];
// Pantry items that are real ingredients the engine may cook with even if not in the fridge list.
export const PANTRY_COOKING = ["sugar", "flour"];

// Dish template ids the engine supports (chefs/cuisines may reference these).
export const TEMPLATE_IDS = [
  "stir-fry", "fried-rice", "pasta", "stew", "noodle-soup", "salad",
  "rice-bowl", "egg-dish", "tacos", "curry", "sheet-pan", "seared-pan-sauce",
  "noodles", "pancake", "toast", "fruit-dessert", "dumplings"
];

// Cuisine ids.
export const CUISINE_IDS = [
  "korean", "japanese", "chinese", "thai", "vietnamese", "indian", "italian",
  "french", "spanish", "mediterranean", "mexican", "american", "fusion"
];
