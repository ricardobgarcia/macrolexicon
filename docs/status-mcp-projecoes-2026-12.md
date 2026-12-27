# Status: projeções do Copom e ampliação do MCP, dezembro de 2026

Está tudo pronto na branch `mcp`, em commits locais, sem push e sem deploy. **Falta a sua auditoria das projeções. Até lá, não faça o merge com a `main`.**

Três pontos pedem a sua atenção:

1. **O formato dos dados mudou depois deste relatório, sem mudar nenhum valor.** Veja a seção seguinte. Os campos agora são em inglês.
2. **O índice da busca à parte quase não reduziu a CPU.** O primeiro pedido depois que o Worker inicia continua acima dos 10 ms do plano gratuito, em todas as ferramentas.
3. **Sobram 2 divergências entre o português e o inglês:** o nome do cenário na 200 e o valor na 214, em que a Selic no fim de 2018 é 6,25% no original e 6,5% na tradução.

## Ajustes no formato, antes da auditoria

Os 758 valores, as reuniões e os trechos são os mesmos, na mesma ordem, e os 1.014 números da cobertura também. Mudou só a forma: campos em inglês, período separado do momento (`horizon_code` e `horizon_point`), `qualifier`, `inferred_from` e `excerpt_en`. Os 38 pares de `horizon_code` e `horizon_point`, com as linhas de cada um, estão em `docs/auditorias/projecoes-extracao-2026-12.md`.

Decisões tomadas sem consultar você:

- **`qualifier` está em 90 linhas, e não em 87.** As 87 têm "em torno de", "em torno da" (meta) e "aproximadamente". As outras 3 já usam "ao redor de" (205 e 206) e "cerca de" (230), e ficaram como estão escritas. Deixá-las vazias faria o valor parecer exato.
- **"Início de 2018" e "início de 2020" (209 e 227) recebem `start`.** Você citou só "partindo de", mas o texto diz o momento com todas as letras.
- **`undated`** é o código do valor de partida ("partindo de"), com `start`. **`later`** é o de "posteriormente" e "a partir de então"; só o segundo tem `from`.
- **`2022H1`** continua, para "primeiro semestre de 2022" (244): não é ano, trimestre nem mês.
- **`end` vale para os anos regidos pelo mesmo verbo:** em "encerra 2018 em 6,25% e 2019 em 8,0%", os dois são `end`.
- **`excerpt_en` fica vazio nas duas divergências** (200 e 214), inclusive na 200, em que o valor é igual e só o nome do cenário difere. Está nas outras 756 linhas.
- **Nas 10 linhas com `inferred_from`, o valor está na mesma frase.** O campo repete, então, o `sentence_id`; o trecho exato está na página de auditoria.
- **No MCP, os filtros aceitam só os códigos,** não mais as palavras do comunicado. `excerpt_en` só vai com `lang: en`, também no `get_meeting`.
- As regras do inglês saíram de `tools/` para a raiz (`projections-en.mjs`), porque agora o build as usa.

As páginas `/dados/` e `/en/data/` também diferem da `main`, só pela linha e pelos metadados do arquivo novo.

## O que foi feito

- `f15fee9` data: Copom projections and scenario assumptions in v1, from tables, text and notes
- `b88d147` tools: projection audit page and cross-language checks
- `1677033` feat: MCP provenance, member votes, indicators, search filters and get_projections
- `e3b769e` perf: load the search index on first use
- `f13dbbd` test: MCP tests checked against v1 data
- `9a7e459` tools: do not compare meetings awaiting the official translation
- `32d36d7` docs: projections and MCP documentation, CLAUDE.md rule on the /mcp worker

Este relatório vai num commit à parte.

- **Dados:** `/v1/projections.json` e `.csv`, com os códigos em `data/projections-codes.json`. Nada que já existia na `/v1/` mudou, fora o `openapi.json`, que descreve o arquivo novo.
- **Site:** nenhuma página nova. A documentação ganhou a seção "Projeções do Copom", nas duas línguas. O link para a auditoria aparece sozinho quando `docs/auditorias/projecoes-2026-12.csv` tiver as 84 reuniões como conferidas.
- **MCP:** toda resposta traz a versão dos dados, a última reunião e a data de geração. O `get_meeting` ganhou votos, indicadores e projeções; o `list_meetings`, IPCA e desemprego; o `search`, intervalo, lista de reuniões e páginas. A ferramenta `get_projections` é nova.
- **CLAUDE.md, CHANGELOG e testes:** como você pediu. Os testes não têm mais números escritos à mão, e uma reunião nova não os quebra.

## Projeções: os números

São **758 valores**, 476 projeções e 282 premissas, nas 84 reuniões.

| Origem | Valores | Desde |
|---|---|---|
| Tabela | 147 | reunião 265 (18/9/2024), em todas |
| Texto | 539 | reunião 200 (20/7/2016) |
| Nota | 72 | reunião 245 (16/3/2022) |

**Português × inglês:** 756 iguais e 2 divergências (200 e 214). Em 5 das iguais (226 e 236 a 239), o inglês diz "ends 2021 at", e o português, "em 2021" ou "neste ano": é observação, não divergência.

**Cobertura:** há 1.014 números com unidade no texto e nas notas, e nenhum ficou sem destino. Foram excluídos 427:

| Motivo | Números |
|---|---|
| Expectativa Focus | 218, em 82 reuniões |
| Decisão sobre a Selic | 193 |
| Meta para a inflação | 13 |
| Alternativa avaliada para a Selic (204 e 256) | 2 |
| Dado observado (204) | 1 |

As 147 células das tabelas conferem com o HTML do Banco Central. A lista do Focus por reunião e os casos difíceis estão em `docs/auditorias/projecoes-extracao-2026-12.md`; as regras, em `projecoes-regras.md`, na mesma pasta.

