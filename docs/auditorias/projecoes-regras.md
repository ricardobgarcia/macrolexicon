# Como as projeções do Copom são extraídas

Os dados estão em `/v1/projections`. São as projeções de inflação do próprio Copom e as premissas numéricas dos cenários, copiadas do comunicado em português, um valor por linha. Nada é calculado, arredondado nem comparado.

| Arquivo | O que faz |
|---|---|
| `projections.mjs` | Regras do português. O `build.mjs` o chama e grava `/v1/projections.json` e `.csv`. |
| `data/projections-codes.json` | Nomes e códigos de cenários, indicadores e horizontes. |
| `projections-en.mjs` | Regras do inglês, que não leem o português. Servem à conferência e a `excerpt_en`. |
| `tools/projections-audit.mjs` | Faz as conferências e gera a página de auditoria e o relatório. |

## O que entra

- **Projeção:** inflação (IPCA), preços livres e preços administrados, em qualquer cenário e horizonte.
- **Premissa:** Selic, taxa de câmbio e preço do petróleo, quando o comunicado traz o número. A bandeira tarifária é uma premissa sem número e fica de fora.

## Regras

1. **Tabela.** O título dá o cenário, a primeira linha dá o horizonte e a primeira coluna dá o indicador. Cada célula é um valor.
2. **Frase e nota.** O número é ligado ao ano ou trimestre ao lado dele ("4,2% para 2018"). Com "respectivamente", a ligação é pela ordem, e só se houver a mesma quantidade dos dois lados.
3. **Cenário.** Vale o citado na frase. "Esse cenário", ou nenhum nome, é o último citado antes no comunicado. `scenario_text` traz o nome escrito e `scenario_code`, o código.
4. **Dois cenários com o mesmo número** ("nos cenários de referência e mercado"): uma linha para cada um.
5. **Valor por referência** ("permanece nesse patamar até o final de 2020"): entra com o valor dito antes, porque é o que o comunicado afirma. `inferred_from` traz o identificador da frase em que o valor está escrito. Hoje são 10 linhas, e nas 10 é a mesma frase.
6. **"Em torno da meta de 4,5%"** (reuniões 200 e 201): entra como projeção de 4,5. O trecho mostra a frase.
7. **Qualificador.** `qualifier` traz a palavra que acompanha o valor: "em torno de", "aproximadamente", "ao redor de" (205 e 206) e "cerca de" (230).
   - **Forma de base:** a contração é desfeita. "Em torno da meta de 4,5%" (200 e 201) fica "em torno de". O trecho mantém o texto exato.
   - **Coordenação:** dito uma vez para vários valores, vale para todos: em "em torno de 3,3% para 2017, 4,3% para 2018 e 4,2% para 2019", as três linhas o recebem. O trecho da segunda e da terceira não o repete.
   - **Onde a coordenação para:** em outro qualificador, que passa a valer dali em diante, em outro verbo principal, em ponto e vírgula ou no fim da frase. Para não depender de uma lista de verbos, o programa é mais estrito: entre um valor e o seguinte só pode haver o horizonte, vírgula, "e", "de", "para", "em" e "o" (`between`, no arquivo de códigos). Qualquer outra palavra interrompe.
   - **Só vale o que está antes de um número.** Na segunda nota da 245, "valores em torno da média dos preços" é sobre a média, e os 2% ficam sem qualificador.
   - Qualquer outra palavra colada ao valor gera `CHECK PROJECTION`, a menos que esteja em `plain`, no arquivo de códigos.
   - A auditoria refaz a leitura do qualificador com outro padrão, de trás para a frente, e para se houver diferença.
8. **Horizonte.** `horizon_code` traz só o período: ano, trimestre, semestre (`2022H1`, só na 244) ou mês (`2023-01`). Sem data no texto, é `constant` (valor que não muda), `later` ("posteriormente", "a partir de então") ou `undated` (valor de partida de uma trajetória). `horizon_point` traz o momento, só quando o texto diz:
   - `end`: "encerra", "termina" ou "final de". Vale para os anos que o mesmo verbo rege: em "encerra 2018 em 6,25% e 2019 em 8,0%", os dois são `end`.
   - `start`: "partindo de" e "início de" (209 e 227).
   - `from`: "a partir de".
   - Vazio nos demais: "6,38% a.a. em 2021" é `2021`, sem momento.
