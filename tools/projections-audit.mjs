// Usage: node tools/projections-audit.mjs   (from the root, after node build.mjs; exit code 1 if a check fails)
// Checks /v1/projections and prepares its reading by a person. Never deployed: it writes outside site/.
//   1. Portuguese x English: the official translation is read by rules of its own (projections-en.mjs) and compared value by value.
//   2. Coverage: every number with a unit, anywhere in a statement, is in a row or in the list of exclusions, with the reason.
//      The numbers are found again here with another pattern, so that one the extractor cannot see is noticed too.
//   3. Source: excerpts are in the published text, and table cells are those of the Banco Central's HTML in raw/.
// Writes tools/audit/projections.html (one section per meeting, to mark as checked and export as CSV) and
// docs/auditorias/projecoes-extracao-2026-12.md (the numbers). The rules: docs/auditorias/projecoes-regras.md
import fs from 'node:fs';
import '../site/timeline.js';
const { buildProjections, number, CODES } = await import('../projections.mjs');
const { extractEnglish, compareLanguages } = await import('./projections-en.mjs');
const v1 = f => JSON.parse(fs.readFileSync('site/v1/' + f + '.json', 'utf8')), ID = 'projecoes-2026-12';
const meetings = v1('meetings'), sentences = v1('sentences'), annexes = v1('annexes'), published = v1('projections');
const X = buildProjections({ meetings, sentences, annexes, pageUrl: n => published.find(p => p.reuniao === n).url.split('#')[0] });
const problems = [], bad = s => problems.push(s);
if (JSON.stringify(X.projections) !== JSON.stringify(published)) bad('site/v1/projections.json is not up to date: run node build.mjs');
for (const u of X.unresolved) bad(`${u.id}: "${u.text}" is neither in a row nor excluded: ${u.context}`);

