"""IPCA em 12 meses e taxa de desocupação (PNAD Contínua mensal) conhecidos em cada reunião, de fontes do IBGE.

Uso:  python indicators.py                    baixa o que falta até hoje e reescreve context.csv
      python indicators.py --offline          só refaz context.csv a partir de raw/ibge/, sem rede
      python indicators.py --next 2027-01-27  mostra o que a próxima reunião vai receber (não grava context.csv)
      python indicators.py --table            imprime a tabela das reuniões (valor, período, data e link)
      python indicators.py --check            lista as diferenças entre a desocupação publicada e a tabela 6381 atual

Rode antes de cada reunião e de novo depois de collect.py, quando a reunião já estiver em meetings.csv.

Data de publicação e link: API de notícias do IBGE (releases), por ano, com três buscas: "IPCA", "desocupação" e
"desemprego". O filtro por produto da API não funciona: a divulgação é reconhecida pelo título.
  IPCA: título com "IPCA" sem hífen depois (IPCA-15 e IPCA-E ficam de fora) e com número.
  Desocupação: título com desocupação ou desemprego e o trimestre ("trimestre encerrado em junho", "quarto trimestre
  de 2016"); ficam de fora a trimestral por UF, a anual e a PNAD COVID19.
Cada mês de referência deve aparecer uma vez só, sem buraco na sequência.

Valor:
  IPCA: tabela 1737, variável 2265 (acumulado em 12 meses), pela API de agregados do IBGE.
  Sempre que o título ou a introdução da divulgação traz o acumulado em 12 meses (em dezembro, o acumulado no ano),
  o número é comparado com o da tabela. Se algum não bate, o comando para sem gravar context.csv.
  Desocupação: só o título e a introdução da divulgação original, com o número publicado naquele dia. Nunca a tabela
  atual, porque a série foi recalculada. Sem a taxa ali, ou com título e introdução diferentes: CONFERIR.
As páginas da Agência de Notícias não são abertas.

Vale a última divulgação com data até o dia da reunião, inclusive.
O que faltar ou deixar dúvida não entra em context.csv (a página mostra "sem dado") e sai como CONFERIR.
Em context.csv, source_url é a divulgação (data de publicação) e value_source_url é de onde veio o número.

Grava, sem sobrescrever:
  raw/ibge/news/<busca>/<ano>[_ate-AAAA-MM-DD]_p<página>.json   API de notícias; o ano corrente leva a data da coleta
  raw/ibge/agregados/1737-2265_<data e hora>.json                API de agregados, só com os meses que ainda faltavam
  raw/ibge/sidra/6381_<AAAA-MM-DD>.json                          tabela 6381 atual, só com --check
  raw/ibge/manifest.csv                                          endereço, data de captura e SHA-256 de cada cópia
"""
import argparse, csv, datetime, hashlib, json, pathlib, re, sys, time, unicodedata, urllib.parse, urllib.request, zoneinfo

NOTICIAS = "https://servicodados.ibge.gov.br/api/v3/noticias/"
AGREGADO = "https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/{}/variaveis/2265?localidades=N1[all]"
BUSCAS = ["IPCA", "desocupação", "desemprego"]
DESDE = 2016  # primeiro ano baixado; a reunião 200 é de julho de 2016
RAW = pathlib.Path("raw/ibge")
BRASILIA = zoneinfo.ZoneInfo("America/Sao_Paulo")
CAMPOS = ["meeting", "indicator", "value", "unit", "reference_period", "published_on", "source_url", "value_source_url"]
INDICADORES = ("ipca_12m", "unemployment_3m")
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
MES = "(" + "|".join(MESES) + ")"
ORDINAL = {"primeiro": 1, "segundo": 2, "terceiro": 3, "quarto": 4, "1": 1, "2": 2, "3": 3, "4": 4}
NUM = r"(-?\d{1,2},\d{1,2})\s*%"

