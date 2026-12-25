// Cuisine flavor profiles. Every ingredient reference uses an id from
// ingredient-ids.js (plus "salt"). Lists are ordered most typical first.
// "salt" = salt/umami sources, "spice" = chili heat (not SFAH "heat").
export const CUISINES = {
  korean: {
    name: "Korean",
    blurb: "Fermented pastes, toasted sesame and garlic build deep, savory-spicy food meant to be eaten with rice and banchan.",
    aromatics: ["garlic", "scallion", "ginger", "onion"],
    salt: ["soy sauce", "doenjang", "gochujang", "fish sauce", "kimchi", "anchovy"],
    fat: ["sesame oil", "vegetable oil"],
    acid: ["rice vinegar", "kimchi", "lemon"],
    sweet: ["sugar", "honey", "pear", "mirin", "apple"],
    spice: ["gochugaru", "gochujang", "chili pepper", "jalapeno"],
    herbs: ["scallion", "perilla leaf", "chives"],
    garnish: ["sesame seeds", "seaweed", "scallion"],
    staples: ["rice", "tofu", "egg", "napa cabbage", "kimchi", "pork belly", "rice cake", "glass noodles"],
    templates: ["stew", "rice-bowl", "stir-fry", "pancake", "fried-rice", "noodles", "noodle-soup", "dumplings"],
    sauceBase: {
      name: "yangnyeom",
      items: ["soy sauce", "garlic", "sugar", "sesame oil", "gochugaru"],
      text: "Stir soy sauce, minced garlic, a pinch of sugar, sesame oil and gochugaru into a loose, glossy paste."
    },
    finishing: "Finished with a drizzle of sesame oil, toasted sesame seeds and sliced scallion, served with rice and kimchi.",
    defaultSpice: 2
  },
  japanese: {
    name: "Japanese",
    blurb: "Restrained, umami-led cooking built on dashi, soy and mirin, where the main ingredient is allowed to taste like itself.",
    aromatics: ["scallion", "ginger", "garlic", "shiitake"],
    salt: ["soy sauce", "miso", "dashi", "seaweed"],
    fat: ["vegetable oil", "sesame oil", "butter"],
    acid: ["rice vinegar", "lemon", "pickles"],
    sweet: ["mirin", "sugar", "cooking sake", "honey"],
    spice: ["chili pepper", "red pepper flakes", "black pepper"],
    herbs: ["scallion", "perilla leaf", "chives"],
    garnish: ["sesame seeds", "seaweed", "scallion"],
    staples: ["rice", "egg", "tofu", "salmon", "udon", "soba", "ramen noodles", "mushroom", "daikon"],
    templates: ["rice-bowl", "noodle-soup", "noodles", "stir-fry", "egg-dish", "curry", "fried-rice", "dumplings"],
    sauceBase: {
      name: "tare",
      items: ["soy sauce", "mirin", "cooking sake", "sugar", "ginger"],
      text: "Simmer equal parts soy, mirin and sake with a little sugar and a slice of ginger until slightly syrupy."
    },
    finishing: "Finished cleanly: a scatter of scallion, sesame or seaweed, and pickles on the side to cut richness.",
    defaultSpice: 0
  },
  chinese: {
    name: "Chinese",
    blurb: "Wok-driven cooking that balances salty, sweet, sour and numbing-hot around a ginger-garlic-scallion base.",
    aromatics: ["garlic", "ginger", "scallion", "chili pepper", "onion"],
    salt: ["soy sauce", "oyster sauce", "hoisin", "black bean", "fish sauce"],
    fat: ["vegetable oil", "sesame oil"],
    acid: ["rice vinegar", "cooking sake"],
    sweet: ["sugar", "brown sugar", "hoisin", "honey"],
    spice: ["chili crisp", "sichuan peppercorn", "red pepper flakes", "chili pepper", "five spice"],
    herbs: ["scallion", "cilantro"],
    garnish: ["scallion", "sesame seeds", "peanut", "cashew"],
    staples: ["rice", "pork", "chicken", "tofu", "egg", "bok choy", "broccoli", "ramen noodles", "dumpling wrappers", "mushroom"],
    templates: ["stir-fry", "fried-rice", "dumplings", "noodles", "noodle-soup", "stew", "rice-bowl", "egg-dish"],
    sauceBase: {
      name: "stir-fry sauce",
      items: ["soy sauce", "oyster sauce", "sugar", "cooking sake", "sesame oil"],
      text: "Whisk soy, oyster sauce, a pinch of sugar, a splash of Shaoxing-style wine and sesame oil (add a little cornstarch slurry if you have it)."
    },
    finishing: "Finished with a last-second toss of scallion, a few drops of sesame oil or black vinegar, and chili crisp on the table.",
    defaultSpice: 1
  },
  thai: {
    name: "Thai",
    blurb: "Bright, punchy food that deliberately hits sour, salty, sweet and hot all at once, then cools it with fresh herbs.",
    aromatics: ["garlic", "lemongrass", "shallot", "ginger", "chili pepper"],
    salt: ["fish sauce", "soy sauce", "oyster sauce", "shrimp"],
    fat: ["coconut milk", "vegetable oil", "coconut"],
    acid: ["lime", "rice vinegar", "tomato"],
    sweet: ["brown sugar", "sugar", "coconut milk", "pineapple", "mango"],
    spice: ["chili pepper", "jalapeno", "red pepper flakes", "sriracha", "curry powder"],
    herbs: ["basil", "cilantro", "mint", "scallion"],
    garnish: ["peanut", "cashew", "cilantro", "lime"],
    staples: ["rice", "rice noodles", "chicken", "shrimp", "tofu", "egg", "coconut milk", "green beans"],
    templates: ["curry", "stir-fry", "noodles", "salad", "fried-rice", "noodle-soup", "rice-bowl"],
    sauceBase: {
      name: "nam pla dressing",
      items: ["fish sauce", "lime", "brown sugar", "garlic", "chili pepper"],
      text: "Dissolve sugar in lime juice and fish sauce, then add pounded garlic and sliced chili; taste for a sour-salty-sweet-hot balance."
    },
    finishing: "Finished with handfuls of torn basil, mint or cilantro, a squeeze of lime and crushed peanuts.",
    defaultSpice: 2
  },
  vietnamese: {
    name: "Vietnamese",
    blurb: "Light, herb-heavy cooking where fish sauce, lime and piles of fresh greens keep rich proteins tasting clean.",
    aromatics: ["shallot", "garlic", "lemongrass", "ginger", "scallion"],
    salt: ["fish sauce", "soy sauce", "hoisin"],
    fat: ["vegetable oil", "coconut milk"],
    acid: ["lime", "rice vinegar", "pickles"],
    sweet: ["sugar", "brown sugar", "hoisin", "coconut milk"],
    spice: ["chili pepper", "jalapeno", "sriracha", "black pepper"],
    herbs: ["cilantro", "mint", "basil", "perilla leaf", "scallion"],
    garnish: ["peanut", "bean sprouts", "cilantro", "lime"],
    staples: ["rice noodles", "rice", "pork", "chicken", "shrimp", "lettuce", "cucumber", "carrot", "daikon", "bread"],
    templates: ["noodle-soup", "noodles", "rice-bowl", "salad", "stir-fry", "stew"],
    sauceBase: {
      name: "nuoc cham",
      items: ["fish sauce", "lime", "sugar", "garlic", "chili pepper"],
      text: "Dissolve sugar in warm water and lime juice, add fish sauce to taste, then minced garlic and chili."
    },
    finishing: "Finished with a plate of fresh herbs, bean sprouts and lime for everyone to add at the table.",
    defaultSpice: 1
  },
  indian: {
    name: "Indian",
    blurb: "Layered spice cooking where whole and ground spices are bloomed in fat, then softened with onion, tomato and dairy.",
    aromatics: ["onion", "garlic", "ginger", "chili pepper", "tomato"],
    salt: ["salt", "tomato paste", "lentil"],
    fat: ["butter", "vegetable oil", "coconut milk", "heavy cream", "yogurt"],
    acid: ["lemon", "lime", "tomato", "yogurt", "canned tomato"],
    sweet: ["onion", "sugar", "mango", "coconut milk", "honey"],
    spice: ["chili powder", "cayenne", "chili pepper", "garam masala", "jalapeno"],
    herbs: ["cilantro", "mint"],
    garnish: ["cilantro", "yogurt", "cashew", "lemon"],
    staples: ["rice", "chicken", "chickpea", "lentil", "potato", "cauliflower", "spinach", "lamb", "yogurt", "canned tomato"],
    templates: ["curry", "stew", "rice-bowl", "sheet-pan", "fried-rice", "egg-dish"],
    sauceBase: {
      name: "masala base",
      items: ["onion", "garlic", "ginger", "cumin", "turmeric", "garam masala", "canned tomato"],
      text: "Brown onion slowly, add garlic and ginger, bloom cumin, turmeric and garam masala in the fat, then cook down tomato until oil separates."
    },
    finishing: "Finished with garam masala, a squeeze of lemon, chopped cilantro and a spoon of yogurt or cream.",
    defaultSpice: 2
  },
  italian: {
    name: "Italian",
    blurb: "Simple, ingredient-first cooking built on olive oil, garlic, tomato and aged cheese.",
    aromatics: ["garlic", "onion", "shallot", "celery", "carrot"],
    salt: ["parmesan", "anchovy", "capers", "olives", "bacon"],
    fat: ["olive oil", "butter"],
    acid: ["lemon", "red wine vinegar", "white wine", "tomato", "balsamic vinegar"],
    sweet: ["tomato", "balsamic vinegar", "onion", "honey"],
    spice: ["red pepper flakes", "black pepper", "chili pepper"],
    herbs: ["basil", "parsley", "oregano", "rosemary", "sage", "thyme"],
    garnish: ["parmesan", "parsley", "panko", "pine nut", "olive oil"],
    staples: ["pasta", "canned tomato", "tomato", "mozzarella", "bread", "white bean", "zucchini", "mushroom", "sausage"],
    templates: ["pasta", "seared-pan-sauce", "sheet-pan", "salad", "stew", "toast", "egg-dish"],
    sauceBase: {
      name: "soffritto",
      items: ["olive oil", "garlic", "onion", "red pepper flakes"],
      text: "Gently sweat onion and garlic in plenty of olive oil with a pinch of chili flakes until soft and fragrant, not browned."
    },
    finishing: "Finished with a ribbon of good olive oil, grated parmesan and torn basil or parsley.",
    defaultSpice: 1
  },
  french: {
    name: "French",
    blurb: "Technique-driven cooking of butter, wine and pan sauces, where fond, shallots and herbs do the heavy lifting.",
    aromatics: ["shallot", "onion", "garlic", "leek", "carrot", "celery"],
    salt: ["salt", "dijon mustard", "bacon", "capers", "chicken stock"],
    fat: ["butter", "heavy cream", "olive oil"],
    acid: ["white wine", "red wine", "lemon", "red wine vinegar", "dijon mustard"],
    sweet: ["onion", "shallot", "honey", "sugar"],
    spice: ["black pepper", "cayenne"],
    herbs: ["thyme", "tarragon", "parsley", "chives", "bay leaf"],
    garnish: ["parsley", "chives", "panko"],
    staples: ["chicken", "steak", "potato", "mushroom", "egg", "bread", "green beans", "duck"],
    templates: ["seared-pan-sauce", "stew", "egg-dish", "sheet-pan", "salad", "pasta", "fruit-dessert"],
    sauceBase: {
      name: "pan sauce",
      items: ["shallot", "white wine", "chicken stock", "butter", "dijon mustard"],
      text: "Sweat shallot in the pan drippings, deglaze with wine, reduce with stock, then whisk in cold butter and a little mustard off the heat."
    },
    finishing: "Finished by mounting sauces with cold butter, a squeeze of lemon and a shower of fine herbs.",
    defaultSpice: 0
  },
  spanish: {
    name: "Spanish",
    blurb: "Smoky, garlicky cooking driven by olive oil, pimentón and sherry-style acidity, often served as shared plates.",
    aromatics: ["garlic", "onion", "bell pepper", "tomato", "shallot"],
    salt: ["sausage", "ham", "anchovy", "olives", "capers"],
    fat: ["olive oil"],
    acid: ["red wine vinegar", "lemon", "white wine", "tomato"],
    sweet: ["bell pepper", "onion", "honey", "orange"],
    spice: ["smoked paprika", "red pepper flakes", "cayenne", "chili pepper"],
    herbs: ["parsley", "thyme", "rosemary", "bay leaf"],
    garnish: ["parsley", "almond", "lemon", "olive oil"],
    staples: ["rice", "potato", "egg", "shrimp", "chickpea", "chicken", "squid", "clams", "bread"],
    templates: ["stew", "egg-dish", "sheet-pan", "seared-pan-sauce", "toast", "salad", "rice-bowl"],
    sauceBase: {
      name: "sofrito",
      items: ["olive oil", "onion", "garlic", "bell pepper", "canned tomato", "smoked paprika"],
      text: "Cook onion, garlic and pepper slowly in olive oil, stir in smoked paprika, then grated tomato until jammy."
    },
    finishing: "Finished with a thread of olive oil, chopped parsley, a squeeze of lemon and good bread for mopping.",
    defaultSpice: 1
  },
  mediterranean: {
    name: "Mediterranean",
    blurb: "Sun-bright Eastern Mediterranean and Greek cooking of olive oil, lemon, yogurt, tahini and fistfuls of herbs.",
    aromatics: ["garlic", "onion", "red onion", "shallot"],
    salt: ["feta", "olives", "capers", "anchovy"],
    fat: ["olive oil", "tahini", "yogurt"],
    acid: ["lemon", "red wine vinegar", "yogurt", "tomato"],
    sweet: ["honey", "tomato", "red onion", "orange"],
    spice: ["red pepper flakes", "paprika", "cumin", "chili pepper"],
    herbs: ["parsley", "mint", "dill", "oregano", "cilantro"],
    garnish: ["feta", "pine nut", "pistachio", "sesame seeds", "parsley"],
    staples: ["chickpea", "lamb", "chicken", "eggplant", "tomato", "cucumber", "yogurt", "bread", "quinoa", "lentil"],
    templates: ["salad", "sheet-pan", "rice-bowl", "stew", "egg-dish", "toast", "pasta"],
    sauceBase: {
      name: "lemon-tahini",
      items: ["tahini", "lemon", "garlic", "olive oil"],
      text: "Whisk tahini with lemon juice and grated garlic, loosening with water until it's pourable and creamy."
    },
    finishing: "Finished with olive oil, lemon, crumbled feta and chopped fresh herbs.",
    defaultSpice: 1
  },
  mexican: {
    name: "Mexican",
    blurb: "Layered chile, lime and corn cooking where toasted spices and fresh salsas balance rich, slow-cooked meats.",
    aromatics: ["onion", "garlic", "jalapeno", "red onion", "tomato"],
    salt: ["cheddar", "feta", "salt", "chicken stock"],
    fat: ["vegetable oil", "avocado", "sour cream"],
    acid: ["lime", "tomato", "apple cider vinegar", "orange", "pickles"],
    sweet: ["corn", "orange", "pineapple", "brown sugar", "chocolate"],
    spice: ["jalapeno", "chili powder", "chili pepper", "cayenne", "hot sauce", "smoked paprika"],
    herbs: ["cilantro", "oregano", "scallion"],
    garnish: ["cilantro", "red onion", "lime", "sour cream", "avocado", "radish"],
    staples: ["tortilla", "black bean", "rice", "chicken", "pork", "ground beef", "corn", "avocado", "egg"],
    templates: ["tacos", "rice-bowl", "stew", "egg-dish", "salad", "sheet-pan"],
    sauceBase: {
      name: "chile adobo",
      items: ["chili powder", "cumin", "garlic", "lime", "oregano"],
      text: "Toast chili powder and cumin in oil for a few seconds, add garlic, oregano and lime juice to make a loose marinade."
    },
    finishing: "Finished with lime, raw onion and cilantro, crema or sour cream and a fresh salsa.",
    defaultSpice: 2
  },
  american: {
    name: "American",
    blurb: "Comfort-forward cooking of smoky, buttery, cheesy flavors, from diner breakfasts to backyard barbecue.",
    aromatics: ["onion", "garlic", "celery", "bell pepper"],
    salt: ["bacon", "cheddar", "worcestershire", "pickles", "ketchup"],
    fat: ["butter", "vegetable oil", "mayonnaise", "sour cream"],
    acid: ["apple cider vinegar", "pickles", "lemon", "dijon mustard", "hot sauce"],
    sweet: ["brown sugar", "maple syrup", "honey", "ketchup", "corn"],
    spice: ["hot sauce", "cayenne", "smoked paprika", "chili powder", "black pepper"],
    herbs: ["parsley", "chives", "scallion", "dill"],
    garnish: ["chives", "scallion", "cheddar", "pickles", "bacon"],
    staples: ["ground beef", "chicken", "potato", "bread", "egg", "corn", "cheddar", "pasta", "chicken wing"],
    templates: ["sheet-pan", "egg-dish", "seared-pan-sauce", "salad", "toast", "pasta", "stew", "fruit-dessert"],
    sauceBase: {
      name: "barbecue glaze",
      items: ["ketchup", "brown sugar", "apple cider vinegar", "worcestershire", "smoked paprika"],
      text: "Simmer ketchup, brown sugar, cider vinegar, Worcestershire and smoked paprika until thick and glossy."
    },
    finishing: "Finished with pickles or a vinegary slaw to cut richness, plus chives or scallions on top.",
    defaultSpice: 1
  },
  fusion: {
    name: "Fusion",
    blurb: "Modern cross-cultural cooking in the spirit of fast fridge-cook-offs: Korean-Western bistro plates, Asian-Italian pastas and other playful mash-ups.",
    aromatics: ["garlic", "scallion", "shallot", "ginger", "onion"],
    salt: ["soy sauce", "miso", "gochujang", "parmesan", "fish sauce", "anchovy"],
    fat: ["butter", "olive oil", "sesame oil", "heavy cream", "mayonnaise"],
    acid: ["lemon", "lime", "rice vinegar", "kimchi", "balsamic vinegar"],
    sweet: ["honey", "mirin", "maple syrup", "sugar"],
    spice: ["gochujang", "chili crisp", "sriracha", "red pepper flakes", "gochugaru"],
    herbs: ["scallion", "basil", "cilantro", "perilla leaf", "chives"],
    garnish: ["sesame seeds", "seaweed", "parmesan", "chili crisp", "scallion"],
    staples: ["pasta", "rice", "egg", "kimchi", "spam", "bread", "mozzarella", "ramen noodles", "pork belly"],
    templates: ["pasta", "rice-bowl", "fried-rice", "toast", "noodles", "seared-pan-sauce", "egg-dish", "pancake", "dumplings"],
    sauceBase: {
      name: "gochujang butter",
      items: ["butter", "gochujang", "honey", "garlic", "soy sauce"],
      text: "Melt butter with garlic, then whisk in gochujang, a little honey and soy until glossy and emulsified."
    },
    finishing: "Finished with a contrast in every bite: a crunchy topping, a bright acid and a hit of fresh herbs.",
    defaultSpice: 1
  }
};
