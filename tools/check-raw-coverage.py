"""Confere se o corpo de cada comunicado em raw/ chegou a texts/, nos dois idiomas.

Cada parágrafo de texts/ deve estar no original, na mesma ordem (a comparação ignora espaços).
O que sobra no original só pode ser: cabeçalho em inglês de 200 a 205, pontuação, tabela, nota
iniciada por "*" ou o que vem depois da lista de votantes (votantes, notas, tabelas, contato e a
barra lateral da página em inglês). Qualquer outra sobra é texto do corpo que se perdeu: termina com erro.

Reunião sem inglês (aguardando tradução oficial) é conferida só em português, se também não houver texts/en.

Uso:  .venv/bin/python tools/check-raw-coverage.py [reunião]
Saída: 0 sem problema, 1 com problema, 2 reunião inexistente.
"""
import html.parser, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
import collect  # mesmo cabeçalho que o coletor remove

ESPACO = re.compile(r"[\s\u200b\u00a0]")
CABECALHO = re.compile(ESPACO.sub("", collect.CABECALHO.pattern.replace(" ", "")))
VOTANTES = re.compile(r"(Votaram|Presentes|Thefollowingmembers|Votingmembers|Tabela1|Table1)")

class Todo(html.parser.HTMLParser):
    """Todo o texto, caractere a caractere, marcando o que está dentro de <table>."""
    def __init__(self): super().__init__(convert_charrefs=True); self.c, self.t = [], 0
    def handle_starttag(self, t, a): self.t += t == "table"
    def handle_endtag(self, t): self.t -= t == "table"
    def handle_data(self, x): self.c += [(ch, self.t > 0) for ch in x if not ESPACO.match(ch)]

def corpo(lang, n):
    if lang == "pt": return json.loads(pathlib.Path(f"raw/pt/{n}.json").read_bytes())["conteudo"][0]["textoComunicado"]
    h = pathlib.Path(f"raw/en/{n}.html").read_text(encoding="utf8")
    return h[h.rfind("<", 0, h.find("ExternalClass")):]  # a partir do contêiner do texto

def conferir(n, lang):
    """Lista de problemas de uma reunião em um idioma."""
    if lang == "en" and not pathlib.Path(f"raw/en/{n}.html").exists():
        return [f"texts/en/{n}.txt existe sem cópia em raw/en"] if pathlib.Path(f"texts/en/{n}.txt").exists() else []
    p = Todo(); p.feed(corpo(lang, n)); p.close()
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
    depois = False
    for a, tabela, b in trechos:
        t = raw[a:b + 1]
        if depois or VOTANTES.match(t): depois = True; continue
        if tabela or t.startswith("*") or not re.sub(r"[\W_]", "", CABECALHO.sub("", t)): continue
        erros.append(f"texto do original fora de texts/{lang}/{n}.txt: {t[:100]}")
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
