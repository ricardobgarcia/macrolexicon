# Estado do projeto em 21/12/2026: lançado, versão 1.0.0

**Versão 1.0.0, de 21/12/2026.** `meta.json` com `status: stable` e `version: 1.0.0`, `CITATION.cff` (com `date-released`) e `.zenodo.json` na mesma versão; o build para se as três diferirem. O que a versão contém está em `CHANGELOG.md`. A release no GitHub e a publicação no Zenodo são feitas pelo Ricardo.

- **Domínio definitivo:** https://macrolexicon.org. Todas as páginas, menos as duas 404, têm `canonical` absoluto, `hreflang` (pt-BR, en e x-default, que aponta para o português) e `og:url` no .org, com `og:locale:alternate`. As 404 continuam com `noindex`, sem `canonical` nem `og:url`.
- **Indexação:** saíram o aviso de que o endereço não estava no ar (página Dados, nas duas línguas, e README) e o `noindex` da busca (`/busca/`, `/en/search/`), que entrou no sitemap. O sitemap tem as 210 páginas, com `lastmod` (a data da geração, porque o build reescreve todas). O `robots.txt` libera tudo; os cartões de `site/share/` continuam com `noindex`, agora visível para os robôs.
- **Bio (página Sobre):** "pesquisador e cientista de dados" / "a researcher and data scientist", com formação em ciência de dados aplicada ao mercado financeiro. A inglesa continua sem pronome. O modelo `design/about-desktop.html` tem a mesma bio em português; o `about-desktop.png` não foi refeito.
- **Rodapé:** duas linhas, fontes e aviso. Em português, nenhuma quebra a partir de 760 px; em inglês, a linha das fontes só cabe inteira a partir de cerca de 960 px.

**Concluído depois do lançamento:**

Na 1.1, ainda não lançada (sem tag; em "Não lançado" no `CHANGELOG.md`):

- **DOI no "Como citar"** (site, README, `CITATION.cff` e `meta.json`). Entrou no repositório em 21/12/2026, depois da tag `v1.0.0`.
- **Documentação completa da API** (`/dados/documentacao/`, `/en/data/documentation/`, `/v1/openapi.json` e `docs/api-fields.json`), em 25/12/2026.
- **Hospedagem no Cloudflare Workers com arquivos estáticos**, no lugar do Cloudflare Pages, em 25/12/2026. `macrolexicon.org` e `www` são servidos pelo Worker `macrolexicon`, o deploy sai da `main` e o projeto do Pages foi apagado. Motivo: o Pages recusava o `User-Agent` padrão da `urllib` do Python, usada pelo pandas (403, erro 1010), por causa do Browser Integrity Check da zona `pages.dev`, que não pode ser desligado. Fonte: https://developers.cloudflare.com/pages/platform/known-issues/ (seção "Browser Integrity Check on Pages"). Depois da troca, `pd.read_csv` funciona sem ajuste, e o aviso e o `storage_options` saíram das páginas e do `llms.txt`. Configuração em `wrangler.jsonc` e `site/_headers`; o que foi feito, em `docs/migracao-workers.md`.
- **Interface**, em 26/12/2026: topo compacto, cartão da última reunião acima do mapa, expressões em dois grupos ("Em uso hoje" e "Saíram do texto"), mapa numa caixa que acompanha a altura da janela, linhas de ano e aviso na busca por variação de verbete. As regras atuais estão em `design/DESIGN.md`. As decisões da etapa B, abaixo, sobre a caixa de 600 px, as sugestões "Experimente" e a ordem ficam como histórico.

**Fica para depois:**

- Nota metodológica.
- Atas do Copom (versão 2).
- Os 30 casos de mudança em uma língua só, pendentes de revisão (`docs/pending-review.md`).

# Estado do projeto em 20/12/2026

Decisões, limitações e pendências que não estão no CLAUDE.md nem nas mensagens de commit. Os casos de mudança em um só idioma à espera de revisão estão em `docs/pending-review.md`. As diferenças de conteúdo entre os idiomas estão em `docs/translation-differences.md`.

## Tarefas do CLAUDE.md

