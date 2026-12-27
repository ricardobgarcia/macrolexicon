// What each MCP tool returns. Texts, dates, wordings and definitions are read from the files of /v1/; the counts and the
// addresses come from mcp-index.json, written by the build (mcp.mjs) with the functions of the pages.
// The search uses the site's own engine (site/timeline.js), as site/assets/search.js does: the same pattern for a search
// (regex), the same excerpts and the same notice about variants.
import '../site/timeline.js';
import INDEX from './mcp-index.json' with { type: 'json' };
// The normalized sentences are the largest part, and only search needs them: each language is evaluated at its first search.
const SEARCH = { pt: () => import('./search-pt.json', { with: { type: 'json' } }), en: () => import('./search-en.json', { with: { type: 'json' } }) };
const { regex, excerpt, variantOf, norm } = globalThis.Timeline;
export const VERSION = INDEX.version, PASSAGES = 20, ROWS = 50;
// What the caller has to correct. The message goes to the caller, in the language asked for.
export class NotFound extends Error {}
const L = (l, pt, en) => l === 'pt' ? pt : en;
const refuse = (l, pt, en) => { throw new NotFound(L(l, pt, en)); };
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
  const keep = async (key, make, file = key) => { if (!memory.has(key)) memory.set(key, make(await text(file))); return memory.get(key); };
  return {
    json: file => keep(file, JSON.parse),
    // The records of one meeting in sentences, votes or projections. These files are large (sentences.json has 1 MB): they are kept
    // as text, and only the meeting asked for is parsed, at the place the index gives.
    meeting: async (name, n) => {
      const k = name + ' ' + n, at = INDEX.offsets[name][n]; if (memory.has(k)) return memory.get(k);
      const list = at ? JSON.parse('[' + (await keep(name + ' as text', x => x, name + '.json')).slice(...at) + ']') : [];
      if (list.some(s => s.meeting !== n)) throw Error(`${name}.json does not match the index (meeting ${n})`);
      memory.set(k, list); return list;
    }
  };
}
const at = (r, l) => ({ meeting: r.meeting, date: r.date, url: pageOf(r.meeting, l) });
const entry = (slug, l) => { const e = INDEX.entries.find(x => x.slug === slug); return { slug, name: e[l].name, url: e[l].url }; };
// How a statement compares with the previous one (/v1/changes/); null in the first one, and in English while a translation is missing.
const changes = (n, l) => { const s = INDEX.statements[n]; return s.counts && s[l].compared ? { previous_meeting: s.previous, ...s.counts } : null; };
const facts = (r, l) => ({ meeting: r.meeting, date: r.date, decision: r.decision, selic_rate: r.selic_rate, votes_for: r.votes_for, votes_against: r.votes_against, sentence_changes: changes(r.meeting, l) });

// What every answer carries: which data these are and up to when. The version is the one of CITATION.cff, which the build copies to meta.json.
export async function provenance(read) {
  const m = await read.json('meta.json'), last = (await read.json('meetings.json')).at(-1);
  return { source: 'Macrolexicon', dataset_version: m.version, last_meeting: last.meeting, last_meeting_date: last.date, generated_on: m.generated_on };
}
// The IBGE indicators of a meeting, as on its page: the latest release published up to that day.
const INDICATORS = ['ipca_12m', 'unemployment_3m'];
const indicators = (context, n, full) => Object.fromEntries(INDICATORS.map(k => {
  const c = context.filter(x => x.meeting === n && x.indicator === k).sort((a, b) => a.published_on < b.published_on ? 1 : -1)[0];
  return [k, c ? { value: c.value, ...(full ? { unit: c.unit } : {}), reference_period: c.reference_period, published_on: c.published_on, ...(full ? { source: 'IBGE', source_url: c.source_url } : {}) } : null];
}));
// A range of meetings, both ends included. undefined: no limit on that side. ms: the meetings there are, oldest first;
// in an English search, those with the official translation.
function range(ms, from, to, l) {
  const first = ms[0].meeting, last = ms.at(-1).meeting, has = [`Reuniões disponíveis: ${first} a ${last}.`, `Meetings available: ${first} to ${last}.`];
  if (from > to) refuse(l, `O campo "from" (${from}) não pode ser maior que "to" (${to}). ${has[0]}`, `"from" (${from}) cannot be greater than "to" (${to}). ${has[1]}`);
  const inside = ms.filter(r => r.meeting >= (from ?? first) && r.meeting <= (to ?? last));
  if (!inside.length) refuse(l, `Não há reunião ${to == null ? `a partir da ${from}` : from == null ? `até a ${to}` : `da ${from} à ${to}`}. ${has[0]}`, `There is no meeting ${to == null ? `from ${from} on` : from == null ? `up to ${to}` : `from ${from} to ${to}`}. ${has[1]}`);
  return inside;
}
// The first page always exists, even with nothing in it.
function pageExists(page, total, size, l) {
  const last = Math.max(1, Math.ceil(total / size));
  if (page > last) refuse(l, `A página ${page} não existe. A última é a ${last}.`, `Page ${page} does not exist. The last one is ${last}.`);
}
// The arguments that cannot be missing, with what each one takes.
const slugs = () => INDEX.entries.map(x => x.slug).join(', ');
const REQUIRED = {
  number: () => [`informe o número da reunião, de ${INDEX.first_meeting} a ${INDEX.last_meeting}`, `give the number of the meeting, from ${INDEX.first_meeting} to ${INDEX.last_meeting}`],
  query: () => ['informe a palavra ou expressão a buscar', 'give the word or expression to search for'],
  slug: () => [`informe o identificador do verbete. Verbetes: ${slugs()}`, `give the slug of the entry. Entries: ${slugs()}`]
};
export function missing(field, l) {
  const [pt, en] = REQUIRED[field]();
  refuse(l, `O campo obrigatório "${field}" está vazio: ${pt}.`, `The required field "${field}" is empty: ${en}.`);
}
// A value of a type the argument does not take.
const got = v => JSON.stringify(v).slice(0, 40);
export const notInteger = (field, v, l) => refuse(l, `O campo "${field}" deve ser um número inteiro. Recebido: ${got(v)}.`, `"${field}" must be an integer. Received: ${got(v)}.`);
export const notHorizon = (field, v, l) => refuse(l, `O campo "${field}" deve ser um período, como "2027", "2028Q2" ou "2023-01", ou um código sem data, como "constant". Recebido: ${got(v)}.`,
  `"${field}" must be a period, such as "2027", "2028Q2" or "2023-01", or a code with no date, such as "constant". Received: ${got(v)}.`);
