// The Copom's own projections and the numeric assumptions of its scenarios, taken from the Portuguese statements: tables and
// notes (annexes) and sentences. Called by build.mjs, which publishes the rows as /v1/projections. The rules are explained in
// docs/auditorias/projecoes-regras.md; the codes are in data/projections-codes.json. Values are copied, never calculated.
// Every number with a unit ends up in a row or in `excluded`, with the reason. One that fits no rule goes to `unresolved`:
// the build warns, and tools/projections-audit.mjs stops. The same goes for a value with a qualifier not in the list (`strange`).
import fs from 'node:fs';
const { SENTENCE } = globalThis.Timeline;
export const CODES = JSON.parse(fs.readFileSync(new URL('data/projections-codes.json', import.meta.url), 'utf8'));

const V = String.raw`-?\d+(?:,\d+)?\s?%(?: a\.a\.)?`, FX = String.raw`(?:R\$\/US\$ ?\d,\d+|R\$ ?\d,\d+ ?\/US\$|USD\/BRL ?\d,\d+)`, VF = `(?:${V}|${FX})`;
const Y = String.raw`20\d\d`, YS = `${Y}(?:(?:, | e | quanto )${Y})*`, Q = String.raw`(?:(?:primeiro|segundo|terceiro|quarto) trimestre de |ano de )?` + Y;
// Every number with a unit, and any other number with decimals.
// Spelled numbers count too ("dois por cento"). Only the first three have a value, because only they are in a rule; any other
// one is found here so that it ends up in `unresolved`, and not unseen.
const SPELLED = '(?:zero|uma?|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|vinte|trinta|quarenta|cinquenta|cem|meio|quartos?|décimos?|centésimos?)';
const NUMBER = new RegExp(String.raw`${FX}|US\$ ?\d+(?:,\d+)?|${V}|(?:\d+(?:,\d+)?|(?<![\p{L}])${SPELLED}(?:(?: e | vírgula | )${SPELLED})*) (?:de )?(?:pontos?(?: percentua(?:l|is)|(?= de inflação)|-base| base)?|p\.p\.|por cento)(?![\p{L}])|(?<![\p{L}])(?:décimos?|centésimos?)(?![\p{L}])|\d+,\d+`, 'giu');
const WORDS = { um: 1, dois: 2, três: 3 };
export const number = s => { const w = s.match(/^(um|dois|três) /); return w ? WORDS[w[1]] : Number(s.replace(/R\$\/US\$|\/US\$|USD\/BRL|US\$|R\$|%|a\.a\./g, '').trim().replace(',', '.')); };

