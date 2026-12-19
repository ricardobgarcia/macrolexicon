# Desenho do Macrolexicon

Referência aprovada: os quatro `.html` desta pasta (abra no navegador) e os `.png` ao lado.
São modelos com dados escritos à mão. Copie deles medidas, cores e hierarquia. **Números, listas e frases vêm sempre de `site/v1/`.**

| Modelo | Página |
|---|---|
| `home-mobile`, `home-desktop` | início |
| `term-mobile` | verbete |
| `meeting-mobile` | reunião |

Verbete e reunião no computador não têm modelo: use a mesma ordem, em coluna de até 760 px, com a faixa de dez anos na largura toda (até 1152 px).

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

## Início

1. Pergunta, busca, mapa, Selic, e a chamada para a reunião mais recente.
2. O mapa mostra **todos** os verbetes.
3. Ordem do mapa: primeiro os que saíram, pela data da última saída, do mais antigo ao mais recente; depois os que estão no texto, pelo início da sequência atual, do mais antigo ao mais recente. Empate: mais ocorrências, depois ordem alfabética.
4. No computador, a linha aberta em branco é o verbete que entrou, voltou ou saiu na reunião mais recente. Se forem vários, o que tinha ou tem a sequência mais longa. Se nenhum, nenhuma linha abre.
5. A Selic usa a mesma posição horizontal dos comunicados, em degraus. Rotule o primeiro valor, o mínimo e o último.

Legenda de cada verbete:

| Situação | PT | EN |
|---|---|---|
| em todos | em todos os 84 | in all 84 |
| no texto, sequência única | no texto desde mai 2024 | in the text since May 2024 |
| no texto, já tinha saído | de volta desde mai 2024 | back since May 2024 |
| fora | saiu em dez 2026 | left in Dec 2026 |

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

## Acessibilidade e desempenho

- Cada faixa tem texto equivalente, como "32 de 84 comunicados; saiu em dez 2026". O desenho em si fica com `aria-hidden`.
- Alvos de toque de 44 px, foco visível, `lang` correto em cada idioma, uma só `h1`.
- Sem rolagem horizontal da página a 390 px. No computador, a faixa pode rolar dentro da própria área.
- Tudo funciona sem JavaScript, menos a busca e o botão de copiar.
- `sentences.json` só é baixado quando alguém busca.
- Sem animação de entrada.
