// What each MCP tool returns. Texts, dates, wordings and definitions are read from the files of /v1/; the counts and the
// addresses come from mcp-index.json, written by the build (mcp.mjs) with the functions of the pages.
// The search uses the site's own engine (site/timeline.js), as site/assets/search.js does: the same pattern for a search
// (regex), the same excerpts and the same notice about variants.
import '../site/timeline.js';
import INDEX from './mcp-index.json' with { type: 'json' };
const { regex, excerpt, variantOf, norm } = globalThis.Timeline;
export const VERSION = INDEX.version, PASSAGES = 20;
export class NotFound extends Error {}
const L = (l, pt, en) => l === 'pt' ? pt : en;
const pageOf = (n, l, id) => INDEX.pages[l].meeting.replace('{n}', n) + (id ? '#' + id : '');

// Reads a file of /v1/ through the assets binding, never over the network. What was read stays in memory while the Worker
// is running: it cannot get old, since the files change only with a deploy, which also replaces the Worker.
const memory = new Map();
export function reader(assets) {
  const text = async file => {
    const r = await assets.fetch(new Request('https://assets.local/v1/' + file));
    if (!r.ok) throw Error(`/v1/${file}: ${r.status}`);
    return r.text();
  };
  const keep = async (file, make) => { if (!memory.has(file)) memory.set(file, make(await text(file))); return memory.get(file); };
  return {
    json: file => keep(file, JSON.parse),
    // sentences.json has 1 MB. It is kept as text, and only the statement asked for is parsed, at the place the index gives.
    sentences: async n => {
      const k = 'sentences ' + n; if (memory.has(k)) return memory.get(k);
      const list = JSON.parse('[' + (await keep('sentences.json', x => x)).slice(...INDEX.offsets[n]) + ']');
      if (!list.length || list.some(s => s.meeting !== n)) throw Error(`sentences.json does not match the index (meeting ${n})`);
      memory.set(k, list); return list;
    }
  };
}
const at = (r, l) => ({ meeting: r.meeting, date: r.date, url: pageOf(r.meeting, l) });
const entry = (slug, l) => { const e = INDEX.entries.find(x => x.slug === slug); return { slug, name: e[l].name, url: e[l].url }; };
// How a statement compares with the previous one (/v1/changes/); null in the first one, and in English while a translation is missing.
const changes = (n, l) => { const s = INDEX.statements[n]; return s.counts && s[l].compared ? { previous_meeting: s.previous, ...s.counts } : null; };
const facts = (r, l) => ({ meeting: r.meeting, date: r.date, decision: r.decision, selic_rate: r.selic_rate, votes_for: r.votes_for, votes_against: r.votes_against, sentence_changes: changes(r.meeting, l) });

export async function listMeetings(read, { lang }) {
  const ms = await read.json('meetings.json');
  return { language: lang, count: ms.length, meetings: ms.map(r => ({ ...facts(r, lang), url: pageOf(r.meeting, lang) })), url: INDEX.pages[lang].meetings };
}

export async function getMeeting(read, { number, lang }) {
  const r = (await read.json('meetings.json')).find(m => m.meeting === number);
  if (!r) throw new NotFound(`Meeting ${number} is not in the database, which has meetings ${INDEX.first_meeting} to ${INDEX.last_meeting}.`);
  const l = lang === 'en' && r.text_en_status === 'pending' ? 'pt' : lang, s = INDEX.statements[number][lang], list = await read.sentences(number);
  if (list.length !== r.sentences) throw Error(`Meeting ${number}: ${list.length} sentences read, ${r.sentences} expected`);
  return { language: lang, ...facts(r, lang), text_language: l, ...(l !== lang ? { notice: 'The official English translation of this statement is not out yet. This is the Portuguese original.' } : {}),
    entered: s.entered.map(x => entry(x, lang)), returned: s.returned.map(x => entry(x, lang)), left: s.left.map(x => entry(x, lang)),
    // unit "paragraph": a paragraph that the two languages divide into different numbers of sentences, kept whole.
    sentences: list.map(f => ({ id: f.id, paragraph: f.paragraph, unit: f.unit, text: f['text_' + l] })),
    url: pageOf(number, lang), source: 'Banco Central do Brasil', source_url: r['url_' + l], source_url_pt: r.url_pt };
}

// The notice of the site's search (T.variant in site/assets/search.js) for a variation counted in an entry; the other
// one is for the name of an entry, which on the site opens the entry itself.
function noticeFor(query, l) {
  const v = variantOf(query, l), k = norm(query).replace(/\s+/g, ' '), e = INDEX.entries.find(x => x.slug === v?.slug) ?? INDEX.entries.find(x => norm(x[l].name) === k);
  if (!e) return null;
  const { name, statements: n, of } = e[l], all = n === of;
  return { ...entry(e.slug, l), statements: n, of, notice: v ? L(l, `Contagem da expressão exata. O verbete ${name} reúne variações e está em ${all ? 'todos os' : n + ' dos'} ${of} comunicados.`, `Count of the exact expression. The entry ${name} groups variations and is in ${all ? 'all' : n + ' of the'} ${of} statements.`)
    : L(l, `Contagem da expressão exata. Há um verbete com este nome, que está em ${all ? 'todos os' : n + ' dos'} ${of} comunicados.`, `Count of the exact expression. There is an entry with this name, which is in ${all ? 'all' : n + ' of the'} ${of} statements.`) };
}

