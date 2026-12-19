# Estado do projeto em 19/12/2026

Decisões, limitações e pendências que não estão no CLAUDE.md nem nas mensagens de commit. Os casos de mudança em um só idioma à espera de revisão estão em `docs/pending-review.md`. As diferenças de conteúdo entre os idiomas estão em `docs/translation-differences.md`.

## Tarefas do CLAUDE.md

1. **Histórico: feita.** O coletor rodou contra o site do Banco Central. As 84 reuniões (200 a 283) estão em `raw/` e `texts/`, e os 168 arquivos de `raw/` conferem com o SHA-256 do manifesto. Os oito textos de 2026 transcritos à mão eram idênticos ao original, nos dois idiomas. Das linhas `CONFERIR`, sobram as notas de rodapé (ficam para a tarefa 7) e a contagem de parágrafos de 207 e 211, resolvida por `alignment.csv`.
2. **Regras no texto antigo: parcial.** As regras de formulação e os 14 verbetes estão prontos. Falta a divisão em frases de 2016 a 2019. Nesses anos, o português faz frases longas terminadas em ponto e vírgula, que o inglês divide em duas ou três. Por isso, 37 parágrafos ficam inteiros (`unit: paragraph`): 201 §3 §5, 203 §3 §6, 204 §7, 205 §6, 206 §6 §11, 207 §5 §6, 208 §5 §6, 209 §5 §6, 210 a 225 §5, 226 a 228 §12, 233 §5, 234 §16, 235 §15 e 270 §8.
3. **Indicadores de 2016 a 2025:** não começada.
4. **Inglês atrasado:** não começada. O build ainda para se faltar o texto em inglês.
5. **84 reuniões na tela:** não começada. A página funciona com as 84 reuniões e não teve erro a 390 e 1100 px. Mas o eixo só mostra meses, o texto ainda diz "Prévia com os comunicados de 2026" e os 14 botões de verbete ocupam boa parte da tela no celular.
6. a 9.: não começadas.

## Decisões desta sessão

- **Ambiente de coleta.** O Playwright fica em `.venv/` (ignorado pelo git): `python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/playwright install chromium`. Rode o coletor com `.venv/bin/python collect.py`.
- **Restos de HTML.** O original da reunião 268 em inglês tem a entidade `&nbsp;`, que o coletor converte em espaço comum. Não há entidade nem tag em `texts/`. Por isso não houve correção, e o CLAUDE.md não ganhou nota sobre o assunto.
- **Marcador "·".** Os parágrafos em inglês de 229 a 241 começam com "· ", que está no original como caractere. O marcador fica em `texts/` (fidelidade) e só sai das formulações.
- **Cabeçalho em inglês de 200 a 205.** É removido pelo texto exato, nunca pela posição.
- **Parágrafos juntados (207 e 211).** A numeração segue o português, então a 207 não tem `p08`.
- **Verbetes em inglês.** Uma ocorrência só conta se a frase alinhada em português também tiver o termo. O português é o original.
- **mercado de trabalho.** Não aceita o plural "mercados de trabalho", por decisão. Por isso "labor market" em 256 a 269 (bancos centrais e economias estrangeiras) não conta.
- **contracionista.** Em inglês, aceita "contractionary" e "restrictive", mas não "tightening", que aparece também em outro sentido ("tightening cycle"). A 253 fica só em português.
- **política fiscal** aceita "políticas fiscais". **balanço de riscos** aceita "balanço dos riscos".
- **Candidatos não adotados:** taxa (de juros) estrutural, prescrição futura (só na 233) e choque. As linhas do tempo saem de `tools/term-candidates.mjs`.
- **Mudança em um só idioma.**
  - Aprovadas: hiato 250, mercado de trabalho 279, serenidade 248.
  - Rejeitadas: ambiente externo 241, serenidade 251, desancoragem 264.
  - Os 30 casos novos ficam ocultos até revisão.
- **Notas de rodapé** ("Valor obtido pelo procedimento usual…", "No cenário de referência…", "This press release represents…") ficam para a tarefa 7.
- **Git.** O autor está configurado só neste repositório, com o e-mail noreply do GitHub. Ricardo cuida do repositório remoto e do push. As mensagens de commit trazem a linha `Co-Authored-By: Claude`.

## Limitações conhecidas

- **As regras de corte não são simétricas.**
  - Depois do termo, o português corta em "em função", "enquanto" e "na medida", e o inglês corta em "due to", "due mainly", "while", "insofar", "amid" e "will".
  - As listas de palavras tiradas do começo também diferem. Exemplo: "particularly" não sai, e a 270 fica "particularly the fiscal policy" em inglês e "política fiscal" em português.
- **Termo só em português** (a tradução usa outras palavras):
  - ambiente externo: 200 ("In the external area"), 207 (sem tradução) e 224 a 228 ("the outlook for emerging economies");
  - desancoragem: 264 ("unanchoring");
  - balanço de riscos: 265 a 269 ("risks … tilted to the upside");
  - contracionista: 253 ("monetary policy tightening").
- **Termo só em inglês**, que não conta:
  - mercado de trabalho: 256 a 269;
  - ambiente externo: 270 ("A conjuntura externa");
  - ociosidade: 201 a 203 ("economic slack" para "atividade econômica" e "ciclo econômico");
  - balanço de riscos: 211;
  - contracionista: 249, 250, 276 e 280 a 283 ("restrição adequada", "taxas restritivas");
  - política fiscal: 251 e 252 ("no âmbito fiscal");
  - cautela: 251 e 252 ("maior cuidado").
- **O coletor tem duas leituras para o inglês.** Lê `<p>` e `<li>` e, se não houver nenhum `<p>` com texto, usa `<div>` e `<br>` (207, 209, 213, 214, 216, 218 e 220). Uma página em inglês que demore a carregar vira linha `CONFERIR`, e a reunião é refeita na próxima execução (aconteceu uma vez com a 268).
- **`--reextract` reescreve `texts/`.** O que mudar a partir de `raw/` só fica guardado no git.
- **Trechos ignorados depois dos votantes:** aviso sobre a ata em português (200, em inglês) e contato da assessoria de imprensa (223, em inglês).
- **`meta.json` mantém `status: preview`.**

## O que não foi verificado

- Nenhum verbete foi conferido contra o comunicado original no site do Banco Central, só contra `texts/`.
- Do inglês de 2016 a 2025, só as páginas de 214, 230 e 231 foram abertas no site para comparação.
- Depois da primeira coleta, o caminho do coletor com rede só foi testado refazendo uma reunião (242) a partir de `raw/`.
- O texto de `raw/` está todo em `texts/`, salvo cabeçalho, votantes, tabelas e notas (`tools/check-raw-coverage.py`). Os números com decimal batem entre as frases alinhadas, salvo os casos registrados em `docs/translation-differences.md` (`tools/check-decimals.mjs`). As duas conferências passam nas 84 reuniões.

## Conferências no texto original

Em 19/12/2026, foram conferidas no texto original da API do Banco Central (`comunicados_detalhes`). A busca cobriu o texto inteiro do comunicado, com notas e tabela, e a resposta da API era idêntica, byte a byte, à cópia em `raw/pt/`:

- **271:** não há "balanço de riscos" (nem "balanço dos riscos"). Na linha do tempo, o verbete sai na 271.
- **230:** há "políticas fiscais", em "Por outro lado, políticas fiscais de resposta à pandemia…". Por isso o verbete política fiscal aceita o plural.
