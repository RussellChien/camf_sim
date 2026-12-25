// One-off: enrich chef profiles from the Chef & My Fridge wiki roster + per-chef sources,
// then rewrite public/engine/data/chefs.js. Run: node tools/update-chefs.mjs
import fs from "node:fs";
import { CHEFS } from "../public/engine/data/chefs.js";

const WIKI_EN = "https://en.wikipedia.org/wiki/Please_Take_Care_of_My_Refrigerator";
const WIKI_KO = "https://ko.wikipedia.org/wiki/냉장고를_부탁해";

// Episodes as a regular, from the English Wikipedia chef table.
// Seasons: S1 2014–16, S2 2017, S3 2018, S4 2019 (original run); S5 2024–25, S6 2026 (revival).
const EPISODES = {
  "choi-hyun-seok": { S1: 105, S2: 16, S5: 45, S6: 38 },
  "jung-ho-young": { S1: 50, S2: 42, S3: 42, S4: 44, S5: 36, S6: 40 },
  "kim-poong": { S1: 111, S2: 50, S3: 48, S4: 44, S5: 53, S6: 40 },
  "sam-kim": { S1: 109, S2: 48, S3: 48, S4: 44, S5: 35, S6: 40 },
  "lee-yeon-bok": { S1: 82, S2: 50, S3: 46, S4: 42, S5: 10 },
  "mikael-ashminov": { S1: 99, S2: 34, S3: 36, S4: 6 },
  "hong-seok-cheon": { S1: 59 },
  "oh-se-deuk": { S1: 66, S2: 24, S3: 42, S4: 44 },
  "lee-won-il": { S1: 56, S2: 12 },
  "raymon-kim": { S1: 4, S2: 40, S3: 48, S4: 44 },
  "yoo-hyun-soo": { S2: 46, S3: 48, S4: 44 },
  "jung-chang-wook": { S1: 35 },
  "park-joon-woo": { S1: 30 },
  "lee-chan-oh": { S1: 42 },
  "lee-jae-hoon": { S1: 2, S2: 28 },
  "song-hoon": { S4: 28 },
  "kim-seung-min": { S4: 12 },
  "jung-ji-seon": { S3: 8, S5: 15 },
  "edward-lee": { S5: 6, S6: 4 },
  "choi-kang-rok": { S5: 16, S6: 2 },
  "kwon-sung-jun": { S5: 48, S6: 40 },
  "park-eun-young": { S5: 32, S6: 38 },
  "yoon-nam-no": { S5: 44, S6: 36 },
  "son-jong-won": { S5: 39, S6: 40 },
  "im-tae-hoon": { S5: 13 },
  "fabrizio-ferrari": { S5: 15 },
  "lee-moon-jung": { S6: 12 },
  "kim-hyung-seok": { S3: 4 },
};
const SPAN = { S1: [2014, 2016], S2: [2017, 2017], S3: [2018, 2018], S4: [2019, 2019], S5: [2024, 2025], S6: [2026, 2026] };

