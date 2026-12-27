# Extração das projeções do Copom, dezembro de 2026

Gerado por `node tools/projections-audit.mjs` a partir dos comunicados das reuniões 200 a 283. Não edite à mão. As regras estão em [`projecoes-regras.md`](projecoes-regras.md).

**758 valores**: 476 projeções e 282 premissas. **757 iguais em português e em inglês e 1 divergência**, 1 no próprio valor. **1014 números com unidade encontrados no texto e nas notas, nenhum sem destino.** A busca inclui números por extenso ("dois por cento"). Outros 1021 algarismos sem unidade são anos, datas ou nomes, como "Covid-19" e "229ª reunião". As 147 células das tabelas conferem com o HTML do Banco Central em `raw/`.

**As 84 reuniões foram conferidas por uma pessoa**, na página local `tools/audit/projections.html`. As marcas e as observações estão em [`projecoes-2026-12.csv`](projecoes-2026-12.csv). Nenhum valor estava errado; os ajustes de forma que saíram dessa leitura estão nas regras.

## Por origem

| Origem | Projeções | Premissas | Total | Primeira reunião |
|---|---|---|---|---|
| tabela | 147 | 0 | 147 | 265 (18/9/2024) |
| texto | 323 | 216 | 539 | 200 (20/7/2016) |
| nota | 6 | 66 | 72 | 245 (16/3/2022) |

A tabela existe em todas as reuniões desde a 265. 10 premissas são ditas por referência ("nesse patamar") e estão listadas abaixo.

## Divergências entre português e inglês

O português prevalece e é o que está nos dados. O cenário é sempre o do português: o nome em inglês varia e não é comparado.

| Reunião | Difere | Português | Inglês |
|---|---|---|---|
| 214 | valor | 6,25% a.a., trajetorias_focus, 2018 (fim): “encerra 2018 em 6,25% a.a.” | 6,5% a.a., trajetorias_focus, 2018 (fim): “ends 2018 at 6.5% p.a.” |

### Observações

Nestas 5 linhas, o valor e o período são iguais, e só o momento difere: o inglês diz que é o fim do ano, e o português não. Vale o português, e `horizon_point` fica vazio.

| Reunião | Português | Inglês |
|---|---|---|
| 226 | 6,38% a.a., trajetorias_focus, 2021: “6,38% a.a. em 2021” | 6,38% a.a., 2021 (fim): “ends 2021 at 6.38% p.a.” |
| 236 | 3,25% a.a., basico, 2021: “3,25% a.a. em 2021” | 3,25% a.a., 2021 (fim): “ends 2021 at 3.25% p.a.” |
| 237 | 4,5% a.a., basico, 2021: “4,50% a.a. neste ano” | 4,5% a.a., 2021 (fim): “ends 2021 at 4.50% p.a.” |
| 238 | 5,5% a.a., basico, 2021: “5,50% a.a. neste ano” | 5,5% a.a., 2021 (fim): “ends 2021 at 5.50% p.a.” |
| 239 | 6,25% a.a., basico, 2021: “6,25% a.a. neste ano” | 6,25% a.a., 2021 (fim): “ends 2021 at 6.25% p.a.” |

O trecho em inglês (`excerpt_en`) está em 757 das 758 linhas. Falta nas divergências.

## Horizontes

Todos os pares de `horizon_code` e `horizon_point`. Um traço é campo vazio.

