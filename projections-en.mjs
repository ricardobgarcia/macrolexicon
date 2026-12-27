// The projections and assumptions as the official English translation gives them. It has rules of its own and never reads the
// Portuguese text or its result: a mistake in one of the two extractions shows up as a difference. The only thing they share is
// the table of codes, data/projections-codes.json. build.mjs uses it for `excerpt_en`, only where both languages agree;
// tools/projections-audit.mjs lists what differs.
// The English names of the scenarios only say how many there are and which value is next to which: they never give a code,
// since the translation is not constant ("baseline scenario" is "cenário de referência" at meeting 200 and "cenário básico" from
// 234 to 243). An English row takes the scenario_code of the Portuguese row it matches.
import { indicatorCode, horizonCode, scenariosIn, saysEnd } from './projections.mjs';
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
  const push = (kind, ind, when, s, unit, a, b, p, { end = false, codes = now, again = null } = {}) => {
    const lead = t.slice(0, a).match(/(?:(?:at )?(?:around|approximately|about)|ends|ending(?: both)?) $/); if (lead) a -= lead[0].length;
    const hz = horizonCode(when, { lang: 'en', meeting: ctx.meeting, year: yearBefore(a), end: end && saysEnd(t.slice(0, b), 'en') });
    for (const _ of codes.length ? codes : [null]) rows.push({ kind, indicator_code: indicatorCode(ind, 'en'), horizon_text: when, horizon_code: hz.code, horizon_point: hz.point, value: again ?? num(s), unit, excerpt: t.slice(a, b) });
    if (again === null) used.push([p, p + s.length]);
  };
  const market = /Focus survey/.test(t) && /[Ee]xpectations/.test(t) || (ctx.market && !names.length && !/Copom's|Copom’s/.test(t));
  if (!market) {
    let m;
    const constant = new RegExp(String.raw`(constant) (interest|exchange) rate,? at (${VAL})`, 'g'); while ((m = constant.exec(t))) push('assumption', m[2] + ' rate', m[1], m[3], m[2] === 'interest' ? '% a.a.' : 'R$/US$', m.index, constant.lastIndex, constant.lastIndex - m[3].length);
    const start = new RegExp(String.raw`exchange rate (start(?:s|ing) at) (${FX})`, 'g'); while ((m = start.exec(t))) push('assumption', 'exchange rate', m[1], m[2], 'R$/US$', m.index, start.lastIndex, start.lastIndex - m[2].length);
    if (/\boil\b/.test(t)) {
      if ((m = /ending (the year) at (USD ?\d+)\/barrel/.exec(t))) push('assumption', 'oil price', m[1], m[2], 'US$/barril', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[2]), { end: true });
      if ((m = /(then) start increasing (\d+%) per year(?: (onwards)| in (January 20\d\d))?/.exec(t))) push('assumption', 'oil price', m[4] ?? m[3] ?? m[1], m[2], '% ao ano', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[2]));
      if ((m = /(after that), a (\d+%) change per year/.exec(t))) push('assumption', 'oil price', m[1], m[2], '% ao ano', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[2]));
      if ((m = /oil prices rise about (\d+%) by the (end of 20\d\d)/.exec(t))) push('assumption', 'oil price', m[2], m[1], '%', m.index, m.index + m[0].length, m.index + m[0].indexOf(m[1]));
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
          push('assumption', ind, when, v ?? '', unit, p, p + s[0].length, v ? t.indexOf(v, p) : 0, { end, again: v ? null : value });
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
      // The excerpt: the value and its year, or the whole list when the pairs depend on the order or on the scenario named next to them.
      const span = v => [v.index, v.index + v[0].length], word = t.indexOf('respectively');
      const list = (scenarios = false) => [...vals.map(span), ...whens.map(w => [w.a, w.b]), ...(scenarios ? names.map(n => [n.at, n.to]) : word >= 0 ? [[word, word + 12]] : [])];
      const go = (v, w, codes, xs = [span(v), [w.a, w.b]]) => push('projection', ind, w.s, v[0], '%', Math.min(...xs.map(x => x[0])), Math.max(...xs.map(x => x[1])), v.index, codes ? { codes } : {});
      const each = names.flatMap(n => n.codes), n = vals.length;
      if (n && /respectively/.test(t) && whens.length === n) vals.forEach((v, i) => go(v, whens[i], null, list()));
      else if (n && whens.length === 1 && each.length === n && n > 1) vals.forEach((v, i) => go(v, whens[0], [each[i]], list(true)));
      else if (n === 1) whens.forEach(w => go(vals[0], w, null, list()));
      else if (n) {
        // "3.4% for 2019": the years between this value and the next. Otherwise, the year said before each value.
        const after = vals.map((v, i) => whens.filter(w => w.a > v.index && w.a < (vals[i + 1]?.index ?? Infinity) && /^[^%]*(?:for|in) (?:both )?(?:20\d\d and )?$/.test(t.slice(v.index + v[0].length, w.a))));
        const before = vals.map((v, i) => whens.filter(w => w.a < v.index && w.a > (vals[i - 1]?.index ?? -1)));
        const by = after.every(x => x.length) && !before[0].length ? after : before.every(x => x.length) ? before : after;
        vals.forEach((v, i) => by[i].forEach(w => go(v, w, null, [span(v), ...by[i].map(x => [x.a, x.b])])));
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
    const read = (text, source, id) => { for (const t of text.split(/(?<=[a-z%)\d*;]\.)\s+(?=[A-Z])/)) { const x = sentence(t, ctx); for (const o of x.rows) rows.push({ meeting: r.meeting, source, id, ...o }); for (const o of x.left) left.push({ meeting: r.meeting, id, ...o }); } };
    for (const s of sentences) if (s.meeting === r.meeting) { if (s.paragraph !== paragraph) ctx.market = false; paragraph = s.paragraph; read(s.text_en, 'text', s.id); }
    for (const x of annexes) if (x.meeting === r.meeting && x.text_en != null) {
      ctx.market = false;
      if (x.type === 'table') {
        const unit = /\(%\)/.test(x.caption_en.join(' ')) ? '%' : null, [head, ...body] = x.rows_en;
        for (const [name, ...cells] of body) cells.forEach((c, j) => { const hz = horizonCode(head[j + 1], { lang: 'en', meeting: r.meeting }); rows.push({ meeting: r.meeting, source: 'table', id: x.id, kind: 'projection', indicator_code: indicatorCode(name, 'en'), horizon_text: head[j + 1], horizon_code: hz.code, horizon_point: hz.point, value: num(c), unit, excerpt: c }); });
      } else if (x.type === 'note') { const keep = [ctx.last, ctx.before]; if (!scenariosIn(x.text_en, 'en').length) ctx.last = []; read(x.text_en, 'note', x.id); if (!ctx.last.length) [ctx.last, ctx.before] = keep; }
    }
  }
  return { rows, left };
}

