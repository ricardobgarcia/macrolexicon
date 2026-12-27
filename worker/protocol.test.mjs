// The Worker as clients see it, with the official MCP client and no network: both generations of the protocol, headers,
// errors, and the rest of the site going to the assets. Run: npm test
import test from 'node:test'; import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { ASSETS, v1 } from './fixture.mjs';
import worker from './index.mjs';
import * as direct from './tools.mjs';
const URL_ = 'https://macrolexicon.org/mcp', send = (init = {}, url = URL_) => worker.fetch(new Request(url, init), { ASSETS });
const JSON_ = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
const TOOLS = ['list_meetings', 'get_meeting', 'search', 'list_terms', 'get_term', 'get_glossary', 'get_projections'];

for (const [name, options] of [['2025, with initialize', {}], ['2026-07-28, stateless', { versionNegotiation: { mode: 'auto' } }]]) test(`official client, ${name}`, async () => {
  const seen = [], client = new Client({ name: 'test', version: '0' }, options);
  await client.connect(new StreamableHTTPClientTransport(new URL(URL_), { fetch: (u, i) => { const r = new Request(u, i); seen.push(r.headers.get('mcp-protocol-version')); return worker.fetch(r, { ASSETS }); } }));
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name), TOOLS);
  for (const t of tools) {
    assert.ok(t.annotations.readOnlyHint); assert.match(t.description, /Portuguese/); assert.match(t.description, /cite the page/); assert.equal(t.inputSchema.properties.lang.default, 'pt');
    assert.doesNotMatch(JSON.stringify(t), /sentiment|tone|hawk|dov|stance|expert/i);
  }
  const r = await client.callTool({ name: 'search', arguments: { query: 'cenário externo' } });
  const { url: _, provenance, ...same } = r.structuredContent, read = direct.reader(ASSETS), { url, ...want } = await direct.search(read, { query: 'cenário externo', lang: 'pt' });
  assert.deepEqual(same, want); assert.deepEqual(provenance, await direct.provenance(read)); assert.deepEqual(JSON.parse(r.content[0].text), r.structuredContent);
  for (const [n, a] of [['list_meetings', {}], ['get_meeting', { number: provenance.last_meeting }], ['list_terms', {}], ['get_term', { slug: 'output-gap' }], ['get_glossary', {}], ['get_projections', {}]]) assert.deepEqual((await client.callTool({ name: n, arguments: a })).structuredContent.provenance, provenance, n);
  assert.equal((await client.callTool({ name: 'get_meeting', arguments: { number: 1 } })).isError, true);
  assert.ok(seen.some(v => v === (name.startsWith('2026') ? '2026-07-28' : '2025-11-25')), seen.join());
  await client.close();
});
const legacy = (name, args) => send({ method: 'POST', headers: JSON_, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) });
test('bad arguments are refused', async () => {
  for (const [n, a] of [['search', { query: 'a' }], ['search', { query: 'x'.repeat(101) }], ['search', { query: 'juros', lang: 'fr' }], ['get_meeting', { number: '28x' }], ['get_meeting', {}], ['search', { query: 'juros', page: 0 }], ['get_projections', { from: 'x' }], ['nada', {}]]) {
    const t = await (await legacy(n, a)).text(); assert.match(t, /"isError":true|"error":/, n + JSON.stringify(a)); assert.doesNotMatch(t, /node_modules|\.mjs/);
  }
});
// One call as it goes over the wire. shown: what the assistant reads.
const answer = async (name, args) => { const t = await (await legacy(name, args)).text(); return JSON.parse(t.startsWith('{') ? t : t.match(/^data: (.*)$/m)[1]).result; };
const shown = r => r.content[0].text, meetings = v1('meetings.json'), FIRST = meetings[0].meeting, LAST = meetings.at(-1).meeting;
test('optional arguments left blank are the same as not given, in every tool', async () => {
  const listed = JSON.parse((await (await send({ method: 'POST', headers: JSON_, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }) })).text()).match(/\{.*\}/s)[0]).result.tools;
  const given = { get_meeting: { number: LAST }, search: { query: 'inflação' }, get_term: { slug: 'output-gap' } };
  assert.deepEqual(listed.map(t => t.name), TOOLS);
  for (const { name, inputSchema: { properties, required = [] } } of listed) {
    const args = given[name] ?? {}, want = await answer(name, args), optional = Object.keys(properties).filter(k => !required.includes(k));
    assert.deepEqual(required, Object.keys(args), name); assert.ok(!want.isError && optional.includes('lang'), name);
    for (const v of ['', '   ', '\u00a0\n', null]) for (const keys of [optional, ...optional.map(k => [k])]) assert.deepEqual(await answer(name, { ...args, ...Object.fromEntries(keys.map(k => [k, v])) }), want, `${name} ${keys} ${JSON.stringify(v)}`);
  }
  // What the Inspector sends when only some fields are filled in.
  const some = { indicator_code: 'selic', from: 214, to: 214 }, r = await answer('get_projections', { ...some, scenario_code: '', horizon_code: '', horizon_point: '', page: '', lang: '' });
  assert.deepEqual(r, await answer('get_projections', some)); assert.deepEqual(r.structuredContent.rows.map(p => p.value), v1('projections.json').filter(p => p.meeting === 214 && p.indicator_code === 'selic').map(p => p.value)); assert.equal(r.structuredContent.count, 3);
});
test('a year as a number and integers as text are the same as the declared type', async () => {
  const years = [...new Set(v1('projections.json').map(p => p.horizon_code))].filter(c => /^\d+$/.test(c)); assert.ok(years.includes('2027'));
  const same = async (name, a, b) => { const r = await answer(name, a); assert.ok(!r.isError, shown(r)); assert.deepEqual(r, await answer(name, b), `${name} ${JSON.stringify(a)}`); return r.structuredContent; };
  for (const y of years) assert.ok((await same('get_projections', { horizon_code: +y }, { horizon_code: y })).count > 0, y);
  await same('get_meeting', { number: String(LAST) }, { number: LAST }); await same('get_meeting', { number: ` ${FIRST}\n` }, { number: FIRST });
  for (const [n, a] of [['search', { query: 'inflação' }], ['get_projections', {}]]) await same(n, { ...a, from: String(FIRST), to: ` ${LAST} `, page: '2' }, { ...a, from: FIRST, to: LAST, page: 2 });
});
test('the errors of the server are in the language asked for, with the accepted values', async () => {
  const all = v1('projections.json'), slugs = v1('terms/index.json').map(t => t.slug), codes = k => [...new Set(all.map(p => p[k]).filter(Boolean))], both = [FIRST, LAST].map(String);
  const translated = meetings.filter(m => m.text_en_status === 'available').map(m => String(m.meeting)).filter((_, i, l) => i === 0 || i === l.length - 1);
  const pages = Math.ceil(all.length / direct.ROWS); let last = 1; for (let r; (r = (await answer('search', { query: 'inflação', page: last })).structuredContent).next_page;) last = r.next_page;
  const CASES = [
    ['get_meeting', { number: FIRST - 1 }, /^A reunião \d+ não está na base/, /^Meeting \d+ is not in the database/, both],
    ['get_term', { slug: 'nada' }, /^Não há verbete "nada"/, /^There is no entry "nada"/, slugs],
    ...[['indicator_code', 'código de indicador', 'indicator code'], ['scenario_code', 'código de cenário', 'scenario code'], ['horizon_code', 'código de horizonte', 'horizon code'], ['horizon_point', 'momento do período', 'moment of the period']]
      .map(([k, pt, en]) => ['get_projections', { [k]: 'nada' }, RegExp(`^Valor desconhecido em ${k} \\(${pt}\\): "nada"`), RegExp(`^Unknown value in ${k} \\(${en}\\): "nada"`), codes(k)]),
    ...[['search', { query: 'inflação' }], ['get_projections', {}]].flatMap(([n, a]) => [
      [n, { ...a, from: LAST, to: FIRST }, /^O campo "from" \(\d+\) não pode ser maior que "to"/, /^"from" \(\d+\) cannot be greater than "to"/, both],
      [n, { ...a, from: LAST + 1 }, /^Não há reunião a partir da \d+\./, /^There is no meeting from \d+ on\./, both],
      [n, { ...a, to: FIRST - 1 }, /^Não há reunião até a \d+\./, /^There is no meeting up to \d+\./, both],
      [n, { ...a, from: 1, to: 2 }, /^Não há reunião da 1 à 2\./, /^There is no meeting from 1 to 2\./, both]]),
    ['search', { query: 'inflação', page: last + 1 }, /^A página \d+ não existe/, /^Page \d+ does not exist/, [`${last}.`], 'pt'],
    ['search', { query: 'zzz', page: 2 }, /^A página 2 não existe/, /^Page 2 does not exist/, ['1.']],
    ...[2027.5, true, ['2027'], {}].map(v => ['get_projections', { horizon_code: v }, /^O campo "horizon_code" deve ser um período/, /^"horizon_code" must be a period/, ['"2027"', '"2028Q2"', '"2023-01"', '"constant"', JSON.stringify(v)]]),
    ...[['get_meeting', 'number', {}], ...['from', 'to', 'page'].flatMap(k => [['search', k, { query: 'inflação' }], ['get_projections', k, {}]])].flatMap(([n, k, a]) => ['214a', '2,5', '2.5', '1e2', 2.5, true, [214]]
      .map(v => [n, { ...a, [k]: v }, RegExp(`^O campo "${k}" deve ser um número inteiro`), RegExp(`^"${k}" must be an integer`), [JSON.stringify(v)]])),
    ['get_projections', { page: pages + 1 }, /^A página \d+ não existe/, /^Page \d+ does not exist/, [`${pages}.`]],
    ...['', '  ', null, undefined].flatMap(v => [
      ['get_meeting', { number: v }, /^O campo obrigatório "number" está vazio/, /^The required field "number" is empty/, both],
      ['search', { query: v }, /^O campo obrigatório "query" está vazio/, /^The required field "query" is empty/, []],
      ['get_term', { slug: v }, /^O campo obrigatório "slug" está vazio/, /^The required field "slug" is empty/, slugs]])
  ];
  for (const [n, a, pt, en, values, only] of CASES) for (const [lang, want] of [[undefined, pt], ['', pt], ['pt', pt], ['en', en]]) {
    if (only && lang === 'en') continue; // the number of pages is the one of the Portuguese search
    const r = await answer(n, { ...a, lang }), id = `${n} ${JSON.stringify(a)} ${lang}`;
    assert.equal(r.isError, true, id); assert.match(shown(r), want, id); for (const v of n === 'search' && lang === 'en' && values === both ? translated : values) assert.ok(shown(r).includes(v), `${id}: ${v}`);
  }
  // The last page itself is there, and a search with nothing still has its first page.
  assert.ok((await answer('search', { query: 'inflação', page: last })).structuredContent.passages.length); assert.ok((await answer('get_projections', { page: pages })).structuredContent.rows.length); assert.equal((await answer('search', { query: 'zzz' })).structuredContent.statements, 0);
  // With a language that does not exist, English, before any other error.
  for (const n of TOOLS) for (const lang of ['fr', 'PT', 5]) assert.equal(shown(await answer(n, { lang })), `Invalid "lang": ${JSON.stringify(lang)}. The accepted values are "pt" and "en".`);
});
test('headers, methods, origins and size', async () => {
  const ok = await legacy('list_terms', {});
  assert.equal(ok.status, 200); assert.equal(ok.headers.get('access-control-allow-origin'), '*'); assert.equal(ok.headers.get('cache-control'), 'no-store'); assert.equal(ok.headers.get('x-content-type-options'), 'nosniff'); assert.equal(ok.headers.get('mcp-session-id'), null);
  assert.equal((await send({ method: 'OPTIONS' })).status, 204);
  assert.equal((await send()).status, 405); assert.equal((await send({ method: 'DELETE' })).status, 405);
  assert.equal((await send({ method: 'POST', headers: { ...JSON_, origin: 'null' }, body: '{}' })).status, 403);
  assert.equal((await send({ method: 'POST', headers: JSON_, body: '{' })).status, 400);
  assert.equal((await send({ method: 'POST', headers: JSON_, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: { x: 'y'.repeat(70000) } }) })).status, 413);
});
test('only /mcp is answered by the script', async () => {
  for (const p of ['/', '/v1/meta.json', '/mcp/', '/mcpx', '/nada', '/en/mcp']) { ASSETS.fetched.length = 0; await send({}, 'https://macrolexicon.org' + p); assert.deepEqual(ASSETS.fetched, [p.slice(1)], p); }
});
