# Macrolexicon

Linha do tempo das expressões usadas nos comunicados do Copom, em português e inglês. Responde a uma pergunta: desde quando o Copom diz isso, e quando parou de dizer?
Público: jornalistas, pesquisadores e investidores institucionais. Gratuito. Domínio principal: macrolexicon.org. O macrolexicon.com.br apenas redireciona.

Converse com o Ricardo em português. Código, campos da API e nomes de arquivo ficam em inglês.

## Comandos

    python collect.py --from 200          # coleta os comunicados que faltam
    python indicators.py                  # IPCA e desemprego de cada reunião em context.csv (--next AAAA-MM-DD mostra a próxima)
    node build.mjs -v                     # gera site/v1/ e lista as formulações de cada verbete
    python3 -m http.server -d site        # abre o site em http://localhost:8000

Na noite da decisão, nesta ordem: `collect.py`, `indicators.py`, `build.mjs`. O `indicators.py` só grava a reunião que já está em `meetings.csv`.

## Estrutura

- `raw/`: resposta original do Banco Central, com `manifest.csv` (URL, data de captura, SHA-256). Criada pelo coletor. Nunca altere.
- `texts/pt`, `texts/en`: texto limpo, um parágrafo por bloco, sem votantes, tabela e nota.
- `meetings.csv`, `context.csv`: reuniões e indicadores. `context.csv` é gerado por `indicators.py`, com as respostas do IBGE em `raw/ibge/` (manifesto próprio, com SHA-256).
- `site/timeline.js`: motor da linha do tempo, usado pela página e pelo gerador. Não duplique essa lógica.
- `site/v1/`: API estática. Sempre gerada por `build.mjs`, nunca editada à mão.

## Regras que não mudam sem o Ricardo aprovar

1. **Só o que era público no dia.** Indicador publicado depois da reunião não entra. O gerador já recusa.
2. **Valor da época.** Use a divulgação original do IBGE, não a série atual: a PNAD Contínua foi recalculada desde 2012 em julho de 2025. Uma revisão entra como nova linha.
3. **Fidelidade.** O texto do Banco Central não é corrigido, nem erro de grafia ("mantem-se" está assim no original).
4. **Português prevalece.** O inglês é a tradução oficial do Banco Central. Nunca use tradução automática.
5. **Sem análise de sentimento, índice de tom ou previsão da Selic.** Nada de afirmar causa entre indicador e texto.
6. **Site estático. O único código que roda no servidor é o `/mcp`: somente leitura, sem estado e sem banco.** Sem banco de dados ou chave de API. O caminho `/v1/` só muda se o formato mudar.
7. **Não invente dado.** Se faltar, deixe vazio: a página mostra "sem dado".
8. **Reuso.** Cite o Banco Central e ligue para a fonte. Não use a logomarca.

Licenças: código em MIT (`LICENSE`), dados em ODbL 1.0 (`LICENSE-DATA.md`).

## Fontes

- Português: `https://www.bcb.gov.br/api/servico/sitebcb/copom/comunicados?quantidade=1000` e `.../comunicados_detalhes?nro_reuniao=283`. Em 19/12/2026, a lista trazia todas as reuniões da 200 à 283.
- Inglês: `https://www.bcb.gov.br/en/monetarypolicy/copomstatements/cronologicos`. Não encontramos API em inglês. Antes de julho de 2019 os títulos não trazem a taxa, por isso a busca é pelo número da reunião.
- IBGE: data e link pela API de notícias (`servicodados.ibge.gov.br/api/v3/noticias/`, releases), reconhecidos pelo título. Valor do IPCA em 12 meses: tabela 1737 pela API de agregados, comparado com o número da divulgação quando ela o traz. Valor do desemprego: só o título e a introdução da divulgação original. As páginas da Agência de Notícias do IBGE ficam atrás de um desafio do Cloudflare e não são abertas.

## Tarefas, nesta ordem

Estado em 19/12/2026, decisões tomadas e pendências: `docs/status.md`. Casos à espera de revisão: `docs/pending-review.md`.

Meta: publicar a página da reunião na noite de 27 de janeiro de 2027, quando sai a próxima decisão.

1. **Histórico.** Rode o coletor desde a reunião 200. Mostre ao Ricardo todas as linhas `CONFERIR` antes de gerar o site. O coletor só foi testado com respostas simuladas. Os oito textos de 2026 foram transcritos à mão, e a comparação com o original sai nesse passo.
2. **Regras no texto antigo.** Os comunicados de 2016 usam parágrafos terminados em ponto e vírgula. Veja se a divisão em frases e os padrões dos seis verbetes (`TERMS` em `timeline.js`) funcionam no vocabulário da época.
3. **Indicadores de 2016 a 2025** em `context.csv`, com data de publicação e URL da divulgação original. Feita em 20/12/2026 (`indicators.py`).
4. **Inglês atrasado.** Hoje `build.mjs` para se faltar o texto em inglês. Deve publicar o português, marcar o inglês como "aguardando tradução oficial" e completar depois.
5. **84 reuniões na tela.** O eixo atual foi feito para 8. Precisa de visão resumida de dez anos com zoom, e de anos no eixo. Teste a 390 px. Ajuste os textos que citam 2026.
6. **Página própria por verbete e por reunião**, em HTML gerado, no lugar do endereço com `#`. Inclua título e descrição próprios, `hreflang` entre os idiomas e sitemap. A página da reunião mostra o que entrou, saiu e mudou.
7. **Trechos omitidos** (votantes, tabela, nota) nos dados, marcados por tipo e fora da busca.
8. **Publicação** em macrolexicon.org, com CORS liberado em `/v1/` e o `.com.br` redirecionando. Retire da página o aviso de que o endereço ainda não está no ar.
9. **Zenodo**, com uma versão a cada reunião. Publicar ali é difícil de desfazer: só com o Ricardo confirmando.

Para depois do lançamento: atas, eventos, comparação completa entre comunicados, servidor MCP, outras instituições.

## Antes de dizer que terminou

Rode o gerador sem erro, abra a página nos dois idiomas a 390 px e 1100 px, e confira um verbete contra o comunicado original. Diga o que não foi testado.
