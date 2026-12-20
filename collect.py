"""Coleta os comunicados do Copom. Português pela API aberta do Banco Central, inglês pelas páginas públicas.

Uso:  pip install playwright && playwright install chromium
      python collect.py --from 200
      python collect.py --reextract [reunião ...]   refaz texts/ a partir de raw/, sem rede
      node build.mjs

Grava, sem sobrescrever o que já existe:
  raw/pt/<reunião>.json e raw/en/<reunião>.html   cópia exata do que foi recebido
  raw/manifest.csv                                endereço, data de captura e SHA-256 de cada cópia
  texts/pt/<reunião>.txt e texts/en/<reunião>.txt texto limpo, um parágrafo por bloco
  meetings.csv                                    data, decisão, taxa e identificadores
Se o inglês ainda não saiu, grava só o português (bcb_id_en vazio) e avisa; a próxima execução busca o inglês.
Com --reextract, reescreve texts/ a partir das cópias em raw/ e lista o que mudou; não toca em raw/ nem em meetings.csv.
"""
import argparse, csv, datetime, hashlib, html.parser, json, pathlib, re, sys, time, urllib.request, zoneinfo
from playwright.sync_api import sync_playwright

BASE = "https://www.bcb.gov.br"
API = "/api/servico/sitebcb/copom/"
LISTA = {"pt": "/controleinflacao/comunicadoscopom/cronologicos", "en": "/en/monetarypolicy/copomstatements/cronologicos"}
NUMERO = {"pt": re.compile(r"(\d{2,3})ª\s+reunião", re.I), "en": re.compile(r"(\d{2,3})(?:st|nd|rd|th)\s+Meeting", re.I)}
PARE = re.compile(r"^\s*(Votaram|Tabela 1|Presentes|The following members|Table 1|Note:|Nota:)", re.I)
# Cabeçalho das páginas em inglês de 2016 e 2017 (reuniões 200 a 205), removido pelo texto exato, nunca pela posição.
CABECALHO = re.compile(r'The Copom released the following note to the public:|["“]?\d{3}(?:st|nd|rd|th) Meeting of the Monetary Policy Committee \(“Copom”\) of the Central Bank of Brazil Press Release\*?')
DECISAO = [("hold", r"mant[ée]m|manter|manuten"), ("cut", r"redu[zç]"), ("raise", r"elev|aument")]
CORPO_EN = "main [class^='ExternalClass']"  # contêiner do texto nas páginas em inglês
BRASILIA = zoneinfo.ZoneInfo("America/Sao_Paulo")  # horário das datas geradas; as linhas antigas do manifesto ficam em UTC
CAMPOS = ["meeting", "date", "decision", "selic_rate", "bcb_id_pt", "bcb_id_en"]

class Blocos(html.parser.HTMLParser):
    """Texto de um trecho de HTML, quebrado a cada elemento de bloco. Tabelas ficam só no original."""
    QUEBRA = {"p", "div", "br", "li", "ul", "ol", "table", "h1", "h2", "h3", "h4"}
    def __init__(self): super().__init__(convert_charrefs=True); self.out, self.tabela = [""], 0
    def handle_starttag(self, t, _):
        if t == "table": self.tabela += 1
        if t in self.QUEBRA: self.out.append("")
    def handle_endtag(self, t):
        if t == "table": self.tabela -= 1
        if t in self.QUEBRA: self.out.append("")
    def handle_data(self, x):
        if not self.tabela: self.out[-1] += x

def paragrafos(itens):
    """Parágrafos do corpo, até a lista de votantes ou a tabela. Devolve também o que sobrou depois."""
    ts = [t for t in (re.sub(r"\s+", " ", t.replace("\u200b", "")).strip() for t in itens) if t]
    ts = [t for t in ts if not CABECALHO.fullmatch(t)]
    if ts and ts[0][0] in '"“': ts[0] = ts[0][1:].lstrip()
    corte = next((i for i, t in enumerate(ts) if PARE.match(t)), len(ts))
    resto = [t for t in ts[corte:] if not PARE.match(t) and not re.match(r"(Proje[çc]|Varia[çc]|No cenário|Inflation proj|Year-over|In the reference|\W*$)", t)]
    return ts[:corte], resto

