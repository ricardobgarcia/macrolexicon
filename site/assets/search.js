// Search page. Runs the same timeline engine as the generator (timeline.js) in the browser.
// sentences.json is fetched only here, when someone searches. A suggested entry's name leads to its own page.
(function () {
  const cfg = JSON.parse(document.getElementById('cfg').textContent), l = cfg.lang, root = cfg.root;
  const { timeline, blocks, norm } = Timeline;
  const T = {
    pt: { mon: 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '), short: 'jan fev mar abr mai jun jul ago set out nov dez'.split(' '),
      load: 'Carregando os comunicados.', fail: 'Não foi possível carregar os comunicados. Recarregue a página.', short2: 'Digite pelo menos duas letras.',
      none: (q, n) => `${q} não aparece em nenhum dos ${n} comunicados. Tente o começo da palavra.`,
      // Only the aside is closed by a comma ("desta base, de julho de 2016, e está…"); "aparece pela primeira vez em 18 de
      // março de 2020 e não aparece desde…" has none.
      first: (q, d) => `${q} já estava no primeiro comunicado desta base, de ${d},`, from: (q, d) => `${q} aparece pela primeira vez em ${d}`,
      stay: ' e está no comunicado mais recente.', gone: d => ` e não aparece desde ${d}.`, count: (k, n) => k === n ? ` Está em todos os ${n} comunicados.` : ` Está em ${k} dos ${n} comunicados.`,
      date: d => `${+d.slice(8)} de ${T.mon[d.slice(5, 7) - 1]} de ${d.slice(0, 4)}`, my: d => `${T.mon[d.slice(5, 7) - 1]} de ${d.slice(0, 4)}`,
      variant: (a, k, n) => `Contagem da expressão exata. O verbete ${a} reúne variações e está em ${k === n ? 'todos os' : k + ' dos'} ${n} comunicados.`,
      band: (k, n) => `${k} de ${n} comunicados`, title: 'Como a frase mudou', note: 'Cada quadrado é um comunicado com a mesma formulação. Os mais recentes vêm primeiro. Trechos curtos em volta da palavra: a frase inteira está na página da reunião.',
      capped: n => `Mostrando os ${n} blocos mais recentes.`, n: n => n === 1 ? '1 comunicado' : `${n} comunicados`, absent: n => `A expressão não aparece em ${n === 1 ? '1 comunicado' : n + ' comunicados'}.`, left: 'Saiu do texto', pending: 'Aguardando tradução oficial.',
      and2: ' e ', to: ' a ', of: ' de ', meeting: d => `Reunião de ${d}`, firstMeeting: d => `Primeira reunião, ${d}`, lastMeeting: d => `Última, ${d}`, original: 'Comunicado original',
      sel1: v => `Selic ${v}`, selAB: (a, b) => `Selic de ${a} a ${b}`, peak: v => `pico de ${v}`, low: v => `mínimo de ${v}`, with: ', com ', pct: v => v.toFixed(2).replace('.', ',') + '%' },
    en: { mon: 'January February March April May June July August September October November December'.split(' '), short: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
      load: 'Loading the statements.', fail: 'The statements could not be loaded. Please reload the page.', short2: 'Type at least two letters.',
      none: (q, n) => `${q} does not appear in any of the ${n} statements. Search reads the official English text: try an English word or its first letters.`,
      // In English a full date is always closed by a comma ("on March 18, 2020, and").
      first: (q, d) => `${q} was already in the first statement in this database, from ${d},`, from: (q, d) => `${q} first appears on ${d},`,
      stay: ' and is in the latest statement.', gone: d => ` and has not appeared since ${d}.`, count: (k, n) => k === n ? ` It is in all ${n} statements.` : ` It is in ${k} of the ${n} statements.`,
      date: d => `${T.mon[d.slice(5, 7) - 1]} ${+d.slice(8)}, ${d.slice(0, 4)}`, my: d => `${T.mon[d.slice(5, 7) - 1]} ${d.slice(0, 4)}`,
      variant: (a, k, n) => `Count of the exact expression. The entry ${a} groups variations and is in ${k === n ? 'all' : k + ' of the'} ${n} statements.`,
      band: (k, n) => `${k} of ${n} statements`, title: 'How the wording changed', note: 'Each square is a statement with the same wording. Most recent first. Short excerpts around the word: the whole sentence is on the meeting page.',
      capped: n => `Showing the ${n} most recent blocks.`, n: n => n === 1 ? '1 statement' : `${n} statements`, absent: n => `The expression does not appear in ${n === 1 ? '1 statement' : n + ' statements'}.`, left: 'Dropped from the text', pending: 'Awaiting the official English translation.',
      and2: ' and ', to: ' to ', of: ' ', meeting: d => `Meeting of ${d}`, firstMeeting: d => `First meeting, ${d}`, lastMeeting: d => `Last, ${d}`, original: 'Original statement',
      sel1: v => `Selic ${v}`, selAB: (a, b) => `Selic from ${a} to ${b}`, peak: v => `a peak of ${v}`, low: v => `a low of ${v}`, with: ', with ', pct: v => v.toFixed(2) + '%' }
  }[l];
  const $ = id => document.getElementById(id), h = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const status = s => { $('status').innerHTML = s; };
  const q = (new URLSearchParams(location.search).get('q') || '').trim();
  $('q').value = q;
  if (!q) return;
  if (q.length < 2) return status(T.short2);
  const known = cfg.terms.find(x => norm(x.name) === norm(q));
  if (known) return location.replace(root + known.href);
  status(T.load);
  Promise.all(['meetings', 'sentences'].map(n => fetch(root + 'v1/' + n + '.json').then(r => { if (!r.ok) throw r.status; return r.json(); })))
    .then(([R, F]) => show(R, F)).catch(() => status(T.fail));

  function show(R, F) {
    const P = timeline(R, F, { free: 1, pt: { name: q }, en: { name: q } }, l).points, N = P.length;
    const ok = P.map((p, i) => i).filter(i => P[i].state !== 'pending_translation'), on = ok.filter(i => P[i].occurrences.length);
    const name = `<b>${h(q)}</b>`;
    // Notice under the summary when the search is a variant counted in an entry.
    const v = Timeline.variantOf(q, l), e = v && cfg.terms.find(x => x.slug === v.slug);
    const notice = e ? ` <span class="variant">${T.variant(`<a href="${h(root + e.href)}">${h(e.name)}</a>`, e.present, e.total)}</span>` : '';
    if (!on.length) { status(T.none(name, ok.length) + notice); return; }
    const a = on[0], b = on.at(-1), after = ok[ok.indexOf(b) + 1];
    status((a === ok[0] ? T.first(name, T.my(R[a].date)) : T.from(name, T.date(R[a].date))) + (after == null ? T.stay : T.gone(T.date(R[after].date))) + T.count(on.length, ok.length) + notice);
    // Band: the statements with the expression, on the same axis as the rest of the site.
    const pc = x => (x * 100).toFixed(3) + '%', segs = [];
    for (const i of on) { const s = segs.at(-1); if (s && s.b === i - 1) s.b = i; else segs.push({ a: i, b: i }); }
    $('band').innerHTML = `${Timeline.axis(R).ticks}<span class="strip big" aria-hidden="true">${segs.map(s => `<span class="seg" style="left:${pc(s.a / N)};width:calc(${pc((s.b - s.a + 1) / N)} - 1px)"></span>`).join('')}${after != null ? `<span class="exit" style="left:${pc(after / N)}"></span>` : ''}</span><p class="sr">${T.band(on.length, ok.length)}</p>`;
    // Blocks, as on an entry page (blocks in timeline.js), most recent first, with short excerpts around the word.
    const byId = new Map(F.map(f => [f.id, f])), cap = 60, B = blocks(P).reverse(), my = d => T.short[d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
    const Cap = x => x.charAt(0).toUpperCase() + x.slice(1);
    const period = (a, b, n) => a.slice(0, 7) === b.slice(0, 7) ? Cap(T.my(a)) : Cap(a.slice(0, 4) === b.slice(0, 4) ? T.mon[a.slice(5, 7) - 1] + (n === 2 ? T.and2 : T.to) + T.my(b) : T.my(a) + (n === 2 ? T.and2 : T.to) + T.my(b));
    const selic = (a, b) => { const v = R.slice(a, b + 1).map(r => r.selic_rate), A = v[0], Z = v.at(-1), hi = Math.max(...v), lo = Math.min(...v), x = [];
      if (v.every(y => y === A)) return T.sel1(T.pct(A)); if (hi > Math.max(A, Z)) x.push(T.peak(T.pct(hi))); if (lo < Math.min(A, Z)) x.push(T.low(T.pct(lo)));
      return T.selAB(T.pct(A), T.pct(Z)) + (x.length ? T.with + x.join(T.and2) : ''); };
    // Short excerpt: 6 words on each side of the match (excerpt in timeline.js, as in the map's search).
    const excerpt = o => { const x = Timeline.excerpt(byId.get(o.sentence_id)['text_' + l].normalize('NFC'), o.start, o.end); return h(x.pre) + `<strong class="hl">${h(x.match)}</strong>` + h(x.post); };
    const at = j => root + cfg.meeting.replace('{n}', R[j].meeting) + '#' + P[j].occurrences[0].sentence_id;
    const block = k => {
      const n = k.b - k.a + 1, head = `<div class="bhead"><h3>${period(R[k.a].date, R[k.b].date, n)}</h3>${k.type === 'on' ? `<span>${T.n(n)}</span>` : ''}</div>`;
      if (k.type === 'pending') return `<div class="block">${head}<div class="bq"><p>${T.pending}</p></div></div>`;
      if (k.type !== 'on') return `<div class="block">${head}${k.type === 'gone' && k.b >= ok.at(-1) ? `<p class="tag">${T.left}</p>` : ''}<div class="bq"><p>${T.absent(n)}</p></div><p class="sel">${selic(k.a, k.b)}</p></div>`;
      // One excerpt per distinct passage, from the most recent statement of the block.
      const seen = new Set(), qs = P[k.b].occurrences.map(excerpt).filter(q => !seen.has(q) && seen.add(q)).map(q => `<p class="quote">${q}</p>`).join('');
      const links = n === 1 ? `<a href="${at(k.a)}">${T.meeting(my(R[k.a].date))}</a>` : `<a href="${at(k.a)}">${T.firstMeeting(my(R[k.a].date))}</a><a href="${at(k.b)}">${T.lastMeeting(my(R[k.b].date))}</a>`;
      return `<div class="block">${head}<div class="squares" aria-hidden="true">${'<span></span>'.repeat(n)}</div><div class="bq">${qs}<p class="src">${links}<a href="${h(R[k.b]['url_' + l])}">${T.original}</a></p></div><p class="sel">${selic(k.a, k.b)}</p></div>`;
    };
    $('results').innerHTML = `<h2>${T.title}</h2><p class="note">${T.note}</p>` + B.slice(0, cap).map(block).join('') + (B.length > cap ? `<p class="note">${T.capped(cap)}</p>` : '');
    $('results-wrap').hidden = false;
  }
})();
