// Timeline engine. Shared by the page and by the API generator, so both give the same result.
(function (g) {
  const base = c => c.normalize('NFD')[0].toLowerCase();
  const norm = s => Array.from(s.normalize('NFC'), base).join('');
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const W = '[a-z0-9]', set = s => new Set(s.split(' '));
  // Terms: variants counted as the same expression. Patterns are already accent-free.
  const TERMS = [
    { slug: 'output-gap', pt: { name: 'hiato do produto', pattern: 'hiatos?( do produto)?' }, en: { name: 'output gap', pattern: 'output gaps?' } },
    { slug: 'labor-market', pt: { name: 'mercado de trabalho', pattern: 'mercado de trabalho' }, en: { name: 'labor market', pattern: 'labou?r market' } },
    { slug: 'calibration', pt: { name: 'calibração', pattern: 'calibra(cao|gem)' }, en: { name: 'calibration', pattern: 'calibration' } },
    { slug: 'global-environment', pt: { name: 'ambiente externo', pattern: '(ambiente|cenario|ambito) externo|cenario global' }, en: { name: 'global environment', pattern: '(global|external) (environment|outlook|scenario)' } },
    { slug: 'serenity', pt: { name: 'serenidade', pattern: 'serenidade' }, en: { name: 'serenity', pattern: 'serenity' } },
    { slug: 'deanchoring', pt: { name: 'desancoragem', pattern: 'desancora(gem|das?|dos?)' }, en: { name: 'deanchoring', pattern: 'de-?anchor(ing|ed)' } },
    // English patterns follow the official translation in the aligned sentences.
    { slug: 'slack', pt: { name: 'ociosidade', pattern: 'ociosidade' }, en: { name: 'slack', pattern: 'slack|idleness' } },
    { slug: 'balance-of-risks', pt: { name: 'balanço de riscos', pattern: 'balanco d(e|os) riscos' }, en: { name: 'balance of risks', pattern: 'balance of risks?' } },
    { slug: 'stimulative', pt: { name: 'estimulativa', pattern: 'estimulativ[ao]s?' }, en: { name: 'stimulative', pattern: 'stimulative|accommodative' } },
    { slug: 'contractionary', pt: { name: 'contracionista', pattern: 'contracionistas?' }, en: { name: 'contractionary', pattern: 'contractionary|restrictive' } },
    { slug: 'reforms', pt: { name: 'reformas', pattern: 'reformas' }, en: { name: 'reforms', pattern: 'reforms?' } },
    { slug: 'fiscal-policy', pt: { name: 'política fiscal', pattern: 'politicas? fisca(l|is)' }, en: { name: 'fiscal policy', pattern: 'fiscal (polic(y|ies)|side)' } },
    { slug: 'caution', pt: { name: 'cautela', pattern: 'cautela' }, en: { name: 'caution', pattern: 'caution|cautious' } },
    { slug: 'vigilant', pt: { name: 'vigilante', pattern: 'vigilantes?' }, en: { name: 'vigilant', pattern: 'vigilant' } }
  ];
  // Related terms, in both directions.
  const RELATED = [['output-gap', 'slack'], ['stimulative', 'contractionary'], ['serenity', 'caution', 'vigilant']];
  for (const t of TERMS) t.related = RELATED.filter(g => g.includes(t.slug)).flat().filter(s => s !== t.slug);
  for (const s of RELATED.flat()) if (!TERMS.some(t => t.slug === s)) throw Error('RELATED: unknown term ' + s);
  // Wording = the term plus up to 4 words before and 5 after, without crossing punctuation or the connectives below.
  // Before the term, the wording starts after the last "e/mas/em função" ("and/but/due to/due mainly"), and loses leading articles,
  // prepositions and "particular/especially". The list marker "·" cuts like punctuation.
  const BEFORE = 4, AFTER = 5, CUT = /[,;:.()·]/;
  const RULES = {
    pt: { and: /(?:^|\s)(?:e|mas|em função)(?=\s)/i, stop: /\s(?=em função\b|enquanto\b|na medida\b)/, lead: set('e mas que enquanto ou particular a o as os um uma uns umas de da do das dos em no na nos nas num numa ao aos pelo pela pelos pelas por para com sobre entre'), tail: set('a o as os e ou de da do das dos em no na nos nas um uma que para por com ao') },
    en: { and: /(?:^|\s)(?:and|but|due (?:to|mainly))(?=\s)/i, stop: /\s(?=due (?:to|mainly)\b|while\b|insofar\b|amid\b|will\b)/, lead: set('especially a an the and but or of to that while whereas by due in on with be is for at from as about into over among'), tail: set('a an the and or of to that in on for with by as at from its be about') }
  };
  // A search without a pattern (the search pages, the glossary) finds its last word by the beginning ("desaceler" finds
  // "desaceleração") and, in the middle of the expression, the plural of words of 4 letters or more ("choque de oferta"
  // finds "choques de oferta").
  const PLURAL = 4;
  const regex = (t, lang) => {
    const p = t[lang].pattern || norm(t[lang].name.trim()).split(/\s+/).map((w, i, a) => esc(w) + (i < a.length - 1 && w.length >= PLURAL ? '(?:e?s)?' : '')).join('\\s+');
    return new RegExp('(?<!' + W + ')(?:' + p + ')' + W + '*', 'g');
  };
  // The entry that counts this search as one of its variants, or undefined: the whole search matches the entry's pattern
  // but is not its name ("cenário externo" is counted in "ambiente externo"). Used by the notice in both searches.
  const variantOf = (q, lang) => {
    const k = norm(q.trim()).replace(/\s+/g, ' ');
    return TERMS.find(t => k !== norm(t[lang].name) && new RegExp('^(?:' + t[lang].pattern + ')$').test(k));
  };
  const words = s => s.trim().split(/\s+/).filter(Boolean);
  function around(s, a, b, lang) {
    const R = RULES[lang];
    const before = words(s.slice(0, a).split(CUT).pop().split(R.and).pop()).slice(-BEFORE);
    const after = words(s.slice(b).split(CUT)[0].split(R.stop)[0]).slice(0, AFTER);
    while (before.length && R.lead.has(norm(before[0]))) before.shift();
    while (after.length && R.tail.has(norm(after[after.length - 1]))) after.pop();
    return { before: before.join(' '), match: s.slice(a, b), after: after.join(' ') };
  }
  const join = o => [o.before, o.match, o.after].filter(Boolean).join(' ');
  function find(sentences, t, lang) {
    const re = regex(t, lang), out = [];
    for (const f of sentences) {
      if (f['text_' + lang] == null) continue; // English awaiting the official translation
      const s = f['text_' + lang].normalize('NFC'), n = norm(s); let m; re.lastIndex = 0;
      while ((m = re.exec(n))) { const b = m.index + m[0].length; out.push({ sentence_id: f.id, start: m.index, end: b, ...around(s, m.index, b, lang) }); }
    }
    return out;
  }
  function timeline(meetings, sentences, t, lang) {
    const by = new Map(meetings.map(r => [r.meeting, []]));
    for (const f of sentences) by.get(f.meeting)?.push(f);
    // Portuguese is the original: in English, an occurrence counts only if the aligned Portuguese sentence has the term too.
    const inPt = lang === 'en' && !t.free ? new Set(find(sentences, t, 'pt').map(o => o.sentence_id)) : null;
    let last = null, seen = false; const points = [];
    for (const r of meetings) {
      // A statement without text in this language yet (English awaiting the official translation) is not an absence:
      // it is skipped, and the next statement is compared with the one before it.
      const list = by.get(r.meeting);
      if (list.length && list.every(f => f['text_' + lang] == null)) { points.push({ meeting: r.meeting, date: r.date, state: 'pending_translation', wordings: [], occurrences: [] }); continue; }
      const oc = find(list, t, lang).filter(o => !inPt || inPt.has(o.sentence_id)), wordings = [...new Set(oc.map(join))], key = wordings.map(norm).sort().join('|');
      let state;
      if (!oc.length) state = last?.has ? 'left' : seen ? 'absent' : 'not_yet';
      else if (last === null) state = 'series_start';
      else if (!last.has) state = seen ? 'returned' : 'entered';
      else state = last.key === key ? 'same' : 'changed';
      if (oc.length) seen = true;
      last = { has: oc.length > 0, key };
      points.push({ meeting: r.meeting, date: r.date, state, wordings, occurrences: oc });
    }
    const all = new Map();
    for (const p of points) for (const v of p.wordings) { const k = norm(v); if (!all.has(k)) all.set(k, { text: v, meetings: [] }); all.get(k).meetings.push(p.meeting); }
    return { points, wordings: [...all.values()] };
  }
  // Meetings where the wording changed in only one of the two languages. Only aligned sentences that have the term
  // in both languages count, and a meeting is compared with the one just before, if that one has such sentences too.
  function divergence(pt, en) {
    const out = { changed_only_in_translation: [], changed_only_in_original: [] };
    const key = (p, ids) => [...new Set(p.occurrences.filter(o => ids.has(o.sentence_id)).map(join))].map(norm).sort().join('|');
    let prev = null;
    pt.points.forEach((p, i) => {
      const e = en.points[i], inEn = new Set(e.occurrences.map(o => o.sentence_id));
      const ids = new Set(p.occurrences.map(o => o.sentence_id).filter(id => inEn.has(id)));
      const cur = ids.size ? { pt: key(p, ids), en: key(e, ids) } : null;
      if (cur && prev) {
        if (cur.en !== prev.en && cur.pt === prev.pt) out.changed_only_in_translation.push(p.meeting);
        if (cur.pt !== prev.pt && cur.en === prev.en) out.changed_only_in_original.push(p.meeting);
      }
      prev = cur;
    });
    return out;
  }
  // Only reviewed and approved one-language changes are shown (reviewed.csv: term,meeting,status). Others stay hidden; new ones are pending.
  function review(d, slug, list) {
    const st = m => list.find(r => r.term === slug && +r.meeting === m)?.status;
    const out = { changed_only_in_translation: [], changed_only_in_original: [], pending: [] };
    for (const k of ['changed_only_in_translation', 'changed_only_in_original']) for (const m of d[k]) {
      const s = st(m);
      if (s === 'approved') out[k].push(m); else if (!s) out.pending.push({ meeting: m, side: k === 'changed_only_in_translation' ? 'translation' : 'original' });
    }
    return out;
  }
  // Abbreviations that never end a sentence, in both languages, without the last period. "etc." is not here: before a
  // lowercase letter there is no split anyway, and before a capital letter it does end the sentence.
  const ABBREVIATIONS = ['U.S', 'U.K', 'Sr', 'Sra', 'Dr', 'Art', 'art', 'p.p', 'e.g', 'i.e', 'vs', 'No', 'nº'];
  // Sentences of a paragraph: split after a period followed by a capital letter, except after an abbreviation above or
  // the initial of a name ("R. Silva", "J. R. Silva"). build.mjs splits texts/ with it.
  const SENTENCE = new RegExp(`(?<=\\.)(?<!(?<![A-Za-zÀ-ÿ.])(?:${ABBREVIATIONS.map(esc).join('|')})\\.)(?!(?<=(?<![A-Za-zÀ-ÿ.])[A-ZÀ-Ú]\\.)\\s+[A-ZÀ-Ú][a-zà-ÿ.])\\s+(?=[A-ZÀ-Ú])`);
  // Comparison units of a statement in one language: {key, sentence_id, part, paragraph, text}.
  // In Portuguese, a paragraph kept whole in sentences.json only to pair it with the English (unit: paragraph)
  // is split again into its own sentences, numbered by part (1, 2…); part is null when the unit is the whole entry.
  function units(sentences, lang) {
    return sentences.flatMap(f => {
      const t = f['text_' + lang], parts = lang === 'pt' && f.unit === 'paragraph' ? t.split(SENTENCE) : [t];
      return parts.map((x, k) => ({ key: parts.length > 1 ? `${f.id}/${k + 1}` : f.id, sentence_id: f.id, part: parts.length > 1 ? k + 1 : null, paragraph: f.paragraph, text: x }));
    });
  }
  // Two consecutive statements, unit by unit (see units). Each unit is:
  //   same     the previous statement has exactly the same text, anywhere (the list marker "·" aside);
  //   changed  paired with the most similar previous unit not already used, if their word similarity
  //            (Dice coefficient on words, accents and case ignored) is at least SIMILARITY;
  //   new      no such unit.
  // Previous units left without a pair are removed. The statement is restructured when more than half of its units
  // are new, or more than half of the previous statement's units were removed (the two are not added up).
  const SIMILARITY = 0.5;
  const plain = s => s.normalize('NFC').replace(/^·\s*/, '').replace(/\s+/g, ' ').trim();
  const tokens = s => plain(s).split(' ').filter(Boolean);
  function dice(a, b) {
    const m = new Map(); for (const w of a) m.set(w, (m.get(w) || 0) + 1);
    let k = 0; for (const w of b) { const c = m.get(w); if (c) { k++; m.set(w, c - 1); } }
    return a.length + b.length ? 2 * k / (a.length + b.length) : 0;
  }
  function compare(prev, cur) {
    const same = new Map();
    for (const u of prev) same.set(plain(u.text), u);
    const kept = new Set(), items = cur.map(u => { const p = same.get(plain(u.text)); if (p) kept.add(p.key); return p ? { unit: u, status: 'same', changed: false, pair: p, similarity: 1 } : { unit: u, status: 'new', changed: true, pair: null, similarity: null }; });
    const free = prev.filter(u => !kept.has(u.key)), low = t => tokens(t).map(norm), cand = [];
    for (const o of items.filter(o => o.changed)) {
      const a = low(o.unit.text);
      for (const u of free) { const d = dice(a, low(u.text)); if (d >= SIMILARITY) cand.push({ o, u, d }); }
    }
    const used = new Set();
    for (const c of cand.sort((x, y) => y.d - x.d)) if (!c.o.pair && !used.has(c.u.key)) { Object.assign(c.o, { status: 'changed', pair: c.u, similarity: Math.round(c.d * 1000) / 1000 }); used.add(c.u.key); }
    const removed = free.filter(u => !used.has(u.key)), k = st => items.filter(o => o.status === st).length;
    const counts = { sentences: cur.length, previous_sentences: prev.length, same: k('same'), changed: k('changed'), new: k('new'), removed: removed.length };
    return { items, removed, counts, restructured: counts.new > cur.length / 2 || counts.removed > prev.length / 2 };
  }
  // Tokens for marking only (compare and dice keep tokens): words and punctuation apart, so "projetada;" is "projetada" and ";".
  // A comma or period between digits stays in the number ("13,75"). sp: whether a space came before the token.
  const MARK = /(\s*)([\p{L}\p{N}]+(?:(?:['’\/-]|(?<=\p{N})[.,](?=\p{N}))[\p{L}\p{N}]+)*|\S)/gu;
  // at: where the token starts in plain(s).
  const markTokens = s => Array.from(plain(s).matchAll(MARK), m => ({ w: m[2], sp: m[1].length > 0, at: m.index + m[1].length }));
  // Word-level difference between two sentences, from the longest common subsequence: [{op: '=' | '-' | '+', w, sa, sb}],
  // where sa and sb say whether the token had a space before it in a (old) and in b (new), and at is where an old token
  // ('-' or '=') starts in plain(a).
  function diffWords(a, b) {
    const x = markTokens(a), y = markTokens(b), n = x.length, m = y.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i].w === y[j].w ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    const del = () => { out.push({ op: '-', w: x[i].w, sa: x[i].sp, at: x[i].at }); i++; }, ins = () => { out.push({ op: '+', w: y[j].w, sb: y[j].sp }); j++; };
    while (i < n && j < m) { if (x[i].w === y[j].w) { out.push({ op: '=', w: x[i].w, sa: x[i].sp, sb: y[j].sp, at: x[i].at }); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) del(); else ins(); }
    while (i < n) del(); while (j < m) ins();
    return out;
  }
  // Blocks of a timeline, as the entry page and the search page show them: runs of statements with the same wording
  // ("on"), absences before the first appearance ("not_yet") or after an exit ("gone"), and statements awaiting the
  // official English translation ("pending"). has(i): whether point i counts as having the term. [{type, a, b}].
  function blocks(points, has = i => points[i].occurrences.length > 0) {
    const out = []; let cur = null, seen = false;
    points.forEach((p, i) => {
      const on = p.state !== 'pending_translation' && has(i);
      const type = p.state === 'pending_translation' ? 'pending' : on ? 'on' : seen ? 'gone' : 'not_yet';
      if (on) seen = true;
      if (!cur || cur.type !== type || (type === 'on' && p.state !== 'same')) out.push(cur = { type, a: i, b: i }); else cur.b = i;
    });
    return out;
  }
  // A short excerpt for the searches (map and search page): k words on each side of a match, "…" where the sentence
  // goes on. s is the sentence (NFC), start and end the match, as find gives them. A list marker "·" is left out.
  function excerpt(s, start, end, k = 6) {
    const a = s.slice(0, start).split(' '), b = s.slice(end).split(' ');
    return { pre: ((a.length > k ? '…' : '') + a.slice(-k).join(' ')).replace(/^·\s*/, ''), match: s.slice(start, end), post: b.slice(0, k).join(' ') + (b.length > k ? '…' : '') };
  }
  // Years on the axis of a band, for the map, the entry pages and the search page. ticks: the labels, each at the first
  // statement of its year; "odd" ones are hidden on phones, and a "short" one (a year with fewer than 6 statements before
  // the next label, such as 2016) where the band is too narrow for it. lines: a CSS value for --years (.strip::before in
  // site.css), with one 1 px line per year, 2016 included.
  function axis(meetings) {
    const N = meetings.length, at = i => (i / N * 100).toFixed(3) + '%', ys = [];
    meetings.forEach((m, i) => { const y = m.date.slice(0, 4); if (ys.at(-1)?.y !== y) ys.push({ y, i }); });
    return {
      ticks: '<div class="ticks" aria-hidden="true">' + ys.map(({ y, i }, k) => {
        const c = [(y - ys[0].y) % 2 ? 'odd' : '', ys[k + 1]?.i - i < 6 ? 'short' : ''].filter(Boolean).join(' ');
        return `<span${c ? ` class="${c}"` : ''} style="left:${at(i)}">’${y.slice(2)}</span>`;
      }).join('') + '</div>',
      lines: ys.map(({ i }) => `linear-gradient(#000,#000) ${at(i)} 0/1px 100% no-repeat`).join(',')
    };
  }
  g.Timeline = { TERMS, axis, variantOf, timeline, blocks, excerpt, divergence, review, find, norm, regex, compare, units, diffWords, SIMILARITY, SENTENCE, ABBREVIATIONS, dice, tokens, plain };
})(globalThis);
