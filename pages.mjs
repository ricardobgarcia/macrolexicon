// HTML pages of site/, from the same data as site/v1/. Called by build.mjs: the pages are never edited by hand.
// Layout, colors and wording follow design/DESIGN.md. Every number, list and quote comes from the data passed in;
// our own text only counts (how many, which, since when) and never interprets a change.
import fs from 'node:fs';
import { CODES } from './projections.mjs';
const { diffWords, norm, units, plain } = globalThis.Timeline, Timeline = globalThis.Timeline;

export const ORIGIN = 'https://macrolexicon.org';
const SITE = 'site/', LANGS = ['pt', 'en'];
// Rewritten sentences: word marks only for pairs at least this similar (the pairing threshold itself is SIMILARITY, 0.5).
const MARK_FROM = 0.65;
const L = (l, pt, en) => l === 'pt' ? pt : en;
const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Text of an HTML fragment: no tags, numeric entities (as h writes them) decoded.
const textOf = s => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pc = x => (x * 100).toFixed(3) + '%';

// ---- Addresses. One page per language; the other language is linked with hreflang. Portuguese, the original, has no prefix.
// GENERATED lists the top folders of site/ that only this file writes; they are emptied on each build.
const termSlug = (t, l) => l === 'pt' ? norm(t.pt.name).replace(/\s+/g, '-') : t.slug;
export const PATH = {
  home: l => L(l, '', 'en/'),
  term: (l, t) => L(l, `verbete/${termSlug(t, 'pt')}/`, `en/term/${t.slug}/`),
  meeting: (l, n) => L(l, `reuniao/${n}/`, `en/meeting/${n}/`),
  search: l => L(l, 'busca/', 'en/search/'),
  data: l => L(l, 'dados/', 'en/data/'),
  docs: l => L(l, 'dados/documentacao/', 'en/data/documentation/'),
  meetings: l => L(l, 'reuniao/', 'en/meeting/'),
  glossary: l => L(l, 'glossario/', 'en/glossary/'),
  how: l => L(l, 'como-ler/', 'en/how-to-read/'),
  about: l => L(l, 'sobre/', 'en/about/'),
  feed: l => L(l, 'feed.xml', 'en/feed.xml'),
  rss: l => L(l, 'rss/', 'en/rss/')
};
// Anchor of a glossary term on the glossary page: its Portuguese name, without accents.
export const glossId = g => 'g-' + norm(g.term_pt).replace(/\s+/g, '-');
// Header menu, in this order on every page (DESIGN.md).
const MENU = [['meetings', 'Reuniões', 'Meetings'], ['glossary', 'Glossário', 'Glossary'], ['how', 'Como ler', 'How to read'], ['data', 'Dados e API', 'Data and API'], ['about', 'Sobre', 'About']];
const SUBTITLE = { pt: 'A linguagem da política monetária, frase por frase', en: 'The language of Brazil’s monetary policy, sentence by sentence' };
const GENERATED = ['en', 'verbete', 'reuniao', 'busca', 'dados', 'glossario', 'como-ler', 'sobre', 'rss', 'share', 'pt'];
// What the site does and does not do: the start of How to read and of its part in llms.txt.
const PRINCIPLE = { pt: 'O Macrolexicon conta e data. Ele mostra quando e quantas vezes cada expressão aparece, mas não diz o que a mudança significa.', en: 'Macrolexicon counts and dates. It shows when and how often each expression appears, but not what a change means.' };
const FEED_TITLE = { pt: 'Reuniões do Copom | Macrolexicon', en: 'Copom meetings | Macrolexicon' };
// The visible links to the feed lead to the page about it (PATH.rss), never to the XML, which browsers show raw.
const RSS_LINK = { pt: 'Novas reuniões por RSS', en: 'New meetings by RSS' };
const SHARE_ALT = { pt: 'Macrolexicon: desde quando o Copom diz isso? Faixas com as expressões dos comunicados do Copom desde 2016.', en: 'Macrolexicon: since when has the Copom said that? Bands with the expressions in Copom statements since 2016.' };
const other = l => l === 'pt' ? 'en' : 'pt';
const HTML_LANG = { pt: 'pt-BR', en: 'en' };

