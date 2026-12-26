// What the tools return, against the data and the pages of site/ (after node build.mjs). Run: npm test
// No number of today is written here: each answer is compared with /v1/ or with a page, so a new meeting does not break the tests.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ASSETS, SITE, file, v1 } from './fixture.mjs';
import * as tools from './tools.mjs';
import { TOOLS } from './server.mjs';
const read = tools.reader(ASSETS), T = globalThis.Timeline, meetings = v1('meetings.json'), sentences = v1('sentences.json'), LANGS = ['pt', 'en'];
const call = (name, args = {}) => tools[name](read, { lang: 'pt', ...args });
const LATEST = meetings.at(-1).meeting;

test('every answer says which data it comes from, with the version of CITATION.cff', async () => {
  const p = await tools.provenance(read), cff = fs.readFileSync(new URL('../CITATION.cff', import.meta.url), 'utf8'), last = meetings.at(-1);
  assert.deepEqual(p, { source: 'Macrolexicon', dataset_version: cff.match(/^version: "?([^"\n]+)"?$/m)[1], last_meeting: last.meeting, last_meeting_date: last.date, generated_on: v1('meta.json').generated_on });
});
test('list_meetings, list_terms and get_glossary have every record of /v1/', async () => {
  const context = v1('context.json');
  for (const lang of LANGS) {
    const l = await call('listMeetings', { lang }); assert.equal(l.count, meetings.length);
    assert.deepEqual(l.meetings.map(r => [r.meeting, r.date, r.decision, r.selic_rate, r.votes_for, r.votes_against]), meetings.map(r => [r.meeting, r.date, r.decision, r.selic_rate, r.votes_for, r.votes_against]));
    for (const r of l.meetings) indicatorsAre(r, context, r.meeting);
    assert.deepEqual((await call('listTerms', { lang })).terms.map(t => t.slug).sort(), v1('terms/index.json').map(t => t.slug).sort());
    assert.deepEqual((await call('getGlossary', { lang })).terms.map(t => [t.term, t.definition]).sort(), v1('glossary.json').map(g => [g['term_' + lang], g['definition_' + lang]]).sort());
  }
});
// The latest release of each indicator up to the day of the meeting, and never one published after it.
function indicatorsAre(got, context, n) {
  for (const k of ['ipca_12m', 'unemployment_3m']) {
    const c = context.filter(x => x.meeting === n && x.indicator === k), last = c.map(x => x.published_on).sort().at(-1), x = c.find(x => x.published_on === last);
    if (!x) { assert.equal(got[k], null); continue; }
    assert.deepEqual([got[k].value, got[k].reference_period, got[k].published_on], [x.value, x.reference_period, last]); assert.ok(last <= meetings.find(m => m.meeting === n).date);
  }
}
test('get_meeting: votes, indicators and projections are those of /v1/, and the words are those of the page', async () => {
  const votes = v1('votes.json'), context = v1('context.json'), rows = v1('projections.json'), text = s => s.replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/\s+/g, ' ');
  for (const lang of LANGS) for (const { meeting: n } of meetings) {
    const r = await call('getMeeting', { number: n, lang }), page = text(file(`${lang === 'pt' ? 'reuniao' : 'en/meeting'}/${n}/index.html`));
    const flat = r.votes.flatMap(g => g.members.map(m => [m.name, m.role, g.with_decision ? 'with_decision' : 'other', g.selic_change_pp].join())).sort();
    assert.deepEqual(flat, votes.filter(v => v.meeting === n).map(v => [v.member, v.role, v.vote, v.selic_change_pp].join()).sort());
    assert.ok(r.votes[0].with_decision); assert.equal(r.votes.filter(g => !g.with_decision).reduce((s, g) => s + g.members.length, 0), r.votes_against);
    for (const g of r.votes) assert.ok(page.includes(g.proposal), `${n} ${lang}: ${g.proposal}`);
    indicatorsAre(r.indicators, context, n); assert.ok(page.includes(r.indicators.notice), `${n} ${lang}`);
    const mine = rows.filter(p => p.meeting === n); assert.equal(r.projections.count, mine.length);
    assert.deepEqual(r.projections.rows.map(p => ({ ...p, meeting: n, date: r.date, source_url: r.source_url_pt })), mine.map(p => shown(p, lang)));
  }
});
// With lang=pt, the rows go without excerpt_en.
const shown = ({ excerpt_en, ...p }, lang) => lang === 'en' ? { ...p, excerpt_en } : p;
test('get_projections gives exactly the rows of /v1/projections for each filter', async () => {
  const all = v1('projections.json'), every = async args => {
    const rows = []; let page = 1, r;
    do { r = await call('getProjections', { ...args, page }); assert.ok(r.rows.length <= tools.ROWS); rows.push(...r.rows); page = r.next_page; } while (page);
    assert.equal(r.count, rows.length); return rows;
  };
  const pt = l => l.map(p => shown(p, 'pt')), FILTERS = ['indicator_code', 'scenario_code', 'horizon_code', 'horizon_point'];
  assert.deepEqual(await every({}), pt(all)); assert.deepEqual(await every({ lang: 'en' }), all); assert.ok(all.some(p => p.excerpt_en));
  for (const k of FILTERS) for (const c of new Set(all.map(p => p[k]).filter(Boolean))) assert.deepEqual(await every({ [k]: c }), pt(all.filter(p => p[k] === c)), c);
  const a = meetings.at(-20).meeting, b = meetings.at(-5).meeting, p = all.findLast(p => p.source === 'table' && p.meeting <= b), q = all.find(p => p.horizon_point === 'end');
  assert.deepEqual(await every({ from: a, to: b }), pt(all.filter(p => p.meeting >= a && p.meeting <= b)));
  assert.deepEqual(await every({ indicator_code: p.indicator_code, scenario_code: p.scenario_code, horizon_code: p.horizon_code, from: a, to: b }), pt(all.filter(x => x.meeting >= a && x.meeting <= b && FILTERS.slice(0, 3).every(k => x[k] === p[k]))));
  assert.deepEqual(await every({ horizon_code: q.horizon_code, horizon_point: 'end' }), pt(all.filter(x => x.horizon_code === q.horizon_code && x.horizon_point === 'end')));
  for (const x of [{ scenario_code: 'nada' }, { indicator_code: 'nada' }, { horizon_code: '1900' }, { horizon_point: 'nada' }, { from: b, to: a }]) await assert.rejects(call('getProjections', x), tools.NotFound);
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
    assert.deepEqual(r.meetings, on.map(p => ({ meeting: p.meeting, date: p.date })), q);
    assert.equal(r.passages.length > 0, on.length > 0, q); assert.ok(r.passages.length <= tools.PASSAGES);
    for (const p of r.passages) assert.ok(P.find(x => x.meeting === p.meeting).occurrences.some(o => { const x = T.excerpt(sentences.find(s => s.id === o.sentence_id)['text_' + lang].normalize('NFC'), o.start, o.end); return o.sentence_id === p.sentence_id && x.pre + x.match + x.post === p.text; }), `${q}: ${p.text}`);
  }
});
test('search: from and to limit the count, and the pages have every excerpt once', async () => {
  const a = meetings[10].meeting, b = meetings.at(-25).meeting;
  for (const [lang, q] of [['pt', 'inflação'], ['pt', 'cenário externo'], ['pt', 'cautela'], ['en', 'inflation'], ['en', 'slack']]) {
    const P = T.timeline(meetings, sentences, { free: 1, pt: { name: q }, en: { name: q } }, lang).points.filter(p => p.state !== 'pending_translation'), whole = await call('search', { query: q, lang });
    for (const [from, to] of [[a, b], [a, undefined], [undefined, b]]) {
      const inside = P.filter(p => p.meeting >= (from ?? 0) && p.meeting <= (to ?? Infinity)), on = inside.filter(p => p.occurrences.length), texts = []; let page = 1, r;
      do { r = await call('search', { query: q, lang, from, to, page }); texts.push(...r.passages.map(p => p.text)); for (const p of r.passages) assert.ok(on.some(x => x.meeting === p.meeting)); assert.ok(!r.next_page || r.passages.length === tools.PASSAGES); page = r.next_page; } while (page);
      assert.deepEqual([r.statements, r.of, r.meetings.map(m => m.meeting)], [on.length, inside.length, on.map(p => p.meeting)], q);
      assert.deepEqual([r.in_latest_statement, r.absent_since], [whole.in_latest_statement, whole.absent_since]);
      const want = new Set(on.flatMap(p => p.occurrences.map(o => { const x = T.excerpt(sentences.find(s => s.id === o.sentence_id)['text_' + lang].normalize('NFC'), o.start, o.end); return x.pre + x.match + x.post; })));
      assert.equal(texts.length, new Set(texts).size); assert.deepEqual(new Set(texts), want, `${q} ${from}-${to}`);
    }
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
    for (const t of ['listMeetings', 'listTerms', 'getGlossary', 'getProjections']) walk(await call(t, { lang }));
    for (const t of v1('terms/index.json')) walk(await call('getTerm', { slug: t.slug, lang }));
    for (const query of ['inflação', 'inflation', 'cautela', 'caution']) walk(await call('search', { query, lang }));
    for (const m of meetings) walk(await call('getMeeting', { number: m.meeting, lang }));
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
