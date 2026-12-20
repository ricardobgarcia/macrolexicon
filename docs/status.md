# Estado do projeto em 20/12/2026

Decisões, limitações e pendências que não estão no CLAUDE.md nem nas mensagens de commit. Os casos de mudança em um só idioma à espera de revisão estão em `docs/pending-review.md`. As diferenças de conteúdo entre os idiomas estão em `docs/translation-differences.md`.

## Tarefas do CLAUDE.md

1. **Histórico: feita.** O coletor rodou contra o site do Banco Central. As 84 reuniões (200 a 283) estão em `raw/` e `texts/`, e os 168 arquivos de `raw/` conferem com o SHA-256 do manifesto. Os oito textos de 2026 transcritos à mão eram idênticos ao original, nos dois idiomas. Das linhas `CONFERIR`, sobrava a contagem de parágrafos de 207 e 211, resolvida por `alignment.csv`. As notas de rodapé foram para `annexes.json` (tarefa 7).
2. **Regras no texto antigo: parcial.** As regras de formulação e os 14 verbetes estão prontos. Falta a divisão em frases de 2016 a 2019. Nesses anos, o português faz frases longas terminadas em ponto e vírgula, que o inglês divide em duas ou três. Por isso, 37 parágrafos ficam inteiros (`unit: paragraph`): 201 §3 §5, 203 §3 §6, 204 §7, 205 §6, 206 §6 §11, 207 §5 §6, 208 §5 §6, 209 §5 §6, 210 a 225 §5, 226 a 228 §12, 233 §5, 234 §16, 235 §15 e 270 §8.
3. **Indicadores de 2016 a 2025:** não começada.
4. **Inglês atrasado: feita (branch `pages`).** Sem `texts/en/<n>.txt`, o build publica o português e marca a reunião `text_en_status: pending`, com `text_en` e `url_en` vazios. A linha do tempo em inglês marca `pending_translation`, que não conta como saída. O coletor grava só o português e avisa. A próxima execução completa o inglês.
   - Testado com um servidor local que imita o Banco Central, na 283: sem inglês, depois com inglês. O texto e a linha de `meetings.csv` saíram idênticos aos reais, e `--reextract` funciona sem o inglês.
   - O build foi testado numa cópia sem o inglês da 283, com as duas conferências de `tools/`.
   - Não foi testado contra o site real com uma reunião de fato sem tradução: isso só acontece na noite de uma decisão.
5. **84 reuniões na tela: feita (branch `pages`).** O início segue `design/home-*`: mapa dos 14 verbetes, eixo com anos (no celular, um ano sim, um não), Selic em degraus e chamada para a reunião mais recente. Os textos que citavam 2026 agora saem dos dados.
   - "Zoom" foi lido como o caminho dos modelos aprovados. Do mapa de dez anos se vai ao verbete (blocos por formulação, um quadrado por comunicado) e à reunião (frase por frase). No computador, a linha do verbete que saiu na reunião mais recente abre em branco com as formulações. Não há controle de zoom no eixo.
6. **Páginas próprias: feita (branch `pages`).** HTML gerado por `pages.mjs`, chamado pelo `build.mjs`, com os endereços do README (português sem prefixo), `hreflang`, `canonical`, `sitemap.xml`, `robots.txt` e `404.html`. Os endereços antigos com `#` redirecionam.
   - A página da reunião compara com a anterior. Há uma só classificação, a do português, para as duas páginas e para `/v1/changes/<n>.json`. Em português, as frases são divididas só pelo português, inclusive nos parágrafos inteiros.
     - Igual: o mesmo texto, em qualquer posição.
     - Mudou: pareada com a mais parecida, com Dice ≥ 0,5 nas palavras. Abaixo de 0,65, as duas frases aparecem inteiras, sem marcação.
     - Nova: sem par. Retirada: frase anterior sem par.
     - Reestruturada: mais da metade das frases atuais é nova ou mais da metade das anteriores foi retirada. Hoje, só a 205.
     - A lógica está em `units`, `compare` e `diffWords`, no `timeline.js`.
     - Mudança só no inglês não é contada nem mostrada (54 casos), mas fica em `text_en_changed`.
   - Na 283, dá 6 de 18 frases, como no modelo.
7. **Trechos omitidos: feita (branch `pages`, etapa A).** Votantes em `votes.csv` e `/v1/votes`. Tabelas e notas em `annexes.json` e `/v1/annexes`, por tipo (`table`, `note`, `translation_note`, `other`), fora de `sentences` e, por isso, fora da busca, das linhas do tempo e da contagem de frases. Ver "Etapa A" abaixo.
8. e 9.: não começadas.

