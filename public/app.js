import { generateRecipe, displayName } from "./engine/generator.js";
import { parseIngredients, parseImport, suggestIngredients, extractPromptIngredients } from "./engine/normalize.js";
import { parseMood, describeMood, MOOD_SUGGESTIONS, suggestMoods } from "./engine/mood.js";
import { CHEFS, CUISINES, INGREDIENTS } from "./engine/knowledge.js";
import { hashString } from "./engine/util.js";
import { STYLES, inferStyle } from "./engine/styles.js";

// ------------------------------------------------------------------ helpers
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

// ------------------------------------------------------------------ copy
const COPY = {
  how: ["How about some", "Tonight you're making", "Why not try", "Go make some", "The chef suggests"],
  nah: ["Nah, something else", "Hard pass", "Try again, chef", "Not feeling it"],
  show: ["Yes, show me", "Ooh. Recipe, please", "How do I make it?"],
  empty: "Your fridge is empty. Add a few things (or raid a random fridge) first.",
  timesUp: "Time's up. Plates down!",
};
const copy = () => COPY;

// Sample "guest fridges", like the celebrity fridges on the show (generic, made-up fridges).
const SAMPLE_FRIDGES = [
  { name: "Bachelor fridge", items: ["egg", "spam", "kimchi", "rice", "ramen noodles", "mozzarella", "scallion", "gochujang", "mayonnaise", "ketchup", "soy sauce", "garlic"] },
  { name: "K-drama binge fridge", items: ["pork belly", "kimchi", "tofu", "napa cabbage", "scallion", "garlic", "gochugaru", "doenjang", "sesame oil", "rice", "egg", "perilla leaf", "zucchini"] },
  { name: "Gym-rat fridge", items: ["chicken breast", "egg", "broccoli", "sweet potato", "quinoa", "spinach", "greek yogurt", "lemon", "olive oil", "garlic", "avocado"] },
  { name: "Nonna's fridge", items: ["pasta", "canned tomato", "garlic", "basil", "parmesan", "olive oil", "onion", "sausage", "mozzarella", "red pepper flakes", "white wine", "lemon"] },
  { name: "Vegan meal-prep fridge", items: ["tofu", "chickpea", "kale", "sweet potato", "coconut milk", "curry powder", "lime", "cilantro", "rice", "tahini", "lemon", "onion", "ginger"] },
  { name: "Morning-after fridge", items: ["egg", "bread", "bacon", "cheddar", "hot sauce", "potato", "onion", "butter", "ramen noodles", "kimchi", "beef"] },
  { name: "Fancy foodie fridge", items: ["steak", "shallot", "butter", "thyme", "red wine", "mushroom", "goat cheese", "arugula", "balsamic vinegar", "potato", "garlic", "lemon"] },
  { name: "Taco Tuesday fridge", items: ["ground beef", "tortilla", "red onion", "lime", "cilantro", "jalapeno", "black bean", "avocado", "sour cream", "cheddar", "cumin", "chili powder"] },
  { name: "Seafood-lover fridge", items: ["shrimp", "clams", "salmon", "lemon", "garlic", "butter", "white wine", "parsley", "pasta", "chili pepper", "olive oil"] },
  { name: "Sweet-tooth fridge", items: ["banana", "strawberry", "chocolate", "yogurt", "honey", "butter", "cinnamon", "walnut", "egg", "flour", "milk"] },
];

const QUICK = {
  Proteins: ["egg", "chicken", "pork belly", "ground beef", "tofu", "shrimp", "salmon", "spam", "bacon", "sausage"],
  Vegetables: ["onion", "garlic", "scallion", "potato", "carrot", "cabbage", "mushroom", "spinach", "tomato", "zucchini", "bell pepper", "kimchi"],
  Starches: ["rice", "pasta", "ramen noodles", "bread", "tortilla", "flour", "udon"],
  "Sauces & fats": ["soy sauce", "gochujang", "sesame oil", "olive oil", "butter", "fish sauce", "miso", "ketchup", "mayonnaise", "hot sauce"],
  "Acid & fresh": ["lemon", "lime", "rice vinegar", "cilantro", "basil", "parsley"],
  Dairy: ["milk", "heavy cream", "parmesan", "mozzarella", "cheddar", "yogurt"],
};

// ------------------------------------------------------------------ state
const KEY = "fridge-raid-v1";
const state = {
  fridge: [], mood: "", mode: "chef", chefId: null, cuisineId: null, battle: false, diet: "", style: "auto",
  season: "all", seed: Date.now() >>> 0, history: { templates: [], mains: [] }, recipeOpen: false, last: null,
};
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
  for (const k of ["fridge", "mood", "mode", "chefId", "cuisineId", "battle", "diet", "season", "style"]) if (saved[k] !== undefined) state[k] = saved[k];
  if (state.style !== "auto" && !STYLES[state.style]) state.style = "auto";
  state.fridge = (state.fridge || []).filter((id) => INGREDIENTS[id]);
  if (state.chefId && !CHEFS.find((c) => c.id === state.chefId)) state.chefId = null;
  if (state.cuisineId && !CUISINES[state.cuisineId]) state.cuisineId = null;
} catch { /* ignore bad storage */ }
function save() {
  const { fridge, mood, mode, chefId, cuisineId, battle, diet, season, style } = state;
  try { localStorage.setItem(KEY, JSON.stringify({ fridge, mood, mode, chefId, cuisineId, battle, diet, season, style })); } catch { /* private mode */ }
}