def ler_en(pg, arquivo):
    """Parágrafos da cópia em raw/en, como paragrafos(). Lê <p> e <li> na ordem da página (a lista de 242 a 252 está em <li>)."""
    pg.set_content("<main>" + arquivo.read_text(encoding="utf8") + "</main>")
    ps = pg.locator("main p, main li:not(:has(p, li))").all_inner_texts()
    if any(x.replace("\u200b", "").strip() for x in ps): return paragrafos(ps)
    # algumas páginas antigas (ex.: 207, 209) usam <div> e <br>, às vezes com um <p> vazio
    b = Blocos(); b.feed(pg.eval_on_selector(CORPO_EN, "x => x.innerHTML")); b.close(); return paragrafos(b.out)

def brutos_de(n): return {"pt": pathlib.Path("raw/pt", f"{n}.json"), "en": pathlib.Path("raw/en", f"{n}.html")}

def extrair(pg, n):
    """Corpo e sobras dos dois idiomas a partir de raw/, e os avisos de conferência."""
    brutos = brutos_de(n); doc = json.loads(brutos["pt"].read_bytes())["conteudo"][0]
    b = Blocos(); b.feed(doc["textoComunicado"]); b.close()
    textos = {"pt": paragrafos(b.out), "en": ler_en(pg, brutos["en"]) if brutos["en"].exists() else ([], [])}  # inglês pode não ter saído
    avisos = [f"texto depois dos votantes ({l}): {resto[0][:60]}" for l, (_, resto) in textos.items() if resto]
    textos = {l: t[0] for l, t in textos.items()}
    if all(textos.values()) and len(textos["pt"]) != len(textos["en"]): avisos.append(f"{len(textos['pt'])} parágrafos em português e {len(textos['en'])} em inglês: acerte as linhas em branco ou alignment.csv")
    return doc, textos, avisos

def gravar_texto(arquivo, paragrafos_):
    novo = "\n\n".join(paragrafos_) + "\n"; antigo = arquivo.read_text(encoding="utf8") if arquivo.exists() else None
    if antigo != novo: arquivo.write_text(novo, encoding="utf8")
    return antigo, novo

def reextrair(desde, so):
    """Refaz texts/ a partir de raw/, sem rede. Reescreve o que mudou e diz quais arquivos foram."""
    numeros = sorted(int(x.stem) for x in pathlib.Path("raw/pt").glob("*.json"))
    numeros = [n for n in numeros if n in so] if so else [n for n in numeros if n >= desde]
    for n in set(so) - set(numeros): print("CONFERIR:", n, "- sem cópia em raw/pt", file=sys.stderr)
    mudou = []
    with sync_playwright() as p:
        nav = p.chromium.launch(); pg = nav.new_page()
        for n in numeros:
            _, textos, avisos = extrair(pg, n)
            for motivo in avisos: print("CONFERIR:", n, "-", motivo, file=sys.stderr)
            sem_en = not brutos_de(n)["en"].exists()
            if not textos["pt"] or not (textos["en"] or sem_en): print("CONFERIR:", n, "- texto não encontrado; texts/ mantido", file=sys.stderr); continue
            if sem_en: print("CONFERIR:", n, "- inglês aguardando tradução oficial; só o português foi relido", file=sys.stderr)
            for l in ("pt", "en") if not sem_en else ("pt",):
                arq = pathlib.Path("texts", l, f"{n}.txt"); arq.parent.mkdir(parents=True, exist_ok=True)
                antigo, novo = gravar_texto(arq, textos[l])
                if antigo != novo: mudou.append(arq.as_posix())
        nav.close()
    print(f"{len(numeros)} reuniões relidas de raw/; {len(mudou)} arquivos de texts/ reescritos" + (":" if mudou else "."))
    for x in mudou: print("  ", x)

