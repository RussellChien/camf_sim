import fs from 'node:fs';
import { ALL_INGREDIENT_IDS } from '../public/engine/data/ingredient-ids.js';

const SRC = new URL('./pairs.txt', import.meta.url);
const OUT = new URL('../public/engine/data/pairings.js', import.meta.url);
const ok = new Set([...ALL_INGREDIENT_IDS, 'salt']);
const problems = [];

const P = {};
for (const raw of fs.readFileSync(SRC, 'utf8').split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  const eq = line.indexOf(' = ');
  const id = line.slice(0, eq).trim();
  if (!ok.has(id)) problems.push('bad key ' + id);
  if (P[id]) problems.push('dup key ' + id);
  const groups = line.slice(eq + 3).split('/');
  const map = new Map();
  groups.forEach((g, gi) => {
    const s = 3 - gi;
    for (const item of g.split(',').map(x => x.trim()).filter(Boolean)) {
      if (!ok.has(item)) { problems.push(`${id} -> unknown ${item}`); continue; }
      if (item === id) continue;
      if (!map.has(item) || map.get(item) < s) map.set(item, s);
    }
  });
  // keep strongest first, cap at 50
  const entries = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50);
  if (map.size > 50) problems.push(`trimmed ${id} ${map.size}->50`);
  P[id] = Object.fromEntries(entries);
}
for (const i of ALL_INGREDIENT_IDS) if (!P[i]) problems.push('missing ' + i);

