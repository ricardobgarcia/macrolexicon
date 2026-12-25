// Documentation of /v1/, from the files just written there and from the dictionary docs/api-fields.json (what each field
// means). Types, formats and empty fields are read from the data, never written by hand. The build stops if the data has
// a field that is not in the dictionary, or the dictionary has one that no longer exists. Called by build.mjs: it writes
// site/v1/openapi.json and returns what the documentation page (pages.mjs) shows.
import fs from 'node:fs';
const DIR = 'site/v1/', DICT = 'docs/api-fields.json', SELF = 'openapi.json';
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// ---- What the data looks like. A node gathers every value found at one path.
const node = () => ({ types: new Set(), keys: new Map(), objects: 0, items: null, strings: new Set() });
// alias: path -> path with the same fields; both add to the same node (timeline_en and timeline_pt).
function read(n, v, path, ctx) {
  const type = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v;
  n.types.add(type);
  if (type === 'string') n.strings.add(v);
  if (type === 'array') { n.items ??= node(); for (const x of v) read(n.items, x, path + '[]', ctx); }
  if (type === 'object') {
    n.objects++;
    for (const [k, x] of Object.entries(v)) {
      const p = path ? `${path}.${k}` : k, to = ctx.alias[p] ?? p;
      if (!n.keys.has(k)) n.keys.set(k, { node: ctx.nodes[to] ??= node(), path: p, count: 0 });
      n.keys.get(k).count++;
      read(ctx.nodes[to], x, to, ctx);
    }
  }
}
const typeOf = (n, where, dict) => {
  const t = new Set(n.types); t.delete('null'); if (t.has('number')) t.delete('integer');
  if (t.size > 1) throw Error(`${where}: more than one type (${[...t].join(', ')})`);
  const type = [...t][0] ?? null, items = dict?.items;
  if (type === 'array' && !n.items.types.size && !items) throw Error(`${DICT}: ${where} is an empty list in every file; give the type of its items ("items")`);
  if (type === 'array' && items && n.items.types.size && typeOf(n.items, where + '[]').type !== items) throw Error(`${DICT}: ${where}: items is "${items}", but the data has ${[...n.items.types].join(', ')}`);
  const date = type === 'string' && n.strings.size > 0 && [...n.strings].every(s => /^\d{4}-\d{2}-\d{2}$/.test(s));
  return { type, date, nullable: n.types.has('null') || dict?.nullable === true };
};
// A CSV has only text: numbers are recognized by their form, and an empty cell is null.
const fromCsv = s => s === '' ? null : /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s;

