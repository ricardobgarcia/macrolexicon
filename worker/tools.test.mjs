// What the tools return, against the data and the pages of site/ (after node build.mjs). Run: npm test
// The tests marked "today" have the numbers of December 2026 written down: after a new meeting, those that change must be updated.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ASSETS, SITE, file, v1 } from './fixture.mjs';
import * as tools from './tools.mjs';
import { TOOLS } from './server.mjs';
const read = tools.reader(ASSETS), T = globalThis.Timeline, meetings = v1('meetings.json'), sentences = v1('sentences.json'), LANGS = ['pt', 'en'];
const call = (name, args = {}) => tools[name](read, { lang: 'pt', ...args });
const LATEST = meetings.at(-1).meeting;

test('today: search("cenário externo") is in 48 of 84 statements, with the notice about the entry', async () => {
  const r = await call('search', { query: 'cenário externo' });
  assert.deepEqual([r.statements, r.of, r.first.meeting, r.last.meeting, r.absent_since.meeting], [48, 84, 204, 269, 270]);
  assert.equal(r.entry.slug, 'global-environment');
  assert.equal(r.entry.notice, 'Contagem da expressão exata. O verbete ambiente externo reúne variações e está em todos os 84 comunicados.');
});
test('today: get_meeting(283) has 18 sentences and "hiato do produto" left', async () => {
  const r = await call('getMeeting', { number: 283 });
  assert.equal(r.sentences.length, 18); assert.deepEqual(r.left.map(x => x.name), ['hiato do produto']);
  assert.deepEqual([r.date, r.decision, r.selic_rate, r.votes_for, r.votes_against], ['2026-12-09', 'hold', 13.75, 7, 0]);
  assert.deepEqual(r.sentence_changes, { previous_meeting: 282, sentences: 18, same: 12, changed: 6, new: 0, removed: 0 });
});
test('today: get_term("hiato-do-produto") left in December 2026', async () => {
  for (const slug of ['hiato-do-produto', 'output-gap', 'Hiato-do-Produto']) {
    const r = await call('getTerm', { slug });
    assert.deepEqual([r.slug, r.in_latest_statement, r.left_in.meeting, r.left_in.date], ['output-gap', false, 283, '2026-12-09']);
  }
});
test('today: 84 meetings, 14 terms, 18 glossary terms', async () => {
  assert.equal((await call('listMeetings')).count, 84); assert.equal((await call('listTerms')).count, 14); assert.equal((await call('getGlossary')).count, 18);
});