// The number comes right after the target: "meta para a inflação, de 4,5%", but not "acima da meta, situando-se em 5,5%".
const TARGET = /meta(?![^%]*situa)[^%]{0,70}$/;
const hit = (list, s, lang) => list.find(x => x[lang].some(p => new RegExp(p, 'i').test(s)));
export const indicatorCode = (s, lang = 'pt') => hit(CODES.indicators, s, lang)?.code ?? null;
// The period and, only when the words say so, the moment of it (start, from, end). year: the one a horizon without a date stands
// for ("neste ano"). end: a verb such as "encerra" governs the year.
export function horizonCode(s, { lang = 'pt', meeting, year, end = false } = {}) {
  const x = CODES.exceptions.find(e => e.meeting === meeting && e[lang === 'pt' ? 'horizon' : 'horizon_en'] === s); if (x) return { code: x.code, point: null };
  let code = null, point = null;
  if (CODES.relative_year[lang].some(p => new RegExp(p, 'i').test(s))) code = String(year);
  else for (const h of CODES.horizons) for (const p of h[lang]) { const m = s.match(new RegExp(p, 'i')); if (m && !code) { code = h.code.replace('$1', m[1]); point = h.point ?? null; } }
  return { code, point: point ?? (end && /^\d{4}$/.test(code) ? 'end' : null) };
}
export const saysEnd = (before, lang = 'pt') => new RegExp(`(?<!\\p{L})(?:${CODES.points.end['verbs_' + lang].join('|')})`, 'iu').test(before);
// The words that qualify a value: the last ones between the start of the excerpt and the value, with the contraction undone
// ("em torno da meta de 4,5%" gives "em torno de").
const Q_WORDS = CODES.qualifiers.pt.join('|');
const qualifierIn = s => [...s.matchAll(new RegExp(`(?<!\\p{L})(?:${Q_WORDS})(?!\\p{L})`, 'giu'))].at(-1)?.[0].replace(/ d[ao]s?$/i, ' de') ?? null;
// "em torno de 3,3% para 2017, 4,3% para 2018 e 4,2% para 2019": said once, it is about every value of the list. Between one
// value and the next there can only be a horizon and the words of `between`; anything else (a verb, a semicolon) ends it.
const LIST = new RegExp(`^(?:${Q}|${CODES.qualifiers.between.join('|')}|\\s)*$`, 'u');
function carryQualifier(rows, t) {
  const values = [...Map.groupBy(rows.filter(r => !r.ref), r => r.at[0])].sort((a, b) => a[0] - b[0]).map(([, l]) => l);
  values.forEach((l, i) => { const p = values[i - 1]?.[0]; if (p?.qualifier && !l[0].qualifier && l[0].kind === p.kind && LIST.test(t.slice(p.at[1], l[0].at[0]))) for (const r of l) r.qualifier = p.qualifier; });
}
// What stands next to a value and is neither a known qualifier nor one of the plain words.
function strangeWords(before, after) {
  if (new RegExp(`(?:^|\\P{L})(?:${Q_WORDS}|(?:em torno da )?meta de|${CODES.qualifiers.plain.join('|')}) $`, 'iu').test(before)) return after.match(new RegExp(`^[, ]*(?:${CODES.qualifiers.after.join('|')})(?!\\p{L})`, 'iu'))?.[0].trim() ?? null;
  return before.trim().split(/\s+/).slice(-3).join(' ');
}
// The scenarios a sentence names, in order: the words as written and the codes.
export function scenariosIn(t, lang = 'pt') {
  const all = CODES.scenarios.flatMap(s => s[lang].flatMap(p => [...t.matchAll(new RegExp(p, 'gi'))].map(m => ({ name: m[0], codes: s.codes, at: m.index, to: m.index + m[0].length }))));
  all.sort((a, b) => a.at - b.at || b.to - a.to);
  return all.filter((s, i) => !all.slice(0, i).some(o => o.to > s.at));
}

