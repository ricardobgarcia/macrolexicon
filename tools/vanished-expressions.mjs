// Portuguese expressions of 2 to 4 words that stayed in several statements in a row and then vanished.
// Needs site/v1/ (node build.mjs). Usage: node tools/vanished-expressions.mjs [--min-run 6] [--gone 2] [--json]
// --gone: absent from this many latest statements. Prints one line per group of fragments from the same sentence,
// longest run first. Choosing the relevant ones and leaving out boilerplate is done by hand (see expression-runs.mjs).
import fs from 'node:fs';
await import(new URL('../site/timeline.js', import.meta.url));
const { norm } = globalThis.Timeline;
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
const MIN = opt('--min-run', 6), GONE = opt('--gone', 2);
const meetings = JSON.parse(fs.readFileSync('site/v1/meetings.json')), sentences = JSON.parse(fs.readFileSync('site/v1/sentences.json'));
const idx = new Map(meetings.map((r, i) => [r.meeting, i])), N = meetings.length;
// Words that cannot start or end an expression.
const STOP = new Set(norm('a o as os um uma uns umas de da do das dos em no na nos nas num numa ao aos à às pelo pela pelos pelas por para com sem sob sobre entre e ou mas que se como sua seu suas seus mais menos já ainda não é são foi ser está estão tem têm há isso esse essa esses essas este esta isto nesse nessa desse dessa deste desta neste nesta tal tais muito bem também quanto qual quais cujo onde quando até após desde ante lhe lhes ele ela eles elas').split(' '));
const gram = new Map();
for (const s of sentences) for (const seg of s.text_pt.split(/[,;:.()“”"!?–—•·]+/)) {
  const w = seg.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) || [];
  for (let n = 2; n <= 4; n++) for (let i = 0; i + n <= w.length; i++) {
    const g = w.slice(i, i + n), k = g.map(x => norm(x)).join(' ');
    if (STOP.has(norm(g[0])) || STOP.has(norm(g[n - 1])) || g.some(x => /\d/.test(x))) continue;
    if (!gram.has(k)) gram.set(k, { text: g.join(' '), ms: new Set(), ex: new Map() });
    const o = gram.get(k); o.ms.add(s.meeting); if (!o.ex.has(s.meeting)) o.ex.set(s.meeting, s.id);
  }
}
const out = [];
for (const [k, o] of gram) {
  const p = [...o.ms].map(m => idx.get(m)).sort((a, b) => a - b); let best = [p[0], p[0]], a = p[0];
  for (let j = 1; j <= p.length; j++) { if (j < p.length && p[j] === p[j - 1] + 1) continue; if (p[j - 1] - a > best[1] - best[0]) best = [a, p[j - 1]]; a = p[j]; }
  const run = best[1] - best[0] + 1, last = p.at(-1);
  if (run >= MIN && last < N - GONE) out.push({ k, text: o.text, n: k.split(' ').length, ms: o.ms, run, from: meetings[best[0]].meeting, to: meetings[best[1]].meeting, first: meetings[p[0]].meeting, last: meetings[last].meeting, total: p.length, ex: o.ex });
}
// Drop fragments of a longer expression with the same meetings, then group what comes from the same sentence.
const sig = o => [...o.ms].sort().join(',');
const bySig = new Map(); for (const o of out) { const s = sig(o); if (!bySig.has(s)) bySig.set(s, []); bySig.get(s).push(o); }
const keep = []; for (const g of bySig.values()) for (const o of g) if (!g.some(x => x !== o && x.n > o.n && (' ' + x.k + ' ').includes(' ' + o.k + ' '))) keep.push(o);
const groups = new Map(); for (const o of keep) { const s = sig(o) + '|' + o.ex.get(o.last); if (!groups.has(s)) groups.set(s, []); groups.get(s).push(o); }
const list = [...groups.values()].map(g => { g.sort((a, b) => b.n - a.n || b.text.length - a.text.length); return { ...g[0], also: g.slice(1).map(x => x.text) }; }).sort((a, b) => b.run - a.run || b.total - a.total);
if (process.argv.includes('--json')) console.log(JSON.stringify(list.map(({ k, ms, ex, ...o }) => ({ ...o, meetings: [...ms].sort((a, b) => a - b), example: ex.get(o.last) })), null, 1));
else { console.error(`${gram.size} expressions; ${out.length} with ${MIN}+ in a row and gone; ${list.length} groups`); list.forEach((o, i) => console.log(`${i + 1}. ${o.text} | ${o.from}–${o.to} (${o.run}) | first ${o.first}, last ${o.last}`)); }
