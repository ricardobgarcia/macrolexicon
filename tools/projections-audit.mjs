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
const { addEnglish } = await import('../projections-en.mjs');
const v1 = f => JSON.parse(fs.readFileSync('site/v1/' + f + '.json', 'utf8')), ID = 'projecoes-2026-12';
const meetings = v1('meetings'), sentences = v1('sentences'), annexes = v1('annexes'), published = v1('projections');
const X = buildProjections({ meetings, sentences, annexes, pageUrl: n => published.find(p => p.meeting === n).url.split('#')[0] });
const D = addEnglish(X.rows, { meetings, sentences, annexes }); // before the comparison below: it fills excerpt_en
const problems = [], bad = s => problems.push(s);
if (JSON.stringify(X.projections) !== JSON.stringify(published)) bad('site/v1/projections.json is not up to date: run node build.mjs');
for (const x of X.strange) bad(`${x.id}: "${x.text}" next to ${x.value} is not a known qualifier`);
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
// The qualifier of a value, read backwards from it: next to it, or before a list with nothing but numbers, horizons and the
// words that join them. A pattern of its own, not the one of projections.mjs.
const said = before => {
  const m = before.match(/^.*(?<!\p{L})(em torno|ao redor|cerca|aproximadamente)(?: d\p{L}+)?(?!\p{L})(.*)$/isu); if (!m) return null;
  const rest = m[2].replace(/^ meta de /, ' ').replace(/^( \d+,\d+%)/, '#$1').replace(/\d+,\d+%|20\d\d|(?:primeiro|segundo|terceiro|quarto) trimestre|(?<!\p{L})(?:e|de|para|em|o)(?!\p{L})|,/gu, ' ').trim();
  return rest === '' || rest === '#' ? m[1].toLowerCase() + (/^a/i.test(m[1]) && !/^ao/i.test(m[1]) ? '' : ' de') : null;
};
const enOf = new Map([...sentences, ...annexes].map(x => [x.id, x.text_en ?? x.rows_en?.flat().join(' | ') ?? '']));
for (const { published: p, at, ref, text, id } of X.rows) {
  if (!text.includes(p.excerpt)) bad(`${id}: excerpt not in the text: ${p.excerpt}`);
  if (p.excerpt_en && !enOf.get(id).includes(p.excerpt_en)) bad(`${id}: English excerpt not in the text: ${p.excerpt_en}`);
  if (p.source !== 'table' && !ref && number(text.slice(...at)) !== p.value) bad(`${id}: ${p.value} is not ${text.slice(...at)}`);
  // The new fields say only what the text says.
  if (!/^(?:20\d\d(?:Q[1-4]|H[12]|-(?:0[1-9]|1[0-2]))?|constant|later|undated)$/.test(p.horizon_code)) bad(`${id}: horizon_code ${p.horizon_code}`);
  if (p.horizon_point === 'end' && !/encerra|termina|fina(?:l|is) d/.test(text.slice(0, text.indexOf(p.excerpt) + p.excerpt.length))) bad(`${id}: "end", but the text does not say so: ${p.excerpt}`);
  if (p.horizon_point !== 'end' && /encerra|termina|fina(?:l|is) d/.test(p.excerpt)) bad(`${id}: the text says the end, but horizon_point does not: ${p.excerpt}`);
  if (p.source !== 'table' && !ref && said(text.slice(0, at[0])) !== p.qualifier) bad(`${id}: qualifier "${p.qualifier}" of ${p.value}, but the text says "${said(text.slice(0, at[0]))}": ${p.excerpt}`);
  if (!!ref !== !!p.inferred_from || (ref && !(textOf.get(p.inferred_from).includes(ref) && ref.includes(String(p.value).replace('.', ','))))) bad(`${id}: inferred_from does not have the value ${p.value}: ${ref}`);
}
const cellText = s => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&nbsp;/g, ' ').replace(/[\s\u00a0\u200b]+/g, ' ').trim();
let cells = 0;
for (const a of annexes.filter(a => a.type === 'table')) {
  const html = JSON.stringify(JSON.parse(fs.readFileSync(`raw/pt/${a.meeting}.json`, 'utf8'))).replace(/\\"/g, '"').replace(/\\u200b/g, ''), rows = [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].map(r => [...r[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gs)].map(c => cellText(c[1])));
  const mine = X.rows.filter(r => r.id === a.id); cells += mine.length;
  if (mine.length !== (rows.length - 1) * (rows[0].length - 1)) bad(`${a.id}: ${mine.length} rows, but the HTML has ${rows.length} x ${rows[0]?.length} cells`);
  for (const { published: p, at: [i, j] } of mine) if (number(rows[i][j]) !== p.value || rows[i][0] !== p.indicator_text || rows[0][j] !== p.horizon_text) bad(`${a.id}: ${p.indicator_text}, ${p.horizon_text}: ${p.value}, but the HTML has ${rows[i][j]}`);
}
// ---- Portuguese x English.
if (D.waiting.length) console.warn(`Not compared, awaiting the official translation: ${D.waiting.join(', ')}`);
for (const u of D.left) bad(`${u.id} (English): "${u.text}" fits no rule: ${u.context}`);
const same = D.matches.length + D.observations.length;

// ---- What deserves a slower reading.
const MENTION = /proje[çt]|cenário|premissa|hipótese|supõe/i, ROUTINE = new Set(['decisão sobre a Selic', 'meta para a inflação', 'expectativa Focus']);
const hard = [];
const byText = Map.groupBy(X.rows.filter(r => r.published.source !== 'table'), r => r.id);
const note = (n, kind, what) => { if (!hard.some(h => h.n === n && h.kind === kind && h.what === what)) hard.push({ n, kind, what }); };
for (const [, rows] of byText) for (const r of rows) {
  const p = r.published;
  if (r.ref) note(p.meeting, 'valor dito por referência', p.excerpt);
  if (!p.scenario_text) note(p.meeting, 'cenário não informado', p.excerpt);
  if (/em torno da meta/.test(p.excerpt)) note(p.meeting, 'projeção dita em relação à meta', p.excerpt);
  if (CODES.exceptions.some(e => e.meeting === p.meeting && e.horizon === p.horizon_text)) note(p.meeting, 'horizonte datado por outra frase', p.excerpt);
  if (CODES.exceptions.some(e => e.note === r.id && e.scenario_text === p.scenario_text)) note(p.meeting, 'cenário dado por outra frase, como exceção', p.excerpt);
  if (rows.some(o => o !== r && String(o.at) === String(r.at) && o.published.scenario_code !== p.scenario_code)) note(p.meeting, 'um número para dois cenários', p.excerpt);
}
for (const e of X.excluded) {
  if (e.reason === 'expectativa Focus' && !/Focus/.test(e.context) && /projeç/i.test(e.context)) note(e.meeting, 'expectativa do Focus chamada de projeção', e.context);
  else if (e.reason === 'meta para a inflação' && /projeç/.test(e.context) && !/Focus/.test(e.context)) note(e.meeting, 'meta citada em frase de projeção', e.context);
  else if (!ROUTINE.has(e.reason)) note(e.meeting, e.reason, `${e.text}: ${e.context}`);
}

// ---- The page.
const h = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), dmy = d => d.split('-').reverse().map(Number).join('/'), br = n => String(n).replace('.', ','), val = o => br(o.value) + (o.unit[0] === '%' ? '' : ' ') + o.unit, SOURCE = { table: 'tabela', text: 'texto', note: 'nota' }, POINT = { start: 'início', from: 'a partir de', end: 'fim' };
const when = o => o.horizon_code + (o.horizon_point ? ` (${POINT[o.horizon_point]})` : '');
const level = n => D.differences.some(d => d.meeting === n) ? 0 : hard.some(x => x.n === n) ? 1 : 2;
const mark = (id, t, rows, out) => {
  const marks = new Map(); rows.forEach((r, i) => { if (r.id === id) { const k = String(r.at); (marks.get(k) ?? marks.set(k, { at: r.at, n: [] }).get(k)).n.push(i + 1); } });
  for (const e of out) if (e.id === id) marks.set(String(e.at), { at: e.at, why: e.reason });
  let s = '', p = 0; for (const m of [...marks.values()].sort((a, b) => a.at[0] - b.at[0])) { s += h(t.slice(p, m.at[0])) + (m.n ? `<mark>${h(t.slice(...m.at))}<sup>${m.n.join(',')}</sup></mark>` : `<s title="${h(m.why)}">${h(t.slice(...m.at))}</s>`); p = m.at[1]; }
  return s + h(t.slice(p));
};
const section = r => {
  const n = r.meeting, rows = X.rows.filter(x => x.published.meeting === n), out = X.excluded.filter(x => x.meeting === n), dif = D.differences.filter(d => d.meeting === n), obs = D.observations.filter(d => d.meeting === n), hd = hard.filter(x => x.n === n), url = rows[0].published.url.split('#')[0];
  const paras = Map.groupBy(sentences.filter(s => s.meeting === n), s => s.paragraph), extra = annexes.filter(a => a.meeting === n && a.text_pt && a.type !== 'translation_note');
  const near = out.filter(e => MENTION.test(e.context)), far = out.filter(e => !MENTION.test(e.context)), li = e => `<li><b>${h(e.text)}</b> ${h(e.reason)}<br><small>${h(e.id)}: ${h(e.context.length > 190 ? '…' + e.context.slice(Math.max(0, e.context.indexOf(e.text) - 110), e.context.indexOf(e.text) + 70) + '…' : e.context)}</small></li>`;
  const side = (o, l) => o ? `<b>${l}</b> ${val(o)}, ${h(o.scenario_code ?? 'cenário não comparado')}, ${h(when(o))}: “${h(o.excerpt)}”` : `<b>${l}</b> não tem`;
  return `<section id="r${n}" data-n="${n}" data-level="${level(n)}"><h2>${n}ª reunião <small>${dmy(r.date)}</small>${dif.length ? `<span class="tag d">${dif.length} ${dif.length > 1 ? 'divergências' : 'divergência'} PT × EN</span>` : ''}${hd.length ? `<span class="tag c">caso difícil</span>` : ''}</h2>
<p class="links"><a href="${h(url)}" target="_blank" rel="noopener">Página no site</a> <a href="${h(r.url_pt)}" target="_blank" rel="noopener">Original no Banco Central</a> <a href="${h(r.url_en ?? '')}" target="_blank" rel="noopener">Tradução oficial</a></p>
<div class="two"><div class="text">${[...paras.values()].map(ss => `<p>${ss.map(s => mark(s.id, s.text_pt, rows, out)).join(' ')}</p>`).join('')}${extra.map(a => a.type === 'table'
    ? `<table class="orig"><caption>${h(a.caption_pt.join('. '))}</caption>${a.rows_pt.map((c, i) => `<tr>${c.map((x, j) => { const k = rows.findIndex(o => o.id === a.id && o.at[0] === i && o.at[1] === j); return k < 0 ? `<th>${h(x)}</th>` : `<td><mark>${h(x)}<sup>${k + 1}</sup></mark></td>`; }).join('')}</tr>`).join('')}</table>`
    : `<p class="nt">${mark(a.id, a.text_pt, rows, out)}</p>`).join('')}</div>
<div class="data">${dif.length ? `<h3>Divergências PT × EN</h3><ul class="dif">${dif.map(d => `<li><i>${h(d.what)}</i><br>${side(d.pt, 'PT')}<br>${side(d.en, 'EN')}</li>`).join('')}</ul>` : ''}${obs.length ? `<h3>Observação PT × EN</h3><ul class="obsv">${obs.map(d => `<li><i>só o momento do período difere, e vale o português</i><br>${side(d.pt, 'PT')}<br>${side(d.en, 'EN')}</li>`).join('')}</ul>` : ''}${hd.length ? `<h3>Ler com atenção</h3><ul class="hard">${hd.map(x => `<li><i>${h(x.kind)}</i>: ${h(x.what)}</li>`).join('')}</ul>` : ''}
<h3>${rows.length} valores extraídos</h3><div class="scroll"><table class="vals"><thead><tr><th>Nº</th><th>Tipo</th><th>Cenário</th><th>Indicador</th><th>Horizonte</th><th>Valor</th><th>Origem</th></tr></thead><tbody>${rows.map((x, i) => { const p = x.published; return `<tr><td>${i + 1}</td><td>${p.kind === 'projection' ? 'projeção' : 'premissa'}</td><td title="${h(p.scenario_text)}">${h(p.scenario_code ?? 'não informado')}</td><td title="${h(p.indicator_text)}">${h(p.indicator_code)}</td><td title="${h(p.horizon_text)}">${h(p.horizon_code)}${p.horizon_point ? `<br><small>${p.horizon_point} (${POINT[p.horizon_point]})</small>` : ''}${p.relevant_horizon ? '<br><small>horizonte relevante</small>' : ''}</td><td class="n">${p.qualifier ? `<small>${h(p.qualifier)}</small><br>` : ''}${val(p)}${p.inferred_from ? '<br><small>por referência</small>' : ''}</td><td>${SOURCE[p.source]}</td></tr>${p.source === 'table' ? '' : `<tr class="ex"><td></td><td colspan="6"><small>“${h(p.excerpt)}”<br>${p.excerpt_en ? `EN: “${h(p.excerpt_en)}”` : 'EN: sem trecho'}${p.inferred_from ? `<br><b>Valor dito em ${h(p.inferred_from)}:</b> “${h(x.ref)}”` : ''}</small></td></tr>`}`; }).join('')}</tbody></table></div>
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
table{border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:3px 10px 3px 0;border-bottom:1px solid var(--line);vertical-align:top}caption{text-align:left;color:var(--soft);padding:4px 0}.vals tr:has(+.ex) td{border-bottom:0}.ex td{padding-top:0}.n{white-space:nowrap;font-variant-numeric:tabular-nums}.scroll{overflow-x:auto}ul{margin:0;padding-left:18px}li{margin:4px 0}small{color:var(--soft)}summary{cursor:pointer;margin-top:6px}
.check{margin-top:18px;border:1px solid var(--line);padding:12px;display:grid;gap:8px}.check>label:first-child{font-weight:600}.obs textarea{display:block;width:100%;font:inherit;margin-top:4px}section.done{border-top-color:#3a7d4f}
</style></head><body><header><div class="bar"><h1>Auditoria das projeções</h1><span id="n"></span><label>Mostrar <select id="show"><option value="all">todas</option><option value="first">com divergência ou caso difícil</option><option value="todo">não conferidas</option></select></label><button id="csv">Exportar CSV</button><span id="msg" role="status"></span></div><nav aria-label="Reuniões">${order.map(r => `<a href="#r${r.meeting}" data-n="${r.meeting}" data-level="${level(r.meeting)}">${r.meeting}</a>`).join('')}</nav></header>
<main><div class="intro"><p>As reuniões com divergência entre o português e o inglês vêm primeiro (número vermelho), depois as que têm caso difícil (amarelo) e as demais. No texto, <mark>verde</mark> é valor extraído, com o número da linha na tabela, e <s>cinza</s> é número excluído: passe o mouse para ver o motivo. Embaixo de cada valor estão o trecho e a tradução oficial. Todas as reuniões têm exclusões de rotina, como a decisão, a meta e o Focus.</p><p>As marcas ficam guardadas neste navegador. No fim, exporte o CSV e salve como <code>docs/auditorias/${ID}.csv</code>.</p></div>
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
const count = (l, f) => l.reduce((o, x) => (o[f(x)] = (o[f(x)] ?? 0) + 1, o), {}), P = X.projections, ORIGINS = ['table', 'text', 'note'];
const by = Object.fromEntries(ORIGINS.map(o => [o, P.filter(p => p.source === o)])), first = o => meetings.find(m => m.meeting === by[o][0].meeting), reasons = count(X.excluded, e => e.reason), focus = X.excluded.filter(e => e.reason === 'expectativa Focus');
const kinds = Map.groupBy(hard, x => x.kind), ref = X.rows.filter(r => r.ref).length, wide = l => [...new Set(l)].join(', '), inText = r => r.meeting + ' (' + dmy(r.date) + ')';
const valued = D.differences.filter(d => !d.pt || !d.en || d.pt.value !== d.en.value);
const includes = sentences.filter(s => /horizonte relevante[^.]*,? que inclu/.test(s.text_pt));
// The reading by a person, as exported from the page: only read here, never written.
const marks = fs.existsSync(`docs/auditorias/${ID}.csv`) ? fs.readFileSync(`docs/auditorias/${ID}.csv`, 'utf8') : '', checked = meetings.filter(r => marks.includes(`\n${r.meeting},conferido,`)).length;
const human = checked === meetings.length ? `**As ${checked} reuniões foram conferidas por uma pessoa**, na página local \`tools/audit/projections.html\`. As marcas e as observações estão em [\`${ID}.csv\`](${ID}.csv). Nenhum valor estava errado; os ajustes de forma que saíram dessa leitura estão nas regras.`
  : `Leitura humana: ${checked} de ${meetings.length} reuniões conferidas, na página local \`tools/audit/projections.html\`.`;
const report = `# Extração das projeções do Copom, dezembro de 2026

Gerado por \`node tools/projections-audit.mjs\` a partir dos comunicados das reuniões ${meetings[0].meeting} a ${meetings.at(-1).meeting}. Não edite à mão. As regras estão em [\`projecoes-regras.md\`](projecoes-regras.md).

**${P.length} valores**: ${P.filter(p => p.kind === 'projection').length} projeções e ${P.filter(p => p.kind === 'assumption').length} premissas. **${same} iguais em português e em inglês e ${D.differences.length} ${D.differences.length === 1 ? 'divergência' : 'divergências'}**, ${valued.length} no próprio valor. **${numbers} números com unidade encontrados no texto e nas notas, ${problems.length ? `com ${problems.length} problemas, listados no terminal` : 'nenhum sem destino'}.** A busca inclui números por extenso ("dois por cento"). Outros ${bare} algarismos sem unidade são anos, datas ou nomes, como "Covid-19" e "229ª reunião". As ${cells} células das tabelas conferem com o HTML do Banco Central em \`raw/\`.

${human}

## Por origem

| Origem | Projeções | Premissas | Total | Primeira reunião |
|---|---|---|---|---|
${ORIGINS.map(o => `| ${SOURCE[o]} | ${by[o].filter(p => p.kind === 'projection').length} | ${by[o].filter(p => p.kind === 'assumption').length} | ${by[o].length} | ${inText(first(o))} |`).join('\n')}

A tabela existe em todas as reuniões desde a ${first('table').meeting}. ${ref} premissas são ditas por referência ("nesse patamar") e estão listadas abaixo.

## Divergências entre português e inglês

O português prevalece e é o que está nos dados. O cenário é sempre o do português: o nome em inglês varia e não é comparado.

| Reunião | Difere | Português | Inglês |
|---|---|---|---|
${D.differences.map(d => { const f = o => o ? `${val(o)}, ${o.scenario_code ?? 'cenário não comparado'}, ${when(o)}: “${o.excerpt}”` : 'não tem'; return `| ${d.meeting} | ${d.what} | ${f(d.pt)} | ${f(d.en)} |`; }).join('\n')}

### Observações

Nestas ${D.observations.length} linhas, o valor e o período são iguais, e só o momento difere: o inglês diz que é o fim do ano, e o português não. Vale o português, e \`horizon_point\` fica vazio.

| Reunião | Português | Inglês |
|---|---|---|
${D.observations.map(d => `| ${d.meeting} | ${val(d.pt)}, ${d.pt.scenario_code}, ${when(d.pt)}: “${d.pt.excerpt}” | ${val(d.en)}, ${when(d.en)}: “${d.en.excerpt}” |`).join('\n')}

O trecho em inglês (\`excerpt_en\`) está em ${P.filter(p => p.excerpt_en).length} das ${P.length} linhas. Falta nas divergências${D.waiting.length ? ' e na reunião ' + wide(D.waiting) + ', sem tradução ainda' : ''}.

## Horizontes

Todos os pares de \`horizon_code\` e \`horizon_point\`. Um traço é campo vazio.

| horizon_code | horizon_point | Projeções | Premissas | Linhas |
|---|---|---|---|---|
${[...Map.groupBy(P, p => p.horizon_code + ' ' + (p.horizon_point ?? '–'))].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, l]) => `| ${k.replace(' ', ' | ')} | ${l.filter(p => p.kind === 'projection').length} | ${l.filter(p => p.kind === 'assumption').length} | ${l.length} |`).join('\n')}

## Qualificadores

Dito uma vez para uma lista de valores, o qualificador vale para todos: ${P.filter(p => p.qualifier && !p.excerpt.includes(p.qualifier) && !/em torno da meta/.test(p.excerpt)).length} linhas o recebem assim, sem que o trecho delas traga a palavra.

| Qualificador | Linhas | Reuniões |
|---|---|---|
${[...Map.groupBy(P.filter(p => p.qualifier), p => p.qualifier)].sort((a, b) => b[1].length - a[1].length).map(([k, l]) => `| ${k} | ${l.length} | ${l.length > 20 ? new Set(l.map(p => p.meeting)).size + ' reuniões' : wide(l.map(p => p.meeting))} |`).join('\n')}

## Valores ditos por referência

| Reunião | Valor | Trecho | \`inferred_from\` | Onde o valor está escrito |
|---|---|---|---|---|
${X.rows.filter(r => r.ref).map(({ published: p, ref }) => `| ${p.meeting} | ${val(p)} | “${p.excerpt}” | \`${p.inferred_from}\` | “${ref}” |`).join('\n')}

