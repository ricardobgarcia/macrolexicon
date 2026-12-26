# Como as projeções do Copom são extraídas

Os dados estão em `/v1/projections`. São as projeções de inflação do próprio Copom e as premissas numéricas dos cenários, copiadas do comunicado em português, um valor por linha. Nada é calculado, arredondado nem comparado.

| Arquivo | O que faz |
|---|---|
| `projections.mjs` | Regras do português. O `build.mjs` o chama e grava `/v1/projections.json` e `.csv`. |
| `data/projections-codes.json` | Nomes e códigos de cenários, indicadores e horizontes. |
| `tools/projections-en.mjs` | Regras do inglês, usadas só na conferência. Não leem o português. |
| `tools/projections-audit.mjs` | Faz as conferências e gera a página de auditoria e o relatório. |

## O que entra

- **Projeção:** inflação (IPCA), preços livres e preços administrados, em qualquer cenário e horizonte.
- **Premissa:** Selic, taxa de câmbio e preço do petróleo, quando o comunicado traz o número. A bandeira tarifária é uma premissa sem número e fica de fora.

## Regras

1. **Tabela.** O título dá o cenário, a primeira linha dá o horizonte e a primeira coluna dá o indicador. Cada célula é um valor.
2. **Frase e nota.** O número é ligado ao ano ou trimestre ao lado dele ("4,2% para 2018"). Com "respectivamente", a ligação é pela ordem, e só se houver a mesma quantidade dos dois lados.
3. **Cenário.** Vale o citado na frase. "Esse cenário", ou nenhum nome, é o último citado antes no comunicado. `cenario` traz o nome escrito.
4. **Dois cenários com o mesmo número** ("nos cenários de referência e mercado"): uma linha para cada um.
5. **Valor por referência** ("permanece nesse patamar até o final de 2020"): entra com o valor dito antes, porque é o que o comunicado afirma.
6. **"Em torno da meta de 4,5%"** (reuniões 200 e 201): entra como projeção de 4,5. O trecho mostra a frase.
7. **"Em torno de", "aproximadamente":** ficam no trecho, não no valor.
8. **Fim do ano.** `-fim` só aparece quando o texto diz "encerra", "termina" ou "final de". "8,0% em 2019" é `2019`.
9. **Horizonte relevante.** `true` só quando o comunicado diz que aquele é o atual horizonte relevante. Vale então para todas as projeções da reunião naquele horizonte, inclusive as da tabela. "Que inclui o ano de 2024" não basta.
10. **Horizonte sem data.** Na 248, "seis trimestres à frente" recebe `2024Q1`, que o próprio comunicado informa em `st248-p10-s02`. Está em `exceptions`, no arquivo de códigos.
11. **Nota sem cenário.** A segunda nota da 245, sobre a hipótese usual do petróleo, não diz o cenário. O campo fica vazio.

## Cenários

O código repete o nome usado pelo Copom. Não junta cenários parecidos nem diz que são o mesmo: `mercado` (até a 205) e `focus` (da 206 em diante) são nomes diferentes, e o mesmo nome pode ter premissas diferentes. É o caso de `alternativo`, que na 245 trata do petróleo e, nas 252 a 254, 263 e 264, da Selic constante.

## Números por extenso e sem unidade

Só um valor dos 84 comunicados está por extenso: "dois por cento ao ano", na 245 (`st245-p09-s02`). Um número por extenso novo não é convertido: o `build.mjs` avisa, e a auditoria para. A auditoria também para com algarismo sem unidade que não seja ano, data nem nome, como o 4 de "entre 4 e 5%".

## O que fica de fora

Todo número com unidade que não entra recebe um motivo: expectativa Focus, decisão sobre a Selic, meta para a inflação, alternativa avaliada para a Selic ou dado observado. Nas reuniões 210 a 212, o comunicado chama de "projeções" as expectativas do Focus. Elas ficam de fora, porque são do mercado.

## Reunião nova

O `build.mjs` avisa com `CHECK PROJECTION` se um número não couber em nenhuma regra, se faltar um código ou se a reunião ficar sem projeção. Ele não para. Depois rode `node tools/projections-audit.mjs`, que para nesses casos e, quando a tradução sair, compara com o inglês.