// The language itself is not valid, so there is none to answer in: English.
export const badLanguage = lang => { throw new NotFound(`Invalid "lang": ${got(lang)}. The accepted values are "pt" and "en".`); };

export async function listMeetings(read, { lang }) {
  const ms = await read.json('meetings.json'), context = await read.json('context.json');
  return { language: lang, count: ms.length, indicators_notice: INDEX.indicators_note[lang], indicators_unit: 'percent', meetings: ms.map(r => ({ ...facts(r, lang), ...indicators(context, r.meeting), url: pageOf(r.meeting, lang) })), url: INDEX.pages[lang].meetings };
}

// The English excerpt goes only with lang=en, next to the Portuguese one, which prevails.
const rowIn = ({ excerpt_en, ...p }, lang) => lang === 'en' ? { ...p, excerpt_en } : p;
const PROJECTIONS_NOTE = { pt: 'Projeções do Copom e premissas dos cenários, como publicadas no comunicado em português, sem cálculo. O mesmo nome de cenário pode ter premissas diferentes em reuniões diferentes. As expectativas de inflação da pesquisa Focus não estão aqui.',
  en: 'Projections by the Copom and assumptions of its scenarios, as published in the Portuguese statement, with no calculation. The same scenario name can have different assumptions at different meetings. Inflation expectations from the Focus survey are not here.' };