// Profiles rebuilt from per-chef sources (wiki pages had roster data only for these).
const UPDATES = {
  "lee-chan-oh": {
    tagline: "The unhurried plating perfectionist of season 1",
    bio: "One of the early regular chefs of the original run (42 episodes), and owner-chef of the restaurant Manu Terrace. On the show: known for cooking at an unhurried pace and refusing to rush the knife work, yet still finishing on time.",
    specialty: "Contemporary Western bistro cooking, plating-focused",
    cuisines: ["fusion", "italian"],
    signatureTechniques: ["Calm, deliberate pacing even against the clock", "Precise, pretty knife work", "Plating as part of the flavor"],
    knownFor: "Staying famously calm and slicing everything beautifully while rival chefs urged a faster pace, then finishing a 10-minute battle in about 8.",
    showDishes: [],
    sources: ["https://www.tenasia.co.kr/article/2015091419664", "https://sports.khan.co.kr/article/201712071315003", WIKI_EN],
  },
  "lee-jae-hoon": {
    tagline: "Italian-trained chef who took on Lee Yeon-bok in Chinese",
    bio: "Italian chef who joined in the 2016 specials and was a regular in 2017. Runs the restaurant 있을 재 (Itteul Jae), named together with its manager Lee Jae-ho; the cooking there draws on Italian cuisine without being limited to it.",
    specialty: "Italian-inspired modern cooking",
    signatureTechniques: ["Italian technique as a base, not a cage", "Emulsified pasta sauces", "Fearless off-genre challenges"],
    knownFor: "Choosing to fight veteran Lee Yeon-bok on Chinese food rather than on Italian home turf in a first match (2017).",
    sources: ["https://guide.michelin.com/kr/ko/article/people/italian-cuisine-jae-chef-lee-jae-hun", "https://www.busan.com/view/busan/view.php?code=20170626000117", WIKI_EN],
  },
  "kim-seung-min": {
    tagline: "MasterChef Korea's first champion, a home cook made good",
    bio: "Former systems engineer from Incheon who won the first season of MasterChef Korea (2012). A regular chef in 2019 (12 episodes), cooking thoughtful home-style food built around the person eating it.",
    specialty: "Home-style cooking with Japanese touches (hotpots, broths)",
    knownFor: "Facing Kim Poong for the first time in 2019, and cooking for actor Lee Yi-kyung's self-taught bachelor palate alongside Oh Se-deuk.",
    sources: ["https://wikipedia.com/wiki/MasterChef_Korea", "https://www.osen.co.kr/article/G1111117197", WIKI_EN],
  },
  "lee-moon-jung": {
    tagline: "The 'Witch of Chinese Cuisine' with 25 years at the wok",
    bio: "Veteran Chinese-cuisine chef with about 25 years of experience, known as 중식마녀 (the Witch of Chinese Cuisine) from Culinary Class Wars season 2. Joined the show's chef lineup in 2026 and has teamed with Park Eun-young as the 'Chinese sisters'.",
    specialty: "Classic Chinese, hotel-trained wok cooking",
    knownFor: "Pairing with Park Eun-young as the 'Chinese sisters' against Choi Hyun-seok and Yoon Nam-no's 'Western master and apprentice' team.",
    sources: ["https://www.elle.co.kr/article/1896382", "https://enews.imbc.com/News/ViewAmp/518092", WIKI_EN],
  },
  "yoo-hyun-soo": {
    tagline: "Hanok fine dining that modernizes temple food and hansik",
    bio: "Owner-chef of Dooreyoo, a Korean fine-dining restaurant in a converted hanok in Gahoe-dong, Seoul, created with the long-running Milyang-food restaurant Doore. A regular from 2017 to 2019 (138 episodes), with TV appearances described as a way to push Korean cuisine forward.",
    specialty: "Progressive Korean fine dining rooted in temple food and hanjeongsik",
    signatureTechniques: ["Seasonal Korean tasting-menu thinking", "Temple-food restraint: clean, layered savory flavors", "Fermented sauces used with precision", "Design-minded plating"],
    knownFor: "Bringing Korean fine-dining technique to 15-minute fridge battles across three seasons.",
    sources: ["https://v.daum.net/v/oykNVYjXnX?f=p", "https://www.harpersbazaar.co.kr/article/37814", WIKI_EN],
  },
  "fabrizio-ferrari": {
    tagline: "Michelin-starred Italian who fell for hansik",
    bio: "Italian chef known in Korea as Fabri (파브리). The chef's restaurant in Italy held a Michelin star for 15 consecutive years; based in Korea since 2019, teaching at Sejong University and running a popular YouTube channel. A regular in the 2024–25 revival (15 episodes).",
    specialty: "Italian fine dining, seafood, Italian-Korean crossover",
    signatureTechniques: ["Italian technique applied to Korean ingredients", "Clean seafood cookery", "Bright, olive-oil-and-citrus finishes"],
    knownFor: "Bringing Michelin-level Italian cooking, and a deep curiosity about Korean food, to the revival lineup.",
    sources: ["https://en.wikipedia.org/wiki/Fabrizio_Ferrari", "https://www.heraldk.com/article/2025092806000020979", WIKI_EN],
  },
};

