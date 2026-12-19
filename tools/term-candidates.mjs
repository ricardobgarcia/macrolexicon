// Portuguese timeline of candidate terms, with the same engine as the page, without changing TERMS.
// Needs site/v1/ (node build.mjs). Usage: node tools/term-candidates.mjs ["name:pattern" ...]
// Patterns are accent-free and lowercase, as in TERMS. Without arguments, uses the list checked on 2026-12-19.
import fs from 'node:fs';
await import(new URL('../site/timeline.js', import.meta.url));
const { timeline } = globalThis.Timeline;
const meetings = JSON.parse(fs.readFileSync('site/v1/meetings.json')), sentences = JSON.parse(fs.readFileSync('site/v1/sentences.json'));
const args = process.argv.slice(2).map(a => a.split(':'));
const C = args.length ? args : [['ociosidade', 'ociosidade'], ['reformas', 'reformas?'], ['taxa estrutural', 'taxa (de juros )?estrutural'], ['estimulativa', 'estimulativ[ao]s?'],
  ['contracionista', 'contracionistas?'], ['prescrição futura', 'prescricao futura'], ['balanço de riscos', 'balanco de riscos'], ['cautela', 'cautela'],
  ['vigilante', 'vigilantes?'], ['política fiscal', 'politica fiscal'], ['choque', 'choques?']];
const rng = ms => { if (!ms.length) return '—'; const o = []; let a = ms[0], b = ms[0]; for (const m of ms.slice(1)) { if (m === b + 1) b = m; else { o.push(a === b ? a : a + '–' + b); a = b = m; } } o.push(a === b ? a : a + '–' + b); return o.join(', '); };
const years = meetings.map(r => r.date.slice(2, 4)), w = Math.max(...C.map(c => c[0].length)) + 2;
let label = ''.padEnd(meetings.length), tick = '';
years.forEach((y, i) => { const first = i === 0 || y !== years[i - 1]; tick += first ? '|' : ' '; if (first) label = label.slice(0, i) + '’' + y + label.slice(i + 3); });
console.log('```\n' + ''.padEnd(w) + label.slice(0, meetings.length) + '\n' + ''.padEnd(w) + tick);
const res = [];
for (const [name, pattern] of C) {
  const tl = timeline(meetings, sentences, { slug: name, free: true, pt: { name, pattern }, en: { name, pattern } }, 'pt');
  const on = tl.points.filter(p => p.occurrences.length).map(p => p.meeting);
  console.log(name.padEnd(w) + tl.points.map(p => p.occurrences.length ? '█' : '·').join('') + '  ' + on.length);
  res.push({ name, on, wordings: tl.wordings.sort((a, b) => b.meetings.length - a.meetings.length) });
}
console.log('```');
for (const r of res) {
  console.log(`\n**${r.name}**: ${r.on.length} meetings (${rng(r.on)})`);
  r.wordings.slice(0, 4).forEach(v => console.log(`- ${v.text} · ${rng(v.meetings)}`));
  if (r.wordings.length > 4) console.log(`- … and ${r.wordings.length - 4} more wordings`);
}