## Plano de 20/12/2026 (etapas A, B e C)

Pedido do Ricardo em 20/12/2026, um commit por item, sem push nem merge. Parar no fim de cada etapa e atualizar este arquivo.

- **Etapa A, correções e dados: feita e aprovada.** Commits `cd76f43` a `e8c79e9`, mais um de ajustes (notas novas, `annexes`, conferência).
- **Etapa B, início: feita e aprovada**, com ajustes num commit depois (ver abaixo). 9. Cabeçalho com subtítulo e menu em todas as páginas. 10. Mapa com rolagem, linhas que abrem e busca dentro do mapa.

## Etapa B: decisões

- **Menu.** Reuniões, Glossário, Como ler, Dados e API, Sobre, com a seção atual sublinhada (`aria-current="page"` na própria página, `"true"` nas páginas de reunião). Já aponta para os endereços da etapa C (`/reuniao/`, `/glossario/`, `/como-ler/`, `/sobre/` e os ingleses), que ainda dão 404. No celular, uma linha que rola para o lado; a partir de 960 px, na mesma linha do nome. O rodapé perdeu os dois links, que agora estão no menu.
- **Mapa.** A partir de 960 px (ajuste de 20/12/2026; antes, 760 px), caixa com 600 px de altura que rola por dentro, recebe foco pelo teclado, com anos e "Situação hoje" presos no topo e a Selic presa embaixo. No celular, sem rolagem interna, com os anos presos no topo da tela. Nenhuma linha vem aberta: sem JavaScript, a linha é link para o verbete; com JavaScript (`assets/home.js`), vira botão que abre no lugar até 6 formulações, da mais recente para a mais antiga, "Ler todas as frases" e "Fechar", uma aberta por vez. Ao abrir, a página ou a caixa rola até a linha: se o painel cabe entre os anos e a Selic (no celular, entre os anos e o fim da tela), os botões ficam visíveis; se não cabe, aparece o começo. Coluna das expressões com 260 px no computador. Entre 760 e 959 px, o mapa usa o formato do celular. A situação do verbete que entrou, voltou ou saiu na última reunião fica em negrito.
- **Busca no mapa.** O resultado entra como primeira linha, em branco. Nome de verbete (em qualquer dos dois idiomas): faixa, situação e formulações, sem baixar nada. Outra palavra: baixa `meetings.json` e `sentences.json` só nessa hora, usa o motor de `timeline.js` e mostra faixa, situação e os 3 trechos mais recentes (6 palavras de cada lado). "Ler todas as frases" leva ao verbete ou a `/busca/?q=`. O endereço guarda a busca (`/?q=`); "Limpar busca" apaga. Sem JavaScript, o formulário vai para `/busca/`.
- **Sugestões "Experimente".** O modelo trazia "El Niño", que não aparece em nenhum comunicado. Ficaram petróleo, câmbio e pandemia (oil, exchange rate e pandemic em inglês), que aparecem nos textos.
- **Faixa da última reunião.** Se algum verbete saiu, entrou ou voltou, o título diz isso, como no modelo ("Na última reunião, saiu “hiato do produto”"; com mais de um, "saíram “a” e “b” e voltou “c”"), e a contagem de frases passa para o texto. Sem nenhum, o título é a contagem. Testado em cópias cortadas na 230, 253 e 256.
- **CSV vazio na API.** O build quebrava se uma lista ficasse vazia (por exemplo, `context` antes da 276). Agora grava só o cabeçalho do arquivo de origem.
- **Etapa C, páginas: em andamento.** 11. Reuniões (`/reuniao/`, `/en/meeting/`). 12. Computador a partir de 1000 px. 13. `/busca/` com blocos do verbete. 14. Glossário. 15. Como ler, Dados e API, Sobre (contato: contact@macrolexicon.org; mostrar a tradução ao Ricardo). 16. Favicon, imagem de compartilhamento, nome acessível de PT/EN, bloco de código pelo teclado.
- A 283 deve continuar com 6 de 18 frases. No fim de cada etapa, rodar as conferências de `tools/`.

## Etapa A: decisões