// ------------------------------------------------------------------ autocomplete
function autocomplete(input, list, { source, onPick, onEnter, showOnFocus = false }) {
  let items = [];
  let active = -1;
  const close = () => { list.hidden = true; active = -1; input.setAttribute("aria-expanded", "false"); };
  const render = () => {
    if (!items.length) return close();
    list.innerHTML = items.map((it, i) => `<li role="option" id="${list.id}-${i}" class="${i === active ? "active" : ""}" data-i="${i}" aria-selected="${i === active}"><span>${esc(it.label)}</span>${it.hint ? `<span class="hint">${esc(it.hint)}</span>` : ""}</li>`).join("");
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (active >= 0) input.setAttribute("aria-activedescendant", `${list.id}-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };
  const update = () => { items = source(input.value); active = -1; render(); };
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-expanded", "false");
  input.addEventListener("input", update);
  if (showOnFocus) input.addEventListener("focus", update);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && items.length) { e.preventDefault(); active = (active + 1) % items.length; render(); }
    else if (e.key === "ArrowUp" && items.length) { e.preventDefault(); active = (active - 1 + items.length) % items.length; render(); }
    else if (e.key === "Escape") close();
    else if (e.key === "Enter" || e.key === "Tab") {
      if (active >= 0 && !list.hidden) { e.preventDefault(); onPick(items[active]); close(); }
      else if (e.key === "Enter" && onEnter) { e.preventDefault(); onEnter(input.value); close(); }
    }
  });
  list.addEventListener("mousedown", (e) => e.preventDefault());
  list.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    onPick(items[Number(li.dataset.i)]);
    close();
  });
  input.addEventListener("blur", () => setTimeout(close, 100));
}

// ------------------------------------------------------------------ mood
const moodInput = $("mood");
function renderMoodReading() {
  const m = parseMood(state.mood);
  const tags = describeMood(m);
  const p = extractPromptIngredients(state.mood);
  const el = $("mood-read");
  if (!state.mood.trim()) { el.innerHTML = `<span class="muted">Leave it blank and we'll freestyle. Try "noodle power", "something with kimchi, no pork" or "fancy but lazy".</span>`; return; }
  if (!tags.length && !p.wants.length && !p.avoids.length) { el.innerHTML = `<span class="muted">Not sure what that means, but we'll vibe with it. Name a dish (noodles, soup, tacos), an ingredient (chicken, kimchi) or a feeling (cozy, spicy, quick, fancy, light, energizing).</span>`; return; }
  const vibe = m.valence <= -1 ? " Sounds like a rough one; comfort food incoming." : m.valence >= 2 ? " Love the energy." : "";
  const parts = [];
  if (tags.length) parts.push(`Reading you as: ${tags.map((t) => `<span class="tag ${t.startsWith("no ") ? "neg" : ""}">${esc(t)}</span>`).join("")}`);
  if (p.wants.length) parts.push(`Featuring: ${p.wants.map((w) => { const have = state.fridge.includes(w.id) || ["sugar", "flour"].includes(w.id); return `<span class="tag ${have ? "have" : "missing"}" title="${have ? "In your fridge" : "Not in your fridge"}">${esc(displayName(w.id))} ${have ? "✓" : "✗ not in fridge"}</span>`; }).join("")}`);
  if (p.avoids.length) { const words = [...new Set(p.avoids.map((a) => a.word))]; parts.push(`Avoiding: ${words.map((w) => `<span class="tag neg">${esc(w)}</span>`).join("")}`); }
  el.innerHTML = parts.join(" &nbsp;·&nbsp; ") + esc(vibe);
}
function effectiveStyle() {
  if (state.style !== "auto") return { id: state.style, source: "chosen" };
  const id = inferStyle(parseMood(state.mood));
  return { id, source: id ? "mood" : null };
}
function renderStyles() {
  const opts = [["auto", "Auto (read my mood)"], ...Object.entries(STYLES).map(([id, s]) => [id, s.label])];
  $("style-chips").innerHTML = opts
    .map(([id, label]) => `<button type="button" class="chip ${state.style === id ? "active" : ""}" role="radio" aria-checked="${state.style === id}" data-style="${id}">${esc(label)}</button>`)
    .join("");
  renderStyleBlurb();
}
function renderStyleBlurb() {
  const { id, source } = effectiveStyle();
  const el = $("style-blurb");
  if (!id) el.textContent = state.style === "auto" ? "Auto: no strong vibe detected, so we'll cook it balanced. Words like fancy, homestyle, weird or street food will steer it." : "";
  else el.textContent = `${STYLES[id].label}${source === "mood" ? " (read from your mood)" : ""}: ${STYLES[id].blurb}`;
}
$("style-chips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-style]");
  if (!b) return;
  state.style = b.dataset.style;
  renderStyles();
  save();
});
function renderMoodChips() {
  const pool = [...MOOD_SUGGESTIONS].sort(() => Math.random() - 0.5).slice(0, 7);
  $("mood-chips").innerHTML = pool.map((s) => `<button type="button" class="chip" data-mood="${esc(s)}">${esc(s)}</button>`).join("");
}
$("mood-chips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mood]");
  if (!b) return;
  state.mood = b.dataset.mood;
  moodInput.value = state.mood;
  renderMoodReading();
  renderStyleBlurb();
  save();
});
moodInput.addEventListener("input", () => { state.mood = moodInput.value; renderMoodReading(); renderStyleBlurb(); save(); });
autocomplete(moodInput, $("mood-list"), {
  source: (q) => suggestMoods(q, 6).filter((s) => s.toLowerCase() !== q.toLowerCase().trim()).map((s) => ({ label: s, value: s })),
  onPick: (it) => { moodInput.value = it.value; state.mood = it.value; renderMoodReading(); renderStyleBlurb(); save(); },
  showOnFocus: true,
});

