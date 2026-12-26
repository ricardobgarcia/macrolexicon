// The projections and assumptions as the official English translation gives them, for tools/projections-audit.mjs to compare
// with the Portuguese. It has rules of its own and never reads the Portuguese text or its result: a mistake in one of the two
// extractions shows up as a difference. The only thing they share is the table of codes, data/projections-codes.json.
import { indicatorCode, horizonCode, scenariosIn } from '../projections.mjs';
const PCT = String.raw`-?\d+(?:\.\d+)?%(?: p\.a\.)?`, FX = String.raw`(?:R\$\/US\$ ?\d\.\d+|R\$ ?\d\.\d+ ?\/US\$|USD\/BRL ?\d\.\d+)`, VAL = `(?:${PCT}|${FX})`;
const YEAR = String.raw`20\d\d`, WHEN = String.raw`(?:the )?(?:(?:first|second|third|fourth) quarter of |year )?${YEAR}`, AND = '(?:, and | and |, )';
const NUMBER = new RegExp(String.raw`${FX}|USD ?\d+(?:\.\d+)?|${PCT}|\d+(?:\.\d+)? percent(?:age points?)?|(?:one|two) (?:percentage points?|percent)|\d+(?:\.\d+)? p\.p\.|\d+\.\d+`, 'g');
const num = s => Number(s.match(/-?\d+(?:\.\d+)?/)[0]);
const strip = s => s.replace(/^the /, '').replace(/^year /, '');

