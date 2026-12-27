// For the tests: the assets binding of the Worker, reading site/ from the disk.
import fs from 'node:fs';
export const SITE = new URL('../site/', import.meta.url);
export const file = p => fs.readFileSync(new URL(p, SITE), 'utf8');
export const v1 = f => JSON.parse(file('v1/' + f));
export const ASSETS = { fetched: [], async fetch(r) {
  const p = new URL(r.url).pathname.slice(1); this.fetched.push(p);
  const f = new URL(p === '' || p.endsWith('/') ? p + 'index.html' : p, SITE);
  return fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f)) : new Response('404', { status: 404 });
} };