const NEW_CHEFS = [
  {
    id: "kim-hyung-seok",
    name: "Kim Hyung-seok",
    nameKo: "김형석",
    seasons: ["original"],
    tagline: "Le Cordon Bleu top graduate cooking classic French",
    bio: "French-trained chef introduced on the show as Le Cordon Bleu's top graduate and an authentic French specialist. A regular in 2018 (4 episodes), nicknamed the 'Ahn Jung-hwan of chefs'.",
    specialty: "Classical French",
    cuisines: ["french"],
    flavorBias: { salt: 2, fat: 3, acid: 2, sweet: 1, umami: 2, spice: 0 },
    creativity: 1,
    favoriteIngredients: ["butter", "shallot", "white wine", "thyme", "heavy cream", "mushroom", "chicken", "dijon mustard", "garlic", "parsley", "lemon"],
    signatureTechniques: ["Classic French pan sauces", "Butter emulsions", "Precise, textbook technique"],
    preferredTemplates: ["seared-pan-sauce", "egg-dish", "stew"],
    finishingTouches: [{ ingredient: "butter", text: "Mount the sauce with cold butter off the heat for a glossy, classic finish." }, { ingredient: "parsley", text: "Finish with finely chopped parsley for freshness against the richness." }],
    tips: ["Build the sauce from the fond: brown well, deglaze, reduce, then butter.", "Season in layers and taste at every stage, the French way.", "Keep the plate classic and clean; let the sauce carry the dish."],
    showDishes: [],
    knownFor: "Bringing textbook French technique to the 2018 season.",
    sources: ["https://thetvdb.com/series/please-take-care-of-my-refrigerator/episodes/6686629", WIKI_EN],
  },
  {
    id: "lee-mi-young",
    name: "Lee Mi-young",
    nameKo: "이미영",
    seasons: ["revival"],
    tagline: "The 'School-Meal Master' of hearty Korean home cooking",
    bio: "Known as 급식대가 (the School-Meal Master) from Culinary Class Wars, a veteran of cooking big, comforting Korean meals. Appeared as a challenger chef in the revival's first episode (December 2024), cooking a restorative Korean spread.",
    specialty: "Korean home-style and school-meal cooking (jjim, namul, banchan)",
    cuisines: ["korean"],
    flavorBias: { salt: 2, fat: 1, acid: 2, sweet: 1, umami: 3, spice: 2 },
    creativity: 0,
    favoriteIngredients: ["kimchi", "doenjang", "gochugaru", "garlic", "scallion", "radish", "napa cabbage", "octopus", "pork", "tofu", "rice", "sesame oil"],
    signatureTechniques: ["Generous one-pot jjim and stews", "Quick seasoned namul and muchim sides", "Balancing a full Korean table, not just one dish"],
    preferredTemplates: ["stew", "rice-bowl", "stir-fry"],
    finishingTouches: [{ ingredient: "sesame oil", text: "Toss the sides with a few drops of sesame oil and toasted sesame right before serving." }, { ingredient: "scallion", text: "Shower with sliced scallion for freshness on a hearty stew." }],
    tips: ["Cook like you're feeding a crowd: big flavor, nothing fussy.", "Make a quick side dish to go with the main; Korean meals are about balance.", "Let kimchi and doenjang do the heavy lifting for depth."],
    showDishes: ["Nakji kimchi-jjim (braised octopus with kimchi) with doenjang-dressed shishito peppers and spicy radish salad, against Lee Yeon-bok (2024 premiere; Lee won)"],
    knownFor: "Opening the revival as a challenger against Lee Yeon-bok with a hearty Korean spread.",
    sources: ["https://isplus.com/article/view/isp202412160075", "https://www.vogue.co.kr/2024/11/15/%EC%B5%9C%ED%98%84%EC%84%9D%EB%B6%80%ED%84%B0-%EA%B8%89%EC%8B%9D%EB%8C%80%EA%B0%80%EA%B9%8C%EC%A7%80-%EB%83%89%EC%9E%A5%EA%B3%A0%EB%A5%BC-%EB%B6%80%ED%83%81%ED%95%B4-2-%EC%B6%9C%EC%97%B0%EC%A7%84", WIKI_KO],
  },
];

const out = CHEFS.map((c) => ({ ...c, ...(UPDATES[c.id] || {}) }));
for (const n of NEW_CHEFS) { const i = out.findIndex((c) => c.id === n.id); if (i >= 0) out[i] = { ...n }; else out.push(n); }
for (const c of out) {
  const ep = EPISODES[c.id];
  if (ep) {
    c.episodes = Object.values(ep).reduce((a, b) => a + b, 0);
    // Merge consecutive season years into ranges: S1–S4 -> "2014–19", S5–S6 -> "2024–26".
    const spans = Object.keys(ep).map((s) => SPAN[s]).sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const [a, b] of spans) { const last = merged[merged.length - 1]; if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b); else merged.push([a, b]); }
    c.years = merged.map(([a, b]) => (a === b ? `${a}` : `${a}–${String(b).slice(2)}`)).join(", ");
    c.seasons = [...new Set(Object.keys(ep).map((s) => (["S5", "S6"].includes(s) ? "revival" : "original")))];
  } else if (c.id === "lee-mi-young") {
    c.years = "2024";
  }
  if (!c.sources.includes(WIKI_EN) && !c.sources.includes(WIKI_KO)) c.sources.push(WIKI_EN);
  delete c.confidence;
}

const header = `// Chef profiles for the regular chefs of JTBC's Chef & My Fridge (냉장고를 부탁해).
// Roster, seasons and episode counts: ${WIKI_EN} (chef table) and ${WIKI_KO}.
// Bios/show dishes are sourced per chef (see each "sources"); tips are original advice, not quotes.
// flavorBias / creativity / favoriteIngredients / templates are editorial interpretations of each
// chef's documented style, used to steer the recipe engine; they are not claims about the chef.
`;
fs.writeFileSync(new URL("../public/engine/data/chefs.js", import.meta.url), `${header}export const CHEFS = ${JSON.stringify(out, null, 2)};\n`);
console.log(`wrote ${out.length} chefs`);