// Portuguese against English, one meeting and one source at a time. Two values agree when sentence, indicator, period and value
// are the same; the scenario is the one of the Portuguese. If only the moment of the period differs ("em 2021" and "ends 2021 at"), it is an observation. What does not
// agree is paired by what differs, from the smallest difference to the largest.
export function compareLanguages(pt, en) {
  const differences = [], observations = [], matches = [];
  const eq = (...fields) => (a, b) => fields.every(f => a[f] === b[f]), WHO = ['kind', 'indicator_code'], VALUE = ['value', 'unit'];
  const passes = [
    [matches, eq('id', ...WHO, 'horizon_code', 'horizon_point', ...VALUE)],
    [observations, eq('id', ...WHO, 'horizon_code', ...VALUE)],
    [differences, eq('id', ...WHO, 'horizon_code'), 'valor'],
    [differences, eq('id', ...WHO, ...VALUE), 'horizonte']];
  const key = r => r.meeting + ' ' + r.source, P = Map.groupBy(pt, key), E = Map.groupBy(en, key);
  for (const k of new Set([...P.keys(), ...E.keys()])) {
    let a = P.get(k) ?? []; const b = [...(E.get(k) ?? [])], where = x => ({ meeting: x.meeting, source: x.source });
    for (const [to, same, what] of passes) a = a.filter(x => { const i = b.findIndex(y => same(x, y)); if (i < 0) return true; to.push({ ...where(x), ...(what ? { what } : {}), pt: x, en: { ...b.splice(i, 1)[0], scenario_code: x.scenario_code } }); return false; });
    for (const x of a) differences.push({ ...where(x), what: 'só em português', pt: x, en: null });
    for (const y of b) differences.push({ ...where(y), what: 'só em inglês', pt: null, en: y });
  }
  return { matches, observations, differences: differences.sort((a, b) => a.meeting - b.meeting) };
}

// Fills `excerpt_en` in the rows whose value is the same in both languages. A meeting awaiting the translation is left out.
export function addEnglish(rows, { meetings, sentences, annexes }) {
  const waiting = meetings.filter(r => r.text_en_status !== 'available').map(r => r.meeting), { rows: en, left } = extractEnglish({ meetings, sentences, annexes });
  const D = compareLanguages(rows.filter(r => !waiting.includes(r.published.meeting)).map(r => ({ ...r.published, id: r.id, row: r })), en);
  for (const { pt, en } of [...D.matches, ...D.observations]) pt.row.published.excerpt_en = en.excerpt;
  return { ...D, left, waiting };
}