// One sentence. ctx: { meeting, year, scenarios (named before in the statement), focus (the paragraph is on the Focus survey) }.
function readSentence(t, ctx) {
  const rows = [], excluded = [], unresolved = [], strange = [], used = [], named = scenariosIn(t);
  const taken = (a, b) => used.some(u => a < u[1] && b > u[0]);
  let current = named.length ? [named.at(-1)] : ctx.scenarios.slice(-1);
  if (/ambos os cenários/i.test(t)) current = ctx.scenarios.slice(-2);
  const years = a => [...t.slice(0, a).matchAll(/20\d\d/g)].at(-1)?.[0] ?? ctx.year;
  // a, b: the excerpt. at: where the value is, or the words that stand for it ("nesse patamar"). ref: the excerpt that has the value, when it was written before.
  const add = (kind, indicator, horizon, value, unit, a, b, at, { end = false, scenarios = current, ref = null } = {}) => {
    const before = t.slice(0, a).match(/(?:em torno d[ea]|ao redor de|aproximadamente|cerca de|encerra|termina|terminando) $/); if (before) a -= before[0].length;
    const hz = horizonCode(horizon, { meeting: ctx.meeting, year: /^neste/.test(horizon) ? ctx.year : years(a), end }), odd = ref ? null : strangeWords(t.slice(0, at[0]), t.slice(at[1]));
    if (odd) strange.push({ text: odd, value: t.slice(...at) });
    for (const s of scenarios.length ? scenarios : [null]) for (const code of s?.codes ?? [null])
      rows.push({ kind, scenario_text: s?.name ?? null, scenario_code: code, indicator_text: indicator, indicator_code: indicatorCode(indicator), horizon_text: horizon, horizon_code: hz.code, horizon_point: hz.point, value, unit, qualifier: ref ? null : qualifierIn(t.slice(a, at[0])), excerpt: t.slice(a, b), at, ref });
    if (!ref) used.push(at);
    return t.slice(a, b);
  };
  // On the Focus survey: the sentence says so, or it goes on from one that did ("As projeções para 2019 e 2020 mantiveram-se…",
  // meetings 210 to 212) without naming the Copom or a scenario.
  const focus = /expectativas[^.]*Focus/i.test(t) || (ctx.focus && !named.length && !/do Copom/.test(t));

  if (!focus) {
    // 1. Rates held constant and the exchange rate a scenario starts from.
    for (const [re, indicator, unit] of [[new RegExp(String.raw`((?:taxa de )?juros) (constantes?) a (${V})`, 'g'), 0, '% a.a.'], [new RegExp(String.raw`(taxa de câmbio) (constante) a (${FX})`, 'g'), 0, 'R$/US$'], [new RegExp(String.raw`(taxa de câmbio) (part(?:e|indo) de) (${FX})`, 'g'), 0, 'R$/US$']])
      for (const m of t.matchAll(re)) { const at = m.index + m[0].length - m[3].length; add('assumption', m[1], m[2], number(m[3]), unit, m.index, m.index + m[0].length, [at, at + m[3].length]); }
    // 2. The price of oil.
    if (/petróleo/.test(t) || ctx.oil) {
      const oil = t.match(/preços? do petróleo(?: \(Brent\))?/)?.[0] ?? 'preço do petróleo';
      for (const [re, unit, end] of [[/terminando (o ano) em (US\$ ?\d+)\/barril/g, 'US$/barril', true], [/aumentar (\d+%|dois por cento) ao ano (posteriormente|a partir de janeiro de 20\d\d)/g, '% ao ano', false], [/(\d+%) de variação ao ano (a partir de então)/g, '% ao ano', false], [/subirá cerca de (\d+%) até o (final de 20\d\d)/g, '%', false]])
        for (const m of t.matchAll(re)) { const [v, hz] = end ? [m[2], m[1]] : [m[1], m[2]], at = m.index + m[0].indexOf(v); add('assumption', oil, hz, number(v), unit, m.index, m.index + m[0].length, [at, at + v.length], { end }); }
    }
    // 3. Paths of the Selic rate and of the exchange rate, step by step, from left to right.
    if (/(?:supõe|embute)[^.]*trajetória/.test(t)) {
      const step = new RegExp([
        String.raw`(?<h1>${YS}|o ano) (?:em|a) (?<v1>${VF})`,
        String.raw`(?<h2>${Y}) (?<r2>nesse mesmo patamar)`,
        String.raw`(?<v3>${VF})(?: e (?<w3>${VF}))? ao (?:final de (?<h3>${YS})|(?<g3>final do ano))(?:, respectivamente)?`,
        String.raw`(?<v4>${VF}) (?:(?:em|durante|ao longo de) (?<h4>${YS})|(?<g4>neste ano)|no (?<i4>(?:início|primeiro semestre) de ${Y}))`,
        String.raw`(?<r5>nesse (?:patamar|nível|valor)) (?:até o (?<e5>final de ${Y})|(?:ao longo de|durante) (?<h5>${Y}))`
      ].join('|'), 'g'), last = {};
      for (const m of t.matchAll(step)) {
        const g = m.groups, a = m.index, b = a + m[0].length, hz = (g.h1 ?? g.h2 ?? g.h3 ?? g.g3 ?? g.h4 ?? g.g4 ?? g.i4 ?? g.e5 ?? g.h5).split(/, | e | quanto /), end = !!(g.h3 || g.g3 || ((g.h1 || g.h2) && saysEnd(t.slice(0, a))));
        const words = [g.v1 ?? g.v3 ?? g.v4, g.w3].filter(Boolean);
        if (!words.length) { const r = g.r2 ?? g.r5, p = a + m[0].indexOf(r), k = last.kind; for (const x of hz) add('assumption', k[0], x, last.value, k[1], a, b, [p, p + r.length], { end, ref: last.excerpt }); continue; }
        const at = []; let from = a; for (const w of words) { const p = t.indexOf(w, from); at.push([p, p + w.length]); from = p + w.length; }
        hz.forEach((x, i) => {
          const w = words.length > 1 ? i : 0, k = /\$|USD/.test(words[w]) ? ['taxa de câmbio', 'R$/US$'] : ['trajetória de juros', '% a.a.'];
          last.value = number(words[w]); last.kind = k; last.excerpt = add('assumption', k[0], x, last.value, k[1], a, b, at[w], { end });
        });
      }
    }
    // 4. Projections. A rate "a.a." is the Selic rate, and "meta de 4,5%" is a projection only when the text says the projection is around it.
    const said = t.match(/projeç(?:ão|ões) (?:condicionais )?(?:do Copom )?(?:para a|de) (inflação(?: de preços administrados| acumulada em doze meses)?)/) ?? t.match(/(?:implica|projeta-se) (inflação)/) ?? t.match(/(projeç(?:ão|ões)(?: do Copom)?)/)
      // "Já no cenário de mercado, situam-se em…": the subject is the one of the sentence before.
      ?? (/^Já no cenário [^,]+, situam-se/.test(t) ? ctx.said : null);
    if (said) ctx.said = said;
    const target = a => TARGET.test(t.slice(0, a)) && !/em torno da meta de $/.test(t.slice(0, a));
    const vs = said ? [...t.matchAll(new RegExp(V, 'g'))].filter(m => !/a\.a\./.test(m[0]) && !taken(m.index, m.index + m[0].length) && !target(m.index)).map(m => ({ s: m[0], a: m.index, b: m.index + m[0].length })) : [];
    if (vs.length) {
      let hs = [...t.matchAll(new RegExp(Q, 'g'))].map(m => ({ s: m[0], a: m.index, b: m.index + m[0].length })).filter(x => !named.some(n => x.a >= n.at && x.b <= n.to));
      const ahead = t.match(/horizonte de seis trimestres à frente(, referente ao )?/);
      if (ahead) hs = ahead[1] ? hs.filter(x => x.a === ahead.index + ahead[0].length) : hs.filter(x => vs.some(v => /^ (?:para|em) (?:o )?$/.test(t.slice(v.b, x.a)))).concat({ s: ahead[0], a: ahead.index, b: ahead.index + ahead[0].length }).sort((p, q) => p.a - q.a);
      // The excerpt goes from the value to the horizon. When the pairs depend on the order ("respectivamente") or on the scenario
      // named next to the value, it has the whole list: half of it would say something else.
      const put = (v, h, scenarios) => add('projection', said[1], h.s, number(v.s), '%', Math.min(v.a, h.a), Math.max(v.b, h.b), [v.a, v.b], scenarios ? { scenarios } : {});
      const all = [...vs, ...hs], word = t.indexOf('respectivamente'), whole = (v, h, scenarios) => { const xs = scenarios ? [...all, ...named.map(n => ({ a: n.at, b: n.to }))] : all;
        add('projection', said[1], h.s, number(v.s), '%', Math.min(...xs.map(x => x.a)), Math.max(...xs.map(x => x.b), word < 0 ? 0 : word + 15), [v.a, v.b], scenarios ? { scenarios } : {}); };
      const codes = named.flatMap(n => n.codes.map(c => ({ name: n.name, codes: [c] }))), respectively = /respectivamente/.test(t);
      // The horizons right after a value: "4,0% para 2018 e 2019", "3,1% para o terceiro trimestre de 2024".
      const after = v => { const m = t.slice(v.b).match(new RegExp(String.raw`^ (?:para|em) (?:o )?(${Q}(?: e ${Y}(?!\d))*)`)); return m ? hs.filter(h => h.a >= v.b && h.b <= v.b + m[0].length) : []; };
      if (respectively && vs.length === hs.length) vs.forEach((v, i) => whole(v, hs[i]));
      else if (respectively && hs.length === 1 && codes.length === vs.length) vs.forEach((v, i) => whole(v, hs[0], [codes[i]]));
      else if (!respectively && vs.every(v => after(v).length)) for (const v of vs) { const xs = after(v); for (const h of xs) put(v, { ...h, b: xs.at(-1).b }); }
      else if (!respectively && hs.length === 1 && codes.length === vs.length && vs.length > 1) vs.forEach((v, i) => whole(v, hs[0], [codes[i]]));
      else if (!respectively && vs.length === 1 && hs.length) for (const h of hs) put(vs[0], h);
      else if (!respectively && vs.length === hs.length && vs.every((v, i) => hs[i].a < v.a && (i === 0 || hs[i].a > vs[i - 1].b))) vs.forEach((v, i) => put(v, hs[i]));
    }
  }
  carryQualifier(rows, t);
  // What is left: excluded, with the reason.
  for (const m of t.matchAll(NUMBER)) {
    const a = m.index, b = a + m[0].length, before = t.slice(0, a); if (taken(a, b)) continue;
    const reason = TARGET.test(before) ? 'meta para a inflação' : focus ? 'expectativa Focus'
      : /alternativa de (?:reduzir|elevar|manter) a taxa básica de juros (?:para|em) $/.test(before) ? 'alternativa avaliada para a Selic'
      : /taxa Selic|taxa básica de juros/.test(t) && /a\.a\.|ponto|p\.p\./.test(m[0]) ? 'decisão sobre a Selic'
      : /inflação acumulada no ano passado alcançou $/.test(before) ? 'dado observado' : null;
    (reason ? excluded : unresolved).push({ text: m[0], at: [a, b], reason });
  }
  return { rows, excluded, unresolved, strange, named, focus };
}