// ------------------------------------------------------------------ fridge
const ingInput = $("ing-input");
function addIngredients(ids, unknown = []) {
  const before = state.fridge.length;
  for (const id of ids) if (!state.fridge.includes(id)) state.fridge.push(id);
  renderFridge(unknown);
  save();
  return state.fridge.length - before;
}

// ------------------------------------------------------------------ voice dictation (Web Speech API)
const speechCtor = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = { rec: null, on: false, added: 0, heard: [], unknown: [] };
const MIC_ERRORS = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser's site settings to dictate.",
  "service-not-allowed": "Speech recognition isn't available in this browser right now.",
  "audio-capture": "No microphone found.",
  "no-speech": "Didn't hear anything. Tap the mic and try again.",
  network: "Speech recognition needs a network connection.",
  "language-not-supported": "Speech recognition doesn't support your language here.",
};
function dictate(text) {
  const r = parseIngredients(text);
  const added = addIngredients(r.ids, r.unknown);
  mic.added += added;
  mic.heard.push(...r.ids);
  mic.unknown.push(...r.unknown);
  return added;
}
function micUI(on) {
  mic.on = on;
  const b = $("mic-btn");
  b.classList.toggle("listening", on);
  b.setAttribute("aria-pressed", String(on));
  b.setAttribute("aria-label", on ? "Stop dictating" : "Dictate ingredients");
  ingInput.placeholder = on ? "Listening… say your ingredients" : ingInput.dataset.placeholder;
}
function startDictation() {
  const Ctor = speechCtor();
  if (!Ctor) return;
  const rec = new Ctor();
  const lang = navigator.language || "en-US";
  rec.lang = /^en\b/i.test(lang) ? lang : "en-US"; // the ingredient parser speaks English
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  mic.rec = rec; mic.added = 0; mic.heard = []; mic.unknown = [];
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) dictate(res[0].transcript);
      else interim += res[0].transcript;
    }
    ingInput.value = interim;
  };
  rec.onerror = (e) => { if (MIC_ERRORS[e.error]) toast(MIC_ERRORS[e.error]); };
  rec.onend = () => {
    mic.rec = null;
    ingInput.value = "";
    micUI(false);
    if (mic.added) toast(`Added ${mic.added} ingredient${mic.added === 1 ? "" : "s"} by voice`);
    else if (mic.heard.length) toast("Those are already in your fridge");
    else if (mic.unknown.length) toast("Didn't catch any ingredients. Try naming them one by one.");
  };
  try { rec.start(); micUI(true); }
  catch { mic.rec = null; toast("Couldn't start the microphone. Try again."); }
}
ingInput.dataset.placeholder = ingInput.placeholder;
if (speechCtor()) $("mic-btn").hidden = false;
$("mic-btn").addEventListener("click", () => { if (mic.rec) mic.rec.stop(); else startDictation(); });

