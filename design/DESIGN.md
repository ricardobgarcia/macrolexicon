# Desenho do Macrolexicon

Referência aprovada: os `.html` desta pasta, abertos no navegador. Copie deles medidas, cores, hierarquia e comportamento. **Números, listas e frases vêm sempre de `site/v1/`.** O código dos modelos é só de demonstração: não o reaproveite.

| Modelo | Página |
|---|---|
| `home-desktop`, `home-mobile` | início, com mapa, busca e linhas que abrem (funcionam) |
| `meetings-desktop` | lista das reuniões |
| `glossary-desktop` | glossário; textos em `glossary.csv` |
| `how-to-read-desktop`, `data-desktop` | como ler; dados e API |
| `votes-mobile` | bloco de votos numa decisão dividida |
| `about-desktop` | sobre |
| `term-mobile` | verbete |
| `meeting-mobile` | uma reunião |

## Ideia

Um mapa de dez anos. O eixo horizontal são os comunicados, um por posição, com largura igual (não é escala de dias). Quem chega vê, sem ler, o que entrou, o que saiu e quando.

## Cores

| Uso | Valor |
|---|---|
| fundo | `#0a2540` |
| área de leitura | `#ffffff` |
| presença, sobre o azul / sobre o branco | `#8fd3ff` / `#1f7fb8` |
| mudança ou saída | `#ff5c8a` |
| destaque no texto: expressão / trecho novo | `#cfecff` / `#ffd0dd` |
| texto secundário, sobre o azul / sobre o branco | `#bcd3e6` / `#3f5a73` |
| divisória, sobre o azul / sobre o branco | `#1d4163` / `#c5d3df` |
| contorno da frase sem mudança | `#5487b3` |

- Rosa significa mudança ou saída. A única exceção é o botão Buscar.
- Sobre rosa, o texto é `#0a2540`. Nunca use rosa como cor de texto sobre branco (contraste 2,9).
- A cor nunca informa sozinha: a saída tem traço e legenda, a frase mudada é bloco cheio e a igual é contorno.

## Letras

- **Hanken Grotesk** em toda a interface: 300 no título principal, 400 no texto, 600 nos destaques.
- **Newsreader** só nas palavras do Copom. Se está com serifa, é citação literal. Não use em título, botão ou número nosso.
- Arquivos em `fonts/`, licença OFL incluída. Sirva do próprio site, sem chamar o Google Fonts.
- Texto mínimo de 14 px. Nada de rótulo em maiúsculas.

## Cabeçalho, em todas as páginas

- Nome e subtítulo: "A linguagem da política monetária, frase por frase". Em inglês, "The language of Brazil's monetary policy, sentence by sentence".
- Menu: Reuniões, Glossário, Como ler, Dados e API, Sobre. Em inglês: Meetings, Glossary, How to read, Data and API, About. A página atual fica sublinhada.
- No celular, o menu é uma linha que rola para o lado. Sem menu escondido.

## Início

1. Pergunta e busca, o cartão da última reunião e o mapa com a Selic. No computador, a pergunta fica numa linha só, com a busca à direita. O cartão tem a largura da tabela, fundo `#123456`, borda `#3f6a93` e botão contornado em branco; no celular, o botão fica embaixo. (Desde a 1.1; nos modelos desta pasta, a faixa ainda é branca e está no fim.)
2. Nenhuma linha vem aberta. Clicar abre a linha no lugar, com até 6 formulações, "Ler todas as frases" e "Fechar". Uma aberta por vez. Sem JavaScript, a linha é um link para o verbete.
3. A partir de 760 px: o mapa fica numa caixa com moldura que cabe na janela. **Só as linhas rolam: os anos ficam no topo da caixa; a Selic e a legenda, no pé.** A área das linhas acompanha a altura da janela. No computador, as linhas têm de 36 a 44 px, e só há rolagem quando as 14 não cabem com 36 (janela com menos de 1000 px de altura). Em tela de toque larga, sempre 44. Quando rola, a última linha aparece cortada ao meio, com um esmaecido que some no fim da lista, e a área recebe foco pelo teclado. O título traz o total de expressões.
4. Celular: sem rolagem interna. Os anos ficam presos no topo da tela enquanto o mapa passa.
5. Busca: o resultado entra como primeira linha do mapa, em branco, com a faixa, a situação e os 3 trechos mais recentes. Se a busca for o nome de um verbete, mostra as formulações dele. "Ler todas as frases" leva ao verbete ou a `/busca/?q=`. O endereço guarda a busca (`/?q=`). Quando a busca é uma variação de um verbete ("cenário externo"), um aviso abaixo do resumo diz que a contagem é da expressão exata e quantos comunicados o verbete reúne. Vale também na página de busca.
6. A situação do verbete que entrou, voltou ou saiu na última reunião aparece em destaque.
7. Ordem, em dois grupos com rótulo: "Em uso hoje", os que estão no comunicado mais recente, do uso contínuo mais longo ao mais curto; "Saíram do texto", da saída mais recente à mais antiga. Empate: mais comunicados, depois ordem alfabética. A ordem é calculada no build (`mapGroups`).
8. A Selic usa a mesma posição horizontal dos comunicados, em degraus. Rotule o primeiro valor, o mínimo e o último.
9. Linha vertical fina e tracejada no começo de cada ano, atrás das barras, também na busca e no verbete. O rótulo de um ano com poucas reuniões (2016) some quando não cabe ao lado do seguinte. A linha fica.
10. Saída: traço rosa de 4 px, 7 px mais alto que a barra em cima e embaixo.

