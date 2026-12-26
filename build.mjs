// Builds site/v1/ from meetings.csv, context.csv and texts/{pt,en}/<meeting>.txt, then the HTML pages (pages.mjs).
// A meeting without texts/en/<meeting>.txt is published in Portuguese, with English marked as awaiting the official translation.
import fs from 'node:fs';
import './site/timeline.js';
import { buildPages, ORIGIN, PATH } from './pages.mjs';
import { documentApi } from './api.mjs';
import { buildMcpIndex } from './mcp.mjs';
import { buildProjections } from './projections.mjs';
import { addEnglish } from './projections-en.mjs';
const { TERMS, timeline, divergence, review, compare, units, SIMILARITY, SENTENCE, ABBREVIATIONS } = globalThis.Timeline;
// CSV with quoted fields (commas, quotes and line breaks inside quotes), as written by q below.
function parseCsv(t) {
  const rows = [[]]; let f = '', i = 0, quoted = false;
  for (t = t.replace(/^\uFEFF/, ''); i < t.length; i++) {
    const c = t[i];
    if (quoted) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') quoted = false; else f += c; }
    else if (c === '"' && f === '') quoted = true;
    else if (c === ',') { rows.at(-1).push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; rows.at(-1).push(f); f = ''; rows.push([]); }
    else f += c;
  }
  if (quoted) throw Error('CSV: unclosed quote');
  if (f !== '' || rows.at(-1).length) rows.at(-1).push(f);
  return rows.filter(r => r.length > 1 || (r.length === 1 && r[0] !== ''));
}
const csv = f => { const [h, ...l] = parseCsv(fs.readFileSync(f, 'utf8')); for (const c of l) if (c.length !== h.length) throw Error(`${f}: ${c.length} fields, expected ${h.length}: ${c.join(',')}`); return l.map(c => Object.fromEntries(h.map((k, i) => [k, c[i]]))); };
const q = v => /[",\n]/.test(v = String(v ?? '')) ? '"' + v.replace(/"/g, '""') + '"' : v;
// cols: the columns of an empty list (only the header is written).
const toCsv = (l, cols) => { const k = l.length ? Object.keys(l[0]) : cols; return [k.join(','), ...l.map(o => k.map(c => q(o[c])).join(','))].join('\n') + '\n'; };
const out = 'site/v1/', json = (f, o) => fs.writeFileSync(out + f, JSON.stringify(o, null, 1) + '\n');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out + 'terms', { recursive: true }); fs.mkdirSync(out + 'changes');
const URL = { pt: 'https://www.bcb.gov.br/controleinflacao/comunicadoscopom/', en: 'https://www.bcb.gov.br/en/monetarypolicy/copomstatements/', api: 'https://www.bcb.gov.br/api/servico/sitebcb/copom/comunicados_detalhes?nro_reuniao=' };
const hasEn = n => fs.existsSync(`texts/en/${n}.txt`);
const meetings = csv('meetings.csv').map(r => ({ meeting: +r.meeting, date: r.date, document: 'statement', decision: r.decision, selic_rate: +r.selic_rate, url_pt: r.bcb_id_pt ? URL.pt + r.bcb_id_pt : URL.api + r.meeting, url_en: r.bcb_id_en && hasEn(r.meeting) ? URL.en + r.bcb_id_en : null, text_en_status: hasEn(r.meeting) ? 'available' : 'pending' }));
for (const r of meetings) if (r.text_en_status === 'available' && !r.url_en) throw Error(`Meeting ${r.meeting}: texts/en exists but meetings.csv has no bcb_id_en.`);
const split = (lang, n) => fs.readFileSync(`texts/${lang}/${n}.txt`, 'utf8').trim().split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').split(SENTENCE));
// alignment.csv joins paragraphs that one language splits in two (meeting,pt,en; e.g. 207,7-8,7), before the sentences are paired.
// Each paragraph keeps the number of its first Portuguese paragraph, so ids follow texts/pt.
const alignment = fs.existsSync('alignment.csv') ? csv('alignment.csv') : [];
const range = s => { const [a, b = a] = String(s).split('-').map(Number); if (!(a >= 1 && b >= a)) throw Error(`alignment.csv: bad range "${s}"`); return [a, b]; };
function align(n, pt, en) {
  const rows = alignment.filter(r => +r.meeting === n).map(r => ({ pt: range(r.pt), en: range(r.en) }));
  const merge = (ps, lang) => {
    const out = ps.map((s, i) => ({ n: i + 1, s }));
    for (const r of [...rows].sort((x, y) => y[lang][0] - x[lang][0])) {
      const [a, b] = r[lang];
      if (b > ps.length) throw Error(`alignment.csv: meeting ${n} has no paragraph ${b} in ${lang}`);
      out.splice(a - 1, b - a + 1, { n: a, s: ps.slice(a - 1, b).flat() });
    }
    return out;
  };
  // Position of a joined paragraph once the joins before it are applied; it must be the same in both languages.
  const pos = (r, lang) => r[lang][0] - rows.filter(o => o[lang][0] < r[lang][0]).reduce((k, o) => k + o[lang][1] - o[lang][0], 0);
  for (const r of rows) if (pos(r, 'pt') !== pos(r, 'en')) throw Error(`alignment.csv: meeting ${n}, pt ${r.pt.join('-')} and en ${r.en.join('-')} do not line up`);
  const p = merge(pt, 'pt'), e = merge(en, 'en');
  return { nums: p.map(x => x.n), pt: p.map(x => x.s), en: e.map(x => x.s) };
}
const whole = new Set(), sentences = [], pad = n => String(n).padStart(2, '0');
for (const r of meetings) {
  if (r.text_en_status === 'pending') {
    // No English yet: Portuguese paragraphs as they are, with text_en null. alignment.csv waits for the English text.
    console.warn(`Meeting ${r.meeting}: no English text yet; published in Portuguese, English awaiting the official translation`);
    const pt = split('pt', r.meeting);
    pt.forEach((p, i) => p.forEach((t, j) => sentences.push({ id: `st${r.meeting}-p${pad(i + 1)}-s${pad(j + 1)}`, meeting: r.meeting, date: r.date, paragraph: i + 1, sentence: j + 1, unit: 'sentence', text_pt: t, text_en: null })));
    r.sentences = pt.flat().length;
    continue;
  }
  const { nums, pt, en } = align(r.meeting, split('pt', r.meeting), split('en', r.meeting));
  if (pt.length !== en.length) throw Error(`Meeting ${r.meeting}: ${pt.length} paragraphs in Portuguese, ${en.length} in English. Fix the blank lines in texts/ or add the pair to alignment.csv.`);
  // If a paragraph has a different number of sentences in each language, keep it whole so the pair stays true.
  pt.forEach((p, i) => { if (p.length !== en[i].length) { console.warn(`Meeting ${r.meeting}, paragraph ${nums[i]}: kept whole (${p.length} x ${en[i].length} sentences)`); pt[i] = [p.join(' ')]; en[i] = [en[i].join(' ')]; whole.add(r.meeting + '-' + i); } });
  pt.forEach((p, i) => p.forEach((t, j) => sentences.push({ id: `st${r.meeting}-p${pad(nums[i])}-s${pad(j + 1)}`, meeting: r.meeting, date: r.date, paragraph: nums[i], sentence: j + 1, unit: whole.has(r.meeting + '-' + i) ? 'paragraph' : 'sentence', text_pt: t, text_en: en[i][j] })));
  r.sentences = pt.flat().length;
}
// Warnings, not errors. CHECK SPLIT: a new sentence that ends in a token of up to 4 characters and a period may have been cut after an
// abbreviation. Not reported: ABBREVIATIONS, "etc.", the endings checked in the audit, and the sentences already audited
// (docs/auditorias/segmentacao-*.csv, same language and same text).
const CHECKED = new Set([...ABBREVIATIONS, 'etc', 'a.a', 'p.a', 'EUA', 'Fed']), AUDITS = 'docs/auditorias/';
const audited = new Set((fs.existsSync(AUDITS) ? fs.readdirSync(AUDITS) : []).filter(f => /^segmentacao-.*\.csv$/.test(f)).flatMap(f => csv(AUDITS + f)).map(r => r.lingua + ' ' + r.frase));
for (const f of sentences) for (const lang of ['pt', 'en']) for (const t of f['text_' + lang]?.split(SENTENCE) ?? []) {
  const end = t.match(/(?:^|\s)(\S{1,4})\.[)"”]*$/)?.[1];
  if (end && !CHECKED.has(end) && !audited.has(lang + ' ' + t)) console.warn(`CHECK SPLIT ${f.id} (${lang}): sentence ends in "${end}.": …${t.slice(-60)}`);
  // The opposite: a period, a space and a capital letter still inside a sentence, because SENTENCE took the period as part of
  // an abbreviation or of an initial. The sentence may really end there ("0,50 p.p. O Comitê").
  if (!audited.has(lang + ' ' + t)) for (const m of t.matchAll(/(?<=\.)\s+(?=[A-ZÀ-Ú])/g)) console.warn(`CHECK JOIN ${f.id} (${lang}): not split after "${t.slice(0, m.index).split(/\s/).at(-1)}": …${t.slice(Math.max(0, m.index - 30), m.index + 30)}…`);
}
// votes.csv, written by collect.py from raw/pt: one row per member and meeting. meetings gets the score.
const votes = csv('votes.csv').map(v => ({ meeting: +v.meeting, member: v.member, name_as_published: v.name_as_published, role: v.role, vote: v.vote, selic_change_pp: +v.selic_change_pp }));
for (const v of votes) if (!meetings.some(r => r.meeting === v.meeting) || !['chair', 'member'].includes(v.role) || !['with_decision', 'other'].includes(v.vote) || !Number.isFinite(v.selic_change_pp)) throw Error('votes.csv: bad row ' + JSON.stringify(v));
for (const r of meetings) {
  const vs = votes.filter(v => v.meeting === r.meeting);
  if (!vs.length) console.warn(`Meeting ${r.meeting}: no votes in votes.csv; run collect.py --votes`);
  else if (vs.filter(v => v.role === 'chair').length !== 1) throw Error(`votes.csv: meeting ${r.meeting} needs exactly one chair`);
  r.votes_for = vs.length ? vs.filter(v => v.vote === 'with_decision').length : null;
  r.votes_against = vs.length ? vs.length - r.votes_for : null;
}
// annexes.json, written by collect.py from raw/: what comes after the voters (tables, notes), per language. Published
// as /v1/annexes, one row per item with both languages, paired by type and order. Not in sentences, so not in search,
// timelines or sentence counts.
const ANNEX_TYPES = ['table', 'note', 'translation_note', 'other'];
const annexesRaw = JSON.parse(fs.readFileSync('annexes.json', 'utf8'));
for (const x of annexesRaw) if (!ANNEX_TYPES.includes(x.type) || !['pt', 'en'].includes(x.lang) || !meetings.some(r => r.meeting === x.meeting)) throw Error('annexes.json: bad item ' + JSON.stringify(x).slice(0, 200));
const tableText = rows => rows.map(r => r.join(' | ')).join('\n');
const annexes = meetings.flatMap(r => {
  const of = lang => annexesRaw.filter(x => x.meeting === r.meeting && x.lang === lang);
  const pt = of('pt'), en = r.text_en_status === 'available' ? of('en') : [], out = [];
  for (const type of ANNEX_TYPES) {
    const a = pt.filter(x => x.type === type), b = en.filter(x => x.type === type);
    if (a.length && b.length && a.length !== b.length) console.warn(`Meeting ${r.meeting}: ${a.length} ${type} in Portuguese, ${b.length} in English`);
    for (let k = 0; k < Math.max(a.length, b.length); k++) {
      const x = a[k], y = b[k];
      out.push({ id: `an${r.meeting}-${type}-${k + 1}`, meeting: r.meeting, date: r.date, type, order: (x ?? y).order,
        caption_pt: x?.caption.length ? x.caption : null, caption_en: y?.caption.length ? y.caption : null,
        text_pt: x ? x.text ?? tableText(x.rows) : null, text_en: y ? y.text ?? tableText(y.rows) : null, rows_pt: x?.rows ?? null, rows_en: y?.rows ?? null });
    }
  }
  return out.sort((a, b) => a.order - b.order);
});
// projections: the Copom's own projections and the numeric assumptions of its scenarios, read from the Portuguese tables,
// notes and sentences (projections.mjs). A number no rule knows is a warning, not an error, so that a new wording does not
// stop the build on the night of a decision; tools/projections-audit.mjs lists it and compares with the English.
const { rows: projectionRows, projections, unresolved, strange } = buildProjections({ meetings, sentences, annexes, pageUrl: n => `${ORIGIN}/${PATH.meeting('pt', n)}` });
addEnglish(projectionRows, { meetings, sentences, annexes });
for (const x of strange) console.warn(`CHECK PROJECTION ${x.id}: "${x.text}" next to ${x.value} is not a known qualifier (data/projections-codes.json)`);
for (const u of unresolved) console.warn(`CHECK PROJECTION ${u.id}: "${u.text}" is neither in projections nor excluded: …${u.context.slice(0, 120)}…`);
for (const p of projections) if (!p.indicator_code || !p.horizon_code || (p.scenario_text && !p.scenario_code)) console.warn(`CHECK PROJECTION ${p.url}: no code for "${[p.scenario_text, p.indicator_text, p.horizon_text].join('", "')}" (data/projections-codes.json)`);
for (const r of meetings) if (!projections.some(p => p.meeting === r.meeting && p.kind === 'projection')) console.warn(`CHECK PROJECTION meeting ${r.meeting}: no projection found`);
const context = csv('context.csv').map(c => ({ ...c, meeting: +c.meeting, value: +c.value }));
for (const c of context) { const r = meetings.find(x => x.meeting === c.meeting); if (!r || c.published_on > r.date) throw Error('Indicator published after the meeting: ' + JSON.stringify(c)); }
// reviewed.csv: one-language changes checked by hand. Only approved ones are published.
const reviewed = fs.existsSync('reviewed.csv') ? csv('reviewed.csv').map(r => ({ term: r.term, meeting: +r.meeting, status: r.status })) : [];
for (const r of reviewed) if (!TERMS.some(t => t.slug === r.term) || !['approved', 'rejected'].includes(r.status) || !meetings.some(m => m.meeting === r.meeting)) throw Error('reviewed.csv: bad row ' + JSON.stringify(r));
// notes.csv: our own notes on an entry, for a run of meetings (slug, from, to, note_pt, note_en). Shown on the entry page;
// the timeline does not change.
const notes = fs.existsSync('notes.csv') ? csv('notes.csv').map(n => ({ slug: n.slug, from: +n.from, to: +n.to, note_pt: n.note_pt, note_en: n.note_en })) : [];
for (const n of notes) if (!TERMS.some(t => t.slug === n.slug) || !meetings.some(m => m.meeting === n.from) || !meetings.some(m => m.meeting === n.to) || n.from > n.to || !n.note_pt || !n.note_en) throw Error('notes.csv: bad row ' + JSON.stringify(n));
// glossary.csv: technical terms with our definition and its source (copied from design/glossary.csv, plus term_en, the
// Banco Central's own English for the term, and search_pt/search_en, the search that counts and finds an untracked
// term), and example_sentence, the sentence to quote when the most recent one does not fit (ociosidade: in 2021 the
// most recent is about other countries). tracked = 1: the term is an entry (same name as in TERMS), and links to it; 0: it links to the search.
// other_forms_pt (optional): other wordings the Copom used for the same term, separated by ";". Each is counted on its own, with
// the same literal search as any other word; counts are never added up.
const glossary = csv('glossary.csv').map(g => {
  const t = TERMS.find(x => x.pt.name === g.term_pt), tracked = g.tracked === '1';
  const o = { term_pt: g.term_pt, term_en: g.term_en, slug: tracked && t ? t.slug : null, search_pt: g.search_pt || null, search_en: g.search_en || null, definition_pt: g.definition_pt, definition_en: g.definition_en, source_title: g.source_title || null, source_url: g.source_url || null, example_sentence: g.example_sentence || null, other_forms_pt: g.other_forms_pt ? g.other_forms_pt.split(';').map(s => s.trim()).filter(Boolean).join('; ') : null };
  if (!['0', '1'].includes(g.tracked) || (tracked && (!t || t.en.name !== g.term_en)) || (!tracked && (!o.search_pt || !o.search_en)) || !o.term_en || !o.definition_pt || !o.definition_en || !o.source_title !== !o.source_url) throw Error('glossary.csv: bad row ' + JSON.stringify(g));
  // A wording already found by the search for another one (the term or another form, plural included) would be counted
  // twice: "impacto secundário" also finds "impactos secundários". Checked both ways.
  if (o.other_forms_pt) {
    const ws = [o.search_pt ?? o.term_pt, ...o.other_forms_pt.split('; ')], finds = (a, b) => { const re = globalThis.Timeline.regex({ pt: { name: a } }, 'pt'); re.lastIndex = 0; return re.test(globalThis.Timeline.norm(b)); };
    for (const [i, a] of ws.entries()) for (const [k, b] of ws.entries()) if (i !== k && finds(a, b)) throw Error(`glossary.csv: ${g.term_pt}: "${b}" is already counted by the search for "${a}"; leave it out of other_forms_pt`);
  }
  if (o.example_sentence && !sentences.some(f => f.id === o.example_sentence)) throw Error(`glossary.csv: ${g.term_pt}: no sentence ${o.example_sentence}`);
  if (!o.source_title) console.warn(`glossary.csv: ${g.term_pt} has no source; the page leaves the source line out`);
  return o;
});
const pending = [], seen = new Set(), built = [];
// An empty list (no reviewed case, no note yet) keeps the header of its source file in the root.
const header = n => fs.readFileSync(n + '.csv', 'utf8').split(/\r?\n/)[0].split(',');
for (const [n, l] of Object.entries({ meetings, sentences, context, reviewed, votes, notes, glossary })) { json(n + '.json', l); fs.writeFileSync(out + n + '.csv', toCsv(l, l.length ? null : header(n))); }
// The CSV has no rows (the table is in text, one line per row, cells split by " | "); captions are one line each.
json('annexes.json', annexes);
fs.writeFileSync(out + 'annexes.csv', toCsv(annexes.map(({ rows_pt, rows_en, ...x }) => ({ ...x, order: undefined, caption_pt: x.caption_pt?.join('\n'), caption_en: x.caption_en?.join('\n') })).map(({ order, ...x }) => x)));
json('projections.json', projections); fs.writeFileSync(out + 'projections.csv', toCsv(projections));
json('terms/index.json', TERMS.map(t => ({ slug: t.slug, name_pt: t.pt.name, name_en: t.en.name, related: t.related, file: `terms/${t.slug}.json` })));
for (const t of TERMS) {
  const pt = timeline(meetings, sentences, t, 'pt'), en = timeline(meetings, sentences, t, 'en'), raw = divergence(pt, en), { pending: p, ...d } = review(raw, t.slug, reviewed);
  for (const k of Object.values(raw).flat()) seen.add(t.slug + ' ' + k);
  pending.push(...p.map(x => ({ term: t.slug, ...x })));
  json(`terms/${t.slug}.json`, { slug: t.slug, name_pt: t.pt.name, name_en: t.en.name, related: t.related, ...d, timeline_pt: pt, timeline_en: en });
  // The same timeline, one row per meeting, for spreadsheets. Wordings of one meeting are joined by " | ".
  fs.writeFileSync(out + `terms/${t.slug}.csv`, toCsv(meetings.map((r, i) => ({ meeting: r.meeting, date: r.date, selic_rate: r.selic_rate, state_pt: pt.points[i].state, wordings_pt: pt.points[i].wordings.join(' | '), state_en: en.points[i].state, wordings_en: en.points[i].wordings.join(' | '), sentence_ids: [...new Set([...pt.points[i].occurrences, ...en.points[i].occurrences].map(o => o.sentence_id))].join(' '), url_pt: r.url_pt, url_en: r.url_en }))));
  built.push({ t, pt, en, d });
  if (process.argv.includes('-v')) { console.log('\n##', t.slug, JSON.stringify(d), p.length ? 'PENDING ' + p.map(x => x.meeting + ':' + x.side).join(' ') : ''); for (const l of [pt, en]) { console.log(l.points.map(p => p.meeting + ':' + p.state).join(' ')); l.wordings.forEach(v => console.log('  -', v.text, '|', v.meetings.join(','))); } }
}
// changes/<meeting>.json: each statement compared with the previous one, sentence by sentence (compare in timeline.js).
// One classification, the Portuguese one, for both languages: same, changed, new, removed. Portuguese sentences are split
// by the Portuguese alone: a paragraph kept whole in sentences.json (unit: paragraph) is compared sentence by sentence,
// each identified by its sentence_id and part (1, 2…). text_en_changed says whether the English text of the same
// sentences changed too (for a whole paragraph, the whole English paragraph); null where it cannot be told.
const byMeeting = new Map(meetings.map(r => [r.meeting, sentences.filter(f => f.meeting === r.meeting)])), changes = new Map();
const sentById = new Map(sentences.map(f => [f.id, f])), plainEn = id => sentById.get(id).text_en?.normalize('NFC').replace(/^·\s*/, '').replace(/\s+/g, ' ').trim();
meetings.forEach((r, i) => {
  const p = meetings[i - 1], c = p ? compare(units(byMeeting.get(p.meeting), 'pt'), units(byMeeting.get(r.meeting), 'pt')) : null;
  if (c) {
    const en = r.text_en_status === 'available' && p.text_en_status === 'available';
    for (const o of c.items) {
      if (!en || !o.pair) { o.en_changed = null; continue; }
      const differ = plainEn(o.unit.sentence_id) !== plainEn(o.pair.sentence_id);
      if (o.status === 'changed' || (!o.unit.part && !o.pair.part)) { o.en_changed = differ; continue; }
      // A part of a whole paragraph: the English can be compared only if the whole entry is unchanged, part by part, from one entry.
      const mine = c.items.filter(x => x.unit.sentence_id === o.unit.sentence_id), from = new Set(mine.map(x => x.pair?.sentence_id));
      o.en_changed = mine.every(x => x.status === 'same') && from.size === 1 && c.removed.every(u => u.sentence_id !== o.pair.sentence_id) ? differ : null;
    }
  }
  changes.set(r.meeting, c);
  json(`changes/${r.meeting}.json`, { meeting: r.meeting, date: r.date, previous_meeting: p?.meeting ?? null, previous_date: p?.date ?? null, language: 'pt', similarity: 'dice_words', threshold: SIMILARITY,
    restructured: c ? c.restructured : null, counts: c ? c.counts : null,
    pairs: c ? [...c.items.map(o => ({ status: o.status, sentence_id: o.unit.sentence_id, part: o.unit.part, previous_sentence_id: o.pair?.sentence_id ?? null, previous_part: o.pair?.part ?? null, similarity: o.similarity, text_en_changed: o.en_changed })),
      ...c.removed.map(u => ({ status: 'removed', sentence_id: null, part: null, previous_sentence_id: u.sentence_id, previous_part: u.part, similarity: null, text_en_changed: null }))] : [] });
});
// Generation date in Brasília time (America/Sao_Paulo), as YYYY-MM-DD: after 21:00 it is still the same day there.
const generated = process.env.DATE || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(generated)) throw Error('Bad generation date: ' + generated);
// Release: the version of the data set, its year and DOI, read from CITATION.cff, the only place where they are written
// for the site (About, Data, documentation) and for /v1/meta.json and /v1/openapi.json. Zenodo reads .zenodo.json by
// itself, so the version is there too, and the build stops if the two differ.
// The /v1/ path is the API format and does not follow it.
// doi: the Zenodo concept DOI, which always resolves to the latest version (each version also has its own DOI on Zenodo).
const cff = fs.readFileSync('CITATION.cff', 'utf8'), cffField = (k, re) => { const v = cff.match(new RegExp(`^${k}:\\s*"?([^"\\n]+?)"?\\s*$`, 'm'))?.[1]; if (!v || !re.test(v)) throw Error(`CITATION.cff: missing or bad ${k} (${v})`); return v; };
const RELEASE = { version: cffField('version', /^\d+\.\d+\.\d+$/), year: cffField('date-released', /^\d{4}-\d{2}-\d{2}$/).slice(0, 4), doi: cffField('doi', /^10\.\d+\/\S+$/) };
const zenodoVersion = JSON.parse(fs.readFileSync('.zenodo.json', 'utf8')).version;
if (zenodoVersion !== RELEASE.version) throw Error(`Version ${RELEASE.version} in CITATION.cff differs from .zenodo.json (${zenodoVersion})`);
json('meta.json', { version: RELEASE.version, status: 'stable', doi: RELEASE.doi, generated_on: generated, documents: meetings.length, awaiting_translation: meetings.filter(r => r.text_en_status === 'pending').map(r => r.meeting), sentences: sentences.length, first_meeting: meetings[0].meeting, last_meeting: meetings.at(-1).meeting, languages: ['pt', 'en'], authoritative_language: 'pt', data_license: 'ODbL-1.0', text_source: 'Banco Central do Brasil', indicator_source: 'IBGE', notice_pt: 'Projeto independente, sem vínculo com o Banco Central do Brasil.', notice_en: 'Independent project, not affiliated with the Banco Central do Brasil.' });
// Field documentation (docs/api-fields.json) and openapi.json. The build stops if the dictionary and the data differ.
const api = documentApi({ parseCsv, origin: ORIGIN, docs: PATH.docs('en'), release: RELEASE, notice: 'Independent project, not affiliated with the Banco Central do Brasil.' });
for (const r of reviewed) if (!seen.has(r.term + ' ' + r.meeting)) console.warn(`reviewed.csv: ${r.term} ${r.meeting} is no longer a one-language change`);
if (pending.length) console.warn(`${pending.length} one-language change(s) pending review, hidden until added to reviewed.csv: ` + pending.map(x => `${x.term} ${x.meeting} (${x.side})`).join(', '));
console.log(meetings.length, 'meetings,', sentences.length, 'sentences');
// worker/mcp-index.json: what the MCP server (worker/) counts, worked out here so that it does little per request.
console.log(buildMcpIndex({ meetings, sentences, terms: built, changes, votes, projections, release: RELEASE }));
console.log(buildPages({ meetings, sentences, context, terms: built, changes, generated, release: RELEASE, annexes, notes, votes, glossary, api, projections }), 'pages');
