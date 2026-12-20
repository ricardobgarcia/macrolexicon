"""Confere se cada comunicado em raw/ chegou inteiro a texts/ e a annexes.json, nos dois idiomas.

Corpo: cada parágrafo de texts/ deve estar no original, na mesma ordem (a comparação ignora espaços).
Antes dos votantes, o que sobra no original só pode ser cabeçalho em inglês de 200 a 205, pontuação,
tabela ou nota iniciada por "*".
Depois dos votantes: cada item de annexes.json (títulos, células, textos) deve estar no original, na
mesma ordem, e não pode sobrar letra nem algarismo fora deles. Na página em inglês, só conta o
contêiner do texto (a barra lateral fica de fora). Os votantes são o parágrafo que começa com
"Votaram" ou "The following members" e os seguintes que também tratam de votos.
Qualquer outra sobra é texto que se perdeu: termina com erro.

Reunião sem inglês (aguardando tradução oficial) é conferida só em português, se também não houver texts/en.

Uso:  .venv/bin/python tools/check-raw-coverage.py [reunião]   (lê annexes.json, refeito por collect.py --votes)
Saída: 0 sem problema, 1 com problema, 2 reunião inexistente.
"""
import html.parser, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
import collect  # mesmo cabeçalho que o coletor remove

ESPACO = re.compile(r"[\s\u200b\u00a0]")
CABECALHO = re.compile(ESPACO.sub("", collect.CABECALHO.pattern.replace(" ", "")))
VOTANTES = re.compile(r"(Votaram|Presentes|Thefollowingmembers|Votingmembers|Tabela1|Table1)")

VOTOS = re.compile(r"(Votaram|Osseguintesmembros|Thefollowingmembers|Votingmembers|Thefollowing)")
BLOCO = {"p", "div", "br", "li", "ul", "ol", "table", "tr", "h1", "h2", "h3", "h4"}
VAZIAS = {"br", "img", "hr", "meta", "input", "col", "wbr"}

class Todo(html.parser.HTMLParser):
    """Todo o texto, caractere a caractere, marcando o que está dentro de <table> e onde começa ou termina cada bloco.
    Com container, só o primeiro elemento cuja classe começa com esse nome (não usa o leitor do coletor)."""
    def __init__(self, container=None):
        super().__init__(convert_charrefs=True); self.c, self.t, self.limites = [], 0, {0}
        self.container, self.nivel = container, 1 if container is None else -1
    def handle_starttag(self, t, a):
        if self.nivel < 0:
            if self.nivel == -1 and any(k == "class" and (v or "").startswith(self.container) for k, v in a): self.nivel = 1
            return
        if t not in VAZIAS: self.nivel += 1
        self.t += t == "table"
        if t in BLOCO: self.limites.add(len(self.c))
    def handle_endtag(self, t):
        if self.nivel <= 0: return
        self.nivel -= 1
        if self.nivel == 0 and self.container: self.nivel = -2; return
        self.t -= t == "table"
        if t in BLOCO: self.limites.add(len(self.c))
    def handle_data(self, x):
        if self.nivel > 0: self.c += [(ch, self.t > 0) for ch in x if not ESPACO.match(ch)]

ANEXOS = json.loads(pathlib.Path("annexes.json").read_text(encoding="utf8")) if pathlib.Path("annexes.json").exists() else None

def pedacos(n, lang):
    """Textos de annexes.json de uma reunião e idioma, na ordem: títulos, células e textos, sem espaços."""
    out = []
    for x in (a for a in ANEXOS if a["meeting"] == n and a["lang"] == lang):
        out += x["caption"] + [c for row in (x["rows"] or []) for c in row] + (x["text"].split("\n") if x["text"] else [])
    return [ESPACO.sub("", p) for p in out if ESPACO.sub("", p)]

def corpo(lang, n):
    if lang == "pt": return json.loads(pathlib.Path(f"raw/pt/{n}.json").read_bytes())["conteudo"][0]["textoComunicado"], None
    return pathlib.Path(f"raw/en/{n}.html").read_text(encoding="utf8"), "ExternalClass"  # só o contêiner do texto