function dietBlocks(id) {
  const d = INGREDIENTS[id];
  if (!d || !state.diet) return false;
  return state.diet === "vegan" ? d.vegan === false : d.vegetarian === false;
}
function renderFridge(unknown = []) {
  $("fridge-tags").innerHTML = state.fridge
    .map((id) => `<span class="tag-ing ${dietBlocks(id) ? "diet-off" : ""}" title="${dietBlocks(id) ? "Skipped for your diet" : esc(INGREDIENTS[id]?.note || "")}">${esc(displayName(id))}<button type="button" data-remove="${esc(id)}" aria-label="Remove ${esc(id)}">×</button></span>`)
    .join("");
  const n = state.fridge.length;
  $("fridge-count").textContent = n ? `${n} item${n === 1 ? "" : "s"}` : "";
  const u = $("unknown");
  if (unknown.length) {
    u.hidden = false;
    u.textContent = `Didn't recognize: ${unknown.join(", ")}. Try a simpler name (e.g. "chicken" instead of "rotisserie chicken thighs").`;
  } else u.hidden = true;
  document.querySelectorAll("#quick-add .chip").forEach((c) => c.classList.toggle("added", state.fridge.includes(c.dataset.add)));
  if (typeof renderMoodReading === "function" && $("mood-read")) renderMoodReading();
}
$("fridge-tags").addEventListener("click", (e) => {
  const b = e.target.closest("[data-remove]");
  if (!b) return;
  state.fridge = state.fridge.filter((x) => x !== b.dataset.remove);
  renderFridge();
  save();
  ingInput.focus();
});
$("fridge-box").addEventListener("click", (e) => { if (e.target === $("fridge-box")) ingInput.focus(); });
function commitText(text) {
  if (!text.trim()) return;
  const r = parseIngredients(text);
  addIngredients(r.ids, r.unknown);
  ingInput.value = "";
}
autocomplete(ingInput, $("ing-list"), {
  source: (q) => {
    const last = q.split(/[,;\n]/).pop().trim();
    if (!last) return [];
    return suggestIngredients(last, 10, state.fridge).map((s) => ({ ...s, hint: s.label !== s.id ? displayName(s.id) : INGREDIENTS[s.id]?.category || "" }));
  },
  onPick: (it) => {
    const parts = ingInput.value.split(/[,;]/);
    parts.pop();
    if (parts.join("").trim()) commitText(parts.join(","));
    addIngredients([it.id]);
    ingInput.value = "";
  },
  onEnter: (v) => commitText(v),
});
ingInput.addEventListener("keydown", (e) => {
  if (e.key === "Backspace" && !ingInput.value && state.fridge.length) {
    state.fridge.pop();
    renderFridge();
    save();
  }
});
ingInput.addEventListener("input", () => {
  if (/[,;]\s*$/.test(ingInput.value) && ingInput.value.replace(/[,;\s]/g, "")) commitText(ingInput.value);
});
ingInput.addEventListener("paste", (e) => {
  const text = e.clipboardData?.getData("text") || "";
  if (/[\n,]/.test(text)) { e.preventDefault(); commitText(text); }
});

$("paste-btn").addEventListener("click", () => { $("paste-area").hidden = false; $("paste-text").focus(); });
$("paste-cancel").addEventListener("click", () => { $("paste-area").hidden = true; });
$("paste-add").addEventListener("click", () => {
  const r = parseIngredients($("paste-text").value);
  const added = addIngredients(r.ids, r.unknown);
  toast(`Added ${added} ingredient${added === 1 ? "" : "s"}`);
  $("paste-text").value = "";
  $("paste-area").hidden = true;
});
$("file-input").addEventListener("change", async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  if (f.size > 1_000_000) { toast("That file is too big. Try a plain text list."); return; }
  const text = await f.text();
  const r = parseImport(text, f.name);
  const added = addIngredients(r.ids, r.unknown);
  toast(`Imported ${added} ingredient${added === 1 ? "" : "s"} from ${f.name}`);
  e.target.value = "";
});
$("sample-btn").addEventListener("click", () => {
  const f = pick(SAMPLE_FRIDGES);
  const r = parseIngredients(f.items.join(","));
  state.fridge = [];
  addIngredients(r.ids);
  toast(`Raided the ${f.name.toLowerCase()} (${r.ids.length} items)`);
});
$("clear-btn").addEventListener("click", () => { state.fridge = []; renderFridge(); save(); });
$("diet").addEventListener("change", (e) => { state.diet = e.target.value; renderFridge(); save(); });

// ------------------------------------------------------------------ fridge presets
const PRESET_KEY = "fridge-raid-presets-v1";
const PRESET_MAX = 30;
function loadPresets() {
  try {
    const arr = JSON.parse(localStorage.getItem(PRESET_KEY) || "[]");
    return Array.isArray(arr) ? arr.filter((p) => p && typeof p.name === "string" && Array.isArray(p.items)) : [];
  } catch { return []; }
}
function storePresets(list) {
  try { localStorage.setItem(PRESET_KEY, JSON.stringify(list)); return true; }
  catch { toast("Couldn't save. Your browser storage may be full or disabled."); return false; }
}
function renderPresets(selected) {
  const list = loadPresets().sort((a, b) => a.name.localeCompare(b.name));
  const sel = $("preset-select");
  sel.innerHTML = list.length
    ? list.map((p) => `<option value="${esc(p.name)}">${esc(p.name)} (${p.items.length})</option>`).join("")
    : `<option value="">No saved fridges yet</option>`;
  if (selected && list.some((p) => p.name === selected)) sel.value = selected;
  sel.disabled = $("preset-load").disabled = $("preset-delete").disabled = !list.length;
}
$("preset-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("preset-name").value.trim().replace(/\s+/g, " ").slice(0, 40);
  if (!name) { toast("Give this fridge a name first"); $("preset-name").focus(); return; }
  if (!state.fridge.length) { toast("Your fridge is empty. Add something before saving."); return; }
  const list = loadPresets();
  const i = list.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
  if (i < 0 && list.length >= PRESET_MAX) { toast(`You can keep up to ${PRESET_MAX} fridges. Delete one first.`); return; }
  const entry = { name: i >= 0 ? list[i].name : name, items: [...state.fridge], diet: state.diet || "", savedAt: Date.now() };
  if (i >= 0) list[i] = entry; else list.push(entry);
  if (!storePresets(list)) return;
  $("preset-name").value = "";
  renderPresets(entry.name);
  toast(i >= 0 ? `Updated "${entry.name}"` : `Saved "${entry.name}" (${entry.items.length} items)`);
});
$("preset-load").addEventListener("click", () => {
  const p = loadPresets().find((x) => x.name === $("preset-select").value);
  if (!p) return;
  const ids = p.items.filter((id) => INGREDIENTS[id]);
  state.fridge = [...new Set(ids)];
  state.diet = ["vegetarian", "vegan"].includes(p.diet) ? p.diet : "";
  $("diet").value = state.diet;
  renderFridge();
  save();
  const lost = p.items.length - ids.length;
  toast(`Loaded "${p.name}"${lost ? ` (${lost} item${lost === 1 ? "" : "s"} no longer recognized)` : ""}`);
});
$("preset-delete").addEventListener("click", () => {
  const name = $("preset-select").value;
  if (!name || !confirm(`Delete the saved fridge "${name}"?`)) return;
  storePresets(loadPresets().filter((p) => p.name !== name));
  renderPresets();
  toast(`Deleted "${name}"`);
});