const A = [
  // korean
  ['korean', 'Kimchi pork belly', 'pork belly', 'kimchi', 'gochujang', 'scallion'],
  ['korean', 'Galbi marinade', 'beef short rib', 'soy sauce', 'pear', 'garlic', 'sesame oil'],
  ['korean', 'Kimchi seasoning paste', 'gochugaru', 'garlic', 'fish sauce', 'napa cabbage', 'ginger'],
  ['korean', 'Kimchi jjigae', 'tofu', 'kimchi', 'gochugaru', 'scallion', 'pork belly'],
  ['korean', 'Tteokbokki', 'rice cake', 'gochujang', 'fish cake', 'scallion'],
  ['korean', 'Namul dressing', 'spinach', 'sesame oil', 'garlic', 'sesame seeds'],
  ['korean', 'Doenjang jjigae', 'doenjang', 'tofu', 'zucchini', 'onion', 'anchovy'],
  ['korean', 'Ssam wrap', 'pork belly', 'lettuce', 'perilla leaf', 'doenjang', 'garlic'],
  ['korean', 'Budae jjigae', 'spam', 'kimchi', 'ramen noodles', 'cheddar', 'sausage'],
  // japanese
  ['japanese', 'Teriyaki base', 'soy sauce', 'mirin', 'cooking sake', 'ginger'],
  ['japanese', 'Miso soup', 'miso', 'dashi', 'tofu', 'seaweed', 'scallion'],
  ['japanese', 'Miso-glazed salmon', 'salmon', 'miso', 'mirin', 'cooking sake'],
  ['japanese', 'Dashi rolled egg', 'egg', 'dashi', 'soy sauce', 'mirin'],
  ['japanese', 'Udon broth', 'udon', 'dashi', 'scallion', 'soy sauce', 'mirin'],
  ['japanese', 'Katsu plate', 'pork', 'panko', 'cabbage', 'egg'],
  ['japanese', 'Onigiri', 'rice', 'seaweed', 'salmon', 'sesame seeds'],
  ['japanese', 'Nasu dengaku', 'eggplant', 'miso', 'mirin', 'sesame seeds'],
  ['japanese', 'Japanese curry', 'curry powder', 'potato', 'carrot', 'onion', 'apple'],
  // chinese
  ['chinese', 'Cantonese aromatics', 'garlic', 'ginger', 'scallion', 'soy sauce'],
  ['chinese', 'Mapo tofu', 'ground pork', 'tofu', 'sichuan peppercorn', 'chili pepper', 'garlic'],
  ['chinese', 'Pork dumpling filling', 'ground pork', 'napa cabbage', 'ginger', 'dumpling wrappers', 'scallion'],
  ['chinese', 'Beef and broccoli', 'beef', 'broccoli', 'oyster sauce', 'garlic'],
  ['chinese', 'Red-braised pork', 'pork belly', 'soy sauce', 'star anise', 'brown sugar', 'cooking sake'],
  ['chinese', 'Peking-style duck', 'duck', 'hoisin', 'scallion', 'cucumber'],
  ['chinese', 'Tomato egg stir-fry', 'egg', 'tomato', 'scallion', 'sugar'],
  ['chinese', 'Kung pao', 'chicken', 'peanut', 'chili pepper', 'sichuan peppercorn'],
  ['chinese', 'Dry-fried green beans', 'green beans', 'ground pork', 'chili pepper', 'garlic'],
  // thai
  ['thai', 'Tom yum base', 'lemongrass', 'lime', 'fish sauce', 'chili pepper'],
  ['thai', 'Tom kha', 'coconut milk', 'lemongrass', 'chicken', 'lime', 'mushroom'],
  ['thai', 'Pad kra pao', 'ground chicken', 'basil', 'chili pepper', 'fish sauce', 'garlic'],
  ['thai', 'Pad thai', 'rice noodles', 'peanut', 'lime', 'bean sprouts', 'egg'],
  ['thai', 'Larb', 'ground chicken', 'lime', 'mint', 'fish sauce', 'shallot'],
  ['thai', 'Mango sticky rice', 'mango', 'coconut milk', 'rice', 'sugar'],
  ['thai', 'Green curry style', 'coconut milk', 'basil', 'chili pepper', 'chicken', 'fish sauce'],
  ['thai', 'Som tam-style slaw', 'carrot', 'lime', 'fish sauce', 'peanut', 'chili pepper'],
  // vietnamese
  ['vietnamese', 'Pho aromatics', 'rice noodles', 'beef', 'star anise', 'ginger', 'cilantro'],
  ['vietnamese', 'Nuoc cham', 'fish sauce', 'lime', 'sugar', 'garlic', 'chili pepper'],
  ['vietnamese', 'Lemongrass pork noodles', 'pork', 'lemongrass', 'fish sauce', 'rice noodles'],
  ['vietnamese', 'Do chua pickles', 'daikon', 'carrot', 'rice vinegar', 'sugar'],
  ['vietnamese', 'Banh mi', 'bread', 'pork', 'cilantro', 'cucumber', 'jalapeno'],
  ['vietnamese', 'Summer rolls', 'shrimp', 'rice noodles', 'mint', 'lettuce'],
  ['vietnamese', 'Turmeric dill fish', 'white fish', 'turmeric', 'dill', 'scallion'],
  ['vietnamese', 'Caramel braised pork', 'pork belly', 'egg', 'fish sauce', 'brown sugar'],
  // indian
  ['indian', 'Masala base', 'garam masala', 'ginger', 'garlic', 'tomato', 'onion'],
  ['indian', 'Butter chicken', 'chicken', 'yogurt', 'garam masala', 'butter', 'heavy cream'],
  ['indian', 'Chana masala', 'chickpea', 'tomato', 'cumin', 'garam masala'],
  ['indian', 'Dal', 'lentil', 'turmeric', 'cumin', 'ginger'],
  ['indian', 'Saag', 'spinach', 'garam masala', 'heavy cream', 'garlic'],
  ['indian', 'Aloo gobi', 'potato', 'cauliflower', 'turmeric', 'cumin'],
  ['indian', 'Raita', 'cucumber', 'yogurt', 'mint', 'cumin'],
  ['indian', 'Lamb curry', 'lamb', 'yogurt', 'garam masala', 'ginger', 'onion'],
  // italian
  ['italian', 'Classic Italian tomato base', 'tomato', 'basil', 'garlic', 'olive oil'],
  ['italian', 'Pesto', 'basil', 'pine nut', 'parmesan', 'garlic', 'olive oil'],
  ['italian', 'Carbonara-style', 'pasta', 'egg', 'parmesan', 'black pepper', 'bacon'],
  ['italian', 'Aglio e olio', 'pasta', 'garlic', 'olive oil', 'red pepper flakes', 'parsley'],
  ['italian', 'Caprese', 'tomato', 'mozzarella', 'basil', 'olive oil'],
  ['italian', 'Vongole', 'clams', 'white wine', 'garlic', 'parsley', 'pasta'],
  ['italian', 'Brown butter sage squash', 'butternut squash', 'sage', 'butter', 'parmesan'],
  ['italian', 'Tuscan beans', 'white bean', 'rosemary', 'garlic', 'olive oil'],
  ['italian', 'Parmigiana', 'eggplant', 'tomato', 'mozzarella', 'parmesan', 'basil'],
  // french
  ['french', 'Mirepoix', 'onion', 'carrot', 'celery', 'thyme'],
  ['french', 'Pan sauce base', 'butter', 'shallot', 'white wine', 'thyme'],
  ['french', 'Moules marinieres', 'mussels', 'white wine', 'shallot', 'garlic', 'parsley'],
  ['french', 'Chicken tarragon', 'chicken', 'tarragon', 'dijon mustard', 'heavy cream'],
  ['french', 'Bourguignon', 'beef', 'red wine', 'mushroom', 'bacon', 'thyme'],
  ['french', 'Potato leek', 'potato', 'leek', 'butter', 'heavy cream'],
  ['french', 'Fines herbes omelette', 'egg', 'chives', 'tarragon', 'parsley', 'butter'],
  ['french', 'Steak au poivre', 'steak', 'black pepper', 'heavy cream', 'shallot'],
  ['french', 'Dijon vinaigrette', 'olive oil', 'red wine vinegar', 'dijon mustard', 'shallot'],
  // spanish
  ['spanish', 'Gambas al ajillo', 'shrimp', 'garlic', 'olive oil', 'smoked paprika'],
  ['spanish', 'Pulpo a la gallega', 'octopus', 'potato', 'smoked paprika', 'olive oil'],
  ['spanish', 'Paella', 'rice', 'shrimp', 'mussels', 'smoked paprika', 'tomato'],
  ['spanish', 'Pan con tomate', 'tomato', 'bread', 'garlic', 'olive oil'],
  ['spanish', 'Tortilla espanola', 'potato', 'egg', 'onion', 'olive oil'],
  ['spanish', 'Romesco', 'bell pepper', 'almond', 'garlic', 'red wine vinegar', 'smoked paprika'],
  ['spanish', 'Espinacas con garbanzos', 'chickpea', 'spinach', 'cumin', 'garlic'],
  ['spanish', 'Smoky sausage and beans', 'sausage', 'white bean', 'smoked paprika', 'onion'],
  // mediterranean
  ['mediterranean', 'Hummus', 'chickpea', 'tahini', 'lemon', 'garlic'],
  ['mediterranean', 'Greek salad', 'cucumber', 'tomato', 'feta', 'olives', 'red onion'],
  ['mediterranean', 'Lamb with garlic yogurt', 'lamb', 'yogurt', 'mint', 'garlic'],
  ['mediterranean', 'Baba ghanoush', 'eggplant', 'tahini', 'garlic', 'lemon'],
  ['mediterranean', 'Herb quinoa tabbouleh', 'quinoa', 'parsley', 'mint', 'lemon', 'tomato'],
  ['mediterranean', 'Greek lemon chicken', 'chicken', 'lemon', 'oregano', 'garlic', 'potato'],
  ['mediterranean', 'Tzatziki', 'yogurt', 'cucumber', 'dill', 'garlic'],
  ['mediterranean', 'Ladolemono fish', 'white fish', 'lemon', 'olive oil', 'oregano'],
  ['mediterranean', 'Shakshuka', 'canned tomato', 'egg', 'cumin', 'bell pepper', 'feta'],
  // mexican
  ['mexican', 'Guacamole', 'avocado', 'lime', 'cilantro', 'red onion', 'jalapeno'],
  ['mexican', 'Pico de gallo', 'tomato', 'onion', 'cilantro', 'jalapeno', 'lime'],
  ['mexican', 'Elote', 'corn', 'mayonnaise', 'lime', 'chili powder', 'feta'],
  ['mexican', 'Al pastor style', 'pork', 'pineapple', 'chili powder', 'onion', 'cilantro'],
  ['mexican', 'Rice and beans', 'black bean', 'rice', 'cumin', 'lime'],
  ['mexican', 'Fish tacos', 'white fish', 'cabbage', 'lime', 'tortilla'],
  ['mexican', 'Mole notes', 'chicken', 'chili powder', 'chocolate', 'cinnamon'],
  ['mexican', 'Carne asada', 'steak', 'lime', 'garlic', 'cilantro', 'tortilla'],
  // american
  ['american', 'BLT', 'bacon', 'lettuce', 'tomato', 'mayonnaise'],
  ['american', 'Cheeseburger', 'ground beef', 'cheddar', 'pickles', 'ketchup'],
  ['american', 'Buffalo wings', 'chicken wing', 'hot sauce', 'butter', 'celery'],
  ['american', 'Loaded baked potato', 'potato', 'sour cream', 'chives', 'bacon', 'cheddar'],
  ['american', 'Mac and cheese', 'pasta', 'cheddar', 'milk', 'butter'],
  ['american', 'Apple crisp', 'apple', 'cinnamon', 'brown sugar', 'butter'],
  ['american', 'Maple sweet potato', 'sweet potato', 'maple syrup', 'butter', 'cinnamon'],
  ['american', 'PB banana toast', 'peanut butter', 'banana', 'bread', 'honey'],
  ['american', 'Strawberry shortcake', 'strawberry', 'heavy cream', 'sugar', 'vanilla'],
  ['american', 'Tuna salad', 'canned tuna', 'celery', 'mayonnaise', 'red onion'],
  ['american', 'Blueberry lemon bake', 'blueberry', 'lemon', 'sugar', 'butter', 'flour'],
  // fusion
  ['fusion', 'Gochujang butter glaze', 'gochujang', 'butter', 'honey', 'garlic'],
  ['fusion', 'Miso butter corn', 'miso', 'butter', 'corn', 'scallion'],
  ['fusion', 'Kimchi quesadilla', 'kimchi', 'cheddar', 'tortilla', 'scallion'],
  ['fusion', 'Spam musubi', 'spam', 'rice', 'seaweed', 'egg'],
  ['fusion', 'Chili crisp avocado toast', 'chili crisp', 'egg', 'avocado', 'bread'],
  ['fusion', 'Butter shoyu pasta', 'soy sauce', 'butter', 'garlic', 'pasta', 'mushroom'],
  ['fusion', 'Spicy salmon bowl', 'sriracha', 'mayonnaise', 'salmon', 'rice', 'avocado'],
  ['fusion', 'Gochujang rose pasta', 'gochujang', 'pasta', 'heavy cream', 'parmesan'],
  ['fusion', 'Quick peanut sauce', 'peanut butter', 'soy sauce', 'lime', 'sriracha'],
  ['fusion', 'Fish sauce brussels sprouts', 'fish sauce', 'brussels sprouts', 'lime', 'chili pepper'],
  ['fusion', 'Kimchi bacon fried rice', 'kimchi', 'bacon', 'egg', 'rice'],
].map(([cuisine, name, ...items]) => ({ items, cuisine, name }));

