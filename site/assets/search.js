// Search page. Runs the same timeline engine as the generator (timeline.js) in the browser.
// sentences.json is fetched only here, when someone searches. A suggested entry's name leads to its own page.
(function () {
  const cfg = JSON.parse(document.getElementById('cfg').textContent), l = cfg.lang, root = cfg.root;
  const { timeline, norm } = Timeline;
  const T = {
    pt: { mon: 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '), short: 'jan fev mar abr mai jun jul ago set out nov dez'.split(' '),
      load: 'Carregando os comunicados.', fail: 'Não foi possível carregar os comunicados. Recarregue a página.', short2: 'Digite pelo menos duas letras.',
      none: (q, n) => `${q} não aparece em nenhum dos ${n} comunicados. Tente o começo da palavra.`,
      first: (q, d) => `${q} já estava no primeiro comunicado desta base, de ${d}`, from: (q, d) => `${q} aparece pela primeira vez em ${d}`,
      stay: ' e está no comunicado mais recente.', gone: d => ` e não aparece desde ${d}.`, count: (k, n) => ` Está em ${k} dos ${n} comunicados.`,
      date: d => `${+d.slice(8)} de ${T.mon[d.slice(5, 7) - 1]} de ${d.slice(0, 4)}`, my: d => `${T.mon[d.slice(5, 7) - 1]} de ${d.slice(0, 4)}`,
      band: (k, n) => `${k} de ${n} comunicados`, title: 'Comunicados com a expressão', capped: n => `Mostrando as frases dos ${n} comunicados mais recentes.`, open: 'Ver a reunião' },
    en: { mon: 'January February March April May June July August September October November December'.split(' '), short: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
      load: 'Loading the statements.', fail: 'The statements could not be loaded. Please reload the page.', short2: 'Type at least two letters.',
      none: (q, n) => `${q} does not appear in any of the ${n} statements. Search reads the official English text: try an English word or its first letters.`,
      first: (q, d) => `${q} was already in the first statement in this database, of ${d}`, from: (q, d) => `${q} first appears on ${d}`,
      stay: ' and is in the latest statement.', gone: d => ` and has not appeared since ${d}.`, count: (k, n) => ` It is in ${k} of the ${n} statements.`,
      date: d => `${T.mon[d.slice(5, 7) - 1]} ${+d.slice(8)}, ${d.slice(0, 4)}`, my: d => `${T.mon[d.slice(5, 7) - 1]} ${d.slice(0, 4)}`,
      band: (k, n) => `${k} of ${n} statements`, title: 'Statements with the expression', capped: n => `Showing the sentences of the ${n} most recent statements.`, open: 'See the meeting' }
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
    if (!on.length) { status(T.none(name, ok.length)); return; }
    const a = on[0], b = on.at(-1), after = ok[ok.indexOf(b) + 1];
    status((a === ok[0] ? T.first(name, T.my(R[a].date)) : T.from(name, T.date(R[a].date))) + (after == null ? T.stay : T.gone(T.date(R[after].date))) + T.count(on.length, ok.length));
    // Band: the statements with the expression, on the same axis as the rest of the site.
    const pc = x => (x * 100).toFixed(3) + '%', segs = [];
    for (const i of on) { const s = segs.at(-1); if (s && s.b === i - 1) s.b = i; else segs.push({ a: i, b: i }); }
    let ticks = '', prev = null; const y0 = +R[0].date.slice(0, 4);
    R.forEach((r, i) => { const y = r.date.slice(0, 4); if (y !== prev) { ticks += `<span${(y - y0) % 2 ? ' class="odd"' : ''} style="left:${pc(i / N)}">’${y.slice(2)}</span>`; prev = y; } });
    $('band').innerHTML = `<div class="ticks" aria-hidden="true">${ticks}</div><span class="strip big" aria-hidden="true">${segs.map(s => `<span class="seg" style="left:${pc(s.a / N)};width:calc(${pc((s.b - s.a + 1) / N)} - 1px)"></span>`).join('')}${after != null ? `<span class="exit" style="left:${pc(after / N)}"></span>` : ''}</span><p class="sr">${T.band(on.length, ok.length)}</p>`;
    // Sentences, most recent statement first.
    const byId = new Map(F.map(f => [f.id, f])), cap = 60, list = on.slice().reverse();
    const mark = (s, oc) => { let o = '', p = 0; for (const x of oc) { o += h(s.slice(p, x.start)) + '<mark>' + h(s.slice(x.start, x.end)) + '</mark>'; p = x.end; } return o + h(s.slice(p)); };
    $('results').innerHTML = `<h2>${T.title}</h2>` + list.slice(0, cap).map(i => {
      const p = P[i], r = R[i], ids = [...new Set(p.occurrences.map(o => o.sentence_id))];
      return `<div class="results-meeting"><h3><a href="${root + cfg.meeting.replace('{n}', r.meeting)}">${T.date(r.date)}</a></h3>${ids.map(id => `<p class="quote" id="r-${id}">${mark(byId.get(id)['text_' + l].normalize('NFC'), p.occurrences.filter(o => o.sentence_id === id))}</p>`).join('')}</div>`;
    }).join('') + (list.length > cap ? `<p class="note">${T.capped(cap)}</p>` : '');
    $('results-wrap').hidden = false;
  }
})();
