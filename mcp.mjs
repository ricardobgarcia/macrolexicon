// Index of the MCP server (worker/), written by the build and bundled with the Worker: worker/mcp-index.json, read when the
// Worker starts, and worker/search-pt.json and search-en.json, read only at the first search in that language. Called by build.mjs.
// The texts, dates and wordings the server returns are read from /v1/. The index has only what would take too long to work
// out at each request (10 ms of CPU on the free plan): the normalized sentences for the search, and the counts, presence and
// addresses the pages show. Both come from the functions the pages use, so the site and the server give the same numbers.
import fs from 'node:fs';
import { ORIGIN, PATH, followPt, info, glossId, proposal, INDICATORS_NOTE } from './pages.mjs';
import { CODES } from './projections.mjs';
const { norm } = globalThis.Timeline, LANGS = ['pt', 'en'], OUT = 'worker/mcp-index.json', SEARCH = l => `worker/search-${l}.json`;

export function buildMcpIndex({ meetings, sentences, terms, changes, votes, projections, release }) {
  const sent = new Map(sentences.map(s => [s.id, s])), url = p => `${ORIGIN}/${p}`;
  // Each different sentence once, normalized as the search reads it, with the ids that have it, oldest first.
  // norm keeps the length, so a position in the normalized sentence is the same in the published one.
  const search = Object.fromEntries(LANGS.map(l => {
    const by = new Map();
    for (const s of sentences) {
      if (s['text_' + l] == null) continue; // English awaiting the official translation
      const t = s['text_' + l].normalize('NFC'), n = norm(t);
      if (n.length !== t.length) throw Error(`mcp.mjs: norm changes the length of ${s.id} (${l})`);
      if (!by.has(n)) by.set(n, []); by.get(n).push(s.id);
    }
    return [l, [...by].map(([text, ids]) => [text, ids.join(' ')])];
  }));
  const entries = terms.map(({ t, pt, en }) => {
    const of = l => {
      const X = info(l === 'pt' ? pt : followPt(pt, en, sent)), n = i => i == null ? null : meetings[i].meeting;
      return { name: t[l].name, url: url(PATH.term(l, t)), statements: X.present, of: X.total, in_text: X.has(X.last), since: n(X.since), left_in: n(X.exit), in_a_row: X.len,
        // Runs of statements with the same wording, and absences, as on the entry page: [type, first, last].
        blocks: X.blocks.map(b => [b.type, n(b.a), n(b.b)]), states: X.P.map(p => p.state) };
    };
    return { slug: t.slug, slug_pt: PATH.term('pt', t).split('/')[1], related: t.related, pt: of('pt'), en: of('en') };
  });
  // A statement: how it compares with the previous one, and the entries that entered, returned or left, in each language.
  const available = (r, l) => l === 'pt' || r?.text_en_status === 'available';
  const statements = Object.fromEntries(meetings.map((r, i) => {
    const c = changes.get(r.meeting), side = l => {
      if (!available(r, l)) return { compared: false, entered: [], returned: [], left: [] };
      const st = s => i === 0 ? [] : entries.filter(e => e[l].states[i] === s).map(e => e.slug);
      return { compared: i > 0 && available(meetings[i - 1], l), entered: st('entered'), returned: st('returned'), left: st('left') };
    };
    return [r.meeting, { previous: meetings[i - 1]?.meeting ?? null, counts: c ? { sentences: c.counts.sentences, same: c.counts.same, changed: c.counts.changed, new: c.counts.new, removed: c.counts.removed } : null, pt: side('pt'), en: side('en') }];
  }));
  for (const e of entries) for (const l of LANGS) delete e[l].states;
  // Where the records of each meeting are in the text of these files of /v1/, so that a request parses only the meeting asked for.
  const offsets = Object.fromEntries(['sentences', 'votes', 'projections'].map(name => {
    const all = fs.readFileSync(`site/v1/${name}.json`, 'utf8'), list = JSON.parse(all), of = {};
    for (const r of meetings) {
      const mine = list.filter(x => x.meeting === r.meeting), mark = `\n  "meeting": ${r.meeting},`; if (!mine.length) continue;
      const a = all.lastIndexOf('\n {', all.indexOf(mark)) + 2, b = all.indexOf('\n }', all.lastIndexOf(mark)) + 3;
      if (JSON.stringify(JSON.parse(`[${all.slice(a, b)}]`)) !== JSON.stringify(mine)) throw Error(`mcp.mjs: records of meeting ${r.meeting} are not together in ${name}.json`);
      of[r.meeting] = [a, b];
    }
    return [name, of];
  }));
  const pages = Object.fromEntries(LANGS.map(l => [l, { home: url(PATH.home(l)), meetings: url(PATH.meetings(l)), meeting: url(PATH.meeting(l, '{n}')), search: url(PATH.search(l)), glossary: url(PATH.glossary(l)), docs: url(PATH.docs(l)) }]));
  const index = { version: release.version, first_meeting: meetings[0].meeting, last_meeting: meetings.at(-1).meeting,
    total: Object.fromEntries(LANGS.map(l => [l, meetings.filter(r => available(r, l)).length])), pages, entries, statements,
    // The words of the page for a vote and for the indicators, and the codes get_projections takes: only those in the data.
    proposals: Object.fromEntries([...new Set(votes.map(v => v.selic_change_pp))].map(x => [x, { pt: proposal(x, 'pt'), en: proposal(x, 'en') }])), indicators_note: INDICATORS_NOTE,
    codes: { indicator_code: CODES.indicators.map(x => x.code), scenario_code: CODES.scenarios.filter(x => x.codes.length === 1).map(x => x.codes[0]), horizon_code: [...new Set(projections.map(p => p.horizon_code))].sort(), horizon_point: Object.keys(CODES.points) },
    glossary: Object.fromEntries(JSON.parse(fs.readFileSync('site/v1/glossary.json', 'utf8')).map(g => [g.term_pt, glossId(g)])), offsets };
  const write = (file, x) => { fs.writeFileSync(file, JSON.stringify(x) + '\n'); return `${file}, ${Math.round(fs.statSync(file).size / 1024)} kB`; };
  return [write(OUT, index), ...LANGS.map(l => write(SEARCH(l), search[l]) + `, ${search[l].length} different sentences`)].join('; ');
}
