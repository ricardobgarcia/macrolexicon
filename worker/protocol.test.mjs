// The Worker as clients see it, with the official MCP client and no network: both generations of the protocol, headers,
// errors, and the rest of the site going to the assets. Run: npm test
import test from 'node:test'; import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { ASSETS } from './fixture.mjs';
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
  for (const [n, a] of [['search', { query: 'a' }], ['search', { query: 'x'.repeat(101) }], ['search', { query: 'juros', lang: 'fr' }], ['get_meeting', { number: '283' }], ['get_meeting', {}], ['search', { query: 'juros', page: 0 }], ['get_projections', { from: 'x' }], ['nada', {}]]) {
    const t = await (await legacy(n, a)).text(); assert.match(t, /"isError":true|"error":/, n + JSON.stringify(a)); assert.doesNotMatch(t, /node_modules|\.mjs/);
  }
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
