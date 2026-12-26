# Macrolexicon

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25508467.svg)](https://doi.org/10.5281/zenodo.25508467)

Linha do tempo das expressões usadas nos comunicados do Copom, em português e inglês, com dados abertos em `site/v1/`.
*Timeline of the expressions used in Copom statements, in Portuguese and English, with open data in `site/v1/`.*

O código foi escrito com auxílio do Claude Code; os dados foram conferidos com as fontes originais.
*The code was written with the help of Claude Code; the data were checked against the original sources.*

## In English

- **The language of Brazil’s monetary policy, sentence by sentence.** Macrolexicon shows when each expression entered the Copom’s statements, changed and was dropped, from the 200th meeting (July 2016) onward: https://macrolexicon.org/en/
- Static API in `/v1/`: the same files the site uses, open and with no sign-up ([Data and API](https://macrolexicon.org/en/data/)).
- Data under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (`LICENSE-DATA.md`). The code is MIT (`LICENSE`).
- How to cite: Garcia, R. B. (2026). Macrolexicon: the language of Brazil’s monetary policy, sentence by sentence [Data set]. Zenodo. https://doi.org/10.5281/zenodo.25508467. This DOI always points to the latest version. To cite the exact version you used, see the [list of versions on Zenodo](https://doi.org/10.5281/zenodo.25508467).
- Where the languages differ, the Portuguese prevails. The rest of this README is in Portuguese.

## Ver no computador

    python3 -m http.server -d site

Abra http://localhost:8000. As páginas são HTML estático gerado por `node build.mjs` (`pages.mjs`), nunca editado à mão:

| Página | Português | Inglês |
|---|---|---|
| início | `/` | `/en/` |
| verbete | `/verbete/hiato-do-produto/` | `/en/term/output-gap/` |
| reuniões (lista) | `/reuniao/` | `/en/meeting/` |
| reunião | `/reuniao/283/` | `/en/meeting/283/` |
| busca | `/busca/?q=petróleo` | `/en/search/?q=oil` |
| glossário | `/glossario/` | `/en/glossary/` |
| como ler | `/como-ler/` | `/en/how-to-read/` |
| feed RSS | `/rss/` | `/en/rss/` |
| dados e API | `/dados/` | `/en/data/` |
| documentação da API | `/dados/documentacao/` | `/en/data/documentation/` |
| sobre | `/sobre/` | `/en/about/` |

Cada página tem título, descrição, `canonical` e `hreflang` para a outra língua, e está em `sitemap.xml` (menos a busca). Os endereços antigos com `#`, como `#pt/hiato-do-produto`, levam à página nova. Tudo funciona sem JavaScript, menos a busca e os botões de copiar. No início, com JavaScript, as linhas do mapa abrem no lugar e a busca mostra o resultado dentro do mapa, guardando a busca no endereço (`/?q=`); sem JavaScript, cada linha leva ao verbete e a busca vai para `/busca/` (`site/assets/home.js`). CSS, scripts e fontes ficam em `site/assets/` e `site/fonts/`, escritos à mão. O desenho segue `design/DESIGN.md`.

## API

Arquivos estáticos, com campos em inglês. Os textos vêm em `text_pt` e `text_en`.

A documentação completa, campo por campo, está em https://macrolexicon.org/dados/documentacao/ e, em OpenAPI 3.1, em `site/v1/openapi.json`. As duas saem do build (`api.mjs`), que lê tipos, campos vazios e exemplos dos próprios arquivos. O significado de cada campo, em português e inglês, fica em `docs/api-fields.json`. **O build para se um campo dos dados não estiver no dicionário, ou se o dicionário tiver um campo que não existe mais.** O formato do dicionário está no começo dele, em `about`.

| Arquivo | Campos |
|---|---|
| `meetings` (.json, .csv) | meeting, date, document, decision (hold, cut, raise), selic_rate, url_pt, url_en, text_en_status (available, pending), sentences, votes_for, votes_against |
| `votes` (.json, .csv) | meeting, member, name_as_published, role (chair, member), vote (with_decision, other), selic_change_pp (variação proposta, em pontos percentuais) |
| `sentences` (.json, .csv) | id, meeting, date, paragraph, sentence, unit, text_pt, text_en |
| `context` (.json, .csv) | meeting, indicator (unemployment_3m, ipca_12m), value, unit, reference_period, published_on, source_url, value_source_url. Fonte dos dois: IBGE. `source_url` é a divulgação do IBGE, que dá `published_on`; `value_source_url` é de onde veio o número: no IPCA, a tabela 1737 (acumulado em 12 meses) pela API de agregados do IBGE; no desemprego, a própria divulgação, com o número publicado na época |
| `terms/index.json` | slug, name_pt, name_en, related, file |
| `terms/<slug>.json` | related, timeline_pt, timeline_en, changed_only_in_translation, changed_only_in_original |
| `terms/<slug>.csv` | meeting, date, selic_rate, state_pt, wordings_pt, state_en, wordings_en, sentence_ids, url_pt, url_en (formulações de uma reunião separadas por " \| ") |
| `changes/<n>.json` | meeting, date, previous_meeting, previous_date, language (pt), similarity, threshold, restructured, counts (sentences, previous_sentences, same, changed, new, removed), pairs (status, sentence_id, part, previous_sentence_id, previous_part, similarity, text_en_changed) |
| `meta.json` | versão da base (`version`, a mesma de `CITATION.cff`; o caminho `/v1/` é o do formato e não a acompanha), `status` (`stable`), `doi` (o DOI geral no Zenodo, que aponta para a versão mais recente), data de geração, cobertura, reuniões aguardando tradução (awaiting_translation), licença |
| `reviewed` (.json, .csv) | term, meeting, status (approved, rejected) |
| `glossary` (.json, .csv) | term_pt, term_en, slug (verbete, ou vazio), search_pt, search_en, definition_pt, definition_en, source_title, source_url, example_sentence (`glossary.csv`: cópia de `design/glossary.csv` com `term_en`, o termo na tradução oficial do Banco Central, a busca que acha o termo que não é verbete e, quando a mais recente não serve, a frase do exemplo). Sem fonte, o build avisa |
| `notes` (.json, .csv) | slug, from, to, note_pt, note_en: notas nossas sobre um verbete num intervalo de reuniões (`notes.csv`). Aparecem no verbete; a linha do tempo não muda |
| `annexes` (.json, .csv) | id, meeting, date, type (table, note, translation_note, other), order (só no JSON), caption_pt, caption_en, text_pt, text_en, rows_pt, rows_en (só no JSON). O que vem depois dos votantes: tabela, notas, aviso de tradução e, em 200 e 223, aviso da ata e contato da assessoria. Fica fora da busca, das linhas do tempo e da contagem de frases. No CSV, a tabela vem em `text_*`, uma linha por linha, células separadas por " \| " |
| `projections` (.json, .csv) | meeting, date, source, scenario_text, scenario_code, kind, indicator_text, indicator_code, horizon_text, horizon_code, horizon_point, relevant_horizon, value, unit, qualifier, inferred_from, excerpt, excerpt_en, sentence_id, url, source_url. Projeções de inflação do Copom e premissas numéricas dos cenários, uma por linha, como publicadas. `source`: table, text, note. `kind`: projection, assumption. `horizon_point`: start, from, end, só quando o texto diz. Os campos `_text`, `qualifier` e `excerpt` trazem as palavras do comunicado em português |

Estados da linha do tempo: series_start, not_yet, entered, returned, same, changed, left, absent e, só em inglês, pending_translation.
**Inglês atrasado.** O Banco Central publica a tradução depois do original. Enquanto ela não sai, a reunião entra só em português: `text_en_status` vale `pending`, `url_en` e `text_en` ficam vazios (null), e a linha do tempo em inglês marca `pending_translation`, que não conta como ausência nem quebra a sequência. **Enquanto `text_en_status` for `pending`, os identificadores de frase dessa reunião são provisórios**, em `sentences`, `changes` e `terms`. Eles seguem só a divisão do português. Quando o inglês chega, podem mudar, se as duas versões dividirem as frases de modo diferente (`unit: paragraph`) ou se o par entrar em `alignment.csv`. Não guarde nem cite um identificador dessa reunião antes da tradução. Os identificadores das reuniões com `available` são fixos.
`changes/<n>.json` compara cada comunicado com o anterior, frase a frase (`compare` em `timeline.js`). Há uma só classificação, a do português, que vale também para a página em inglês. Essa página mostra o texto em inglês das mesmas frases. `text_en_changed` diz se o inglês dessas frases também mudou: em parágrafo inteiro, compara o parágrafo inglês inteiro; null quando não dá para saber. Mudança só no inglês não é contada. Em português, as frases são divididas só pelo português: um parágrafo que fica inteiro em `sentences.json` para alinhar os idiomas (`unit: paragraph`) é comparado frase a frase, cada uma identificada por `sentence_id` e `part` (1, 2…; null quando a frase é a entrada inteira). Por isso `counts.sentences` pode ser maior que o número de frases da reunião em `sentences.json`. `status` vale `same` (igual: o comunicado anterior tem o mesmo texto, em qualquer posição), `changed` (mudou: pareada com a frase anterior mais parecida, se a semelhança for de pelo menos `threshold`), `new` (nova: sem par) ou `removed` (retirada: frase anterior sem par, com `sentence_id` null). `similarity` é o coeficiente de Dice sobre as palavras, sem acento nem maiúscula: 1 nas iguais, null nas novas e retiradas. `restructured` é verdadeiro quando mais da metade das frases do comunicado é nova (`new > sentences / 2`) ou quando mais da metade das frases do anterior foi retirada (`removed > previous_sentences / 2`). As duas não se somam; a página da reunião então não mostra o antes e depois frase a frase. Na primeira reunião, `restructured` e `counts` são null e `pairs` é vazia; `text_en_changed` é null enquanto falta a tradução.
`unit` vale `paragraph` quando as duas versões dividem as frases de modo diferente e o parágrafo fica inteiro.
Em inglês, uma ocorrência só conta se a frase alinhada em português também tiver o termo.
`changed_only_in_translation` e `changed_only_in_original` trazem só as mudanças em um idioma revisadas à mão e aprovadas em `reviewed.csv`.

## Publicar

A pasta `site/` é estática e já vai pronta no repositório. Cada push na `main` a publica no Worker `macrolexicon`, do Cloudflare, configurado em `wrangler.jsonc`. São arquivos estáticos, mais um script que responde só em `/mcp`, o servidor MCP (`worker/`, ver `docs/mcp.md`). O Cloudflare instala as dependências de `package.json` antes do deploy; os geradores usam só o Node. O domínio principal é `macrolexicon.org` (Porkbun); `macrolexicon.com.br` (Registro.br) apenas redireciona para ele.
O CORS (`Access-Control-Allow-Origin: *`), que deixa outros sites lerem a API pelo navegador, e o cache estão em `site/_headers`. Histórico da hospedagem e como voltar uma versão: `docs/migracao-workers.md`.

## Atualizar

Na noite da decisão, nesta ordem: `python collect.py --from 200`, `python indicators.py`, `node build.mjs`.

1. `python collect.py --from 200` busca os comunicados que faltam. Se o inglês ainda não saiu, grava só o português e avisa com `CONFERIR`. A próxima execução busca o inglês. O português vem da [API aberta do Banco Central](https://dadosabertos.bcb.gov.br/dataset/atas-comunicados-copom) e o inglês, das páginas públicas. O original recebido fica em `raw/`, com data e SHA-256 em `raw/manifest.csv`.
   O coletor também refaz `votes.csv` (de `raw/pt`) e `annexes.json` (tabelas e notas de `raw/`, nos dois idiomas). `python collect.py --votes` faz só isso, sem rede. Trecho depois dos votantes sem tipo conhecido também vira `CONFERIR`. Frase de votação em formato desconhecido, presidente ausente ou repetido e duas formas do mesmo nome viram `CONFERIR`; a forma única de cada nome fica em `NOMES`, no `collect.py`.
   O coletor avisa se um texto já salvo em `texts/` for diferente do original. `python collect.py --reextract` refaz `texts/` a partir de `raw/`, sem rede, e lista o que mudou.
2. `python indicators.py` reescreve `context.csv` com o IPCA em 12 meses e o desemprego conhecidos em cada reunião de `meetings.csv`. Por isso roda depois do coletor. Antes da reunião, `python indicators.py --next AAAA-MM-DD` mostra o que ela vai receber, sem gravar.
   Vale a última divulgação com data até o dia da reunião, inclusive. A data e o link vêm da API de notícias do IBGE (`servicodados.ibge.gov.br/api/v3/noticias/`, releases), reconhecidos pelo título, porque o filtro por produto não funciona. Ficam de fora o IPCA-15, o IPCA-E, a PNAD trimestral por UF, a anual e a PNAD COVID19. Cada mês de referência deve aparecer uma vez, sem buraco.
   O IPCA vem da tabela 1737 (variável 2265), pela API de agregados. Quando o título ou a introdução da divulgação traz o acumulado em 12 meses (em dezembro, o acumulado no ano), o número é comparado com o da tabela. Se algum não bater, o comando para sem gravar.
   O desemprego vem só do título e da introdução da divulgação original, com o número publicado na época. Não use a série atual: a PNAD Contínua foi recalculada desde 2012 em julho de 2025. `--check` lista as diferenças para a tabela 6381 de hoje (em 20/12/2026, 43 das 84 reuniões, todas até a 243).
   O que faltar ou deixar dúvida não entra em `context.csv` (a página mostra "sem dado") e sai como `CONFERIR`. As páginas da Agência de Notícias do IBGE não são abertas. As respostas das APIs ficam em `raw/ibge/`, com data e SHA-256 em `raw/ibge/manifest.csv`. `--offline` refaz `context.csv` só a partir delas.
3. `node build.mjs` gera os arquivos de `site/v1/` e as páginas HTML. Ele recusa indicador publicado depois da reunião e para se o número de parágrafos não bater entre os idiomas. Quando uma versão divide em dois um parágrafo que a outra mantém junto, registre o par em `alignment.csv` (meeting, pt, en).
4. `node build.mjs -v` lista as formulações e as mudanças em um só idioma ainda pendentes. Revise cada uma contra o original e registre em `reviewed.csv` (term, meeting, status). As pendentes ficam ocultas na página e na API.

5. `node tools/projections-audit.mjs` confere as projeções do Copom, extraídas por `projections.mjs`, contra o inglês, e refaz a página local de auditoria (`tools/audit/projections.html`). O `build.mjs` só avisa, com `CHECK PROJECTION`, quando um número não cabe em nenhuma regra ou falta um código em `data/projections-codes.json`. As regras estão em `docs/auditorias/projecoes-regras.md`.

Em `tools/` há análises de apoio para escolher verbetes: `term-candidates.mjs`, `vanished-expressions.mjs` e `expression-runs.mjs`. Elas leem `site/v1/`.

Duas conferências, para uma reunião ou para todas. As duas terminam com código 1 se acharem problema e com código 2 se a reunião não existir:

    node tools/check-decimals.mjs [reunião]                  # números com decimal, português contra inglês
    .venv/bin/python tools/check-raw-coverage.py [reunião]   # texto de raw/ que não chegou a texts/

- `check-decimals.mjs` compara os números com decimal de cada frase alinhada ("6,25" e "6.25") em `site/v1/sentences.json`. Só aceita a diferença se o identificador da frase estiver em `docs/translation-differences.md`. Para aceitar uma diferença nova, registre-a ali.
- `check-raw-coverage.py` exige que cada parágrafo de `texts/` esteja no original, na mesma ordem, e que o original não tenha outro texto antes dos votantes, salvo o cabeçalho em inglês de 200 a 205, pontuação, tabelas e notas iniciadas por `*`. Depois dos parágrafos de votos, tudo deve estar em `annexes.json` (títulos, células e textos, na mesma ordem): sobrou letra ou algarismo, é erro. Na página em inglês, só conta o contêiner do texto, sem a barra lateral. Usa o Python de `.venv/`, porque importa `collect.py`. Lê `annexes.json`: rode `collect.py --votes` antes, se `raw/` mudou.

Outra conferência cobre os links internos do site gerado, com âncoras, e os do `llms.txt`. Rode depois do gerador; termina com código 1 se houver link quebrado. Não abre links externos nem confere as páginas 404:

    node tools/check-links.mjs

O servidor MCP tem testes contra os dados gerados (na primeira vez, `npm ci`). Eles não têm números escritos à mão, por isso uma reunião nova não os quebra:

    npm test

Imagens tiradas do site gerado: a de compartilhamento (`site/assets/share-pt.png` e `share-en.png`, 1200 × 630, com as faixas reais do mapa, a partir de `site/share/`) e os ícones (`site/favicon.ico` e `site/assets/apple-touch-icon.png`, a partir de `site/favicon.svg`). Rode depois do gerador, quando o mapa mudar:

    .venv/bin/python tools/share-image.py

## Como citar

Garcia, R. B. (2026). Macrolexicon: a linguagem da política monetária, frase por frase [Conjunto de dados]. Zenodo. https://doi.org/10.5281/zenodo.25508467

*Garcia, R. B. (2026). Macrolexicon: the language of Brazil’s monetary policy, sentence by sentence [Data set]. Zenodo. https://doi.org/10.5281/zenodo.25508467*

Este DOI aponta sempre para a versão mais recente. Para citar a versão exata que você usou, veja a [lista de versões no Zenodo](https://doi.org/10.5281/zenodo.25508467).

Os metadados estão em `CITATION.cff` e `.zenodo.json`. A versão e o DOI geral ficam em `RELEASE`, no `build.mjs`, e vão para `meta.json`, para o "Como citar" das páginas e para o JSON-LD da página de dados. O build para se as três versões, ou o DOI de `CITATION.cff`, não forem iguais. O `.zenodo.json` não leva DOI: o Zenodo cria um a cada versão. As mudanças de cada versão estão em `CHANGELOG.md`.

## Reuso e licença

- O Banco Central permite reproduzir o conteúdo do site no todo ou em parte, com integridade preservada e fonte citada ([termos](https://www.bcb.gov.br/acessoinformacao/politicaprivacidade)). Não use a logomarca.
- Dados em ODbL 1.0, a mesma licença da API do Banco Central (`LICENSE-DATA.md`). Código em MIT (`LICENSE`).

## Estado e verificações

- `collect.py` rodou contra o site do BC em 19/12/2026. Estado, decisões e o que falta verificar: `docs/status.md`.
- Confira uma amostra dos textos em inglês contra o site do BC (até agora, só 214, 230 e 231).