| horizon_code | horizon_point | Projeções | Premissas | Linhas |
|---|---|---|---|---|
| 2016 | – | 6 | 0 | 6 |
| 2017 | end | 0 | 7 | 7 |
| 2017 | – | 17 | 0 | 17 |
| 2018 | end | 0 | 21 | 21 |
| 2018 | start | 0 | 1 | 1 |
| 2018 | – | 27 | 0 | 27 |
| 2019 | end | 0 | 29 | 29 |
| 2019 | – | 33 | 3 | 36 |
| 2020 | end | 0 | 22 | 22 |
| 2020 | start | 0 | 1 | 1 |
| 2020 | – | 37 | 7 | 44 |
| 2021 | end | 0 | 2 | 2 |
| 2021 | – | 35 | 18 | 53 |
| 2022 | end | 0 | 8 | 8 |
| 2022 | – | 40 | 13 | 53 |
| 2022H1 | – | 0 | 1 | 1 |
| 2023 | – | 44 | 8 | 52 |
| 2023-01 | from | 0 | 3 | 3 |
| 2024 | – | 50 | 2 | 52 |
| 2024Q1 | – | 2 | 0 | 2 |
| 2024Q2 | – | 2 | 0 | 2 |
| 2024Q3 | – | 4 | 0 | 4 |
| 2025 | – | 53 | 0 | 53 |
| 2026 | – | 44 | 0 | 44 |
| 2026Q1 | – | 6 | 0 | 6 |
| 2026Q2 | – | 8 | 0 | 8 |
| 2026Q3 | – | 8 | 0 | 8 |
| 2027 | – | 12 | 0 | 12 |
| 2027Q1 | – | 8 | 0 | 8 |
| 2027Q2 | – | 8 | 0 | 8 |
| 2027Q3 | – | 8 | 0 | 8 |
| 2027Q4 | – | 8 | 0 | 8 |
| 2028Q1 | – | 8 | 0 | 8 |
| 2028Q2 | – | 8 | 0 | 8 |
| constant | – | 0 | 46 | 46 |
| later | from | 0 | 1 | 1 |
| later | – | 0 | 37 | 37 |
| undated | start | 0 | 52 | 52 |

## Qualificadores

Dito uma vez para uma lista de valores, o qualificador vale para todos: 78 linhas o recebem assim, sem que o trecho delas traga a palavra.

| Qualificador | Linhas | Reuniões |
|---|---|---|
| em torno de | 162 | 44 reuniões |
| aproximadamente | 3 | 202, 209 |
| ao redor de | 2 | 205, 206 |
| cerca de | 1 | 230 |

## Valores ditos por referência

| Reunião | Valor | Trecho | `inferred_from` | Onde o valor está escrito |
|---|---|---|---|---|
| 206 | 8,5% a.a. | “nesse nível até o final de 2018” | `st206-p07-s02` | “8,5% a.a. ao final de 2017” |
| 208 | 8% a.a. | “nesse patamar até o final de 2018” | `st208-p07-s02` | “8,0% ao final de 2017” |
| 216 | 3,7 R$/US$ | “2019 nesse mesmo patamar” | `st216-p07-s02` | “termina 2018 em R$/US$ 3,70” |
| 218 | 8% a.a. | “nesse patamar até o final de 2020” | `st218-p07-s02` | “8,0% a.a. em 2019” |
| 224 | 5,5% a.a. | “nesse patamar até o final de 2020” | `st224-p07-s02` | “encerra 2019 em 5,50%” |
| 225 | 5% a.a. | “nesse patamar até o final de 2020” | `st225-p07-s02` | “encerra 2019 em 5,00% a.a.” |
| 225 | 3,9 R$/US$ | “nesse patamar até o final de 2020” | `st225-p07-s03` | “termina 2019 em R$/US$ 3,90” |
| 226 | 4,5% a.a. | “nesse patamar ao longo de 2020” | `st226-p07-s02` | “encerra 2019 em 4,50% a.a.” |
| 226 | 4 R$/US$ | “nesse patamar ao longo de 2020” | `st226-p07-s03` | “termina 2019 em R$ 4,00/US$” |
| 240 | 7% a.a. | “nesse valor durante 2022” | `st240-p08-s02` | “7,00% a.a. neste ano” |

## Exclusões por motivo

| Motivo | Números | Em frase que fala de projeção, cenário ou premissa |
|---|---|---|
| expectativa Focus | 218 | 7 |
| decisão sobre a Selic | 193 | 106 |
| meta para a inflação | 13 | 1 |
| alternativa avaliada para a Selic | 2 | 0 |
| dado observado | 1 | 0 |
| **total** | **427** | **114** |

### Expectativas do Focus deixadas de fora, por reunião