9. **Horizonte relevante.** `relevant_horizon` é `true` só quando o comunicado diz que aquele é o atual horizonte relevante. Vale então para todas as projeções da reunião naquele horizonte, inclusive as da tabela. "Que inclui o ano de 2024" não basta.
10. **Horizonte sem data.** Na 248, "seis trimestres à frente" recebe `2024Q1`, que o próprio comunicado informa em `st248-p10-s02`. Está em `exceptions`, no arquivo de códigos.
11. **Nota sem cenário.** A segunda nota da 245, sobre o petróleo, não diz o cenário. Recebe `referencia`, com `scenario_text` "hipótese usual". A marca `**` da nota está em "sua hipótese usual para o preço do petróleo" (`st245-p09-s01`), e o texto adota "também" um cenário alternativo em contraste com ela. A hipótese usual é, portanto, a do cenário de referência. Está em `exceptions`, como a da 248. Outra nota sem cenário ficaria com o campo vazio.
12. **Termo e indicador.** `indicator_text` é o termo do comunicado, como "projeções do Copom"; o indicador é `indicator_code`. "Inflação" e "projeções", sem complemento, recebem `ipca`. Na frase `st204-p08-s04`, sem sujeito escrito, o termo é o da frase anterior.
13. **Trecho em inglês.** `excerpt_en` só é preenchido quando a comparação casou a frase, o indicador, o período e o valor. A comparação não olha o nome do cenário em inglês. O campo fica vazio nas linhas com divergência e enquanto a tradução não sai.

## Português e inglês

Cada valor é comparado com a tradução oficial por reunião, frase, tipo, indicador, período, valor e unidade. O que não casa é divergência. Se só o momento difere ("em 2021" e "ends 2021 at"), é observação: o português prevalece, e `horizon_point` segue o português.

**O cenário é sempre o do português.** O nome em inglês não vira código, porque a tradução varia: "baseline scenario" é o "cenário de referência" na 200 e o "cenário básico" da 234 à 243. Os nomes em inglês só servem para saber quantos cenários a frase cita e qual valor está ao lado de qual. **Limite:** se uma frase citar dois cenários e a tradução trocar os valores entre eles, a comparação não percebe.

## Cenários

O código repete o nome usado pelo Copom. Não junta cenários parecidos nem diz que são o mesmo: `mercado` (até a 205) e `trajetorias_focus` (206 a 227) são nomes diferentes, e o mesmo nome pode ter premissas diferentes. Todos são cenários do Copom: `trajetorias_focus` usa as trajetórias de juros e de câmbio da pesquisa Focus, mas as projeções são do Copom. A documentação da API traz uma tabela, gerada a partir dos dados, com os nomes, as reuniões e as premissas de cada um. É o caso de `alternativo`, que na 245 trata do petróleo e, nas 252 a 254, 263 e 264, da Selic constante.

## Números por extenso e sem unidade

Só um valor dos 84 comunicados está por extenso: "dois por cento ao ano", na 245 (`st245-p09-s02`). Um número por extenso novo não é convertido: o `build.mjs` avisa, e a auditoria para. A auditoria também para com algarismo sem unidade que não seja ano, data nem nome, como o 4 de "entre 4 e 5%".

## O que fica de fora

Todo número com unidade que não entra recebe um motivo: expectativa Focus, decisão sobre a Selic, meta para a inflação, alternativa avaliada para a Selic ou dado observado. Nas reuniões 210 a 212, o comunicado chama de "projeções" as expectativas do Focus. Elas ficam de fora, porque são do mercado.

## Reunião nova

O `build.mjs` avisa com `CHECK PROJECTION` se um número não couber em nenhuma regra, se faltar um código, se um qualificador for desconhecido ou se a reunião ficar sem projeção. Ele não para. Depois rode `node tools/projections-audit.mjs`, que para nesses casos e, quando a tradução sair, compara com o inglês.