A.forEach(a => a.items.forEach(x => ok.has(x) || problems.push(`aff ${a.name} bad ${x}`)));

const pLines = Object.entries(P).map(([k, v]) =>
  `  ${JSON.stringify(k)}: { ${Object.entries(v).map(([p, s]) => `${JSON.stringify(p)}: ${s}`).join(', ')} }`);
const aLines = A.map(a => `  { items: ${JSON.stringify(a.items).replace(/","/g, '", "')}, cuisine: ${JSON.stringify(a.cuisine)}, name: ${JSON.stringify(a.name)} }`);

const out = `// Flavor-pairing graph compiled from general culinary knowledge (not copied from any book).
// Pairing strength: 1 = works well, 2 = great match, 3 = classic / iconic.
// The engine symmetrizes edges (A->B implies B->A, taking the max strength).
export const PAIRINGS = {
${pLines.join(',\n')}
};

// Groups of 3-5 ingredients that are especially good together, tagged with a cuisine id from CUISINE_IDS.
export const AFFINITIES = [
${aLines.join(',\n')}
];
`;
fs.writeFileSync(OUT, out);
console.log(problems.length ? problems.join('\n') : 'no problems');
const counts = Object.entries(P).map(([k, v]) => [k, Object.keys(v).length]).sort((a, b) => a[1] - b[1]);
console.log('min', counts.slice(0, 8).map(c => c.join(':')).join(', '));