// ---- Coverage, with a pattern of its own.
const textOf = new Map([...sentences.map(s => [s.id, s.text_pt]), ...annexes.filter(a => a.type !== 'table' && a.text_pt).map(a => [a.id, a.text_pt])]);
const spans = new Map(); for (const o of [...X.rows, ...X.excluded, ...X.unresolved]) if (!/-table-/.test(o.id)) { if (!spans.has(o.id)) spans.set(o.id, []); spans.get(o.id).push(o.at); }
let numbers = 0;
for (const [id, t] of textOf) for (const m of t.matchAll(/(?:R\$ ?\/ ?US\$|USD ?\/ ?BRL|US\$|R\$)\s*(\d[\d.,]*)|(\d[\d.,]*)\s*(?:%|pontos?\b|p\.\s?p\.|por cento|bps)|(?<!\p{L})(?:zero|uma?|dois|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|[qc]u?atorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|mei[oa]|metade|terços?|quartos?|décimos?|centésimos?)(?: (?:e|de|vírgula|\p{L}+))?(?: \p{L}+)? (?:pontos?(?!\p{L})|por cento)|(?<!\p{L})(?:décimos?|centésimos?)(?!\p{L})/giu)) {
  numbers++; if (!(spans.get(id) ?? []).some(([a, b]) => m.index < b && m.index + m[0].length > a)) bad(`${id}: "${m[0]}" was not seen by the extractor`);
}
// Numbers with no unit ("entre 4,1 e 4,3%"): all but years, dates and the names of things. A new kind stops the check, to be looked at.
let bare = 0;
for (const [id, t] of textOf) for (const m of t.matchAll(/(?<![\p{L}\d.,$])\d+(?:[.,]\d+)*/gu)) {
  const before = t.slice(0, m.index), after = t.slice(m.index + m[0].length);
  if ((spans.get(id) ?? []).some(([a, b]) => m.index < b && m.index + m[0].length > a)) continue;
  if (/^20[12]\d$/.test(m[0]) || /^(?:ª reunião|º? de (?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))/.test(after) || /(?:covid-|Tabela |patamar |Decreto (?:nº )?|Decreto [\d.]+\/)$/i.test(before)) { bare++; continue; }
  bad(`${id}: "${m[0]}" has no unit and is not a year, a date or a name: …${before.slice(-40)}${m[0]}${after.slice(0, 30)}…`);
}
// ---- Source. Text: the excerpt is in the sentence and has the number. Table: the cell is the one of raw/.
for (const { published: p, at, ref, source, id } of X.rows) {
  if (!source.includes(p.trecho_original)) bad(`${id}: excerpt not in the text: ${p.trecho_original}`);
  if (p.origem !== 'tabela' && !ref && number(source.slice(...at)) !== p.valor) bad(`${id}: ${p.valor} is not ${source.slice(...at)}`);
}
const cellText = s => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&nbsp;/g, ' ').replace(/[\s\u00a0\u200b]+/g, ' ').trim();
let cells = 0;
for (const a of annexes.filter(a => a.type === 'table')) {
  const html = JSON.stringify(JSON.parse(fs.readFileSync(`raw/pt/${a.meeting}.json`, 'utf8'))).replace(/\\"/g, '"').replace(/\\u200b/g, ''), rows = [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].map(r => [...r[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gs)].map(c => cellText(c[1])));
  const mine = X.rows.filter(r => r.id === a.id); cells += mine.length;
  if (mine.length !== (rows.length - 1) * (rows[0].length - 1)) bad(`${a.id}: ${mine.length} rows, but the HTML has ${rows.length} x ${rows[0]?.length} cells`);
  for (const { published: p, at: [i, j] } of mine) if (number(rows[i][j]) !== p.valor || rows[i][0] !== p.indicador || rows[0][j] !== p.horizonte) bad(`${a.id}: ${p.indicador}, ${p.horizonte}: ${p.valor}, but the HTML has ${rows[i][j]}`);
}
// ---- Portuguese x English.
// A meeting still awaiting the official translation has nothing to be compared with.
const waiting = new Set(meetings.filter(r => r.text_en_status !== 'available').map(r => r.meeting));
const EN = extractEnglish({ meetings, sentences, annexes }), D = compareLanguages(X.rows.filter(r => !waiting.has(r.published.reuniao)).map(r => ({ ...r.published, id: r.id })), EN.rows);
if (waiting.size) console.warn(`Not compared, awaiting the official translation: ${[...waiting].join(', ')}`);
for (const u of EN.left) bad(`${u.id} (English): "${u.text}" fits no rule: ${u.context}`);

const DIFFERS = { cenario: 'nome do cenário', 'cenario e momento do ano': 'nome do cenário e momento do ano' };

// ---- What deserves a slower reading.
const MENTION = /proje[çt]|cenário|premissa|hipótese|supõe/i, ROUTINE = new Set(['decisão sobre a Selic', 'meta para a inflação', 'expectativa Focus']);
const hard = [];
const byText = Map.groupBy(X.rows.filter(r => r.published.origem !== 'tabela'), r => r.id);
const note = (n, kind, what) => { if (!hard.some(h => h.n === n && h.kind === kind && h.what === what)) hard.push({ n, kind, what }); };
for (const [, rows] of byText) for (const r of rows) {
  const p = r.published;
  if (r.ref) note(p.reuniao, 'valor dito por referência', p.trecho_original);
  if (!p.cenario) note(p.reuniao, 'cenário não informado', p.trecho_original);
  if (/em torno da meta/.test(p.trecho_original)) note(p.reuniao, 'projeção dita em relação à meta', p.trecho_original);
  if (CODES.exceptions.some(e => e.meeting === p.reuniao && e.horizon === p.horizonte)) note(p.reuniao, 'horizonte datado por outra frase', p.trecho_original);
  if (rows.some(o => o !== r && String(o.at) === String(r.at) && o.published.cenario_codigo !== p.cenario_codigo)) note(p.reuniao, 'um número para dois cenários', p.trecho_original);
}
for (const e of X.excluded) {
  if (e.reason === 'expectativa Focus' && !/Focus/.test(e.context) && /projeç/i.test(e.context)) note(e.reuniao, 'expectativa do Focus chamada de projeção', e.context);
  else if (e.reason === 'meta para a inflação' && /projeç/.test(e.context) && !/Focus/.test(e.context)) note(e.reuniao, 'meta citada em frase de projeção', e.context);
  else if (!ROUTINE.has(e.reason)) note(e.reuniao, e.reason, `${e.text}: ${e.context}`);
}

// ---- The page.
const h = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), dmy = d => d.split('-').reverse().map(Number).join('/'), br = n => String(n).replace('.', ','), val = o => br(o.valor) + (o.unidade[0] === '%' ? '' : ' ') + o.unidade;
const level = n => D.differences.some(d => d.reuniao === n) ? 0 : hard.some(x => x.n === n) ? 1 : 2;
const mark = (id, t, rows, out) => {
  const marks = new Map(); rows.forEach((r, i) => { if (r.id === id) { const k = String(r.at); (marks.get(k) ?? marks.set(k, { at: r.at, n: [] }).get(k)).n.push(i + 1); } });
  for (const e of out) if (e.id === id) marks.set(String(e.at), { at: e.at, why: e.reason });
  let s = '', p = 0; for (const m of [...marks.values()].sort((a, b) => a.at[0] - b.at[0])) { s += h(t.slice(p, m.at[0])) + (m.n ? `<mark>${h(t.slice(...m.at))}<sup>${m.n.join(',')}</sup></mark>` : `<s title="${h(m.why)}">${h(t.slice(...m.at))}</s>`); p = m.at[1]; }
  return s + h(t.slice(p));
};
const section = r => {
  const n = r.meeting, rows = X.rows.filter(x => x.published.reuniao === n), out = X.excluded.filter(x => x.reuniao === n), dif = D.differences.filter(d => d.reuniao === n), hd = hard.filter(x => x.n === n), url = rows[0].published.url.split('#')[0];
  const paras = Map.groupBy(sentences.filter(s => s.meeting === n), s => s.paragraph), extra = annexes.filter(a => a.meeting === n && a.text_pt && a.type !== 'translation_note');
  const near = out.filter(e => MENTION.test(e.context)), far = out.filter(e => !MENTION.test(e.context)), li = e => `<li><b>${h(e.text)}</b> ${h(e.reason)}<br><small>${h(e.id)}: ${h(e.context.length > 190 ? '…' + e.context.slice(Math.max(0, e.context.indexOf(e.text) - 110), e.context.indexOf(e.text) + 70) + '…' : e.context)}</small></li>`;
  const side = (o, l) => o ? `<b>${l}</b> ${val(o)}, ${h(o.cenario_codigo)}, ${h(o.horizonte_codigo)}: “${h(o.trecho_original ?? o.trecho)}”` : `<b>${l}</b> não tem`;
  return `<section id="r${n}" data-n="${n}" data-level="${level(n)}"><h2>${n}ª reunião <small>${dmy(r.date)}</small>${dif.length ? `<span class="tag d">${dif.length} ${dif.length > 1 ? 'divergências' : 'divergência'} PT × EN</span>` : ''}${hd.length ? `<span class="tag c">caso difícil</span>` : ''}</h2>
<p class="links"><a href="${h(url)}" target="_blank" rel="noopener">Página no site</a> <a href="${h(r.url_pt)}" target="_blank" rel="noopener">Original no Banco Central</a> <a href="${h(r.url_en ?? '')}" target="_blank" rel="noopener">Tradução oficial</a></p>
<div class="two"><div class="text">${[...paras.values()].map(ss => `<p>${ss.map(s => mark(s.id, s.text_pt, rows, out)).join(' ')}</p>`).join('')}${extra.map(a => a.type === 'table'
    ? `<table class="orig"><caption>${h(a.caption_pt.join('. '))}</caption>${a.rows_pt.map((c, i) => `<tr>${c.map((x, j) => { const k = rows.findIndex(o => o.id === a.id && o.at[0] === i && o.at[1] === j); return k < 0 ? `<th>${h(x)}</th>` : `<td><mark>${h(x)}<sup>${k + 1}</sup></mark></td>`; }).join('')}</tr>`).join('')}</table>`
    : `<p class="nt">${mark(a.id, a.text_pt, rows, out)}</p>`).join('')}</div>
<div class="data">${dif.length ? `<h3>Divergências PT × EN</h3><ul class="dif">${dif.map(d => `<li><i>${h(DIFFERS[d.difere] ?? d.difere)}</i><br>${side(d.pt, 'PT')}<br>${side(d.en, 'EN')}</li>`).join('')}</ul>` : ''}${hd.length ? `<h3>Ler com atenção</h3><ul class="hard">${hd.map(x => `<li><i>${h(x.kind)}</i>: ${h(x.what)}</li>`).join('')}</ul>` : ''}
<h3>${rows.length} valores extraídos</h3><div class="scroll"><table class="vals"><thead><tr><th>Nº</th><th>Tipo</th><th>Cenário</th><th>Indicador</th><th>Horizonte</th><th>Valor</th><th>Origem</th></tr></thead><tbody>${rows.map((x, i) => { const p = x.published; return `<tr><td>${i + 1}</td><td>${p.tipo === 'projecao' ? 'projeção' : 'premissa'}</td><td title="${h(p.cenario)}">${h(p.cenario_codigo ?? 'não informado')}</td><td title="${h(p.indicador)}">${h(p.indicador_codigo)}</td><td title="${h(p.horizonte)}">${h(p.horizonte_codigo)}${p.horizonte_relevante ? ' <b title="o comunicado diz que é o horizonte relevante">HR</b>' : ''}</td><td class="n">${val(p)}</td><td>${h(p.origem)}</td></tr>`; }).join('')}</tbody></table></div>
<h3>${out.length} números excluídos</h3>${near.length ? `<ul class="out">${near.map(li).join('')}</ul>` : ''}${far.length ? `<details><summary>${far.length} em frases que não falam de projeção, cenário nem premissa</summary><ul class="out">${far.map(li).join('')}</ul></details>` : ''}
<div class="check"><label><input type="checkbox"> Conferido</label><label class="obs">Observação<textarea rows="2"></textarea></label></div></div></div></section>`;
};
const order = [...meetings].sort((a, b) => level(a.meeting) - level(b.meeting) || a.meeting - b.meeting);
const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Auditoria das projeções</title><style>
:root{--ink:#1d2430;--soft:#5b6573;--line:#d9dee5;--bg:#fff;--val:#cfe8d5;--out:#eceef1;--dif:#b3261e;--hard:#8a5a00}*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,sans-serif;color:var(--ink);background:var(--bg)}
header{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 20px;z-index:2}header h1{font-size:17px;margin:0;display:inline}header .bar{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}header button,header select{font:inherit;padding:5px 12px}#msg{color:var(--dif)}
nav{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;max-height:96px;overflow:auto}nav a{padding:1px 6px;border:1px solid var(--line);border-radius:4px;color:var(--ink);text-decoration:none;font-size:13px;font-variant-numeric:tabular-nums}nav a[data-level="0"]{border-color:var(--dif);color:var(--dif);font-weight:600}nav a[data-level="1"]{border-color:var(--hard);color:var(--hard)}nav a.ok{background:var(--val)}
main{padding:0 20px 60px;max-width:1500px;margin:auto}.intro{max-width:75ch}section{border-top:2px solid var(--ink);padding:14px 0 30px;scroll-margin-top:150px}h2{font-size:21px;margin:0}h2 small{font-weight:400;color:var(--soft)}h3{font-size:15px;margin:18px 0 6px}.tag{font-size:13px;font-weight:600;margin-left:12px}.tag.d,.dif i{color:var(--dif)}.tag.c,.hard i{color:var(--hard)}.links a{margin-right:14px}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px}@media(max-width:900px){.two{grid-template-columns:minmax(0,1fr)}}mark{background:var(--val);color:inherit;padding:0 2px;border-radius:2px}sup{font-size:10px;color:var(--soft);margin-left:1px}s{background:var(--out);text-decoration:none;border-bottom:1px dashed var(--soft);cursor:help}.nt{font-size:14px;color:var(--soft)}
table{border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:3px 10px 3px 0;border-bottom:1px solid var(--line);vertical-align:top}caption{text-align:left;color:var(--soft);padding:4px 0}.n{white-space:nowrap;font-variant-numeric:tabular-nums}.scroll{overflow-x:auto}ul{margin:0;padding-left:18px}li{margin:4px 0}small{color:var(--soft)}summary{cursor:pointer;margin-top:6px}
.check{margin-top:18px;border:1px solid var(--line);padding:12px;display:grid;gap:8px}.check>label:first-child{font-weight:600}.obs textarea{display:block;width:100%;font:inherit;margin-top:4px}section.done{border-top-color:#3a7d4f}
</style></head><body><header><div class="bar"><h1>Auditoria das projeções</h1><span id="n"></span><label>Mostrar <select id="show"><option value="all">todas</option><option value="first">com divergência ou caso difícil</option><option value="todo">não conferidas</option></select></label><button id="csv">Exportar CSV</button><span id="msg" role="status"></span></div><nav aria-label="Reuniões">${order.map(r => `<a href="#r${r.meeting}" data-n="${r.meeting}" data-level="${level(r.meeting)}">${r.meeting}</a>`).join('')}</nav></header>
<main><div class="intro"><p>As reuniões com divergência entre o português e o inglês vêm primeiro (número vermelho), depois as que têm caso difícil (amarelo) e as demais. No texto, <mark>verde</mark> é valor extraído, com o número da linha na tabela, e <s>cinza</s> é número excluído: passe o mouse para ver o motivo. Todas as reuniões têm exclusões de rotina, como a decisão, a meta e o Focus.</p><p>As marcas ficam guardadas neste navegador. No fim, exporte o CSV e salve como <code>docs/auditorias/${ID}.csv</code>.</p></div>
${order.map(section).join('\n')}</main><script>
const KEY=${JSON.stringify(ID)},$=s=>[...document.querySelectorAll(s)],msg=document.getElementById('msg');let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
const today=()=>new Intl.DateTimeFormat('en-CA').format(new Date());
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));msg.textContent=''}catch{msg.textContent='O navegador não está guardando as marcas. Exporte o CSV antes de fechar.'}draw()}
function draw(){const m=document.getElementById('show').value;let k=0;for(const s of $('section')){const o=S[s.dataset.n]||{};s.classList.toggle('done',!!o.ok);if(o.ok)k++;s.hidden=m==='first'?s.dataset.level==='2':m==='todo'?!!o.ok:false}for(const a of $('nav a'))a.classList.toggle('ok',!!(S[a.dataset.n]||{}).ok);document.getElementById('n').textContent=k+' de '+$('section').length+' conferidas'}
for(const s of $('section')){const n=s.dataset.n,c=s.querySelector('input'),t=s.querySelector('textarea'),o=S[n]||{};c.checked=!!o.ok;t.value=o.obs||'';c.onchange=()=>{S[n]={...S[n],ok:c.checked,date:today()};save()};t.oninput=()=>{S[n]={...S[n],obs:t.value,date:today()};save()}}
document.getElementById('show').onchange=draw;for(const a of $('nav a'))a.addEventListener('click',()=>{document.getElementById(a.hash.slice(1)).hidden=false});
document.getElementById('csv').onclick=()=>{const q=v=>/[",\\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v,ns=$('section').map(s=>+s.dataset.n).sort((a,b)=>a-b);const t='reuniao,status,observacao,data\\n'+ns.map(n=>{const o=S[n]||{};return[n,o.ok?'conferido':'pendente',q((o.obs||'').trim()),o.date||''].join(',')}).join('\\n')+'\\n';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=KEY+'.csv';a.click()};
draw();
</script></body></html>\n`;
fs.mkdirSync('tools/audit', { recursive: true }); fs.writeFileSync('tools/audit/projections.html', html);

// ---- The report.
const count = (l, f) => l.reduce((o, x) => (o[f(x)] = (o[f(x)] ?? 0) + 1, o), {}), P = X.projections, ORIGINS = ['tabela', 'texto', 'nota'];
const by = Object.fromEntries(ORIGINS.map(o => [o, P.filter(p => p.origem === o)])), first = o => meetings.find(m => m.meeting === by[o][0].reuniao), reasons = count(X.excluded, e => e.reason), focus = X.excluded.filter(e => e.reason === 'expectativa Focus');
const kinds = Map.groupBy(hard, x => x.kind), ref = X.rows.filter(r => r.ref).length, wide = l => [...new Set(l)].join(', '), inText = r => r.meeting + ' (' + dmy(r.date) + ')';
const valued = D.differences.filter(d => !d.pt || !d.en || d.pt.valor !== d.en.valor);
const includes = sentences.filter(s => /horizonte relevante[^.]*,? que inclu/.test(s.text_pt));
const report = `# Extração das projeções do Copom, dezembro de 2026

Gerado por \`node tools/projections-audit.mjs\` a partir dos comunicados das reuniões ${meetings[0].meeting} a ${meetings.at(-1).meeting}. Não edite à mão. As regras estão em [\`projecoes-regras.md\`](projecoes-regras.md).

**${P.length} valores**: ${P.filter(p => p.tipo === 'projecao').length} projeções e ${P.filter(p => p.tipo === 'premissa').length} premissas. **${D.agree} iguais em português e em inglês e ${D.differences.length} divergências**, das quais ${valued.length === 1 ? '1 no próprio valor' : valued.length + ' no próprio valor'}. **${numbers} números com unidade encontrados no texto e nas notas, ${problems.length ? `com ${problems.length} problemas, listados no terminal` : 'nenhum sem destino'}.** A busca inclui números por extenso ("dois por cento"). Outros ${bare} algarismos sem unidade são anos, datas ou nomes, como "Covid-19" e "229ª reunião". As ${cells} células das tabelas conferem com o HTML do Banco Central em \`raw/\`.

A leitura humana ainda precisa ser feita, em \`tools/audit/projections.html\`.

## Por origem

| Origem | Projeções | Premissas | Total | Primeira reunião |
|---|---|---|---|---|
${ORIGINS.map(o => `| ${o} | ${by[o].filter(p => p.tipo === 'projecao').length} | ${by[o].filter(p => p.tipo === 'premissa').length} | ${by[o].length} | ${inText(first(o))} |`).join('\n')}

A tabela existe em todas as reuniões desde a ${first('tabela').meeting}. ${ref} premissas são ditas por referência ("nesse patamar"): o valor é o da frase anterior ou do trecho anterior.

## Divergências entre português e inglês

O português prevalece e é o que está nos dados.

| Reunião | Difere | Português | Inglês |
|---|---|---|---|
${D.differences.map(d => { const f = o => o ? `${val(o)}, ${o.cenario_codigo}, ${o.horizonte_codigo}: “${o.trecho_original ?? o.trecho}”` : 'não tem'; return `| ${d.reuniao} | ${DIFFERS[d.difere] ?? d.difere} | ${f(d.pt)} | ${f(d.en)} |`; }).join('\n')}

## Exclusões por motivo

| Motivo | Números | Em frase que fala de projeção, cenário ou premissa |
|---|---|---|
${Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} | ${X.excluded.filter(e => e.reason === k && MENTION.test(e.context)).length} |`).join('\n')}
| **total** | **${X.excluded.length}** | **${X.excluded.filter(e => MENTION.test(e.context)).length}** |