// ---- Dates and numbers.
const MONTHS = {
  pt: { long: 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '), short: 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ') },
  en: { long: 'January February March April May June July August September October November December'.split(' '), short: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ') }
};
const ym = d => [+d.slice(0, 4), +d.slice(5, 7) - 1];
const month = (d, l) => MONTHS[l].long[ym(d)[1]];
const monthYear = (d, l) => L(l, `${month(d, l)} de ${ym(d)[0]}`, `${month(d, l)} ${ym(d)[0]}`);
const shortMY = (d, l) => `${MONTHS[l].short[ym(d)[1]]} ${ym(d)[0]}`;
const fullDate = (d, l) => L(l, `${+d.slice(8)} de ${month(d, l)} de ${ym(d)[0]}`, `${month(d, l)} ${+d.slice(8)}, ${ym(d)[0]}`);
const shortDate = (d, l) => L(l, `${+d.slice(8)} ${MONTHS.pt.short[ym(d)[1]]} ${ym(d)[0]}`, `${MONTHS.en.short[ym(d)[1]]} ${+d.slice(8)}, ${ym(d)[0]}`);
const num = (v, c, l) => L(l, v.toFixed(c).replace('.', ','), v.toFixed(c));
const pct = (v, l) => num(v, 2, l) + '%';
const pp = (x, l) => `${num(Math.abs(x), 2, l)} ${L(l, Math.abs(x) >= 2 ? 'pontos' : 'ponto', Math.abs(x) > 1 ? 'percentage points' : 'percentage point')}`;
// What a group of votes proposed: "Manter", "Reduzir 0,25 ponto". Also used by the MCP server (mcp.mjs).
export const proposal = (x, l) => x === 0 ? L(l, 'Manter', 'Hold') : x < 0 ? L(l, `Reduzir ${pp(x, l)}`, `Cut by ${pp(x, l)}`) : L(l, `Elevar ${pp(x, l)}`, `Raise by ${pp(x, l)}`);
// Said next to the IBGE indicators, on the page of a meeting and by the MCP server.
export const INDICATORS_NOTE = { pt: 'Indicadores já publicados no dia da reunião. Estar lado a lado não significa que um causou o outro.', en: 'Indicators already published on the day of the meeting. Appearing side by side does not mean one caused the other.' };
// Nouns that follow a count. In "k de n frases" / "k of n sentences" the noun agrees with n; the verb, in the caller, with k.
const sentenceWord = (n, l) => L(l, n === 1 ? 'frase' : 'frases', n === 1 ? 'sentence' : 'sentences');
const kOfN = (k, n, l) => L(l, `${k} de ${n} ${sentenceWord(n, l)}`, `${k} of ${n} ${sentenceWord(n, l)}`);
// "Nenhuma das 18 frases mudou"; with a single sentence, "A única frase não mudou".
const noneChanged = (n, l) => n === 1 ? L(l, 'a única frase não mudou', 'the only sentence did not change') : L(l, `nenhuma das ${n} frases mudou`, `none of the ${n} sentences changed`);
const statements = (n, l) => L(l, n === 1 ? '1 comunicado' : `${n} comunicados`, n === 1 ? '1 statement' : `${n} statements`);
const ordinal = (n, l) => L(l, `${n}ª`, n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'));
// Small numbers in words, as the votes block writes them ("Os sete membros", "All seven members").
const WORDS = { pt: 'zero um dois três quatro cinco seis sete oito nove dez onze doze'.split(' '), en: 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ') };
const words = (n, l) => WORDS[l][n] ?? String(n);
const list = (xs, l) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + L(l, ' e ', ' and ') + xs.at(-1);
// Months of a run of statements: "Junho de 2023", "Março e maio de 2023", "Dezembro de 2024 a setembro de 2026".
function period(a, b, n, l) {
  if (a === b || a.slice(0, 7) === b.slice(0, 7)) return cap(monthYear(a, l));
  const and = n === 2 ? L(l, ' e ', ' and ') : L(l, ' a ', ' to ');
  return cap(a.slice(0, 4) === b.slice(0, 4) ? month(a, l) + and + monthYear(b, l) : monthYear(a, l) + and + monthYear(b, l));
}

// ---- English pages: whether a term is in a statement follows the Portuguese original (map, entry, meeting).
// The English wordings still come from timeline_en. Where the Portuguese has the term and the aligned English sentences
// do not (the official translation uses other words), the point keeps those sentence ids in `other`. Pages only:
// timeline_en in the API does not change.
export function followPt(pt, en, sent) {
  const points = []; let last = null, seen = false;
  pt.points.forEach((p, i) => {
    const e = en.points[i];
    if (e.state === 'pending_translation') { points.push({ ...e, other: [] }); return; }
    if (e.occurrences.length && !p.occurrences.length) throw Error(`English has a term the Portuguese lacks (${e.meeting})`);
    const on = p.occurrences.length > 0, other = on && !e.occurrences.length ? [...new Set(p.occurrences.map(o => o.sentence_id))] : [];
    const key = other.length ? 'other|' + other.map(id => norm(sent.get(id).text_en)).join('|') : e.wordings.map(norm).sort().join('|');
    let state;
    if (!on) state = last?.on ? 'left' : seen ? 'absent' : 'not_yet';
    else if (last === null) state = 'series_start';
    else if (!last.on) state = seen ? 'returned' : 'entered';
    else state = last.key === key ? 'same' : 'changed';
    if (on) seen = true;
    last = { on, key };
    points.push({ ...e, state, other });
  });
  return { points, wordings: en.wordings };
}

// ---- A term's timeline in one language, as the pages need it.
// Statements awaiting the official English translation are skipped: they neither break nor extend a run.
export function info(tl) {
  const P = tl.points, N = P.length, has = i => P[i].occurrences.length > 0 || P[i].other?.length > 0;
  const idx = P.map((_, i) => i).filter(i => P[i].state !== 'pending_translation'), last = idx.at(-1);
  const segs = [];
  P.forEach((p, i) => { if (has(i)) { const s = segs.at(-1); if (s && s.b === i - 1) s.b = i; else segs.push({ a: i, b: i }); } });
  const runStart = i => { let j = idx.indexOf(i); while (j > 0 && has(idx[j - 1])) j--; return idx[j]; };
  const run = i => has(i) ? idx.indexOf(i) - idx.indexOf(runStart(i)) + 1 : 0;
  const present = idx.filter(has).length;
  let status, since = null, exit = null, len = 0;
  if (!present) status = 'never';
  else if (has(last)) { since = runStart(last); len = run(last); status = present === idx.length ? 'all' : idx.some(i => i < since && has(i)) ? 'back' : 'since'; }
  else { const lp = idx.filter(has).at(-1); exit = idx[idx.indexOf(lp) + 1]; len = run(lp); status = 'left'; }
  // Blocks: runs of statements with the same wording and absences (blocks in timeline.js, shared with the search page).
  const blocks = Timeline.blocks(P, has);
  return { P, N, has, idx, last, segs, present, total: idx.length, status, since, exit, len, run, runStart, blocks };
}

// Where an occurrence's wording starts and ends in its sentence, and whether the sentence goes on before or after it.
const joinW = o => [o.before, o.match, o.after].filter(Boolean).join(' ');
function cut(s, o) {
  let a = o.before ? o.start - o.before.length - 1 : o.start, b = o.after ? o.end + 1 + o.after.length : o.end;
  if (o.before && s.slice(a, o.start) !== o.before + ' ') throw Error(`Wording does not match its sentence (${o.sentence_id}): ${o.before}`);
  if (o.after && s.slice(o.end, b) !== ' ' + o.after) throw Error(`Wording does not match its sentence (${o.sentence_id}): ${o.after}`);
  return { a, b, pre: /\S/.test(s.slice(0, a)), post: /[^\s.;:,!?)”"’]/.test(s.slice(b)) };
}
// The wording, with "…" where the sentence was cut and the expression highlighted.
function quote(s, o) {
  const c = cut(s, o);
  return (c.pre ? '…' : '') + h(s.slice(c.a, o.start)) + `<strong class="hl">${h(s.slice(o.start, o.end))}</strong>` + h(s.slice(o.end, c.b)) + (c.post ? '…' : '');
}
// Context around a wording, for display only (the wording, the blocks and the API do not change): up to 8 words before and
// after, stopping at punctuation (a comma or period between digits, as in "13,75", does not stop). In a block of several
// statements, only the context they all share is shown, and "…" marks where any of them goes on.
const STOP = /(?<!\d)[,.](?!\d)|[;:()·–—!?]/, wordy = w => /[\p{L}\p{N}]/u.test(w), CTX = 8;
function shared(list) {
  const parts = list.map(({ s, o }) => { const c = cut(s, o), pre = s.slice(0, c.a), post = s.slice(c.b);
    return { s, o, c, pre, post, bw: pre.split(STOP).pop().trim().split(' ').filter(Boolean).slice(-CTX), aw: post.split(STOP)[0].trim().split(' ').filter(Boolean).slice(0, CTX) }; });
  let kb = Math.min(...parts.map(x => x.bw.length)), ka = Math.min(...parts.map(x => x.aw.length));
  while (kb && parts.some(x => x.bw.slice(-kb).join(' ') !== parts[0].bw.slice(-kb).join(' '))) kb--;
  while (ka && parts.some(x => x.aw.slice(0, ka).join(' ') !== parts[0].aw.slice(0, ka).join(' '))) ka--;
  const x = parts[0], bw = kb ? x.bw.slice(-kb) : [], aw = x.aw.slice(0, ka);
  const more = (t, k) => t.trim().split(' ').filter(wordy).length > k;
  return (parts.some(y => more(y.pre, bw.filter(wordy).length)) ? '…' : '') + (bw.length ? `<span class="ctx">${h(bw.join(' '))} </span>` : '')
    + h(x.s.slice(x.c.a, x.o.start)) + `<strong class="hl">${h(x.s.slice(x.o.start, x.o.end))}</strong>` + h(x.s.slice(x.o.end, x.c.b))
    + (aw.length ? `<span class="ctx"> ${h(aw.join(' '))}</span>` : '') + (parts.some(y => more(y.post, aw.filter(wordy).length)) ? '…' : '');
}
// The words before the wording, then the wording struck through: what left the text.
function struck(s, o) {
  const c = cut(s, o), w = s.slice(0, c.a).trim().split(' ').filter(Boolean), k = 10;
  return (w.length > k ? '…' : '') + h(w.slice(-k).join(' ')) + (w.length ? ' ' : '') + '<s>' + h(s.slice(c.a, c.b)) + '</s>' + (c.post ? '…' : '');
}
// What left the text with an expression: the whole passage taken out, struck through, after up to 10 words before it.
// prev is the sentence that had the expression, o its occurrence, next the sentence paired with it in the following
// statement (null if the sentence was removed: then the whole sentence is struck). Without a removed passage around the
// expression, or for a pair too different for word marks (below MARK_FROM), it falls back to struck (the wording).
function struckPassage(prev, o, next) {
  const P = plain(prev), shift = prev.normalize('NFC').indexOf(P), a = o.start - shift, b = o.end - shift;
  let x = 0, y = P.length;
  if (next != null) {
    // Only when every token of the expression was taken out, in one stretch.
    const ops = diffWords(prev, next).filter(t => t.op !== '+'), hit = ops.map((t, k) => t.at < b && t.at + t.w.length > a ? k : -1).filter(k => k >= 0);
    if (!hit.length || shift < 0) return struck(prev, o);
    let i = hit[0], j = hit.at(-1);
    if (ops.slice(i, j + 1).some(t => t.op === '=')) return struck(prev, o);
    while (i > 0 && ops[i - 1].op === '-') i--;
    while (j < ops.length - 1 && ops[j + 1].op === '-') j++;
    x = ops[i].at; y = ops[j].at + ops[j].w.length;
  }
  const w = P.slice(0, x).trim().split(' ').filter(Boolean), k = 10;
  return (w.length > k ? '…' : '') + h(w.slice(-k).join(' ')) + (w.length ? ' ' : '') + '<s>' + h(P.slice(x, y)) + '</s>' + (/[^\s.;:,!?)”"’]/.test(P.slice(y)) ? '…' : '');
}
// One side of a word-level difference, with long unchanged stretches shortened to "…". Punctuation is a token of its
// own, so a mark never takes in a comma or period that did not change; spaces follow the side's own text.
function side(ops, keep) {
  const K = 6, n = ops.length, d = new Array(n).fill(Infinity), sp = keep === '-' ? 'sa' : 'sb', word = o => /[\p{L}\p{N}]/u.test(o.w);
  for (let i = 0, k = Infinity; i < n; i++) { k = ops[i].op === '=' ? k + word(ops[i]) : 0; d[i] = k; }
  for (let i = n - 1, k = Infinity; i >= 0; i--) { k = ops[i].op === '=' ? k + word(ops[i]) : 0; d[i] = Math.min(d[i], k); }
  let out = '', gap = false, open = false;
  const close = () => { if (open) { out += keep === '-' ? '</span>' : '</strong>'; open = false; } };
  ops.forEach((o, i) => {
    if (o.op !== '=' && o.op !== keep) return;
    if (o.op === '=' && d[i] > K) { close(); if (!gap) { out += ' …'; gap = true; } return; }
    const space = o[sp] || gap ? ' ' : '';
    gap = false;
    if (o.op === keep && !open) { out += space + (keep === '-' ? '<span class="del">' : '<strong class="ins">'); open = true; out += h(o.w); return; }
    if (o.op === '=') close();
    out += space + h(o.w);
  });
  close();
  return out.trim().replace(/^… /, '…').replace(/ …$/, '…');
}

// ---- Shared pieces.
const ticks = ms => Timeline.axis(ms).ticks, years = ms => `--years:${Timeline.axis(ms).lines}`;
function strip(I, cls = '') {
  return `<span class="strip${cls}" aria-hidden="true">${I.segs.map(s => `<span class="seg" style="left:${pc(s.a / I.N)};width:calc(${pc((s.b - s.a + 1) / I.N)} - 1px)"></span>`).join('')}${I.status === 'left' ? `<span class="exit" style="left:${pc(I.exit / I.N)}"></span>` : ''}</span>`;
}
function legend(I, ms, l) {
  switch (I.status) {
    case 'all': return L(l, `em todos os ${I.total}`, `in all ${I.total}`);
    case 'since': return L(l, 'no texto desde ', 'in the text since ') + shortMY(ms[I.since].date, l);
    case 'back': return L(l, 'de volta desde ', 'back since ') + shortMY(ms[I.since].date, l);
    case 'left': return L(l, 'saiu em ', 'dropped in ') + shortMY(ms[I.exit].date, l);
    default: return L(l, 'não aparece', 'not found');
  }
}
const stripText = (I, ms, l) => I.present === I.total ? inOf(I.present, I.total, l) : L(l, `${I.present} de ${I.total} comunicados; `, `${I.present} of ${I.total} statements; `) + legend(I, ms, l);
// "6 de 18 frases mudaram"; with new sentences among them, "16 de 18 frases são novas ou mudaram".
// In English the verb "are" stays only in running text (prose: the card on the home page), not in headings and titles.
const changedText = (k, n, c, l, prose) => kOfN(k, n, l) + ' ' + (c.counts.new ? (k === 1 ? L(l, 'é nova', prose ? 'is new' : 'new') : L(l, 'são novas ou mudaram', prose ? 'are new or changed' : 'new or changed'))
  : L(l, k === 1 ? 'mudou' : 'mudaram', 'changed'));
const inOf = (k, n, l) => k === n ? L(l, `Em todos os ${n} comunicados`, `In all ${n} statements`) : L(l, `Em ${k} dos ${n} comunicados`, `In ${k} of the ${n} statements`);
// Source of a definition, from source_title, one field for both languages. On the English page the title of a document stays in Portuguese; its kind, when it has no title
// of its own, and its date are in English.
function source(g, l) {
  if (l === 'pt') return h(g.source_title);
  return g.source_title.split(', ').map((x, i) => {
    let m;
    if (i === 0 || /^\d{4}$/.test(x)) return h(x);
    if (m = x.match(/^([a-z]{3})\. (\d{4})$/)) { const k = MONTHS.pt.short.indexOf(m[1]); if (k < 0) throw Error('glossary.csv: bad month in ' + g.source_title); return `${MONTHS.en.short[k]} ${m[2]}`; }
    if (m = x.match(/^ata da (\d+)ª reunião$/)) return `minutes of the ${ordinal(+m[1], 'en')} meeting`;
    if (x === 'apresentação ao Senado') return 'presentation to the Senate';
    if (/^[a-z]/.test(x)) throw Error('glossary.csv: no English for the source ' + g.source_title);
    return `<span lang="pt-BR">${h(x)}</span>`;
  }).join(', ');
}
const quoteText = l => L(l, 'As letras com serifa são sempre palavras do Copom.', 'Serif type is always the Copom’s own words.');

// section: the menu item this page belongs to (underlined; aria-current="page" on its own page). abs: links from the
// site root (404.html, served at any address). notFound: the language buttons go to the two home pages, and the
// current one is marked without claiming to be this page.
// head: extra elements at the end of <head> (the data page's JSON-LD).
function layout({ l, path, alt, title, desc, body, noindex = false, scripts = [], section = null, abs = false, notFound = false, head = '' }) {
  const root = abs ? '/' : '../'.repeat(path.split('/').length - 1), url = p => ORIGIN + '/' + p;
  const menu = MENU.map(([k, pt, en]) => { const p = PATH[k](l), cur = k === section ? (p === path ? ' aria-current="page"' : ' aria-current="true"') : ''; return `<a href="${root + p}"${cur}>${L(l, pt, en)}</a>`; }).join('');
  const langLink = k => { const p = notFound ? PATH.home(k) : k === l ? path : alt; return p == null ? '' : `<a href="${root + p || './'}" hreflang="${HTML_LANG[k]}" lang="${HTML_LANG[k]}"${k === l ? (notFound ? ' aria-current="true"' : ' aria-current="page"') : ''}>${k.toUpperCase()}<span class="sr"> – ${k === 'pt' ? 'Português' : 'English'}</span></a>`; };
  const alts = alt == null ? '' : LANGS.map(k => `<link rel="alternate" hreflang="${HTML_LANG[k]}" href="${url(k === l ? path : alt)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${url(l === 'pt' ? path : alt)}">`;
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[l]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(title)}</title>
<meta name="description" content="${h(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(path)}">`}
${alts}
${noindex ? '' : `<meta property="og:url" content="${url(path)}">\n`}<meta property="og:title" content="${h(title)}">
<meta property="og:description" content="${h(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${L(l, 'pt_BR', 'en_US')}">
${alt == null ? '' : `<meta property="og:locale:alternate" content="${L(l, 'en_US', 'pt_BR')}">\n`}<meta property="og:image" content="${ORIGIN}/assets/share-${l}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${h(SHARE_ALT[l])}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${root}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${root}assets/apple-touch-icon.png">
<link rel="preload" href="${root}fonts/hanken-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/site.css">
<link rel="alternate" type="application/rss+xml" title="${h(FEED_TITLE[l])}" href="${root + PATH.feed(l)}">
${head}</head>
<body>
<a class="skip" href="#main">${L(l, 'Pular para o conteúdo', 'Skip to content')}</a>
<header class="top"><div class="wrap topbar"><a class="brand" href="${root + PATH.home(l) || './'}"><b>Macrolexicon</b><span>${SUBTITLE[l]}</span></a>
<nav class="menu" aria-label="${L(l, 'Principal', 'Main')}">${menu}</nav><nav class="lang" aria-label="Idioma / Language">${LANGS.map(langLink).join('')}</nav></div></header>
<main id="main">
${body(root)}
</main>
<footer class="foot"><div class="wrap">
<p>${L(l, `Textos dos comunicados: <a href="https://www.bcb.gov.br/controleinflacao/comunicadoscopom">Banco Central do Brasil</a>. IPCA e desemprego: <a href="https://www.ibge.gov.br/">IBGE</a>.`,
  `Statement texts: <a href="https://www.bcb.gov.br/en/monetarypolicy/copomstatements">Banco Central do Brasil</a>, official English translation. IPCA inflation and unemployment: <a href="https://www.ibge.gov.br/en/">IBGE</a>.`)} <a href="${root + PATH.rss(l)}">${RSS_LINK[l]}</a>.</p>
<p>${L(l, 'Projeto independente, sem vínculo com o Banco Central do Brasil. Não é recomendação de investimento.', 'Independent project, not affiliated with the Banco Central do Brasil. Not investment advice.')}</p>
</div></footer>
${scripts.map(s => `<script src="${root + s}"></script>`).join('\n')}
</body>
</html>
`;
}

// ---- Pages.
export function buildPages({ meetings, sentences, context, terms, changes, generated, release, annexes, notes, votes, glossary, api, projections }) {
  const ms = meetings, N = ms.length, last = N - 1;
  const byMeeting = new Map(ms.map(r => [r.meeting, []]));
  for (const s of sentences) byMeeting.get(s.meeting).push(s);
  const sent = new Map(sentences.map(s => [s.id, s]));
  const has = (r, l) => l === 'pt' || r.text_en_status === 'available';
  const text = (s, l) => s['text_' + l].normalize('NFC');
  // The comparison published in /v1/changes/, made once by build.mjs.
  // One classification, the Portuguese one, for both languages. In English it needs the previous statement in English too.
  const comparison = (i, l) => l === 'pt' || (i > 0 && has(ms[i - 1], 'en')) ? changes.get(ms[i].meeting) : null;
  // Timelines as the pages show them: in English, presence follows the Portuguese (followPt).
  const TL = {}, I = {};
  for (const T of terms) { TL[T.t.slug + 'pt'] = T.pt; TL[T.t.slug + 'en'] = followPt(T.pt, T.en, sent); }
  for (const T of terms) for (const l of LANGS) I[T.t.slug + l] = info(TL[T.t.slug + l]);
  // The official translation uses other words: the aligned English sentences, whole.
  const otherWords = (ids, l) => `<p class="when">${L(l, 'A tradução oficial usa outras palavras.', 'Here the official translation uses other words for the term.')}</p>` + ids.map(id => `<p class="quote">${h(text(sent.get(id), l).replace(/^·\s*/, ''))}</p>`).join('');
  const name = (T, l) => T.t[l].name;
  const indicator = (r, k) => context.filter(c => c.meeting === r.meeting && c.indicator === k).sort((a, b) => a.published_on < b.published_on ? 1 : -1)[0];
  const lastOf = l => { let i = last; while (!has(ms[i], l)) i--; return i; };
  let count = 0;
  // ---- Votes (votes.csv). The score counts first those who voted with the decision, then the others. Nothing here
  // says why a member voted otherwise.
  const score = (r, l) => r.votes_for == null ? null : `${r.votes_for} ${L(l, 'a', 'to')} ${r.votes_against}`;
  function votesBlock(r, l) {
    const vs = votes.filter(v => v.meeting === r.meeting);
    if (!vs.length) return `<h2 id="votos">${L(l, 'Votos', 'Votes')}</h2><p class="note">${L(l, 'sem dado', 'no data')}</p>`;
    const groups = [];
    for (const v of [...vs.filter(v => v.vote === 'with_decision'), ...vs.filter(v => v.vote !== 'with_decision')]) {
      let g = groups.find(x => x.x === v.selic_change_pp && x.with === (v.vote === 'with_decision'));
      if (!g) groups.push(g = { x: v.selic_change_pp, with: v.vote === 'with_decision', vs: [] });
      g.vs.push(v);
    }
    const n = vs.length, rate = pct(r.selic_rate, l);
    const act = (x, full) => x === 0 ? L(l, `manter a Selic${full ? ' em ' + rate : ''}`, `hold the Selic rate${full ? ' at ' + rate : ''}`)
      : L(l, `${x < 0 ? 'reduzir' : 'elevar'} a Selic em ${pp(x, l)}${full ? ', para ' + rate : ''}`, `${x < 0 ? 'cut' : 'raise'} the Selic rate by ${pp(x, l)}${full ? ', to ' + rate : ''}`);
    let sum;
    if (groups.length === 1) sum = L(l, `Os ${words(n, l)} membros votaram por ${act(groups[0].x, true)}.`, `All ${words(n, l)} members voted to ${act(groups[0].x, true)}.`);
    else if (groups.every(g => Math.sign(g.x) === Math.sign(groups[0].x) && g.x !== 0)) sum = L(l, `Os ${words(n, l)} votaram por ${groups[0].x < 0 ? 'reduzir' : 'elevar'} a Selic, em tamanhos diferentes.`, `All ${words(n, l)} voted to ${groups[0].x < 0 ? 'cut' : 'raise'} the Selic rate, by different amounts.`);
    else sum = groups.map((g, k) => k === 0 ? L(l, `${cap(words(g.vs.length, l))} ${g.vs.length === 1 ? 'votou' : 'votaram'} por ${act(g.x, true)}`, `${cap(words(g.vs.length, l))} voted to ${act(g.x, true)}`) : L(l, `${words(g.vs.length, l)}, por ${act(g.x, false)}`, `${words(g.vs.length, l)} to ${act(g.x, false)}`)).join(L(l, ' e ', ', and ')) + '.';
    const sq = groups.flatMap(g => g.vs.map(() => `<span${g.with ? ' class="on"' : ''}></span>`)).join('');
    return `<h2 id="votos">${L(l, 'Votos', 'Votes')}: ${score(r, l)}</h2><p class="note">${sum}</p><div class="vsq" aria-hidden="true">${sq}</div>`
      + groups.map(g => `<h3>${proposal(g.x, l)}</h3><ul class="members">${g.vs.map(v => `<li>${h(v.member)}${v.role === 'chair' ? ` <span>${L(l, 'presidente', 'chair')}</span>` : ''}</li>`).join('')}</ul>`).join('');
  }
  const write = (path, html) => { fs.mkdirSync(SITE + path, { recursive: true }); fs.writeFileSync(SITE + path + 'index.html', html); count++; };
  for (const d of GENERATED) fs.rmSync(SITE + d, { recursive: true, force: true });

  // Selic in steps, on the same horizontal positions as the statements. Labels: first value, minimum and last.
  function selic(l) {
    const v = ms.map(r => r.selic_rate), lo = Math.min(...v), hi = Math.max(...v), y = x => hi === lo ? 50 : 12 + (hi - x) / (hi - lo) * 80;
    const d = 'M0 ' + y(v[0]).toFixed(2) + v.map((x, i) => (i ? ` V${y(x).toFixed(2)}` : '') + ` H${((i + 1) / N * 100).toFixed(3)}`).join('');
    const iMin = v.indexOf(lo), iMax = v.indexOf(hi), at = i => `${pct(v[i], l)} ${L(l, 'em', 'in')} ${monthYear(ms[i].date, l)}`;
    const aria = L(l, 'Selic decidida: ', 'Selic rate decided: ') + list([at(0), L(l, 'mínimo de ', 'low of ') + at(iMin), L(l, 'máximo de ', 'high of ') + at(iMax), at(last)], l);
    const x = Math.min(92, Math.max(8, (iMin + 0.5) / N * 100));
    return `<div class="selic"><h3>${L(l, 'Selic decidida (% ao ano)', 'Selic rate decided (% a year)')}</h3><div class="chart"><svg role="img" aria-label="${h(aria)}" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#ffffff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><span class="v0" aria-hidden="true">${pct(v[0], l)}</span><span class="vmin" aria-hidden="true" style="left:${x.toFixed(1)}%">${pct(lo, l)}</span><span class="vlast" aria-hidden="true">${pct(v[last], l)}</span></div><span></span></div>`;
  }

  // An entry in the settings of the two searches. present and total are for the notice about a variant (variantOf in timeline.js).
  const termCfg = (T, l) => ({ slug: T.t.slug, name: name(T, l), href: PATH.term(l, T.t), present: I[T.t.slug + l].present, total: I[T.t.slug + l].total });

  // What happened to the terms in statement i: left, entered or returned, continued.
  function moves(i, l) {
    const out = { left: [], entered: [], continued: [] };
    for (const T of terms) {
      const X = I[T.t.slug + l], p = X.P[i];
      if (p.state === 'left') out.left.push(T); else if (p.state === 'entered' || p.state === 'returned') out.entered.push(T);
      else if (p.state === 'same' || p.state === 'changed') out.continued.push(T);
    }
    return out;
  }
  // Texts shared by the meeting page, the list of meetings and the feeds.
  // "283ª reunião. Selic mantida em 13,75% ao ano, por 7 votos a 0."
  function decisionText(r, l) {
    const dec = { hold: L(l, 'mantida em', 'held at'), cut: L(l, 'reduzida para', 'cut to'), raise: L(l, 'elevada para', 'raised to') }[r.decision];
    return `${ordinal(r.meeting, l)} ${L(l, 'reunião', 'meeting')}. ${L(l, 'Selic', 'Selic rate')} ${dec} ${pct(r.selic_rate, l)} ${L(l, 'ao ano', 'a year')}${r.votes_for == null ? '' : L(l, `, por ${r.votes_for} ${r.votes_for === 1 ? 'voto' : 'votos'} a ${r.votes_against}`, `, by ${r.votes_for} ${r.votes_for === 1 ? 'vote' : 'votes'} to ${r.votes_against}`)}.`;
  }
  // The terms that left, entered or returned in statement i, as [label, terms]; none in the first statement or without its text.
  function moveParts(i, l) {
    if (i === 0 || !has(ms[i], l)) return [];
    const mv = moves(i, l), st = T => I[T.t.slug + l].P[i].state;
    return [[L(l, 'Saiu', 'Dropped'), mv.left], [L(l, 'Entrou', 'Entered'), mv.entered.filter(T => st(T) === 'entered')], [L(l, 'Voltou', 'Returned'), mv.entered.filter(T => st(T) === 'returned')]].filter(x => x[1].length);
  }
  // Why statement i has no sentence count.
  const noCount = (i, l) => !has(ms[i], l) ? 'Awaiting the official translation' : i === 0 ? L(l, 'primeiro comunicado desta base', 'first statement in this database') : L(l, 'sem comparação', 'no comparison');
  const meetingsDesc = l => L(l, `Os ${N} comunicados do Copom de ${monthYear(ms[0].date, l)} a ${monthYear(ms[last].date, l)}: decisão, votos, quanto do texto mudou e as expressões que entraram ou saíram.`, `The ${N} Copom statements from ${monthYear(ms[0].date, l)} to ${monthYear(ms[last].date, l)}: decision, votes, how much of the text changed and the expressions that entered or were dropped.`);

  // The entries in the order of the map, in groups: in the latest statement, the longest run up to today first; then
  // those that left, the latest exit first. Ties: more statements, then alphabetical order. The third group is empty
  // unless an entry is not in any statement of this language yet (English awaiting the translation). Also used by the share card.
  function mapGroups(l) {
    const rows = terms.map(T => ({ T, X: I[T.t.slug + l], name: name(T, l) }));
    const by = k => (a, b) => k(a.X) - k(b.X) || b.X.present - a.X.present || a.name.localeCompare(b.name, l);
    return [
      { id: 'in-use', label: L(l, 'Em uso hoje', 'In use today'), rows: rows.filter(o => o.X.since != null).sort(by(X => X.since)) },
      { id: 'left', label: L(l, 'Saíram do texto', 'No longer in the text'), rows: rows.filter(o => o.X.exit != null).sort(by(X => -X.exit)) },
      { id: 'not-found', label: L(l, 'Não aparecem', 'Not found'), rows: rows.filter(o => o.X.status === 'never').sort(by(() => 0)) }
    ].filter(g => g.rows.length);
  }

  // ---- Home.
  function home(l) {
    const iL = lastOf(l), r = ms[iL], groups = mapGroups(l);
    const mv = moves(iL, l), c = comparison(iL, l), prevPending = iL !== last;
    const changed = c ? c.counts.sentences - c.counts.same : 0, total = c ? c.counts.sentences : byMeeting.get(r.meeting).length;
    const dec = { hold: L(l, 'manteve a Selic em', 'held the Selic rate at'), cut: L(l, 'reduziu a Selic para', 'cut the Selic rate to'), raise: L(l, 'elevou a Selic para', 'raised the Selic rate to') }[r.decision];
    const clauses = [`${dec} ${pct(r.selic_rate, l)}`], q = T => `“${name(T, l)}”`, qs = xs => list(xs.map(q), l);
    const runBefore = T => { const X = I[T.t.slug + l]; return X.run(X.idx[X.idx.indexOf(iL) - 1]); };
    if (mv.left.length === 1) clauses.push(L(l, `deixou de usar a expressão ${q(mv.left[0])}, depois de ${statements(runBefore(mv.left[0]), l)} seguidos`, `stopped using the expression ${q(mv.left[0])}, after ${statements(runBefore(mv.left[0]), l)} in a row`).replace(/1 (comunicado|statement)( seguidos| in a row)/, '1 $1'));
    if (mv.left.length > 1) clauses.push(L(l, 'deixou de usar as expressões ', 'stopped using the expressions ') + qs(mv.left));
    const ent = mv.entered.filter(T => I[T.t.slug + l].P[iL].state === 'entered'), ret = mv.entered.filter(T => I[T.t.slug + l].P[iL].state === 'returned');
    if (ent.length) clauses.push(L(l, ent.length > 1 ? 'passou a usar as expressões ' : 'passou a usar a expressão ', ent.length > 1 ? 'started using the expressions ' : 'started using the expression ') + qs(ent));
    if (ret.length) clauses.push(L(l, ret.length > 1 ? 'voltou a usar as expressões ' : 'voltou a usar a expressão ', ret.length > 1 ? 'used again the expressions ' : 'used again the expression ') + qs(ret));
    const latestEn = prevPending ? 'In the latest statement with an English translation' : 'In the latest statement';
    // Title: the entries that left, entered or returned in the latest statement ("Na última reunião, saiu “hiato do
    // produto”"); without any, the sentence count, which otherwise goes into the text below.
    const moved = [[mv.left, 'saiu', 'saíram', 'was dropped', 'were dropped'], [ent, 'entrou', 'entraram', 'entered', 'entered'], [ret, 'voltou', 'voltaram', 'returned', 'returned']].filter(x => x[0].length)
      .map(([xs, one, many, oneEn, manyEn]) => L(l, `${xs.length > 1 ? many : one} ${qs(xs)}`, `${qs(xs)} ${xs.length > 1 ? manyEn : oneEn}`));
    const countText = !c ? '' : changed ? changedText(changed, total, c, l, true) : noneChanged(total, l);
    const latestMeeting = prevPending ? 'At the latest meeting with an English translation' : 'At the latest meeting';
    const headline = moved.length ? L(l, `Na última reunião, ${list(moved, l)}`, `${latestMeeting}, ${list(moved, l)}`)
      : !c ? L(l, 'O comunicado mais recente', latestEn.replace('In the l', 'The l')) : L(l, `No comunicado mais recente, ${countText}`, `${latestEn}, ${countText}`);
    const countAfter = moved.length && countText ? ' ' + cap(countText) + '.' : '';
    const pendingNote = root => prevPending && l === 'en' ? `<p>The statement of ${fullDate(ms[last].date, l)} is awaiting the official English translation. <a href="${root + PATH.meeting('pt', ms[last].meeting)}" hreflang="pt-BR">Read it in Portuguese</a>.</p>` : '';
    // Rows of the map. Without JavaScript each row is a link to the entry; with it (assets/home.js), a button that opens
    // the panel in place: up to 6 wordings, most recent first. None comes open.
    // The status of a term that entered, returned or left in the latest statement is shown in bold.
    const segsOf = ix => { const s = []; for (const i of ix) { const z = s.at(-1); if (z && z.b === i - 1) z.b = i; else s.push({ a: i, b: i }); } return s; };
    const row = (o, root) => {
      const { X } = o, href = root + PATH.term(l, o.T.t), slug = o.T.t.slug, hot = ['entered', 'returned', 'left'].includes(X.P[iL].state);
      const W = TL[slug + l].wordings.map(w => ({ ...w, ix: w.meetings.map(m => ms.findIndex(r => r.meeting === m)) }));
      // The 6 most recent wordings, most recent first (by last appearance, then by first).
      const shown = [...W].sort((a, b) => b.ix.at(-1) - a.ix.at(-1) || b.ix[0] - a.ix[0]).slice(0, 6);
      const wr = w => `<div class="wrow"><span class="quote">${h(w.text)}</span><span class="leg">${w.ix.length > 1 ? shortMY(ms[w.ix[0]].date, l) + L(l, ' a ', ' to ') + shortMY(ms[w.ix.at(-1)].date, l) : shortMY(ms[w.ix[0]].date, l)}</span><span class="strip" aria-hidden="true">${segsOf(w.ix).map(s => `<span class="seg" style="left:${pc(s.a / N)};width:calc(${pc((s.b - s.a + 1) / N)} - 1px)"></span>`).join('')}</span></div>`;
      const count = inOf(X.present, X.total, l);
      return `<div class="trow" id="t-${slug}" data-count="${h(count)}"><a class="row" href="${href}"><span class="name">${h(o.name)}</span>${strip(X)}<span class="leg${hot ? ' hot' : ''}"><span class="sr">${L(l, `${X.present} de ${X.total} comunicados; `, `${X.present} of ${X.total} statements; `)}</span>${legend(X, ms, l)}</span></a>
<div class="panel" id="p-${slug}" hidden><div class="wrows">${shown.map(wr).join('')}</div><p class="more"><a class="btn dark" href="${href}">${L(l, 'Ler todas as frases', 'Read all the sentences')}</a><button type="button" class="btn line close">${L(l, 'Fechar', 'Close')}</button>${W.length > shown.length ? `<span>${L(l, `As ${shown.length} formulações mais recentes, de ${W.length}.`, `The ${shown.length} most recent wordings, of ${W.length}.`)}</span>` : ''}</p></div></div>`;
    };
    const lead = (tap) => L(l, `Azul: comunicados em que a expressão aparece. Rosa: saída. Primeiro as expressões em uso hoje; depois as que saíram, da saída mais recente para a mais antiga. ${tap ? 'Toque numa linha para abrir.' : 'Clique numa linha para ver como a frase mudou.'}`,
      `Blue: statements where the expression appears. Pink: where it was dropped. First the expressions in use today; then those no longer in the text, from the most recently dropped to the oldest. ${tap ? 'Tap a row to open it.' : 'Click a row to see how the wording changed.'}`);
    const homeCfg = root => ({ lang: l, root, search: PATH.search(l), total: ms.filter(r => has(r, l)).length,
      terms: terms.map(T => ({ names: [norm(T.t.pt.name), norm(T.t.en.name)], ...termCfg(T, l) })) });
    const terms_ = terms.map(T => ({ names: [norm(T.t.pt.name).replace(/\s+/g, '-'), T.t.slug], pt: PATH.term('pt', T.t), en: PATH.term('en', T.t) }));
    write(PATH.home(l), layout({
      l, path: PATH.home(l), alt: PATH.home(other(l)),
      title: L(l, 'Macrolexicon: desde quando o Copom diz isso?', 'Macrolexicon: since when has the Copom said that?'),
      desc: L(l, `Linha do tempo das expressões dos ${N} comunicados do Copom, de ${monthYear(ms[0].date, l)} a ${monthYear(ms[last].date, l)}, em português e inglês, com dados abertos.`, `Timeline of the expressions in the ${N} Copom statements from ${monthYear(ms[0].date, l)} to ${monthYear(ms[last].date, l)}, in Portuguese and English, with open data.`),
      scripts: ['timeline.js', 'assets/home.js'],
      body: root => `<div class="hero home wrap"><h1>${L(l, 'Desde quando o Copom diz isso?', 'Since when has the Copom said that?')}</h1>
<form class="search" id="map-search" role="search" action="${root + PATH.search(l)}" method="get"><label for="q">${L(l, 'Palavra ou expressão', 'Word or expression')}</label><div><input id="q" name="q" type="search" autocomplete="off" placeholder="${L(l, 'ex.: petróleo', 'e.g. oil')}" required minlength="2"><button type="submit">${L(l, 'Buscar', 'Search')}</button></div></form></div>
<section class="wrap"><div class="latest"><div><h2>${headline}</h2><p>${L(l, `Em ${fullDate(r.date, l)}, o Copom `, `On ${fullDate(r.date, l)}, the Copom `)}${h(list(clauses, l))}.${countAfter}</p>${pendingNote(root)}</div><a class="btn out" href="${root + PATH.meeting(l, r.meeting)}">${L(l, 'Ver o que mudou', 'See what changed')}</a></div></section>
<section class="map wrap" id="mapa" aria-labelledby="map-h"><p class="lead tap">${lead(true)}</p>
<div class="box" style="--rows:${terms.length};${years(ms)}">
<div class="mhead"><h2 id="map-h">${L(l, 'Expressões acompanhadas', 'Tracked expressions')} (${terms.length})</h2>${ticks(ms)}<span class="sit">${L(l, 'Situação hoje', 'Status today')}</span></div>
<div class="view"><div class="rows" id="rows" tabindex="0" role="region" aria-label="${L(l, 'Lista de expressões acompanhadas', 'List of tracked expressions')}"><div class="in">
<div class="found" id="found" hidden></div>
${groups.map(g => `<div role="group" aria-labelledby="g-${g.id}"><h3 class="ghead" id="g-${g.id}">${g.label}</h3>\n${g.rows.map(o => row(o, root)).join('\n')}</div>`).join('\n')}
</div></div></div>
${selic(l)}
<p class="lead click">${lead(false)}</p></div>${l === 'en' ? `<p class="note">${prevPending ? 'English timelines end at the latest statement with an official translation. ' : ''}Whether an expression is in a statement follows the Portuguese original, which prevails. Where the official translation uses other words, the band still counts that statement.</p>` : ''}<p class="sr" id="map-status" aria-live="polite"></p></section>
<script type="application/json" id="home-cfg">${JSON.stringify(homeCfg(root))}</script>
<script type="application/json" id="old-links">${JSON.stringify({ lang: l, terms: terms_, search: { pt: PATH.search('pt'), en: PATH.search('en') } })}</script>
<script>
// Addresses of the first version (#pt/hiato-do-produto) lead to the term page or to the search.
(function(){var m=/^#(pt|en)\\/(.+)$/.exec(location.hash);if(!m)return;var c=JSON.parse(document.getElementById('old-links').textContent),s='';try{s=decodeURIComponent(m[2])}catch(e){return}
var root=${JSON.stringify(root)},t=c.terms.find(function(x){return x.names.indexOf(s)>=0});location.replace(root+(t?t[m[1]]:c.search[m[1]]+'?q='+encodeURIComponent(s.replace(/-/g,' '))))})();
</script>`
    }));
  }

  // ---- Term.
  function termPage(T, l) {
    const X = I[T.t.slug + l], P = X.P, nm = name(T, l), path = PATH.term(l, T.t), first = ms[0].date, end = ms[X.last].date;
    const seguidos = n => n === 1 ? statements(1, l) : L(l, `${n} comunicados seguidos`, `${n} consecutive statements`);
    const summary = {
      never: L(l, `A expressão não aparece em nenhum dos ${X.total} comunicados.`, `The expression does not appear in any of the ${X.total} statements.`),
      all: L(l, `Está em todos os ${X.total} comunicados, de ${monthYear(first, l)} a ${monthYear(end, l)}.`, `In all ${X.total} statements, from ${monthYear(first, l)} to ${monthYear(end, l)}.`),
      left: X.exit != null && L(l, `Saiu do texto em ${monthYear(ms[X.exit].date, l)}, depois de ${seguidos(X.len)}.`, `Dropped from the text in ${monthYear(ms[X.exit].date, l)}, after ${seguidos(X.len)}.`),
      since: X.since != null && L(l, `No texto desde ${monthYear(ms[X.since].date, l)}, em ${seguidos(X.len)}.`, `In the text since ${monthYear(ms[X.since].date, l)}, in ${seguidos(X.len)}.`),
      back: X.since != null && L(l, `De volta ao texto desde ${monthYear(ms[X.since].date, l)}, em ${seguidos(X.len)}.`, `Back in the text since ${monthYear(ms[X.since].date, l)}, in ${seguidos(X.len)}.`)
    }[X.status];
    // Not for an entry in every statement: the summary already says so.
    const appeared = X.present === X.total ? '' : L(l, `Apareceu em ${X.present} dos ${X.total} comunicados desde ${monthYear(first, l)}.`, `Appeared in ${X.present} of the ${X.total} statements since ${monthYear(first, l)}.`);
    const d = T.d, rates = (a, b) => ms.slice(a, b + 1).map(r => r.selic_rate);
    const selicNote = (a, b) => {
      const v = rates(a, b), A = v[0], B = v.at(-1), hi = Math.max(...v), lo = Math.min(...v), extra = [];
      if (v.every(x => x === A)) return `Selic ${pct(A, l)}`;
      if (hi > Math.max(A, B)) extra.push(L(l, `pico de ${pct(hi, l)}`, `a peak of ${pct(hi, l)}`));
      if (lo < Math.min(A, B)) extra.push(L(l, `mínimo de ${pct(lo, l)}`, `a low of ${pct(lo, l)}`));
      return L(l, `Selic de ${pct(A, l)} a ${pct(B, l)}`, `Selic from ${pct(A, l)} to ${pct(B, l)}`) + (extra.length ? L(l, ', com ', ', with ') + list(extra, l) : '');
    };
    // Our notes (notes.csv) on every block that overlaps their meetings.
    const noteFor = k => notes.filter(x => x.slug === T.t.slug && x.from <= ms[k.b].meeting && x.to >= ms[k.a].meeting).map(x => `<p class="enote"><b>${L(l, 'Nota do Macrolexicon', 'Macrolexicon note')}</b> ${h(x['note_' + l])}</p>`).join('');
    const block = (k, root) => {
      const n = k.b - k.a + 1, head = `<div class="bhead"><h3>${period(ms[k.a].date, ms[k.b].date, n, l)}</h3>${k.type === 'on' ? `<span>${statements(n, l)}</span>` : ''}</div>`;
      if (k.type === 'pending') return `<div class="block">${head}<div class="bq"><p>${L(l, 'Aguardando tradução oficial.', 'Awaiting the official English translation.')}</p></div></div>`;
      if (k.type !== 'on') {
        const now = k.type === 'gone' && k.b >= X.last;
        return `<div class="block">${head}${now ? `<p class="tag">${L(l, 'Saiu do texto', 'Dropped from the text')}</p>` : ''}<div class="bq"><p>${L(l, `A expressão não aparece em ${statements(n, l)}.`, `The expression does not appear in ${statements(n, l)}.`)}</p></div><p class="sel">${selicNote(k.a, k.b)}</p></div>`;
      }
      const p = P[k.a], r = ms[k.a], seen = new Set(), qs = [];
      if (p.other?.length) qs.push(otherWords(p.other, l));
      for (const o of p.occurrences) {
        const w = norm(joinW(o)); if (seen.has(w)) continue; seen.add(w);
        // The same wording in every statement of the block (each has it: a block is a run with the same set of wordings).
        const all = P.slice(k.a, k.b + 1).map(q => q.occurrences.find(x => norm(joinW(x)) === w)).map(x => ({ s: text(sent.get(x.sentence_id), l), o: x }));
        qs.push(`<p class="quote">${shared(all)}</p>`);
      }
      const only = d.changed_only_in_translation.includes(r.meeting) ? L(l, 'A formulação mudou só na tradução oficial.', 'The wording changed only in the official translation.') : d.changed_only_in_original.includes(r.meeting) ? L(l, 'A formulação mudou só no original em português.', 'The wording changed only in the Portuguese original.') : '';
      // Links: the meeting (in a block of several statements, the first and the last), and the original statement of the
      // most recent one.
      const at = j => { const q = P[j]; return `${root + PATH.meeting(l, ms[j].meeting)}#${q.occurrences[0]?.sentence_id ?? q.other[0]}`; }, z = ms[k.b];
      const links = n === 1 ? `<a href="${at(k.a)}">${L(l, `Reunião de ${shortMY(r.date, l)}`, `Meeting of ${shortMY(r.date, l)}`)}</a>`
        : `<a href="${at(k.a)}">${L(l, `Primeira reunião, ${shortMY(r.date, l)}`, `First meeting, ${shortMY(r.date, l)}`)}</a><a href="${at(k.b)}">${L(l, `Última, ${shortMY(z.date, l)}`, `Last, ${shortMY(z.date, l)}`)}</a>`;
      return `<div class="block">${head}<div class="squares" aria-hidden="true">${'<span></span>'.repeat(n)}</div><div class="bq">${qs.join('')}${noteFor(k)}${only ? `<p class="sel">${only}</p>` : ''}<p class="src">${links}<a href="${h(z['url_' + l])}">${L(l, 'Comunicado original', 'Original statement')}</a></p></div><p class="sel">${selicNote(k.a, k.b)}</p></div>`;
    };
    const cite = L(l, `Macrolexicon. “${nm}” nos comunicados do Copom, ${monthYear(first, l)} a ${monthYear(end, l)}. Textos: Banco Central do Brasil. ${ORIGIN}/${path}`, `Macrolexicon. “${nm}” in Copom statements, ${monthYear(first, l)} to ${monthYear(end, l)}. Texts: Banco Central do Brasil, official English translation. ${ORIGIN}/${path}`);
    const related = T.t.related.map(s => terms.find(x => x.t.slug === s)), gl = glossary.find(g => g.slug === T.t.slug);
    write(path, layout({
      l, path, alt: PATH.term(other(l), T.t),
      title: L(l, `${cap(nm)} nos comunicados do Copom | Macrolexicon`, `${cap(nm)} in Copom statements | Macrolexicon`),
      desc: [summary, appeared].filter(Boolean).join(' '),
      scripts: ['assets/copy.js'],
      body: root => `<div class="head wrap"><h1>${h(cap(nm))}</h1>${gl ? `<p class="def">${h(gl['definition_' + l])} <a href="${root + PATH.glossary(l)}#${glossId(gl)}">${L(l, 'Glossário', 'Glossary')}</a></p>` : ''}<p class="sum">${summary}</p>
<div class="band" style="${years(ms)}">${ticks(ms)}${strip(X, ' big')}<p class="sr">${stripText(X, ms, l)}</p></div>
${appeared ? `<p class="meta">${appeared}</p>\n` : ''}${l === 'en' ? `<p class="meta">Official English translation. Whether the expression is in a statement follows the <a href="${root + PATH.term('pt', T.t)}" hreflang="pt-BR">Portuguese original</a>, which prevails. Where the translation uses other words, the entry shows the aligned English sentence.</p>` : ''}</div>
<section class="paper"><div class="col wide"><h2>${L(l, 'Como a frase mudou', 'How the wording changed')}</h2><p class="note">${L(l, 'Cada quadrado é um comunicado com a mesma formulação. Os mais recentes vêm primeiro. Em cinza, o trecho em volta da formulação que é igual em todos os comunicados do bloco.', 'Each square is a statement with the same wording. Most recent first. Text in gray is the same in every statement of the block.')}</p>
${[...X.blocks].reverse().map(k => block(k, root)).join('\n')}</div></section>
<section class="use"><div class="col"><h2>${L(l, 'Usar estes dados', 'Use this data')}</h2><p>${quoteText(l)} ${L(l, 'Cada citação leva ao comunicado original.', 'Each quote links to the original statement.')}</p>
<div class="btns"><button type="button" class="btn sky" hidden data-copy="${h(cite)}" data-ok="${L(l, 'Copiado', 'Copied')}" data-ko="${L(l, 'Não foi possível copiar', 'Could not copy')}">${L(l, 'Copiar citação', 'Copy citation')}</button><a class="btn line" href="${root}v1/terms/${T.t.slug}.csv" download>${L(l, 'Baixar CSV', 'Download CSV')}</a><a class="btn line" href="${root}v1/terms/${T.t.slug}.json">JSON</a></div>
${related.length ? `<h3>${L(l, 'Verbetes relacionados', 'Related entries')}</h3><ul class="rel">${related.map(R => `<li><a href="${root + PATH.term(l, R.t)}">${h(name(R, l))}</a></li>`).join('')}</ul>` : ''}
<p><a href="${root + PATH.home(l) || './'}#mapa">${L(l, 'Todos os verbetes', 'All entries')}</a></p></div></section>`
    }));
  }

  // ---- Meeting.
  function meetingPage(i, l) {
    const r = ms[i], prev = ms[i - 1], next = ms[i + 1], path = PATH.meeting(l, r.meeting), own = has(r, l), tl = own ? l : 'pt';
    const S = byMeeting.get(r.meeting), c = own ? comparison(i, l) : null;
    // Comparison units: Portuguese sentences split by the Portuguese alone (see units in timeline.js).
    const U = c ? c.items.map(o => o.unit) : units(S, 'pt'), total = U.length, changed = c ? total - c.counts.same : 0;
    const since = prev && (prev.date.slice(0, 4) === r.date.slice(0, 4) ? month(prev.date, l) : monthYear(prev.date, l));
    const mon = d => cap(d.slice(0, 4) === r.date.slice(0, 4) || d === r.date ? month(d, l) : monthYear(d, l));
    const ind = (k, label, fmt) => { const x = indicator(r, k); return `<div><dt>${label}</dt><dd>${x ? `${fmt(x)}. <a href="${h(x.source_url)}">${L(l, 'Publicado', 'Published')} ${L(l, 'em', 'on')} ${shortDate(x.published_on, l)}</a>` : L(l, 'sem dado', 'no data')}</dd></div>`; };
    const paras = [...new Set(S.map(s => s.paragraph))].map(p => S.filter(s => s.paragraph === p)), uparas = [...new Set(U.map(u => u.paragraph))].map(p => U.filter(u => u.paragraph === p));
    const flag = new Map(c ? c.items.map(o => [o.unit.key, o]) : []);
    // Paragraph name: its first words, up to about 18 letters, never ending on an article, preposition or conjunction.
    const SMALL = new Set('a o as os e de da do das dos em no na nos nas para por pelo pela com ao aos um uma que the of to and an in on for with by as at that'.split(' '));
    const label = us => { const w = (l === 'pt' ? us[0].text : text(sent.get(us[0].sentence_id), tl)).normalize('NFC').replace(/^·\s*/, '').split(' '); let k = 0, n = 0; while (k < w.length && (n < 18 || k < 2) && k < 4) n += w[k++].length + 1; while (k > 1 && SMALL.has(w[k - 1].toLowerCase())) k--; return h(w.slice(0, k).join(' ').replace(/[,;:.]$/, '')) + '…'; };
    const mv = own ? moves(i, l) : { left: [], entered: [], continued: [] };
    const title = L(l, `Comunicado do Copom de ${fullDate(r.date, l)} | Macrolexicon`, `Copom statement of ${fullDate(r.date, l)} | Macrolexicon`);
    const head = decisionText(r, l);
    const mapH = !own ? '' : !c ? (i === 0 ? L(l, 'Primeiro comunicado desta base', 'First statement in this database') : L(l, 'Sem comparação com o comunicado anterior', 'No comparison with the previous statement'))
      : changed ? L(l, `${changedText(changed, total, c, l)} desde ${since}`, `${changedText(changed, total, c, l)} since ${cap(since)}`) : L(l, `${cap(noneChanged(total, l))} desde ${since}`, `${cap(noneChanged(total, l))} since ${cap(since)}`);
    const runBefore = T => { const X = I[T.t.slug + l]; return X.run(X.idx[X.idx.indexOf(i) - 1]); };
    const occQuotes = (T, j, fn) => { const p = I[T.t.slug + l].P[j], seen = new Set(); if (p.other?.length) return otherWords(p.other, l); return p.occurrences.filter(o => !seen.has(norm(joinW(o))) && seen.add(norm(joinW(o)))).map(o => `<p class="quote">${fn(text(sent.get(o.sentence_id), l), o)}</p>`).join(''); };
    // For an expression that left: the sentence that took the place of the one that had it, in this page's language
    // (undefined: no comparison; null: the sentence was removed). In Portuguese, the part of a whole paragraph is found
    // by the occurrence's position.
    const nextOf = o => {
      if (!c || ms[i - 1].meeting !== sent.get(o.sentence_id).meeting) return undefined;
      if (l === 'en') { const it = c.items.find(x => x.pair?.sentence_id === o.sentence_id); return !it ? null : it.similarity < MARK_FROM ? undefined : text(sent.get(it.unit.sentence_id), 'en'); }
      const whole = text(sent.get(o.sentence_id), 'pt'); let from = 0;
      const part = units([sent.get(o.sentence_id)], 'pt').find(u => { const k = whole.indexOf(u.text, from); from = k + u.text.length; return o.start >= k && o.start < from; });
      const it = part && c.items.find(x => x.pair?.key === part.key);
      return it?.similarity < MARK_FROM ? undefined : { it, part };
    };
    const leftQuotes = (T, j) => {
      const p = I[T.t.slug + l].P[j], seen = new Set();
      if (p.other?.length) return otherWords(p.other, l);
      return p.occurrences.map(o => {
        const s = text(sent.get(o.sentence_id), l), nx = nextOf(o);
        let q;
        if (nx === undefined) q = struck(s, o);
        else if (l === 'en') q = struckPassage(s, o, nx);
        else if (!nx.part) q = struck(s, o);
        else { const off = s.indexOf(nx.part.text); q = struckPassage(nx.part.text, { ...o, start: o.start - off, end: o.end - off }, nx.it ? nx.it.unit.text : null); }
        return seen.has(q) || !seen.add(q) ? '' : `<p class="quote">${q}</p>`;
      }).join('');
    };
    const left = root => mv.left.map(T => { const X = I[T.t.slug + l], j = X.idx[X.idx.indexOf(i) - 1], n = runBefore(T), st = ms[X.runStart(j)];
      return `<div class="item"><h2>${L(l, 'Saiu', 'Dropped')}: ${h(name(T, l))}</h2><p>${n === 1 ? L(l, `Estava no comunicado anterior, de ${monthYear(prev.date, l)}.`, `It was in the previous statement, of ${monthYear(prev.date, l)}.`) : L(l, `Estava em todos os ${n} comunicados desde ${monthYear(st.date, l)}.`, `It had been in all ${n} statements since ${monthYear(st.date, l)}.`)}</p>${leftQuotes(T, j)}<a class="btn dark" href="${root + PATH.term(l, T.t)}">${L(l, 'Ver a história da expressão', 'See the history of the expression')}</a></div>`; }).join('');
    const entered = root => mv.entered.map(T => { const X = I[T.t.slug + l], st = X.P[i].state; let g = X.idx.indexOf(i) - 1, gone = 0; while (g >= 0 && !X.has(X.idx[g])) { g--; gone++; } const from = ms[X.idx[g + 1]];
      return `<div class="item"><h2>${st === 'entered' ? L(l, 'Entrou', 'Entered') : L(l, 'Voltou', 'Returned')}: ${h(name(T, l))}</h2><p>${st === 'entered' ? L(l, `Primeira vez nesta base, que começa em ${monthYear(ms[0].date, l)}.`, `First time in this database, which starts in ${monthYear(ms[0].date, l)}.`) : L(l, `Estava fora do texto desde ${monthYear(from.date, l)}, por ${statements(gone, l)}.`, `It had been out of the text since ${monthYear(from.date, l)}, for ${statements(gone, l)}.`)}</p>${occQuotes(T, i, quote)}<a class="btn dark" href="${root + PATH.term(l, T.t)}">${L(l, 'Ver a história da expressão', 'See the history of the expression')}</a></div>`; }).join('');
    const rewritten = root => {
      if (!c) return '';
      // Restructured text: too many new or removed sentences for a sentence-by-sentence before and after.
      if (c.restructured) return `<h2>${L(l, 'O que foi reescrito', 'What was rewritten')}</h2><div class="item"><p>${L(l,
        `O texto foi reestruturado: ${kOfN(c.counts.new, total, l)} ${c.counts.new === 1 ? 'é nova' : 'são novas'} e ${kOfN(c.counts.removed, c.counts.previous_sentences, l)} do comunicado de ${since} ${c.counts.removed === 1 ? 'foi retirada' : 'foram retiradas'}. Por isso, esta página não mostra o antes e depois frase a frase. Compare o <a href="#comunicado">comunicado completo</a> com o <a href="${root + PATH.meeting(l, prev.meeting)}#comunicado">de ${since}</a>.`,
        `The text was restructured: ${kOfN(c.counts.new, total, l)} ${c.counts.new === 1 ? 'is' : 'are'} new and ${kOfN(c.counts.removed, c.counts.previous_sentences, l)} of the ${cap(since)} statement ${c.counts.removed === 1 ? 'was' : 'were'} removed. So this page does not show a sentence-by-sentence before and after. Compare the <a href="#comunicado">full statement</a> with <a href="${root + PATH.meeting(l, prev.meeting)}#comunicado">the one of ${cap(since)}</a>.`)}</p></div>`;
      const nth = p => L(l, `${p}º parágrafo`, `Paragraph ${p}`), out = [];
      // Portuguese shows the compared sentences; English shows the English text of the same sentences, or the whole
      // paragraph where the English divides it differently (each pair of entries once).
      const tx = u => (l === 'pt' ? u.text : text(sent.get(u.sentence_id), 'en')).normalize('NFC').replace(/^·\s*/, '');
      const whole = (...us) => l === 'en' && us.some(u => u?.part) ? `<p class="when">${'Whole paragraph: the English divides it differently from the Portuguese.'}</p>` : '';
      const seen = new Set(), once = k => l === 'pt' || (!seen.has(k) && seen.add(k));
      for (const o of c.items.filter(o => o.changed)) {
        const cur = o.unit;
        if (!once(cur.sentence_id + '|' + (o.pair?.sentence_id ?? ''))) continue;
        if (o.pair) {
          const enSame = o.en_changed === false, note = enSame && l === 'en' ? '<p class="when">The Portuguese original changed; the official English translation of this sentence did not.</p>' : '';
          if (enSame && l === 'en') out.push(`<div class="item"><h3>${nth(cur.paragraph)}</h3>${note}${whole(cur, o.pair)}<p class="quote">${h(tx(cur))}</p></div>`);
          // Below MARK_FROM the two sentences share too little for word marks to help: both are shown whole, unmarked.
          // Before and after: one under the other on phones, side by side from 1000 px (site.css).
          else if (o.similarity < MARK_FROM) out.push(`<div class="item pair"><h3>${nth(cur.paragraph)}</h3>${note}${whole(cur, o.pair)}<div class="ba"><div><p class="when">${mon(prev.date)}</p><p class="quote before">${h(tx(o.pair))}</p></div><div><p class="when">${mon(r.date)}</p><p class="quote">${h(tx(cur))}</p></div></div></div>`);
          else { const ops = diffWords(tx(o.pair), tx(cur)); out.push(`<div class="item pair"><h3>${nth(cur.paragraph)}</h3>${note}${whole(cur, o.pair)}<div class="ba"><div><p class="when">${mon(prev.date)}</p><p class="quote before">${side(ops, '-')}</p></div><div><p class="when">${mon(r.date)}</p><p class="quote">${side(ops, '+')}</p></div></div></div>`); }
        } else out.push(`<div class="item"><h3>${nth(cur.paragraph)}</h3><p class="when">${mon(r.date)}: ${L(l, 'frase nova', 'new sentence')}</p>${whole(cur)}<p class="quote">${whole(cur) ? h(tx(cur)) : `<strong class="ins">${h(tx(cur))}</strong>`}</p></div>`);
      }
      for (const u of c.removed) { if (!once('-' + u.sentence_id)) continue; out.push(`<div class="item"><h3>${nth(u.paragraph)} ${L(l, 'de', 'of')} ${since}</h3><p class="when">${mon(prev.date)}: ${L(l, 'frase retirada', 'sentence removed')}</p>${whole(u)}<p class="quote before">${whole(u) ? h(tx(u)) : `<span class="del">${h(tx(u))}</span>`}</p></div>`); }
      return out.length ? `<h2>${L(l, 'O que foi reescrito', 'What was rewritten')}</h2>${out.join('')}` : '';
    };
    const continued = root => { const xs = mv.continued.map(T => ({ T, n: I[T.t.slug + l].run(i), ch: I[T.t.slug + l].P[i].state === 'changed' })).sort((a, b) => b.n - a.n || name(a.T, l).localeCompare(name(b.T, l), l));
      return xs.length ? `<h2>${L(l, 'O que continua', 'Still in the text')}</h2>${xs.map(x => `<a class="cont" href="${root + PATH.term(l, x.T.t)}"><span>${h(name(x.T, l))}</span><span>${L(l, `há ${statements(x.n, l)}`, `${statements(x.n, l)} in a row`)}${x.ch ? L(l, ' · formulação mudou', ' · wording changed') : ''}</span></a>`).join('')}` : ''; };
    // Tables and notes after the voters (/v1/annexes): shown under the statement, marked by type, outside the sentence map.
    const om = annexes.filter(x => x.meeting === r.meeting && x['text_' + tl] != null), omLabel = { table: L(l, 'Tabela', 'Table'), note: L(l, 'Nota', 'Note'), translation_note: 'Note on the translation', other: L(l, 'Outro trecho', 'Other text') };
    const omHtml = !om.length ? '' : `<div class="annexes"${!own ? ' lang="pt-BR"' : ''}><h3>${L(l, 'Tabela e notas do comunicado', 'Table and notes of the statement')}</h3><p class="note">${L(l, 'Fora da busca, das linhas do tempo e da contagem de frases.', 'Not searched, not in the timelines, not counted as sentences.')}</p>${om.map(x => x.type === 'table'
      ? `<figure id="${x.id}" data-type="table"><figcaption>${(x['caption_' + tl] ?? []).map(c => `<span>${h(c)}</span>`).join('')}</figcaption><div class="tscroll" tabindex="0" role="region" aria-label="${h((x['caption_' + tl] ?? [omLabel.table]).join(' '))}"><table>${x['rows_' + tl].map((row, k) => `<tr>${row.map(c => k === 0 ? `<th scope="col">${h(c)}</th>` : `<td>${h(c)}</td>`).join('')}</tr>`).join('')}</table></div></figure>`
      : `<p id="${x.id}" data-type="${x.type}"><span class="otype">${omLabel[x.type]}</span>${h(x['text_' + tl]).replace(/\n/g, '<br>')}</p>`).join('')}</div>`;
    const full = `<h2 id="comunicado">${L(l, 'Comunicado completo', 'Full statement')}</h2>${!own ? `<p class="note">${L(l, '', 'The official English translation of this statement is not out yet. Below, the Portuguese original.')}</p>` : ''}<div class="statement"${!own ? ' lang="pt-BR"' : ''}>${paras.map(ss => `<p id="p${String(ss[0].paragraph).padStart(2, '0')}">${ss.map(s => `<span id="${s.id}">${h(text(s, tl))}</span>`).join(' ')}</p>`).join('')}</div>${omHtml}
<p class="src"><a href="${h(own ? r['url_' + l] : r.url_pt)}">${L(l, 'Comunicado no site do Banco Central', 'Statement on the Banco Central website')}</a>${l === 'en' && own ? `<a href="${h(r.url_pt)}" hreflang="pt-BR">Portuguese original</a>` : ''}</p>`;
    write(path, layout({
      l, path, alt: PATH.meeting(other(l), r.meeting), title, section: 'meetings',
      desc: `${head}${c ? ' ' + mapH + '.' : ''}`,
      body: root => `<div class="head wrap col"><h1>${cap(fullDate(r.date, l))}</h1><p class="meta">${head}</p>
<dl class="ind">${ind('ipca_12m', L(l, 'IPCA em 12 meses', '12-month IPCA inflation'), x => `${pct(x.value, l)} ${L(l, 'até', 'to')} ${shortMY(x.reference_period, l)}`)}${ind('unemployment_3m', L(l, 'Desemprego', 'Unemployment'), x => `${num(x.value, 1, l)}% ${L(l, 'no trimestre até', 'in the 3 months to')} ${shortMY(x.reference_period, l)}`)}</dl>
<p class="note">${INDICATORS_NOTE[l]}</p>
<nav class="pager" aria-label="${L(l, 'Outras reuniões', 'Other meetings')}">${prev ? `<a href="${root + PATH.meeting(l, prev.meeting)}" rel="prev">← ${shortMY(prev.date, l)}</a>` : '<span></span>'}<a href="#comunicado">${L(l, 'Comunicado completo', 'Full statement')}</a>${next ? `<a href="${root + PATH.meeting(l, next.meeting)}" rel="next">${shortMY(next.date, l)} →</a>` : '<span></span>'}</nav>
${!own ? `<p class="tag">Awaiting the official English translation</p><p class="meta">The Banco Central publishes the English version after the Portuguese one. This page will show it when it is out. <a href="${root + PATH.meeting('pt', r.meeting)}" hreflang="pt-BR">Portuguese page</a>.</p>` : `<h2>${mapH}</h2>${c ? `<p class="note">${L(l, 'Cada bloco é uma frase. Os preenchidos mudaram.', 'Each block is a sentence. Filled ones changed.')}</p>` : ''}
<div class="pmap">${uparas.map(ss => { const k = ss.filter(u => flag.get(u.key)?.changed).length; return `<div class="prow"><span class="quote">${label(ss)}</span><span class="blocks" aria-hidden="true">${ss.map(u => `<span${flag.get(u.key)?.changed ? ' class="on"' : ''}></span>`).join('')}</span><span class="st">${!c ? `${ss.length} ${sentenceWord(ss.length, l)}` : k ? `${L(l, `${k} de ${ss.length}`, `${k} of ${ss.length}`)}<span class="sr"> ${sentenceWord(ss.length, l)} ${L(l, k === 1 ? 'mudou' : 'mudaram', 'changed')}</span>` : L(l, 'sem mudança', 'no change')}</span></div>`; }).join('')}</div>`}</div>
${mv.left.length ? `<section class="gone"><div class="col">${left(root)}</div></section>` : ''}
<section class="paper"><div class="col wide">${entered(root)}<div class="votes">${votesBlock(r, l)}</div>${rewritten(root)}${continued(root)}${full}</div></section>`
    }));
  }

  // ---- Meetings: one table per year, most recent first. On phones each meeting is a stacked block (site.css).
  function meetingsPage(l) {
    const path = PATH.meetings(l), years = [...new Set(ms.map(r => r.date.slice(0, 4)))].reverse();
    const splits = ms.filter(r => r.votes_against > 0).length;
    const decWord = { hold: L(l, 'mantida', 'held'), cut: L(l, 'reduzida', 'cut'), raise: L(l, 'elevada', 'raised') };
    const cols = [L(l, 'Data', 'Date'), L(l, 'Reunião', 'Meeting'), L(l, 'Selic (% ao ano)', 'Selic rate (% a year)'), L(l, 'Votos', 'Votes'), L(l, 'Frases novas ou alteradas', 'New or changed sentences'), L(l, 'Expressões acompanhadas', 'Tracked expressions')];
    const row = (r, root) => {
      const i = ms.indexOf(r), own = has(r, l), c = own ? comparison(i, l) : null, sc = score(r, l);
      let ch;
      if (c) { const k = c.counts.sentences - c.counts.same, n = c.counts.sentences; ch = `<span class="cbar" aria-hidden="true"><span style="width:${(k / n * 100).toFixed(1)}%"></span></span><span>${L(l, `${k} de ${n}`, `${k} of ${n}`)}</span>`; }
      else ch = `<span class="na">${noCount(i, l)}</span>`;
      let tm = '';
      if (own && i > 0) {
        const parts = moveParts(i, l);
        tm = parts.length ? parts.map(([k, xs]) => `<span class="mv"><b>${k}:</b> ${h(xs.map(T => name(T, l)).join(', '))}</span>`).join('') : `<span class="na">${L(l, 'Sem entrada nem saída', 'None entered, none dropped')}</span>`;
      }
      return `<tr${r.votes_against > 0 ? ' class="split"' : ''}><th scope="row"><a href="${root + PATH.meeting(l, r.meeting)}">${L(l, `${+r.date.slice(8)} de ${month(r.date, l)}`, `${month(r.date, l)} ${+r.date.slice(8)}`)}</a></th>`
        + `<td class="n"><span class="sr">${cols[1]}: </span>${ordinal(r.meeting, l)}<span class="m"> ${L(l, 'reunião', 'meeting')}</span></td>`
        + `<td class="rate"><span class="sr">Selic: </span><b>${pct(r.selic_rate, l)}</b> <span>${decWord[r.decision]}</span></td>`
        + `<td class="vt">${sc == null ? `<span class="na">${L(l, 'sem dado', 'no data')}</span>` : `<span class="m">${L(l, 'Votos', 'Votes')} </span>${r.votes_against > 0 ? `<strong>${sc}</strong>` : sc}`}</td>`
        + `<td class="ch"><span class="m">${cols[4]}: </span>${ch}</td><td class="tm">${tm}</td></tr>`;
    };
    write(path, layout({
      l, path, alt: PATH.meetings(other(l)), section: 'meetings',
      title: FEED_TITLE[l],
      desc: meetingsDesc(l),
      body: root => `<div class="head wrap"><h1>${L(l, 'Reuniões', 'Meetings')}</h1><p class="sum">${L(l, `Os ${N} comunicados, do mais recente ao mais antigo. A barra mostra quanto do texto mudou em relação ao anterior.`, `The ${N} statements, most recent first. The bar shows how much of the text changed from the previous one.`)}${splits ? L(l, ` Em destaque, ${splits === 1 ? 'a decisão' : `as ${words(splits, l)} decisões`} sem unanimidade.`, ` Highlighted: the ${splits === 1 ? 'decision' : words(splits, l) + ' decisions'} that were not unanimous.`) : ''}</p>
<p class="meta"><a href="${root + PATH.rss(l)}">${RSS_LINK[l]}</a></p>
<nav class="years" aria-label="${L(l, 'Anos', 'Years')}">${years.map(y => `<a href="#y${y}">${y}</a>`).join('')}</nav></div>
<section class="paper"><div class="wrap mlist">${years.map(y => `<h2 id="y${y}">${y}</h2><table class="meetings"><thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${ms.filter(r => r.date.startsWith(y)).reverse().map(r => row(r, root)).join('')}</tbody></table>`).join('\n')}</div></section>`
    }));
  }

  // ---- Feed (RSS 2.0): one item per meeting, most recent first, with the texts of the meeting pages. The guid depends only
  // on the meeting and the language, so it stays the same if an address changes. Only the day of the statement is known:
  // noon in Brasília keeps that day in readers from the Americas to Asia.
  // feedItems: the same items, for the feed and for the page about it. The stylesheet is for a browser that opens the feed
  // (served as application/xml); readers ignore it.
  const feedItems = l => ms.map((r, i) => {
    const c = has(r, l) ? comparison(i, l) : null;
    const n = c?.counts.sentences, k = c && n - c.counts.same, none = noCount(i, l);
    const count = !c ? none.charAt(0).toLowerCase() + none.slice(1) : k ? changedText(k, n, c, l) : noneChanged(n, l);
    const moved = moveParts(i, l).map(([label, xs]) => ` ${label}: ${xs.map(T => name(T, l)).join(', ')}.`).join('');
    return { r, path: PATH.meeting(l, r.meeting), name: `${L(l, 'Reunião', 'Meeting')} ${r.meeting}, ${fullDate(r.date, l)}`, count, description: decisionText(r, l) + moved };
  }).reverse();
  function feed(l) {
    const url = p => `${ORIGIN}/${p}`, rfcDate = d => new Date(d + 'T12:00:00Z').toUTCString().replace('GMT', '-0300');
    const items = feedItems(l).map(x => {
      if (!fs.existsSync(SITE + x.path + 'index.html')) throw Error(`feed: ${x.path} does not exist`);
      return `<item>
<title>${h(`${x.name}: ${x.count}`)}</title>
<link>${url(x.path)}</link>
<description>${h(x.description)}</description>
<pubDate>${rfcDate(x.r.date)}</pubDate>
<guid isPermaLink="false">macrolexicon-copom-${x.r.meeting}-${l}</guid>
</item>`;
    });
    fs.writeFileSync(SITE + PATH.feed(l), `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/css" href="/assets/feed.css"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${h(FEED_TITLE[l])}</title>
<link>${url(PATH.meetings(l))}</link>
<description>${h(meetingsDesc(l))}</description>
<language>${HTML_LANG[l]}</language>
<atom:link href="${url(PATH.feed(l))}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel>
</rss>
`);
  }
  // The page about the feed: what it is, its address to copy and the latest items.
  function rssPage(l) {
    const path = PATH.rss(l), LATEST = 5;
    write(path, layout({
      l, path, alt: PATH.rss(other(l)),
      title: L(l, 'Feed RSS | Macrolexicon', 'RSS feed | Macrolexicon'),
      desc: L(l, 'O endereço do feed RSS do Macrolexicon, para acompanhar os comunicados novos do Copom num leitor de RSS.', 'The address of the Macrolexicon RSS feed, to follow new Copom statements in an RSS reader.'),
      scripts: ['assets/copy.js'],
      body: root => `<div class="head wrap col"><h1>${L(l, 'Feed RSS', 'RSS feed')}</h1><p class="sum">${L(l, 'Um feed RSS é um endereço que traz as novidades de um site. Cole o endereço abaixo num leitor de RSS, como o Feedly, e ele avisa quando sai um comunicado novo do Copom. Cada reunião é um item, com a decisão, os votos, quanto do texto mudou e as expressões que entraram ou saíram.', 'An RSS feed is an address that carries what is new on a site. Paste the address below into an RSS reader, such as Feedly, and it tells you when a new Copom statement comes out. Each meeting is an item, with the decision, the votes, how much of the text changed and the expressions that entered or were dropped.')}</p></div>
<section class="paper"><div class="col"><h2>${L(l, 'Endereço do feed', 'Feed address')}</h2>
<p class="feedurl"><code id="feed-url">${ORIGIN}/<wbr>${PATH.feed(l)}</code></p>
<div class="btns"><button type="button" class="btn dark" hidden data-copy-from="feed-url" data-ok="${L(l, 'Copiado', 'Copied')}" data-ko="${L(l, 'Não foi possível copiar', 'Could not copy')}">${L(l, 'Copiar endereço', 'Copy address')}</button></div>
<p class="feedfile"><a href="${root + PATH.feed(l)}">${L(l, 'Abrir o arquivo do feed', 'Open the feed file')}</a></p>
<h2>${L(l, 'Últimas reuniões no feed', 'Latest meetings in the feed')}</h2>
<ul class="flist">${feedItems(l).slice(0, LATEST).map(x => `<li><a class="cont" href="${root + x.path}"><span>${h(x.name)}</span><span>${h(x.count)}</span></a></li>`).join('')}</ul></div></section>`
    }));
  }

  // ---- Glossary (glossary.csv). Each term: its status (an entry) or its count (any other term: the literal search of its
  // wording, in the page's language), the other wordings the Copom used (other_forms_pt, each counted on its own in the
  // Portuguese, linked to its search; never added up), our definition and its source, and an example from the Copom, 6
  // words on each side: the most recent one, or the sentence in example_sentence. An entry links to its page; any other
  // term to the search.
  function glossaryPage(l) {
    const path = PATH.glossary(l), ok = ms.map((r, i) => i).filter(i => has(ms[i], l)), okPt = ms.map((r, i) => i).filter(i => has(ms[i], 'pt'));
    // "de fev 2017 a ago 2021"; one statement: "em ago 2021".
    const span = (on, l) => on.length === 1 ? L(l, `em ${shortMY(ms[on[0]].date, l)}`, shortMY(ms[on[0]].date, l)) : L(l, `de ${shortMY(ms[on[0]].date, l)} a ${shortMY(ms[on.at(-1)].date, l)}`, `${shortMY(ms[on[0]].date, l)} to ${shortMY(ms[on.at(-1)].date, l)}`);
    const formsOf = g => (g.other_forms_pt ? g.other_forms_pt.split('; ') : []).map(f => {
      const P = Timeline.timeline(ms, sentences, { free: 1, pt: { name: f }, en: { name: f } }, 'pt').points, on = okPt.filter(i => P[i].occurrences.length);
      if (!on.length) throw Error(`glossary.csv: ${g.term_pt}: "${f}" (other_forms_pt) is in no statement`);
      return { f, on };
    });
    const formsHtml = (x, root) => !x.forms.length ? '' : `<p class="gforms">${L(l, 'O Copom também usou:', 'In the Portuguese original, the Copom also used:')}</p><ul class="gforms">${x.forms.map(({ f, on }) => `<li><a href="${root + PATH.search('pt')}?q=${encodeURIComponent(f)}"${l === 'en' ? ' hreflang="pt-BR" lang="pt-BR"' : ''}>${h(f)}</a>: ${statements(on.length, l)}, ${span(on, l)}</li>`).join('')}</ul>`;
    const items = glossary.map(g => {
      const T = g.slug && terms.find(x => x.t.slug === g.slug), nm = g['term_' + l];
      const st = T ? legend(I[T.t.slug + l], ms, l) : '';
      const P = T ? TL[T.t.slug + l].points : Timeline.timeline(ms, sentences, { free: 1, pt: { name: g.search_pt }, en: { name: g.search_en } }, l).points;
      let j = ok.filter(i => P[i].occurrences.length).at(-1), o = j == null ? null : P[j].occurrences[0];
      if (g.example_sentence) {
        j = ms.findIndex(r => r.meeting === sent.get(g.example_sentence).meeting); o = P[j]?.occurrences.find(x => x.sentence_id === g.example_sentence);
        if (!o) throw Error(`glossary.csv: ${g.term_pt}: the term is not in ${g.example_sentence} (${l})`);
      }
      const on = T ? [] : ok.filter(i => P[i].occurrences.length);
      const count = T ? '' : inOf(on.length, ok.length, l) + ', ' + span(on, l);
      return { g, T, nm, st, j, o, count, forms: formsOf(g) };
    }).sort((a, b) => a.nm.localeCompare(b.nm, l));
    const href = (x, root) => x.T ? root + PATH.term(l, x.T.t) : `${root + PATH.search(l)}?q=${encodeURIComponent(x.g['search_' + l])}`;
    const example = (x, root) => { if (!x.o) return ''; const s = text(sent.get(x.o.sentence_id), l), e = Timeline.excerpt(s, x.o.start, x.o.end), r = ms[x.j];
      return `<div class="gex"><p class="quote">${h(e.pre)}<strong class="hl">${h(e.match)}</strong>${h(e.post)}</p><p class="when"><a href="${root + PATH.meeting(l, r.meeting)}#${x.o.sentence_id}">${L(l, `Comunicado de ${shortMY(r.date, l)}`, `Statement of ${shortMY(r.date, l)}`)}</a></p></div>`; };
    write(path, layout({
      l, path, alt: PATH.glossary(other(l)), section: 'glossary',
      title: L(l, 'Glossário | Macrolexicon', 'Glossary | Macrolexicon'),
      desc: L(l, 'Os termos técnicos que aparecem nos comunicados do Copom, com a definição, a fonte e um exemplo de uso.', 'The technical terms in Copom statements, with a definition, its source and an example of use.'),
      body: root => `<div class="head wrap"><h1>${L(l, 'Glossário', 'Glossary')}</h1><p class="sum">${L(l, 'Os termos técnicos que aparecem nos comunicados, com a definição e um exemplo de uso. Com serifa, as palavras do Copom.', 'The technical terms in the statements, with a definition and an example of use. In serif type, the Copom’s own words.')}</p></div>
<section class="paper"><div class="wrap glist">${items.map(x => `<div class="gitem" id="${glossId(x.g)}"><div class="gterm"><h2><a href="${href(x, root)}">${h(x.nm)}</a></h2>${x.st ? `<p>${x.st}</p>` : ''}${x.count ? `<p>${x.count}</p>` : ''}${formsHtml(x, root)}</div><div class="gdef"><p>${h(x.g['definition_' + l])}</p>${x.g.source_title ? `<p class="gsrc">${L(l, 'Fonte', 'Source')}: <a href="${h(x.g.source_url)}"${l === 'en' ? ' hreflang="pt-BR"' : ''}>${source(x.g, l)}</a></p>` : ''}</div>${example(x, root)}</div>`).join('')}
${l === 'en' ? '<p class="note">Examples are from the official English translation. Sources are Banco Central documents in Portuguese.</p>' : ''}</div></section>`
    }));
  }

  // ---- Search: runs in the browser, with the same engine. sentences.json is fetched only here.
  function searchPage(l) {
    const cfg = { lang: l, terms: terms.map(T => termCfg(T, l)), meeting: PATH.meeting(l, '{n}'), home: PATH.home(l) };
    write(PATH.search(l), layout({
      l, path: PATH.search(l), alt: PATH.search(other(l)),
      title: L(l, 'Busca | Macrolexicon', 'Search | Macrolexicon'), desc: L(l, 'Busca nas frases dos comunicados do Copom.', 'Search the sentences of Copom statements.'),
      scripts: ['timeline.js', 'assets/search.js'],
      body: root => `<div class="hero wrap"><h1>${L(l, 'Busca', 'Search')}</h1>
<form class="search" role="search" method="get"><label for="q">${L(l, 'Palavra ou expressão', 'Word or expression')}</label><div><input id="q" name="q" type="search" autocomplete="off" placeholder="${L(l, 'petróleo, reformas', 'oil, reforms')}" required minlength="2"><button type="submit">${L(l, 'Buscar', 'Search')}</button></div></form>
<p id="status" class="sum" aria-live="polite"><noscript>${L(l, 'A busca precisa de JavaScript. Os verbetes e as reuniões funcionam sem ele.', 'Search needs JavaScript. Entries and meetings work without it.')}</noscript></p>
<div id="band" class="band" style="${years(ms)}"></div><p class="meta">${L(l, 'A busca ignora acentos e maiúsculas e encontra palavras pelo começo: “desaceler” acha “desaceleração” e “desacelerou”. No meio da expressão, acha também o plural: “choque de oferta” acha “choques de oferta”. A lista de votantes, a tabela e as notas ficam fora.', 'Search ignores case and accents and matches the beginning of words: “decelerat” finds “deceleration” and “decelerated”. In the middle of an expression, it also finds the plural. Voters, the table and notes are not searched.')}${l === 'en' ? ' Search reads the official English translation.' : ''}</p></div>
<section class="paper" id="results-wrap" hidden><div class="col wide" id="results"></div></section>
<script type="application/json" id="cfg">${JSON.stringify({ ...cfg, root })}</script>`
    }));
  }

  // ---- Text pages (how to read, data and API, about): rows with a label on the left and our text on the right.
  const qa = rows => `<section class="paper"><div class="wrap qas">${rows.map(([k, ...ps]) => `<div class="qa" id="${norm(k).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}"><h2>${k}</h2><div>${ps.join('')}</div></div>`).join('')}</div></section>`;
  const P_ = s => `<p>${s}</p>`;
  // How to cite: the concept DOI (all versions), then which version is current. Same text on About and Data.
  const first = ms[0], doiUrl = 'https://doi.org/' + release.doi;
  const TITLE = { pt: `Macrolexicon: ${SUBTITLE.pt.toLowerCase()}`, en: `Macrolexicon: ${SUBTITLE.en.charAt(0).toLowerCase() + SUBTITLE.en.slice(1)}` };
  const cite = l => P_(`Garcia, R. B. (${release.year}). ${h(TITLE[l])} ${L(l, '[Conjunto de dados]', '[Data set]')}. Zenodo. <a href="${doiUrl}">${doiUrl}</a>`)
    + P_(L(l, `Este DOI aponta sempre para a versão mais recente. Para citar a versão exata que você usou, veja a <a href="${doiUrl}">lista de versões no Zenodo</a>. A versão atual é a ${release.version}.`,
      `This DOI always points to the latest version. To cite the exact version you used, see the <a href="${doiUrl}">list of versions on Zenodo</a>. The current version is ${release.version}.`));

  // ---- How to read.
  function howPage(l) {
    const path = PATH.how(l);
    // Example of a split decision: the most recent one.
    const sp = [...ms].reverse().find(r => r.votes_against > 0);
    let voteEx = '';
    if (sp) {
      const vs = votes.filter(v => v.meeting === sp.meeting), xs = [...new Set([...vs.filter(v => v.vote === 'with_decision'), ...vs.filter(v => v.vote !== 'with_decision')].map(v => v.selic_change_pp))];
      const parts = xs.map(x => { const k = vs.filter(v => v.selic_change_pp === x).length, p = proposal(x, l); return L(l, `${words(k, l)} votaram por ${p.charAt(0).toLowerCase() + p.slice(1)}`, `${words(k, l)} voted to ${p.charAt(0).toLowerCase() + p.slice(1)}`); });
      voteEx = L(l, ` Em ${monthYear(sp.date, l)}, ${score(sp, l)}: ${list(parts, l)}.`, ` In ${monthYear(sp.date, l)}, ${score(sp, l)}: ${list(parts, l)}.`);
    }
    const demoBand = `<div class="demo" aria-hidden="true"><span class="strip"><span class="seg" style="left:0;width:22%"></span><span class="seg" style="left:23%;width:46%"></span><span class="exit" style="left:70%"></span></span></div>`;
    const demoBlocks = `<div class="demo" aria-hidden="true"><span class="blocks"><span class="on"></span><span></span><span></span><span class="on"></span></span></div>`;
    write(path, layout({
      l, path, alt: PATH.how(other(l)), section: 'how',
      title: L(l, 'Como ler | Macrolexicon', 'How to read | Macrolexicon'),
      desc: L(l, 'O que cada cor, faixa e número do Macrolexicon quer dizer, e como os comunicados do Copom são comparados.', 'What each color, band and number on Macrolexicon means, and how Copom statements are compared.'),
      body: root => `<div class="head wrap"><h1>${L(l, 'Como ler', 'How to read')}</h1><p class="sum">${PRINCIPLE[l]}</p><p class="sum">${L(l, 'O que cada cor, faixa e número quer dizer.', 'What each color, band and number means.')}</p></div>
${qa([
  [L(l, 'A faixa', 'The band'), demoBand,
    P_(L(l, `Cada posição é um comunicado, de ${monthYear(first.date, l)} até hoje, todos com a mesma largura: não é uma escala de dias. Azul: a expressão aparece. Traço rosa: ela saiu.`, `Each slot is one statement, from ${monthYear(first.date, l)} to today. All slots have the same width, so the band is not a time scale. Blue: the expression appears. Pink: where it was dropped.`)),
    P_(L(l, 'No mapa, vêm primeiro as expressões em uso hoje; depois as que saíram, da saída mais recente para a mais antiga. “Saiu em” traz a data do primeiro comunicado sem a expressão. Saiu do comunicado não quer dizer que saiu do debate: a expressão pode continuar na ata.', 'On the map, the expressions in use today come first; then those no longer in the text, from the most recently dropped to the oldest. “Dropped in” gives the date of the first statement without the expression. Being dropped from the statement does not mean being dropped from the debate: the expression may still appear in the minutes.')),
    P_(L(l, `Esta base começa em ${monthYear(first.date, l)}, na ${ordinal(first.meeting, l)} reunião. Uma expressão presente no primeiro comunicado pode ser mais antiga.`, `This database starts in ${monthYear(first.date, l)}, at the ${ordinal(first.meeting, l)} meeting. An expression already in the first statement may be older.`))],
  [L(l, 'A formulação', 'The wording'),
    P_(L(l, 'É a expressão com até quatro palavras antes e cinco depois, sem atravessar pontuação. Quando ela muda de um comunicado para o outro, começa um novo bloco na página do verbete. Em cinza, o trecho em volta que é igual em todos os comunicados do bloco.', 'The expression, with up to four words before it and five after, stopping at punctuation. When it changes from one statement to the next, a new block starts on the entry page. Text in gray is the same in every statement of the block.')),
    P_(L(l, 'Alguns verbetes reúnem variações. “Ambiente externo”, por exemplo, inclui “cenário externo”, “âmbito externo” e “cenário global”.', 'Some entries group variations. “Global environment”, for example, also counts “external environment” and “global outlook”.'))],
  [L(l, 'O que mudou no texto', 'What changed in the text'), demoBlocks,
    P_(L(l, 'Cada bloco é uma frase. Preenchido: ela é nova ou mudou. Vazio: está igual à do comunicado anterior.', 'Each block is a sentence. Filled: it is new or changed. Empty: it is the same as in the previous statement.')),
    P_(L(l, 'A comparação é automática, por semelhança de palavras, sem leitura humana. Pode errar quando o Copom divide uma frase em duas ou junta duas em uma.', 'The comparison is automatic, by word similarity, with no human reading. It can go wrong when the Copom splits one sentence into two or joins two into one.')),
    P_(L(l, `Quando o texto muda demais, a página não mostra o antes e depois frase a frase. O método está em <a href="${root + PATH.data(l)}#metodo">Dados e API</a>.`, `When the text changes too much, the page does not show a sentence-by-sentence before and after. The method is in <a href="${root + PATH.data(l)}#method">Data and API</a>.`)),
    P_(L(l, 'A classificação é feita no português e vale também para a página em inglês. A lista de votantes, as tabelas e as notas ficam fora da busca, das linhas do tempo e da contagem de frases.', 'The comparison is done on the Portuguese text and carried over to the English page. The list of voters, tables and notes are kept out of search, timelines and sentence counts.'))],
  [L(l, 'Os votos', 'The votes'),
    P_(L(l, `O placar conta primeiro quem votou com a decisão e depois quem preferia outra.${voteEx}`, `The vote count lists first those who voted for the decision, then those who preferred another option.${voteEx}`)),
    P_(L(l, 'O total varia, porque nem sempre os nove lugares do comitê estão ocupados ou presentes. O site não diz por que alguém votou de outro modo.', 'The total varies, because the committee’s nine seats are not always filled or present. The site does not say why anyone voted otherwise.'))],
  [L(l, 'Inflação e desemprego', 'Inflation and unemployment'),
    P_(L(l, 'O IPCA e o desemprego são os últimos números divulgados pelo IBGE até o dia da reunião. O desemprego aparece como foi publicado na época. O IBGE recalculou a série depois, e os valores atuais podem ser diferentes.', 'Inflation (IPCA) and unemployment are the latest figures released by IBGE up to the day of the meeting. Unemployment is shown as first published. IBGE has since revised the series, so current values may differ.')),
    P_(L(l, 'Estar lado a lado não significa que um causou o outro. Sem dado, a página escreve “sem dado”.', 'Appearing side by side does not mean one caused the other. Where there are no data, the page says “no data”.')),
    P_(L(l, 'O desemprego não tem ajuste sazonal. Ele costuma subir no começo do ano e cair no segundo semestre.', 'Unemployment is not seasonally adjusted. It usually rises early in the year and falls in the second half.'))],
  [L(l, 'Os idiomas', 'The languages'),
    P_(L(l, 'O original é em português. O inglês é a tradução oficial do Banco Central, que costuma sair depois. Enquanto ela não sai, a página avisa, e os identificadores de frase dessa reunião são provisórios.', 'The original is in Portuguese. The English is the Banco Central’s official translation, which usually comes out later. Until it does, the page says so, and the sentence identifiers of that meeting are provisional.')),
    P_(L(l, 'Se a expressão está ou não num comunicado, quem diz é o português, que prevalece. Quando a tradução usa outras palavras, o verbete em inglês mostra a frase alinhada e avisa. Uma formulação que mudou em só um dos idiomas só é apontada depois de revisada contra o original.', 'Whether an expression is in a statement follows the Portuguese, which prevails. Where the translation uses other words, the English entry shows the aligned sentence and says so. A wording that changed in only one language is flagged only after it has been checked against the original.'))],
  [L(l, 'A busca', 'Search'),
    P_(L(l, 'Ignora acentos e maiúsculas e encontra palavras pelo começo: “desaceler” acha “desaceleração” e “desacelerou”. No meio da expressão, acha também o plural das palavras de quatro letras ou mais: “choque de oferta” acha “choques de oferta”. Na página em inglês, lê a tradução oficial.', 'It ignores accents and case and matches the beginning of words: “decelerat” finds “deceleration” and “decelerated”. In the middle of an expression, it also finds the plural of words of four letters or more. On the English pages, it reads the official translation.')),
    P_(L(l, 'Na busca e no glossário, as contagens são da expressão exata, com o plural. Quando o Copom troca uma expressão por outra parecida, o glossário mostra as duas, com as datas de cada uma. Já os verbetes acompanhados da linha do tempo reúnem variações, explicadas em “A formulação”.', 'In search and in the glossary, counts are of the exact expression, plural included. When the Copom swaps an expression for a similar one, the glossary shows both, with the dates of each. The tracked expressions on the timeline, by contrast, group variants, as explained under “The wording”.'))],
  [L(l, 'Os textos', 'The texts'),
    P_(L(l, 'Coletados do Banco Central, sem correção, ortografia incluída: o português, da API oficial; o inglês, das páginas oficiais. Cada reunião tem link para o comunicado original.', 'Collected from the Banco Central as published, typos included: the Portuguese from its official API, the English from its official pages. Each meeting links to the original statement.'))]
])}`
    }));
  }

  // ---- Data and API.
  // Files of /v1/, as listed on the data page: [file, formats, what it has]. From the API dictionary, but for the
  // timelines of the entries, which terms/index points to.
  const md = s => h(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const formats = e => e.columns ? ['JSON', 'CSV'] : ['JSON'];
  const apiFiles = l => api.entries.filter(e => e.name !== 'terms/<slug>').map(e => [e.name.includes('<') ? e.name.replace(/<[^>]+>/, ms[last].meeting) : e.name, formats(e), md(e.dict[l])]);
  // Said on the data page and in the API documentation.
  const ACCESS = {
    pt: 'Os campos têm nome em inglês. O endereço <code>/v1/</code> só muda se o formato mudar. São arquivos estáticos, sem chave de acesso. A API pode ser usada de qualquer site: os arquivos de <code>/v1/</code> saem com <code>Access-Control-Allow-Origin: *</code>, e o navegador aceita lê-los de outro domínio.',
    en: 'Field names are in English. The <code>/v1/</code> path changes only if the format does. They are static files, with no access key. The API can be used from any website: the files in <code>/v1/</code> are served with <code>Access-Control-Allow-Origin: *</code>, so browsers let other domains read them.' };
  const LICENSE = {
    pt: 'Dados em <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>, a mesma da API do Banco Central: use à vontade, cite a fonte e mantenha aberta a base derivada que publicar. O código é MIT. Textos dos comunicados: Banco Central do Brasil. IPCA e desemprego: IBGE. Não use a logomarca do Banco Central.',
    en: 'Data under <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>, the same license as the Banco Central’s API: use it freely, credit the source and keep open any derived database you publish. The code is MIT. Statement texts: Banco Central do Brasil. IPCA inflation and unemployment: IBGE. Do not use the Banco Central’s logo.' };
  function dataPage(l) {
    const path = PATH.data(l);
    const files = apiFiles(l);
    const desc = L(l, 'Arquivos estáticos com as frases, reuniões, votos, indicadores e linhas do tempo dos comunicados do Copom, sob licença ODbL.', 'Static files with the sentences, meetings, votes, indicators and timelines of Copom statements, under the ODbL license.');
    const code = l === 'pt' ? `import pandas as pd\n\nbase = "${ORIGIN}/v1/"\nfrases = pd.read_csv(base + "sentences.csv")\nfrases[frases.text_pt.str.contains("hiato do produto")]` : `import pandas as pd\n\nbase = "${ORIGIN}/v1/"\nsentences = pd.read_csv(base + "sentences.csv")\nsentences[sentences.text_en.str.contains("output gap", na=False)]`;
    write(path, layout({
      l, path, alt: PATH.data(other(l)), section: 'data',
      title: L(l, 'Dados abertos e API | Macrolexicon', 'Open data and API | Macrolexicon'),
      desc,
      scripts: ['assets/copy.js'], head: dataset(l, desc, files),
      body: root => `<div class="head wrap"><h1>${L(l, 'Dados e API', 'Data and API')}</h1><p class="sum">${L(l, 'Os mesmos arquivos que o site usa, abertos e sem cadastro. Baixe ou leia direto do seu código.', 'The same files the site uses, open and with no sign-up. Download them or read them straight from your code.')}</p></div>
<section class="paper"><div class="wrap files"><h2>${L(l, 'Arquivos', 'Files')}</h2>
<table class="api"><thead><tr><th scope="col">${L(l, 'Arquivo', 'File')}</th><th scope="col">${L(l, 'O que traz', 'What it has')}</th><th scope="col">${L(l, 'Baixar', 'Download')}</th></tr></thead><tbody>${files.map(([f, fmt, t]) => `<tr><th scope="row">${f}</th><td>${t}</td><td class="dl">${fmt.map(x => `<a href="${root}v1/${f}.${x.toLowerCase()}" aria-label="${f}.${x.toLowerCase()}">${x}</a>`).join('')}</td></tr>`).join('')}</tbody></table>
<p>${L(l, `Os campos de cada arquivo, com tipos e exemplos: <a href="${root + PATH.docs(l)}">documentação da API</a>. A mesma descrição, em OpenAPI 3.1: <a href="${root}v1/openapi.json">openapi.json</a>.`, `The fields of each file, with types and examples: <a href="${root + PATH.docs(l)}">API documentation</a>. The same description, in OpenAPI 3.1: <a href="${root}v1/openapi.json">openapi.json</a>.`)}</p>
<h2>${L(l, 'Usar no código', 'Use it in code')}</h2>
<pre id="code" tabindex="0" role="region" aria-label="${L(l, 'Exemplo em Python', 'Python example')}">${h(code)}</pre>
<div class="btns"><button type="button" class="btn dark" hidden data-copy-from="code" data-ok="${L(l, 'Copiado', 'Copied')}" data-ko="${L(l, 'Não foi possível copiar', 'Could not copy')}">${L(l, 'Copiar exemplo', 'Copy example')}</button></div>
<p>${ACCESS[l]}</p></div></section>
${qa([
  [L(l, 'Licença', 'License'), P_(LICENSE[l])],
  [L(l, 'IPCA e desemprego', 'Inflation and unemployment'),
    P_(L(l, 'Fonte dos dois indicadores: <a href="https://www.ibge.gov.br/">IBGE</a>. O IPCA em 12 meses é o do Índice Nacional de Preços ao Consumidor Amplo e o desemprego é a taxa de desocupação da PNAD Contínua mensal, no trimestre móvel.', 'Source of both indicators: <a href="https://www.ibge.gov.br/en/">IBGE</a>. The 12-month IPCA is the Extended National Consumer Price Index (IPCA) over 12 months, and unemployment is the unemployment rate of the monthly PNAD Contínua survey, over a rolling quarter.')),
    P_(L(l, 'Em <code>context</code>, <code>source_url</code> é a divulgação do IBGE e dá a data de publicação. <code>value_source_url</code> diz de onde veio o número. No IPCA, o número vem da <a href="https://sidra.ibge.gov.br/tabela/1737">tabela 1737 do IBGE</a> (variação acumulada em 12 meses), comparado com o da divulgação sempre que ela o traz. No desemprego, o número vem da própria divulgação, como foi publicado na época, e <code>value_source_url</code> repete <code>source_url</code>.', 'In <code>context</code>, <code>source_url</code> is the IBGE release and gives the publication date. <code>value_source_url</code> says where the figure comes from. For the IPCA, the figure comes from <a href="https://sidra.ibge.gov.br/tabela/1737">IBGE table 1737</a> (12-month change), checked against the release whenever the release gives it. For unemployment, the figure comes from the release itself, as first published, and <code>value_source_url</code> repeats <code>source_url</code>.'))],
  [L(l, 'Método', 'Method'), P_(L(l, 'Uma frase é igual se o comunicado anterior tem o mesmo texto, em qualquer posição. Uma frase que mudou é pareada com a mais parecida do anterior, se a semelhança das palavras (coeficiente de Dice, sem acento nem maiúscula) for de pelo menos 0,5; abaixo de 0,65, as duas aparecem inteiras, sem marcação. Sem par, ela é nova; uma frase anterior sem par foi retirada. Se mais da metade das frases for nova, ou mais da metade das do anterior tiver sido retirada, o texto foi reestruturado e a página não mostra o antes e depois frase a frase.', 'A sentence is the same if the previous statement has the same text, anywhere. A sentence that changed is paired with the most similar one of the previous statement, if their word similarity (Dice coefficient, ignoring accents and case) is at least 0.5; below 0.65, both are shown whole, unmarked. Without a match, it is new; a previous sentence without a match was removed. If more than half of the sentences are new, or more than half of the previous ones were removed, the text was restructured and the page does not show a sentence-by-sentence before and after.')), P_(L(l, 'As frases são divididas em ponto seguido de maiúscula, no português.', 'Sentences are split at a period followed by a capital letter, in the Portuguese.'))],
  [L(l, 'Como citar', 'How to cite'), cite(l)],
  [L(l, 'Identificador de frase', 'Sentence identifier'), P_(L(l, `Cada frase tem um endereço próprio, como <code>${byMeeting.get(ms[last].meeting)[0].id}</code>: reunião, parágrafo e frase. Enquanto a tradução oficial não sai, ele é provisório.`, `Each sentence has its own address, such as <code>${byMeeting.get(ms[last].meeting)[0].id}</code>: meeting, paragraph and sentence. Until the official translation is out, it is provisional.`))],
  [L(l, 'Atualização', 'Updates'), P_(L(l, `Gerado em ${fullDate(generated, l)}, com ${N} comunicados.`, `Generated on ${fullDate(generated, l)}, with ${N} statements.`))],
  [L(l, 'Feed RSS', 'RSS feed'), P_(L(l, 'Um item por reunião, em cada língua, para acompanhar os comunicados novos.', 'One item per meeting, in each language, to follow new statements.')),
    P_(L(l, `Português: <code>${ORIGIN}/${PATH.feed('pt')}</code><br>Inglês: <code>${ORIGIN}/${PATH.feed('en')}</code>`, `English: <code>${ORIGIN}/${PATH.feed('en')}</code><br>Portuguese: <code>${ORIGIN}/${PATH.feed('pt')}</code>`)),
    P_(`<a href="${root + PATH.rss(l)}">${L(l, 'Como usar o feed', 'How to use the feed')}</a>`)]
])}`
    }));
  }

  // ---- Documentation of the API: a page under Data and API. Fields, types and examples come from api.mjs, which reads them
  // from the files of /v1/; what each field means, from docs/api-fields.json.
  const REPO = 'https://github.com/ricardobgarcia/macrolexicon';
  const TYPE = { pt: { string: ['texto', 'textos'], integer: ['inteiro', 'inteiros'], number: ['número', 'números'], boolean: ['booleano', 'booleanos'], object: ['objeto', 'objetos'], array: ['lista', 'listas'] },
    en: { string: ['string', 'strings'], integer: ['integer', 'integers'], number: ['number', 'numbers'], boolean: ['boolean', 'booleans'], object: ['object', 'objects'], array: ['list', 'lists'] } };
  // Projections: from which meeting there is a table, in which meetings each scenario name is, and the reading by a person,
  // linked only when every meeting is marked as checked (tools/projections-audit.mjs).
  const PROJ = (() => {
    const table = projections.find(p => p.source === 'table')?.meeting, names = CODES.scenarios.filter(s => s.codes.length === 1), AUDIT = 'docs/auditorias/projecoes-2026-12.csv';
    const runs = (code, l) => {
      const on = [...new Set(projections.filter(p => p.scenario_code === code).map(p => p.meeting))], r = [];
      for (const n of on) { const x = r.at(-1); if (x?.[1] === n - 1) x[1] = n; else r.push([n, n]); }
      return r.map(([a, b]) => a === b ? `${a}` : b === a + 1 ? L(l, `${a} e ${b}`, `${a} and ${b}`) : L(l, `${a} a ${b}`, `${a} to ${b}`)).join(', ');
    };
    const lines = fs.existsSync(AUDIT) ? fs.readFileSync(AUDIT, 'utf8').split('\n') : [], done = ms.filter(r => r.meeting <= 283).every(r => lines.some(x => x.startsWith(`${r.meeting},conferido,`)));
    // One row per scenario, all from the rows of the file: the names as written, the meetings, and what the statement assumes for it
    // in numbers, by indicator, with the latest excerpt.
    const scenarios = (l, root) => {
      const M = code => names.find(s => s.codes[0] === code), label = t => `<span class="m">${t}: </span>`, pt = s => l === 'pt' ? h(s) : `<span lang="pt-BR">${h(s)}</span>`;
      const cols = [[L(l, 'Código', 'Code'), 20], [L(l, 'Nomes no comunicado', 'Names in the statement'), 27], [L(l, 'Reuniões', 'Meetings'), 18], [L(l, 'Premissas com número', 'Assumptions with a number'), 35]];
      const list = [...new Set(projections.map(p => p.scenario_code).filter(M))].map(code => {
        const rows = projections.filter(p => p.scenario_code === code), on = [...new Set(rows.map(p => p.meeting))], written = [...new Set(rows.map(p => p.scenario_text))], items = written.map(x => `<li>${pt(x)}</li>`).join('');
        const by = Map.groupBy(rows.filter(p => p.kind === 'assumption'), p => p.indicator_code), n = on.length;
        const assumed = [...by].map(([k, ps]) => {
          const e = ps.at(-1), hs = [...new Set(ps.map(p => p.horizon_code + (p.horizon_point ? ` (${p.horizon_point})` : '')))].sort(), t = l === 'en' && e.excerpt_en ? `“${h(e.excerpt_en)}”` : `“${pt(e.excerpt)}”`;
          return `<p>${h(CODES.indicators.find(x => x.code === k)['description_' + l])} (<code>${k}</code>): ${hs.map(x => `<code>${x}</code>`).join(', ')}. ${L(l, 'Exemplo', 'Example')}: ${t}, <a href="${root}${PATH.meeting(l, e.meeting)}#${e.url.split('#')[1]}">${L(l, `reunião ${e.meeting}`, `meeting ${e.meeting}`)}</a>.</p>`;
        }).join('');
        return `<tr><th scope="row"><code>${code.replace('_', '_<wbr>')}</code></th><td class="me">${label(cols[1][0])}${written.length > 3 ? `<details><summary>${L(l, `${written.length} nomes, que mudam com os números`, `${written.length} names, which change with the numbers`)}</summary><ul>${items}</ul></details>` : written.map(pt).join('; ')}</td><td class="me">${label(cols[2][0])}${n === 1 ? on[0] : L(l, `${on[0]} a ${on.at(-1)}`, `${on[0]} to ${on.at(-1)}`)}, ${n} ${n === 1 ? L(l, 'reunião', 'meeting') : L(l, 'reuniões', 'meetings')}${n < on.at(-1) - on[0] + 1 ? ` (${runs(code, l)})` : ''}</td><td class="me">${label(cols[3][0])}${assumed || L(l, 'nenhuma', 'none')}</td></tr>`;
      });
      return `<table class="fields" aria-label="${L(l, 'Cenários do Copom', 'Scenarios of the Copom')}"><thead><tr>${cols.map(([t, w]) => `<th scope="col" style="width:${w}%">${t}</th>`).join('')}</tr></thead><tbody>${list.join('')}</tbody></table>`;
    };
    return { table, scenarios, runs, audit: done ? AUDIT : null };
  })();
  // The tools of the MCP server (worker/server.mjs), in both languages: a test (worker/tools.test.mjs) checks the names.
  const MCP_TOOLS = [
    ['list_meetings', 'as reuniões, com data, decisão, Selic, placar, quantas frases mudaram desde a anterior, IPCA e desemprego.', 'the meetings, with date, decision, Selic rate, vote count, how many sentences changed since the previous one, inflation and unemployment.'],
    ['get_meeting', 'o comunicado de uma reunião, frase a frase, com os identificadores, as expressões que entraram, voltaram ou saíram, o voto de cada membro, IPCA e desemprego, as projeções do Copom e a ligação para o original. Parâmetro: <code>number</code>.', 'the statement of one meeting, sentence by sentence, with the identifiers, the expressions that entered, returned or were dropped, each member’s vote, inflation and unemployment, the Copom’s projections and the link to the original. Parameter: <code>number</code>.'],
    ['search', 'a busca do site: em quais comunicados a expressão exata está, a primeira e a última vez, e trechos, 20 por página. Parâmetros: <code>query</code> e, se quiser, <code>from</code> e <code>to</code> (números de reunião) e <code>page</code>.', 'the search of the site: which statements have the exact expression, the first and the last time, and excerpts, 20 per page. Parameters: <code>query</code> and, optionally, <code>from</code> and <code>to</code> (meeting numbers) and <code>page</code>.'],
    ['list_terms', 'os verbetes, com o número de comunicados e a situação hoje.', 'the entries, with the number of statements and where each stands today.'],
    ['get_term', 'a linha do tempo de um verbete: em quais reuniões aparece e com que formulação. Parâmetro: <code>slug</code>.', 'the timeline of one entry: in which meetings it appears and with what wording. Parameter: <code>slug</code>.'],
    ['get_glossary', 'o glossário, com as definições e as fontes.', 'the glossary, with the definitions and their sources.'],
    ['get_projections', 'as projeções do Copom e as premissas dos cenários, como publicadas. Parâmetros, todos opcionais: <code>indicator_code</code>, <code>scenario_code</code>, <code>horizon_code</code>, <code>horizon_point</code>, <code>from</code>, <code>to</code> e <code>page</code>.', 'the Copom’s projections and the assumptions of its scenarios, as published. Parameters, all optional: <code>indicator_code</code>, <code>scenario_code</code>, <code>horizon_code</code>, <code>horizon_point</code>, <code>from</code>, <code>to</code> and <code>page</code>.']
  ];
  function docsPage(l) {
    const path = PATH.docs(l), M = api.example, id = n => norm(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const kind = (n, many = 0) => { const t = [...n.types].filter(x => x !== 'null'), k = t.includes('number') ? 'number' : t[0]; return TYPE[l][k][many] + (k === 'array' && n.items.types.size ? L(l, ' de ', ' of ') + kind(n.items, 1) : ''); };
    const type = f => f.date ? L(l, 'data (AAAA-MM-DD)', 'date (YYYY-MM-DD)') : kind(f.node) + (f.type === 'array' && !f.node.items.types.size ? L(l, ' de ', ' of ') + TYPE[l][f.dict.items][1] : '');
    const means = f => md(f.dict[l]) + (f.dict.values ? ' ' + Object.entries(f.dict.values).map(([k, v]) => `<code>${h(k)}</code>: ${h(v[l])}`).join('; ') + '.' : '') + (f.jsonOnly ? L(l, ' Só no JSON.', ' JSON only.') : '');
    const cols = [L(l, 'Campo', 'Field'), L(l, 'Tipo', 'Type'), L(l, 'Pode ser vazio', 'Can be empty'), L(l, 'O que significa', 'What it means')];
    const table = (fields, label) => `<table class="fields" aria-label="${h(label)}"><thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${fields.map(f => `<tr><th scope="row"><code>${h(f.path).replace(/\./g, '.<wbr>')}</code></th><td class="ty">${type(f)}</td><td class="nu"><span class="m">${cols[2]}: </span>${f.nullable ? L(l, 'sim', 'yes') : L(l, 'não', 'no')}</td><td class="me">${means(f)}</td></tr>`).join('')}</tbody></table>`;
    const file = (e, root) => `<section class="fdoc" id="${id(e.name)}"><h3>${h(e.name)}</h3><p>${md(e.dict[l])}.</p>
<p class="dl">${formats(e).map(x => `<a href="${root}v1/${e.file}.${x.toLowerCase()}">${e.name.includes('<') ? `${e.file}.${x.toLowerCase()}` : x}</a>`).join('')}</p>
${table(e.fields, L(l, `Campos de ${e.name}`, `Fields of ${e.name}`))}
${e.csvFields ? `<h4>${L(l, 'Colunas do CSV', 'Columns of the CSV')}</h4>${table(e.csvFields, L(l, `Colunas do CSV de ${e.name}`, `Columns of the CSV of ${e.name}`))}` : ''}<h4>${L(l, 'Exemplo', 'Example')}</h4>
<p class="note">${e.cut ? L(l, `<code>${e.file}.json</code>, com um só item de cada lista de objetos.`, `<code>${e.file}.json</code>, with only one item of each list of objects.`) : e.list ? L(l, 'Um registro do arquivo.', 'One record of the file.') : L(l, 'O arquivo inteiro.', 'The whole file.')}</p>
<pre class="rec" tabindex="0" role="region" aria-label="${h(L(l, `Exemplo de ${e.name}`, `Example of ${e.name}`))}">${h(JSON.stringify(e.example, null, 1))}</pre></section>`;
    // Tested as they are on the page.
    const examples = [
      ['curl', L(l, 'curl: baixar um arquivo', 'curl: download a file'), `curl -O ${ORIGIN}/v1/meta.json`],
      ['python', L(l, 'Python (pandas): as frases de uma reunião', 'Python (pandas): the sentences of one meeting'), L(l,
        `import pandas as pd\n\nurl = "${ORIGIN}/v1/sentences.csv"\nfrases = pd.read_csv(url)\nreuniao = frases[frases["meeting"] == ${M}]\nprint(reuniao[["id", "text_pt"]])`,
        `import pandas as pd\n\nurl = "${ORIGIN}/v1/sentences.csv"\nsentences = pd.read_csv(url)\nmeeting = sentences[sentences["meeting"] == ${M}]\nprint(meeting[["id", "text_en"]])`)],
      ['r', L(l, 'R (jsonlite): as últimas decisões', 'R (jsonlite): the latest decisions'), L(l,
        `library(jsonlite)\n\nreunioes <- fromJSON("${ORIGIN}/v1/meetings.json")\ntail(reunioes[, c("meeting", "date", "decision", "selic_rate")])`,
        `library(jsonlite)\n\nmeetings <- fromJSON("${ORIGIN}/v1/meetings.json")\ntail(meetings[, c("meeting", "date", "decision", "selic_rate")])`)]];
    const inWhole = sentences.find(s => s.unit === 'paragraph' && units([s], 'pt').length > 1), S1 = byMeeting.get(M)[0].id, [st, p, s] = S1.split('-');
    const desc = L(l, 'Documentação da API do Macrolexicon: os campos de cada arquivo, com tipos e exemplos tirados dos dados, identificadores, versões e acesso.', 'Documentation of the Macrolexicon API: the fields of each file, with types and examples taken from the data, identifiers, versions and access.');
    write(path, layout({
      l, path, alt: PATH.docs(other(l)), section: 'data', title: L(l, 'Documentação da API | Macrolexicon', 'API documentation | Macrolexicon'), desc, scripts: ['assets/copy.js'],
      body: root => `<div class="head wrap"><h1>${L(l, 'Documentação da API', 'API documentation')}</h1><p class="sum">${L(l, 'O que há em cada arquivo, campo por campo, com exemplos tirados dos dados.', 'What each file has, field by field, with examples taken from the data.')}</p>
<nav class="years" aria-label="${L(l, 'Arquivos', 'Files')}">${api.entries.map(e => `<a href="#${id(e.name)}">${h(e.name)}</a>`).join('')}</nav></div>
<section class="paper"><div class="wrap files"><h2>${L(l, 'Exemplos de uso', 'Usage examples')}</h2>
${examples.map(([k, t, code]) => `<h3>${t}</h3>\n<pre id="ex-${k}" tabindex="0" role="region" aria-label="${h(t)}">${h(code)}</pre>\n<div class="btns"><button type="button" class="btn dark" hidden data-copy-from="ex-${k}" data-ok="${L(l, 'Copiado', 'Copied')}" data-ko="${L(l, 'Não foi possível copiar', 'Could not copy')}">${L(l, 'Copiar exemplo', 'Copy example')}</button></div>`).join('\n')}
<h2>${L(l, 'Arquivos', 'Files')}</h2>
<p>${L(l, `Endereço de base: <code>${ORIGIN}/v1/</code>. Os textos estão em UTF-8. Um campo vazio é <code>null</code> no JSON e uma célula vazia no CSV; uma lista sem itens é <code>[]</code>, e não um campo vazio. No nome de um campo, o ponto separa os níveis e <code>[]</code> indica cada item de uma lista. A mesma descrição, em OpenAPI 3.1: <a href="${root}v1/openapi.json">openapi.json</a>.`,
        `Base address: <code>${ORIGIN}/v1/</code>. Texts are in UTF-8. An empty field is <code>null</code> in the JSON and an empty cell in the CSV; a list with no items is <code>[]</code>, not an empty field. In a field name, the dot separates levels and <code>[]</code> stands for each item of a list. The same description, in OpenAPI 3.1: <a href="${root}v1/openapi.json">openapi.json</a>.`)}</p>
${api.entries.map(e => file(e, root)).join('\n')}</div></section>
${qa([
  [L(l, 'Identificadores de frase', 'Sentence identifiers'),
    P_(L(l, `Cada frase tem um endereço próprio, como <code>${S1}</code>: <code>${st}</code> é o comunicado (<i lang="en">statement</i>) da reunião ${M}, <code>${p}</code> é o parágrafo e <code>${s}</code> é a frase dentro dele. A contagem começa em 1 e segue o texto em português.`,
      `Each sentence has its own address, such as <code>${S1}</code>: <code>${st}</code> is the statement of meeting ${M}, <code>${p}</code> is the paragraph and <code>${s}</code> is the sentence within it. Counting starts at 1 and follows the Portuguese text.`)),
    P_(L(l, `Quando os dois idiomas dividem um parágrafo em números diferentes de frases, ele fica inteiro numa só entrada, com um só identificador (<code>unit</code> vale <code>paragraph</code>). Em <code>changes</code>, as frases desse parágrafo são contadas à parte, no campo <code>part</code>. Com sufixo, <code>${inWhole.id}/1</code> é a primeira frase do parágrafo <code>${inWhole.id}</code>. Essa forma abreviada aparece nas <a href="${REPO}/tree/main/docs/auditorias">auditorias do repositório</a>; nos arquivos da API, o identificador não leva sufixo.`,
      `When the two languages divide a paragraph into different numbers of sentences, it is kept whole in a single entry, with a single identifier (<code>unit</code> is <code>paragraph</code>). In <code>changes</code>, the sentences of that paragraph are counted separately, in the field <code>part</code>. With a suffix, <code>${inWhole.id}/1</code> is the first sentence of paragraph <code>${inWhole.id}</code>. This short form appears in the <a href="${REPO}/tree/main/docs/auditorias">audits in the repository</a>; in the API files, the identifier has no suffix.`)),
    P_(L(l, 'Um identificador publicado não muda. A exceção é a reunião que ainda espera a tradução oficial: até ela sair, os identificadores dessa reunião são provisórios, porque o inglês pode mudar a divisão das frases. Depois, ficam fixos.',
      'A published identifier does not change. The exception is a meeting still awaiting its official translation: until it is out, the identifiers of that meeting are provisional, because the English may change how sentences are divided. After that, they are fixed.'))],
  [L(l, 'Projeções do Copom', 'Copom projections'),
    P_(L(l, 'O arquivo <code>projections</code> traz as projeções de inflação do próprio Copom e os números em que cada cenário se baseia, as premissas: Selic, câmbio e petróleo. Cada linha é um valor, como foi publicado, com o trecho original. Nada é calculado. As expectativas de inflação da pesquisa Focus ficam de fora, porque são do mercado, não do Copom.',
      'The file <code>projections</code> has the Copom’s own inflation projections and the numbers each scenario is based on, its assumptions: the Selic rate, the exchange rate and the oil price. Each row is one value, as published, with the original excerpt. Nothing is calculated. Inflation expectations from the Focus survey are left out, because they are the market’s, not the Copom’s.')),
    P_(L(l, `Os números vêm de três lugares do comunicado, indicados em <code>source</code>: a tabela, presente em todos os comunicados desde a reunião ${PROJ.table}, as frases do texto e as notas.`,
      `The numbers come from three places in the statement, given in <code>source</code>: the table, in every statement since meeting ${PROJ.table}, the sentences of the text and the notes.`)),
    P_(L(l, 'Três observações para ler os dados:', 'Three notes for reading the data:')),
    `<ul>${[L(l, '“Inflação”, sem complemento, recebe o código <code>ipca</code>.', '“Inflação” (inflation), with nothing added, gets the code <code>ipca</code>.'),
      L(l, 'Os cenários mudaram de nome ao longo do tempo, de <code>mercado</code> para <code>trajetorias_focus</code> e de <code>basico</code> para <code>referencia</code>, e os códigos não os juntam.',
        'The scenarios have changed names over time, from <code>mercado</code> to <code>trajetorias_focus</code> and from <code>basico</code> to <code>referencia</code>, and the codes do not join them.'),
      L(l, '<code>relevant_horizon</code> só é marcado quando o comunicado diz qual é o horizonte relevante.', '<code>relevant_horizon</code> is marked only when the statement says which one the relevant horizon is.')].map(x => `<li>${x}</li>`).join('')}</ul>`,
    P_(L(l, `Todos são cenários do Copom. <code>mercado</code> e <code>trajetorias_focus</code> usam trajetórias de juros e de câmbio esperadas pelo mercado, mas as projeções são do Copom. As expectativas do Focus citadas nos comunicados não fazem parte deste conjunto. O mesmo nome pode ter premissas diferentes em épocas diferentes, como <code>referencia</code>, em 2016 e desde 2022, e <code>alternativo</code>, na 245 e nas ${PROJ.runs('alternativo', l).replace(/^245, /, '')}. A tabela mostra só as premissas ditas com número.`,
      `All of them are scenarios of the Copom. <code>mercado</code> and <code>trajetorias_focus</code> use the interest rate and exchange rate paths expected by the market, but the projections are the Copom’s. The Focus expectations quoted in the statements are not part of this set. The same name can have different assumptions at different times, such as <code>referencia</code>, in 2016 and since 2022, and <code>alternativo</code>, at meetings ${PROJ.runs('alternativo', l)}. The table shows only the assumptions stated with a number.`)),
    PROJ.scenarios(l, root),
    P_(L(l, 'Os campos terminados em <code>_text</code>, <code>qualifier</code> e <code>excerpt</code> trazem as palavras do comunicado em português. O trecho da tradução oficial está em <code>excerpt_en</code>.', 'The fields ending in <code>_text</code>, <code>qualifier</code> and <code>excerpt</code> have the words of the Portuguese statement. The excerpt of the official translation is in <code>excerpt_en</code>.')
      + (PROJ.audit ? ' ' + L(l, `Cada reunião foi conferida por uma pessoa: <a href="${REPO}/blob/main/${PROJ.audit}">auditoria das projeções</a>.`, `Each meeting was checked by a person: <a href="${REPO}/blob/main/${PROJ.audit}" hreflang="pt-BR">audit of the projections</a>, in Portuguese.`) : ''))],
  [L(l, 'Versões', 'Versions'),
    P_(L(l, `A versão dos dados está em <code>version</code>, no <code>meta.json</code>. A atual é a ${release.version}. O último número (<i lang="en">patch</i>) sobe a cada reunião, com dados novos e correções. O do meio (<i lang="en">minor</i>) sobe quando há funcionalidades novas.`,
      `The version of the data is in <code>version</code>, in <code>meta.json</code>. The current one is ${release.version}. The last number (patch) goes up at each meeting, with new data and corrections. The middle one (minor) goes up when there are new features.`)),
    P_(L(l, `A API <code>/v1/</code> não terá mudanças que quebrem a compatibilidade: pode ganhar arquivos e campos, mas os que existem continuam. Um formato diferente terá um caminho novo. As mudanças de cada versão estão no <a href="${REPO}/blob/main/CHANGELOG.md">CHANGELOG</a>, em português.`,
      `The <code>/v1/</code> API will have no breaking changes: it may gain files and fields, but the existing ones stay. A different format will have a new path. The changes in each version are in the <a href="${REPO}/blob/main/CHANGELOG.md" hreflang="pt-BR">CHANGELOG</a>, in Portuguese.`))],
  [L(l, 'Atualização', 'Updates'),
    P_(L(l, 'Os dados mudam depois de cada reunião do Copom, com o novo comunicado. A tradução oficial em inglês costuma sair depois. Até lá, a reunião entra só em português: <code>text_en_status</code> vale <code>pending</code>, <code>url_en</code> e <code>text_en</code> ficam vazios e a linha do tempo em inglês marca <code>pending_translation</code>.',
      'The data change after each Copom meeting, with the new statement. The official English translation usually comes out later. Until then, the meeting is in Portuguese only: <code>text_en_status</code> is <code>pending</code>, <code>url_en</code> and <code>text_en</code> are empty and the English timeline says <code>pending_translation</code>.')),
    P_(L(l, 'No <code>meta.json</code>, <code>awaiting_translation</code> lista as reuniões à espera da tradução, e <code>generated_on</code> traz a data em que os arquivos foram gerados.',
      'In <code>meta.json</code>, <code>awaiting_translation</code> lists the meetings awaiting the translation, and <code>generated_on</code> gives the date the files were generated.'))],
  [L(l, 'Acesso', 'Access'), P_(ACCESS[l]),
    P_(L(l, 'Não há limite de uso declarado.', 'There is no stated usage limit.'))],
  [L(l, 'Servidor MCP', 'MCP server'),
    P_(L(l, `Assistentes de IA que aceitam o MCP (<i lang="en">Model Context Protocol</i>) podem consultar o Macrolexicon. O acesso é só de leitura, sem cadastro nem chave. Endereço: <code>${ORIGIN}/mcp</code>`,
      `AI assistants that support MCP (Model Context Protocol) can query Macrolexicon. Access is read-only, with no sign-up and no key. Address: <code>${ORIGIN}/mcp</code>`)),
    P_(L(l, 'No seu assistente, adicione um conector remoto com esta URL. O nome da opção muda de um programa para outro. Se ele perguntar pela autenticação, escolha nenhuma.',
      'In your assistant, add a remote connector with this URL. The name of the option varies from one program to another. If it asks about authentication, choose none.')),
    P_(L(l, 'O servidor tem sete ferramentas:', 'The server has seven tools:')),
    `<ul>${MCP_TOOLS.map(([n, pt, en]) => `<li><code>${n}</code>: ${L(l, pt, en)}</li>`).join('')}</ul>`,
    P_(L(l, 'Todas aceitam <code>lang</code>, com <code>pt</code> (o padrão) ou <code>en</code>. Se houver diferença entre os idiomas, vale o português.',
      'All of them take <code>lang</code>, with <code>pt</code> (the default) or <code>en</code>. Where the languages differ, the Portuguese prevails.')),
    P_(L(l, 'As ferramentas contam e datam, como o site, mas não dizem o que a mudança significa. O que o assistente escreve a partir delas é dele: cada resultado traz o endereço da página do site onde dá para conferir, a versão dos dados e a última reunião incluída.',
      'The tools count and date, like the site, but do not say what a change means. What the assistant writes from them is its own: every result has the address of the page on the site where it can be checked, the version of the data and the last meeting included.'))],
  [L(l, 'Licença', 'License'), P_(LICENSE[l])],
  [L(l, 'Como citar', 'How to cite'), cite(l)]
])}`
    }));
  }

  // schema.org Dataset (JSON-LD) for dataset search engines, on the data page. Texts are the page's own; the
  // distribution lists the main files of /v1/, which the build checks exist.
  const DIST = ['sentences', 'meetings', 'terms/index', 'context', 'votes', 'glossary', 'annexes', 'projections'];
  function dataset(l, desc, files) {
    const type = { JSON: 'application/json', CSV: 'text/csv' };
    const distribution = files.filter(([f]) => DIST.includes(f)).flatMap(([f, fmt, t]) => fmt.map(x => {
      const file = `v1/${f}.${x.toLowerCase()}`;
      if (!fs.existsSync(SITE + file)) throw Error(`JSON-LD: ${file} does not exist`);
      return { '@type': 'DataDownload', name: `${f}.${x.toLowerCase()}`, description: textOf(t), encodingFormat: type[x], contentUrl: `${ORIGIN}/${file}` };
    }));
    const ld = { '@context': 'https://schema.org', '@type': 'Dataset', name: TITLE[l], description: desc, url: `${ORIGIN}/${PATH.data(l)}`, identifier: doiUrl,
      license: 'https://opendatacommons.org/licenses/odbl/1-0/', isAccessibleForFree: true, inLanguage: ['pt-BR', 'en'],
      creator: { '@type': 'Person', name: 'Ricardo Basso Garcia', sameAs: 'https://orcid.org/0000-0001-7080-538X' },
      temporalCoverage: `${first.date.slice(0, 7)}/..`, spatialCoverage: { '@type': 'Place', name: L(l, 'Brasil', 'Brazil') }, version: release.version, distribution };
    return `<script type="application/ld+json">\n${JSON.stringify(ld, null, 1).replace(/</g, '\\u003c')}\n</script>\n`;
  }

  // ---- About.
  function aboutPage(l) {
    const path = PATH.about(l);
    write(path, layout({
      l, path, alt: PATH.about(other(l)), section: 'about',
      title: L(l, 'Sobre | Macrolexicon', 'About | Macrolexicon'),
      desc: L(l, 'O que é o Macrolexicon, de onde vêm os textos, quem faz e como citar.', 'What Macrolexicon is, where the texts come from, who makes it and how to cite it.'),
      body: root => `<div class="head wrap"><h1>${L(l, 'Sobre', 'About')}</h1><p class="sum">${L(l, 'O Macrolexicon mostra quando cada expressão entrou, mudou e saiu dos comunicados do Copom.', 'Macrolexicon shows when each expression entered the Copom’s statements, changed and was dropped.')}</p></div>
${qa([
  [L(l, 'Para que serve', 'What it is for'),
    P_(L(l, `Quem acompanha juros no Brasil lê cada comunicado procurando o que mudou. O site guarda essa memória: são ${N} comunicados, de ${monthYear(first.date, l)} até hoje, em português e na tradução oficial em inglês.`, `People who follow Brazilian interest rates read each statement looking for what changed. This site keeps that memory: ${N} statements, from ${monthYear(first.date, l)} to today, in Portuguese and in the official English translation.`)),
    P_(L(l, 'É gratuito e pensado para jornalistas, pesquisadores e investidores.', 'It is free and made for journalists, researchers and investors.'))],
  [L(l, `Por que desde ${first.date.slice(0, 4)}?`, `Why from ${first.date.slice(0, 4)}?`),
    P_(L(l, `Em ${monthYear(first.date, l)}, na ${ordinal(first.meeting, l)} reunião, o comunicado deixou de ser uma nota de poucas frases e passou a trazer cenário, projeções e riscos. É a partir daí que os textos podem ser comparados.`, `In ${monthYear(first.date, l)}, at the ${ordinal(first.meeting, l)} meeting, the statement stopped being a note of a few sentences and began to set out the outlook, projections and risks. From then on, the texts can be compared.`)),
    P_(L(l, 'Uma expressão que já estava no primeiro comunicado pode ser mais antiga.', 'An expression already in the first statement may be older.'))],
  [L(l, 'De onde vêm os textos', 'Where the texts come from'),
    P_(L(l, 'Do Banco Central do Brasil, sem correção. Cada reunião traz o comunicado completo, a decisão e os votos, com ligação para o original. Se houver diferença entre os idiomas, vale o português.', 'From the Banco Central do Brasil, uncorrected. Each meeting has the full statement, the decision and the votes, with a link to the original. Where the languages differ, the Portuguese prevails.')),
    P_(L(l, 'IPCA e desemprego vêm do IBGE, como foram publicados na época de cada reunião.', 'IPCA inflation and unemployment come from IBGE, as first published at the time of each meeting.')),
    P_(L(l, 'O código foi escrito com auxílio do Claude Code; os dados foram conferidos com as fontes originais.', 'The code was written with the help of Claude Code; the data were checked against the original sources.'))],
  [L(l, 'Quem faz', 'Who makes it'),
    P_(L(l, '<b>Ricardo Basso Garcia</b> é pesquisador e cientista de dados. É bacharel e mestre em Linguística pela Unicamp, doutor em Ciências pela USP e tem formação em ciência de dados aplicada ao mercado financeiro. <a href="https://orcid.org/0000-0001-7080-538X">ORCID 0000-0001-7080-538X</a>', '<b>Ricardo Basso Garcia</b> is a researcher and data scientist, with a BA and an MA in Linguistics from Unicamp, a PhD from the University of São Paulo (USP) and training in data science applied to financial markets. <a href="https://orcid.org/0000-0001-7080-538X">ORCID 0000-0001-7080-538X</a>')),
    P_(L(l, 'Projeto independente, sem vínculo com o Banco Central do Brasil.', 'An independent project, not affiliated with the Banco Central do Brasil.'))],
  [L(l, 'Como citar', 'How to cite'), cite(l)],
  [L(l, 'Privacidade', 'Privacy'), P_(L(l, 'O site conta visitas, páginas e países com o Cloudflare Web Analytics, sem cookies e sem identificar quem visita. Mensagens enviadas ao contato servem só para respondê-las.', 'The site counts visits, pages and countries with Cloudflare Web Analytics, without cookies and without identifying visitors. Messages sent to the contact address are used only to reply to them.'))],
  [L(l, 'Encontrou um erro?', 'Found a mistake?'), P_(L(l, 'Escreva para <a href="mailto:contact@macrolexicon.org">contact@macrolexicon.org</a>, com a data da reunião e a frase.', 'Write to <a href="mailto:contact@macrolexicon.org">contact@macrolexicon.org</a>, with the meeting date and the sentence.'))]
])}`
    }));
  }

  // ---- llms.txt (llmstxt.org), in English: title, summary, reading rules and sections of links. It says nothing of its
  // own: say() returns a text only if the English page has it, and the build stops if the page no longer does.
  // One change: the summary gives the month of the latest statement where the page says "today".
  function llms() {
    const l = 'en', html = Object.fromEntries(['home', 'meetings', 'glossary', 'how', 'data', 'docs', 'about', 'rss'].map(k => [k, fs.readFileSync(SITE + PATH[k](l) + 'index.html', 'utf8')]));
    const say = (k, ...xs) => { for (const x of xs) if (!textOf(html[k]).includes(x)) throw Error(`llms.txt: not on the page ${PATH[k](l)}: ${x}`); return xs.join(' '); };
    const link = (name, path, text) => { const f = path.split('#')[0]; if (!fs.existsSync(SITE + f + (/(^|\/)$/.test(f) ? 'index.html' : ''))) throw Error(`llms.txt: ${path} does not exist`); return `- [${name}](${ORIGIN}/${path})${text ? ': ' + text : ''}`; };
    // A page: its name in the menu and its own description.
    const page = (k, name) => link(name, PATH[k](l), textOf(html[k].match(/<meta name="description" content="([^"]*)">/)[1]));
    const menu = k => MENU.find(m => m[0] === k)[2];
    const rule = (title, ...xs) => `- **${say('how', title)}:** ${say('how', ...xs)}`;
    const main = [...DIST, `changes/${ms[last].meeting}`, 'meta'];
    const file = ([f, fmt, t]) => { say('data', textOf(t)); return link(f + '.json', `v1/${f}.json`, textOf(t.replace(/<\/?code>/g, '`')) + (fmt.includes('CSV') ? ` ([CSV](${ORIGIN}/v1/${f}.csv))` : '')); };
    fs.writeFileSync(SITE + 'llms.txt', `# Macrolexicon

> ${say('about', 'Macrolexicon shows when each expression entered the Copom’s statements, changed and was dropped.', `${N} statements, from ${monthYear(first.date, l)} to today, in Portuguese and in the official English translation.`).replace(' to today,', ` to ${monthYear(ms[last].date, l)},`)}

${say('about', SUBTITLE.en)}. ${say('about', 'It is free and made for journalists, researchers and investors.', 'An independent project, not affiliated with the Banco Central do Brasil.')}

${menu('how')}:

${say('how', PRINCIPLE.en)}

${[
      rule('The band', '“Dropped in” gives the date of the first statement without the expression. Being dropped from the statement does not mean being dropped from the debate: the expression may still appear in the minutes.', 'An expression already in the first statement may be older.'),
      rule('What changed in the text', 'The comparison is automatic, by word similarity, with no human reading.', 'The comparison is done on the Portuguese text and carried over to the English page.'),
      rule('The votes', 'The vote count lists first those who voted for the decision, then those who preferred another option.', 'The site does not say why anyone voted otherwise.'),
      rule('Search', 'In search and in the glossary, counts are of the exact expression, plural included.'),
      rule('The wording', 'Some entries group variations. “Global environment”, for example, also counts “external environment” and “global outlook”.'),
      rule('The languages', 'The original is in Portuguese. The English is the Banco Central’s official translation, which usually comes out later.', 'Whether an expression is in a statement follows the Portuguese, which prevails.'),
      rule('Inflation and unemployment', 'Inflation (IPCA) and unemployment are the latest figures released by IBGE up to the day of the meeting. Unemployment is shown as first published. IBGE has since revised the series, so current values may differ.', 'Appearing side by side does not mean one caused the other.'),
      rule('The texts', 'Collected from the Banco Central as published, typos included: the Portuguese from its official API, the English from its official pages. Each meeting links to the original statement.')
    ].join('\n')}

## Pages

${[page('home', 'Home'), ...['meetings', 'glossary', 'how', 'about'].map(k => page(k, menu(k))), page('rss', say('rss', 'RSS feed')), ...['en', 'pt'].map(k => link(`feed.xml, ${k === 'en' ? 'English' : 'Portuguese'}`, PATH.feed(k), say('data', 'One item per meeting')))].join('\n')}

## ${menu('data')}

${link(menu('data'), PATH.data(l), say('data', 'The same files the site uses, open and with no sign-up.', 'Field names are in English. The /v1/ path changes only if the format does. They are static files, with no access key.'))}
${page('docs', say('docs', 'API documentation'))}
${link(say('docs', 'Copom projections'), PATH.docs(l) + '#copom-projections', say('docs', 'Each row is one value, as published, with the original excerpt. Nothing is calculated.', 'Inflation expectations from the Focus survey are left out, because they are the market’s, not the Copom’s.'))}
${link(say('docs', 'MCP server'), PATH.docs(l) + '#mcp-server', say('docs', 'AI assistants that support MCP (Model Context Protocol) can query Macrolexicon. Access is read-only, with no sign-up and no key.', `Address: ${ORIGIN}/mcp`))}
${link('openapi.json', 'v1/openapi.json', say('data', 'The same description, in OpenAPI 3.1'))}
${main.map(f => file(apiFiles(l).find(x => x[0] === f))).join('\n')}

## ${say('data', 'License')}

- [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/): ${say('data', 'Data under ODbL 1.0, the same license as the Banco Central’s API: use it freely, credit the source and keep open any derived database you publish. The code is MIT. Statement texts: Banco Central do Brasil. IPCA inflation and unemployment: IBGE. Do not use the Banco Central’s logo.')}

## ${say('data', 'How to cite')}

- [${release.doi}](${doiUrl}): ${say('data', 'This DOI always points to the latest version.', `Garcia, R. B. (${release.year}). ${TITLE.en} [Data set]. Zenodo. ${doiUrl}`)}
`);
  }

  for (const l of LANGS) {
    home(l); searchPage(l); dataPage(l); docsPage(l); meetingsPage(l); glossaryPage(l); howPage(l); aboutPage(l); rssPage(l);
    for (const T of terms) termPage(T, l);
    ms.forEach((_, i) => meetingPage(i, l));
    feed(l);
  }
  llms();
  // Share image source: a 1200 x 630 card per language with the real bands of the map, turned into
  // site/assets/share-<lang>.png by tools/share-image.py. Not indexed (noindex, open to crawlers so they can read it), not in the sitemap.
  for (const l of LANGS) {
    const rows = mapGroups(l).flatMap(g => g.rows);
    fs.mkdirSync(SITE + 'share/' + l, { recursive: true });
    fs.writeFileSync(SITE + `share/${l}/index.html`, `<!DOCTYPE html><html lang="${HTML_LANG[l]}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Macrolexicon</title><link rel="stylesheet" href="../../assets/site.css"></head>
<body class="card"><div class="cbrand"><b>Macrolexicon</b><span>${SUBTITLE[l]}</span></div><h1>${L(l, 'Desde quando o Copom diz isso?', 'Since when has the Copom said that?')}</h1>
<div class="cmap">${ticks(ms)}${rows.map(o => strip(o.X)).join('')}</div><p class="curl">macrolexicon.org</p></body></html>\n`);
  }
  // Not found. The Cloudflare Worker serves the nearest 404.html, going up from the folder of the address asked for:
  // en/404.html for addresses under /en/, 404.html for the rest. Not in the sitemap.
  const notFoundBody = {
    pt: `<div class="head wrap col"><h1>Página não encontrada</h1><p class="sum">Este endereço não existe. <a href="/">Ir para o início</a>. <span lang="en">Page not found. <a href="/en/">Go to the English home page</a>.</span></p></div>`,
    en: `<div class="head wrap col"><h1>Page not found</h1><p class="sum">This address does not exist. <a href="/en/">Go to the home page</a>.</p><p class="meta" lang="pt-BR">Página não encontrada. <a href="/">Ir para a página inicial em português</a>.</p></div>` };
  for (const l of LANGS) {
    const file = PATH.home(l) + '404.html';
    fs.writeFileSync(SITE + file, layout({ l, path: PATH.home(l), alt: null, noindex: true, abs: true, notFound: true, title: L(l, 'Página não encontrada | Macrolexicon', 'Page not found | Macrolexicon'), desc: L(l, 'Página não encontrada.', 'Page not found.'), body: () => notFoundBody[l] }));
    // Served at any depth, so every address in it must be absolute.
    const rel = [...fs.readFileSync(SITE + file, 'utf8').matchAll(/\b(?:href|src)="([^"]*)"/g)].map(m => m[1]).filter(u => !/^(\/|#|https:)/.test(u));
    if (rel.length) throw Error(`${file} has relative addresses: ${rel.join(' ')}`);
  }
  // Sitemap with the language pairs: every page but the share cards and the 404s. lastmod is the generation date,
  // since every build rewrites every page.
  const pairs = [[PATH.home('pt'), PATH.home('en')], [PATH.meetings('pt'), PATH.meetings('en')], [PATH.search('pt'), PATH.search('en')], [PATH.glossary('pt'), PATH.glossary('en')], [PATH.how('pt'), PATH.how('en')], [PATH.about('pt'), PATH.about('en')], [PATH.data('pt'), PATH.data('en')], [PATH.docs('pt'), PATH.docs('en')], [PATH.rss('pt'), PATH.rss('en')], ...terms.map(T => [PATH.term('pt', T.t), PATH.term('en', T.t)]), ...ms.map(r => [PATH.meeting('pt', r.meeting), PATH.meeting('en', r.meeting)])];
  const alt = ([pt, en]) => `<xhtml:link rel="alternate" hreflang="pt-BR" href="${ORIGIN}/${pt}"/><xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/${pt}"/>`;
  fs.writeFileSync(SITE + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pairs.flatMap(p => p.map(u => `<url><loc>${ORIGIN}/${u}</loc><lastmod>${generated}</lastmod>${alt(p)}</url>`)).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(SITE + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  return count;
}
