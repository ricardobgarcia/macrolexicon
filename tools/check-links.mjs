// Usage: node tools/check-links.mjs   (from the root, after node build.mjs; exit code 1 if a link is broken)
// Every relative href/src in generated pages must point to an existing file or folder index; #anchors must exist.
// In site/llms.txt, every link to macrolexicon.org must point to an existing file. External links and 404.html are not checked.
import fs from 'node:fs'; import path from 'node:path';
const root = 'site/', files = []; const walk = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'v1') walk(p); } else if (p.endsWith('.html')) files.push(p); } }; walk(root);
const ids = f => new Set([...fs.readFileSync(f, 'utf8').matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
let bad = 0, n = 0;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let u = m[1].replace(/&#38;/g, '&'); if (/^(https?:|mailto:)/.test(u) || f.endsWith('404.html')) continue; n++;
    const [p, hash] = u.split('#'), q = p.split('?')[0];
    let t = q ? path.join(path.dirname(f), q) : f; if (fs.existsSync(t) && fs.statSync(t).isDirectory()) t = path.join(t, 'index.html');
    if (!fs.existsSync(t)) { bad++; console.log('missing', f, u); continue; }
    if (hash && t.endsWith('.html') && !ids(t).has(hash)) { bad++; console.log('no anchor', f, u); }
  }
}
const origin = 'https://macrolexicon.org/'; let nTxt = 0;
for (const [, u] of fs.readFileSync(root + 'llms.txt', 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) {
  if (!u.startsWith(origin)) continue; nTxt++;
  const p = u.slice(origin.length).split(/[?#]/)[0], t = root + p + (p === '' || p.endsWith('/') ? 'index.html' : '');
  if (!fs.existsSync(t)) { bad++; console.log('missing', root + 'llms.txt', u); }
}
console.log(files.length, 'pages,', n, 'internal links;', 'llms.txt,', nTxt, 'links;', bad, 'broken');
process.exitCode = bad ? 1 : 0;