function sentence(t, ctx) {
  const rows = [], left = [], used = [], names = scenariosIn(t, 'en');
  const free = (a, b) => !used.some(([x, y]) => a < y && b > x);
  let now = names.length ? names[names.length - 1].codes : ctx.last;
  if (/In both scenarios/.test(t)) now = [...new Set([...ctx.before, ...ctx.last])];
  if (names.length) { ctx.before = ctx.last; ctx.last = now; }
  const yearBefore = p => (t.slice(0, p).match(/20\d\d/g) ?? [ctx.year]).at(-1);
  const push = (tipo, ind, when, s, unit, a, b, p, { end = false, codes = now, again = null } = {}) => {
    for (const c of codes.length ? codes : [null]) rows.push({ tipo, cenario_codigo: c, indicador_codigo: indicatorCode(ind, 'en'), horizonte: when, horizonte_codigo: horizonCode(when, { lang: 'en', meeting: ctx.meeting, year: yearBefore(a), end }), valor: again ?? num(s), unidade: unit, trecho: t.slice(a, b) });
    if (again === null) used.push([p, p + s.length]);
  };
  const market = /Focus survey/.test(t) && /[Ee]xpectations/.test(t) || (ctx.market && !names.length && !/Copom's|Copom’s/.test(t));
  if (!market) {
    let m;
    const constant = new RegExp(String.raw`(constant) (interest|exchange) rate,? at (${VAL})`, 'g'); while ((m = constant.exec(t))) push('premissa', m[2] + ' rate', m[1], m[3], m[2] === 'interest' ? '% a.a.' : 'R$/US$', m.index, constant.lastIndex, constant.lastIndex - m[3].length);
    const start = new RegExp(String.raw`exchange rate (start(?:s|ing) at) (${FX})`, 'g'); while ((m = start.exec(t))) push('premissa', 'exchange rate', m[1], m[2], 'R$/US$', m.index, start.lastIndex, start.lastIndex - m[2].length);
    if (/\boil\b/.test(t)) {
      if ((m = /ending (the year) at (USD ?\d+)\/barrel/.exec(t))) push('premissa', 'oil price', m[1], m[2], 'US$/barril', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[2]), { end: true });
      if ((m = /(then) start increasing (\d+%) per year(?: (onwards)| in (January 20\d\d))?/.exec(t))) push('premissa', 'oil price', m[4] ?? m[3] ?? m[1], m[2], '% ao ano', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[2]));
      if ((m = /(after that), a (\d+%) change per year/.exec(t))) push('premissa', 'oil price', m[1], m[2], '% ao ano', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[2]));
      if ((m = /oil prices rise about (\d+%) by the (end of 20\d\d)/.exec(t))) push('premissa', 'oil price', m[2], m[1], '%', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[1]));
    }
    if (/assumes[^.]* path/.test(t)) {
      // Each alternative is one step of a path; the text is read in order and `value` is the level the next "that level" means.
      const steps = [
        [new RegExp(String.raw`^(?:both )?(${YEAR}) and (${YEAR}) at (${VAL}) and (${VAL}), respectively`), g => [[g[1], g[3], true], [g[2], g[4], true]]],
        [new RegExp(String.raw`^(?:both )?(${YEAR}) and (${YEAR}) at (${VAL})`), g => [[g[1], g[3], true], [g[2], g[3], true]]],
        [new RegExp(String.raw`^(${YEAR}|that year|the year) at (${VAL})`), g => [[g[1], g[2], true]]],
        [new RegExp(String.raw`^(${YEAR}) at that same level`), g => [[g[1], null, true]]],
        [new RegExp(String.raw`^(${VAL}) (?:over the course of|during the course of|during|in|by) (${YEAR})`), g => [[g[2], g[1], false]]],
        [new RegExp(String.raw`^(${VAL}) (?:in|at|by) (?:the )?(early ${YEAR}|beginning of ${YEAR}|first half of ${YEAR}|end of the year)`), g => [[g[2], g[1], g[2] === 'end of the year']]],
        [new RegExp(String.raw`^at (?:that|this) level (?:until the (end of ${YEAR})|during (${YEAR}))`), g => [[g[1] ?? g[2], null, false]]]
      ];
      let value = null, unit = null, ind = null;
      for (let p = 0; p < t.length;) {
        if (p && /[\w.$]/.test(t[p - 1])) { p++; continue; }
        const rest = t.slice(p), s = steps.map(([re, f]) => { const g = re.exec(rest); return g && [g[0], f(g)]; }).find(Boolean);
        if (!s) { p++; continue; }
        for (const [when, v, end] of s[1]) {
          if (v) { value = num(v); [ind, unit] = /\$|USD/.test(v) ? ['exchange rate', 'R$/US$'] : ['interest rate', '% a.a.']; }
          push('premissa', ind, when, v ?? '', unit, p, p + s[0].length, v ? t.indexOf(v, p) : 0, { end, again: v ? null : value });
        }
        p += s[0].length;
      }
    }
    if (/project|[Ff]orecast|shows inflation/.test(t)) {
      const ind = /administered prices/.test(t) ? 'administered prices' : 'inflation';
      const vals = [...t.matchAll(new RegExp(PCT, 'g'))].filter(x => free(x.index, x.index + x[0].length) && !/p\.a\./.test(x[0]) && !/above the $/.test(t.slice(0, x.index)));
      let whens = [...t.matchAll(new RegExp(WHEN, 'g'))].map(x => ({ s: strip(x[0]), a: x.index, b: x.index + x[0].length })).filter(x => !/January $/.test(t.slice(0, x.a)));
      const six = /six-quarter-ahead horizon(, which refers to the )?/.exec(t);
      if (six) whens = six[1] ? whens.slice(0, 1) : [{ s: 'six-quarter-ahead horizon', a: six.index, b: six.index + 25 }];
      const go = (v, w, codes) => push('projecao', ind, w.s, v[0], '%', Math.min(v.index, w.a), Math.max(v.index + v[0].length, w.b), v.index, codes ? { codes } : {});
      const each = names.flatMap(n => n.codes), n = vals.length;
      if (n && /respectively/.test(t) && whens.length === n) vals.forEach((v, i) => go(v, whens[i]));
      else if (n && whens.length === 1 && each.length === n && n > 1) vals.forEach((v, i) => go(v, whens[0], [each[i]]));
      else if (n === 1) whens.forEach(w => go(vals[0], w));
      else if (n) {
        // "3.4% for 2019": the years between this value and the next. Otherwise, the year said before each value.
        const after = vals.map((v, i) => whens.filter(w => w.a > v.index && w.a < (vals[i + 1]?.index ?? Infinity) && /^[^%]*(?:for|in) (?:both )?(?:20\d\d and )?$/.test(t.slice(v.index + v[0].length, w.a))));
        const before = vals.map((v, i) => whens.filter(w => w.a < v.index && w.a > (vals[i - 1]?.index ?? -1)));
        const by = after.every(x => x.length) && !before[0].length ? after : before.every(x => x.length) ? before : after;
        vals.forEach((v, i) => by[i].forEach(w => go(v, w)));
      }
    }
  }
  for (const x of t.matchAll(NUMBER)) if (free(x.index, x.index + x[0].length)) {
    const b = t.slice(0, x.index);
    const known = market ? 'Focus' : /target[^%]{0,60}$/.test(b) || /^ (?:inflation )?target/.test(t.slice(x.index + x[0].length)) ? 'target' : /Selic rate|policy rate|interest rate/.test(t) && !/^\d+(?:\.\d+)?%$/.test(x[0]) ? 'decision' : /Selic rate|policy rate|basic interest rate/.test(t) ? 'decision' : /inflation for 20\d\d ended at $/.test(b) ? 'observed' : null;
    if (!known) left.push({ text: x[0], context: t });
  }
  ctx.market = market;
  return { rows, left };
}