IPCA_TITULO = re.compile(r"\bIPCA\b(?!\s*-).*%")  # com número: "Grupo Transportes passa a ser o principal componente do IPCA" fica de fora
IPCA_12M = re.compile(r"\b12\s+meses\b[^%\d]{0,60}?" + NUM, re.I)  # "Acumulado 12 meses 8,84%", "nos últimos 12 meses, o índice ficou em 4,63%"
IPCA_ANO = re.compile(r"acumulado\s+(?:no\s+ano|em\s+\d{4})\s*" + NUM, re.I)  # dezembro: o acumulado no ano é o de 12 meses
IPCA_ANO_TITULO = re.compile(r"(?:fecha|fechou)\s+(?:o\s+ano|\d{4})\s+em\s+" + NUM + r"|acumul\w+\s+(?:alta\s+de\s+)?" + NUM + r"\s+em\s+\d{4}", re.I)
DESOC_TITULO = re.compile(r"desocupa|desemprego", re.I)
DESOC_FORA = re.compile(r"\bUFs?\b|unidades da federação|COVID|anua(?:l|is)|Trimestral|estados", re.I)
TRI_MES = re.compile(r"tri(?:mestre)?\s+(?:móvel\s+)?(?:encerrado|terminado|finalizado|fechado)\s+em\s+" + MES + r"(?:\s+de\s+(\d{4}))?", re.I)
TRI_ORD = re.compile(r"(primeiro|segundo|terceiro|quarto|[1-4])\s*[º°o]?\s+trimestre\s+(?:de\s+|/)?(\d{4})", re.I)
DESOC_NUM = re.compile(r"(?:desocupação|desemprego)\D{0,60}?" + NUM, re.I)


def agora(): return datetime.datetime.now(BRASILIA)