- **Inglês segue o português na presença.** No mapa, no verbete e na reunião em inglês, o verbete conta onde o português tem o termo (`followPt` em `pages.mjs`). Onde a tradução usa outras palavras (ambiente externo 200 e 207, contracionista 253), a página mostra a frase alinhada em inglês e avisa. `timeline_en` na API não mudou: ainda só conta a ocorrência em inglês que tem par em português.
- **"Novas ou mudaram".** Havendo frase nova: "16 de 18 frases são novas ou mudaram"; com uma só, "1 de 18 frases é nova". Sem nova, "6 de 18 frases mudaram".
- **"Saiu".** Risca o trecho inteiro retirado em volta da expressão (`struckPassage`), ou a frase inteira, se foi retirada. Volta a riscar só a formulação quando parte da expressão ficou (248: "políticas fiscais" virou "estímulos fiscais") ou quando o par está abaixo de 0,65.
- **Pontuação na marcação.** `diffWords` separa pontuação das palavras (número com vírgula ou ponto entre algarismos fica inteiro). `compare` e `dice` não mudaram.
- **Datas.** `generated_on` no fuso America/Sao_Paulo. Linhas novas de `raw/manifest.csv` com horário de Brasília e fuso explícito; as antigas ficam em UTC.
- **Votos.** `collect.py` lê do original em português três formatos de frase; o resto vira `CONFERIR`. Uma forma por nome (`NOMES` em `collect.py`: "Roberto Oliveira Campos Neto" e "Fabio Kanczuk"); a publicada fica em `name_as_published`. `selic_change_pp` é a variação proposta. Resultado idêntico a `design/votes-check.csv`. `python collect.py --votes` refaz `votes.csv` e `annexes.json` sem rede.
- **Anexos.** Depois dos votantes: tabela com as linhas de título logo antes, notas (com `*` ou em `<sub>`), o aviso de tradução (só inglês) e, como `other`, o aviso da ata (200, inglês) e o contato da assessoria (223, inglês). Pareados entre os idiomas por tipo e ordem; os números batem nas 84 reuniões. Na página da reunião, aparecem embaixo do comunicado completo. `check-raw-coverage.py` confere que tudo depois dos votantes está em `annexes.json`; testado com uma nota retirada e uma célula trocada.
- **Notas do Macrolexicon** (`notes.csv`, `/v1/notes`). Aparecem em cada bloco do verbete que cruza o intervalo; a linha do tempo não muda. Aprovadas: ociosidade 237 a 239; contracionista 253; cautela 243, 265 a 269 e 271. Reformas 206 fica sem nota (falso positivo: lista de riscos). O texto em inglês foi escrito por nós no mesmo estilo.
- **Trecho sobre o cenário externo** (para achar casos assim): parágrafo cuja primeira frase fala em ambiente, cenário ou âmbito externo, ou conjuntura externa. É regra de apoio, não está no build.
- **CSV no build.** `build.mjs` lê CSV com campos entre aspas; os arquivos de antes deram a mesma saída.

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
- **Notas de rodapé** ("Valor obtido pelo procedimento usual…", "No cenário de referência…", "This press release represents…") estão em `annexes.json` (etapa A).
- **Git.** O autor está configurado só neste repositório, com o e-mail noreply do GitHub. Ricardo cuida do repositório remoto e do push. As mensagens de commit trazem a linha `Co-Authored-By: Claude`.

## Decisões das tarefas 4 a 6 (branch `pages`)

- **Endereços** (aprovados com ajuste em 19/12/2026). O português, que é o original, não tem prefixo: `/`, `/verbete/<slug>/`, `/reuniao/<n>/`, `/busca/` e `/dados/`. O inglês fica em `/en/`: `/en/term/<slug>/`, `/en/meeting/<n>/`, `/en/search/` e `/en/data/`. Slug do verbete: o nome sem acento em português, e o `slug` da API em inglês. Não há redirecionamento automático pela língua do navegador, porque o robô de busca seria levado para o inglês. Os endereços antigos com `#` levam às páginas novas.
- **Arquivos novos na API**, sem mudar os existentes: `terms/<slug>.csv` (botão Baixar CSV), `text_en_status` em `meetings`, `awaiting_translation` em `meta.json` e o estado `pending_translation`.
- **Linha do tempo em inglês.** Desde a etapa A, a presença no mapa, no verbete e na reunião em inglês segue o português; as formulações seguem a tradução. A API (`timeline_en`) não mudou.
- **Ordem do mapa, desempate por "mais ocorrências".** Contamos os comunicados em que o verbete aparece, não as ocorrências. Assim a ordem bate com o modelo: política fiscal, desancoragem, mercado de trabalho.
- **Formulações.** O verbete mostra a formulação do motor, com o termo realçado e "…" onde a frase continua. Os modelos tinham trechos escritos à mão, como "em função de um hiato do produto positivo". O motor corta em "em função", então a página mostra "…hiato do produto positivo…".
- **Sem frase sobre palavra substituta.** Não escrevemos "o Copom usava outra palavra", porque não há dado revisado sobre isso. O verbete só lista os relacionados.
- **Na linha aberta do início**, aparecem as 6 formulações mais recentes, com aviso quando há mais.
- **Fontes servidas pelo site** em `site/fonts/`, cópia de `design/fonts/`, com as licenças OFL. O Google Fonts saiu.
- **O aviso de que o endereço ainda não está no ar** está na página de dados (`pages.mjs`), para a tarefa 8.

