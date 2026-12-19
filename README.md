# Macrolexicon

Linha do tempo das expressões usadas nos comunicados do Copom, em português e inglês, com dados abertos em `site/v1/`.
*Timeline of the expressions used in Copom statements, in Portuguese and English, with open data in `site/v1/`.*

## Ver no computador

    python3 -m http.server -d site

Abra http://localhost:8000. Cada verbete tem endereço próprio, como `#pt/hiato-do-produto` e `#en/output-gap`.

## API

Arquivos estáticos, com campos em inglês. Os textos vêm em `text_pt` e `text_en`.

| Arquivo | Campos |
|---|---|
| `meetings` (.json, .csv) | meeting, date, document, decision (hold, cut, raise), selic_rate, url_pt, url_en, sentences |
| `sentences` (.json, .csv) | id, meeting, date, paragraph, sentence, unit, text_pt, text_en |
| `context` (.json, .csv) | meeting, indicator (unemployment_3m, ipca_12m), value, unit, reference_period, published_on, source_url |
| `terms/index.json` | slug, name_pt, name_en, related, file |
| `terms/<slug>.json` | related, timeline_pt, timeline_en, changed_only_in_translation, changed_only_in_original |
| `reviewed` (.json, .csv) | term, meeting, status (approved, rejected) |

Estados da linha do tempo: series_start, not_yet, entered, returned, same, changed, left, absent.
`unit` vale `paragraph` quando as duas versões dividem as frases de modo diferente e o parágrafo fica inteiro.
Em inglês, uma ocorrência só conta se a frase alinhada em português também tiver o termo.
`changed_only_in_translation` e `changed_only_in_original` trazem só as mudanças em um idioma revisadas à mão e aprovadas em `reviewed.csv`.

## Publicar

A pasta `site/` é estática. Envie-a para Vercel, Cloudflare Pages ou GitHub Pages, sem etapa de build. O domínio principal é `macrolexicon.org` (Porkbun); `macrolexicon.com.br` (Registro.br) apenas redireciona para ele.
No lançamento, retire de `site/index.html` o aviso de que o endereço ainda não está no ar.
Para que outros sites leiam a API pelo navegador, libere CORS (`Access-Control-Allow-Origin: *`) em `/v1/`.

## Atualizar

1. `python collect.py --from 200` busca os comunicados que faltam. O português vem da [API aberta do Banco Central](https://dadosabertos.bcb.gov.br/dataset/atas-comunicados-copom) e o inglês, das páginas públicas. O original recebido fica em `raw/`, com data e SHA-256 em `raw/manifest.csv`.
   O coletor avisa se um texto já salvo em `texts/` for diferente do original. `python collect.py --reextract` refaz `texts/` a partir de `raw/`, sem rede, e lista o que mudou.
2. Acrescente os indicadores da reunião em `context.csv`, com o valor e a data da divulgação original do IBGE. Não use a série atual: a PNAD Contínua foi recalculada desde 2012 em julho de 2025.
3. `node build.mjs` gera os arquivos de `site/v1/`. Ele recusa indicador publicado depois da reunião e para se o número de parágrafos não bater entre os idiomas. Quando uma versão divide em dois um parágrafo que a outra mantém junto, registre o par em `alignment.csv` (meeting, pt, en).
4. `node build.mjs -v` lista as formulações e as mudanças em um só idioma ainda pendentes. Revise cada uma contra o original e registre em `reviewed.csv` (term, meeting, status). As pendentes ficam ocultas na página e na API.

Em `tools/` há análises de apoio para escolher verbetes: `term-candidates.mjs`, `vanished-expressions.mjs` e `expression-runs.mjs`. Elas leem `site/v1/`.

Duas conferências, para uma reunião ou para todas. As duas terminam com código 1 se acharem problema e com código 2 se a reunião não existir:

    node tools/check-decimals.mjs [reunião]                  # números com decimal, português contra inglês
    .venv/bin/python tools/check-raw-coverage.py [reunião]   # texto de raw/ que não chegou a texts/

- `check-decimals.mjs` compara os números com decimal de cada frase alinhada ("6,25" e "6.25") em `site/v1/sentences.json`. Só aceita a diferença se o identificador da frase estiver em `docs/translation-differences.md`. Para aceitar uma diferença nova, registre-a ali.
- `check-raw-coverage.py` exige que cada parágrafo de `texts/` esteja no original, na mesma ordem, e que o original não tenha outro texto. As exceções são o cabeçalho em inglês de 200 a 205, pontuação, tabelas, notas iniciadas por `*` e tudo o que vem depois da lista de votantes. Um parágrafo do corpo que viesse depois dos votantes passaria sem aviso. Usa o Python de `.venv/`, porque importa `collect.py`.

Ao incluir anos anteriores, ajuste na página os textos que citam 2026 e mostre o ano no eixo.

## Reuso e licença

- O Banco Central permite reproduzir o conteúdo do site no todo ou em parte, com integridade preservada e fonte citada ([termos](https://www.bcb.gov.br/acessoinformacao/politicaprivacidade)). Não use a logomarca.
- Dados em ODbL 1.0, a mesma licença da API do Banco Central (`LICENSE-DATA.md`). Código em MIT (`LICENSE`).

## Antes de divulgar

- `collect.py` rodou contra o site do BC em 19/12/2026. Estado, decisões e o que falta verificar: `docs/status.md`.
- Confira uma amostra dos textos em inglês contra o site do BC (até agora, só 214, 230 e 231).