## Exclusões por motivo

| Motivo | Números | Em frase que fala de projeção, cenário ou premissa |
|---|---|---|
${Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} | ${X.excluded.filter(e => e.reason === k && MENTION.test(e.context)).length} |`).join('\n')}
| **total** | **${X.excluded.length}** | **${X.excluded.filter(e => MENTION.test(e.context)).length}** |

### Expectativas do Focus deixadas de fora, por reunião

${Object.entries(count(focus, e => e.meeting)).map(([n, k]) => `${n}: ${k}`).join(' · ')}

Total: ${focus.length} números, em ${new Set(focus.map(e => e.meeting)).size} reuniões.

## Casos difíceis

${[...kinds].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, l]) => `- **${k.charAt(0).toUpperCase() + k.slice(1)}** (reuniões ${wide(l.map(x => x.n))}). Exemplo: “${l[0].what}”`).join('\n')}

## Horizonte relevante

Marcado em ${Object.keys(X.relevant).length} reuniões (${wide(Object.keys(X.relevant))}), em que o comunicado diz qual é. Em outras ${new Set(includes.map(s => s.meeting).filter(n => !X.relevant[n])).size}, ele só diz o que o horizonte relevante "inclui": nelas, o campo fica vazio.

## Valores por reunião

| Reunião | Data | Tabela | Texto | Nota | Total | Excluídos | Divergências |
|---|---|---|---|---|---|---|---|
${meetings.map(r => { const l = P.filter(p => p.meeting === r.meeting), c = o => l.filter(p => p.source === o).length; return `| ${r.meeting} | ${dmy(r.date)} | ${ORIGINS.map(c).join(' | ')} | ${l.length} | ${X.excluded.filter(e => e.meeting === r.meeting).length} | ${D.differences.filter(d => d.meeting === r.meeting).length} |`; }).join('\n')}
`;
fs.writeFileSync('docs/auditorias/projecoes-extracao-2026-12.md', report);
console.log(`${P.length} values (${ORIGINS.map(o => `${o} ${by[o].length}`).join(', ')}); ${same} agree with the English (${D.observations.length} with another moment of the period), ${D.differences.length} differ; ${numbers} numbers in the text (+ ${bare} years, dates and names), ${X.excluded.length} excluded; ${cells} table cells checked against raw/`);
if (problems.length) { console.error(problems.length + ' problem(s):\n  ' + problems.join('\n  ')); process.exit(1); }