### Expectativas do Focus deixadas de fora, por reunião

${Object.entries(count(focus, e => e.reuniao)).map(([n, k]) => `${n}: ${k}`).join(' · ')}

Total: ${focus.length} números, em ${new Set(focus.map(e => e.reuniao)).size} reuniões.

## Casos difíceis

${[...kinds].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, l]) => `- **${k.charAt(0).toUpperCase() + k.slice(1)}** (reuniões ${wide(l.map(x => x.n))}). Exemplo: “${l[0].what}”`).join('\n')}

## Horizonte relevante

Marcado em ${Object.keys(X.relevant).length} reuniões (${wide(Object.keys(X.relevant))}), em que o comunicado diz qual é. Em outras ${new Set(includes.map(s => s.meeting).filter(n => !X.relevant[n])).size}, ele só diz o que o horizonte relevante "inclui": nelas, o campo fica vazio.

## Valores por reunião

| Reunião | Data | Tabela | Texto | Nota | Total | Excluídos | Divergências |
|---|---|---|---|---|---|---|---|
${meetings.map(r => { const l = P.filter(p => p.reuniao === r.meeting), c = o => l.filter(p => p.origem === o).length; return `| ${r.meeting} | ${dmy(r.date)} | ${ORIGINS.map(c).join(' | ')} | ${l.length} | ${X.excluded.filter(e => e.reuniao === r.meeting).length} | ${D.differences.filter(d => d.reuniao === r.meeting).length} |`; }).join('\n')}
`;
fs.writeFileSync('docs/auditorias/projecoes-extracao-2026-12.md', report);
console.log(`${P.length} values (${ORIGINS.map(o => `${o} ${by[o].length}`).join(', ')}); ${D.agree} agree with the English, ${D.differences.length} differ; ${numbers} numbers in the text (+ ${bare} years, dates and names), ${X.excluded.length} excluded; ${cells} table cells checked against raw/`);
if (problems.length) { console.error(problems.length + ' problem(s):\n  ' + problems.join('\n  ')); process.exit(1); }