def guardar(arquivo, dados, url):
    """Arquiva a cópia original e registra no manifesto. Nunca altera uma cópia existente."""
    arquivo.parent.mkdir(parents=True, exist_ok=True)
    if arquivo.exists(): return arquivo.read_bytes()
    arquivo.write_bytes(dados); m = pathlib.Path("raw/manifest.csv"); novo = not m.exists()
    with m.open("a", encoding="utf8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        if novo: w.writerow(["file", "url", "fetched_at", "sha256"])
        w.writerow([arquivo.as_posix(), url, datetime.datetime.now(BRASILIA).isoformat(timespec="seconds"), hashlib.sha256(dados).hexdigest()])
    return dados

def baixar(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Macrolexicon/1.0"}), timeout=60) as r: return r.read()

def decisao(texto):
    """Decisão e taxa a partir do título; nos comunicados antigos, da frase da decisão no texto."""
    tipo = next((k for k, p in DECISAO if re.search(p, texto, re.I)), None)
    taxa = re.search(r"(\d{1,2},\d{1,2})\s*%", texto)
    return (tipo, f"{float(taxa[1].replace(',', '.')):.2f}") if tipo and taxa else None

def listar(pg, base, lang):
    pg.goto(base + LISTA[lang]); pg.wait_for_selector("main h4 a")
    itens = pg.eval_on_selector_all("main h4 a", "x => x.map(a => [a.textContent, a.getAttribute('href')])")
    return {int(m[1]): (t.strip(), h) for t, h in itens if (m := NUMERO[lang].search(t))}

def coletar(desde, pausa, base=BASE, executavel=None):
    for l in ("pt", "en"): pathlib.Path("texts", l).mkdir(parents=True, exist_ok=True)
    arq = pathlib.Path("meetings.csv"); linhas = {}; avisos = []
    if arq.exists(): linhas = {int(r["meeting"]): r for r in csv.DictReader(arq.open(encoding="utf8"))}
    lista = json.loads(baixar(f"{base}{API}comunicados?quantidade=1000"))["conteudo"]
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=executavel, args=["--no-sandbox"] if executavel else []); pg = nav.new_page()
        paginas = {l: listar(pg, base, l) for l in ("pt", "en")}  # a API não informa o endereço da página nem o texto em inglês
        for item in sorted(lista, key=lambda x: x["nro_reuniao"]):
            n = item["nro_reuniao"]; destinos = {l: pathlib.Path("texts", l, f"{n}.txt") for l in ("pt", "en")}
            brutos = brutos_de(n)
            if n < desde or (n in linhas and all(x.exists() for x in [*destinos.values(), *brutos.values()])): continue
            tem_en = n in paginas["en"]
            try:
                time.sleep(pausa)
                url = f"{base}{API}comunicados_detalhes?nro_reuniao={n}"
                if not brutos["pt"].exists(): guardar(brutos["pt"], baixar(url), url)
                if not brutos["en"].exists() and tem_en:
                    url = base + paginas["en"][n][1]; pg.goto(url); pg.wait_for_selector(f"main p, {CORPO_EN}")
                    guardar(brutos["en"], pg.eval_on_selector("main", "x => x.innerHTML").encode("utf8"), url)
                doc, textos, motivos = extrair(pg, n)
                avisos += [(n, m) for m in motivos]
                frase = next((f for t in textos["pt"] for f in re.split(r"(?<=\.)\s+(?=[A-Z])", t) if re.search(r"decidiu", f) and re.search(r"\d,\d+\s*%", f)), "")
                d = decisao(item["titulo"].split(" - ", 1)[-1]) or decisao(frase)
                if not (d and textos["pt"] and (textos["en"] or not tem_en)): avisos.append((n, "decisão ou texto não encontrados")); continue
                # Sem inglês na lista: publica o português, e o build marca o inglês como aguardando tradução oficial.
                if not tem_en: avisos.append((n, "inglês aguardando tradução oficial; gravado só o português"))
                for l, x in destinos.items():
                    if not textos[l]: continue
                    novo = "\n\n".join(textos[l]) + "\n"
                    if not x.exists(): gravar_texto(x, textos[l])
                    elif x.read_text(encoding="utf8") != novo: avisos.append((n, f"o texto salvo em {x} difere do original"))
                ids = [paginas[l][n][1].rstrip("/").split("/")[-1] if n in paginas[l] else "" for l in ("pt", "en")]
                linhas[n] = dict(zip(CAMPOS, [n, doc["dataReferencia"][:10], *d, *ids]))
                print(n, linhas[n]["date"], *d, len(textos["pt"]), "parágrafos")
            except Exception as e:  # uma reunião com problema não derruba as outras
                avisos.append((n, f"erro: {type(e).__name__}: {str(e).splitlines()[0][:100]}"))
        nav.close()
    with arq.open("w", encoding="utf8", newline="") as f:
        w = csv.DictWriter(f, CAMPOS, lineterminator="\n"); w.writeheader(); w.writerows(linhas[k] for k in sorted(linhas))
    for n, motivo in avisos: print("CONFERIR:", n, "-", motivo, file=sys.stderr)

if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--from", dest="desde", type=int, default=200); a.add_argument("--pause", type=float, default=3)
    a.add_argument("--reextract", nargs="*", type=int, metavar="MEETING", help="refaz texts/ a partir de raw/, sem rede (todas desde --from, ou só as reuniões dadas)")
    o = a.parse_args()
    if o.reextract is not None: reextrair(o.desde, o.reextract)
    else: coletar(o.desde, o.pause)
