import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const inp = process.env.MAKEFUN_INPUT_DIR || '/input';
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inp)[0];
const b = readFileSync(inp + '/' + name);
const n = b.length;
let cap = 1024;
while (cap < n) cap <<= 1;
if (cap > 262144) cap = 262144;
const mask = cap - 1;
const starts = new Int32Array(cap).fill(-1);
const lens = new Int32Array(cap);
const counts = new Int32Array(cap);
const hashes = new Int32Array(cap);
const slots = [];
function same(s, len, t) {
  for (let i = 0; i < len; i++) if (b[s + i] !== b[t + i]) return false;
  return true;
}
let i = 0;
while (i < n) {
  while (i < n && (b[i] < 97 || b[i] > 122)) i++;
  if (i >= n) break;
  const s = i;
  let h = 2166136261;
  while (i < n && b[i] >= 97 && b[i] <= 122) h = Math.imul(h ^ b[i++], 16777619);
  const len = i - s;
  h ^= h >>> 16;
  const key = Math.imul(h ^ len, 2246822519);
  let p = key & mask;
  while (true) {
    const st = starts[p];
    if (st < 0) {
      starts[p] = s; lens[p] = len; counts[p] = 1; hashes[p] = key;
      slots.push(p);
      break;
    }
    if (hashes[p] === key && lens[p] === len && same(s, len, st)) {
      counts[p]++;
      break;
    }
    p = (p + 1) & mask;
  }
}
function cmpWord(p, q) {
  const a = starts[p], c = starts[q];
  const la = lens[p], lc = lens[q];
  const m = la < lc ? la : lc;
  for (let k = 0; k < m; k++) {
    const d = b[a + k] - b[c + k];
    if (d) return d;
  }
  return la - lc;
}
const cs = new Int32Array(slots.length);
for (let k = 0; k < slots.length; k++) cs[k] = counts[slots[k]];
cs.sort();
const thr = slots.length > 10 ? cs[cs.length - 10] : 0;
const top = [];
for (const p of slots) {
  if (counts[p] < thr) continue;
  if (counts[p] === thr && top.length >= 10) {
    let worst = -1;
    for (let k = 0; k < top.length; k++)
      if (counts[top[k]] === thr && (worst < 0 || cmpWord(top[k], top[worst]) > 0)) worst = k;
    if (worst >= 0 && cmpWord(p, top[worst]) < 0) top[worst] = p;
    continue;
  }
  top.push(p);
}
top.sort((p, q) => counts[q] - counts[p] || cmpWord(p, q));
let ans = '';
for (let k = 0; k < top.length && k < 10; k++) {
  const p = top[k];
  ans += b.toString('latin1', starts[p], starts[p] + lens[p]) + ' ' + counts[p] + '\n';
}
writeFileSync(out + '/' + name.replace(/\.in$/, '.out'), ans);