def guardar(arquivo, dados, url):
    """Arquiva a cópia original e registra no manifesto. Nunca altera uma cópia existente."""
    arquivo.parent.mkdir(parents=True, exist_ok=True)
    if arquivo.exists(): return arquivo.read_bytes()
    arquivo.write_bytes(dados); m = RAW / "manifest.csv"; novo = not m.exists()
    with m.open("a", encoding="utf8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        if novo: w.writerow(["file", "url", "fetched_at", "sha256"])
        w.writerow([arquivo.as_posix(), url, agora().isoformat(timespec="seconds"), hashlib.sha256(dados).hexdigest()])
    return dados


def baixar(url, tentativas=3):
    for k in range(tentativas):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Macrolexicon/1.0"}), timeout=90) as r: return r.read()
        except Exception:
            if k == tentativas - 1: raise
            time.sleep(5 * (k + 1))


def slug(x): return "".join(c for c in unicodedata.normalize("NFD", x) if not unicodedata.combining(c)).lower()


def coletar_noticias(pausa=0.5):
    """Baixa cada ano que ainda não tem cópia completa (feita depois de 31/12 daquele ano). O ano corrente é sempre refeito."""
    hoje = agora().date()
    for busca in BUSCAS:
        pasta = RAW / "news" / slug(busca)
        for ano in range(DESDE, hoje.year + 1):
            completo = ano < hoje.year
            nome = f"{ano}" if completo else f"{ano}_ate-{hoje.isoformat()}"
            if completo and (pasta / f"{nome}_p1.json").exists(): continue
            fim = datetime.date(ano, 12, 31) if completo else hoje
            pagina = 1
            while True:
                q = {"tipo": "release", "busca": busca, "de": f"01-01-{ano}", "ate": fim.strftime("%m-%d-%Y"), "qtd": 100, "page": pagina}
                url = NOTICIAS + "?" + urllib.parse.urlencode(q)
                arq = pasta / f"{nome}_p{pagina}.json"
                d = json.loads(guardar(arq, baixar(url), url) if not arq.exists() else arq.read_bytes())
                time.sleep(pausa)
                if not d.get("nextPage"): break
                pagina += 1
            print(f"  notícias, {busca} {ano}: {d.get('count')} divulgações", file=sys.stderr)


def respostas():
    """Todas as divulgações das cópias em raw/ibge/news, sem repetição (pelo id). Para cada ano, usa a cópia completa ou a parcial mais recente."""
    itens = {}
    for pasta in sorted((RAW / "news").glob("*")):
        por_ano = {}
        for arq in sorted(pasta.glob("*_p*.json")):
            ano, resto = arq.stem.split("_", 1)
            chave = resto.rsplit("_p", 1)[0] if "_ate-" in arq.stem else "~"  # "~" (completa) vem depois de qualquer data
            por_ano.setdefault(ano, {}).setdefault(chave, []).append(arq)
        for ano, versoes in por_ano.items():
            for arq in versoes[max(versoes)]:
                for i in json.loads(arq.read_bytes())["items"]: itens[i["id"]] = i
    return list(itens.values())


def https(link): return re.sub(r"^http://", "https://", link)


def numero(x): return float(x.replace(",", "."))


def grupo(m): return numero(next(g for g in m.groups() if g))


def ref_mes(mes_nome, ano, publicado):
    m = MESES.index(mes_nome.lower()) + 1
    if ano: return int(ano), m
    return (publicado.year if m < publicado.month else publicado.year - 1), m


def classificar(item):
    """(indicador, divulgação) ou None. A divulgação traz período, data, link, o número do título ou da introdução e avisos."""
    titulo = re.sub(r"\s+", " ", item["titulo"]).strip()
    intro = re.sub(r"\s+", " ", item.get("introducao") or "")
    publicado = datetime.datetime.strptime(item["data_publicacao"], "%d/%m/%Y %H:%M:%S").date()
    base = {"id": item["id"], "titulo": titulo, "published_on": publicado, "source_url": https(item["link"]), "avisos": []}
    if IPCA_TITULO.search(titulo):
        # Período: o mês do título; "fecha 2016"/"acumula X% em 2016" é dezembro; sem nada, o mês anterior à divulgação.
        anterior = publicado.replace(day=1) - datetime.timedelta(days=1)
        if m := re.search(MES, titulo, re.I): ref = ref_mes(m[1], None, publicado)
        elif a := re.search(r"\b(20\d\d)\b", titulo): ref = (int(a[1]), 12)
        else: ref = (anterior.year, anterior.month)
        if ref != (anterior.year, anterior.month): base["avisos"].append(f"período {ref} não é o mês anterior à divulgação")
        # Número publicado, só para comparar com a tabela 1737: 12 meses; em dezembro, o acumulado no ano.
        pub, onde = None, None
        if v := IPCA_12M.search(intro): pub, onde = grupo(v), "introdução, 12 meses"
        elif v := IPCA_12M.search(titulo): pub, onde = grupo(v), "título, 12 meses"
        elif ref[1] == 12 and (v := IPCA_ANO.search(intro)): pub, onde = grupo(v), "introdução, acumulado no ano"
        elif ref[1] == 12 and (v := IPCA_ANO_TITULO.search(titulo)): pub, onde = grupo(v), "título, acumulado no ano"
        return "ipca_12m", {**base, "ref": ref, "publicado": pub, "publicado_onde": onde}
    if DESOC_TITULO.search(titulo) and not DESOC_FORA.search(titulo):
        if m := TRI_MES.search(titulo): ref = ref_mes(m[1], m[2], publicado)
        elif m := TRI_ORD.search(titulo): ref = (int(m[2]), 3 * ORDINAL[m[1].lower()])
        elif re.search(r"PNAD Contínua", titulo, re.I) and (m := re.search(r"\bem\s+" + MES + r",", titulo, re.I)): ref = ref_mes(m[1], None, publicado)  # 2016: "em novembro, taxa de desocupação foi de 11,9%"
        else: return None
        vt = DESOC_NUM.search(titulo); vi = DESOC_NUM.search(intro)
        v, onde = (vt, "título") if vt else (vi, "introdução") if vi else (None, None)
        if vt and vi and numero(vt[1]) != numero(vi[1]): base["avisos"].append(f"título diz {vt[1]}%, introdução diz {vi[1]}%")
        return "unemployment_3m", {**base, "ref": ref, "value": numero(v[1]) if v else None, "onde": onde, "value_source_url": base["source_url"]}
    return None


def divulgacoes():
    """Divulgações válidas por indicador, em ordem de data, com avisos de repetição e de buraco na sequência dos meses."""
    out = {k: [] for k in INDICADORES}
    for item in respostas():
        if r := classificar(item): out[r[0]].append(r[1])
    for k, xs in out.items():
        xs.sort(key=lambda x: (x["published_on"], x["id"]))
        por_ref = {}
        for x in xs: por_ref.setdefault(x["ref"], []).append(x)
        for ref, ys in por_ref.items():
            if len(ys) > 1:
                for y in ys: y["avisos"].append(f"{len(ys)} divulgações para {ref[0]}-{ref[1]:02d}: " + ", ".join(str(z["id"]) for z in ys))
        refs = sorted(por_ref)
        for a, b in zip(refs, refs[1:]):
            if (b[0] * 12 + b[1]) - (a[0] * 12 + a[1]) != 1:
                for y in por_ref[b]: y["avisos"].append(f"buraco na sequência: antes deste, o último mês é {a[0]}-{a[1]:02d}")
        for a, b in zip(xs, xs[1:]):  # o período deve avançar com a data de publicação
            if b["ref"] <= a["ref"]: b["avisos"].append(f"período {b['ref']} não avança em relação a {a['id']} ({a['ref']})")
    return out


def codigo(ref): return f"{ref[0]}{ref[1]:02d}"


def tabela_1737(refs, offline):
    """{(ano, mês): valor} da tabela 1737 (variável 2265, Brasil), de todas as cópias em raw/ibge/agregados.
    Com rede, pede numa só consulta os meses que ainda faltam."""
    pasta = RAW / "agregados"; valores = {}
    def ler():
        for arq in sorted(pasta.glob("1737-2265_*.json")):
            for r in json.loads(arq.read_bytes()):
                if r["id"] != "2265": continue
                for res in r["resultados"]:
                    for s in res["series"]:
                        if s["localidade"]["id"] != "1": continue
                        for p, v in s["serie"].items():
                            if v not in (None, "", "...", "-", "X"): valores[(int(p[:4]), int(p[4:]))] = float(v)
    if pasta.exists(): ler()
    falta = sorted(set(refs) - set(valores))
    if falta and not offline:
        url = AGREGADO.format("|".join(codigo(r) for r in falta))
        arq = pasta / f"1737-2265_{agora().strftime('%Y-%m-%dT%H%M%S')}.json"
        guardar(arq, baixar(url.replace("[", "%5B").replace("]", "%5D").replace("|", "%7C")), url)
        print(f"  tabela 1737: {len(falta)} meses pedidos", file=sys.stderr)
        ler()
    return valores


def valor_ipca(divs, offline):
    """Põe o valor da tabela 1737 em cada divulgação do IPCA e compara com o número publicado, quando houver.
    Devolve as comparadas e as divergentes."""
    t = tabela_1737([x["ref"] for x in divs], offline); comparadas, divergentes = [], []
    for x in divs:
        x["value"] = t.get(x["ref"]); x["onde"] = "tabela 1737"
        x["value_source_url"] = AGREGADO.format(codigo(x["ref"]))
        if x["value"] is None: x["avisos"].append("mês sem valor na tabela 1737")
        elif x["publicado"] is not None:
            comparadas.append(x)
            if abs(x["publicado"] - x["value"]) > 1e-9: divergentes.append(x)
    return comparadas, divergentes


def escolher(divs, data):
    """A última divulgação publicada até a data, inclusive."""
    xs = [x for x in divs if x["published_on"] <= data]
    return xs[-1] if xs else None


def reunioes(): return [{**r, "meeting": int(r["meeting"]), "date": datetime.date.fromisoformat(r["date"])} for r in csv.DictReader(open("meetings.csv", encoding="utf8"))]


def linha(meeting, data, k, divs):
    x = escolher(divs[k], data)
    falta = ["taxa não está no título nem na introdução"] if x and x["value"] is None and k == "unemployment_3m" else []
    return {"meeting": meeting, "date": data, "indicator": k, "x": x, "avisos": (x["avisos"] if x else ["nenhuma divulgação até a data"]) + falta}


def linhas(divs): return [linha(r["meeting"], r["date"], k, divs) for r in reunioes() for k in INDICADORES]


def valor_txt(k, v): return "" if v is None else f"{v:.2f}" if k == "ipca_12m" else f"{v:.1f}"


def gravar(ls):
    with open("context.csv", "w", encoding="utf8", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(CAMPOS)
        for l in ls:
            if l["avisos"]: continue
            x = l["x"]
            w.writerow([l["meeting"], l["indicator"], valor_txt(l["indicator"], x["value"]), "percent", f"{x['ref'][0]}-{x['ref'][1]:02d}",
                        x["published_on"].isoformat(), x["source_url"], x["value_source_url"]])


def fmt(l):
    x = l["x"]
    if not x: return f"{l['meeting']}\t{l['date']}\t{l['indicator']}\t\t\t\t\t" + "CONFERIR: " + "; ".join(l["avisos"])
    s = "CONFERIR: " + "; ".join(l["avisos"]) if l["avisos"] else "OK"
    return "\t".join(str(c) for c in [l["meeting"], l["date"], l["indicator"], valor_txt(l["indicator"], x["value"]), f"{x['ref'][0]}-{x['ref'][1]:02d}",
                                       x["published_on"], x["onde"], x["source_url"], s])


def conferir_6381(ls):
    """Diferenças entre a taxa publicada e a tabela 6381 atual. São esperadas: a série foi recalculada. Nada aqui entra em context.csv."""
    url = "https://apisidra.ibge.gov.br/values/t/6381/n1/all/v/4099/p/all"
    arq = RAW / "sidra" / f"6381_{agora().date().isoformat()}.json"
    dados = arq.read_bytes() if arq.exists() else guardar(arq, baixar(url), url)
    atual = {}
    for row in json.loads(dados)[1:]:
        cod = next(v for k, v in row.items() if re.fullmatch(r"D\dC", k) and k != "D1C" and re.fullmatch(r"\d{6}", v or ""))
        if row["V"] not in ("...", "-", "X", ""): atual[(int(cod[:4]), int(cod[4:]))] = float(row["V"])
    print("\nDesocupação publicada x tabela 6381 atual (diferenças esperadas, efeito das revisões)")
    vistos, dif = set(), 0
    for l in ls:
        x = l["x"]
        if l["indicator"] != "unemployment_3m" or not x or x["value"] is None or x["id"] in vistos: continue
        vistos.add(x["id"]); s = atual.get(x["ref"])
        if s is None or abs(s - x["value"]) > 1e-9:
            dif += 1; reun = ", ".join(str(m["meeting"]) for m in ls if m["x"] and m["x"]["id"] == x["id"])
            print(f"  {x['ref'][0]}-{x['ref'][1]:02d}\tpublicado {x['value']:.1f} em {x['published_on']}\thoje {s}\treunião {reun}")
    print(f"  {len(vistos)} divulgações usadas, {dif} diferentes")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--offline", action="store_true"); ap.add_argument("--table", action="store_true")
    ap.add_argument("--check", action="store_true"); ap.add_argument("--next", type=datetime.date.fromisoformat)
    a = ap.parse_args()
    if not a.offline: coletar_noticias()
    divs = divulgacoes()
    comparadas, divergentes = valor_ipca(divs["ipca_12m"], a.offline)
    ls = linhas(divs); usadas = {l["x"]["id"] for l in ls if l["x"] and l["indicator"] == "ipca_12m"}
    print(f"IPCA: número publicado comparado com a tabela 1737 em {len(comparadas)} de {len(divs['ipca_12m'])} meses "
          f"({sum(x['id'] in usadas for x in comparadas)} de {len(usadas)} divulgações usadas pelas reuniões); {len(divergentes)} divergentes", file=sys.stderr)
    for x in divergentes:
        print(f"  DIVERGE {x['ref'][0]}-{x['ref'][1]:02d}: {x['publicado_onde']} diz {x['publicado']}, tabela 1737 diz {x['value']} ({x['source_url']})", file=sys.stderr)
    if divergentes: sys.exit("Parei: número publicado diferente da tabela 1737. context.csv não foi gravado.")
    if a.next:
        for k in INDICADORES: print(fmt(linha("próxima", a.next, k, divs)))
        sys.exit(0)
    gravar(ls)
    if a.table:
        for l in ls: print(fmt(l))
    conferir = [l for l in ls if l["avisos"]]
    for l in conferir: print(fmt(l), file=sys.stderr)
    print(f"context.csv: {sum(not l['avisos'] for l in ls)} linhas; {len(conferir)} CONFERIR", file=sys.stderr)
    if a.check: conferir_6381(ls)