1. **Histórico: feita.** O coletor rodou contra o site do Banco Central. As 84 reuniões (200 a 283) estão em `raw/` e `texts/`, e os 168 arquivos de `raw/` conferem com o SHA-256 do manifesto. Os oito textos de 2026 transcritos à mão eram idênticos ao original, nos dois idiomas. Das linhas `CONFERIR`, sobrava a contagem de parágrafos de 207 e 211, resolvida por `alignment.csv`. As notas de rodapé foram para `annexes.json` (tarefa 7).
2. **Regras no texto antigo: parcial.** As regras de formulação e os 14 verbetes estão prontos. Falta a divisão em frases de 2016 a 2019. Nesses anos, o português faz frases longas terminadas em ponto e vírgula, que o inglês divide em duas ou três. Por isso, 37 parágrafos ficam inteiros (`unit: paragraph`): 201 §3 §5, 203 §3 §6, 204 §7, 205 §6, 206 §6 §11, 207 §5 §6, 208 §5 §6, 209 §5 §6, 210 a 225 §5, 226 a 228 §12, 233 §5, 234 §16, 235 §15 e 270 §8.
3. **Indicadores de 2016 a 2025: feita (branch `context`).** As 84 reuniões têm IPCA em 12 meses e desemprego, sem nenhum `CONFERIR`. Comando `indicators.py`; ver "Indicadores" abaixo.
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
8. **Publicação: site pronto para o .org em 21/12/2026** (versão 1.0.0, acima). Aviso de prévia retirado; `canonical`, `hreflang`, sitemap e CORS em `/v1/` (`_headers`) no gerado. O envio para a hospedagem e o redirecionamento do `.com.br` são feitos pelo Ricardo e não foram conferidos aqui.
9. Zenodo: metadados prontos (`.zenodo.json`, versão 1.0.0); publicação com o Ricardo.

## Plano de 20/12/2026 (etapas A, B e C)

Pedido do Ricardo em 20/12/2026, um commit por item, sem push nem merge. Parar no fim de cada etapa e atualizar este arquivo.

- **Etapa A, correções e dados: feita e aprovada.** Commits `cd76f43` a `e8c79e9`, mais um de ajustes (notas novas, `annexes`, conferência).
- **Etapa B, início: feita e aprovada**, com ajustes num commit depois (ver abaixo). 9. Cabeçalho com subtítulo e menu em todas as páginas. 10. Mapa com rolagem, linhas que abrem e busca dentro do mapa.

## Etapa B: decisões

- **Menu.** Reuniões, Glossário, Como ler, Dados e API, Sobre, com a seção atual sublinhada (`aria-current="page"` na própria página, `"true"` nas páginas de reunião). As páginas do menu existem desde a etapa C. No celular, uma linha que rola para o lado; a partir de 960 px, na mesma linha do nome. O rodapé perdeu os dois links, que agora estão no menu.
- **Mapa.** A partir de 960 px (ajuste de 20/12/2026; antes, 760 px), caixa com 600 px de altura que rola por dentro, recebe foco pelo teclado, com anos e "Situação hoje" presos no topo e a Selic presa embaixo. No celular, sem rolagem interna, com os anos presos no topo da tela. Nenhuma linha vem aberta: sem JavaScript, a linha é link para o verbete; com JavaScript (`assets/home.js`), vira botão que abre no lugar até 6 formulações, da mais recente para a mais antiga, "Ler todas as frases" e "Fechar", uma aberta por vez. Ao abrir, a página ou a caixa rola até a linha: se o painel cabe entre os anos e a Selic (no celular, entre os anos e o fim da tela), os botões ficam visíveis; se não cabe, aparece o começo. Coluna das expressões com 260 px no computador. Entre 760 e 959 px, o mapa usa o formato do celular. A situação do verbete que entrou, voltou ou saiu na última reunião fica em negrito.
- **Busca no mapa.** O resultado entra como primeira linha, em branco. Nome de verbete (em qualquer dos dois idiomas): faixa, situação e formulações, sem baixar nada. Outra palavra: baixa `meetings.json` e `sentences.json` só nessa hora, usa o motor de `timeline.js` e mostra faixa, situação e os 3 trechos mais recentes (6 palavras de cada lado). "Ler todas as frases" leva ao verbete ou a `/busca/?q=`. O endereço guarda a busca (`/?q=`); "Limpar busca" apaga. Sem JavaScript, o formulário vai para `/busca/`.
- **Sugestões "Experimente".** O modelo trazia "El Niño", que não aparece em nenhum comunicado. Ficaram petróleo, câmbio e pandemia (oil, exchange rate e pandemic em inglês), que aparecem nos textos.
- **Faixa da última reunião.** Se algum verbete saiu, entrou ou voltou, o título diz isso, como no modelo ("Na última reunião, saiu “hiato do produto”"; com mais de um, "saíram “a” e “b” e voltou “c”"), e a contagem de frases passa para o texto. Sem nenhum, o título é a contagem. Testado em cópias cortadas na 230, 253 e 256.
- **CSV vazio na API.** O build quebrava se uma lista ficasse vazia (por exemplo, `context` antes da 276). Agora grava só o cabeçalho do arquivo de origem.
- A 283 deve continuar com 6 de 18 frases. No fim de cada etapa, rodar as conferências de `tools/`.