export function extractEnglish({ meetings, sentences, annexes }) {
  const rows = [], left = [];
  for (const r of meetings) {
    if (r.text_en_status !== 'available') continue;
    const ctx = { meeting: r.meeting, year: r.date.slice(0, 4), last: [], before: [], market: false }; let paragraph = null;
    const read = (text, origem, id) => { for (const t of text.split(/(?<=[a-z%)\d*;]\.)\s+(?=[A-Z])/)) { const x = sentence(t, ctx); for (const o of x.rows) rows.push({ reuniao: r.meeting, origem, id, ...o }); for (const o of x.left) left.push({ reuniao: r.meeting, id, ...o }); } };
    for (const s of sentences) if (s.meeting === r.meeting) { if (s.paragraph !== paragraph) ctx.market = false; paragraph = s.paragraph; read(s.text_en, 'texto', s.id); }
    for (const x of annexes) if (x.meeting === r.meeting && x.text_en != null) {
      ctx.market = false;
      if (x.type === 'table') {
        const code = scenariosIn(x.caption_en.join(' '), 'en')[0].codes[0], unit = /\(%\)/.test(x.caption_en.join(' ')) ? '%' : null, [head, ...body] = x.rows_en;
        for (const [name, ...cells] of body) cells.forEach((c, j) => rows.push({ reuniao: r.meeting, origem: 'tabela', id: x.id, tipo: 'projecao', cenario_codigo: code, indicador_codigo: indicatorCode(name, 'en'), horizonte: head[j + 1], horizonte_codigo: horizonCode(head[j + 1], { lang: 'en', meeting: r.meeting }), valor: num(c), unidade: unit, trecho: c }));
      } else if (x.type === 'note') { const keep = [ctx.last, ctx.before]; if (!scenariosIn(x.text_en, 'en').length) ctx.last = []; read(x.text_en, 'nota', x.id); if (!ctx.last.length) [ctx.last, ctx.before] = keep; }
    }
  }
  return { rows, left };
}

// Portuguese against English, one meeting and one origin at a time. Two values agree when scenario, indicator, horizon and
// value are the same. What does not agree is paired by what differs, from the smallest difference to the largest.
export function compareLanguages(pt, en) {
  const out = [], base = h => h?.replace(/-(?:fim|inicio)$/, '') ?? null;
  const same = { indicador: (a, b) => a.indicador_codigo === b.indicador_codigo && a.tipo === b.tipo, cenario: (a, b) => a.cenario_codigo === b.cenario_codigo, horizonte: (a, b) => a.horizonte_codigo === b.horizonte_codigo, ano: (a, b) => base(a.horizonte_codigo) === base(b.horizonte_codigo), valor: (a, b) => a.valor === b.valor && a.unidade === b.unidade };
  const passes = [[null, ['indicador', 'cenario', 'horizonte', 'valor']], ['momento do ano', ['indicador', 'cenario', 'ano', 'valor']], ['cenario', ['indicador', 'horizonte', 'valor']], ['cenario e momento do ano', ['indicador', 'ano', 'valor']], ['valor', ['indicador', 'cenario', 'horizonte']], ['valor', ['indicador', 'cenario', 'ano']], ['horizonte', ['indicador', 'cenario', 'valor']]];
  const key = r => r.reuniao + ' ' + r.origem, group = l => { const m = new Map(); for (const r of l) { if (!m.has(key(r))) m.set(key(r), []); m.get(key(r)).push(r); } return m; };
  const P = group(pt), E = group(en); let agree = 0;
  for (const k of new Set([...P.keys(), ...E.keys()])) {
    let a = P.get(k) ?? [], b = [...(E.get(k) ?? [])];
    for (const [name, fields] of passes) a = a.filter(x => { const i = b.findIndex(y => fields.every(f => same[f](x, y)) && (name === null || x.id === y.id)); if (i < 0) return true; const [y] = b.splice(i, 1); if (name) out.push({ reuniao: x.reuniao, origem: x.origem, difere: name, pt: x, en: y }); else agree++; return false; });
    for (const x of a) out.push({ reuniao: x.reuniao, origem: x.origem, difere: 'só em português', pt: x, en: null });
    for (const y of b) out.push({ reuniao: y.reuniao, origem: y.origem, difere: 'só em inglês', pt: null, en: y });
  }
  return { agree, differences: out.sort((a, b) => a.reuniao - b.reuniao) };
}
