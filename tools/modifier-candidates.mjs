// Words that stand next to each tracked expression in the Portuguese statements, counted by statement.
// Needs site/v1/ (node build.mjs). Usage: node tools/modifier-candidates.mjs
// Writes docs/relatorios/moduladores-candidatos-<month of the latest meeting>.md and .csv, in Portuguese.
// The sentences, the entries and the window (up to 4 words before and 5 after, cut at punctuation and connectives) are
// those of the site: the occurrences come from timeline() in site/timeline.js, and nothing is searched again here.
// It counts words. It does not sort them by meaning, and it does not tell a modifier from any other word.
import fs from 'node:fs';
await import(new URL('../site/timeline.js', import.meta.url));
const { TERMS, timeline, blocks, dice } = globalThis.Timeline;
const load = f => JSON.parse(fs.readFileSync('site/v1/' + f + '.json', 'utf8')), meetings = load('meetings'), sentences = load('sentences');
const MIN = 3, set = s => new Set(s.split(/\s+/).filter(Boolean));
// Words left out: articles, prepositions, conjunctions, their contractions, and the pronouns that only point or link.
// Kept on purpose, although some grammars put them here: não, nem, sem, mais, menos, ainda, já, todo, algum, nenhum, muito.
const SKIP = {
  pt: set(`o a os as um uma uns umas
    de do da dos das em no na nos nas num numa por pelo pela pelos pelas para com ao aos à às até desde sobre sob entre após ante contra perante segundo conforme durante
    e ou e/ou mas porém que se como quando enquanto quanto porque pois embora caso onde
    dele dela deles delas neste nesta nestes nestas nesse nessa nesses nessas deste desta destes destas desse dessa desses dessas nisso disso daquele daquela
    este esta estes estas esse essa esses essas isto isso aquele aquela aqueles aquelas tal tais seu sua seus suas cujo cuja cujos cujas qual quais lhe lhes ele ela eles elas`),
  en: set(`the a an of in on for to from by with at into about over among as until since toward towards amid between under than
    and or and/or but that which when how because while whether if its their this these those it they`)
};
// The words of a stretch of the window, in lower case and with their accents, without the quotes and dashes around them.
// Pieces with no letter (numbers, a lone dash) are not words.
const words = (s, lang) => s.split(' ').map(w => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(w => /\p{L}/u.test(w) && !SKIP[lang].has(w));
// Grouping by form alone: plural and gender endings. Two words are together only if their endings reduce to the same form.
// INVARIABLE: words whose final s is not a plural.
const INVARIABLE = set('mais menos dois demais apenas antes depois através'), PLURAL = [[/(?:ões|ães|ãos)$/, 'ão'], [/áveis$/, 'ável'], [/íveis$/, 'ível'], [/ais$/, 'al'], [/éis$/, 'el'], [/ns$/, 'm'], [/(?<=[rz])es$/, ''], [/íses$/, 'ís'], [/s$/, '']];
const key = w => { if (INVARIABLE.has(w)) return w; const [re, to] = PLURAL.find(([re]) => re.test(w)) ?? [/$/, '']; return w.replace(re, to).replace(/a$/, 'o'); };
const POSITION = { before: 'antes', after: 'depois' };

const at = new Map(meetings.map((m, i) => [m.meeting, i])), MON = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
const when = i => `${MON[meetings[i].date.slice(5, 7) - 1]} ${meetings[i].date.slice(0, 4)} (${meetings[i].meeting})`;
const joined = o => [o.before, o.match, o.after].filter(Boolean).join(' ');
const groupsSeen = new Map(), skipped = new Map(), report = [];
for (const t of TERMS) {
  const pt = timeline(meetings, sentences, t, 'pt').points, en = timeline(meetings, sentences, t, 'en').points, rows = new Map();
  pt.forEach((p, i) => {
    for (const o of p.occurrences) for (const side of ['before', 'after']) {
      for (const w of o[side].toLowerCase().split(' ')) if (SKIP.pt.has(w)) skipped.set(w, (skipped.get(w) ?? 0) + 1);
      for (const w of words(o[side], 'pt')) {
        const k = side + ' ' + key(w);
        if (!rows.has(k)) rows.set(k, { term: t, side, key: key(w), forms: new Map(), on: new Set(), ex: new Map(), sentences: new Set() });
        const r = rows.get(k); r.on.add(i); r.sentences.add(o.sentence_id); r.forms.set(w, (r.forms.get(w) ?? 0) + 1); if (!r.ex.has(i)) r.ex.set(i, joined(o));
        if (!groupsSeen.has(key(w))) groupsSeen.set(key(w), new Set()); groupsSeen.get(key(w)).add(w);
      }
    }
  });
  // English, for comparison only: the words in the English window of the same sentences.
  const english = new Map();
  for (const p of en) for (const o of p.occurrences) for (const w of words(o.before + ' ' + o.after, 'en')) { if (!english.has(w)) english.set(w, new Set()); english.get(w).add(o.sentence_id); }
  const list = [...rows.values()].map(r => {
    const on = [...r.on].sort((a, b) => a - b), ends = [...new Set([on[0], on.at(-1)])];
    // Two examples from different statements: the first one and the last with another wording (or just the last).
    const second = on.filter(i => r.ex.get(i).toLowerCase() !== r.ex.get(on[0]).toLowerCase()).at(-1) ?? ends[1];
    const near = [...english].map(([w, ids]) => { const both = [...ids].filter(id => r.sentences.has(id)); return { w, d: dice([...r.sentences], [...ids]), n: new Set(both.map(id => id.split('-')[0])).size }; })
      .filter(x => x.n).sort((a, b) => b.d - a.d || b.n - a.n || (a.w < b.w ? -1 : 1)).slice(0, 3);
    // Entries and exits, with the blocks of the site: an exit has the date of the first statement without the word.
    const runs = blocks(meetings.map(() => ({ state: 'same' })), i => r.on.has(i)).filter(b => b.type === 'on').map(b => {
      const next = b.b + 1;
      return { ...b, start: b.a === 0 ? 'series' : pt[b.a - 1].occurrences.length ? 'next_to' : 'with_term', end: next === meetings.length ? null : pt[next].occurrences.length ? 'alone' : 'with_term', next };
    });
    return { ...r, on, n: on.length, label: [...r.forms].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(x => x[0]).join('/'), examples: [on[0], second].filter(i => i != null).map(i => `${r.ex.get(i)} (${meetings[i].meeting})`), near, runs };
  }).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, 'pt') || (a.side < b.side ? 1 : -1));
  const total = pt.filter(p => p.occurrences.length).length;
  // Words that reach the minimum only when the two positions are added.
  const both = [...new Set(list.map(r => r.key))].map(k => list.filter(r => r.key === k)).filter(rs => rs.length === 2 && rs.every(r => r.n < MIN) && new Set(rs.flatMap(r => r.on)).size >= MIN);
  report.push({ t, total, list, candidates: list.filter(r => r.n >= MIN), both });
}