- **Etapa C, páginas: feita e aprovada**, com ajustes num commit depois (ver "Ajustes depois da etapa C"). Commit de ajustes da etapa B (`bbdb86f`), depois um por item: 11 `35d37fb`, 12 `e5dad12`, 13 `41a6bf8`, 14 `fb74efb`, 15 `f8d400c`, 16 `775b3f5`, e uma correção no "Sobre" em inglês (`f2c6437`).

## Etapa C: decisões

- **Reuniões (`/reuniao/`, `/en/meeting/`).** Uma tabela por ano, do mais recente ao mais antigo, com atalhos para os anos. Colunas: data, reunião, Selic e decisão, votos, barra de frases novas ou alteradas, verbetes que saíram, entraram ou voltaram ("Sem entrada nem saída" quando nenhum). As três decisões divididas ficam em destaque (fundo rosa-claro no placar, mais o negrito). No celular, cada reunião é um bloco empilhado. A 200 diz "primeiro comunicado desta base".
- **Votos.** Placar no cabeçalho da reunião ("por 7 votos a 0") e num bloco antes do comunicado completo: frase que só conta ("Os sete membros votaram por manter a Selic em 13,75%."; na dividida no mesmo sentido, "Os nove votaram por reduzir a Selic, em tamanhos diferentes."; na dividida em sentidos opostos, "Sete votaram por manter… e dois, por elevar…"), quadrados (cheio: com a decisão; contorno rosa: outra), e os nomes agrupados pelo que propuseram ("Reduzir 0,25 ponto"), com a decisão primeiro e o presidente marcado. Nada diz por que alguém divergiu.
- **Computador a partir de 1000 px.** No verbete, período, quadrados, Selic e links numa coluna de 280 px, frases na outra. Bloco de vários comunicados leva à primeira e à última reunião; "Comunicado original" é o mais recente do bloco. Na reunião, antes e depois lado a lado; o resto mantém a largura de leitura (760 px).
- **Busca (`/busca/`).** Mesmos blocos do verbete (a função `blocks` passou de `pages.mjs` para `timeline.js`, usada pelos dois; as 204 páginas saíram idênticas na troca). Trecho curto: 6 palavras de cada lado da palavra, como na busca do mapa (`excerpt`, também em `timeline.js`), do comunicado mais recente do bloco. A formulação do motor (4 antes, 5 depois, parando na pontuação) dava trechos só com a palavra ("…petróleo…"), por isso não foi usada aqui.
- **Glossário.** `glossary.csv` na raiz é a cópia de `design/glossary.csv` com três colunas a mais: `term_en`, o termo como aparece na tradução oficial (conferido nas frases alinhadas: reference scenario, supply shock, second-round effects, relevant horizon, underlying inflation measures, inflation target, Focus survey, Selic rate), e `search_pt`/`search_en`, a busca que conta e acha o termo que não é verbete. "Efeitos de segunda ordem" não aparece assim em nenhum comunicado: a busca é "segunda ordem" (6, em "impactos potenciais de segunda ordem"). Em inglês, "underlying inflation" (75), porque a forma "underlying inflation measures" só aparece em 3. "Choque de oferta" conta só o singular (3); "choques de oferta" fica fora, porque a busca acha palavras pelo começo só na última palavra. A contagem e o exemplo na página em inglês leem a tradução oficial. Novo arquivo na API: `/v1/glossary` (.json, .csv); nenhum arquivo existente mudou.
- **Termos sem fonte:** ociosidade e política fiscal. A página não mostra a linha de fonte e o build avisa.
- **Verbetes sem definição no glossário** (o DESIGN.md deixa palavras comuns fora): vigilante, calibração, ambiente externo, cautela, mercado de trabalho, serenidade e reformas.
- **Como ler, Dados e API, Sobre.** Seguem os modelos. As notas de método que estavam no fim de "Dados" foram para "Como ler". O exemplo de votos sai dos dados (a última decisão dividida, 262). "Dados" lista também `annexes`, `notes`, `reviewed` e `glossary`, e mantinha o aviso de que macrolexicon.org ainda não estava no ar (retirado na versão 1.0.0). O texto de licença diz "a mesma da API do Banco Central" e o "Por que desde 2016?" é o do modelo: os dois foram conferidos pelo Ricardo (a licença da API; a mudança de formato, nos originais da 180, 199 e 200), não por mim. "Como citar" usa o ano da geração.
- **Inglês das páginas de texto.** Nosso texto, traduzido por nós (não é texto do Banco Central). A biografia em inglês não usa pronome.
- **Item 16.** `site/favicon.svg` escrito à mão; `favicon.ico` e `assets/apple-touch-icon.png` saem dele. Imagem de compartilhamento por idioma (`assets/share-pt.png`, `share-en.png`, 1200 × 630) com as faixas reais do mapa, a partir de um cartão que o build grava em `site/share/` (`noindex`, fora do sitemap; até a versão 1.0.0, também `Disallow` no `robots.txt`). As imagens não são refeitas pelo build: rode `tools/share-image.py` quando o mapa mudar. Os links PT e EN têm nome acessível "PT – Português" e "EN – English". O exemplo de código em "Dados" recebe foco e rola pelo teclado.
- **Ajustes depois da etapa C (pedido de 20/12/2026, um commit).**
  - Busca: no meio da expressão, acha também o plural das palavras de 4 letras ou mais (`(?:e?s)?`, só na busca livre; os 14 verbetes usam os próprios padrões). "Choque de oferta" acha "choques de oferta": 8 comunicados.
  - Glossário: os termos sem verbete não mostram contagem, porque português e inglês dão números diferentes. Nova coluna `example_sentence` em `glossary.csv` e em `/v1/glossary`: a frase do exemplo quando a mais recente não serve. Ociosidade usa `st236-p10-s01` (janeiro de 2021, sobre o Brasil); a de junho de 2021 trata de outros países. O build recusa uma frase que não existe ou que não tem o termo.
  - Reunião: o bloco de votos fica antes de "O que foi reescrito". O aviso de que a tradução oficial da frase não mudou aparece só na página em inglês.
  - Verbete e busca no computador: os links ficam numa linha, logo abaixo das frases (dentro da coluna das frases). No celular, a ordem continua frase, Selic, links.
  - Lista de reuniões: mesma largura de coluna em todos os anos (`table-layout: fixed`).
  - Menu no celular: 15 px e 10 px entre os itens; os cinco cabem a 390 px nos dois idiomas ("About" termina a 4 px da borda).
  - O parágrafo de método (Dice, 0,5 e 0,65, texto reestruturado) foi para "Dados e API", com o título "Método" (`#metodo`, `#method`). "Como ler" ficou com a explicação simples e um link para lá.
  - Biografia em inglês: "data science for financial markets". Substituída na versão 1.0.0 (ver acima).