Legenda de cada verbete:

| Situação | PT | EN |
|---|---|---|
| em todos | em todos os 84 | in all 84 |
| no texto, sequência única | no texto desde mai 2024 | in the text since May 2024 |
| no texto, já tinha saído | de volta desde mai 2024 | back since May 2024 |
| fora | saiu em dez 2026 | dropped in Dec 2026 |

"Saiu em" usa a data do primeiro comunicado **sem** a expressão.

## Verbete

- Mais recente primeiro. Cada bloco reúne comunicados seguidos com a mesma formulação, e cada quadrado é um comunicado.
- O bloco traz período, número de comunicados, frase, e a Selic do período (um valor, ou de A a B, com o pico ou o mínimo se ficar fora desse intervalo).
- A frase vem cortada em volta da expressão, com reticências onde houve corte, e leva à página da reunião e ao comunicado original.
- Ausências aparecem como bloco curto, com o número de comunicados. A saída atual leva a etiqueta rosa.
- No fim: copiar citação, baixar CSV e verbetes relacionados. Só escreva que uma palavra ocupava o lugar de outra se isso estiver nos dados revisados.

## Reunião

- Começa pelo mapa do texto: uma linha por parágrafo, um bloco por frase.
- O nome do parágrafo são suas primeiras palavras, com serifa. **Não crie temas** como "Riscos" ou "Cenário externo": seria classificação nossa.
- Depois, nesta ordem: saiu, entrou ou voltou, o que foi reescrito (antes e depois), o que continua, o comunicado completo.
- Indicadores conhecidos no dia (IPCA e desemprego) ficam junto do cabeçalho, com a data de publicação. Sem dado, escreva "sem dado".
- Nenhuma frase interpreta a mudança. O texto nosso só conta: quantas, quais, desde quando.

## Reuniões

- Uma tabela por ano, do mais recente ao mais antigo, com atalhos para os anos.
- Colunas: data (link), reunião, Selic e decisão, votos, frases novas ou alteradas (barra e número), verbetes que saíram, entraram ou voltaram.
- No celular, cada reunião vira um bloco empilhado com os mesmos dados, sem rolagem lateral.

## Votos

- O placar aparece no cabeçalho da reunião ("por 5 votos a 4"), na lista de reuniões e num bloco próprio, com o nome de cada membro. O presidente é identificado.
- Primeiro quem votou com a decisão, depois quem votou por outra, com o que cada grupo propôs.
- O site não diz por que alguém divergiu, nem classifica membros.
- Nomes no site: uma só forma por pessoa. A forma publicada fica nos dados (`name_as_published`).
- `votes-check.csv` traz os 84 placares já extraídos, para conferir o coletor. Só três decisões foram divididas: 249 (7 a 2), 256 (5 a 4) e 262 (5 a 4).

## Glossário

- Só termos técnicos de economia. Serenidade, cautela, vigilante, calibração e outras palavras comuns ficam fora.
- Textos em `glossary.csv`. `tracked` igual a 1 leva ao verbete; 0 leva à busca.
- Cada item traz a situação ou a contagem, a definição, a fonte e um exemplo do Copom.
- Sem fonte, a página não mostra a linha de fonte e o build avisa.
- Nos verbetes que estão no glossário, a definição aparece no alto, com link.

## Acessibilidade e desempenho

- Cada faixa tem texto equivalente, como "32 de 84 comunicados; saiu em dez 2026". O desenho em si fica com `aria-hidden`.
- Alvos de toque de 44 px, foco visível, `lang` correto em cada idioma, uma só `h1`.
- Sem rolagem horizontal da página a 390 px. No computador, a faixa pode rolar dentro da própria área.
- Tudo funciona sem JavaScript, menos a busca e o botão de copiar.
- `sentences.json` só é baixado quando alguém busca.
- Sem animação de entrada.
