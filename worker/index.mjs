// Cloudflare Worker of the site. It answers only /mcp, the read-only MCP server; everything else is the static site, served
// from the assets as before (wrangler.jsonc). Architecture, limits and tests: docs/mcp.md
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './server.mjs';
import { reader } from './tools.mjs';

// Same headers as the rest of the site (site/_headers does not reach answers written by the Worker), and nothing is stored.
const HEADERS = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff' };
const PREFLIGHT = { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Accept, Content-Type, Last-Event-ID, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id', 'Access-Control-Max-Age': '86400' };
const MAX_BODY = 64 * 1024;
// Any website may call the server, as with /v1/: it is public, read-only and has no credentials. The specification asks to
// refuse an Origin that is not valid: one that is not the address of a website ("null", another scheme).
const validOrigin = o => { if (o === null) return true; try { return /^https?:$/.test(new URL(o).protocol); } catch { return false; } };

async function mcp(request, env) {
  if (!validOrigin(request.headers.get('Origin'))) return new Response('Invalid Origin', { status: 403 });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: PREFLIGHT });
  // A new server for each request: no session and no state. legacy: clients of the 2025 versions are answered the same way.
  // maxSubscriptions 0: there is nothing to follow (the data change only with a deploy), so no stream is kept open.
  return createMcpHandler(() => createServer(reader(env.ASSETS)), { legacy: 'stateless', maxSubscriptions: 0, maxRequestBodySize: MAX_BODY }).fetch(request);
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/mcp') return env.ASSETS.fetch(request);
    const answer = await mcp(request, env), response = new Response(answer.body, answer);
    for (const [k, v] of Object.entries(HEADERS)) response.headers.set(k, v);
    return response;
  }
};