// The site's search counts with timeline() over all the sentences; the server, with the index. Both must agree.
for (const lang of LANGS) test(`search gives the same as the search page (${lang})`, async () => {
  const qs = lang === 'pt' ? ['cenário externo', 'CENARIO  externo', 'ambiente externo', 'desaceler', 'choque de oferta', 'de', 'petróleo', 'hiato', 'não', 'sem', 'inflação', 'inflacao de serviços', 'meta', '13,75', '3,0%', 'a.a.', '(', 'arrefec', 'mantem-se', 'zzz', 'tarifa', 'commodity', 'serenidade', 'política fiscal']
    : ['external scenario', 'global environment', 'oil', 'the', 'inflation', 'supply shock', 'disinflation', '13.75', 'Committee', 'tariff', 'zzz', 'slack', 'idleness', 'de-anchor', 'U.S.', 'caution', 'cautious'];
  for (const g of v1('glossary.json')) qs.push(g['search_' + lang] ?? g['term_' + lang], ...(lang === 'pt' ? g.other_forms_pt?.split('; ') ?? [] : []));
  for (const q of new Set(qs)) {
    const P = T.timeline(meetings, sentences, { free: 1, pt: { name: q }, en: { name: q } }, lang).points.filter(p => p.state !== 'pending_translation'), on = P.filter(p => p.occurrences.length), r = await call('search', { query: q, lang });
    const next = on.length ? P[P.indexOf(on.at(-1)) + 1] : null;
    assert.deepEqual([r.statements, r.first?.meeting, r.last?.meeting, r.absent_since?.meeting, r.in_latest_statement], [on.length, on[0]?.meeting, on.at(-1)?.meeting, next?.meeting, on.length > 0 && !next], q);
    assert.equal(r.passages.length > 0, on.length > 0, q); assert.ok(r.passages.length <= tools.PASSAGES);
    for (const p of r.passages) assert.ok(P.find(x => x.meeting === p.meeting).occurrences.some(o => { const x = T.excerpt(sentences.find(s => s.id === o.sentence_id)['text_' + lang].normalize('NFC'), o.start, o.end); return o.sentence_id === p.sentence_id && x.pre + x.match + x.post === p.text; }), `${q}: ${p.text}`);
  }
});
test('the notice about variants is the one of the search page', async () => {
  const js = file('assets/search.js'), [pt, en] = [...js.matchAll(/variant: (\(a, k, n\) => `[^`]*(?:`[^`]*)*?`),\n/g)].map(m => (0, eval)(m[1]));
  for (const [lang, q, f] of [['pt', 'cenário externo', pt], ['pt', 'hiatos', pt], ['en', 'external environment', en], ['en', 'cautious', en]]) {
    const e = (await call('search', { query: q, lang })).entry; assert.equal(e.notice, f(e.name, e.statements, e.of), q);
  }
  assert.match((await call('search', { query: 'cautela' })).entry.notice, /Há um verbete com este nome/); assert.equal((await call('search', { query: 'petróleo' })).entry, null);
});

test('get_meeting: every statement is complete, in both languages', async () => {
  for (const lang of LANGS) for (const m of meetings) {
    const r = await call('getMeeting', { number: m.meeting, lang }), l = r.text_language;
    assert.deepEqual(r.sentences.map(s => [s.id, s.paragraph, s.unit, s.text]), sentences.filter(s => s.meeting === m.meeting).map(s => [s.id, s.paragraph, s.unit, s['text_' + l]]));
    assert.equal(r.source_url, m['url_' + l]); assert.equal(r.source_url_pt, m.url_pt);
  }
});
test('entered, returned, left and sentence changes are those of the meeting pages and of /v1/changes/', async () => {
  const text = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
  for (const [lang, dir, words] of [['pt', 'reuniao', { Entrou: 'entered', Voltou: 'returned', Saiu: 'left' }], ['en', 'en/meeting', { Entered: 'entered', Returned: 'returned', Dropped: 'left' }]]) for (const m of meetings) {
    const r = await call('getMeeting', { number: m.meeting, lang }), page = { entered: [], returned: [], left: [] };
    for (const [, w, name] of file(`${dir}/${m.meeting}/index.html`).matchAll(/<h2>(\w+): ([^<]+)<\/h2>/g)) if (words[w]) page[words[w]].push(text(name));
    for (const k of Object.keys(page)) assert.deepEqual(r[k].map(x => x.name).sort(), page[k].sort(), `${m.meeting} ${lang} ${k}`);
    const { counts: c, previous_meeting } = v1(`changes/${m.meeting}.json`), waiting = n => lang === 'en' && meetings.find(x => x.meeting === n)?.text_en_status === 'pending';
    if (waiting(m.meeting) || waiting(previous_meeting)) { assert.equal(r.sentence_changes, null); continue; }
    assert.deepEqual(r.sentence_changes, c && { previous_meeting, sentences: c.sentences, same: c.same, changed: c.changed, new: c.new, removed: c.removed });
  }
});
test('terms: the counts are those of the home page, and the periods cover every meeting once', async () => {
  for (const [lang, page] of [['pt', 'busca/index.html'], ['en', 'en/search/index.html']]) {
    const cfg = JSON.parse(file(page).match(/id="cfg">(.*?)<\/script>/)[1]).terms, list = (await call('listTerms', { lang })).terms;
    assert.deepEqual(list.map(t => [t.slug, t.name, t.statements, t.of]), cfg.map(t => [t.slug, t.name, t.present, t.total]));
    for (const { slug, statements } of list) {
      const r = await call('getTerm', { slug, lang }), P = v1(`terms/${slug}.json`).timeline_pt.points.filter(p => lang === 'pt' || meetings.find(m => m.meeting === p.meeting).text_en_status === 'available');
      assert.deepEqual(r.meetings, P.filter(p => p.occurrences.length).map(p => p.meeting)); assert.equal(r.meetings.length, statements);
      assert.equal(r.timeline.reduce((n, b) => n + b.statements, 0), meetings.length); assert.equal(r.in_latest_statement, r.meetings.at(-1) === P.at(-1).meeting);
      for (const b of r.timeline) if (b.type === 'present') assert.ok(b.wordings.length || b.note, `${slug} ${lang} ${b.first_meeting}`);
    }
  }
});
test('every address leads to a page of the site, and every anchor exists', async () => {
  const urls = new Set(), walk = v => { if (typeof v === 'string' && v.startsWith('https://macrolexicon.org/')) urls.add(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  for (const lang of LANGS) {
    for (const t of ['listMeetings', 'listTerms', 'getGlossary']) walk(await call(t, { lang }));
    for (const t of v1('terms/index.json')) walk(await call('getTerm', { slug: t.slug, lang }));
    for (const query of ['inflação', 'inflation', 'cautela', 'caution']) walk(await call('search', { query, lang }));
    walk(await call('getMeeting', { number: LATEST, lang }));
  }
  assert.ok(urls.size > 300, String(urls.size)); const pages = new Map();
  for (const u of urls) {
    const { pathname, hash } = new URL(u), f = pathname.slice(1) + 'index.html';
    if (!pages.has(f)) { assert.ok(fs.existsSync(new URL(f, SITE)), u); pages.set(f, file(f)); }
    if (hash) assert.ok(pages.get(f).includes(` id="${hash.slice(1)}"`), u);
  }
});
test('unknown meeting and unknown term', async () => {
  await assert.rejects(call('getMeeting', { number: 199 }), tools.NotFound); await assert.rejects(call('getMeeting', { number: 28 }), tools.NotFound); await assert.rejects(call('getTerm', { slug: 'nada' }), tools.NotFound);
});
test('the index is the one of the published data', () => {
  const index = JSON.parse(fs.readFileSync(new URL('mcp-index.json', import.meta.url))), meta = v1('meta.json');
  assert.deepEqual([index.version, index.last_meeting, Object.keys(index.statements).length], [meta.version, meta.last_meeting, meta.documents]);
  for (const l of LANGS) assert.equal(JSON.parse(fs.readFileSync(new URL(`search-${l}.json`, import.meta.url))).reduce((n, [, ids]) => n + ids.split(' ').length, 0), sentences.filter(s => s['text_' + l] != null).length);
});
test('the documentation pages list the same tools', () => {
  for (const [f, id] of [['dados/documentacao/index.html', 'servidor-mcp'], ['en/data/documentation/index.html', 'mcp-server']]) {
    const section = file(f).split(`id="${id}"`)[1].split('</ul>')[0];
    assert.deepEqual([...section.matchAll(/<li><code>(\w+)<\/code>/g)].map(m => m[1]), TOOLS.map(t => t[0]));
  }
});
