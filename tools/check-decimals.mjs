// Compares the numbers with decimals of each aligned sentence in Portuguese ("6,25") and English ("6.25").
// A difference is accepted only if its sentence id is in docs/translation-differences.md; any other one fails.
// Needs site/v1/ (node build.mjs). Usage: node tools/check-decimals.mjs [meeting]
// Exit: 0 no undocumented difference, 1 undocumented difference found, 2 unknown meeting.
import fs from 'node:fs';
const sentences = JSON.parse(fs.readFileSync('site/v1/sentences.json'));
const doc = fs.readFileSync('docs/translation-differences.md', 'utf8');
const known = new Set(doc.match(/st\d+-p\d+-s\d+/g) || []);
const only = process.argv[2] ? +process.argv[2] : null;
if (only !== null && !sentences.some(s => s.meeting === only)) { console.error(`Meeting ${process.argv[2]} is not in site/v1/sentences.json.`); process.exit(2); }
const nums = (t, re, sep) => (t.match(re) || []).map(x => x.replace(sep, '.')).sort();
let checked = 0, waiting = 0; const found = [], listed = [];
for (const s of sentences) {
  if (only !== null && s.meeting !== only) continue;
  if (s.text_en == null) { waiting++; continue; } // English awaiting the official translation
  const pt = nums(s.text_pt, /\d+,\d+/g, ','), en = nums(s.text_en, /\d+\.\d+/g, '.');
  if (pt.length || en.length) checked++;
  if (pt.join() === en.join()) continue;
  const onlyPt = pt.filter(x => !en.includes(x)), onlyEn = en.filter(x => !pt.includes(x));
  (known.has(s.id) ? listed : found).push(`${s.id} [${s.unit}]  pt only: ${onlyPt.join(' ') || '-'}  en only: ${onlyEn.join(' ') || '-'}`);
  if (!known.has(s.id)) found.push(`   PT: ${s.text_pt}`, `   EN: ${s.text_en}`);
}
console.log(`${checked} sentences with decimals checked${only !== null ? ` in meeting ${only}` : ''}; ${listed.length} differences listed in docs/translation-differences.md.${waiting ? ` ${waiting} sentences skipped: English awaiting the official translation.` : ''}`);
if (found.length) {
  console.error(`\nDifferences not in docs/translation-differences.md:\n${found.join('\n')}`);
  process.exit(1);
}