- **Links.** Varredura de todos os `href` e `src` das 213 páginas geradas (5.754 links internos, com âncoras): nenhum quebrado. Os endereços absolutos (`canonical`, `hreflang`, sitemap) correspondem a arquivos gerados. Os 407 links externos (Banco Central, IBGE, fontes do glossário, ORCID) não foram abertos.

## Indicadores: decisões (20/12/2026)

- **Ordem da noite da decisão:** `python collect.py --from 200`, `python indicators.py`, `node build.mjs`. O `indicators.py` reescreve `context.csv` inteiro para as reuniões de `meetings.csv`, por isso roda depois do coletor. Antes da reunião, `--next AAAA-MM-DD` mostra o que ela vai receber, sem gravar.
- **Regra:** vale a última divulgação com data até o dia da reunião, inclusive. O IBGE divulga de manhã e o Copom decide à noite. Caíram no próprio dia: 204, 209 e 275 (IPCA) e 207, 224, 242, 260 e 264 (desemprego). Em 273, a PNAD atrasada saiu na véspera (16/09/2025).
- **Data e link:** API de notícias do IBGE (`tipo=release`), uma consulta por ano e por busca ("IPCA", "desocupação", "desemprego"), 30 itens por página. O filtro por produto não funciona: a divulgação é reconhecida pelo título. Ficam de fora o IPCA-15, o IPCA-E, a PNAD trimestral por UF, a anual, a PNAD COVID19 e uma notícia sobre os pesos do IPCA ("Grupo Transportes…", sem número no título). Cada mês de referência aparece uma vez só, sem buraco: IPCA de dez/2015 a nov/2026, desemprego de out/2015 a out/2026. A única repetição é do trimestre até dez/2015, que não afeta nenhuma reunião. Os links vêm da API com `http://` e são gravados com `https://`.
- **IPCA:** valor da tabela 1737 (variável 2265) pela API de agregados. O título ou a introdução traz o acumulado em 12 meses em 65 de 132 meses (54 com "12 meses" na introdução e 11 de dezembro, em que o título ou a introdução traz o acumulado no ano). Nesses 65, nenhuma divergência. Nas 84 divulgações usadas pelas reuniões, a comparação foi possível em 42. Se um número não bater, o comando para sem gravar.
- **Desemprego:** só o título e a introdução da divulgação original. As 84 taxas saíram do título, e a introdução, quando traz a taxa, bate. A tabela 6381 de hoje difere em 43 das 84 reuniões, todas de 200 a 243 (menos a 242): hoje a série dá de 0,1 a 0,3 ponto a mais (por exemplo, 232: 12,9 publicado, 13,1 hoje; 234: 13,8 e 14,1). Da 244 em diante, tudo bate. `indicators.py --check` lista essas diferenças, que não entram em `context.csv`.
- **Duas fontes:** nova coluna `value_source_url` em `context.csv` e em `/v1/context`. `source_url` é a divulgação e dá a data; `value_source_url` é a tabela 1737 do mês (IPCA) ou a própria divulgação (desemprego). Documentada em "Dados e API" e no README.
- **2026:** valores, períodos e datas de 276 a 283 ficaram iguais aos anteriores. Só as fontes mudaram: saíram Metrópoles, Folha Vitória, EBC, a página do produto e os PDFs, e entraram as divulgações do IBGE.
- **Páginas da Agência de Notícias:** respondem 403, com um desafio do Cloudflare, a quem não é navegador. Por decisão do Ricardo, o comando não abre nenhuma (nem com Playwright). A página de documentação da API de notícias também responde 403, por isso o README cita o endereço da API, sem link.
- **`raw/ibge/`:** respostas da API de notícias (`news/`), da API de agregados (`agregados/`) e a tabela 6381 de 20/12/2026 (`sidra/`, só para a conferência). Manifesto próprio (`raw/ibge/manifest.csv`), com 38 arquivos conferidos pelo SHA-256. Uma cópia da tabela 1737 pelo SIDRA, sem uso, foi apagada antes do commit, junto com a linha dela no manifesto.
- **"Como ler":** o primeiro parágrafo de "Inflação e desemprego" é o texto do Ricardo, nas duas línguas. A frase sobre causa e o "sem dado" ficaram num parágrafo à parte.