// The horizons the statement itself calls the current relevant horizon: "X, atual horizonte relevante" and "X, que reflete o
// horizonte relevante". "que inclui o ano de 2024" does not count: it says what the horizon includes, not what it is.
function relevantHorizons(texts, meeting) {
  const found = new Map(), date = (s, from) => { const c = horizonCode(s, { meeting }).code; if (c && !found.has(c)) found.set(c, from); };
  texts.forEach(({ id, text }, i) => {
    for (const m of text.matchAll(new RegExp(String.raw`(${Q})\*?, (?:atual|que reflete o) horizonte relevante`, 'g'))) date(m[1], id);
    if (/horizonte de seis trimestres à frente, que reflete o horizonte relevante/.test(text)) { const m = texts[i + 1]?.text.match(new RegExp(`^Nesse horizonte, referente ao (${Q})`)); if (m) date(m[1], id); }
  });
  return found;
}

export function buildProjections({ meetings, sentences, annexes, pageUrl }) {
  const rows = [], excluded = [], unresolved = [], strange = [], relevant = {};
  for (const r of meetings) {
    const year = r.date.slice(0, 4), ctx = { meeting: r.meeting, year, scenarios: [], focus: false }, mine = [];
    const own = sentences.filter(s => s.meeting === r.meeting), extra = annexes.filter(x => x.meeting === r.meeting && x.text_pt != null);
    const read = (text, origin, id, offset, base) => {
      const x = readSentence(text, ctx), where = { meeting: r.meeting, source: origin, id };
      for (const n of x.named) if (ctx.scenarios.at(-1)?.name !== n.name) ctx.scenarios.push(n);
      ctx.focus = x.focus;
      for (const o of x.rows) mine.push({ ...o, source: origin, id, at: o.at.map(n => n + offset), sentence: base });
      for (const [list, to] of [[x.excluded, excluded], [x.unresolved, unresolved]]) for (const o of list) to.push({ ...where, ...o, at: o.at.map(n => n + offset), context: text });
      for (const o of x.strange) strange.push({ ...where, ...o, context: text });
    };
    let paragraph = null;
    for (const s of own) { if (s.paragraph !== paragraph) ctx.focus = false; paragraph = s.paragraph; let from = 0; for (const t of s.text_pt.split(SENTENCE)) { const at = s.text_pt.indexOf(t, from); from = at + t.length; read(t, 'text', s.id, at, s.text_pt); } }
    for (const x of extra) {
      ctx.focus = false;
      if (x.type === 'table') {
        // The caption names the scenario; the first row, the horizons; the first column, the indicators.
        const s = scenariosIn(x.caption_pt.join(' '))[0], [head, ...body] = x.rows_pt, unit = x.caption_pt.join(' ').match(/\((%)\)/)?.[1] ?? null;
        body.forEach((cells, i) => cells.slice(1).forEach((c, j) => {
          const hz = horizonCode(head[j + 1], { meeting: r.meeting }), o = { kind: 'projection', scenario_text: s?.name ?? null, scenario_code: s?.codes[0] ?? null, indicator_text: cells[0], indicator_code: indicatorCode(cells[0]), horizon_text: head[j + 1], horizon_code: hz.code, horizon_point: hz.point, value: number(c), unit, qualifier: null, excerpt: c, at: [i + 1, j + 1], source: 'table', id: x.id, sentence: c };
          if (/^-?\d+(,\d+)?$/.test(c)) mine.push(o); else if (/\S/.test(c)) unresolved.push({ meeting: r.meeting, source: 'table', id: x.id, text: c, at: o.at, reason: null, context: cells.join(' | ') });
        }));
        continue;
      }
      if (x.type !== 'note') { for (const m of x.text_pt.matchAll(NUMBER)) unresolved.push({ meeting: r.meeting, source: 'note', id: x.id, text: m[0], at: [m.index, m.index + m[0].length], reason: null, context: x.text_pt }); continue; }
      // "** Valores em torno da média dos preços do petróleo": this note does not say which scenario it is about.
      // For the one of meeting 245, the scenario is an exception of data/projections-codes.json.
      const before = ctx.scenarios, given = CODES.exceptions.filter(e => e.note === x.id).map(e => ({ name: e.scenario_text, codes: [e.scenario_code] })); if (!scenariosIn(x.text_pt).length) ctx.scenarios = given;
      ctx.oil = /petróleo/.test(x.text_pt);
      let from = 0; for (const t of x.text_pt.split(SENTENCE)) { const at = x.text_pt.indexOf(t, from); from = at + t.length; read(t, 'note', x.id, at, x.text_pt); }
      ctx.oil = false; ctx.scenarios = [...before, ...ctx.scenarios.filter(s => !before.includes(s) && !given.includes(s))];
    }
    const now = relevantHorizons([...own.map(s => ({ id: s.id, text: s.text_pt })), ...extra.filter(x => x.type === 'note').map(x => ({ id: x.id, text: x.text_pt }))], r.meeting);
    if (now.size) relevant[r.meeting] = Object.fromEntries(now);
    // excerpt_en is filled by addEnglish (projections-en.mjs).
    for (const o of mine) rows.push({ published: { meeting: r.meeting, date: r.date, source: o.source, scenario_text: o.scenario_text, scenario_code: o.scenario_code, kind: o.kind, indicator_text: o.indicator_text, indicator_code: o.indicator_code, horizon_text: o.horizon_text, horizon_code: o.horizon_code, horizon_point: o.horizon_point,
      relevant_horizon: o.kind === 'projection' && now.has(o.horizon_code) ? true : null, value: o.value, unit: o.unit, qualifier: o.qualifier, inferred_from: o.ref ? o.id : null, excerpt: o.excerpt, excerpt_en: null, sentence_id: o.source === 'text' ? o.id : null, url: `${pageUrl(r.meeting)}#${o.id}`, source_url: r.url_pt }, id: o.id, at: o.at, ref: o.ref ?? null, text: o.sentence });
  }
  return { rows, projections: rows.map(r => r.published), excluded, unresolved, strange, relevant };
}
