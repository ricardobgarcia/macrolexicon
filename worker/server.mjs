// The MCP server: names, descriptions and parameters of the tools. What each one returns is in tools.mjs.
// The descriptions say what is counted, and nothing about what a text or a change means.
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import * as tools from './tools.mjs';
import INDEX from './mcp-index.json' with { type: 'json' };

const PT = 'The official Portuguese text prevails; the English is the Banco Central’s own translation.';
const lang = z.enum(['pt', 'en']).default('pt').describe('Language of the texts, names and links: "pt" (the original) or "en" (the official translation).');
const CITE = ' When you use a result, cite the page of the site given in its url.';
const meeting = what => z.number().int().optional().describe(what), page = z.number().int().min(1).max(1000).default(1);
const code = k => z.string().trim().min(1).max(40).optional().describe('One of: ' + INDEX.codes[k].join(', ') + '.');
const TODAY = 'The inflation (12-month IPCA) and unemployment figures are those IBGE had published by the day of the meeting; appearing side by side does not mean one caused the other. ';
export const TOOLS = [
  ['list_meetings', 'List meetings', 'Copom meetings in the database, oldest first: number, date, decision, Selic rate, votes for and against the decision, and how many sentences of the statement are the same, changed, new or removed since the previous one, by word similarity in Portuguese. ' + TODAY + PT, { lang }, tools.listMeetings],
  ['get_meeting', 'Get a meeting', 'The statement of one Copom meeting, sentence by sentence, with the identifier of each sentence, the tracked expressions that entered, returned or left, how each member voted and for which proposal, the Copom’s own projections and scenario assumptions as published, and the link to the original at the Banco Central. ' + TODAY + PT,
    { number: z.number().int().describe('Number of the meeting, such as 283.'), lang }, tools.getMeeting],
  ['search', 'Search the statements', 'Lists the statements that have an exact word or expression, with the count, the first and the last one and short excerpts, most recent first, 20 per page. With from and to, counts only those meetings; in_latest_statement and absent_since are always about the whole database. Accents and case are ignored, the last word matches by its beginning, and the other words also match their plural. If a tracked expression groups variations of the one searched, the notice says so. ' + PT,
    { query: z.string().trim().min(2).max(100).describe('Word or expression, in the language given in lang.'), lang, from: meeting('Number of the first meeting to search.'), to: meeting('Number of the last meeting to search.'), page: page.describe('Page of excerpts.') }, tools.search],
  ['list_terms', 'List tracked expressions', 'The expressions Macrolexicon tracks, each one grouping its variations: in how many statements each is and whether it is in the latest one. Presence follows the Portuguese text, which prevails, also in English.', { lang }, tools.listTerms],
  ['get_term', 'Get a tracked expression', 'Timeline of one tracked expression: the meetings whose statement has it, its wording in each period, the dates it entered and left, and whether it is in the latest statement. Presence follows the Portuguese text, which prevails, also in English.',
    { slug: z.string().trim().min(1).max(60).describe('Slug from list_terms, such as "output-gap"; the Portuguese one of the page address, "hiato-do-produto", also works.'), lang }, tools.getTerm],
  ['get_glossary', 'Get the glossary', 'Technical terms of the statements, with the definition written by Macrolexicon and its source. The definitions are not the Banco Central’s text. ' + PT, { lang }, tools.getGlossary],
  ['get_projections', 'Get the Copom’s projections', 'The Copom’s own inflation projections and the numeric assumptions of its scenarios (Selic rate, exchange rate, oil price), one row per value, exactly as published in the statement: scenario, indicator, horizon, value, where it was (table, text or note) and the original excerpt. Nothing is calculated. The same scenario name can have different assumptions at different meetings. Inflation expectations from the Focus survey are not included. qualifier has the words that come with the value, such as “em torno de” (around), also when the statement says them once for a list of values: keep them when quoting it. horizon_point says start, from or end of the period only when the statement does. inferred_from is set when the statement repeats a value without writing it. The words of the statement are in Portuguese, which prevails; with lang=en, excerpt_en has the official translation. 50 rows per page.',
    { indicator_code: code('indicator_code'), scenario_code: code('scenario_code'), horizon_code: z.string().trim().min(1).max(20).optional().describe('Period, such as "2027", "2028Q2" or "2023-01", or, with no date, "constant", "later" or "undated" (starting value of a path).'),
      horizon_point: code('horizon_point'), from: meeting('Number of the first meeting.'), to: meeting('Number of the last meeting.'), page: page.describe('Page of rows.'), lang }, tools.getProjections]
];
const INSTRUCTIONS = 'Macrolexicon counts and dates the expressions in the statements of the Copom, the monetary policy committee of the Banco Central do Brasil. It shows when and how often each expression appears, but not what a change means. The official Portuguese text prevails; the English is the official translation. Every result has the address of the page where it can be checked: cite it. provenance gives the version of the data and the last meeting included; anything after that meeting is not here. Independent project, not affiliated with the Banco Central do Brasil. Data under ODbL 1.0; statement texts: Banco Central do Brasil.';