export function documentApi({ parseCsv, origin, docs, release, notice }) {
  const dict = JSON.parse(fs.readFileSync(DICT, 'utf8')).files, problems = [];
  const all = fs.readdirSync(DIR, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => fs.statSync(DIR + f).isFile() && f !== SELF).sort();
  const pattern = name => new RegExp('^' + name.split(/<[^>]+>/).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([^/]+)') + '\\.(json|csv)$');
  const taken = new Set(), json = f => JSON.parse(fs.readFileSync(DIR + f, 'utf8')), csv = f => parseCsv(fs.readFileSync(DIR + f, 'utf8'));
  // Exact names first, so that terms/index is not one of terms/<slug>.
  const names = Object.keys(dict), found = {};
  for (const name of [...names].sort((a, b) => a.includes('<') - b.includes('<'))) {
    found[name] = all.filter(f => !taken.has(f) && pattern(name).test(f));
    for (const f of found[name]) taken.add(f);
    if (!found[name].some(f => f.endsWith('.json'))) problems.push(`${name}: in the dictionary, but there is no such file in ${DIR}`);
  }
  for (const f of all) if (!taken.has(f)) problems.push(`${f}: not in the dictionary`);
  // The example: the latest meeting with both languages.
  const meetings = json('meetings.json'), M = meetings.filter(r => r.text_en_status === 'available').at(-1).meeting;

  const entries = names.filter(name => found[name].length).map(name => {
    const d = dict[name], files = found[name], js = files.filter(f => f.endsWith('.json')), cs = files.filter(f => f.endsWith('.csv'));
    for (const l of ['pt', 'en', 'schema']) if (!d[l]) problems.push(`${name}: no "${l}" in the dictionary`);
    const used = new Set(), ctx = { nodes: {}, alias: Object.fromEntries(Object.entries(d.fields).filter(([, x]) => x.same_as).map(([p, x]) => [p, x.same_as])) };
    const root = node(), docs_ = js.map(json), list = Array.isArray(docs_[0]);
    for (const v of docs_) for (const x of list ? v : [v]) read(root, x, '', ctx);
    if (!root.objects) throw Error(`${name}: an empty list cannot be documented`);
    // Fields in the order of the data. Descriptions come from the dictionary.
    const fields = [];
    const visit = (n, where, dictFields, out) => {
      for (const { node: c, path, count } of n.keys.values()) {
        const x = dictFields[path], at = `${where} ${path}`;
        used.add(path);
        if (!x) { problems.push(`${at}: in the data, not in the dictionary`); continue; }
        for (const l of ['pt', 'en']) if (!x[l]) problems.push(`${at}: no description in "${l}"`);
        if (count !== n.objects) problems.push(`${at}: missing from ${n.objects - count} of ${n.objects} records`);
        if (x.values) for (const s of c.strings) if (!x.values[s]) problems.push(`${at}: value "${s}" is not in the dictionary`);
        out.push({ path, ...typeOf(c, at, x), node: c, dict: x });
        if (x.same_as) continue;
        let inner = c; while (inner.items) inner = inner.items;
        visit(inner, where, dictFields, out);
      }
    };
    visit(root, name, d.fields, fields);
    for (const p of Object.keys(d.fields)) if (!used.has(p)) problems.push(`${name} ${p}: in the dictionary, not in the data`);
    // The columns of the CSV: some of the JSON fields, or a set of their own (csv_fields).
    let columns = null, csvFields = null;
    if (cs.length) {
      const tables = cs.map(csv); columns = tables[0][0];
      if (tables.some(t => t[0].join() !== columns.join())) problems.push(`${name}: the CSV files do not have the same columns`);
      if (d.csv_fields) {
        const n = node(); for (const [h, ...rows] of tables) for (const r of rows) read(n, Object.fromEntries(h.map((k, i) => [k, fromCsv(r[i])])), '', { nodes: ctx.csv ??= {}, alias: {} });
        csvFields = []; used.clear(); visit(n, `${name}.csv`, d.csv_fields, csvFields);
        for (const p of Object.keys(d.csv_fields)) if (!used.has(p)) problems.push(`${name}.csv ${p}: in the dictionary, not in the data`);
      } else for (const k of columns) if (!root.keys.has(k)) problems.push(`${name}.csv ${k}: not a field of the JSON`);
    } else if (d.csv_fields) problems.push(`${name}: csv_fields in the dictionary, but there is no CSV`);
    if (columns && !csvFields) for (const f of fields) f.jsonOnly = !columns.includes(f.path);
    // The example record. In a file with long lists of objects, one item of each: the one of meeting M, if there is one.
    let cut = false, file = js[0].replace(/\.json$/, '');
    const trim = v => Array.isArray(v) && v.length > 1 && v.every(isObject) ? (cut = true, [trim(v.find(x => x.meeting === M || x.meetings?.includes(M)) ?? v[0])])
      : isObject(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trim(x)])) : v;
    let example;
    if (list) example = docs_[0].find(x => x.meeting === M) ?? docs_[0].at(-1);
    else {
      const has = v => Object.values(v).some(x => isObject(x) && x.points?.some(p => p.meeting === M && p.occurrences.length));
      const i = Math.max(0, docs_.findIndex(v => v.meeting === M || has(v)));
      example = trim(docs_[i]); file = js[i].replace(/\.json$/, '');
    }
    return { name, dict: d, list, fields, csvFields, columns, example, cut, file, count: js.length, root };
  });
  if (problems.length) throw Error(`${DICT} and ${DIR} do not match:\n  ` + problems.join('\n  '));

  // ---- openapi.json (OpenAPI 3.1): each file is a GET. The schemas come from the same nodes and the same dictionary.
  const schemas = {}, plain = s => s.replace(/\.$/, ''), sentence = s => plain(s) + '.';
  const describe = x => x.en + (x.values ? ' ' + Object.entries(x.values).map(([k, v]) => `\`${k}\`: ${v.en}`).join('; ') + '.' : '');
  function schemaOf(n, x, where, dictFields) {
    const { type, date, nullable } = typeOf(n, where, x), s = {};
    if (type) s.type = nullable ? [type, 'null'] : type;
    if (date) s.format = 'date';
    if (x?.values) s.enum = [...Object.keys(x.values), ...(nullable ? [null] : [])];
    if (type === 'array') s.items = n.items.types.size ? schemaOf(n.items, null, where + '[]', dictFields) : { type: x.items };
    if (type === 'object') {
      s.properties = {}; s.required = [...n.keys.keys()];
      for (const [k, c] of n.keys) {
        const f = dictFields[c.path], named = f.schema ?? dictFields[f.same_as]?.schema;
        const v = schemaOf(c.node, f, c.path, dictFields);
        if (named) schemas[named] = v;
        s.properties[k] = { ...(named ? { $ref: '#/components/schemas/' + named } : v), description: describe(f) };
      }
    }
    return s;
  }
  const paths = {};
  for (const e of entries) {
    const own = schemaOf(e.root, null, e.name, e.dict.fields), ref = { $ref: '#/components/schemas/' + e.dict.schema };
    schemas[e.dict.schema] = { description: sentence(e.dict.en), ...own };
    const param = e.name.match(/<([^>]+)>/)?.[1], url = '/' + e.name.replace(/<([^>]+)>/, '{$1}'), value = param && e.file.split('/').at(-1);
    const parameters = param && [{ name: param, in: 'path', required: true, description: e.dict.fields[param].en, schema: { type: e.root.keys.get(param).node.types.has('integer') ? 'integer' : 'string' }, example: fromCsv(value) }];
    const op = (format, content, description) => ({ get: { operationId: `get${e.dict.schema}${format}`, summary: plain(e.dict.en), description, ...(param ? { parameters } : {}),
      responses: { 200: { description: 'The file.', content }, ...(param ? { 404: { description: 'There is no such file.' } } : {}) } } });
    paths[url + '.json'] = op('Json', { 'application/json': { schema: e.list ? { type: 'array', items: ref } : ref, example: e.list ? [e.example] : e.example } },
      e.cut ? 'In the example, each list of objects is cut to one item.' : e.list ? 'In the example, the list is cut to one record.' : 'The example is the whole file.');
    if (e.columns) paths[url + '.csv'] = op('Csv', { 'text/csv': { schema: { type: 'string' } } },
      `UTF-8, comma-separated, with a header. An empty cell is null. Columns: ${e.csvFields ? e.csvFields.map(f => `\`${f.path}\` (${plain(f.dict.en)})`).join('; ') : e.columns.map(c => `\`${c}\``).join(', ')}.`);
  }
  const openapi = {
    openapi: '3.1.0',
    info: { title: 'Macrolexicon API', version: release.version, summary: 'Static files with the statements of the Copom, sentence by sentence.', description: `${notice} The files are static, with no access key. The path /v1/ is the version of the format; the version above is that of the data.`,
      contact: { name: 'Macrolexicon', url: origin, email: 'contact@macrolexicon.org' }, license: { name: 'Open Database License (ODbL) 1.0', identifier: 'ODbL-1.0' } },
    externalDocs: { description: 'Documentation, field by field', url: `${origin}/${docs}` },
    servers: [{ url: `${origin}/v1` }], security: [], paths, components: { schemas: Object.fromEntries(Object.entries(schemas).sort(([a], [b]) => a < b ? -1 : 1)) }
  };
  fs.writeFileSync(DIR + SELF, JSON.stringify(openapi, null, 1) + '\n');
  return { entries, example: M };
}
