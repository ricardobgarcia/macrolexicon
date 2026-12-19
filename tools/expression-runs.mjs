// Longest run, first and last meeting of Portuguese expressions, with an example from the end of the run.
// Needs site/v1/ (node build.mjs). Usage: node tools/expression-runs.mjs ["expressão" ...]
// Without arguments, uses the 40 expressions chosen on 2026-12-19 from vanished-expressions.mjs.
import fs from 'node:fs';
await import(new URL('../site/timeline.js', import.meta.url));
const { norm } = globalThis.Timeline;
const meetings = JSON.parse(fs.readFileSync('site/v1/meetings.json')), sentences = JSON.parse(fs.readFileSync('site/v1/sentences.json'));
const M = meetings.map(r => r.meeting), N = M.length;
const E = process.argv.length > 2 ? process.argv.slice(2) : ['inflação subjacente', 'ambas as direções', 'sensíveis ao ciclo econômico', 'recuperação sustentável da economia',
  'ancoragem das expectativas', 'processo de desinflação', 'próximos passos', 'atividade econômica global', 'persistência das pressões inflacionárias', 'prêmios de risco',
  'acima do intervalo compatível', 'commodities internacionais', 'contas públicas', 'bancos centrais', 'passos futuros', 'trajetória fiscal', 'riscos de variância maior',
  'aperto monetário', 'estímulo monetário', 'inflação ao consumidor', 'políticas fiscais de resposta', 'arcabouço fiscal', 'mercados de trabalho', 'flexibilização monetária',
  'irá perseverar', 'firme compromisso de convergência', 'desinflação global', 'condições financeiras globais', 'estágio do processo desinflacionário',
  'projeções de inflação elevadas', 'extensão do ciclo', 'moderação no crescimento', 'resiliência na atividade', 'bandeira tarifária', 'ciclo de ajuste',
  'normalização das taxas', 'cenário híbrido', 'mecanismos inerciais', 'poupança precaucional', 'tensão geopolítica'];
const rows = [];
for (const e of E) {
  const re = new RegExp('(?<![a-z0-9])' + norm(e).replace(/ /g, '\\s+') + '(?![a-z0-9])');
  const hits = sentences.filter(s => re.test(norm(s.text_pt))), ms = [...new Set(hits.map(s => s.meeting))].sort((a, b) => a - b);
  if (!ms.length) { rows.push({ e, run: 0, total: 0 }); continue; }
  const p = ms.map(m => M.indexOf(m)); let best = [p[0], p[0]], a = p[0];
  for (let j = 1; j <= p.length; j++) { if (j < p.length && p[j] === p[j - 1] + 1) continue; if (p[j - 1] - a > best[1] - best[0]) best = [a, p[j - 1]]; a = p[j]; }
  const ex = hits.find(s => s.meeting === M[best[1]]).text_pt, k = norm(ex).search(re);
  const ctx = ex.slice(0, k).split(' ').slice(-5).join(' ') + ' ' + ex.slice(k).split(' ').slice(0, e.split(' ').length + 5).join(' ');
  rows.push({ e, run: best[1] - best[0] + 1, from: M[best[0]], to: M[best[1]], first: ms[0], last: ms.at(-1), total: ms.length, gone: N - 1 - p.at(-1), ctx: ('…' + ctx + '…').replace(/\s+/g, ' ') });
}
rows.sort((a, b) => b.run - a.run || b.total - a.total);
console.log('| # | Expression | In a row | First | Last | Meetings | Absent from the latest | Example (end of the run) |\n|---|---|---|---|---|---|---|---|');
rows.forEach((r, i) => console.log(r.total ? `| ${i + 1} | ${r.e} | ${r.from}–${r.to} (${r.run}) | ${r.first} | ${r.last} | ${r.total} | ${r.gone} | ${r.ctx} |` : `| ${i + 1} | ${r.e} | — | | | 0 | | |`));