def conferir(n, lang):
    """Lista de problemas de uma reunião em um idioma."""
    if lang == "en" and not pathlib.Path(f"raw/en/{n}.html").exists():
        return [f"texts/en/{n}.txt existe sem cópia em raw/en"] if pathlib.Path(f"texts/en/{n}.txt").exists() else []
    h, container = corpo(lang, n); p = Todo(container); p.feed(h); p.close()
    raw = "".join(ch for ch, _ in p.c); usado = [False] * len(raw); pos = 0; erros = []
    for i, par in enumerate(pathlib.Path(f"texts/{lang}/{n}.txt").read_text(encoding="utf8").split("\n\n")):
        alvo = ESPACO.sub("", par); k = raw.find(alvo, pos)
        if k < 0: erros.append(f"parágrafo {i + 1} de texts/{lang}/{n}.txt não está no original, nessa ordem: {par[:80]}"); continue
        for j in range(k, k + len(alvo)): usado[j] = True
        pos = k + len(alvo)
    trechos, atual = [], None  # sobras contínuas, separando o que está em tabela
    for j, (_, tabela) in enumerate(p.c):
        if usado[j]: atual = None; continue
        if atual is None or atual[1] != tabela: atual = [j, tabela, j]; trechos.append(atual)
        atual[2] = j
    inicio = None
    for a, tabela, b in trechos:
        t = raw[a:b + 1]
        if VOTANTES.match(t): inicio = a; break
        if tabela or t.startswith("*") or not re.sub(r"[\W_]", "", CABECALHO.sub("", t)): continue
        erros.append(f"texto do original fora de texts/{lang}/{n}.txt: {t[:100]}")
    return erros + depois_dos_votantes(n, lang, raw, inicio, sorted(p.limites | {len(raw)}))

def depois_dos_votantes(n, lang, raw, inicio, limites):
    """Tudo o que vem depois dos parágrafos de votos deve estar em annexes.json."""
    if ANEXOS is None: return ["annexes.json não existe: rode collect.py --votes"]
    if inicio is None or not VOTOS.match(raw[inicio:]): return [f"lista de votantes não encontrada ({lang})"]
    fim = next(k for k in limites if k > inicio)
    while fim < len(raw) and VOTOS.match(raw[fim:]): fim = next(k for k in limites if k > fim)
    usado, pos, erros = [False] * len(raw), fim, []
    for alvo in pedacos(n, lang):
        k = raw.find(alvo, pos)
        if k < 0: erros.append(f"item de annexes.json ({lang}) não está no original depois dos votantes, nessa ordem: {alvo[:80]}"); continue
        for j in range(k, k + len(alvo)): usado[j] = True
        pos = k + len(alvo)
    sobra = "".join(raw[j] if not usado[j] else " " for j in range(fim, len(raw)))
    for t in re.findall(r"\S+", sobra):
        if re.search(r"[^\W_]", t): erros.append(f"texto depois dos votantes fora de annexes.json ({lang}): {t[:100]}")
    return erros

if __name__ == "__main__":
    reunioes = sorted(int(x.stem) for x in pathlib.Path("raw/pt").glob("*.json"))
    if len(sys.argv) > 1:
        if int(sys.argv[1]) not in reunioes: print(f"Reunião {sys.argv[1]} não está em raw/pt.", file=sys.stderr); sys.exit(2)
        reunioes = [int(sys.argv[1])]
    erros = [(n, e) for n in reunioes for lang in ("pt", "en") for e in conferir(n, lang)]
    so_pt = [n for n in reunioes if not pathlib.Path(f"raw/en/{n}.html").exists()]
    print(f"{len(reunioes)} reunião(ões) conferida(s) nos dois idiomas; {len(erros)} problema(s)." + (f" Só em português, aguardando tradução oficial: {', '.join(map(str, so_pt))}." if so_pt else ""))
    for n, e in erros: print(f"CONFERIR: {n} - {e}", file=sys.stderr)
    sys.exit(1 if erros else 0)