// An argument left blank ("", only spaces or null) is an argument that was not given: the MCP Inspector and some assistants send
// "" for what the person did not fill in. This comes before the validation, and the schema clients see stays the one of zod.
// What is missing is refused by the tool, not by the schema, since the SDK writes its own errors only in English.
// Some also send a number as text ("214") or a year as a number (2027): both are accepted, and nothing else is converted.
const integer = v => typeof v === 'string' && /^-?\d+$/.test(v.trim()) ? Number(v) : v;
const TYPES = { horizon_code: [v => Number.isInteger(v) ? String(v) : v, v => typeof v === 'string', tools.notHorizon],
  ...Object.fromEntries(['number', 'from', 'to', 'page'].map(k => [k, [integer, Number.isInteger, tools.notInteger]])) };
const blank = v => v == null || typeof v === 'string' && !v.trim();
function inputSchema(shape) {
  const schema = z.object(shape), std = schema['~standard'], required = Object.keys(shape).filter(k => !shape[k].safeParse(undefined).success);
  return { '~standard': { version: 1, vendor: 'macrolexicon', jsonSchema: std.jsonSchema, validate: input => {
    const args = Object.fromEntries(Object.entries(input ?? {}).filter(([, v]) => !blank(v))), l = args.lang ?? 'pt';
    if (!shape.lang.safeParse(l).success) return { value: { refused: () => tools.badLanguage(l) } };
    const field = required.find(k => !(k in args));
    if (field) return { value: { refused: () => tools.missing(field, l) } };
    for (const [k, [convert, accepts, refuse]] of Object.entries(TYPES)) if (k in shape && k in args) {
      const v = args[k]; args[k] = convert(v);
      if (!accepts(args[k])) return { value: { refused: () => refuse(k, v, l) } };
    }
    return std.validate(args);
  } } };
}

export function createServer(read) {
  // The list of tools is the same for everyone and changes only with a deploy, so clients may keep it for an hour.
  const server = new McpServer({ name: 'macrolexicon', title: 'Macrolexicon', version: tools.VERSION, websiteUrl: 'https://macrolexicon.org' }, { instructions: INSTRUCTIONS, cacheHints: { 'tools/list': { ttlMs: 3600000, cacheScope: 'public' } } });
  for (const [name, title, description, shape, run] of TOOLS)
    server.registerTool(name, { title, description: description + CITE, inputSchema: inputSchema(shape), annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }, async args => {
      try { args.refused?.(); const data = { ...await run(read, args), provenance: await tools.provenance(read) }; return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data }; }
      catch (e) { if (!(e instanceof tools.NotFound)) throw e; return { content: [{ type: 'text', text: e.message }], isError: true }; }
    });
  return server;
}