202: 1 · 203: 2 · 204: 2 · 205: 2 · 206: 3 · 207: 3 · 208: 4 · 209: 4 · 210: 4 · 211: 4 · 212: 3 · 213: 3 · 214: 2 · 215: 3 · 216: 2 · 217: 3 · 218: 4 · 219: 4 · 220: 3 · 221: 3 · 222: 3 · 223: 3 · 224: 4 · 225: 4 · 226: 4 · 227: 4 · 228: 3 · 229: 3 · 230: 3 · 231: 3 · 232: 3 · 233: 3 · 234: 3 · 235: 3 · 236: 3 · 237: 3 · 238: 3 · 239: 3 · 240: 3 · 241: 3 · 242: 3 · 243: 3 · 244: 2 · 245: 2 · 246: 2 · 247: 3 · 248: 3 · 249: 3 · 250: 3 · 251: 3 · 252: 2 · 253: 2 · 254: 2 · 255: 2 · 256: 3 · 257: 3 · 258: 3 · 259: 3 · 260: 2 · 261: 2 · 262: 2 · 263: 2 · 264: 2 · 265: 2 · 266: 2 · 267: 2 · 268: 2 · 269: 2 · 270: 2 · 271: 2 · 272: 2 · 273: 2 · 274: 2 · 275: 2 · 276: 2 · 277: 2 · 278: 2 · 279: 2 · 280: 2 · 281: 2 · 282: 2 · 283: 2

Total: 218 números, em 82 reuniões.

## Casos difíceis

- **Alternativa avaliada para a Selic** (reuniões 204, 256). Exemplo: “13,25%: O Copom avaliou a alternativa de reduzir a taxa básica de juros para 13,25% e sinalizar uma intensidade maior de queda para a próxima reunião.”
- **Cenário dado por outra frase, como exceção** (reuniões 245). Exemplo: “2% de variação ao ano a partir de então”
- **Dado observado** (reuniões 204). Exemplo: “6,3%: A inflação acumulada no ano passado alcançou 6,3%, bem abaixo do esperado há poucos meses e dentro do intervalo de tolerância da meta para a inflação estabelecido para 2016;”
- **Expectativa do Focus chamada de projeção** (reuniões 210, 211, 212). Exemplo: “As projeções para 2019 e 2020 mantiveram-se em torno de 4,25% e 4,0%, respectivamente; e”
- **Horizonte datado por outra frase** (reuniões 248). Exemplo: “horizonte de seis trimestres à frente, que suaviza o efeito ano-calendário, mas incorpora os impactos secundários das medidas tributárias que incidem entre 2022 e o primeiro trimestre de 2023, a projeção de inflação acumulada em doze meses situa-se em 3,5%”
- **Meta citada em frase de projeção** (reuniões 202). Exemplo: “No cenário de mercado, a projeção para 2017 manteve-se praticamente inalterada em torno de 4,9% e a projeção para 2018 aumentou para aproximadamente 4,7% – ambas acima da meta para a inflação para esses dois anos-calendário, de 4,5%.”
- **Projeção dita em relação à meta** (reuniões 200, 201). Exemplo: “2017 encontra-se em torno da meta de 4,5%”
- **Um número para dois cenários** (reuniões 201, 202, 203, 264). Exemplo: “2016 nos cenários de referência e mercado subiram desde sua última reunião e encontram-se em torno de 7,3%”
- **Valor dito por referência** (reuniões 206, 208, 216, 218, 224, 225, 226, 240). Exemplo: “nesse nível até o final de 2018”

## Horizonte relevante

Marcado em 24 reuniões (248, 249, 250, 251, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283), em que o comunicado diz qual é. Em outras 58, ele só diz o que o horizonte relevante "inclui": nelas, o campo fica vazio.

## Valores por reunião

