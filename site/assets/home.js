// Home page: rows that open in place, and search inside the map (design/DESIGN.md, "Início").
// Without JavaScript each row is a link to its entry and the search form goes to the search page.
// sentences.json is fetched only when someone searches a word that is not an entry; the timeline engine is the same as the
// generator's (timeline.js).
(function () {
  const cfg = JSON.parse(document.getElementById('home-cfg').textContent), l = cfg.lang, root = cfg.root;
  const { timeline, norm } = Timeline;
  const T = {
    pt: { short: 'jan fev mar abr mai jun jul ago set out nov dez'.split(' '), to: ' a ',
      load: 'Carregando os comunicados.', fail: 'Não foi possível carregar os comunicados. Recarregue a página.',
      none: (q, n) => `<b>${q}</b> não aparece em nenhum dos ${n} comunicados. Tente o começo da palavra.`,
      variant: (a, k, n) => `Contagem da expressão exata. O verbete ${a} reúne variações e está em ${k === n ? 'todos os' : k + ' dos'} ${n} comunicados.`,
      count: (k, n) => k === n ? `Em todos os ${n} comunicados` : `Em ${k} dos ${n} comunicados`, all: n => `em todos os ${n}`, since: 'no texto desde ', back: 'de volta desde ', left: 'saiu em ',
      read: 'Ler todas as frases', clear: 'Limpar busca', cleared: 'Busca limpa.', result: 'Resultado da busca' },
    en: { short: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), to: ' to ',
      load: 'Loading the statements.', fail: 'The statements could not be loaded. Please reload the page.',
      none: (q, n) => `<b>${q}</b> does not appear in any of the ${n} statements. Search reads the official English text: try the first letters of an English word.`,
      variant: (a, k, n) => `Count of the exact expression. The entry ${a} groups variations and is in ${k === n ? 'all' : k + ' of the'} ${n} statements.`,
      count: (k, n) => k === n ? `In all ${n} statements` : `In ${k} of the ${n} statements`, all: n => `in all ${n}`, since: 'in the text since ', back: 'back since ', left: 'dropped in ',
      read: 'Read all the sentences', clear: 'Clear search', cleared: 'Search cleared.', result: 'Search result' }
  }[l];
  const $ = id => document.getElementById(id), h = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const pc = x => (x * 100).toFixed(3) + '%', my = d => T.short[d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
  const found = $('found'), live = $('map-status'), input = $('q');

  // ---- Rows: the link becomes a button that opens the panel in place. One open at a time.
  let openRow = null;
  const set = (tr, on) => { tr.classList.toggle('is-open', on); tr.querySelector('.panel').hidden = !on; tr.querySelector('.row').setAttribute('aria-expanded', String(on)); };
  const toggle = (tr, on = !tr.classList.contains('is-open')) => { if (openRow && openRow !== tr) set(openRow, false); set(tr, on); openRow = on ? tr : null; fit(); if (on) reveal(tr); };
  // Brings an opened row, or a search result, into view: in the list, where it scrolls (from 760 px), then in the window,
  // on phones below the stuck years. If all of it fits, its buttons end up visible; if not, its top does.
  const rows = $('rows'), inner = () => getComputedStyle(rows).overflowY === 'auto';
  function reveal(el) {
    const gap = 4, shift = (r, top, bottom) => r.top < top ? r.top - top : r.bottom > bottom ? Math.min(r.bottom - bottom, r.top - top) : 0;
    const v = rows.getBoundingClientRect(), box = inner();
    if (box) rows.scrollTop += shift(el.getBoundingClientRect(), v.top, v.bottom);
    const r = el.getBoundingClientRect(), seen = box ? { top: Math.max(r.top, v.top), bottom: Math.min(r.bottom, v.bottom) } : r;
    const dy = shift(seen, (box ? 0 : document.querySelector('.mhead').offsetHeight) + gap, window.innerHeight - gap);
    if (dy) window.scrollBy(0, dy);
  }
  // The list as it scrolls. fit: with nothing open, its height ends in the middle of a row, so that it shows there are
  // more. edge: the fade at the bottom goes away at the end of the list, and a list that does not scroll takes no focus.
  function edge() {
    const over = inner() && rows.scrollHeight > rows.clientHeight + 1;
    rows.parentElement.classList.toggle('fade', over && rows.scrollTop + rows.clientHeight < rows.scrollHeight - 2);
    if (over) rows.tabIndex = 0; else rows.removeAttribute('tabindex');
  }
  function fit() {
    if (openRow || !found.hidden) return edge();
    rows.style.maxHeight = '';
    if (inner() && rows.scrollHeight > rows.clientHeight + 1) {
      const top = rows.getBoundingClientRect().top - rows.scrollTop, h = rows.clientHeight;
      const mid = [...rows.querySelectorAll('.row')].map(x => { const r = x.getBoundingClientRect(); return r.top + r.height / 2 - top; }).filter(m => m <= h).at(-1);
      if (mid) rows.style.maxHeight = mid + 'px';
    }
    edge();
  }
  rows.addEventListener('scroll', edge, { passive: true });
  window.addEventListener('resize', () => { rows.style.maxHeight = ''; fit(); });
  document.fonts?.ready.then(fit);
  for (const tr of document.querySelectorAll('.trow')) {
    const a = tr.querySelector('a.row'), panel = tr.querySelector('.panel'), b = document.createElement('button');
    b.type = 'button'; b.className = 'row'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', panel.id);
    b.append(...a.childNodes); a.replaceWith(b);
    b.addEventListener('click', () => toggle(tr));
    tr.querySelector('.close').addEventListener('click', () => { toggle(tr, false); b.focus(); });
  }

  // ---- Search: the result is the first row of the map. The address keeps the search (/?q=).
  let data = null;
  const load = () => data || (data = Promise.all(['meetings', 'sentences'].map(n => fetch(root + 'v1/' + n + '.json').then(r => { if (!r.ok) throw r.status; return r.json(); }))));
  const strip = (segs, N, exit) => `<span class="strip" aria-hidden="true">${segs.map(s => `<span class="seg" style="left:${pc(s.a / N)};width:calc(${pc((s.b - s.a + 1) / N)} - 1px)"></span>`).join('')}${exit != null ? `<span class="exit" style="left:${pc(exit / N)}"></span>` : ''}</span>`;
  const more = (href, count) => `<p class="more"><a class="btn dark" href="${h(href)}">${T.read}</a><button type="button" class="btn line clear">${T.clear}</button><span class="fc">${h(count)}</span></p>`;
  function show(html, said) {
    found.innerHTML = html; found.hidden = false; live.textContent = said;
    found.querySelector('.clear')?.addEventListener('click', clear);
    fit(); reveal(found);
  }
  function clear() {
    found.hidden = true; found.innerHTML = ''; input.value = ''; live.textContent = T.cleared; fit();
    history.replaceState(null, '', location.pathname); input.focus();
  }
  function go(q) {
    q = q.trim(); if (q.length < 2) return;
    history.replaceState(null, '', '?q=' + encodeURIComponent(q));
    if (openRow) toggle(openRow, false);
    const k = norm(q).replace(/\s+/g, ' '), t = cfg.terms.find(x => x.names.includes(k));
    if (t) return entry(t);
    show(`<p class="none">${T.load}</p>`, T.load);
    load().then(([R, F]) => free(q, R, F)).catch(() => show(`<p class="none">${T.fail}</p>`, T.fail));
  }
  // An entry's name: its band, status and wordings, as in its row.
  function entry(t) {
    const tr = $('t-' + t.slug), leg = tr.querySelector('.row .leg').lastChild.textContent, count = tr.dataset.count;
    show(`<div class="fhead"><span class="fname">${h(t.name)}</span><span class="fcount">${t.present === t.total ? '' : `<span class="c">${h(count)}; </span>`}${h(leg)}</span><span class="fband">${tr.querySelector('.row .strip').outerHTML}</span></div>`
      + tr.querySelector('.wrows').outerHTML + more(root + t.href, count), `${t.name}: ${count}${t.present === t.total ? '' : '; ' + leg}`);
  }
  // Any other word: band, status and the 3 most recent excerpts, 6 words on each side of the match.
  function free(q, R, F) {
    const P = timeline(R, F, { free: 1, pt: { name: q }, en: { name: q } }, l).points, N = P.length;
    const ok = P.map((_, i) => i).filter(i => P[i].state !== 'pending_translation'), has = i => P[i].occurrences.length > 0, on = ok.filter(has);
    // Notice when the search is a variant counted in an entry, as on the search page.
    const v = Timeline.variantOf(q, l), e = v && cfg.terms.find(x => x.slug === v.slug);
    const notice = e ? `<p class="variant">${T.variant(`<a href="${h(root + e.href)}">${h(e.name)}</a>`, e.present, e.total)}</p>` : '', said = e ? ' ' + T.variant(e.name, e.present, e.total) : '';
    if (!on.length) return show(`<p class="none">${T.none(h(q), ok.length)}</p>${notice}`, T.none(q, ok.length).replace(/<\/?b>/g, '') + said);
    const segs = []; for (const i of on) { const s = segs.at(-1); if (s && s.b === i - 1) s.b = i; else segs.push({ a: i, b: i }); }
    const lastOn = on.at(-1), exit = lastOn === ok.at(-1) ? null : ok[ok.indexOf(lastOn) + 1];
    let status;
    if (on.length === ok.length) status = T.all(ok.length);
    else if (exit != null) status = T.left + my(R[exit].date);
    else { let j = ok.indexOf(lastOn); while (j > 0 && has(ok[j - 1])) j--; status = (on[0] < ok[j] ? T.back : T.since) + my(R[ok[j]].date); }
    const byId = new Map(F.map(f => [f.id, f])), ex = [];
    for (const i of on.slice().reverse()) {
      const o = P[i].occurrences[0], x = Timeline.excerpt(byId.get(o.sentence_id)['text_' + l].normalize('NFC'), o.start, o.end);
      const e = { pre: x.pre, m: x.match, post: x.post }, key = e.pre + e.m + e.post, z = ex.at(-1);
      if (z && z.key === key) z.ms.unshift(i); else { if (ex.length === 3) break; ex.push({ ...e, key, ms: [i] }); }
    }
    const when = x => x.ms.length > 1 ? my(R[x.ms[0]].date) + T.to + my(R[x.ms.at(-1)].date) : my(R[x.ms[0]].date);
    const count = T.count(on.length, ok.length);
    show(`<div class="fhead"><span class="fname">${h(q)}</span><span class="fcount">${on.length === ok.length ? '' : `<span class="c">${h(count)}; </span>`}${h(status)}</span><span class="fband">${strip(segs, N, exit)}</span></div>${notice}`
      + ex.map(x => `<div class="ex"><span class="when">${when(x)}</span><span class="quote">${h(x.pre)}<strong class="hl">${h(x.m)}</strong>${h(x.post)}</span></div>`).join('')
      + more(root + cfg.search + '?q=' + encodeURIComponent(q), count), `${q}: ${count}${on.length === ok.length ? '' : '; ' + status}.${said}`);
  }
  fit();
  $('map-search').addEventListener('submit', e => { e.preventDefault(); go(input.value); });
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) { input.value = q0; go(q0); }
})();