## Limitações conhecidas

- **Identificador de frase com inglês atrasado.** Os identificadores são provisórios enquanto `text_en_status` for `pending`, como está documentado no README e na página de dados. Enquanto falta o inglês, as frases seguem só a divisão do português. Se, quando o inglês chegar, um parágrafo ficar inteiro (`unit: paragraph`) ou entrar em `alignment.csv`, os identificadores dessa reunião mudam. Desde 2020, isso só aconteceu na 270.
- **Comparação com mais frases que `sentences.json`.** Em português, a comparação divide os parágrafos inteiros (`unit: paragraph`) pelas frases do próprio português. Por isso, em 17 reuniões, `counts.sentences` de `changes/<n>.json` é maior que o número de frases em `sentences.json`: 201 (19→20), 203 (21→22), 206 (19→20), 207 (19→20), 208 (20→21), 210 (22→23), 211 (24→25), 212 (23→24), 213 (25→26), 215 (31→32), 216 (31→33), 226 (24→25), 227 (21→22), 228 (20→21), 233 (28→29), 234 (27→28) e 235 (28→30).
- **Comparação entre reuniões é por palavra.** Uma vírgula a mais muda a palavra ("econômica," e "econômica"). Em reescritas grandes (229→230, 241→242), muitas frases ficam sem par e aparecem como novas ou retiradas.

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

- Páginas (19/12/2026): início, verbete, reunião, busca e dados abertos foram abertos nos dois idiomas a 390 e 1100 px no Chromium do Playwright. Não houve erro de console nem rolagem horizontal, havia uma só `h1` e nenhum texto abaixo de 14 px. Também foram testados sem JavaScript, com o inglês pendente e com os endereços antigos com `#`. Nenhum leitor de tela, nenhum outro navegador nem nenhum celular de verdade foi usado. O contraste não foi medido.
- Verbete conferido no original (API do Banco Central, 19/12/2026): hiato do produto, de 281 a 283. A 281 diz "hiato do produto mais positivo", a 282 diz "hiato do produto positivo" e a 283 não tem a expressão. A página mostra o mesmo. O inglês não foi conferido no site.

- Do inglês de 2016 a 2025, só as páginas de 214, 230 e 231 foram abertas no site para comparação.
- Depois da primeira coleta, o caminho do coletor com rede só foi testado refazendo uma reunião (242) a partir de `raw/`.
- Etapa A (20/12/2026): amostra de 56 páginas (início, busca, dados, os 14 verbetes, 11 reuniões), nos dois idiomas, a 390 e 1100 px, sem erro de console, sem rolagem horizontal, uma só `h1` e nada abaixo de 14 px. Votos e anexos foram lidos só das cópias em `raw/`, não do site com rede. Nenhuma frase nova foi conferida no site do Banco Central.
- Etapa B (20/12/2026): início nos dois idiomas a 390 e 1280 px; abrir e fechar linha, busca por verbete, busca livre, busca sem resultado, `/?q=` ao abrir, foco e rolagem do mapa pelo teclado, anos presos no celular e a página sem JavaScript, no Chromium do Playwright. A mesma amostra de 56 páginas passou a 390 e 1100 px. Nenhum leitor de tela foi usado.
- O texto de `raw/` está todo em `texts/` e, depois dos votantes, em `annexes.json`, salvo cabeçalho e os próprios votantes (`tools/check-raw-coverage.py`). Os números com decimal batem entre as frases alinhadas, salvo os casos registrados em `docs/translation-differences.md` (`tools/check-decimals.mjs`). As duas conferências passam nas 84 reuniões.

## Conferências no texto original

Em 19/12/2026, foram conferidas no texto original da API do Banco Central (`comunicados_detalhes`). A busca cobriu o texto inteiro do comunicado, com notas e tabela, e a resposta da API era idêntica, byte a byte, à cópia em `raw/pt/`:

- **271:** não há "balanço de riscos" (nem "balanço dos riscos"). Na linha do tempo, o verbete sai na 271.
- **230:** há "políticas fiscais", em "Por outro lado, políticas fiscais de resposta à pandemia…". Por isso o verbete política fiscal aceita o plural.