| Reunião | Data | Tabela | Texto | Nota | Total | Excluídos | Divergências |
|---|---|---|---|---|---|---|---|
| 200 | 20/7/2016 | 0 | 2 | 0 | 2 | 2 | 0 |
| 201 | 31/8/2016 | 0 | 4 | 0 | 4 | 4 | 0 |
| 202 | 19/10/2016 | 0 | 6 | 0 | 6 | 6 | 0 |
| 203 | 30/11/2016 | 0 | 6 | 0 | 6 | 5 | 0 |
| 204 | 11/1/2017 | 0 | 4 | 0 | 4 | 7 | 0 |
| 205 | 22/2/2017 | 0 | 4 | 0 | 4 | 5 | 0 |
| 206 | 12/4/2017 | 0 | 4 | 0 | 4 | 8 | 0 |
| 207 | 31/5/2017 | 0 | 4 | 0 | 4 | 8 | 0 |
| 208 | 26/7/2017 | 0 | 4 | 0 | 4 | 9 | 0 |
| 209 | 6/9/2017 | 0 | 5 | 0 | 5 | 9 | 0 |
| 210 | 25/10/2017 | 0 | 6 | 0 | 6 | 9 | 0 |
| 211 | 6/12/2017 | 0 | 6 | 0 | 6 | 9 | 0 |
| 212 | 7/2/2018 | 0 | 4 | 0 | 4 | 8 | 0 |
| 213 | 21/3/2018 | 0 | 4 | 0 | 4 | 8 | 0 |
| 214 | 16/5/2018 | 0 | 10 | 0 | 10 | 4 | 1 |
| 215 | 20/6/2018 | 0 | 10 | 0 | 10 | 5 | 0 |
| 216 | 1/8/2018 | 0 | 10 | 0 | 10 | 4 | 0 |
| 217 | 19/9/2018 | 0 | 10 | 0 | 10 | 5 | 0 |
| 218 | 31/10/2018 | 0 | 14 | 0 | 14 | 6 | 0 |
| 219 | 12/12/2018 | 0 | 14 | 0 | 14 | 6 | 0 |
| 220 | 6/2/2019 | 0 | 10 | 0 | 10 | 5 | 0 |
| 221 | 20/3/2019 | 0 | 10 | 0 | 10 | 5 | 0 |
| 222 | 8/5/2019 | 0 | 10 | 0 | 10 | 5 | 0 |
| 223 | 19/6/2019 | 0 | 10 | 0 | 10 | 5 | 0 |
| 224 | 31/7/2019 | 0 | 10 | 0 | 10 | 7 | 0 |
| 225 | 18/9/2019 | 0 | 12 | 0 | 12 | 7 | 0 |
| 226 | 30/10/2019 | 0 | 13 | 0 | 13 | 7 | 0 |
| 227 | 11/12/2019 | 0 | 14 | 0 | 14 | 6 | 0 |
| 228 | 5/2/2020 | 0 | 9 | 0 | 9 | 5 | 0 |
| 229 | 18/3/2020 | 0 | 9 | 0 | 9 | 6 | 0 |
| 230 | 6/5/2020 | 0 | 10 | 0 | 10 | 6 | 0 |
| 231 | 17/6/2020 | 0 | 9 | 0 | 9 | 6 | 0 |
| 232 | 5/8/2020 | 0 | 12 | 0 | 12 | 6 | 0 |
| 233 | 16/9/2020 | 0 | 12 | 0 | 12 | 5 | 0 |
| 234 | 28/10/2020 | 0 | 12 | 0 | 12 | 6 | 0 |
| 235 | 9/12/2020 | 0 | 12 | 0 | 12 | 6 | 0 |
| 236 | 20/1/2021 | 0 | 5 | 0 | 5 | 5 | 0 |
| 237 | 17/3/2021 | 0 | 7 | 0 | 7 | 7 | 0 |
| 238 | 5/5/2021 | 0 | 7 | 0 | 7 | 6 | 0 |
| 239 | 16/6/2021 | 0 | 7 | 0 | 7 | 6 | 0 |
| 240 | 4/8/2021 | 0 | 10 | 0 | 10 | 6 | 0 |
| 241 | 22/9/2021 | 0 | 10 | 0 | 10 | 6 | 0 |
| 242 | 27/10/2021 | 0 | 11 | 0 | 11 | 6 | 0 |
| 243 | 8/12/2021 | 0 | 11 | 0 | 11 | 6 | 0 |
| 244 | 2/2/2022 | 0 | 8 | 0 | 8 | 5 | 0 |
| 245 | 16/3/2022 | 0 | 11 | 1 | 12 | 5 | 0 |
| 246 | 4/5/2022 | 0 | 7 | 0 | 7 | 5 | 0 |
| 247 | 15/6/2022 | 0 | 12 | 0 | 12 | 6 | 0 |
| 248 | 3/8/2022 | 0 | 12 | 0 | 12 | 6 | 0 |
| 249 | 21/9/2022 | 0 | 9 | 0 | 9 | 5 | 0 |
| 250 | 26/10/2022 | 0 | 9 | 0 | 9 | 5 | 0 |
| 251 | 7/12/2022 | 0 | 9 | 0 | 9 | 5 | 0 |
| 252 | 1/2/2023 | 0 | 8 | 2 | 10 | 4 | 0 |
| 253 | 22/3/2023 | 0 | 8 | 2 | 10 | 3 | 0 |
| 254 | 3/5/2023 | 0 | 6 | 2 | 8 | 3 | 0 |
| 255 | 21/6/2023 | 0 | 4 | 2 | 6 | 3 | 0 |
| 256 | 2/8/2023 | 0 | 6 | 2 | 8 | 7 | 0 |
| 257 | 20/9/2023 | 0 | 6 | 2 | 8 | 5 | 0 |
| 258 | 1/11/2023 | 0 | 6 | 2 | 8 | 5 | 0 |
| 259 | 13/12/2023 | 0 | 6 | 2 | 8 | 5 | 0 |
| 260 | 31/1/2024 | 0 | 4 | 2 | 6 | 4 | 0 |
| 261 | 20/3/2024 | 0 | 4 | 2 | 6 | 4 | 0 |
| 262 | 8/5/2024 | 0 | 4 | 2 | 6 | 4 | 0 |
| 263 | 19/6/2024 | 0 | 6 | 2 | 8 | 3 | 0 |
| 264 | 31/7/2024 | 0 | 2 | 9 | 11 | 3 | 0 |
| 265 | 18/9/2024 | 9 | 1 | 2 | 12 | 4 | 0 |
| 266 | 6/11/2024 | 9 | 1 | 2 | 12 | 4 | 0 |
| 267 | 11/12/2024 | 9 | 1 | 2 | 12 | 4 | 0 |
| 268 | 29/1/2025 | 6 | 1 | 2 | 9 | 4 | 0 |
| 269 | 19/3/2025 | 6 | 1 | 2 | 9 | 4 | 0 |
| 270 | 7/5/2025 | 6 | 1 | 2 | 9 | 4 | 0 |
| 271 | 18/6/2025 | 6 | 1 | 2 | 9 | 4 | 0 |
| 272 | 30/7/2025 | 9 | 1 | 2 | 12 | 3 | 0 |
| 273 | 17/9/2025 | 9 | 1 | 2 | 12 | 3 | 0 |
| 274 | 5/11/2025 | 9 | 1 | 2 | 12 | 3 | 0 |
| 275 | 10/12/2025 | 9 | 1 | 2 | 12 | 3 | 0 |
| 276 | 28/1/2026 | 6 | 1 | 2 | 9 | 3 | 0 |
| 277 | 18/3/2026 | 6 | 1 | 2 | 9 | 3 | 0 |
| 278 | 29/4/2026 | 6 | 1 | 2 | 9 | 3 | 0 |
| 279 | 17/6/2026 | 6 | 1 | 2 | 9 | 3 | 0 |
| 280 | 5/8/2026 | 9 | 1 | 2 | 12 | 3 | 0 |
| 281 | 16/9/2026 | 9 | 1 | 2 | 12 | 3 | 0 |
| 282 | 4/11/2026 | 9 | 1 | 2 | 12 | 3 | 0 |
| 283 | 9/12/2026 | 9 | 1 | 2 | 12 | 3 | 0 |
