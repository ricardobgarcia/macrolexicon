# Mudanças

As mudanças de cada versão do Macrolexicon ficam registradas aqui, da mais recente para a mais antiga.

## Não lançado

- **DOI da versão 1.1.0:** 10.5281/zenodo.25674245, no `CITATION.cff`.
- **Descrição do conjunto:** o `CITATION.cff` e o `.zenodo.json` passam a citar as projeções do Copom e o servidor MCP.

## 1.1.0 — 27 de dezembro de 2026

- **Projeções do Copom:** arquivo novo, `/v1/projections` (JSON e CSV), com as projeções de inflação do próprio Copom e as premissas numéricas dos cenários (Selic, câmbio e petróleo) nas reuniões 200 a 283. É um valor por linha, como publicado, com o trecho original, vindo da tabela, do texto ou das notas. Nada é calculado, e as expectativas de inflação da pesquisa Focus ficam de fora. O horizonte, o qualificador (“em torno de”) e os valores ditos por referência têm campos próprios, e o trecho da tradução oficial acompanha o português. A API `/v1/` continua compatível.
- **Conferência das projeções:** `tools/projections-audit.mjs` compara o português com a tradução oficial, valor a valor, e verifica se todo número com unidade foi extraído ou excluído com motivo. As 84 reuniões também foram conferidas por uma pessoa. As regras e os resultados estão em `docs/auditorias/`.
- **Servidor MCP:** assistentes de IA podem consultar o Macrolexicon em `https://macrolexicon.org/mcp`, só para leitura e sem cadastro. São sete ferramentas: reuniões, comunicado de uma reunião, busca, verbetes, linha do tempo de um verbete, glossário e projeções do Copom. O comunicado vem com o voto de cada membro, os indicadores e as projeções, e a busca aceita um intervalo de reuniões. As ferramentas contam e datam, como o site. Cada resultado traz o endereço da página para conferir, a versão dos dados e a última reunião incluída. O português prevalece.
- **Documentação:** seções "Projeções do Copom" e "Servidor MCP" na documentação da API, nas duas línguas, e menção no `llms.txt`.
- **Script na hospedagem:** o Worker ganha um script que responde só em `/mcp`. As páginas e a API `/v1/` continuam como arquivos estáticos, com os mesmos endereços e cabeçalhos.
- **DOI:** `meta.json` ganha o campo `doi`, com o DOI geral no Zenodo (10.5281/zenodo.25508467), que aponta sempre para a versão mais recente. É um campo novo: a API `/v1/` continua compatível.
- **Como citar:** a referência, no site e no README, usa o DOI geral, com link para a lista de versões no Zenodo.
- **Página de dados:** metadados de conjunto de dados (schema.org `Dataset`, em JSON-LD), nas duas línguas, para buscadores de dados.
- **Segmentação de frases:** lista de abreviações e iniciais que não encerram frase, e avisos no build nos dois sentidos: `CHECK SPLIT`, quando uma frase nova termina em token curto, e `CHECK JOIN`, quando a regra deixa de quebrar depois de abreviação ou inicial. Nenhuma frase atual mudou.
- **Auditoria da segmentação:** a da versão 1.0.0 está em `docs/auditorias/`, com 1.971 frases em português e 2.006 em inglês analisadas e nenhuma quebra errada.
- **Feed RSS:** `/feed.xml` em português e `/en/feed.xml` em inglês, com um item por reunião: decisão, Selic, placar, quantas frases mudaram e as expressões acompanhadas que entraram, voltaram ou saíram. Todas as páginas apontam para o feed da sua língua.
- **Página do feed RSS:** `/rss/` e `/en/rss/` explicam o que é o feed, trazem o endereço com um botão para copiar e as cinco reuniões mais recentes. O rodapé, a lista de reuniões e a página de dados apontam para ela, e o `llms.txt` lista a página e os dois feeds.
- **Feed no navegador:** quem abre o `feed.xml` vê um aviso com o que fazer e a lista das reuniões, por uma folha de estilo CSS. Os leitores de RSS a ignoram.
- **`llms.txt`:** resumo do site em inglês para modelos de linguagem, em `/llms.txt`: o que é, como ler, arquivos da API, licença e citação. Só usa frases que já estão nas páginas em inglês; o build para se uma delas sair do site.
- **Como ler:** a página abre com o princípio do site, que conta e data, mas não diz o que a mudança significa, e distingue a origem dos textos: o português vem da API do Banco Central e o inglês, das páginas oficiais.
- **Página de dados:** `terms/index` descrito como o que é, o índice dos verbetes; as linhas do tempo estão em `terms/<slug>.json` e `.csv`.
- **Verificador de links:** `tools/check-links.mjs` confere os links internos das páginas e do `llms.txt`.
- **Documentação da API:** página nova, nas duas línguas (`/dados/documentacao/` e `/en/data/documentation/`), com os campos, os tipos e um exemplo de cada arquivo, os identificadores de frase, as versões, a atualização e o acesso, e exemplos em curl, Python e R.
- **Hospedagem:** o site passou do Cloudflare Pages para o Cloudflare Workers, com arquivos estáticos. Os endereços são os mesmos.
- **Acesso por scripts:** scripts em Python já baixam os dados sem ajuste. A hospedagem anterior recusava o `User-Agent` padrão da `urllib`, usada pelo pandas (erro 403).
- **Cache:** o site usa `no-cache` e ETag. O navegador confere se há versão nova a cada visita, e os dados novos aparecem na hora.
- **Texto do comunicado 223 em inglês:** a ofuscação de e-mails do Cloudflare, que trocava o endereço da assessoria de imprensa do Banco Central por um código, foi desligada. O texto na página voltou a ser o original.
- **Página inicial:** o topo ficou mais baixo, com a pergunta numa linha só no computador e um exemplo dentro do campo de busca, no lugar das sugestões. A faixa da última reunião passou do fim da página para logo abaixo do topo, num cartão da largura da tabela.
- **Ordem das expressões:** a tabela tem dois grupos, "Em uso hoje", do uso contínuo mais longo ao mais curto, e "Saíram do texto", da saída mais recente à mais antiga. O build calcula a ordem a cada reunião.
- **Altura da tabela:** a caixa da tabela acompanha a altura da janela. Quando as expressões não cabem, só elas rolam: os anos, a Selic e a legenda ficam sempre à vista, a última linha aparece cortada ao meio e o título diz quantas são. No celular, a lista corre na página.
- **Linhas de ano:** uma linha tracejada marca o começo de cada ano atrás das faixas, no mapa, na busca e nos verbetes. Onde não cabe, o rótulo de 2016, que tem poucas reuniões, some, e a linha fica.
- **Marca de saída:** o traço rosa ficou um pouco mais grosso e mais alto.
- **Aviso na busca:** quem busca uma variação de um verbete, como "cenário externo", vê que a contagem é da expressão exata e quantos comunicados o verbete reúne, com link para ele.
- **Sem JavaScript:** os botões de copiar, que dependem dele, não aparecem mais.
- **Telas de 320 px:** o link do DOI não passa mais da borda nas páginas Sobre e Dados.
- **Revisão do inglês:** inglês americano em todo o site e frases mais naturais em "How to read". Uma expressão que sai do texto agora é "dropped", não "left". As contagens dos títulos ficaram paralelas: "6 of 18 sentences changed" e "12 of 18 sentences new or changed". Os textos do Banco Central não mudaram.
- **Fontes do glossário em inglês:** o título do documento continua em português, e a data e o tipo aparecem em inglês, como em "minutes of the 200th meeting".
- **Glossário:** correções de redação nas definições e nas datas das fontes, no site e em `/v1/glossary`, sem mudança de campos. As datas em inglês aparecem na página em inglês; na API, `source_title` continua em português.
- **Contagens e unidades:** nas duas línguas, uma expressão presente em todos os comunicados aparece como "Em todos os 84 comunicados", a Selic traz "% ao ano" no título e a tolerância da meta está em pontos percentuais.
- **OpenAPI:** `/v1/openapi.json` descreve todos os arquivos da API em OpenAPI 3.1. É um arquivo novo: a API `/v1/` continua compatível.
- **Dicionário de campos:** `docs/api-fields.json` diz o que cada campo significa. O build para se ele e os dados não tiverem os mesmos campos.

