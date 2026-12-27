# Servidor MCP

Permite que assistentes de IA consultem o Macrolexicon. Endereço: `https://macrolexicon.org/mcp`. Só leitura, sem autenticação, sem sessão e sem banco de dados. Para o público, está descrito em `/dados/documentacao/#servidor-mcp` e `/en/data/documentation/#mcp-server`.

## Arquitetura

    pedido em /mcp ──> worker/index.mjs ──> SDK do MCP ──> worker/server.mjs ──> worker/tools.mjs ──> /v1/*.json (binding ASSETS)
                                                                                      ├──> worker/mcp-index.json (vai junto com o Worker)
                                                                                      └──> worker/search-pt.json e search-en.json (idem, só na primeira busca)
    qualquer outro endereço ──> arquivos de site/, sem passar pelo script

| Arquivo | O que faz |
|---|---|
| `wrangler.jsonc` | `run_worker_first: ["/mcp"]`: o script só é chamado nesse endereço. Páginas, `/v1/`, redirecionamentos e 404 saem direto dos assets, com o `_headers`. |
| `worker/index.mjs` | Entrada do Worker: cabeçalhos, origem, tamanho do pedido. |
| `worker/server.mjs` | Nomes, descrições e parâmetros das ferramentas. |
| `worker/tools.mjs` | O que cada ferramenta devolve. |
| `mcp.mjs` | Chamado pelo `build.mjs`: gera `worker/mcp-index.json`, `search-pt.json` e `search-en.json`. |
| `worker/*.test.mjs` | Testes (`npm test`). |

**SDK.** É o oficial, `@modelcontextprotocol/server` 2.6.0. O `createMcpHandler` dele já é uma função `Request` → `Response`, que funciona direto no Worker, e atende sem sessão a especificação atual (2026-07-28) e os clientes de 2025, que começam por `initialize`. O pacote do Cloudflare (`agents`) embrulha esse mesmo SDK, exige uma versão exata dele e traz muitas dependências que não usaríamos.

**Dados.** Textos, datas, formulações e definições são lidos de `/v1/` pelo binding, sem pedido de rede ao domínio. O índice tem só o que custaria caro calcular a cada pedido: as frases normalizadas para a busca, as contagens, em que reuniões cada verbete está, os endereços das páginas os textos dos votos e a posição dos registros de cada reunião em `sentences.json`, `votes.json` e `projections.json`. As frases da busca ficam num arquivo por idioma, carregado só na primeira chamada a `search`. As contagens saem das mesmas funções que geram as páginas (`info` e `followPt`, em `pages.mjs`).

**Busca.** Usa `regex`, `excerpt` e `variantOf`, de `site/timeline.js`, o mesmo motor que o `site/assets/search.js` usa no navegador. Não há uma segunda versão da regra. Os testes comparam o resultado com o da página, palavra por palavra de uma lista.

**Procedência.** Toda resposta termina com `provenance`: versão dos dados, última reunião incluída e data de geração, lidas de `/v1/meta.json` (o build copia a versão do `CITATION.cff`). As descrições pedem que o assistente cite a página devolvida em `url`.

**Sem interpretação.** As descrições dizem o que é contado. Nenhuma ferramenta resume, classifica ou explica o texto. O que o assistente escreve depois não passa por aqui.

## Ferramentas

Todas aceitam `lang` (`pt`, o padrão, ou `en`) e devolvem o mesmo JSON em `structuredContent` e em texto.

| Ferramenta | Parâmetros | Observações |
|---|---|---|
| `list_meetings` | | IPCA e desemprego conhecidos no dia, com a data de divulgação e a ressalva da página. `sentence_changes` traz as contagens de `/v1/changes/`. Vazio na primeira reunião e, em inglês, enquanto falta a tradução. |
| `get_meeting` | `number` | `votes` agrupa os membros por proposta, a da decisão primeiro. `indicators` traz IPCA e desemprego com a ressalva da página. `projections` traz as linhas de `/v1/projections` da reunião. Tabelas e notas só aparecem aí, não em `sentences`. Sem a tradução oficial, `lang: en` devolve o português, com aviso e `text_language: pt`. |
| `search` | `query` (2 a 100 letras), `from`, `to`, `page` | `statements` de `of` comunicados, e `meetings` lista todos. Trechos diferentes, do mais recente ao mais antigo, 20 por página; `next_page` traz a próxima. `from` e `to` limitam a contagem e os trechos, mas `in_latest_statement` e `absent_since` valem sempre para a base inteira. `entry` traz o aviso do verbete que reúne variações, com o texto do site. |
| `list_terms` | | `since` ou `left_in` diz a situação hoje; `statements_in_a_row` é a sequência até o comunicado mais recente, ou até a saída. |
| `get_term` | `slug` | Aceita `output-gap` e `hiato-do-produto`. `timeline` traz os períodos da página do verbete; `meetings`, todas as reuniões em que ele está. |
| `get_glossary` | | As definições são do Macrolexicon, não do Banco Central. |
| `get_projections` | `indicator_code`, `scenario_code`, `horizon_code`, `horizon_point`, `from`, `to`, `page` | Linhas de `/v1/projections`, sem cálculo, 50 por página. Os filtros são os códigos dos dados; um valor desconhecido devolve a lista deles. As palavras do comunicado ficam em português; com `lang: en`, `excerpt_en` acompanha o trecho original, inclusive no `get_meeting`. |

Em inglês, a presença de um verbete segue o português, como nas páginas. Quando a tradução oficial usa outras palavras, o período vem sem formulação e com um aviso.

### Campos vazios e erros

- **Campo opcional vazio:** texto vazio, só com espaços ou `null` vale como campo não informado, também em `from`, `to`, `page` e `lang`. O Inspector manda `""` no que a pessoa deixa em branco, e alguns assistentes fazem o mesmo. A limpeza acontece em `worker/server.mjs`, antes da validação, e não muda os parâmetros que os clientes veem em `tools/list`.
- **Campo obrigatório vazio** (`query`, `number`, `slug`): é recusado, com uma mensagem que diz o que informar.
- **Número ou texto:** `horizon_code` aceita o ano como número (`2027` ou `"2027"`), e `number`, `from`, `to` e `page` aceitam um inteiro como texto (`214` ou `"214"`, com ou sem espaços em volta). Qualquer outra coisa é recusada, como `2027.5` em `horizon_code` ou `"214a"` e `"2,5"` em `from`. O `tools/list` continua declarando só o tipo principal.
- **Cuidado com o Inspector em linha de comando:** ele troca por `null` um número que não entende. `--tool-arg from=214a` chega ao servidor como `from: null`, que vale como campo vazio, e a resposta vem sem esse filtro. O campo `filters` da resposta de `get_projections`, ou `from` e `to` na de `search`, mostra o que foi aplicado.
- **Idioma das mensagens:** as do servidor saem no `lang` pedido, com os valores aceitos, que vêm dos dados: reunião inexistente, verbete ou código desconhecido, `from` maior que `to`, intervalo sem reunião, página além da última, campo obrigatório vazio e valor de tipo errado nesses campos. Se o próprio `lang` for inválido, a resposta sai em inglês.
- **Só em inglês:** os erros de validação do SDK (tipo errado nos outros campos, `query` com uma letra só, `page` menor que 1 ou maior que 1.000), que começam por `Input validation error`, e as descrições das ferramentas.
- **Página além da última** é erro. A primeira sempre existe, mesmo sem resultado.

## Limites

- **Plano gratuito do Workers:** 100 mil pedidos ao script por dia e 10 ms de CPU por pedido. Só `/mcp` conta. Se o limite diário acabar, só o MCP para; o site continua, porque os arquivos estáticos não contam. Fontes: [cobrança](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) e [limites](https://developers.cloudflare.com/workers/platform/limits/).
- **CPU:** medido no Node, neste computador (mediana de 9 processos novos, em ms). **O primeiro pedido depois que o Worker inicia passa de 10 ms**, em todas as ferramentas: só o `ping`, que não lê dado nenhum, gasta uns 10, quase tudo para iniciar o SDK. Os pedidos seguintes ficam em 1 a 2 ms.

  | | Primeiro pedido, antes | Primeiro, com o índice à parte | Seguintes, antes | Seguintes, com o índice à parte |
  |---|---|---|---|---|
  | `ping` | 10,7 | 10,5 | 0,7 | 0,6 |
  | `list_meetings` | 14,1 | 14,0 | 1,5 | 1,5 |
  | `get_meeting` | 16,5 | 16,9 | 1,1 | 1,0 |
  | `search` | 16,3 | 18,1 | 1,6 | 1,6 |
  | `list_terms` | 13,4 | 13,0 | 0,9 | 0,8 |
  | `get_term` | 13,9 | 13,5 | 1,0 | 0,9 |
  | `get_glossary` | 13,5 | 13,1 | 1,0 | 1,0 |
  | `get_projections` | 16,2 | 15,6 | 2,2 | 2,1 |

  As duas colunas usam as mesmas ferramentas; a diferença é só o índice da busca, que saiu do início do Worker e foi para a primeira `search`. O início cai de uns 56 para 53 ms (o Cloudflare o conta à parte, com limite de 1 segundo), e a primeira busca gasta uns 2 ms a mais. O Cloudflare diz tolerar excessos de vez em quando e só corta quando eles são constantes, mas o valor real só aparece no painel (**Metrics > CPU time**) depois do deploy. Se houver erro 1102, este é o motivo.
- **Sem limite por visitante.** O servidor é público. Se houver abuso, crie uma regra de *rate limiting* para `/mcp` no painel.
- **Tamanho das respostas:** `list_meetings` é a maior, com cerca de 80 kB (o JSON vai duas vezes). O pedido pode ter até 64 kB.
- **Qualquer site pode chamar** (`Access-Control-Allow-Origin: *`), como em `/v1/`. Uma origem inválida (`null` ou que não seja http) recebe 403, como pede a especificação.
- **Sem avisos de mudança:** o servidor não mantém conexão aberta. GET e DELETE em `/mcp` respondem 405, inclusive no navegador.
- **Não há ferramenta** para o texto das tabelas e notas dos comunicados (`annexes`) nem para as notas do Macrolexicon nos verbetes (`notes`). Estão em `/v1/` e nas páginas.

## Como testar

Na primeira vez, `npm ci`. Depois:

    node build.mjs              # gera site/ e os índices de worker/
    npm test                    # ferramentas contra os dados e as páginas, e o protocolo com o cliente oficial
    npx wrangler dev            # http://localhost:8787, com /mcp

Com o servidor local no ar, em outro terminal, o MCP Inspector no navegador:

    npx @modelcontextprotocol/inspector

Escolha o transporte **Streamable HTTP**, o endereço `http://localhost:8787/mcp` e **Connect**. Em **Tools**, liste e chame as ferramentas. Pela linha de comando:

    I="npx @modelcontextprotocol/inspector --cli http://localhost:8787/mcp"
    $I --method tools/list

**Depois de uma reunião nova**, o build refaz o índice sozinho, e os três arquivos (`mcp-index.json`, `search-pt.json` e `search-en.json`) entram no mesmo commit de `site/`. Os testes comparam as respostas com `/v1/` e com as páginas, sem números escritos à mão.

## Exemplos

Registrados em 26/12/2026 com o Inspector 2.20.0 contra o `wrangler dev` 4.177.0. Cada lista foi cortada no primeiro item.

### search

    $I --method tools/call --tool-name search --tool-arg "query=cenário externo" --tool-arg from=210 --tool-arg to=260

```json
{
 "language": "pt",
 "query": "cenário externo",
 "from": 210,
 "to": 260,
 "statements": 36,
 "of": 51,
 "first": {
  "meeting": 210,
  "date": "2017-10-25",
  "url": "https://macrolexicon.org/reuniao/210/"
 },
 "last": {
  "meeting": 245,
  "date": "2022-03-16",
  "url": "https://macrolexicon.org/reuniao/245/"
 },
 "in_latest_statement": false,
 "absent_since": {
  "meeting": 270,
  "date": "2025-05-07",
  "url": "https://macrolexicon.org/reuniao/270/"
 },
 "entry": {
  "slug": "global-environment",
  "name": "ambiente externo",
  "url": "https://macrolexicon.org/verbete/ambiente-externo/",
  "statements": 84,
  "of": 84,
  "notice": "Contagem da expressão exata. O verbete ambiente externo reúne variações e está em todos os 84 comunicados."
 },
 "meetings": [
  {
   "meeting": 210,
   "date": "2017-10-25"
  },
  "… mais 35"
 ],
 "page": 1,
 "passages": [
  {
   "text": "No cenário externo, o ambiente se deteriorou substancialmente.",
   "match": "cenário externo",
   "sentence_id": "st245-p03-s01",
   "meeting": 245,
   "date": "2022-03-16",
   "url": "https://macrolexicon.org/reuniao/245/#st245-p03-s01"
  },
  "… mais 19"
 ],
 "more_passages": true,
 "next_page": 2,
 "url": "https://macrolexicon.org/busca/?q=cen%C3%A1rio%20externo",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### get_meeting

    $I --method tools/call --tool-name get_meeting --tool-arg number=283

```json
{
 "language": "pt",
 "meeting": 283,
 "date": "2026-12-09",
 "decision": "hold",
 "selic_rate": 13.75,
 "votes_for": 7,
 "votes_against": 0,
 "sentence_changes": {
  "previous_meeting": 282,
  "sentences": 18,
  "same": 12,
  "changed": 6,
  "new": 0,
  "removed": 0
 },
 "text_language": "pt",
 "entered": [],
 "returned": [],
 "left": [
  {
   "slug": "output-gap",
   "name": "hiato do produto",
   "url": "https://macrolexicon.org/verbete/hiato-do-produto/"
  }
 ],
 "votes": [
  {
   "with_decision": true,
   "proposal": "Manter",
   "selic_change_pp": 0,
   "members": [
    {
     "name": "Gabriel Muricca Galípolo",
     "role": "chair"
    },
    "… mais 6"
   ]
  }
 ],
 "indicators": {
  "notice": "Indicadores já publicados no dia da reunião. Estar lado a lado não significa que um causou o outro.",
  "ipca_12m": {
   "value": 4.63,
   "unit": "percent",
   "reference_period": "2026-10",
   "published_on": "2026-11-12",
   "source": "IBGE",
   "source_url": "https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/48568-ipca-fica-em-0-14-em-outubro.html"
  },
  "unemployment_3m": {
   "value": 5.1,
   "unit": "percent",
   "reference_period": "2026-10",
   "published_on": "2026-11-27",
   "source": "IBGE",
   "source_url": "https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/48778-pnad-continua-taxa-de-desocupacao-e-de-5-1-e-taxa-de-subutilizacao-e-de-12-7-no-trimestre-encerrado-em-outubro.html"
  }
 },
 "projections": {
  "notice": "Projeções do Copom e premissas dos cenários, como publicadas no comunicado em português, sem cálculo. O mesmo nome de cenário pode ter premissas diferentes em reuniões diferentes. As expectativas de inflação da pesquisa Focus não estão aqui.",
  "count": 12,
  "rows": [
   {
    "source": "text",
    "scenario_text": "cenário de referência",
    "scenario_code": "referencia",
    "kind": "projection",
    "indicator_text": "inflação",
    "indicator_code": "ipca",
    "horizon_text": "segundo trimestre de 2028",
    "horizon_code": "2028Q2",
    "horizon_point": null,
    "relevant_horizon": true,
    "value": 3.6,
    "unit": "%",
    "qualifier": null,
    "inferred_from": null,
    "excerpt": "segundo trimestre de 2028, atual horizonte relevante de política monetária, elevou-se para 3,6%",
    "sentence_id": "st283-p03-s02",
    "url": "https://macrolexicon.org/reuniao/283/#st283-p03-s02"
   },
   "… mais 11"
  ]
 },
 "sentences": [
  {
   "id": "st283-p01-s01",
   "paragraph": 1,
   "unit": "sentence",
   "text": "O ambiente externo mantem-se adverso, em função do prolongamento dos conflitos armados no Oriente Médio, com impactos altistas sobre o preço do petróleo e derivados, e da política monetária mais restritiva nas economias avançadas."
  },
  "… mais 17"
 ],
 "url": "https://macrolexicon.org/reuniao/283/",
 "source": "Banco Central do Brasil",
 "source_url": "https://www.bcb.gov.br/controleinflacao/comunicadoscopom/21352",
 "source_url_pt": "https://www.bcb.gov.br/controleinflacao/comunicadoscopom/21352",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### get_projections

    $I --method tools/call --tool-name get_projections --tool-arg indicator_code=administrados --tool-arg horizon_code=2027

```json
{
 "language": "pt",
 "notice": "Projeções do Copom e premissas dos cenários, como publicadas no comunicado em português, sem cálculo. O mesmo nome de cenário pode ter premissas diferentes em reuniões diferentes. As expectativas de inflação da pesquisa Focus não estão aqui.",
 "filters": {
  "indicator_code": "administrados",
  "scenario_code": null,
  "horizon_code": "2027",
  "horizon_point": null,
  "from": null,
  "to": null
 },
 "count": 4,
 "page": 1,
 "next_page": null,
 "rows": [
  {
   "meeting": 280,
   "date": "2026-08-05",
   "source": "table",
   "scenario_text": "cenário de referência",
   "scenario_code": "referencia",
   "kind": "projection",
   "indicator_text": "IPCA administrados",
   "indicator_code": "administrados",
   "horizon_text": "2027",
   "horizon_code": "2027",
   "horizon_point": null,
   "relevant_horizon": null,
   "value": 3.5,
   "unit": "%",
   "qualifier": null,
   "inferred_from": null,
   "excerpt": "3,5",
   "sentence_id": null,
   "url": "https://macrolexicon.org/reuniao/280/#an280-table-1",
   "source_url": "https://www.bcb.gov.br/controleinflacao/comunicadoscopom/21215"
  },
  "… mais 3"
 ],
 "url": "https://macrolexicon.org/dados/documentacao/#projecoes-do-copom",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### get_term

    $I --method tools/call --tool-name get_term --tool-arg slug=hiato-do-produto

```json
{
 "language": "pt",
 "slug": "output-gap",
 "name": "hiato do produto",
 "name_pt": "hiato do produto",
 "name_en": "output gap",
 "statements": 32,
 "of": 84,
 "in_latest_statement": false,
 "since": null,
 "left_in": {
  "meeting": 283,
  "date": "2026-12-09",
  "url": "https://macrolexicon.org/reuniao/283/"
 },
 "statements_in_a_row": 28,
 "meetings": [
  249,
  "… mais 31"
 ],
 "timeline": [
  {
   "type": "not_yet",
   "first_meeting": 200,
   "first_date": "2016-07-20",
   "last_meeting": 248,
   "last_date": "2022-08-03",
   "statements": 49
  },
  "… mais 12"
 ],
 "related": [
  {
   "slug": "slack",
   "name": "ociosidade",
   "url": "https://macrolexicon.org/verbete/ociosidade/"
  }
 ],
 "url": "https://macrolexicon.org/verbete/hiato-do-produto/",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### list_meetings

    $I --method tools/call --tool-name list_meetings --tool-arg lang=en

```json
{
 "language": "en",
 "count": 84,
 "indicators_notice": "Indicators already published on the day of the meeting. Appearing side by side does not mean one caused the other.",
 "indicators_unit": "percent",
 "meetings": [
  {
   "meeting": 200,
   "date": "2016-07-20",
   "decision": "hold",
   "selic_rate": 14.25,
   "votes_for": 9,
   "votes_against": 0,
   "sentence_changes": null,
   "ipca_12m": {
    "value": 8.84,
    "reference_period": "2016-06",
    "published_on": "2016-07-08"
   },
   "unemployment_3m": {
    "value": 11.2,
    "reference_period": "2016-05",
    "published_on": "2016-06-29"
   },
   "url": "https://macrolexicon.org/en/meeting/200/"
  },
  "… mais 83"
 ],
 "url": "https://macrolexicon.org/en/meeting/",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### list_terms

    $I --method tools/call --tool-name list_terms

```json
{
 "language": "pt",
 "count": 14,
 "terms": [
  {
   "slug": "output-gap",
   "name": "hiato do produto",
   "statements": 32,
   "of": 84,
   "in_latest_statement": false,
   "since": null,
   "left_in": {
    "meeting": 283,
    "date": "2026-12-09",
    "url": "https://macrolexicon.org/reuniao/283/"
   },
   "statements_in_a_row": 28,
   "url": "https://macrolexicon.org/verbete/hiato-do-produto/"
  },
  "… mais 13"
 ],
 "url": "https://macrolexicon.org/",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### get_glossary

    $I --method tools/call --tool-name get_glossary --tool-arg lang=en

```json
{
 "language": "en",
 "count": 18,
 "terms": [
  {
   "term": "balance of risks",
   "term_pt": "balanço de riscos",
   "definition": "Factors that could push inflation above or below the projected scenario. When the text mentions an upward asymmetry, upside risks weigh more.",
   "source_title": "Banco Central, Relatório de Inflação, dez. 2024",
   "source_url": "https://www.bcb.gov.br/content/ri/relatorioinflacao/202412/ri202412c2p.pdf",
   "other_forms_pt": [],
   "entry": {
    "slug": "balance-of-risks",
    "name": "balance of risks",
    "url": "https://macrolexicon.org/en/term/balance-of-risks/"
   },
   "url": "https://macrolexicon.org/en/glossary/#g-balanco-de-riscos"
  },
  "… mais 17"
 ],
 "url": "https://macrolexicon.org/en/glossary/",
 "provenance": {
  "source": "Macrolexicon",
  "dataset_version": "1.0.0",
  "last_meeting": 283,
  "last_meeting_date": "2026-12-09",
  "generated_on": "2026-12-21"
 }
}
```

### Reunião que não existe

    $I --method tools/call --tool-name get_meeting --tool-arg number=100

```json
{
 "content": [
  {
   "type": "text",
   "text": "A reunião 100 não está na base, que vai da 200 à 283."
  }
 ],
 "isError": true
}
```

Com `--tool-arg lang=en`, o texto é `Meeting 100 is not in the database, which has meetings 200 to 283.`