export async function getMeeting(read, { number, lang }) {
  const r = (await read.json('meetings.json')).find(m => m.meeting === number);
  if (!r) refuse(lang, `A reunião ${number} não está na base, que vai da ${INDEX.first_meeting} à ${INDEX.last_meeting}.`, `Meeting ${number} is not in the database, which has meetings ${INDEX.first_meeting} to ${INDEX.last_meeting}.`);
  const l = lang === 'en' && r.text_en_status === 'pending' ? 'pt' : lang, s = INDEX.statements[number][lang], list = await read.meeting('sentences', number);
  const votes = await read.meeting('votes', number), rows = await read.meeting('projections', number), context = await read.json('context.json');
  if (list.length !== r.sentences) throw Error(`Meeting ${number}: ${list.length} sentences read, ${r.sentences} expected`);
  return { language: lang, ...facts(r, lang), text_language: l, ...(l !== lang ? { notice: 'The official English translation of this statement is not out yet. This is the Portuguese original.' } : {}),
    entered: s.entered.map(x => entry(x, lang)), returned: s.returned.map(x => entry(x, lang)), left: s.left.map(x => entry(x, lang)),
    // Each proposal with who voted for it, the decision first, as on the page. Nothing says why a member voted otherwise.
    votes: [...new Set([...votes].sort((a, b) => (a.vote !== 'with_decision') - (b.vote !== 'with_decision')).map(v => v.vote + ' ' + v.selic_change_pp))].map(k => {
      const vs = votes.filter(v => v.vote + ' ' + v.selic_change_pp === k), [v] = vs;
      return { with_decision: v.vote === 'with_decision', proposal: INDEX.proposals[v.selic_change_pp][lang], selic_change_pp: v.selic_change_pp, members: vs.map(m => ({ name: m.member, role: m.role })) };
    }),
    indicators: { notice: INDEX.indicators_note[lang], ...indicators(context, number, true) },
    // The rows of /v1/projections, without the fields that repeat the meeting.
    projections: { notice: PROJECTIONS_NOTE[lang], count: rows.length, rows: rows.map(({ meeting, date, source_url, ...p }) => rowIn(p, lang)) },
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

// from and to limit what is counted and shown. Whether the expression is in the latest statement, and since when it is
// absent, is always about the whole database.
export async function search(read, { query, lang, from, to, page = 1 }) {
  const re = regex({ [lang]: { name: query } }, lang), all = (await read.json('meetings.json')).filter(r => lang === 'pt' || r.text_en_status === 'available'), ms = range(all, from, to, lang);
  const found = new Set(), hits = [], meetingOf = id => +id.slice(2, id.indexOf('-')), inside = new Map(ms.map(r => [r.meeting, r]));
  for (const [text, list] of (await SEARCH[lang]()).default) {
    re.lastIndex = 0; if (!re.test(text)) continue;
    const ids = list.split(' '); for (const id of ids) found.add(meetingOf(id));
    const last = ids.findLast(id => inside.has(meetingOf(id))); if (last) hits.push({ text, id: last });
  }
  // Excerpts, the most recent first, each one once, from the latest statement that has it.
  hits.sort((a, b) => meetingOf(b.id) - meetingOf(a.id) || (a.id < b.id ? -1 : 1));
  const passages = [], seen = new Set(), skip = (page - 1) * PASSAGES; let more = false;
  pick: for (const h of hits) {
    let s = null; re.lastIndex = 0;
    for (let m; (m = re.exec(h.text));) {
      const n = meetingOf(h.id); s ??= (await read.meeting('sentences', n)).find(f => f.id === h.id)['text_' + lang].normalize('NFC');
      const x = excerpt(s, m.index, m.index + m[0].length), text = x.pre + x.match + x.post;
      if (seen.has(text)) continue;
      if (passages.length === PASSAGES) { more = true; break pick; }
      seen.add(text); if (seen.size > skip) passages.push({ text, match: x.match, sentence_id: h.id, meeting: n, date: inside.get(n).date, url: pageOf(n, lang, h.id) });
    }
  }
  // With no excerpt on this page, all of them were gone through, and seen has the total.
  if (!passages.length) pageExists(page, seen.size, PASSAGES, lang);
  const on = ms.filter(r => found.has(r.meeting)), last = all.findLastIndex(r => found.has(r.meeting)), next = last < 0 ? null : all[last + 1];
  return { language: lang, query, from: from ?? null, to: to ?? null, statements: on.length, of: ms.length, first: on.length ? at(on[0], lang) : null, last: on.length ? at(on.at(-1), lang) : null,
    in_latest_statement: last >= 0 && !next, absent_since: next ? at(next, lang) : null, entry: noticeFor(query, lang), meetings: on.map(r => ({ meeting: r.meeting, date: r.date })),
    page, passages, more_passages: more, next_page: more ? page + 1 : null, url: `${INDEX.pages[lang].search}?q=${encodeURIComponent(query)}` };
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
  if (!e) refuse(lang, `Não há verbete "${slug}". Verbetes: ${slugs()}. Para qualquer outra expressão, use search.`, `There is no entry "${slug}". Entries: ${slugs()}. For any other expression, use search.`);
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

const CODE_NAMES = { indicator_code: ['código de indicador', 'indicator code'], scenario_code: ['código de cenário', 'scenario code'], horizon_code: ['código de horizonte', 'horizon code'], horizon_point: ['momento do período', 'moment of the period'] };
// Rows of /v1/projections, as they are. The filters are the codes of the data; nothing is worked out from the values.
export async function getProjections(read, { lang, from, to, page = 1, ...args }) {
  const all = await read.json('projections.json'), ms = range(await read.json('meetings.json'), from, to, lang), a = ms[0].meeting, b = ms.at(-1).meeting;
  const filters = Object.fromEntries(Object.keys(CODE_NAMES).map(k => [k, args[k] ?? null])), on = Object.entries(filters).filter(([, v]) => v != null);
  for (const [k, v] of on) if (!INDEX.codes[k].includes(v)) refuse(lang, `Valor desconhecido em ${k} (${CODE_NAMES[k][0]}): "${v}". Valores aceitos: ${INDEX.codes[k].join(', ')}.`, `Unknown value in ${k} (${CODE_NAMES[k][1]}): "${v}". Accepted values: ${INDEX.codes[k].join(', ')}.`);
  const rows = all.filter(p => p.meeting >= a && p.meeting <= b && on.every(([k, v]) => p[k] === v)), start = (page - 1) * ROWS;
  pageExists(page, rows.length, ROWS, lang);
  return { language: lang, notice: PROJECTIONS_NOTE[lang], filters: { ...filters, from: from ?? null, to: to ?? null }, count: rows.length,
    page, next_page: start + ROWS < rows.length ? page + 1 : null, rows: rows.slice(start, start + ROWS).map(p => rowIn(p, lang)), url: INDEX.pages[lang].docs + (lang === 'pt' ? '#projecoes-do-copom' : '#copom-projections') };
}