## O que não foi verificado

- Páginas (19/12/2026): início, verbete, reunião, busca e dados abertos foram abertos nos dois idiomas a 390 e 1100 px no Chromium do Playwright. Não houve erro de console nem rolagem horizontal, havia uma só `h1` e nenhum texto abaixo de 14 px. Também foram testados sem JavaScript, com o inglês pendente e com os endereços antigos com `#`. Nenhum leitor de tela, nenhum outro navegador nem nenhum celular de verdade foi usado. O contraste não foi medido.
- Verbete conferido no original (API do Banco Central, 19/12/2026): hiato do produto, de 281 a 283. A 281 diz "hiato do produto mais positivo", a 282 diz "hiato do produto positivo" e a 283 não tem a expressão. A página mostra o mesmo. O inglês não foi conferido no site.

- Do inglês de 2016 a 2025, só as páginas de 214, 230 e 231 foram abertas no site para comparação.
- Depois da primeira coleta, o caminho do coletor com rede só foi testado refazendo uma reunião (242) a partir de `raw/`.
- Etapa A (20/12/2026): amostra de 56 páginas (início, busca, dados, os 14 verbetes, 11 reuniões), nos dois idiomas, a 390 e 1100 px, sem erro de console, sem rolagem horizontal, uma só `h1` e nada abaixo de 14 px. Votos e anexos foram lidos só das cópias em `raw/`, não do site com rede. Nenhuma frase nova foi conferida no site do Banco Central.
- Etapa B (20/12/2026): início nos dois idiomas a 390 e 1280 px; abrir e fechar linha, busca por verbete, busca livre, busca sem resultado, `/?q=` ao abrir, foco e rolagem do mapa pelo teclado, anos presos no celular e a página sem JavaScript, no Chromium do Playwright. A mesma amostra de 56 páginas passou a 390 e 1100 px. Nenhum leitor de tela foi usado.
- Etapa C (20/12/2026): amostra de 66 páginas (as 56 de antes mais reuniões, glossário, como ler, sobre e os cartões de compartilhamento) nos dois idiomas a 390, 1100 e 1280 px, sem erro de console, sem rolagem horizontal, uma só `h1` e nada abaixo de 14 px; os testes do início foram repetidos. Verbete conferido em `raw/`: hiato do produto em 282, nos dois idiomas. Não foram testados: leitor de tela, outros navegadores, celular de verdade, contraste medido, a lista de reuniões com uma reunião sem tradução, a imagem de compartilhamento numa rede social de verdade e os links externos.
- Indicadores (20/12/2026): build sem erro; as 168 páginas de reunião mostram os dois indicadores, nenhuma com "sem dado"; 283 continua com 6 de 18; as duas conferências de `tools/` passam; nenhum link interno quebrado (213 páginas, 5.756 links, com âncoras) e o sitemap aponta só para arquivos gerados. Reunião 232, "Como ler" e "Dados" foram abertas nos dois idiomas a 390 e 1100 px no Chromium do Playwright, sem erro de console, sem rolagem horizontal, com uma só `h1` e nada abaixo de 14 px. Não foram abertos: as páginas das divulgações do IBGE (403) e os links da tabela 1737 numa página. Os números de desemprego de 2016 a 2026 não foram conferidos no texto completo da divulgação, só no título e na introdução.
- O texto de `raw/` está todo em `texts/` e, depois dos votantes, em `annexes.json`, salvo cabeçalho e os próprios votantes (`tools/check-raw-coverage.py`). Os números com decimal batem entre as frases alinhadas, salvo os casos registrados em `docs/translation-differences.md` (`tools/check-decimals.mjs`). As duas conferências passam nas 84 reuniões.

## Conferências no texto original

Em 19/12/2026, foram conferidas no texto original da API do Banco Central (`comunicados_detalhes`). A busca cobriu o texto inteiro do comunicado, com notas e tabela, e a resposta da API era idêntica, byte a byte, à cópia em `raw/pt/`:

- **271:** não há "balanço de riscos" (nem "balanço dos riscos"). Na linha do tempo, o verbete sai na 271.
- **230:** há "políticas fiscais", em "Por outro lado, políticas fiscais de resposta à pandemia…". Por isso o verbete política fiscal aceita o plural.