## Como fazer a auditoria

1. Abra a página no navegador. Não precisa de servidor. No terminal, na pasta do projeto:

       explorer.exe "$(wslpath -w tools/audit/projections.html)"

2. Comece pelos números vermelhos (2 reuniões com divergência) e amarelos (19 com caso difícil). As outras 63 vêm depois.
3. Em cada reunião, compare o texto com a tabela ao lado. Verde é valor extraído; cinza é excluído, com o motivo ao passar o mouse. Marque **Conferido** e, se precisar, escreva uma observação.
4. As marcas ficam guardadas só nesse navegador. No fim, clique em **Exportar CSV** e salve o arquivo como `docs/auditorias/projecoes-2026-12.csv`.

## CPU, antes e depois

Milissegundos no Node, neste computador, mediana de 9 processos. "Antes" e "depois" têm as mesmas ferramentas; só muda onde fica o índice da busca.

| | Primeiro pedido, antes | Depois | Seguintes, antes | Depois |
|---|---|---|---|---|
| `ping` (não lê dados) | 10,7 | 10,5 | 0,7 | 0,6 |
| `list_meetings` | 14,1 | 14,0 | 1,5 | 1,5 |
| `get_meeting` | 16,5 | 16,9 | 1,1 | 1,0 |
| `search` | 16,3 | 18,1 | 1,6 | 1,6 |
| `list_terms` | 13,4 | 13,0 | 0,9 | 0,8 |
| `get_term` | 13,9 | 13,5 | 1,0 | 0,9 |
| `get_glossary` | 13,5 | 13,1 | 1,0 | 1,0 |
| `get_projections` | 16,2 | 15,6 | 2,2 | 2,1 |

O início do Worker caiu de uns 56 para 53 ms, e a primeira busca ficou uns 2 ms mais cara. Diferenças de meio milissegundo são variação da medida. O que pesa é o SDK do MCP: só o `ping` já gasta uns 10 ms. O valor real só aparece no painel do Cloudflare, depois do deploy.

## Decisões tomadas sem consultar você

**Projeções**

- O código do cenário repete o nome usado pelo Copom e não junta nomes: `mercado` (200 a 205) e `focus` (206 a 227, hoje `trajetorias_focus`) são separados, assim como `referencia` e `basico`.
- "Inflação" ou "projeções", sem complemento, recebe o código `ipca`.
- "Em torno da meta de 4,5%" (200 e 201) entra como projeção de 4,5.
- "Nesse patamar até o fim de 2020" entra com o valor dito antes. São 10 casos.
- Um número dito para dois cenários gera uma linha para cada um.
- "Em torno de" fica só no trecho, e o valor numérico perde o zero final (4,0 vira 4).
- `relevant_horizon` é `true` em 24 reuniões (248 a 251 e 264 a 283). Quando o comunicado só diz que ele "inclui" um ano, o campo fica vazio.
- A segunda nota da 245, sobre o petróleo, não diz o cenário, e o campo ficou vazio. Depois da auditoria, recebeu `referencia`, como exceção.
- A bandeira tarifária ficou de fora, porque não é um número.
- **Número novo sem regra não para o build.** Ele avisa com `CHECK PROJECTION`, para não travar a noite de 27/01. A ferramenta de auditoria para.

**MCP**

- Os parâmetros são em inglês (`indicator_code`, `scenario_code`, `horizon_code`), como nas outras ferramentas. As palavras do comunicado vêm em português também com `lang: en`, ao lado da tradução oficial.
- `get_projections` devolve 50 linhas por página.
- No `search`, `from` e `to` limitam a contagem e os trechos, mas "está no último comunicado" vale sempre para a base inteira.
- A versão que aparece é a 1.0.0, porque o `CITATION.cff` ainda não mudou.

## O que foi verificado e o que não foi

- **Passaram:** build, 20 testes, links (nenhum quebrado em 6.343), decimais entre os idiomas e cobertura dos originais.
- **Site igual:** dos 441 pedidos, só mudaram as páginas de dados e de documentação (nas duas línguas), o `llms.txt` e o `openapi.json`. A ETag também difere no servidor local, porque a cópia usada na comparação tem outras datas de arquivo.
- **Inglês atrasado:** numa cópia sem a tradução da 283, os testes passam. Um número inventado, posto no texto da cópia, gerou o aviso no build e parou a auditoria. **Limite:** posto na frase do Focus, ele foi excluído como expectativa Focus, sem aviso. Por isso vale olhar também os excluídos.
- **MCP:** o Inspector chamou quatro operações contra o `wrangler dev`, inclusive `get_projections`.
- **Telas:** a documentação e a página de dados não passam da borda a 390 e 1100 px. Vi as seções novas, não as outras páginas, cujo conteúdo não mudou.
- **Não testei:** a CPU no Cloudflare, o deploy e assistentes como o Claude ou o ChatGPT.
- **A leitura das projeções por uma pessoa** ainda não tinha sido feita quando este relatório saiu; foi concluída em 26/12/2026 (`docs/auditorias/projecoes-2026-12.csv`). Eu li as 611 linhas de texto e nota contra as frases, mas isso não substitui a sua.

## O que falta para o merge

1. ~~Fazer a auditoria e salvar o CSV.~~ Feito, com os ajustes de forma aplicados.
2. Rodar `node build.mjs`, que põe o link da auditoria na documentação, e `npm test`.
3. Para lançar a 1.1.0: mudar a versão e a data no `CITATION.cff` e o título "Não lançado" no `CHANGELOG.md`.
4. Fazer o merge longe de 27/01/2027. O push na `main` publica, e o deploy passa a instalar pacotes.