export async function search(read, { query, lang }) {
  const re = regex({ [lang]: { name: query } }, lang), ms = (await read.json('meetings.json')).filter(r => lang === 'pt' || r.text_en_status === 'available');
  const found = new Set(), hits = [], meetingOf = id => +id.slice(2, id.indexOf('-'));
  for (const [text, list] of INDEX.search[lang]) {
    re.lastIndex = 0; if (!re.test(text)) continue;
    const ids = list.split(' '); for (const id of ids) found.add(meetingOf(id));
    hits.push({ text, id: ids.at(-1) });
  }
  // Excerpts, the most recent first, each one once, from the latest statement that has it.
  hits.sort((a, b) => meetingOf(b.id) - meetingOf(a.id) || (a.id < b.id ? -1 : 1));
  const passages = [], seen = new Set(); let more = false;
  pick: for (const h of hits) {
    let s = null; re.lastIndex = 0;
    for (let m; (m = re.exec(h.text));) {
      if (passages.length === PASSAGES) { more = true; break pick; }
      s ??= (await read.sentences(meetingOf(h.id))).find(f => f.id === h.id)['text_' + lang].normalize('NFC');
      const x = excerpt(s, m.index, m.index + m[0].length), text = x.pre + x.match + x.post;
      if (seen.has(text)) continue;
      const n = meetingOf(h.id); seen.add(text); passages.push({ text, match: x.match, sentence_id: h.id, meeting: n, date: ms.find(r => r.meeting === n).date, url: pageOf(n, lang, h.id) });
    }
  }
  const on = ms.map((r, i) => i).filter(i => found.has(ms[i].meeting)), next = on.length ? ms[on.at(-1) + 1] : null;
  return { language: lang, query, statements: on.length, of: ms.length, first: on.length ? at(ms[on[0]], lang) : null, last: on.length ? at(ms[on.at(-1)], lang) : null,
    in_latest_statement: on.length > 0 && !next, absent_since: next ? at(next, lang) : null, entry: noticeFor(query, lang), passages, more_passages: more, url: `${INDEX.pages[lang].search}?q=${encodeURIComponent(query)}` };
}

// Whether an entry is in the latest statement: since when, or the first statement without it. in_a_row: statements in a row, up to the latest or to the last that had it.
const today = (e, l, date) => { const x = e[l], p = n => n == null ? null : at({ meeting: n, date: date.get(n) }, l); return { in_latest_statement: x.in_text, since: p(x.since), left_in: p(x.left_in), statements_in_a_row: x.in_a_row }; };
const datesOf = async read => new Map((await read.json('meetings.json')).map(r => [r.meeting, r.date]));

export async function listTerms(read, { lang }) {
  const date = await datesOf(read);
  return { language: lang, count: INDEX.entries.length, terms: INDEX.entries.map(e => ({ slug: e.slug, name: e[lang].name, statements: e[lang].statements, of: e[lang].of, ...today(e, lang, date), url: e[lang].url })), url: INDEX.pages[lang].home };
}

export async function getTerm(read, { slug, lang }) {
  const k = norm(slug), e = INDEX.entries.find(x => x.slug === k || x.slug_pt === k);
  if (!e) throw new NotFound(`There is no entry "${slug}". Entries: ${INDEX.entries.map(x => x.slug).join(', ')}. For any other expression, use search.`);
  const [date, t] = [await datesOf(read), await read.json(`terms/${e.slug}.json`)], x = e[lang], TYPE = { on: 'present', gone: 'absent', not_yet: 'not_yet', pending: 'awaiting_translation' };
  const P = t['timeline_' + lang].points, index = new Map(P.map((p, i) => [p.meeting, i])), meetings = [];
  const timeline = x.blocks.map(([type, a, b]) => {
    const i = index.get(a), j = index.get(b), row = { type: TYPE[type], first_meeting: a, first_date: date.get(a), last_meeting: b, last_date: date.get(b), statements: j - i + 1 };
    if (type !== 'on') return row;
    for (let n = i; n <= j; n++) if (P[n].state !== 'pending_translation') meetings.push(P[n].meeting);
    // In English, no wording: the Portuguese has the expression, and the official translation uses other words for it.
    const other = !P[j].occurrences.length, id = (other ? t.timeline_pt.points[j] : P[j]).occurrences[0].sentence_id;
    return { ...row, wordings: P[j].wordings, ...(other ? { note: 'The official translation uses other words for the expression.' } : {}), url: pageOf(b, lang, id) };
  });
  return { language: lang, slug: e.slug, name: x.name, name_pt: e.pt.name, name_en: e.en.name, statements: x.statements, of: x.of, ...today(e, lang, date), meetings, timeline, related: e.related.map(s => entry(s, lang)), url: x.url };
}

export async function getGlossary(read, { lang }) {
  const other = lang === 'pt' ? 'en' : 'pt', gs = await read.json('glossary.json');
  return { language: lang, count: gs.length, terms: gs.map(g => ({ term: g['term_' + lang], ['term_' + other]: g['term_' + other], definition: g['definition_' + lang], source_title: g.source_title, source_url: g.source_url, other_forms_pt: g.other_forms_pt?.split('; ') ?? [], entry: g.slug && entry(g.slug, lang), url: `${INDEX.pages[lang].glossary}#${INDEX.glossary[g.term_pt]}` })), url: INDEX.pages[lang].glossary };
}
