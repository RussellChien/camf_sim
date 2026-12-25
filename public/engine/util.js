// Small shared helpers. Pure functions, no DOM, so they run in Node tests and the browser.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick from [{item, weight}] proportionally to weight (weights <= 0 are skipped).
export function weightedPick(entries, rand) {
  const pool = entries.filter((e) => e.weight > 0);
  if (!pool.length) return null;
  const total = pool.reduce((s, e) => s + e.weight, 0);
  let r = rand() * total;
  for (const e of pool) {
    r -= e.weight;
    if (r <= 0) return e.item;
  }
  return pool[pool.length - 1].item;
}

// Softmax-style sampling over scored candidates: higher temperature = more variety.
export function softPick(scored, rand, temperature = 1) {
  if (!scored.length) return null;
  const max = Math.max(...scored.map((s) => s.score));
  return weightedPick(
    scored.map((s) => ({ item: s.item, weight: Math.exp((s.score - max) / Math.max(temperature, 0.01)) })),
    rand
  );
}

export function listJoin(items, conj = "and") {
  const a = items.filter(Boolean);
  if (a.length === 0) return "";
  if (a.length === 1) return a[0];
  if (a.length === 2) return `${a[0]} ${conj} ${a[1]}`;
  return `${a.slice(0, -1).join(", ")} ${conj} ${a[a.length - 1]}`;
}

const SMALL = new Set(["and", "with", "of", "the", "a", "in", "on", "or", "&"]);
export function titleCase(s) {
  return s
    .split(" ")
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

export function uniq(arr) {
  return [...new Set(arr)];
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
