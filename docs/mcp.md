# Servidor MCP

Permite que assistentes de IA consultem o Macrolexicon. Endereço: `https://macrolexicon.org/mcp`. Só leitura, sem autenticação, sem sessão e sem banco de dados. Para o público, está descrito em `/dados/documentacao/#servidor-mcp` e `/en/data/documentation/#mcp-server`.

## Arquitetura

    pedido em /mcp ──> worker/index.mjs ──> SDK do MCP ──> worker/server.mjs ──> worker/tools.mjs ──> /v1/*.json (binding ASSETS)
                                                                                      └──> worker/mcp-index.json (vai junto com o Worker)
    qualquer outro endereço ──> arquivos de site/, sem passar pelo script

| Arquivo | O que faz |
|---|---|
| `wrangler.jsonc` | `run_worker_first: ["/mcp"]`: o script só é chamado nesse endereço. Páginas, `/v1/`, redirecionamentos e 404 saem direto dos assets, com o `_headers`. |
| `worker/index.mjs` | Entrada do Worker: cabeçalhos, origem, tamanho do pedido. |
| `worker/server.mjs` | Nomes, descrições e parâmetros das ferramentas. |
| `worker/tools.mjs` | O que cada ferramenta devolve. |
| `mcp.mjs` | Chamado pelo `build.mjs`: gera `worker/mcp-index.json`. |
| `worker/*.test.mjs` | Testes (`npm test`). |

**SDK.** É o oficial, `@modelcontextprotocol/server` 2.6.0. O `createMcpHandler` dele já é uma função `Request` → `Response`, que funciona direto no Worker, e atende sem sessão a especificação atual (2026-07-28) e os clientes de 2025, que começam por `initialize`. O pacote do Cloudflare (`agents`) embrulha esse mesmo SDK, exige uma versão exata dele e traz muitas dependências que não usaríamos.

**Dados.** Textos, datas, formulações e definições são lidos de `/v1/` pelo binding, sem pedido de rede ao domínio. O índice tem só o que custaria caro calcular a cada pedido: as frases normalizadas para a busca, as contagens, em que reuniões cada verbete está, os endereços das páginas e a posição de cada comunicado em `sentences.json`. As contagens saem das mesmas funções que geram as páginas (`info` e `followPt`, em `pages.mjs`).

**Busca.** Usa `regex`, `excerpt` e `variantOf`, de `site/timeline.js`, o mesmo motor que o `site/assets/search.js` usa no navegador. Não há uma segunda versão da regra. Os testes comparam o resultado com o da página, palavra por palavra de uma lista.

**Sem interpretação.** As descrições dizem o que é contado. Nenhuma ferramenta resume, classifica ou explica o texto. O que o assistente escreve depois não passa por aqui.

## Ferramentas

Todas aceitam `lang` (`pt`, o padrão, ou `en`) e devolvem o mesmo JSON em `structuredContent` e em texto.

| Ferramenta | Parâmetros | Observações |
|---|---|---|
| `list_meetings` | | `sentence_changes` traz as contagens de `/v1/changes/`. Vazio na primeira reunião e, em inglês, enquanto falta a tradução. |
| `get_meeting` | `number` | Votantes, tabelas e notas ficam de fora, como em `sentences`. Sem a tradução oficial, `lang: en` devolve o português, com aviso e `text_language: pt`. |
| `search` | `query` (2 a 100 letras) | `statements` de `of` comunicados. Até 20 trechos diferentes, do mais recente ao mais antigo; `more_passages` diz se há outros. `entry` traz o aviso do verbete que reúne variações, com o texto do site. |
| `list_terms` | | `since` ou `left_in` diz a situação hoje; `statements_in_a_row` é a sequência até o comunicado mais recente, ou até a saída. |
| `get_term` | `slug` | Aceita `output-gap` e `hiato-do-produto`. `timeline` traz os períodos da página do verbete; `meetings`, todas as reuniões em que ele está. |
| `get_glossary` | | As definições são do Macrolexicon, não do Banco Central. |

Em inglês, a presença de um verbete segue o português, como nas páginas. Quando a tradução oficial usa outras palavras, o período vem sem formulação e com um aviso.

## Limites

- **Plano gratuito do Workers:** 100 mil pedidos ao script por dia e 10 ms de CPU por pedido. Só `/mcp` conta. Se o limite diário acabar, só o MCP para; o site continua, porque os arquivos estáticos não contam. Fontes: [cobrança](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) e [limites](https://developers.cloudflare.com/workers/platform/limits/).
- **CPU:** medido no Node, neste computador: 1 a 3 ms por pedido com o Worker já aquecido. **O primeiro pedido depois que o Worker inicia passa do limite: de 10 a 15 ms**, porque inicia o SDK e lê `sentences.json`. O Cloudflare diz tolerar excessos de vez em quando e só corta quando eles são constantes, mas o valor real só aparece no painel (**Metrics > CPU time**) depois do deploy. Se houver erro 1102, este é o motivo.
- **Sem limite por visitante.** O servidor é público. Se houver abuso, crie uma regra de *rate limiting* para `/mcp` no painel.
- **Tamanho das respostas:** `list_meetings` é a maior, com cerca de 45 kB (o JSON vai duas vezes). O pedido pode ter até 64 kB.
- **Qualquer site pode chamar** (`Access-Control-Allow-Origin: *`), como em `/v1/`. Uma origem inválida (`null` ou que não seja http) recebe 403, como pede a especificação.
- **Sem avisos de mudança:** o servidor não mantém conexão aberta. GET e DELETE em `/mcp` respondem 405, inclusive no navegador.
- **Não há ferramenta** para votos por membro, indicadores do IBGE, tabelas e notas dos comunicados nem para as notas do Macrolexicon nos verbetes (`notes`). Estão em `/v1/` e nas páginas.

## Como testar

Na primeira vez, `npm ci`. Depois:

    node build.mjs              # gera site/ e worker/mcp-index.json
    npm test                    # ferramentas contra os dados e as páginas, e o protocolo com o cliente oficial
    npx wrangler dev            # http://localhost:8787, com /mcp

Com o servidor local no ar, em outro terminal, o MCP Inspector no navegador:

    npx @modelcontextprotocol/inspector

Escolha o transporte **Streamable HTTP**, o endereço `http://localhost:8787/mcp` e **Connect**. Em **Tools**, liste e chame as ferramentas. Pela linha de comando:

    I="npx @modelcontextprotocol/inspector --cli http://localhost:8787/mcp"
    $I --method tools/list

**Depois de uma reunião nova**, o build refaz o índice sozinho, e `worker/mcp-index.json` entra no mesmo commit de `site/`. Os testes marcados com `today` têm números de dezembro de 2026 escritos à mão: atualize os que mudarem.

## Exemplos

Registrados em 26/12/2026 com o Inspector 2.20.0 contra o `wrangler dev` 4.177.0. Cada lista foi cortada no primeiro item.

### search

    $I --method tools/call --tool-name search --tool-arg "query=cenário externo"

```json
{
 "language": "pt",
 "query": "cenário externo",
 "statements": 48,
 "of": 84,
 "first": {
  "meeting": 204,
  "date": "2017-01-11",
  "url": "https://macrolexicon.org/reuniao/204/"
 },
 "last": {
  "meeting": 269,
  "date": "2025-03-19",
  "url": "https://macrolexicon.org/reuniao/269/"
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
 "passages": [
  {
   "text": "O Comitê avalia que o cenário externo segue exigindo cautela por parte…",
   "match": "cenário externo",
   "sentence_id": "st269-p01-s04",
   "meeting": 269,
   "date": "2025-03-19",
   "url": "https://macrolexicon.org/reuniao/269/#st269-p01-s04"
  },
  "… mais 19"
 ],
 "more_passages": true,
 "url": "https://macrolexicon.org/busca/?q=cen%C3%A1rio%20externo"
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
 "source_url_pt": "https://www.bcb.gov.br/controleinflacao/comunicadoscopom/21352"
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
 "url": "https://macrolexicon.org/verbete/hiato-do-produto/"
}
```

### list_meetings

    $I --method tools/call --tool-name list_meetings --tool-arg lang=en

```json
{
 "language": "en",
 "count": 84,
 "meetings": [
  {
   "meeting": 200,
   "date": "2016-07-20",
   "decision": "hold",
   "selic_rate": 14.25,
   "votes_for": 9,
   "votes_against": 0,
   "sentence_changes": null,
   "url": "https://macrolexicon.org/en/meeting/200/"
  },
  "… mais 83"
 ],
 "url": "https://macrolexicon.org/en/meeting/"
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
 "url": "https://macrolexicon.org/"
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
 "url": "https://macrolexicon.org/en/glossary/"
}
```

### Reunião que não existe

    $I --method tools/call --tool-name get_meeting --tool-arg number=100

```json
{
 "content": [
  {
   "type": "text",
   "text": "Meeting 100 is not in the database, which has meetings 200 to 283."
  }
 ],
 "isError": true
}
```
