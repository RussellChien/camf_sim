// Chef profiles for the regular chefs of JTBC's Chef & My Fridge (냉장고를 부탁해).
// Roster, seasons and episode counts: https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator (chef table) and https://ko.wikipedia.org/wiki/냉장고를_부탁해.
// Bios/show dishes are sourced per chef (see each "sources"); tips are original advice, not quotes.
// flavorBias / creativity / favoriteIngredients / templates are editorial interpretations of each
// chef's documented style, used to steer the recipe engine; they are not claims about the chef.
export const CHEFS = [
  {
    "id": "choi-hyun-seok",
    "name": "Choi Hyun-seok",
    "nameKo": "최현석",
    "seasons": [
      "original",
      "revival"
    ],
    "tagline": "The original crazy chef of Korean-European fusion",
    "bio": "Seoul-born chef who started in an Italian kitchen in Hannam-dong in the mid-1990s with no culinary school behind him. He led Elbon the Table and now heads Choi, a Korean-European fusion restaurant, and reached the final eight of Culinary Class Wars in 2024.",
    "specialty": "Korean-European fusion, Italian roots",
    "cuisines": [
      "fusion",
      "italian"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 3,
    "favoriteIngredients": [
      "steak",
      "butter",
      "olive oil",
      "parmesan",
      "lemon",
      "garlic",
      "thyme",
      "balsamic vinegar",
      "cherry tomato",
      "shallot",
      "scallops",
      "heavy cream"
    ],
    "signatureTechniques": [
      "Theatrical high-arm salt seasoning",
      "Risky, elaborate plating under time pressure",
      "Reworking a familiar dish into a playful concept",
      "Hard sear plus a quick pan sauce"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "pasta",
      "salad"
    ],
    "finishingTouches": [
      {
        "ingredient": "lemon",
        "text": "Grate zest over the plate at the last second so the aroma hits first."
      },
      {
        "ingredient": "olive oil",
        "text": "Drizzle a thread of good oil across the plate for shine and fruitiness."
      },
      {
        "ingredient": "balsamic vinegar",
        "text": "Dot a few drops of reduced balsamic around the protein as a sweet-sour accent."
      }
    ],
    "tips": [
      "Season from height so salt falls evenly instead of landing in clumps.",
      "Give an everyday ingredient a dramatic role: one bold idea beats five timid ones.",
      "Let the pan get properly hot before the meat goes in; color is flavor.",
      "Plate as if someone is filming: height, contrast and one bright garnish."
    ],
    "showDishes": [
      "Lucky Choi Steak (럭키초이 스테이크), chosen by Jang Won-young in 2025"
    ],
    "knownFor": "His flamboyant showmanship, salt-sprinkling flourish and bravado as the show's self-styled crazy chef.",
    "sources": [
      "https://en.wikipedia.org/wiki/Choi_Hyun-seok",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator",
      "https://v.daum.net/v/20250119223521059",
      "https://www.topstarnews.net/news/articleView.html?idxno=15890950"
    ],
    "episodes": 204,
    "years": "2014–17, 2024–26"
  },
  {
    "id": "jung-ho-young",
    "name": "Jung Ho-young",
    "nameKo": "정호영",
    "seasons": [
      "original",
      "revival"
    ],
    "tagline": "Osaka-trained udon master with a playful streak",
    "bio": "Trained at the Tsuji Culinary Institute in Osaka after working in Japanese kitchens in Korea, then opened the izakaya Kaden and later Udon Kaden. His shop is known for chewy, aged Osaka-style noodles in a balanced broth, and he has been a fixture of every season of the show.",
    "specialty": "Japanese cuisine, Osaka-style udon",
    "cuisines": [
      "japanese",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 1,
      "sweet": 2,
      "umami": 3,
      "spice": 0
    },
    "creativity": 1,
    "favoriteIngredients": [
      "dashi",
      "soy sauce",
      "mirin",
      "cooking sake",
      "udon",
      "scallion",
      "egg",
      "shrimp",
      "daikon",
      "seaweed",
      "white fish",
      "ginger",
      "butter",
      "cheddar"
    ],
    "signatureTechniques": [
      "Building a clean, balanced dashi-based broth",
      "Hand-worked noodles with a chewy bite",
      "Japanese tempura and kakiage-style frying",
      "Western comfort dishes given a Japanese seasoning"
    ],
    "preferredTemplates": [
      "noodle-soup",
      "rice-bowl",
      "noodles",
      "egg-dish"
    ],
    "finishingTouches": [
      {
        "ingredient": "scallion",
        "text": "Shower thinly sliced scallion over the bowl just before it goes out."
      },
      {
        "ingredient": "ginger",
        "text": "Add a small mound of freshly grated ginger for diners to stir in."
      },
      {
        "ingredient": "sesame seeds",
        "text": "Crush toasted sesame between your fingers over the top for aroma."
      }
    ],
    "tips": [
      "Taste the broth for balance: neither the sweetness nor the salt should stand out on its own.",
      "Rinse cooked noodles well so the surface is clean and the texture stays springy.",
      "When the guest wants rich food, lean on butter and cheese but keep a pickle on the side to cut it.",
      "Good stock first, toppings second."
    ],
    "showDishes": [
      "Hambak-useum Cheese (함박웃음 치즈), a cheese hamburg steak with spiral-cut cucumber pickles, his first win (2016)"
    ],
    "knownFor": "Steady, witty presence and Japanese technique, with a willingness to clown around on camera.",
    "sources": [
      "https://www.esquirekorea.co.kr/article/1909422",
      "https://guide.michelin.com/en/seoul-capital-area/kr-seoul/restaurant/caden",
      "https://www.tenasia.co.kr/article/2016020285024",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 254,
    "years": "2014–19, 2024–26"
  },
  {
    "id": "kim-poong",
    "name": "Kim Poong",
    "nameKo": "김풍",
    "seasons": [
      "original",
      "revival"
    ],
    "tagline": "Self-taught webtoon artist who out-cooks the pros",
    "bio": "Webtoon artist Kim Jeong-hwan, known as Kim Poong, is the show's best-known amateur and has never taken a cooking class. He learns by watching many versions of a dish online, finds the common fundamentals, then improvises his own take with everyday ingredients.",
    "specialty": "Improvised home cooking for people living alone",
    "cuisines": [
      "fusion",
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 1,
      "sweet": 2,
      "umami": 2,
      "spice": 2
    },
    "creativity": 3,
    "favoriteIngredients": [
      "rice",
      "kimchi",
      "egg",
      "spam",
      "mozzarella",
      "gochujang",
      "tomato",
      "ramen noodles",
      "scallion",
      "mayonnaise",
      "ketchup",
      "bread",
      "potato"
    ],
    "signatureTechniques": [
      "Unorthodox shortcuts that still land on flavor",
      "Turning leftovers into a 'pizza' or other mash-up",
      "Crisping rice or noodles as a base",
      "Puns and funny dish names"
    ],
    "preferredTemplates": [
      "fried-rice",
      "toast",
      "rice-bowl",
      "pancake",
      "noodles"
    ],
    "finishingTouches": [
      {
        "ingredient": "mozzarella",
        "text": "Blanket the top with cheese and torch or broil it until it bubbles."
      },
      {
        "ingredient": "scallion",
        "text": "Scatter raw scallion for a sharp, fresh crunch against the richness."
      },
      {
        "ingredient": "mayonnaise",
        "text": "Zigzag a little mayo across the top like a street-food snack."
      }
    ],
    "tips": [
      "Look at a few recipes, spot what they all share, then cook it your own way.",
      "A crispy base (pan-fried rice, toast, crushed noodles) turns odds and ends into a meal.",
      "Do not chase restaurant looks; chase the bite that makes someone laugh and go back for more.",
      "Use what is already in the fridge before buying anything new."
    ],
    "showDishes": [
      "Todal-todal (토달토달), his first win, over Lee Won-il (2015)",
      "'Lee Jae-myung Pizza' on a fried nurungji crust with siraegi and bracken, topped with beet-tinted lotus root chips (2025 Chuseok special)"
    ],
    "knownFor": "Being the amateur who regularly beats professional chefs with clumsy-looking but tasty improvisations.",
    "sources": [
      "https://www.koreajoongangdaily.com/korea/from-cartoonist-to-amateur-tv-cook/11707329",
      "https://en.wikipedia.org/wiki/Kim_Poong",
      "https://www.elle.co.kr/article/1889171",
      "https://news.mtn.co.kr/news-detail/2015063001085945403",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 346,
    "years": "2014–19, 2024–26"
  },
  {
    "id": "sam-kim",
    "name": "Sam Kim",
    "nameKo": "샘킴",
    "seasons": [
      "original",
      "revival"
    ],
    "tagline": "Naturalist Italian chef who lets ingredients speak",
    "bio": "Born Kim Hee-tae, Sam Kim is an Italian-cuisine chef who has run Buonasera and Trattoria Sam Kim, centered on fresh pasta and seasonal produce. He co-hosted a cooking show with Raymon Kim before becoming an original cast member.",
    "specialty": "Italian, fresh pasta, ingredient-first cooking",
    "cuisines": [
      "italian",
      "mediterranean"
    ],
    "flavorBias": {
      "salt": 1,
      "fat": 1,
      "acid": 2,
      "sweet": 1,
      "umami": 1,
      "spice": 0
    },
    "creativity": 1,
    "favoriteIngredients": [
      "pasta",
      "olive oil",
      "garlic",
      "basil",
      "cherry tomato",
      "zucchini",
      "butternut squash",
      "parmesan",
      "lemon",
      "clams",
      "spinach",
      "mushroom",
      "egg"
    ],
    "signatureTechniques": [
      "Minimal seasoning so the main ingredient leads",
      "Fresh pasta and risotto",
      "Vegetable-forward sauces",
      "Gentle cooking that keeps produce bright"
    ],
    "preferredTemplates": [
      "pasta",
      "salad",
      "seared-pan-sauce",
      "stew"
    ],
    "finishingTouches": [
      {
        "ingredient": "olive oil",
        "text": "Finish with a raw drizzle of olive oil off the heat."
      },
      {
        "ingredient": "basil",
        "text": "Tear basil by hand over the dish at the end so it stays green."
      },
      {
        "ingredient": "parmesan",
        "text": "Grate a light snow of parmesan; it should season, not smother."
      }
    ],
    "tips": [
      "Taste each ingredient raw first and decide what it needs, which is often less than you think.",
      "Use seasoning to support the vegetable or fish, never to hide it.",
      "Save a splash of pasta water; it binds the sauce without extra cream.",
      "When a guest wants bold flavor, add one punchy element rather than abandoning balance."
    ],
    "showDishes": [
      "3-Point Shoot-teak (3점 슛테이크), chosen by Seo Jang-hoon (2015)",
      "Sweet pumpkin risotto (2015)"
    ],
    "knownFor": "His gentle 'saint' image and naturalist style, lately with a more competitive, teasing edge.",
    "sources": [
      "https://en.wikipedia.org/wiki/Sam_Kim_(chef)",
      "https://www.esquirekorea.co.kr/article/1909422",
      "https://www.tenasia.co.kr/article/2015110254724",
      "https://www.tenasia.co.kr/article/2016012542114",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 324,
    "years": "2014–19, 2024–26"
  },
  {
    "id": "lee-yeon-bok",
    "name": "Lee Yeon-bok",
    "nameKo": "이연복",
    "seasons": [
      "original",
      "revival"
    ],
    "tagline": "Veteran master of Korean-Chinese wok cooking",
    "bio": "An ethnic-Chinese chef in Korea who began working in a Chinese restaurant at 13 and became the youngest chef at the Republic of China embassy in Seoul at 22. He owns Mokran in Yeonhui-dong, famous for its sweet and sour pork, and holds the most wins in the show's early run.",
    "specialty": "Chinese and Korean-Chinese cuisine",
    "cuisines": [
      "chinese",
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 2,
      "umami": 3,
      "spice": 2
    },
    "creativity": 1,
    "favoriteIngredients": [
      "pork",
      "pork belly",
      "shrimp",
      "squid",
      "chicken",
      "soy sauce",
      "oyster sauce",
      "garlic",
      "ginger",
      "scallion",
      "chili pepper",
      "sesame oil",
      "rice vinegar",
      "sugar",
      "cabbage"
    ],
    "signatureTechniques": [
      "Fierce wok heat and fast stir-frying",
      "Crisp deep-frying",
      "Fast, precise knife work",
      "Balancing sweet, sour and savory sauces",
      "Braised pork belly"
    ],
    "preferredTemplates": [
      "stir-fry",
      "fried-rice",
      "noodle-soup",
      "stew"
    ],
    "finishingTouches": [
      {
        "ingredient": "sesame oil",
        "text": "Swirl a few drops of sesame oil into the wok right before plating."
      },
      {
        "ingredient": "scallion",
        "text": "Toss in scallion at the very end so it wilts but stays green."
      },
      {
        "ingredient": "rice vinegar",
        "text": "Splash vinegar around the hot wok edge for a quick sharp lift."
      }
    ],
    "tips": [
      "Get every ingredient cut and lined up before the wok gets hot; the cooking itself is seconds.",
      "Match seasonings to each other: sweet, sour and salty should reach the tongue together.",
      "Fry twice for coating that stays crisp under sauce.",
      "Cook with a calm mind; rushing shows up in the plate."
    ],
    "showDishes": [
      "Yeonbok-ssam (연복쌈), vegetable and abalone wraps in hand-made wrappers, beating Choi Hyun-seok (2015)",
      "Champon (짬뽕) (2015)",
      "Saero Kkanpung Chicken (새로 깐풍치킨), leftover chicken in kkanpung sauce (2015)"
    ],
    "knownFor": "Being the show's early breakout star and its winningest chef, with lightning-fast Chinese technique.",
    "sources": [
      "https://www.korean-culture.org/eng/webzine/202111/sub04.html",
      "https://www.timeout.com/seoul/restaurants/mokran",
      "https://www.tenasia.co.kr/article/2015050405454",
      "https://www.tenasia.co.kr/article/2015092143944",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 230,
    "years": "2014–19, 2024–25"
  },
  {
    "id": "mikael-ashminov",
    "name": "Mikael (Mihal Ashminov)",
    "nameKo": "미카엘 아쉬미노프",
    "seasons": [
      "original"
    ],
    "tagline": "Bulgarian chef bringing yogurt and herbs to Seoul",
    "bio": "Born in Sofia, Bulgaria, he trained in pastry and hotel management, worked at the Sheraton Sofia, then came to Korea and cooked at the Westin Chosun. He has run the Bulgarian restaurant Zelen since 2006 and was a regular through the original run.",
    "specialty": "Bulgarian and Eastern European home cooking",
    "cuisines": [
      "mediterranean",
      "fusion"
    ],
    "flavorBias": {
      "salt": 1,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 1,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "yogurt",
      "feta",
      "cucumber",
      "dill",
      "garlic",
      "walnut",
      "bell pepper",
      "tomato",
      "paprika",
      "lamb",
      "chicken",
      "butternut squash",
      "olive oil"
    ],
    "signatureTechniques": [
      "Yogurt-based marinades and sauces",
      "Familiar Korean ingredients given an exotic Balkan twist",
      "Hearty soups and slow-cooked stews",
      "Pastry-trained sweet finishes"
    ],
    "preferredTemplates": [
      "stew",
      "salad",
      "sheet-pan",
      "fruit-dessert"
    ],
    "finishingTouches": [
      {
        "ingredient": "yogurt",
        "text": "Spoon cool garlicky yogurt over warm food for contrast."
      },
      {
        "ingredient": "dill",
        "text": "Finish with chopped dill for a fresh, grassy note."
      },
      {
        "ingredient": "walnut",
        "text": "Scatter toasted walnuts for crunch and a gentle bitterness."
      }
    ],
    "tips": [
      "Use yogurt as both marinade and sauce; its acid tenderizes and brightens.",
      "Make a familiar ingredient feel new by changing its seasoning, not its form.",
      "Healthy can still be generous: lean on vegetables, herbs and good dairy.",
      "A squash or pumpkin roasted until sweet can carry a whole plate."
    ],
    "showDishes": [
      "Sweet Pumpkin (스윗 펌킨), chosen by Lee Sun-kyun",
      "Yogurt Chicken (요거닭)",
      "Bulgarian-style beef tripe soup"
    ],
    "knownFor": "Making ordinary fridge ingredients taste exotic with Bulgarian flavors and a health-minded approach.",
    "sources": [
      "https://en.wikipedia.org/wiki/Mihal_Ashminov",
      "https://www.koreatimes.co.kr/lifestyle/people-events/20160719/happy-and-healthy-life-is-my-motto",
      "https://news.tf.co.kr/read/ogmeta/1542426.htm",
      "https://www.tenasia.co.kr/article/2015061676124",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 175,
    "years": "2014–19"
  },
  {
    "id": "hong-seok-cheon",
    "name": "Hong Seok-cheon",
    "nameKo": "홍석천",
    "seasons": [
      "original"
    ],
    "tagline": "Itaewon restaurateur with a Southeast Asian palate",
    "bio": "An entertainer and restaurateur rather than a trained professional chef, he built a cluster of restaurants in Itaewon starting in 2002, including the Thai restaurant My Thai. He was one of the strongest scorers in the show's early episodes.",
    "specialty": "Thai and Southeast Asian flavors",
    "cuisines": [
      "thai",
      "vietnamese",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 3,
      "sweet": 2,
      "umami": 2,
      "spice": 3
    },
    "creativity": 2,
    "favoriteIngredients": [
      "fish sauce",
      "lime",
      "lemongrass",
      "cilantro",
      "chili pepper",
      "coconut milk",
      "shrimp",
      "salmon",
      "garlic",
      "rice noodles",
      "peanut",
      "brown sugar",
      "ground pork"
    ],
    "signatureTechniques": [
      "Balancing hot, sour, salty and sweet",
      "Fragrant broths with lemongrass and lime",
      "Herb-heavy finishing",
      "Comforting meatballs and soups"
    ],
    "preferredTemplates": [
      "curry",
      "noodle-soup",
      "salad",
      "stir-fry"
    ],
    "finishingTouches": [
      {
        "ingredient": "lime",
        "text": "Squeeze lime over at the table so the sourness stays vivid."
      },
      {
        "ingredient": "cilantro",
        "text": "Pile on cilantro leaves and tender stems."
      },
      {
        "ingredient": "peanut",
        "text": "Crush roasted peanuts on top for crunch."
      }
    ],
    "tips": [
      "Taste for four things at once: heat, sour, salt, sweet. Adjust until none dominates.",
      "Add lime and herbs off the heat; cooking them dulls the point.",
      "Fish sauce is your salt; add it in small splashes and taste.",
      "Think about what the guest is going through (tired, hungover) and cook for that."
    ],
    "showDishes": [
      "Haengsa-ui Wanja-nim (행사의 완자님), a meatball dish that beat Mikael's tripe soup",
      "Salmon dish for a Southeast Asian theme (2015)"
    ],
    "knownFor": "Bringing Southeast Asian flavors to the show and racking up points early as a non-professional.",
    "sources": [
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator",
      "https://mediahub.seoul.go.kr/archives/2011025",
      "https://www.tenasia.co.kr/article/2015061676124",
      "https://www.tenasia.co.kr/article/2015082575104"
    ],
    "episodes": 59,
    "years": "2014–16"
  },
  {
    "id": "oh-se-deuk",
    "name": "Oh Se-deuk",
    "nameKo": "오세득",
    "seasons": [
      "original"
    ],
    "tagline": "Farm-to-table French chef with a quirky wit",
    "bio": "Owner-chef of the French restaurant July in Seoul's Seorae Village, opened around 2007, and of farm-sourced spinoffs. He is known for scouring the country for produce from farmers and has also judged on Korean Food Battle.",
    "specialty": "French cooking with Korean produce",
    "cuisines": [
      "french",
      "korean",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 1,
      "sweet": 1,
      "umami": 3,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "pork belly",
      "shrimp",
      "seaweed",
      "butter",
      "shallot",
      "white wine",
      "thyme",
      "mushroom",
      "potato",
      "chicken",
      "curry powder",
      "white fish",
      "anchovy"
    ],
    "signatureTechniques": [
      "Pairing Korean fermented seafood with French technique",
      "Butter-enriched pan sauces",
      "Fritters and crisp coatings",
      "Sourcing the best seasonal produce"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "noodles",
      "curry",
      "pancake"
    ],
    "finishingTouches": [
      {
        "ingredient": "seaweed",
        "text": "Crumble toasted laver over the top for savory depth."
      },
      {
        "ingredient": "butter",
        "text": "Mount a cold knob of butter into the sauce at the end for gloss."
      },
      {
        "ingredient": "chives",
        "text": "Snip chives finely over the plate for a mild onion note."
      }
    ],
    "tips": [
      "A spoonful of fermented seafood can do the work of a long-simmered stock.",
      "Start with the best produce you can find; technique only polishes it.",
      "Finish sauces with cold butter off the heat so they emulsify instead of splitting.",
      "Keep it fun: a playful name can make a guest smile before the first bite."
    ],
    "showDishes": [
      "Changnan-honey (창난하니), noodles stir-fried with salted pollack-gut jeotgal and pork belly (2015)",
      "Dwae.Sae.Gim (돼.새.김), pork and shrimp with a laver sauce (2016)",
      "Chicken Thai curry with chili fritters (2019)"
    ],
    "knownFor": "His offbeat humor and inventive mixes of Korean fermented ingredients with French cooking.",
    "sources": [
      "https://www.vogue.co.kr/2015/03/10/%EC%98%A4%EC%9E%AC%EB%B2%8C-%EC%98%A4%EC%84%B8%EB%93%9D%EC%9D%98-%EB%82%AD%EB%A7%8C-%EC%8B%9C%EB%8C%80",
      "https://magazine.hankyung.com/business/article/201512049982b",
      "https://www.tenasia.co.kr/article/2016011100264",
      "https://www.osen.co.kr/article/G1111117197",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 176,
    "years": "2014–19"
  },
  {
    "id": "lee-won-il",
    "name": "Lee Won-il",
    "nameKo": "이원일",
    "seasons": [
      "original"
    ],
    "tagline": "Korean flavors reworked with a modern hand",
    "bio": "A chef associated with traditional Korean flavors given a modern update, he became widely known as a regular in the show's first two seasons. On the show he leaned on Korean pantry staples like doenjang inside Western and Chinese-style formats.",
    "specialty": "Modern Korean",
    "cuisines": [
      "korean",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 1,
      "sweet": 2,
      "umami": 3,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "doenjang",
      "gochujang",
      "rice",
      "chicken breast",
      "honey",
      "butter",
      "onion",
      "zucchini",
      "potato",
      "ground beef",
      "sesame oil",
      "scallion"
    ],
    "signatureTechniques": [
      "Doenjang used in non-Korean formats",
      "Sous-vide style gentle cooking of lean meat",
      "Rice bowls and rice burgers",
      "Sweet-savory glazes"
    ],
    "preferredTemplates": [
      "rice-bowl",
      "noodles",
      "stir-fry",
      "seared-pan-sauce"
    ],
    "finishingTouches": [
      {
        "ingredient": "sesame oil",
        "text": "Finish with a few drops of sesame oil for nutty aroma."
      },
      {
        "ingredient": "honey",
        "text": "Brush a thin honey-butter glaze over the top for shine."
      },
      {
        "ingredient": "scallion",
        "text": "Add a scatter of fine scallion for freshness."
      }
    ],
    "tips": [
      "Toast doenjang in oil before saucing; it deepens and loses its raw edge.",
      "Cook lean chicken gently and slowly so it stays juicy.",
      "Balance a Korean base with one Western element so both are recognizable.",
      "Rice can be a bun, a crust or a bowl; think beyond the side dish."
    ],
    "showDishes": [
      "Jjang-jjang-myeon (짱짱면), a doenjang take on jjajang noodles (2015)",
      "Honey Butter Jing (허니버터징), a vegetable rice bowl (2015)",
      "Boss's Rice Burger (사장님 라이스 버거) (2015)"
    ],
    "knownFor": "Pulling Korean fermented flavors into fusion formats, and an early sous-vide chicken breast dish.",
    "sources": [
      "https://www.tenasia.co.kr/article/2015101979724",
      "https://www.hankyung.com/amp/2015051102437",
      "https://www.tenasia.co.kr/article/2015112334444",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 68,
    "years": "2014–17"
  },
  {
    "id": "raymon-kim",
    "name": "Raymon Kim",
    "nameKo": "레이먼킴",
    "seasons": [
      "original"
    ],
    "tagline": "Korean-Canadian chef of hearty Western plates",
    "bio": "A Seoul-born Korean-Canadian chef and TV personality who co-hosted Sam and Raymon Cooking Time with Sam Kim and has run Table on the Moon. He was a main chef across seasons 2 to 4, with wins on meat-centric and American-themed rounds.",
    "specialty": "Western and American-style cooking",
    "cuisines": [
      "american",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 3,
      "acid": 1,
      "sweet": 2,
      "umami": 2,
      "spice": 1
    },
    "creativity": 1,
    "favoriteIngredients": [
      "pork",
      "beef",
      "bacon",
      "potato",
      "onion",
      "butter",
      "garlic",
      "black pepper",
      "bread",
      "cheddar",
      "worcestershire",
      "brown sugar"
    ],
    "signatureTechniques": [
      "Showcasing different cuts of the same animal",
      "Hearty, nostalgic American flavors",
      "Pan-roasting and basting meat"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "sheet-pan",
      "toast"
    ],
    "finishingTouches": [
      {
        "ingredient": "black pepper",
        "text": "Crack coarse black pepper over the meat right before serving."
      },
      {
        "ingredient": "butter",
        "text": "Baste the meat with foaming butter and garlic in the last minute."
      }
    ],
    "tips": [
      "Treat each cut differently; a tender cut wants speed, a tougher one wants time.",
      "Comfort food wins when it tastes like a memory; ask the eater what they miss.",
      "Rest the meat before slicing so the juices stay put."
    ],
    "showDishes": [
      "Special Pork Three Brothers (특수돼지 삼형제), beating Sam Kim (2019)",
      "Back to the America (백 투 더 아메리카), beating Song Hoon on an American-food theme (2019)"
    ],
    "knownFor": "Generous meat dishes and American-style comfort food in the later original seasons.",
    "sources": [
      "https://en.wikipedia.org/wiki/Raymon_Kim",
      "https://www.topstarnews.net/news/articleView.html?idxno=693553",
      "https://www.topstarnews.net/news/articleView.html?idxno=696832",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 136,
    "years": "2014–19"
  },
  {
    "id": "yoo-hyun-soo",
    "name": "Yoo Hyun-soo",
    "nameKo": "유현수",
    "seasons": [
      "original"
    ],
    "tagline": "Hanok fine dining that modernizes temple food and hansik",
    "bio": "Owner-chef of Dooreyoo, a Korean fine-dining restaurant in a converted hanok in Gahoe-dong, Seoul, created with the long-running Milyang-food restaurant Doore. A regular from 2017 to 2019 (138 episodes), with TV appearances described as a way to push Korean cuisine forward.",
    "specialty": "Progressive Korean fine dining rooted in temple food and hanjeongsik",
    "cuisines": [
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 1,
      "sweet": 1,
      "umami": 3,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "doenjang",
      "gochujang",
      "soy sauce",
      "perilla leaf",
      "sesame oil",
      "rice",
      "napa cabbage",
      "radish",
      "beef",
      "white fish",
      "mushroom",
      "garlic"
    ],
    "signatureTechniques": [
      "Seasonal Korean tasting-menu thinking",
      "Temple-food restraint: clean, layered savory flavors",
      "Fermented sauces used with precision",
      "Design-minded plating"
    ],
    "preferredTemplates": [
      "stew",
      "rice-bowl",
      "salad"
    ],
    "finishingTouches": [
      {
        "ingredient": "perilla leaf",
        "text": "Slice perilla into fine ribbons over the dish for a minty, herbal note."
      },
      {
        "ingredient": "sesame oil",
        "text": "Finish with a little toasted sesame oil."
      }
    ],
    "tips": [
      "Let a good fermented sauce be the backbone; it brings salt and depth in one step.",
      "Cook with the season: what is cheapest right now usually tastes best.",
      "Elevate a homestyle dish through cleaner cuts and plating, not more ingredients."
    ],
    "showDishes": [],
    "knownFor": "Bringing Korean fine-dining technique to 15-minute fridge battles across three seasons.",
    "sources": [
      "https://v.daum.net/v/oykNVYjXnX?f=p",
      "https://www.harpersbazaar.co.kr/article/37814",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 138,
    "years": "2017–19"
  },
  {
    "id": "jung-chang-wook",
    "name": "Jung Chang-wook",
    "nameKo": "정창욱",
    "seasons": [
      "original"
    ],
    "tagline": "The 'flavor thug' of bold, punchy plates",
    "bio": "A regular in the show's first season, nicknamed 'mat-kkangpae' (flavor thug) for how hard his dishes hit. On the show he was known for direct, strongly seasoned food, including the first pasta dish of the series.",
    "specialty": "Bistro-style Western with Korean ingredients",
    "cuisines": [
      "fusion",
      "korean",
      "italian"
    ],
    "flavorBias": {
      "salt": 3,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 3,
      "spice": 2
    },
    "creativity": 2,
    "favoriteIngredients": [
      "pasta",
      "kimchi",
      "rice",
      "curry powder",
      "garlic",
      "chili pepper",
      "pork",
      "butter",
      "radish",
      "soy sauce",
      "scallion"
    ],
    "signatureTechniques": [
      "Using kimchi brine (dongchimi) as a pasta seasoning",
      "Crispy rice (nurungji) textures",
      "Big, direct seasoning"
    ],
    "preferredTemplates": [
      "pasta",
      "noodles",
      "fried-rice"
    ],
    "finishingTouches": [
      {
        "ingredient": "chili pepper",
        "text": "Slice fresh chili over the top for a sharp hit."
      },
      {
        "ingredient": "radish",
        "text": "Add crisp, cold radish slices to cut through rich sauce."
      }
    ],
    "tips": [
      "Pickling and kimchi liquids are ready-made seasoning; use them like stock with acid built in.",
      "Season boldly and taste often; timid food loses in a 15-minute battle.",
      "Contrast textures: something crisp on top of something saucy."
    ],
    "showDishes": [
      "Dongpa-myeon (동파면), a dongchimi-seasoned pasta that beat Oh Se-deuk (2015)",
      "A curry-and-nurungji dish that beat Choi Hyun-seok (2015)"
    ],
    "knownFor": "His 'flavor thug' nickname and a run of eight wins, including one over Lee Yeon-bok.",
    "sources": [
      "https://www.osen.co.kr/article/G1110226706",
      "https://m.etnews.com/20150602000026",
      "https://www.tenasia.co.kr/article/2015081757364",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 35,
    "years": "2014–16"
  },
  {
    "id": "park-joon-woo",
    "name": "Park Joon-woo",
    "nameKo": "박준우",
    "seasons": [
      "original"
    ],
    "tagline": "Food writer and walking encyclopedia of cuisine",
    "bio": "A food columnist and writer who studied in Belgium and learned to cook from books rather than formal training. He was runner-up on MasterChef Korea season 1 in 2012 and joined the show's first season.",
    "specialty": "Exotic European home cooking",
    "cuisines": [
      "french",
      "mediterranean",
      "fusion"
    ],
    "flavorBias": {
      "salt": 1,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "eggplant",
      "mushroom",
      "parmesan",
      "butter",
      "garlic",
      "thyme",
      "white wine",
      "potato",
      "onion",
      "dijon mustard",
      "bread"
    ],
    "signatureTechniques": [
      "Oven-roasting vegetables until silky",
      "Drawing on food history for ideas",
      "Cooking from whatever is in the fridge"
    ],
    "preferredTemplates": [
      "sheet-pan",
      "toast",
      "salad"
    ],
    "finishingTouches": [
      {
        "ingredient": "thyme",
        "text": "Strip fresh thyme leaves over roasted vegetables."
      },
      {
        "ingredient": "dijon mustard",
        "text": "Whisk a little mustard into the pan juices for a tangy sauce."
      }
    ],
    "tips": [
      "Read about where a dish comes from; it often explains why the technique works.",
      "Roast eggplant fully until it collapses; underdone eggplant is spongy and bitter.",
      "Cook with what is already there; the fridge is the brief."
    ],
    "showDishes": [
      "Gaji-gaji Handa (가지가지 한다), an eggplant dish for an 'unbelievably exotic' theme (2015)"
    ],
    "knownFor": "Deep knowledge of ingredients and food history, and exotic-leaning dishes.",
    "sources": [
      "https://www.osen.co.kr/article/G1110185049",
      "https://www.tenasia.co.kr/article/2015081165654",
      "https://seoul.co.kr/news/life/2012/07/23/20120723800110",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 30,
    "years": "2014–16"
  },
  {
    "id": "lee-chan-oh",
    "name": "Lee Chan-oh",
    "nameKo": "이찬오",
    "seasons": [
      "original"
    ],
    "tagline": "The unhurried plating perfectionist of season 1",
    "bio": "One of the early regular chefs of the original run (42 episodes), and owner-chef of the restaurant Manu Terrace. On the show: known for cooking at an unhurried pace and refusing to rush the knife work, yet still finishing on time.",
    "specialty": "Contemporary Western bistro cooking, plating-focused",
    "cuisines": [
      "fusion",
      "italian"
    ],
    "flavorBias": {
      "salt": 1,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "olive oil",
      "butter",
      "lemon",
      "shallot",
      "white fish",
      "cherry tomato",
      "parsley",
      "garlic"
    ],
    "signatureTechniques": [
      "Calm, deliberate pacing even against the clock",
      "Precise, pretty knife work",
      "Plating as part of the flavor"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "salad"
    ],
    "finishingTouches": [
      {
        "ingredient": "parsley",
        "text": "Finish with finely chopped parsley for color and freshness."
      },
      {
        "ingredient": "lemon",
        "text": "A final squeeze of lemon wakes up the whole plate."
      }
    ],
    "tips": [
      "Do not let the clock rush your knife; neat cuts cook evenly.",
      "Plan the plate before you start, then work steadily toward it.",
      "A clean, simple plate reads as confident."
    ],
    "showDishes": [],
    "knownFor": "Staying famously calm and slicing everything beautifully while rival chefs urged a faster pace, then finishing a 10-minute battle in about 8.",
    "sources": [
      "https://www.tenasia.co.kr/article/2015091419664",
      "https://sports.khan.co.kr/article/201712071315003",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 42,
    "years": "2014–16"
  },
  {
    "id": "lee-jae-hoon",
    "name": "Lee Jae-hoon",
    "nameKo": "이재훈",
    "seasons": [
      "original"
    ],
    "tagline": "Italian-trained chef who took on Lee Yeon-bok in Chinese",
    "bio": "Italian chef who joined in the 2016 specials and was a regular in 2017. Runs the restaurant 있을 재 (Itteul Jae), named together with its manager Lee Jae-ho; the cooking there draws on Italian cuisine without being limited to it.",
    "specialty": "Italian-inspired modern cooking",
    "cuisines": [
      "italian"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "pasta",
      "olive oil",
      "garlic",
      "parmesan",
      "tomato",
      "basil",
      "clams",
      "red pepper flakes",
      "white wine",
      "lemon"
    ],
    "signatureTechniques": [
      "Italian technique as a base, not a cage",
      "Emulsified pasta sauces",
      "Fearless off-genre challenges"
    ],
    "preferredTemplates": [
      "pasta",
      "seared-pan-sauce"
    ],
    "finishingTouches": [
      {
        "ingredient": "red pepper flakes",
        "text": "A pinch of chili flakes adds gentle warmth to oily pasta."
      },
      {
        "ingredient": "parmesan",
        "text": "Grate parmesan over at the table."
      }
    ],
    "tips": [
      "Master one cuisine's basics and you can borrow from others with confidence.",
      "Emulsify oil, pasta water and cheese by tossing hard off the heat.",
      "Garlic should turn pale gold, never brown, in a quick oil sauce."
    ],
    "showDishes": [],
    "knownFor": "Choosing to fight veteran Lee Yeon-bok on Chinese food rather than on Italian home turf in a first match (2017).",
    "sources": [
      "https://guide.michelin.com/kr/ko/article/people/italian-cuisine-jae-chef-lee-jae-hun",
      "https://www.busan.com/view/busan/view.php?code=20170626000117",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 30,
    "years": "2014–17"
  },
  {
    "id": "song-hoon",
    "name": "Song Hoon",
    "nameKo": "송훈",
    "seasons": [
      "original"
    ],
    "tagline": "CIA-trained chef of New York fine dining",
    "bio": "A Culinary Institute of America graduate who worked as a sous chef in a Michelin three-star New York kitchen before returning to Korea. He judged on MasterChef Korea 4 and was a main chef in the show's 2019 season.",
    "specialty": "American and New York fine dining",
    "cuisines": [
      "american",
      "french"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "steak",
      "beef",
      "cabbage",
      "butter",
      "shallot",
      "garlic",
      "thyme",
      "dijon mustard",
      "potato",
      "ground beef",
      "tomato",
      "red wine"
    ],
    "signatureTechniques": [
      "Steak cookery and resting",
      "Elevating humble vegetables like cabbage",
      "Classic sauces"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "sheet-pan",
      "pasta"
    ],
    "finishingTouches": [
      {
        "ingredient": "butter",
        "text": "Finish the pan sauce with butter for a glossy coat."
      },
      {
        "ingredient": "thyme",
        "text": "Baste with thyme sprigs in the last minute."
      }
    ],
    "tips": [
      "Char cabbage hard in a pan; it turns sweet and meaty.",
      "Pat steak dry and salt it early for a better crust.",
      "Deglaze the fond; the browned bits are the sauce."
    ],
    "showDishes": [
      "Bonjour Cabbage (봉주르 캐비지), a beef sirloin and cabbage dish that beat Kim Poong (2019)",
      "Meatballs in Hollywood (할리우드에서 미트볼을) (2019)"
    ],
    "knownFor": "Bringing New York fine-dining polish to the final original season.",
    "sources": [
      "https://www.wikitree.co.kr/articles/1113937",
      "https://www.topstarnews.net/news/articleView.html?idxno=696832",
      "https://www.starnewskorea.com/star/2026/01/25/2026012318002441408",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 28,
    "years": "2019"
  },
  {
    "id": "kim-seung-min",
    "name": "Kim Seung-min",
    "nameKo": "김승민",
    "seasons": [
      "original"
    ],
    "tagline": "MasterChef Korea's first champion, a home cook made good",
    "bio": "Former systems engineer from Incheon who won the first season of MasterChef Korea (2012). A regular chef in 2019 (12 episodes), cooking thoughtful home-style food built around the person eating it.",
    "specialty": "Home-style cooking with Japanese touches (hotpots, broths)",
    "cuisines": [
      "japanese",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 1,
      "sweet": 1,
      "umami": 3,
      "spice": 1
    },
    "creativity": 1,
    "favoriteIngredients": [
      "dashi",
      "soy sauce",
      "ground chicken",
      "ground pork",
      "udon",
      "napa cabbage",
      "mushroom",
      "tofu",
      "scallion",
      "egg"
    ],
    "signatureTechniques": [
      "One-pot hotpots with many components",
      "Meatballs with a soft, creamy texture",
      "Mixing crisp and tender noodle textures"
    ],
    "preferredTemplates": [
      "stew",
      "noodle-soup"
    ],
    "finishingTouches": [
      {
        "ingredient": "scallion",
        "text": "Add a handful of scallion to the pot just before serving."
      },
      {
        "ingredient": "egg",
        "text": "Crack an egg into the simmering pot and let it barely set."
      }
    ],
    "tips": [
      "A hotpot is fun because everyone picks their favorite bite; give it variety.",
      "Fold a little tofu into meatballs to keep them soft.",
      "Crisp a portion of the noodles for contrast with the soft ones."
    ],
    "showDishes": [
      "Nabe-ro Ikyung (나베로 이경), a chanko-style hotpot with meatballs and noodles, beating Kim Poong (2019)"
    ],
    "knownFor": "Facing Kim Poong for the first time in 2019, and cooking for actor Lee Yi-kyung's self-taught bachelor palate alongside Oh Se-deuk.",
    "sources": [
      "https://wikipedia.com/wiki/MasterChef_Korea",
      "https://www.osen.co.kr/article/G1111117197",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 12,
    "years": "2019"
  },
  {
    "id": "jung-ji-seon",
    "name": "Jung Ji-seon",
    "nameKo": "정지선",
    "seasons": [
      "original",
      "revival"
    ],
    "tagline": "The dim sum queen of Chinese cuisine",
    "bio": "A Chinese-cuisine chef who runs Tien Mi Mi, aiming for authentic Chinese flavor with her own twist, and whose specialty is dim sum. She joined the original run in 2018 and returned for the revival, and also competed on Culinary Class Wars.",
    "specialty": "Chinese, dim sum",
    "cuisines": [
      "chinese",
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 1,
      "sweet": 2,
      "umami": 3,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "dumpling wrappers",
      "ground pork",
      "shrimp",
      "scallion",
      "ginger",
      "soy sauce",
      "oyster sauce",
      "sesame oil",
      "rice cake",
      "cabbage",
      "shiitake",
      "garlic"
    ],
    "signatureTechniques": [
      "Dim sum folding and pleating",
      "Steaming and pan-frying dumplings",
      "Bringing Korean ingredients into Chinese formats"
    ],
    "preferredTemplates": [
      "stir-fry",
      "pancake",
      "noodle-soup"
    ],
    "finishingTouches": [
      {
        "ingredient": "chili crisp",
        "text": "Spoon chili crisp beside dumplings for dipping."
      },
      {
        "ingredient": "rice vinegar",
        "text": "Serve with black-vinegar style dipping sauce; rice vinegar with soy works at home."
      }
    ],
    "tips": [
      "Keep dumpling filling cold and well mixed so it stays juicy.",
      "Pan-fry then steam for a crisp bottom and tender top.",
      "Seal wrappers firmly; a leak lets the juice out."
    ],
    "showDishes": [
      "Siraegi songpyeon and pan-fried rice cakes (2025 Chuseok special)"
    ],
    "knownFor": "Dim sum mastery and a strong Chinese-cuisine presence in the revival.",
    "sources": [
      "https://www.heraldk.com/article/2025083106000007426",
      "https://ko.wikipedia.org/wiki/%EB%83%89%EC%9E%A5%EA%B3%A0%EB%A5%BC_%EB%B6%80%ED%83%81%ED%95%B4",
      "https://www.elle.co.kr/article/1889171",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 23,
    "years": "2018, 2024–25"
  },
  {
    "id": "edward-lee",
    "name": "Edward Lee",
    "nameKo": "에드워드 리",
    "seasons": [
      "revival"
    ],
    "tagline": "Kentucky chef where Korean meets the American South",
    "bio": "A New York-born Korean American chef who moved to Louisville in 2002 and took over 610 Magnolia, known for a modern take on the Southern table with Korean influences. He gained wide fame in Korea through Culinary Class Wars and appeared in the revival.",
    "specialty": "Southern American with Korean influence",
    "cuisines": [
      "american",
      "korean",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 2,
      "umami": 3,
      "spice": 2
    },
    "creativity": 3,
    "favoriteIngredients": [
      "pork belly",
      "bacon",
      "egg",
      "crab",
      "kimchi",
      "gochujang",
      "butter",
      "brown sugar",
      "corn",
      "rice",
      "apple cider vinegar",
      "pickles"
    ],
    "signatureTechniques": [
      "Fusing Korean ferments with Southern staples",
      "Silky egg custards and steamed eggs",
      "Pickling and quick brines",
      "Sweet-smoky glazes"
    ],
    "preferredTemplates": [
      "egg-dish",
      "rice-bowl",
      "seared-pan-sauce",
      "tacos"
    ],
    "finishingTouches": [
      {
        "ingredient": "pickles",
        "text": "Serve a few quick pickles alongside to cut through richness."
      },
      {
        "ingredient": "scallion",
        "text": "Shower with scallion for a sharp green finish."
      }
    ],
    "tips": [
      "Salted shrimp or other Korean ferments can season a custard better than plain salt.",
      "Pair something smoky and sweet with something sour and fermented.",
      "Cook from your own story; mixing heritages is a flavor strategy, not a gimmick."
    ],
    "showDishes": [
      "An egg custard with crab stock and salted-shrimp cream, introduced as 'Eggward Lee' (2024 premiere)"
    ],
    "knownFor": "Bringing his Culinary Class Wars runner-up fame and Korean-Southern style to the revival, including a rematch with Kwon Sung-jun.",
    "sources": [
      "https://en.wikipedia.org/wiki/Edward_Lee_(chef)",
      "https://610magnolia.com/",
      "https://enews.imbc.com/News/ViewAmp/446754",
      "https://newsseoul.co.kr/news/view/1065583822974769",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 10,
    "years": "2024–26"
  },
  {
    "id": "choi-kang-rok",
    "name": "Choi Kang-rok",
    "nameKo": "최강록",
    "seasons": [
      "revival"
    ],
    "tagline": "The self-described 'braising man' of Japanese cooking",
    "bio": "Won MasterChef Korea season 2 in 2013, later studied at the Tsuji Culinary Institute, and has run Japanese-style restaurants in Seoul. He won Culinary Class Wars season 2 and is famous for his love of braising.",
    "specialty": "Japanese, braising (nimono)",
    "cuisines": [
      "japanese",
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 1,
      "sweet": 2,
      "umami": 3,
      "spice": 0
    },
    "creativity": 2,
    "favoriteIngredients": [
      "soy sauce",
      "mirin",
      "cooking sake",
      "dashi",
      "sugar",
      "ginger",
      "daikon",
      "white fish",
      "pork belly",
      "tofu",
      "sesame oil",
      "perilla leaf",
      "egg"
    ],
    "signatureTechniques": [
      "Slow, glossy soy-mirin braises",
      "Depth over speed",
      "Nutty perilla and sesame oils as accents",
      "Japanese course-style plating"
    ],
    "preferredTemplates": [
      "stew",
      "rice-bowl",
      "egg-dish"
    ],
    "finishingTouches": [
      {
        "ingredient": "ginger",
        "text": "Top braised dishes with fine threads of fresh ginger."
      },
      {
        "ingredient": "sesame oil",
        "text": "Finish with a few drops of toasted oil for a nutty aroma."
      }
    ],
    "tips": [
      "Braise at a bare simmer and let the liquid reduce to a glaze.",
      "Season the braising liquid lightly at first; it concentrates as it cooks.",
      "Let braised food cool in its liquid so it absorbs more flavor."
    ],
    "showDishes": [
      "'Tto Naya, Deulgireum' (또 나야, 들기름), a perilla-oil dish against Jung Ho-young (2025)"
    ],
    "knownFor": "His devotion to braising, which earned him the self-styled nickname Joreem-ping (braising-ping).",
    "sources": [
      "https://cm.asiae.co.kr/en/article/2026011901324336783",
      "https://www.tatlerasia.com/dining/others/facts-about-chef-choi-kang-rok-culinary-class-wars-2",
      "https://www.hankyung.com/article/202501108049H",
      "https://v.daum.net/v/20241104190401676",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 18,
    "years": "2024–26"
  },
  {
    "id": "kwon-sung-jun",
    "name": "Kwon Sung-jun (Napoli Matfia)",
    "nameKo": "권성준",
    "seasons": [
      "revival"
    ],
    "tagline": "Culinary Class Wars champ of Neapolitan pasta",
    "bio": "The winner of Culinary Class Wars season 1, competing as 'Napoli Matfia'. He runs Via Toledo in Yongsan, focused on Neapolitan-inspired Italian food and fresh pasta, and has been a core chef of the revival.",
    "specialty": "Neapolitan Italian, fresh pasta",
    "cuisines": [
      "italian"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "pasta",
      "olive oil",
      "garlic",
      "tomato",
      "canned tomato",
      "parmesan",
      "mozzarella",
      "basil",
      "pistachio",
      "lemon",
      "anchovy",
      "clams",
      "ricotta"
    ],
    "signatureTechniques": [
      "Fresh pasta shaped by hand",
      "Tight, glossy emulsified sauces",
      "Nut pestos and creams",
      "Southern Italian simplicity"
    ],
    "preferredTemplates": [
      "pasta",
      "salad",
      "fruit-dessert"
    ],
    "finishingTouches": [
      {
        "ingredient": "pistachio",
        "text": "Scatter chopped pistachio for color and crunch."
      },
      {
        "ingredient": "basil",
        "text": "Tuck whole basil leaves in at the end."
      },
      {
        "ingredient": "olive oil",
        "text": "Finish with a ribbon of raw olive oil."
      }
    ],
    "tips": [
      "Finish pasta in the sauce for the last minute so it absorbs flavor.",
      "Fewer ingredients, better quality: Neapolitan food rewards restraint.",
      "Blitz toasted nuts with oil and cheese for a quick pesto that is not basil."
    ],
    "showDishes": [
      "Pistachio Ascendio (피스타치오 아센디오) (2025)"
    ],
    "knownFor": "Confident, competitive duels and winning streaks, plus a rematch victory over Edward Lee.",
    "sources": [
      "https://www.esquirekorea.co.kr/article/1909422",
      "https://www.koreatimes.co.kr/www/culture/2024/10/141_384779.html",
      "https://v.daum.net/v/20250119223521059",
      "https://newsseoul.co.kr/news/view/1065583822974769",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 88,
    "years": "2024–26"
  },
  {
    "id": "park-eun-young",
    "name": "Park Eun-young",
    "nameKo": "박은영",
    "seasons": [
      "revival"
    ],
    "tagline": "The 'goddess of Chinese cuisine' with modern twists",
    "bio": "A Chinese-cuisine specialist who trained in hotel cooking, worked at the Grand Ambassador Seoul, and won an award at a Lee Kum Kee competition in Hong Kong. She was a Culinary Class Wars season 1 standout and runs her own Chinese restaurant, Nuwa.",
    "specialty": "Modern Chinese",
    "cuisines": [
      "chinese",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 2,
      "umami": 3,
      "spice": 2
    },
    "creativity": 2,
    "favoriteIngredients": [
      "pork belly",
      "crab",
      "shrimp",
      "egg",
      "dumpling wrappers",
      "soy sauce",
      "oyster sauce",
      "ginger",
      "scallion",
      "cilantro",
      "star anise",
      "chili pepper",
      "sesame oil"
    ],
    "signatureTechniques": [
      "Reworking classic Chinese dishes into new forms",
      "Dongpo-style braised pork",
      "Silky egg and crab dishes",
      "Fresh herb salads to balance richness"
    ],
    "preferredTemplates": [
      "stir-fry",
      "egg-dish",
      "stew",
      "fried-rice"
    ],
    "finishingTouches": [
      {
        "ingredient": "cilantro",
        "text": "Top with a quick cilantro salad dressed in vinegar."
      },
      {
        "ingredient": "chili crisp",
        "text": "Dot chili crisp over silky dishes for heat and texture."
      }
    ],
    "tips": [
      "Know the classic version well before you twist it.",
      "Balance a rich braise with something raw, herbal and sour.",
      "Fold crab or seafood into eggs at the very end so both stay tender."
    ],
    "showDishes": [
      "Ge Seotgeora (게 섰거라), fu yung crab with cilantro salad (2025)"
    ],
    "knownFor": "High energy, fierce competitiveness, a 2025 champion-final run against Choi Hyun-seok, and winning streaks.",
    "sources": [
      "https://www.esquirekorea.co.kr/article/1909422",
      "https://www.koreatimes.co.kr/amp/lifestyle/people-events/20161003/park-wins-at-chinese-culinary-competition",
      "https://www.fnnews.com/news/202507280550566376",
      "https://www.mt.co.kr/entertainment/2026/01/18/2026011814517268232",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 70,
    "years": "2024–26"
  },
  {
    "id": "yoon-nam-no",
    "name": "Yoon Nam-no",
    "nameKo": "윤남노",
    "seasons": [
      "revival"
    ],
    "tagline": "Butter-loving bistronomy chef with big energy",
    "bio": "Competed as 'Cooking Maniac' on Culinary Class Wars and runs bistronomy-style restaurants in Seoul that pair classic French technique with seasonal Korean ingredients. He has been a revival regular since 2024.",
    "specialty": "French technique with Korean ingredients",
    "cuisines": [
      "french",
      "korean",
      "fusion"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 3,
      "acid": 1,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 3,
    "favoriteIngredients": [
      "butter",
      "steak",
      "beef",
      "shallot",
      "garlic",
      "thyme",
      "heavy cream",
      "potato",
      "mushroom",
      "white wine",
      "doenjang",
      "scallion"
    ],
    "signatureTechniques": [
      "Butter basting and beurre-based sauces",
      "Showy fire and smoke presentations",
      "Korean seasonal ingredients in French dishes"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "sheet-pan",
      "pasta"
    ],
    "finishingTouches": [
      {
        "ingredient": "butter",
        "text": "Spoon brown butter over the plate just before serving."
      },
      {
        "ingredient": "chives",
        "text": "Snip chives over rich dishes to brighten them."
      }
    ],
    "tips": [
      "Brown butter adds nuttiness; take it off the heat the moment it smells toasty.",
      "Smoke and fire are seasoning too; a quick char can stand in for a sauce.",
      "Pair one French technique with one Korean seasonal ingredient."
    ],
    "showDishes": [
      "Yoon-mam-no (윤맘노) (2025)",
      "A hammer-shaped meat dish finished with straw-fire smoke (2025)"
    ],
    "knownFor": "Blunt, passionate reactions, a love of butter, and a famous losing streak against Kim Poong.",
    "sources": [
      "https://www.esquirekorea.co.kr/article/1909422",
      "https://www.topstarnews.net/news/articleView.html?idxno=15890950",
      "https://www.osen.co.kr/article/G1112603039",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 80,
    "years": "2024–26"
  },
  {
    "id": "son-jong-won",
    "name": "Son Jong-won",
    "nameKo": "손종원",
    "seasons": [
      "revival"
    ],
    "tagline": "Michelin-starred chef of refined Korean and French",
    "bio": "Executive chef of two Michelin-starred restaurants, L'Amant Secret and Eatanic Garden, the latter exploring Korean gastronomy. He joined the revival before breaking out further as a White Spoon chef on Culinary Class Wars season 2.",
    "specialty": "Modern Korean and French fine dining",
    "cuisines": [
      "korean",
      "french",
      "fusion"
    ],
    "flavorBias": {
      "salt": 1,
      "fat": 2,
      "acid": 2,
      "sweet": 2,
      "umami": 2,
      "spice": 1
    },
    "creativity": 3,
    "favoriteIngredients": [
      "rice",
      "milk",
      "heavy cream",
      "mint",
      "chocolate",
      "butter",
      "scallops",
      "white fish",
      "radish",
      "perilla leaf",
      "doenjang",
      "lemon"
    ],
    "signatureTechniques": [
      "Fine-dining precision in 15 minutes",
      "Korean ingredients through French technique",
      "Playful desserts from unexpected flavors",
      "Methodical, engineering-like planning"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "fruit-dessert",
      "salad"
    ],
    "finishingTouches": [
      {
        "ingredient": "mint",
        "text": "Garnish with a few small mint leaves for a cool lift."
      },
      {
        "ingredient": "lemon",
        "text": "Finish with lemon zest to keep rich plates light."
      }
    ],
    "tips": [
      "Plan the dish in steps before you start the clock.",
      "Rice pudding is a blank canvas for any flavor a guest loves.",
      "Restraint reads as luxury: one sauce, one garnish, precise cooking."
    ],
    "showDishes": [
      "Mint-chocolate rice pudding (민초라이스푸딩) for Tiffany"
    ],
    "knownFor": "Polished fine-dining cooking and outsized popularity among revival viewers.",
    "sources": [
      "https://www.tatlerasia.com/lifestyle/entertainment/culinary-class-wars-2-son-jong-won",
      "https://guide.michelin.com/kr/en/article/people/chef-son-jong-won-s-seoul-is-creative-refined-and-inspiring",
      "https://www.elle.co.kr/article/1894559",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 79,
    "years": "2024–26"
  },
  {
    "id": "im-tae-hoon",
    "name": "Im Tae-hoon",
    "nameKo": "임태훈",
    "seasons": [
      "revival"
    ],
    "tagline": "Delivery rider turned Chinese-restaurant chef",
    "bio": "Started in Chinese food as a delivery worker and worked his way up, learning from the books of masters Yeo Kyung-rae and Yeo Kyung-ok. He runs the Chinese restaurant Doryang in Seoul and reached the top 15 of Culinary Class Wars as the 'Iron Delivery Box Chef'.",
    "specialty": "Chinese, Korean-Chinese",
    "cuisines": [
      "chinese",
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 2,
      "umami": 3,
      "spice": 2
    },
    "creativity": 1,
    "favoriteIngredients": [
      "crab",
      "mushroom",
      "bok choy",
      "pork",
      "shrimp",
      "garlic",
      "ginger",
      "scallion",
      "chili pepper",
      "soy sauce",
      "rice vinegar",
      "sugar",
      "black bean"
    ],
    "signatureTechniques": [
      "Yuxiang (fish-fragrant) sweet-sour-spicy sauces",
      "Perfectly timed wok vegetables",
      "Jjajang and jjamppong fundamentals"
    ],
    "preferredTemplates": [
      "stir-fry",
      "noodles",
      "noodle-soup"
    ],
    "finishingTouches": [
      {
        "ingredient": "scallion",
        "text": "Finish with a pile of julienned scallion."
      },
      {
        "ingredient": "rice vinegar",
        "text": "Add a last splash of vinegar to sharpen a sweet sauce."
      }
    ],
    "tips": [
      "Pull green vegetables off the heat while they still snap; they keep cooking.",
      "A fish-fragrant sauce is garlic, ginger, chili, sugar and vinegar in balance; no fish required.",
      "Swap in what you have: button mushrooms can stand in for shiitake."
    ],
    "showDishes": [
      "'Daege Sikisin Bun' (대게 시키신 분), a king crab take on yuxiang mushrooms, beating Park Eun-young (2025)"
    ],
    "knownFor": "His underdog backstory and solid Chinese wok technique.",
    "sources": [
      "https://www.vogue.co.kr/2024/09/24/%eb%b0%b0%eb%8b%ac%ec%9b%90%ec%97%90%ec%84%9c-%ec%9a%94%eb%a6%ac%ec%82%ac%eb%a1%9c-%ec%b2%a0%ea%b0%80%eb%b0%a9-%ec%9a%94%eb%a6%ac%ec%82%ac-%ec%9e%84%ed%83%9c%ed%9b%88/",
      "https://www.fnnews.com/news/202507280550566376",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 13,
    "years": "2024–25"
  },
  {
    "id": "fabrizio-ferrari",
    "name": "Fabrizio Ferrari",
    "nameKo": "파브리치오 페라리",
    "seasons": [
      "revival"
    ],
    "tagline": "Michelin-starred Italian who fell for hansik",
    "bio": "Italian chef known in Korea as Fabri (파브리). The chef's restaurant in Italy held a Michelin star for 15 consecutive years; based in Korea since 2019, teaching at Sejong University and running a popular YouTube channel. A regular in the 2024–25 revival (15 episodes).",
    "specialty": "Italian fine dining, seafood, Italian-Korean crossover",
    "cuisines": [
      "italian",
      "mediterranean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 1
    },
    "creativity": 2,
    "favoriteIngredients": [
      "white fish",
      "shrimp",
      "squid",
      "clams",
      "olive oil",
      "lemon",
      "garlic",
      "parsley",
      "cherry tomato",
      "pasta",
      "white wine",
      "capers"
    ],
    "signatureTechniques": [
      "Italian technique applied to Korean ingredients",
      "Clean seafood cookery",
      "Bright, olive-oil-and-citrus finishes"
    ],
    "preferredTemplates": [
      "pasta",
      "seared-pan-sauce",
      "salad"
    ],
    "finishingTouches": [
      {
        "ingredient": "parsley",
        "text": "Finish seafood with chopped parsley and garlic."
      },
      {
        "ingredient": "capers",
        "text": "Fry a few capers until crisp and scatter them on top."
      }
    ],
    "tips": [
      "Cook seafood briefly; the moment it turns opaque, it is done.",
      "Use lemon and parsley to season fish instead of heavy sauces.",
      "Respect the Italian original, then swap in a Korean ingredient where it fits."
    ],
    "showDishes": [],
    "knownFor": "Bringing Michelin-level Italian cooking, and a deep curiosity about Korean food, to the revival lineup.",
    "sources": [
      "https://en.wikipedia.org/wiki/Fabrizio_Ferrari",
      "https://www.heraldk.com/article/2025092806000020979",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 15,
    "years": "2024–25"
  },
  {
    "id": "lee-moon-jung",
    "name": "Lee Moon-jung",
    "nameKo": "이문정",
    "seasons": [
      "revival"
    ],
    "tagline": "The 'Witch of Chinese Cuisine' with 25 years at the wok",
    "bio": "Veteran Chinese-cuisine chef with about 25 years of experience, known as 중식마녀 (the Witch of Chinese Cuisine) from Culinary Class Wars season 2. Joined the show's chef lineup in 2026 and has teamed with Park Eun-young as the 'Chinese sisters'.",
    "specialty": "Classic Chinese, hotel-trained wok cooking",
    "cuisines": [
      "chinese"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 2,
      "acid": 2,
      "sweet": 2,
      "umami": 3,
      "spice": 2
    },
    "creativity": 1,
    "favoriteIngredients": [
      "shrimp",
      "pork",
      "chicken",
      "egg",
      "garlic",
      "ginger",
      "scallion",
      "soy sauce",
      "oyster sauce",
      "sesame oil",
      "chili pepper",
      "bok choy"
    ],
    "signatureTechniques": [
      "Classic hotel Chinese technique",
      "Precise wok control",
      "Teaming up with other chefs in tag matches"
    ],
    "preferredTemplates": [
      "stir-fry",
      "fried-rice",
      "noodle-soup"
    ],
    "finishingTouches": [
      {
        "ingredient": "sesame oil",
        "text": "Toss in a little sesame oil at the end for aroma."
      },
      {
        "ingredient": "scallion",
        "text": "Add scallion oil or fresh scallion just before serving."
      }
    ],
    "tips": [
      "Velvet meat with egg white and starch for a silky texture in stir-fries.",
      "Heat the wok until it just smokes, then add oil.",
      "Hold back the sauce until the end so it glazes rather than stews."
    ],
    "showDishes": [],
    "knownFor": "Pairing with Park Eun-young as the 'Chinese sisters' against Choi Hyun-seok and Yoon Nam-no's 'Western master and apprentice' team.",
    "sources": [
      "https://www.elle.co.kr/article/1896382",
      "https://enews.imbc.com/News/ViewAmp/518092",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 12,
    "years": "2026"
  },
  {
    "id": "kim-hyung-seok",
    "name": "Kim Hyung-seok",
    "nameKo": "김형석",
    "seasons": [
      "original"
    ],
    "tagline": "Le Cordon Bleu top graduate cooking classic French",
    "bio": "French-trained chef introduced on the show as Le Cordon Bleu's top graduate and an authentic French specialist. A regular in 2018 (4 episodes), nicknamed the 'Ahn Jung-hwan of chefs'.",
    "specialty": "Classical French",
    "cuisines": [
      "french"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 3,
      "acid": 2,
      "sweet": 1,
      "umami": 2,
      "spice": 0
    },
    "creativity": 1,
    "favoriteIngredients": [
      "butter",
      "shallot",
      "white wine",
      "thyme",
      "heavy cream",
      "mushroom",
      "chicken",
      "dijon mustard",
      "garlic",
      "parsley",
      "lemon"
    ],
    "signatureTechniques": [
      "Classic French pan sauces",
      "Butter emulsions",
      "Precise, textbook technique"
    ],
    "preferredTemplates": [
      "seared-pan-sauce",
      "egg-dish",
      "stew"
    ],
    "finishingTouches": [
      {
        "ingredient": "butter",
        "text": "Mount the sauce with cold butter off the heat for a glossy, classic finish."
      },
      {
        "ingredient": "parsley",
        "text": "Finish with finely chopped parsley for freshness against the richness."
      }
    ],
    "tips": [
      "Build the sauce from the fond: brown well, deglaze, reduce, then butter.",
      "Season in layers and taste at every stage, the French way.",
      "Keep the plate classic and clean; let the sauce carry the dish."
    ],
    "showDishes": [],
    "knownFor": "Bringing textbook French technique to the 2018 season.",
    "sources": [
      "https://thetvdb.com/series/please-take-care-of-my-refrigerator/episodes/6686629",
      "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator"
    ],
    "episodes": 4,
    "years": "2018"
  },
  {
    "id": "lee-mi-young",
    "name": "Lee Mi-young",
    "nameKo": "이미영",
    "seasons": [
      "revival"
    ],
    "tagline": "The 'School-Meal Master' of hearty Korean home cooking",
    "bio": "Known as 급식대가 (the School-Meal Master) from Culinary Class Wars, a veteran of cooking big, comforting Korean meals. Appeared as a challenger chef in the revival's first episode (December 2024), cooking a restorative Korean spread.",
    "specialty": "Korean home-style and school-meal cooking (jjim, namul, banchan)",
    "cuisines": [
      "korean"
    ],
    "flavorBias": {
      "salt": 2,
      "fat": 1,
      "acid": 2,
      "sweet": 1,
      "umami": 3,
      "spice": 2
    },
    "creativity": 0,
    "favoriteIngredients": [
      "kimchi",
      "doenjang",
      "gochugaru",
      "garlic",
      "scallion",
      "radish",
      "napa cabbage",
      "octopus",
      "pork",
      "tofu",
      "rice",
      "sesame oil"
    ],
    "signatureTechniques": [
      "Generous one-pot jjim and stews",
      "Quick seasoned namul and muchim sides",
      "Balancing a full Korean table, not just one dish"
    ],
    "preferredTemplates": [
      "stew",
      "rice-bowl",
      "stir-fry"
    ],
    "finishingTouches": [
      {
        "ingredient": "sesame oil",
        "text": "Toss the sides with a few drops of sesame oil and toasted sesame right before serving."
      },
      {
        "ingredient": "scallion",
        "text": "Shower with sliced scallion for freshness on a hearty stew."
      }
    ],
    "tips": [
      "Cook like you're feeding a crowd: big flavor, nothing fussy.",
      "Make a quick side dish to go with the main; Korean meals are about balance.",
      "Let kimchi and doenjang do the heavy lifting for depth."
    ],
    "showDishes": [
      "Nakji kimchi-jjim (braised octopus with kimchi) with doenjang-dressed shishito peppers and spicy radish salad, against Lee Yeon-bok (2024 premiere; Lee won)"
    ],
    "knownFor": "Opening the revival as a challenger against Lee Yeon-bok with a hearty Korean spread.",
    "sources": [
      "https://isplus.com/article/view/isp202412160075",
      "https://www.vogue.co.kr/2024/11/15/%EC%B5%9C%ED%98%84%EC%84%9D%EB%B6%80%ED%84%B0-%EA%B8%89%EC%8B%9D%EB%8C%80%EA%B0%80%EA%B9%8C%EC%A7%80-%EB%83%89%EC%9E%A5%EA%B3%A0%EB%A5%BC-%EB%B6%80%ED%83%81%ED%95%B4-2-%EC%B6%9C%EC%97%B0%EC%A7%84",
      "https://ko.wikipedia.org/wiki/냉장고를_부탁해"
    ],
    "years": "2024"
  }
];