## 1.0.0 — 21 de dezembro de 2026

Primeira versão pública, em https://macrolexicon.org.

- **Comunicados:** 84 comunicados do Copom, das reuniões 200 (julho de 2016) a 283 (dezembro de 2026), com 1.952 frases. O texto é o do Banco Central do Brasil, sem correção, em português e na tradução oficial em inglês. Se houver diferença entre os idiomas, vale o português.
- **Expressões acompanhadas:** 14 verbetes, cada um com sua linha do tempo: quando entrou, mudou, saiu e voltou ao texto, e as formulações usadas em cada comunicado.
- **Reuniões:** uma página por reunião, que compara o comunicado com o anterior frase a frase (igual, mudou, nova, retirada) e traz a decisão e os votos.
- **Glossário:** 18 termos, com definição e um exemplo tirado dos comunicados. Em 16 deles, também a fonte da definição.
- **Indicadores:** IPCA em 12 meses e taxa de desemprego (PNAD Contínua) de cada reunião, como o IBGE os divulgou até o dia da reunião, com data de publicação e link para a divulgação original.
- **API `/v1/`:** arquivos estáticos em JSON e CSV, sem chave de acesso e com CORS liberado: frases, reuniões, comparações, linhas do tempo dos verbetes, votos, indicadores, glossário, tabelas e notas, e `meta.json`.
- **Duas línguas:** todas as páginas em português e em inglês.

A API `/v1/` não terá mudanças que quebrem a compatibilidade. Um formato diferente terá um caminho novo. As mudanças futuras serão registradas neste arquivo.