const q = v => /[",\n]/.test(v = String(v)) ? '"' + v.replace(/"/g, '""') + '"' : v;
const csv = [['expressão', 'modificador', 'posição', 'n_comunicados', 'primeira_reuniao', 'ultima_reuniao', 'exemplos'],
  ...report.flatMap(({ t, list }) => list.map(r => [t.pt.name, r.label, POSITION[r.side], r.n, meetings[r.on[0]].meeting, meetings[r.on.at(-1)].meeting, r.examples.join(' | ')]))].map(l => l.map(q).join(',')).join('\n') + '\n';

const cell = s => s.replace(/\|/g, '\\|'), one = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const history = r => r.runs.map((b, k) => {
  const n = b.b - b.a + 1, start = b.start === 'series' ? 'já estava em' : k ? 'voltou em' : 'entrou em';
  return `${start} ${when(b.a)}${b.start === 'with_term' ? '\\*' : ''}, ${b.end ? `saiu em ${when(b.next)}${b.end === 'with_term' ? '\\*' : ''}` : 'está no mais recente'} · ${n}`;
}).join('; ');
const grouped = [...groupsSeen.values()].filter(s => s.size > 1).map(s => [...s].sort((a, b) => a.localeCompare(b, 'pt')).join('/')).sort((a, b) => a.localeCompare(b, 'pt'));
const nCand = report.reduce((n, r) => n + r.candidates.length, 0), nAll = report.reduce((n, r) => n + r.list.length, 0), last = meetings.length - 1, name = `moduladores-candidatos-${meetings[last].date.slice(0, 7)}`;
const md = `# Candidatos a moduladores das expressões acompanhadas

Gerado por \`node tools/modifier-candidates.mjs\`, na raiz do repositório, depois de \`node build.mjs\`. O comando reescreve este arquivo e o \`${name}.csv\`; não edite os dois à mão.

Base: ${meetings.length} comunicados, de ${when(0)} a ${when(last)}, em português. São ${report.length} expressões e ${nAll} linhas (palavra e posição), das quais **${nCand} são candidatas**. Este relatório conta e data palavras: não diz o que elas significam.

## Método

- **Fonte e janela:** os mesmos textos, frases e janelas das formulações do site: até 4 palavras antes e 5 depois da expressão, sem cruzar pontuação, com os mesmos cortes em conectivos. O script usa as ocorrências que \`timeline()\`, em \`site/timeline.js\`, já devolve.
- **Palavras contadas:** todas as da janela, em minúsculas, menos artigos, preposições, conjunções, contrações e pronomes demonstrativos, possessivos, pessoais e relativos. Advérbios, adjetivos, negações ("não", "sem") e quantificadores ficam. **Substantivos e verbos também ficam:** separá-los exigiria classificar as palavras. Números não contam.
- **Contagem:** em quantos comunicados a palavra aparece na janela, naquela posição. Duas vezes no mesmo comunicado contam uma.
- **Candidato:** palavra em pelo menos ${MIN} comunicados na mesma posição. As demais estão só no CSV, que traz todas (as candidatas são as linhas com \`n_comunicados\` de ${MIN} ou mais).
- **Agrupamento só pela forma:** plural e gênero do mesmo final de palavra ("maior/maiores", "elevado/elevados"). Os finais são reduzidos por regra: -ões, -ães e -ãos a -ão; -ais a -al; -áveis a -ável; -íveis a -ível; -éis a -el; -ns a -m; -res e -zes sem o -es; -s sem o -s; e -a a -o. Os acentos contam ("tem" e "têm" ficam separadas), e flexões de verbo não são reunidas.
- **Entradas e saídas:** como no site, a saída tem a data do primeiro comunicado sem a palavra ao lado da expressão. O asterisco (\\*) indica que a própria expressão entrou ou saiu naquele comunicado. O número depois do ponto é o de comunicados seguidos.
- **Inglês, só para comparação:** até três palavras da janela em inglês que mais coincidem com a linha, nas mesmas frases (coeficiente de Dice sobre as frases), com o número de comunicados em comum. Não é tradução palavra a palavra e não decide nada.

## Resumo

| Expressão | Comunicados com a expressão | Palavras na janela | Candidatas |
|---|---:|---:|---:|
${report.map(r => `| [${r.t.pt.name}](#${r.t.pt.name.replace(/ /g, '-')}) | ${r.total} | ${r.list.length} | ${r.candidates.length} |`).join('\n')}

${report.map(({ t, total, list, candidates, both }) => `## ${t.pt.name}

Em ${one(total, 'comunicado', 'comunicados')}. ${one(candidates.length, 'candidata', 'candidatas')}; ${one(list.length - candidates.length, 'outra linha aparece', 'outras linhas aparecem')} em menos de ${MIN} comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
${candidates.map(r => `| **${r.label}** | ${POSITION[r.side]} | ${r.n} | ${when(r.on[0])} | ${when(r.on.at(-1))} | ${cell(r.examples.join('; '))} | ${r.near.map(x => `${x.w} (${x.n})`).join(', ') || '—'} |`).join('\n')}

Entradas e saídas ao lado da expressão:

${candidates.map(r => `- **${r.label}** (${POSITION[r.side]}): ${history(r)}`).join('\n')}
${both.length ? `\nSó chegam a ${MIN} comunicados somando as duas posições: ${both.map(rs => `${rs[0].label} (${new Set(rs.flatMap(r => r.on)).size})`).join(', ')}. Não foram marcadas.\n` : ''}`).join('\n')}
## Palavras agrupadas

Todas as formas reunidas pela regra de plural e gênero, para conferência: ${grouped.join(', ')}.

## Palavras ignoradas

As que apareceram nas janelas e não foram contadas, com o número de vezes: ${[...skipped].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt')).map(([w, n]) => `${w} (${n})`).join(', ')}.

## Limites

- **Não separa modificadores de outras palavras.** Substantivos e verbos vizinhos ("expectativas", "segue") aparecem como candidatos pelo mesmo critério de contagem. A escolha do que é modificador fica para a leitura humana.
- **Proximidade não é ligação gramatical.** Uma palavra da janela pode modificar outra palavra, e não a expressão. Em "política monetária contracionista até que se consolide não" (256), o "não" pertence ao trecho seguinte.
- **Só vê a janela.** Um modificador a mais de 4 palavras antes ou 5 depois, do outro lado de uma vírgula ou depois de um corte em conectivo não entra. Em "No cenário externo, o ambiente segue menos favorável" (244), "menos favorável" fica de fora. Em "ambiente externo segue volátil e mostra-se menos" (259), a janela acaba no "menos".
- **A janela do site também corta palavras no começo.** Antes da expressão, ela retira artigos, preposições e "particular", se for a primeira palavra. "Particular" só conta quando há outra palavra antes, como em "exige particular cautela" (272).
- **Conta palavras isoladas.** "Menos adverso" (223) vira duas linhas, "menos" e "adverso", sem ligação entre elas. "Por período bastante prolongado" (271) vira "período", "bastante" e "prolongado".
- **Uma saída pode ser só mudança de ordem.** Se a palavra passa de antes para depois da expressão, a linha de uma posição registra a saída e a outra, a entrada. O mesmo vale para uma palavra que continua na frase, mas fora da janela.
- **Só a forma agrupa.** Sinônimos, palavras da mesma família ("incerto" e "incerteza") e flexões de verbo contam separadamente. A regra de final de palavra pode juntar formas que não são a mesma palavra; a lista acima mostra todas.
- **Texto repetido pesa.** Uma frase mantida por muitos comunicados sobe na contagem, mesmo tendo sido escrita uma vez.
- **O inglês é coincidência de frase**, não equivalência. Nos parágrafos que os dois idiomas dividem de modo diferente, a frase comparada é o parágrafo inteiro.
- **Expressões que reúnem variações** ("ambiente externo", "cenário externo", "cenário global") somam os vizinhos de todas elas.
`;
fs.mkdirSync('docs/relatorios', { recursive: true });
fs.writeFileSync(`docs/relatorios/${name}.md`, md.replace(/\n{3,}/g, '\n\n')); fs.writeFileSync(`docs/relatorios/${name}.csv`, csv);
console.log(`${nAll} rows, ${nCand} candidates in ${report.length} expressions: docs/relatorios/${name}.md and .csv`);