$("quick-add").innerHTML = Object.entries(QUICK)
  .map(([g, ids]) => `<div class="quick-group"><h4>${esc(g)}</h4><div class="chips small">${ids.filter((id) => INGREDIENTS[id]).map((id) => `<button type="button" class="chip" data-add="${esc(id)}">${esc(displayName(id))}</button>`).join("")}</div></div>`)
  .join("");
$("quick-add").addEventListener("click", (e) => {
  const b = e.target.closest("[data-add]");
  if (!b) return;
  const id = b.dataset.add;
  if (state.fridge.includes(id)) state.fridge = state.fridge.filter((x) => x !== id);
  else state.fridge.push(id);
  renderFridge();
  save();
});

// ------------------------------------------------------------------ chef / cuisine
const AVATAR_COLORS = ["#e8432e", "#2c5d8f", "#2f7d4f", "#c98a12", "#7b3fa0", "#111111", "#b8301f", "#0f7c80"];
function initials(name) {
  const clean = name.replace(/\(.*?\)/g, "").trim();
  const parts = clean.split(/[\s-]+/).filter(Boolean);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] || "")).toUpperCase();
}
// The 8 regulars of the current season (2026), per the Season 6 column of the
// Wikipedia chef table. They are pinned to the top in this order.
const MAIN_2026 = ["choi-hyun-seok", "jung-ho-young", "kim-poong", "sam-kim", "kwon-sung-jun", "park-eun-young", "son-jong-won", "yoon-nam-no"];
const mainRank = (id) => { const i = MAIN_2026.indexOf(id); return i < 0 ? Infinity : i; };
function chefCard(c) {
  const color = AVATAR_COLORS[hashString(c.id) % AVATAR_COLORS.length];
  const seasons = `${MAIN_2026.includes(c.id) ? `<span class="badge main" title="One of the 8 regular chefs in the current 2026 season">2026 main 8</span>` : ""}<span class="badge" title="Years as a regular chef on Chef &amp; My Fridge">${esc(c.years || "")}</span>${c.episodes ? `<span class="badge" title="Episodes as a regular (Wikipedia chef table)">${c.episodes} eps</span>` : ""}`;
  const cuisines = c.cuisines.map((x) => `<span class="badge">${esc(CUISINES[x]?.name || x)}</span>`).join("");
  return `<article class="chef ${state.chefId === c.id ? "active" : ""}" data-chef="${esc(c.id)}">
    <button type="button" class="chef-select" data-select="${esc(c.id)}" aria-pressed="${state.chefId === c.id}">
      <span class="chef-top"><span class="avatar" style="background:${color}" aria-hidden="true">${esc(initials(c.name))}</span>
      <span><span class="chef-name">${esc(c.name)}</span><br /><span class="chef-ko">${esc(c.nameKo || "")} · ${esc(c.specialty)}</span></span></span>
      <span class="chef-tagline">${esc(c.tagline)}</span>
      <span class="chef-badges">${seasons}${cuisines}</span>
    </button>
    <button type="button" class="chef-more" data-more="${esc(c.id)}" aria-expanded="false">Details</button>
    <div class="chef-detail" hidden>
      <p>${esc(c.bio)}</p>
      <p><b>On the show:</b> ${esc(c.knownFor)}</p>
      ${c.showDishes?.length ? `<p><b>Show dishes:</b></p><ul>${c.showDishes.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
      <p><b>Signature moves:</b> ${esc(c.signatureTechniques.join("; "))}</p>
      <p><b>Leans on:</b> ${esc(c.favoriteIngredients.map(displayName).join(", "))}</p>
      ${c.sources?.length ? `<p class="muted small">Sources: ${c.sources.map((s, i) => `<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">[${i + 1}]</a>`).join(" ")}</p>` : ""}
    </div>
  </article>`;
}
function renderChefs() {
  const q = $("chef-search").value.toLowerCase().trim();
  const list = CHEFS.filter((c) => state.season === "all" || c.seasons.includes(state.season)).filter((c) => {
    if (!q) return true;
    const hay = [c.name, c.nameKo, c.specialty, c.tagline, ...c.cuisines.map((x) => CUISINES[x]?.name || x)].join(" ").toLowerCase();
    return hay.includes(q);
  });
  list.sort((a, b) => mainRank(a.id) - mainRank(b.id));
  $("chef-grid").innerHTML = list.length ? list.map(chefCard).join("") : `<p class="muted">No chef matches "${esc(q)}".</p>`;
}
$("chef-grid").addEventListener("click", (e) => {
  const sel = e.target.closest("[data-select]");
  const more = e.target.closest("[data-more]");
  if (sel) {
    state.chefId = state.chefId === sel.dataset.select ? null : sel.dataset.select;
    renderChefs();
    renderSelection();
    save();
  } else if (more) {
    const detail = more.nextElementSibling;
    detail.hidden = !detail.hidden;
    more.setAttribute("aria-expanded", String(!detail.hidden));
    more.textContent = detail.hidden ? "Details" : "Hide details";
  }
});
$("chef-search").addEventListener("input", renderChefs);
$("season-filter").addEventListener("click", (e) => {
  const b = e.target.closest("[data-season]");
  if (!b) return;
  state.season = b.dataset.season;
  document.querySelectorAll("#season-filter .chip").forEach((c) => c.classList.toggle("active", c === b));
  renderChefs();
  save();
});
function renderCuisines() {
  $("cuisine-grid").innerHTML = Object.entries(CUISINES)
    .map(([id, c]) => `<button type="button" class="cuisine ${state.cuisineId === id ? "active" : ""}" data-cuisine="${esc(id)}" aria-pressed="${state.cuisineId === id}"><b>${esc(c.name)}</b><span>${esc(c.blurb)}</span></button>`)
    .join("");
}
$("cuisine-grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cuisine]");
  if (!b) return;
  state.cuisineId = state.cuisineId === b.dataset.cuisine ? null : b.dataset.cuisine;
  renderCuisines();
  renderSelection();
  save();
});
function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll(".seg-btn").forEach((b) => {
    const on = b.dataset.mode === mode;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", String(on));
  });
  $("chef-pane").hidden = mode !== "chef";
  $("cuisine-pane").hidden = mode !== "cuisine";
  $("surprise-pane").hidden = mode !== "surprise";
  renderSelection();
  save();
}
document.querySelectorAll(".seg-btn").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
function renderSelection() {
  const el = $("selection");
  if (state.mode === "chef") {
    const c = CHEFS.find((x) => x.id === state.chefId);
    el.textContent = c ? `Cooking in the style of ${c.name}${c.nameKo ? ` (${c.nameKo})` : ""}.` : "Pick a chef, or we'll pick one for you.";
  } else if (state.mode === "cuisine") {
    el.textContent = state.cuisineId ? `Cuisine: ${CUISINES[state.cuisineId].name}.` : "Pick a cuisine, or we'll match one to your fridge.";
  } else el.textContent = "Chef's choice. Brace yourself.";
}

// Surprise / no chef picked: choose a chef whose favorites overlap the fridge and whose cuisine fits the mood.
function surpriseChef() {
  const m = parseMood(state.mood);
  const scored = CHEFS.map((c) => {
    let s = c.favoriteIngredients.filter((x) => state.fridge.includes(x)).length;
    for (const cu of c.cuisines) s += (m.cuisines[cu] || 0) * 0.8;
    const st = STYLES[effectiveStyle().id];
    if (st?.creativity) {
      const [lo, hi] = st.creativity;
      if (c.creativity < lo || c.creativity > hi) s -= 2.5;
      else s += 1;
    }
    return { c, s: s + Math.random() * 2 };
  }).sort((a, b) => b.s - a.s);
  return pick(scored.slice(0, 5)).c.id;
}

// ------------------------------------------------------------------ generate
let currentChef = null;
function generate({ reroll = false } = {}) {
  const err = $("error");
  err.hidden = true;
  if (!state.fridge.length) {
    err.textContent = copy().empty;
    err.hidden = false;
    $("ing-input").focus();
    return;
  }
  if (!reroll) {
    currentChef = state.mode === "chef" ? state.chefId || surpriseChef() : state.mode === "surprise" ? surpriseChef() : null;
  } else if (state.mode === "surprise" || (state.mode === "chef" && !state.chefId)) {
    if (Math.random() < 0.5) currentChef = surpriseChef();
  }
  state.seed = (state.seed + 0x9e3779b1) >>> 0;
  const r = generateRecipe({
    fridge: state.fridge,
    mood: state.mood,
    chefId: currentChef,
    cuisineId: state.mode === "cuisine" ? state.cuisineId : null,
    seed: state.seed,
    battle: state.battle,
    diet: state.diet || null,
    avoid: state.history,
    style: state.style,
  });
  if (!r.ok) {
    err.textContent = r.reason === "empty" ? (state.fridge.length ? r.message : copy().empty) : r.message;
    err.hidden = false;
    return;
  }
  state.last = r;
  state.history.templates = [r.template, ...state.history.templates].slice(0, 3);
  state.history.mains = [r.main, ...state.history.mains].slice(0, 2);
  renderResult(r);
}

function renderResult(r) {
  const res = $("result");
  res.hidden = false;
  $("how").textContent = pick(copy().how);
  const title = $("dish-title");
  title.textContent = r.title;
  title.style.animation = "none";
  void title.offsetWidth;
  title.style.animation = "";
  const by = [];
  if (r.chef) by.push(`In the style of <b>${esc(r.chef.name)}</b>${r.chef.nameKo ? ` (${esc(r.chef.nameKo)})` : ""}`);
  by.push(esc(r.cuisineName));
  if (r.templateName !== r.cuisineName) by.push(esc(r.templateName));
  by.push(`${r.minutes} min`);
  if (r.styleLabel) by.push(esc(r.styleLabel));
  const nick = $("dish-nick");
  nick.hidden = !r.nickname;
  nick.textContent = r.nickname ? `Battle name: “${r.nickname}”` : "";
  $("dish-by").innerHTML = by.join(" · ");
  $("show-btn").textContent = pick(copy().show);
  $("nah-btn").textContent = pick(copy().nah);
  renderRecipe(r);
  $("recipe").hidden = !state.recipeOpen;
  res.scrollIntoView({ behavior: "smooth", block: "start" });
}

const LABEL_ORDER = ["Main", "Base", "Vegetables", "Aromatics", "Liquid", "Seasoning", "Richness", "Cooking fat", "Finish", "Chef's touch", "Pantry"];
const STATUS_TEXT = { good: "Balanced", low: "Needs more", high: "Heavy", season: "Season to taste" };
const HEAT_NAMES = { sear: "Sear", "stir-fry": "Stir-fry", saute: "Sauté", roast: "Roast", simmer: "Simmer", braise: "Braise", raw: "Raw / no-cook", "pan-fry": "Pan-fry", poach: "Poach", steam: "Steam", bake: "Bake", grill: "Grill", broil: "Broil", blanch: "Blanch", "deep-fry": "Deep-fry", toast: "Toast" };

function meter(name, m) {
  const max = Math.max(12, m.value + 1, m.target[1] + 2);
  const lo = (m.target[0] / max) * 100;
  const hi = (m.target[1] / max) * 100;
  const fill = Math.min(100, (m.value / max) * 100);
  return `<div class="meter">
    <div class="meter-head"><b>${name}</b><span class="status ${m.status}">${STATUS_TEXT[m.status] || m.status}</span></div>
    <div class="bar" role="img" aria-label="${name} level ${m.value} of target ${m.target[0]} to ${m.target[1]}"><span class="band" style="left:${lo}%;width:${hi - lo}%"></span><span class="fill" style="width:${fill}%"></span></div>
    <p class="from">${m.sources.length ? `From ${esc(m.sources.map(displayName).join(", "))}` : name === "Salt" ? "From salt, to taste" : "Nothing yet"}</p>
    ${m.rule ? `<p>${esc(m.rule)}</p>` : ""}
  </div>`;
}

function renderRecipe(r) {
  const heatName = HEAT_NAMES[r.sfah.heat.method] || r.sfah.heat.method;
  const meta = [`⏱ ${r.minutes} min`, "Serves 2", ...new Set([r.cuisineName, r.templateName])];
  if (heatName.toLowerCase() !== r.templateName.toLowerCase()) meta.push(heatName);
  if (r.styleLabel) meta.push(`${r.styleLabel}${r.styleSource === "mood" ? " (from your mood)" : ""}`);
  if (r.battle) meta.push("15-min battle");
  $("meta").innerHTML = meta.map((x) => `<span>${esc(x)}</span>`).join("") + r.mood.map((t) => `<span class="mood">${esc(t)}</span>`).join("");
  const warns = [...r.warnings];
  if (r.droppedForDiet.length) warns.push(`Skipped for your ${state.diet || "diet"}: ${r.droppedForDiet.map(displayName).join(", ")}.`);
  $("warnings").innerHTML = warns.map((w) => `<p>${esc(w)}</p>`).join("");

  // Ingredients grouped
  const groups = {};
  for (const i of r.ingredients) (groups[i.label] = groups[i.label] || []).push(i);
  $("ing-groups").innerHTML = LABEL_ORDER.filter((l) => groups[l])
    .map((l) => `<div class="ing-group"><h4>${esc(l)}</h4><ul>${groups[l].map((i) => `<li title="${esc(i.note || "")}"><span><span class="ing-name">${esc(cap(i.name))}</span>${i.group === "chef" ? `<span class="src chef">chef</span>` : i.fromFridge ? `<span class="src fridge">✓ fridge</span>` : `<span class="src pantry">pantry</span>`}</span><span class="amt">${esc(i.amount)}</span></li>`).join("")}</ul></div>`)
    .join("");
  $("extras").innerHTML = r.extras.length
    ? `<div class="extras"><h4>Not in your fridge, but would make it better</h4><ul>${r.extras.map((e) => `<li>+ <b>${esc(cap(e.name))}</b>: ${esc(e.text)}</li>`).join("")}</ul></div>`
    : "";
  $("unused").innerHTML = r.unused.length ? `<div class="unused"><h4>Still in your fridge</h4>${esc(r.unused.map(displayName).join(", "))}</div>` : "";

  $("steps").innerHTML = r.steps.map((s) => `<li>${esc(s)}</li>`).join("");
  const tip = $("chef-tip");
  const tipParts = [];
  if (r.chefTip && r.chef) tipParts.push(`<b>${esc(r.chef.name)}-style tip:</b> ${esc(r.chefTip)}`);
  if (r.finishingTouch) tipParts.push(`<b>Finishing move:</b> ${esc(r.finishingTouch.text)}`);
  tip.innerHTML = tipParts.join("<br />");
  tip.hidden = !tipParts.length;

  const h = r.sfah.heat;
  $("sfah").innerHTML = meter("Salt", r.sfah.salt) + meter("Fat", r.sfah.fat) + meter("Acid", r.sfah.acid) +
    `<div class="meter"><div class="meter-head"><b>Heat</b><span class="status heat">${esc(HEAT_NAMES[h.method] || h.method)} · ${esc(h.level)}</span></div>
     <p>${esc(h.text)}</p>${h.doneness ? `<p class="from">Done when: ${esc(h.doneness)}</p>` : ""}${h.rule ? `<p>${esc(h.rule)}</p>` : ""}</div>`;
  const t = r.tastes;
  $("tastes").innerHTML = [
    `<span><b>Sweet</b> ${t.sweet.value}</span>`,
    `<span><b>Umami</b> ${t.umami.value}${t.umami.sources.length ? ` · ${esc(t.umami.sources.slice(0, 3).map(displayName).join(", "))}` : ""}</span>`,
    `<span><b>Chili heat</b> ${!t.spice.sources.length || t.spice.value < 0.5 ? "none" : t.spice.value < 2 ? "mild" : t.spice.value < 4.5 ? "medium" : "hot"}${t.spice.sources.length ? ` · ${esc(t.spice.sources.map(displayName).join(", "))}` : ""}</span>`,
    `<span><b>Crunch</b> ${t.crunch.value}${t.crunch.sources.length ? ` · ${esc(t.crunch.sources.slice(0, 3).map(displayName).join(", "))}` : ""}</span>`,
  ].join("");
  const KIND = { pairing: "pairing", affinity: "combo", sfah: "SFAH", texture: "texture", balance: "balance", twist: "twist" };
  $("why").innerHTML = r.why.map((w) => `<li><span class="k">${KIND[w.kind] || w.kind}</span>${esc(w.text)}</li>`).join("");

  $("timer").hidden = !r.battle;
  resetTimer();
}

$("steps").addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) li.classList.toggle("done"); });
$("show-btn").addEventListener("click", () => {
  state.recipeOpen = true;
  $("recipe").hidden = false;
  $("recipe").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("nah-btn").addEventListener("click", () => generate({ reroll: true }));
$("go").addEventListener("click", () => { state.recipeOpen = false; generate(); });

function recipeText(r) {
  const lines = [r.title.toUpperCase(), r.nickname ? `"${r.nickname}"` : "", r.chef ? `In the style of ${r.chef.name}` : "", `${r.cuisineName} · ${r.templateName} · ${r.minutes} min · serves 2`, "", "INGREDIENTS"];
  for (const i of r.ingredients) lines.push(`- ${i.name}: ${i.amount}`);
  if (r.extras.length) { lines.push("", "OPTIONAL EXTRAS"); r.extras.forEach((e) => lines.push(`- ${e.name}: ${e.text}`)); }
  lines.push("", "METHOD");
  r.steps.forEach((s, n) => lines.push(`${n + 1}. ${s}`));
  if (r.chefTip) lines.push("", `Tip: ${r.chefTip}`);
  lines.push("", "WHY IT WORKS");
  r.why.forEach((w) => lines.push(`- ${w.text}`));
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}
$("copy-btn").addEventListener("click", async () => {
  if (!state.last) return;
  try { await navigator.clipboard.writeText(recipeText(state.last)); toast("Recipe copied"); }
  catch { toast("Couldn't access the clipboard"); }
});
$("print-btn").addEventListener("click", () => window.print());

// ------------------------------------------------------------------ battle timer
let timerId = null;
let remaining = 900;
function drawClock() {
  const c = $("clock");
  if (remaining <= 0) { c.textContent = copy().timesUp; c.classList.add("done"); return; }
  c.classList.remove("done");
  c.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
}
function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  remaining = 900;
  $("timer-start").textContent = "Start the clock";
  drawClock();
}
$("timer-start").addEventListener("click", () => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    $("timer-start").textContent = "Resume";
    return;
  }
  if (remaining <= 0) remaining = 900;
  $("timer-start").textContent = "Pause";
  timerId = setInterval(() => {
    remaining -= 1;
    drawClock();
    if (remaining <= 0) { clearInterval(timerId); timerId = null; $("timer-start").textContent = "Again"; }
  }, 1000);
});
$("timer-reset").addEventListener("click", resetTimer);

// ------------------------------------------------------------------ toggles
$("battle").addEventListener("change", (e) => { state.battle = e.target.checked; save(); });

// ------------------------------------------------------------------ init
$("battle").checked = state.battle;
$("diet").value = state.diet;
moodInput.value = state.mood;
document.querySelectorAll("#season-filter .chip").forEach((c) => c.classList.toggle("active", c.dataset.season === state.season));
renderMoodChips();
renderMoodReading();
renderStyles();
renderFridge();
renderPresets();
renderChefs();
renderCuisines();
setMode(state.mode);
