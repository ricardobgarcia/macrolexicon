# Candidatos a moduladores das expressões acompanhadas

Gerado por `node tools/modifier-candidates.mjs`, na raiz do repositório, depois de `node build.mjs`. O comando reescreve este arquivo e o `moduladores-candidatos-2026-12.csv`; não edite os dois à mão.

Base: 84 comunicados, de jul 2016 (200) a dez 2026 (283), em português. São 14 expressões e 420 linhas (palavra e posição), das quais **226 são candidatas**. Este relatório conta e data palavras: não diz o que elas significam.

## Método

- **Fonte e janela:** os mesmos textos, frases e janelas das formulações do site: até 4 palavras antes e 5 depois da expressão, sem cruzar pontuação, com os mesmos cortes em conectivos. O script usa as ocorrências que `timeline()`, em `site/timeline.js`, já devolve.
- **Palavras contadas:** todas as da janela, em minúsculas, menos artigos, preposições, conjunções, contrações e pronomes demonstrativos, possessivos, pessoais e relativos. Advérbios, adjetivos, negações ("não", "sem") e quantificadores ficam. **Substantivos e verbos também ficam:** separá-los exigiria classificar as palavras. Números não contam.
- **Contagem:** em quantos comunicados a palavra aparece na janela, naquela posição. Duas vezes no mesmo comunicado contam uma.
- **Candidato:** palavra em pelo menos 3 comunicados na mesma posição. As demais estão só no CSV, que traz todas (as candidatas são as linhas com `n_comunicados` de 3 ou mais).
- **Agrupamento só pela forma:** plural e gênero do mesmo final de palavra ("maior/maiores", "elevado/elevados"). Os finais são reduzidos por regra: -ões, -ães e -ãos a -ão; -ais a -al; -áveis a -ável; -íveis a -ível; -éis a -el; -ns a -m; -res e -zes sem o -es; -s sem o -s; e -a a -o. Os acentos contam ("tem" e "têm" ficam separadas), e flexões de verbo não são reunidas.
- **Entradas e saídas:** como no site, a saída tem a data do primeiro comunicado sem a palavra ao lado da expressão. O asterisco (\*) indica que a própria expressão entrou ou saiu naquele comunicado. O número depois do ponto é o de comunicados seguidos.
- **Inglês, só para comparação:** até três palavras da janela em inglês que mais coincidem com a linha, nas mesmas frases (coeficiente de Dice sobre as frases), com o número de comunicados em comum. Não é tradução palavra a palavra e não decide nada.

## Resumo

| Expressão | Comunicados com a expressão | Palavras na janela | Candidatas |
|---|---:|---:|---:|
| [hiato do produto](#hiato-do-produto) | 32 | 13 | 7 |
| [mercado de trabalho](#mercado-de-trabalho) | 29 | 23 | 11 |
| [calibração](#calibração) | 7 | 23 | 8 |
| [ambiente externo](#ambiente-externo) | 84 | 58 | 34 |
| [serenidade](#serenidade) | 29 | 21 | 12 |
| [desancoragem](#desancoragem) | 32 | 35 | 17 |
| [ociosidade](#ociosidade) | 30 | 29 | 21 |
| [balanço de riscos](#balanço-de-riscos) | 71 | 64 | 27 |
| [estimulativa](#estimulativa) | 21 | 5 | 4 |
| [contracionista](#contracionista) | 34 | 34 | 22 |
| [reformas](#reformas) | 39 | 30 | 16 |
| [política fiscal](#política-fiscal) | 41 | 23 | 15 |
| [cautela](#cautela) | 40 | 49 | 27 |
| [vigilante](#vigilante) | 15 | 13 | 5 |

## hiato do produto

Em 32 comunicados. 7 candidatas; 6 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **mais** | depois | 30 | set 2022 (249) | set 2026 (281) | hiato do produto mais estreito que o utilizado (249); hiato do produto mais positivo (281) | more (15), tighter (15), positive (15) |
| **positivo** | depois | 18 | set 2024 (265) | nov 2026 (282) | reavaliação do hiato para o campo positivo (265); hiato do produto positivo (282) | positive (18), more (15), being (1) |
| **balanço** | depois | 13 | jun 2023 (255) | mai 2025 (270) | hiato do produto e do balanço de riscos (255); hiato do produto e do balanço de riscos (270) | — |
| **riscos** | depois | 13 | jun 2023 (255) | mai 2025 (270) | hiato do produto e do balanço de riscos (255); hiato do produto e do balanço de riscos (270) | — |
| **apertado** | depois | 11 | ago 2023 (256) | nov 2024 (266) | hiato do produto mais apertado (256); hiato do produto mais apertado (266) | tighter (11) |
| **estreito** | depois | 4 | set 2022 (249) | fev 2023 (252) | hiato do produto mais estreito que o utilizado (249); hiato do produto mais estreito que o utilizado (252) | currently (4), one (3), tighter (4) |
| **utilizado** | depois | 4 | set 2022 (249) | fev 2023 (252) | hiato do produto mais estreito que o utilizado (249); hiato do produto mais estreito que o utilizado (252) | currently (4), one (3), tighter (4) |

Entradas e saídas ao lado da expressão:

- **mais** (depois): entrou em set 2022 (249)\*, saiu em mar 2023 (253)\* · 4; voltou em ago 2023 (256), saiu em nov 2026 (282) · 26
- **positivo** (depois): entrou em set 2024 (265), saiu em dez 2026 (283)\* · 18
- **balanço** (depois): entrou em jun 2023 (255)\*, saiu em mai 2024 (262) · 7; voltou em set 2024 (265), saiu em jun 2025 (271) · 6
- **riscos** (depois): entrou em jun 2023 (255)\*, saiu em mai 2024 (262) · 7; voltou em set 2024 (265), saiu em jun 2025 (271) · 6
- **apertado** (depois): entrou em ago 2023 (256), saiu em dez 2024 (267) · 11
- **estreito** (depois): entrou em set 2022 (249)\*, saiu em mar 2023 (253)\* · 4
- **utilizado** (depois): entrou em set 2022 (249)\*, saiu em mar 2023 (253)\* · 4

## mercado de trabalho

Em 29 comunicados. 11 candidatas; 12 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **pressões** | antes | 14 | set 2024 (265) | jun 2026 (279) | pressões no mercado de trabalho (265); pressões no mercado de trabalho (279) | pressures (14) |
| **dinamismo** | depois | 13 | mai 2024 (262) | nov 2025 (274) | mercado de trabalho tem apresentado maior dinamismo (262); mercado de trabalho ainda mostra dinamismo (274) | strength (13), is (5), continues (4) |
| **ainda** | depois | 9 | mai 2025 (270) | jun 2026 (279) | mercado de trabalho ainda tem apresentado dinamismo (270); mercado de trabalho ainda com sinais de resiliência (279) | still (9), is (5), showing (4) |
| **mostra** | depois | 7 | jul 2025 (272) | abr 2026 (278) | mercado de trabalho ainda mostra dinamismo (272); mercado de trabalho ainda mostra sinais de resiliência (278) | still (6), shows (4), resilience (4) |
| **apresentado** | depois | 6 | mai 2024 (262) | jun 2025 (271) | mercado de trabalho tem apresentado maior dinamismo (262); mercado de trabalho ainda tem apresentado algum dinamismo (271) | exhibiting (4), has (4), been (3) |
| **tem** | depois | 6 | mai 2024 (262) | jun 2025 (271) | mercado de trabalho tem apresentado maior dinamismo (262); mercado de trabalho ainda tem apresentado algum dinamismo (271) | exhibiting (4), has (4), been (3) |
| **resiliência** | depois | 5 | dez 2025 (275) | jun 2026 (279) | mercado de trabalho mostra resiliência (275); mercado de trabalho ainda com sinais de resiliência (279) | shows (5), resilience (5), signals (4) |
| **apresentando** | depois | 4 | jun 2024 (263) | dez 2024 (267) | mercado de trabalho segue apresentando dinamismo maior (263); mercado de trabalho segue apresentando dinamismo (267) | continues (4), exhibit (4), more (2) |
| **maior** | depois | 4 | mai 2024 (262) | set 2024 (265) | mercado de trabalho tem apresentado maior dinamismo (262); mercado de trabalho tem apresentado dinamismo maior (265) | more (4), continues (2), exhibit (2) |
| **segue** | depois | 4 | jun 2024 (263) | dez 2024 (267) | mercado de trabalho segue apresentando dinamismo maior (263); mercado de trabalho segue apresentando dinamismo (267) | continues (4), exhibit (4), more (2) |
| **sinais** | depois | 4 | jan 2026 (276) | jun 2026 (279) | mercado de trabalho ainda mostra sinais de resiliência (276); mercado de trabalho ainda com sinais de resiliência (279) | signals (4), shows (4), resilience (4) |

Entradas e saídas ao lado da expressão:

- **pressões** (antes): entrou em set 2024 (265), saiu em dez 2024 (267) · 2; voltou em jan 2025 (268), saiu em ago 2026 (280) · 12
- **dinamismo** (depois): entrou em mai 2024 (262)\*, saiu em dez 2025 (275) · 13
- **ainda** (depois): entrou em mai 2025 (270), saiu em dez 2025 (275) · 5; voltou em jan 2026 (276), saiu em ago 2026 (280) · 4
- **mostra** (depois): entrou em jul 2025 (272), saiu em jun 2026 (279) · 7
- **apresentado** (depois): entrou em mai 2024 (262)\*, saiu em jun 2024 (263) · 1; voltou em set 2024 (265), saiu em nov 2024 (266) · 1; voltou em jan 2025 (268), saiu em jul 2025 (272) · 4
- **tem** (depois): entrou em mai 2024 (262)\*, saiu em jun 2024 (263) · 1; voltou em set 2024 (265), saiu em nov 2024 (266) · 1; voltou em jan 2025 (268), saiu em jul 2025 (272) · 4
- **resiliência** (depois): entrou em dez 2025 (275), saiu em ago 2026 (280) · 5
- **apresentando** (depois): entrou em jun 2024 (263), saiu em set 2024 (265) · 2; voltou em nov 2024 (266), saiu em jan 2025 (268) · 2
- **maior** (depois): entrou em mai 2024 (262)\*, saiu em nov 2024 (266) · 4
- **segue** (depois): entrou em jun 2024 (263), saiu em set 2024 (265) · 2; voltou em nov 2024 (266), saiu em jan 2025 (268) · 2
- **sinais** (depois): entrou em jan 2026 (276), saiu em ago 2026 (280) · 4

## calibração

Em 7 comunicados. 8 candidatas; 15 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **ciclo** | antes | 5 | mar 2026 (277) | set 2026 (281) | início ao ciclo de calibração da política monetária (277); total do ciclo de calibração será estabelecida à luz (281) | cycle (5), magnitude (3), monetary (3) |
| **monetária/monetário** | depois | 4 | mai 2025 (270) | jun 2026 (279) | calibragem do aperto monetário apropriado seguirá (270); sequência ao ciclo de calibração da política monetária (279) | monetary (3), policy (3), cycle (3) |
| **estabelecida** | depois | 3 | jun 2026 (279) | set 2026 (281) | total do ciclo de calibração será estabelecida à luz (279); total do ciclo de calibração será estabelecida à luz (281) | magnitude (3), total (3), cycle (3) |
| **juros** | depois | 3 | jan 2026 (276) | abr 2026 (278) | estratégia envolve calibração do nível de juros (276); futuros do processo de calibração da taxa básica de juros (278) | interest (3), rate (3), incorporate (2) |
| **luz** | depois | 3 | jun 2026 (279) | set 2026 (281) | total do ciclo de calibração será estabelecida à luz (279); total do ciclo de calibração será estabelecida à luz (281) | magnitude (3), total (3), cycle (3) |
| **política** | depois | 3 | mar 2026 (277) | jun 2026 (279) | início ao ciclo de calibração da política monetária (277); sequência ao ciclo de calibração da política monetária (279) | monetary (3), policy (3), cycle (3) |
| **será** | depois | 3 | jun 2026 (279) | set 2026 (281) | total do ciclo de calibração será estabelecida à luz (279); total do ciclo de calibração será estabelecida à luz (281) | magnitude (3), total (3), cycle (3) |
| **total** | antes | 3 | jun 2026 (279) | set 2026 (281) | total do ciclo de calibração será estabelecida à luz (279); total do ciclo de calibração será estabelecida à luz (281) | magnitude (3), total (3), cycle (3) |

Entradas e saídas ao lado da expressão:

- **ciclo** (antes): entrou em mar 2026 (277), saiu em nov 2026 (282)\* · 5
- **monetária/monetário** (depois): entrou em mai 2025 (270)\*, saiu em jun 2025 (271)\* · 1; voltou em mar 2026 (277), saiu em ago 2026 (280) · 3
- **estabelecida** (depois): entrou em jun 2026 (279), saiu em nov 2026 (282)\* · 3
- **juros** (depois): entrou em jan 2026 (276)\*, saiu em jun 2026 (279) · 3
- **luz** (depois): entrou em jun 2026 (279), saiu em nov 2026 (282)\* · 3
- **política** (depois): entrou em mar 2026 (277), saiu em ago 2026 (280) · 3
- **será** (depois): entrou em jun 2026 (279), saiu em nov 2026 (282)\* · 3
- **total** (antes): entrou em jun 2026 (279), saiu em nov 2026 (282)\* · 3

## ambiente externo

Em 84 comunicados. 34 candidatas; 24 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **desafiador** | depois | 20 | mai 2018 (214) | mar 2025 (269) | cenário externo tornou-se mais desafiador e apresentou (214); ambiente externo permanece desafiador (269) | challenging (20), remains (11), more (2) |
| **economias** | depois | 20 | set 2017 (209) | fev 2020 (228) | reversão do corrente cenário externo favorável para economias emergentes (209); deterioração do cenário externo para economias emergentes (228) | economies (15), emerging (15), deteriorates (8) |
| **emergentes** | depois | 20 | set 2017 (209) | fev 2020 (228) | reversão do corrente cenário externo favorável para economias emergentes (209); deterioração do cenário externo para economias emergentes (228) | economies (15), emerging (15), deteriorates (8) |
| **incerto** | depois | 17 | ago 2023 (256) | set 2026 (281) | ambiente externo mostra-se incerto (256); ambiente externo permanece incerto (281) | uncertain (17), remains (10), domestic (3) |
| **adverso** | depois | 16 | jun 2019 (223) | dez 2026 (283) | cenário externo mostra-se menos adverso (223); ambiente externo mantem-se adverso (283) | adverse (13), remains (10), volatile (4) |
| **permanece** | depois | 15 | set 2018 (217) | set 2026 (281) | cenário externo permanece desafiador (217); ambiente externo permanece incerto (281) | remains (15), challenging (11), uncertain (4) |
| **deterioração** | antes | 13 | ago 2018 (216) | mar 2020 (229) | deterioração do cenário externo para economias emergentes (216); deterioração do cenário externo ou frustrações em relação (229) | deteriorates (8), economies (8), emerging (8) |
| **mostra-se** | depois | 8 | jun 2019 (223) | mai 2025 (270) | cenário externo mostra-se menos adverso (223); ambiente externo mostra-se adverso e particularmente incerto (270) | become (3), is (3), less (2) |
| **reversão** | antes | 8 | set 2017 (209) | jul 2019 (224) | reversão do corrente cenário externo favorável para economias emergentes (209); reversão do cenário externo benigno para economias emergentes (224) | current (5), benign (5), economies (7) |
| **avalia** | antes | 7 | mai 2024 (262) | mar 2025 (269) | avalia que o cenário global incerto e o cenário doméstico (262); Comitê avalia que o cenário externo segue exigindo cautela por parte (269) | judges (7), committee (6), caution (3) |
| **favorável** | depois | 7 | mai 2017 (207) | mar 2018 (213) | cenário externo tem se mostrado favorável (207); cenário externo tem se mostrado favorável (213) | been (6), favorable (6), current (5) |
| **mais** | depois | 7 | mai 2018 (214) | nov 2026 (282) | cenário externo tornou-se mais desafiador e apresentou (214); ambiente externo tornou-se mais adverso (282) | more (7), became (3), become (2) |
| **mantém-se** | depois | 7 | ago 2022 (248) | jun 2025 (271) | ambiente externo mantém-se adverso e volátil (248); ambiente externo mantém-se adverso e particularmente incerto (271) | adverse (7), volatile (4), remains (7) |
| **mostrado** | depois | 7 | mai 2017 (207) | mar 2018 (213) | cenário externo tem se mostrado favorável (207); cenário externo tem se mostrado favorável (213) | been (6), favorable (6), has (6) |
| **segue** | depois | 7 | fev 2023 (252) | mar 2025 (269) | ambiente externo segue marcado pela perspectiva (252); Comitê avalia que o cenário externo segue exigindo cautela por parte (269) | continues (4), caution (3), require (3) |
| **tem** | depois | 7 | mai 2017 (207) | mar 2018 (213) | cenário externo tem se mostrado favorável (207); cenário externo tem se mostrado favorável (213) | been (6), favorable (6), has (6) |
| **volátil** | depois | 7 | ago 2022 (248) | mar 2024 (261) | ambiente externo mantém-se adverso e volátil (248); ambiente externo segue volátil (261) | volatile (7), adverse (4), remains (7) |
| **comitê** | antes | 6 | jul 2024 (264) | mar 2025 (269) | Comitê avalia que o cenário externo (264); Comitê avalia que o cenário externo segue exigindo cautela por parte (269) | committee (6), judges (6), caution (3) |
| **mantém** | depois | 6 | mai 2023 (254) | jan 2026 (276) | ambiente externo se mantém adverso (254); ambiente externo ainda se mantém incerto (276) | still (3), remains (6), uncertain (4) |
| **corrente** | antes | 5 | set 2017 (209) | mar 2018 (213) | reversão do corrente cenário externo favorável para economias emergentes (209); reversão do corrente cenário externo favorável para economias emergentes (213) | current (5), benign (5), economies (5) |
| **ainda** | depois | 3 | nov 2025 (274) | jan 2026 (276) | ambiente externo ainda se mantém incerto (274); ambiente externo ainda se mantém incerto (276) | still (3), uncertain (3), remains (3) |
| **apresentou** | depois | 3 | mai 2018 (214) | ago 2018 (216) | cenário externo tornou-se mais desafiador e apresentou (214); cenário externo apresentou certa acomodação no período (216) | showed (2), accommodation (1), recently (1) |
| **cautela** | depois | 3 | dez 2024 (267) | mar 2025 (269) | Comitê avalia que o cenário externo segue exigindo cautela por parte (267); Comitê avalia que o cenário externo segue exigindo cautela por parte (269) | caution (3), require (3), continues (3) |
| **cenário** | depois | 3 | mai 2024 (262) | jul 2024 (264) | avalia que o cenário global incerto e o cenário doméstico (262); destacando que o cenário global incerto e o cenário doméstico (264) | domestic (3), scenario (3), highlighting (2) |
| **dificultar** | depois | 3 | jan 2017 (204) | abr 2017 (206) | grau de incerteza no cenário externo pode dificultar o processo (204); grau de incerteza no cenário externo pode dificultar o processo (206) | difficult (3), disinflation (3), highly (3) |
| **doméstico** | depois | 3 | mai 2024 (262) | jul 2024 (264) | avalia que o cenário global incerto e o cenário doméstico (262); destacando que o cenário global incerto e o cenário doméstico (264) | domestic (3), scenario (3), highlighting (2) |
| **exigindo** | depois | 3 | dez 2024 (267) | mar 2025 (269) | Comitê avalia que o cenário externo segue exigindo cautela por parte (267); Comitê avalia que o cenário externo segue exigindo cautela por parte (269) | caution (3), require (3), continues (3) |
| **grau** | antes | 3 | jan 2017 (204) | abr 2017 (206) | grau de incerteza no cenário externo pode dificultar o processo (204); grau de incerteza no cenário externo pode dificultar o processo (206) | difficult (3), disinflation (3), highly (3) |
| **incerteza** | antes | 3 | jan 2017 (204) | abr 2017 (206) | grau de incerteza no cenário externo pode dificultar o processo (204); grau de incerteza no cenário externo pode dificultar o processo (206) | difficult (3), disinflation (3), highly (3) |
| **parte** | depois | 3 | dez 2024 (267) | mar 2025 (269) | Comitê avalia que o cenário externo segue exigindo cautela por parte (267); Comitê avalia que o cenário externo segue exigindo cautela por parte (269) | caution (3), require (3), continues (3) |
| **pode** | depois | 3 | jan 2017 (204) | abr 2017 (206) | grau de incerteza no cenário externo pode dificultar o processo (204); grau de incerteza no cenário externo pode dificultar o processo (206) | difficult (3), disinflation (3), highly (3) |
| **processo** | depois | 3 | jan 2017 (204) | abr 2017 (206) | grau de incerteza no cenário externo pode dificultar o processo (204); grau de incerteza no cenário externo pode dificultar o processo (206) | difficult (3), disinflation (3), highly (3) |
| **seguiu** | depois | 3 | jun 2018 (215) | jun 2022 (247) | cenário externo seguiu mais desafiador e apresentou (215); ambiente externo seguiu se deteriorando (247) | deteriorated (2), further (2), remained (1) |
| **tornou-se** | depois | 3 | mai 2018 (214) | nov 2026 (282) | cenário externo tornou-se mais desafiador e apresentou (214); ambiente externo tornou-se mais adverso (282) | became (2), more (3), become (1) |

Entradas e saídas ao lado da expressão:

- **desafiador** (depois): entrou em mai 2018 (214), saiu em ago 2018 (216) · 2; voltou em set 2018 (217), saiu em jun 2019 (223) · 6; voltou em nov 2023 (258), saiu em mai 2025 (270) · 12
- **economias** (depois): entrou em set 2017 (209), saiu em mar 2020 (229) · 20
- **emergentes** (depois): entrou em set 2017 (209), saiu em mar 2020 (229) · 20
- **incerto** (depois): entrou em ago 2023 (256), saiu em nov 2023 (258) · 2; voltou em mai 2024 (262), saiu em set 2024 (265) · 3; voltou em mai 2025 (270), saiu em nov 2026 (282) · 12
- **adverso** (depois): entrou em jun 2019 (223), saiu em jul 2019 (224) · 1; voltou em ago 2022 (248), saiu em fev 2023 (252) · 4; voltou em mai 2023 (254), saiu em ago 2023 (256) · 2; voltou em nov 2023 (258), saiu em dez 2023 (259) · 1; voltou em mai 2024 (262), saiu em set 2024 (265) · 3; voltou em mai 2025 (270), saiu em set 2025 (273) · 3; voltou em nov 2026 (282), está no mais recente · 2
- **permanece** (depois): entrou em set 2018 (217), saiu em jun 2019 (223) · 6; voltou em set 2024 (265), saiu em mai 2025 (270) · 5; voltou em abr 2026 (278), saiu em nov 2026 (282) · 4
- **deterioração** (antes): entrou em ago 2018 (216), saiu em jul 2019 (224) · 8; voltou em set 2019 (225), saiu em mai 2020 (230) · 5
- **mostra-se** (depois): entrou em jun 2019 (223), saiu em set 2019 (225) · 2; voltou em ago 2023 (256), saiu em jan 2024 (260) · 4; voltou em mai 2024 (262), saiu em jun 2024 (263) · 1; voltou em mai 2025 (270), saiu em jun 2025 (271) · 1
- **reversão** (antes): entrou em set 2017 (209), saiu em ago 2018 (216) · 7; voltou em jul 2019 (224), saiu em set 2019 (225) · 1
- **avalia** (antes): entrou em mai 2024 (262), saiu em jun 2024 (263) · 1; voltou em jul 2024 (264), saiu em mai 2025 (270) · 6
- **favorável** (depois): entrou em mai 2017 (207), saiu em mai 2018 (214) · 7
- **mais** (depois): entrou em mai 2018 (214), saiu em ago 2018 (216) · 2; voltou em set 2023 (257), saiu em nov 2023 (258) · 1; voltou em mai 2024 (262), saiu em jun 2024 (263) · 1; voltou em jul 2025 (272), saiu em set 2025 (273) · 1; voltou em mar 2026 (277), saiu em abr 2026 (278) · 1; voltou em nov 2026 (282), saiu em dez 2026 (283) · 1
- **mantém-se** (depois): entrou em ago 2022 (248), saiu em fev 2023 (252) · 4; voltou em jun 2024 (263), saiu em set 2024 (265) · 2; voltou em jun 2025 (271), saiu em jul 2025 (272) · 1
- **mostrado** (depois): entrou em mai 2017 (207), saiu em mai 2018 (214) · 7
- **segue** (depois): entrou em fev 2023 (252), saiu em mar 2023 (253) · 1; voltou em dez 2023 (259), saiu em mai 2024 (262) · 3; voltou em dez 2024 (267), saiu em mai 2025 (270) · 3
- **tem** (depois): entrou em mai 2017 (207), saiu em mai 2018 (214) · 7
- **volátil** (depois): entrou em ago 2022 (248), saiu em fev 2023 (252) · 4; voltou em dez 2023 (259), saiu em mai 2024 (262) · 3
- **comitê** (antes): entrou em jul 2024 (264), saiu em mai 2025 (270) · 6
- **mantém** (depois): entrou em mai 2023 (254), saiu em ago 2023 (256) · 2; voltou em set 2025 (273), saiu em mar 2026 (277) · 4
- **corrente** (antes): entrou em set 2017 (209), saiu em mai 2018 (214) · 5
- **ainda** (depois): entrou em nov 2025 (274), saiu em mar 2026 (277) · 3
- **apresentou** (depois): entrou em mai 2018 (214), saiu em set 2018 (217) · 3
- **cautela** (depois): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3
- **cenário** (depois): entrou em mai 2024 (262), saiu em set 2024 (265) · 3
- **dificultar** (depois): entrou em jan 2017 (204), saiu em mai 2017 (207) · 3
- **doméstico** (depois): entrou em mai 2024 (262), saiu em set 2024 (265) · 3
- **exigindo** (depois): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3
- **grau** (antes): entrou em jan 2017 (204), saiu em mai 2017 (207) · 3
- **incerteza** (antes): entrou em jan 2017 (204), saiu em mai 2017 (207) · 3
- **parte** (depois): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3
- **pode** (depois): entrou em jan 2017 (204), saiu em mai 2017 (207) · 3
- **processo** (depois): entrou em jan 2017 (204), saiu em mai 2017 (207) · 3
- **seguiu** (depois): entrou em jun 2018 (215), saiu em ago 2018 (216) · 1; voltou em mai 2022 (246), saiu em ago 2022 (248) · 2
- **tornou-se** (depois): entrou em mai 2018 (214), saiu em jun 2018 (215) · 1; voltou em mar 2026 (277), saiu em abr 2026 (278) · 1; voltou em nov 2026 (282), saiu em dez 2026 (283) · 1

## serenidade

Em 29 comunicados. 12 candidatas; 9 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **condução** | depois | 18 | mai 2023 (254) | dez 2026 (283) | serenidade na condução da política monetária (254); demandando serenidade e cautela na sua condução (283) | conduct (15), moderation (9), requires (11) |
| **demanda** | antes | 11 | ago 2023 (256) | set 2026 (281) | demanda serenidade e moderação na condução (256); demanda serenidade e cautela na condução (281) | moderation (9), conduct (11), requires (11) |
| **moderação** | depois | 9 | ago 2023 (256) | jul 2024 (264) | demanda serenidade e moderação na condução (256); demanda serenidade e moderação na condução (264) | moderation (9), conduct (9), requires (9) |
| **avaliação** | depois | 7 | mar 2022 (245) | dez 2022 (251) | momento exige serenidade para avaliação da extensão (245); requer serenidade na avaliação dos riscos (251) | evaluating (6), risks (6), current (5) |
| **cautela** | depois | 7 | mar 2026 (277) | dez 2026 (283) | Comitê reafirma serenidade e cautela na condução (277); demandando serenidade e cautela na sua condução (283) | cautiousness (7), committee (3), conduction (3) |
| **requer** | antes | 6 | mai 2022 (246) | dez 2022 (251) | volátil requer serenidade na avaliação dos riscos (246); requer serenidade na avaliação dos riscos (251) | evaluating (6), risks (6), current (5) |
| **riscos** | depois | 6 | mai 2022 (246) | dez 2022 (251) | volátil requer serenidade na avaliação dos riscos (246); requer serenidade na avaliação dos riscos (251) | evaluating (6), risks (6), current (5) |
| **comitê** | antes | 3 | mar 2026 (277) | jun 2026 (279) | Comitê reafirma serenidade e cautela na condução (277); Comitê reafirma serenidade e cautela na condução (279) | committee (3), conduction (3), reaffirms (3) |
| **decisões** | depois | 3 | fev 2019 (220) | mai 2019 (222) | serenidade e perseverança nas decisões (220); serenidade e perseverança nas decisões (222) | — |
| **perseverança** | depois | 3 | fev 2019 (220) | mai 2019 (222) | serenidade e perseverança nas decisões (220); serenidade e perseverança nas decisões (222) | — |
| **reafirma** | antes | 3 | mar 2026 (277) | jun 2026 (279) | Comitê reafirma serenidade e cautela na condução (277); Comitê reafirma serenidade e cautela na condução (279) | committee (3), conduction (3), reaffirms (3) |
| **volátil** | antes | 3 | mai 2022 (246) | ago 2022 (248) | volátil requer serenidade na avaliação dos riscos (246); volátil requer serenidade na avaliação dos riscos (248) | current (3), scenario (3), volatile (3) |

Entradas e saídas ao lado da expressão:

- **condução** (depois): entrou em mai 2023 (254)\*, saiu em set 2024 (265)\* · 11; voltou em mar 2026 (277), está no mais recente · 7
- **demanda** (antes): entrou em ago 2023 (256), saiu em set 2024 (265)\* · 9; voltou em ago 2026 (280), saiu em nov 2026 (282) · 2
- **moderação** (depois): entrou em ago 2023 (256), saiu em set 2024 (265)\* · 9
- **avaliação** (depois): entrou em mar 2022 (245)\*, saiu em fev 2023 (252)\* · 7
- **cautela** (depois): entrou em mar 2026 (277), está no mais recente · 7
- **requer** (antes): entrou em mai 2022 (246), saiu em fev 2023 (252)\* · 6
- **riscos** (depois): entrou em mai 2022 (246), saiu em fev 2023 (252)\* · 6
- **comitê** (antes): entrou em mar 2026 (277), saiu em ago 2026 (280) · 3
- **decisões** (depois): entrou em fev 2019 (220)\*, saiu em jun 2019 (223)\* · 3
- **perseverança** (depois): entrou em fev 2019 (220)\*, saiu em jun 2019 (223)\* · 3
- **reafirma** (antes): entrou em mar 2026 (277), saiu em ago 2026 (280) · 3
- **volátil** (antes): entrou em mai 2022 (246), saiu em set 2022 (249) · 3

## desancoragem

Em 32 comunicados. 17 candidatas; 18 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **expectativas** | depois | 30 | out 2021 (242) | dez 2026 (283) | elevaram o risco de desancoragem das expectativas de inflação (242); desancoragem das expectativas de inflação (283) | expectations (30), inflation (27), period (19) |
| **inflação** | depois | 25 | out 2021 (242) | dez 2026 (283) | elevaram o risco de desancoragem das expectativas de inflação (242); desancoragem das expectativas de inflação (283) | inflation (25), period (19), prolonged (19) |
| **expectativas** | antes | 18 | mar 2023 (253) | jun 2026 (279) | expectativas de inflação desancoradas em relação às metas (253); sendo marcado por expectativas desancoradas (279) | marked (10), expectations (18), environment (7) |
| **marcado** | antes | 13 | dez 2024 (267) | jun 2026 (279) | recente é marcado por desancoragem adicional das expectativas de inflação (267); sendo marcado por expectativas desancoradas (279) | marked (13), inflation (13), additional (3) |
| **sendo** | antes | 10 | mai 2025 (270) | jun 2026 (279) | sendo marcado por expectativas desancoradas (270); sendo marcado por expectativas desancoradas (279) | marked (10), inflation (10), expectations (10) |
| **prazos/prazo** | depois | 8 | dez 2021 (243) | mai 2023 (254) | risco de desancoragem das expectativas para prazos mais (243); avalia que a desancoragem das expectativas de longo prazo (254) | long-term (8), risk (6), judges (2) |
| **risco** | antes | 7 | out 2021 (242) | ago 2022 (248) | elevaram o risco de desancoragem das expectativas de inflação (242); risco de desancoragem das expectativas para prazos mais (248) | risk (7), long-term (6), elevated (2) |
| **mais** | depois | 6 | dez 2021 (243) | ago 2022 (248) | risco de desancoragem das expectativas para prazos mais (243); risco de desancoragem das expectativas para prazos mais (248) | risk (6), long-term (6), expectations (6) |
| **ambiente** | antes | 5 | jun 2025 (271) | dez 2025 (275) | ambiente de expectativas desancoradas (271); ambiente de expectativas desancoradas (275) | contractionary (5), requires (5), significantly (5) |
| **maior** | depois | 5 | mar 2023 (253) | jun 2024 (263) | desancoragem maior (253); expectativas desancoradas demandam maior cautela (263) | larger (3), persistent (3), long-term (3) |
| **adicional** | depois | 4 | dez 2024 (267) | ago 2026 (280) | recente é marcado por desancoragem adicional das expectativas de inflação (267); monitora com atenção a desancoragem adicional das expectativas de inflação (280) | additional (3), marked (3), further (1) |
| **atenção** | antes | 4 | ago 2026 (280) | dez 2026 (283) | monitora com atenção a desancoragem adicional das expectativas de inflação (280); monitora com atenção a desancoragem das expectativas de inflação (283) | closely (4), longer-term (4), monitoring (4) |
| **inflação** | antes | 4 | mar 2023 (253) | mai 2024 (262) | expectativas de inflação desancoradas em relação às metas (253); expectativas de inflação desancoradas e um cenário global desafiador (262) | continues (1), require (1), environment (2) |
| **monitora** | antes | 4 | ago 2026 (280) | dez 2026 (283) | monitora com atenção a desancoragem adicional das expectativas de inflação (280); monitora com atenção a desancoragem das expectativas de inflação (283) | closely (4), longer-term (4), monitoring (4) |
| **demandam** | depois | 3 | mai 2024 (262) | jul 2024 (264) | expectativas desancoradas demandam maior cautela (262); expectativas desancoradas demandam acompanhamento diligente e ainda (264) | expectations (3) |
| **é** | antes | 3 | dez 2024 (267) | mar 2025 (269) | recente é marcado por desancoragem adicional das expectativas de inflação (267); recente é marcado por desancoragem adicional das expectativas de inflação (269) | additional (3), marked (3), inflation (3) |
| **recente** | antes | 3 | dez 2024 (267) | mar 2025 (269) | recente é marcado por desancoragem adicional das expectativas de inflação (267); recente é marcado por desancoragem adicional das expectativas de inflação (269) | additional (3), marked (3), inflation (3) |

Entradas e saídas ao lado da expressão:

- **expectativas** (depois): entrou em out 2021 (242)\*, saiu em set 2022 (249)\* · 7; voltou em mar 2023 (253)\*, saiu em jun 2023 (255) · 2; voltou em jun 2024 (263), está no mais recente · 21
- **inflação** (depois): entrou em out 2021 (242)\*, saiu em mai 2022 (246) · 4; voltou em jun 2024 (263), está no mais recente · 21
- **expectativas** (antes): entrou em mar 2023 (253)\*, saiu em ago 2023 (256)\* · 3; voltou em mai 2024 (262)\*, saiu em dez 2024 (267) · 5; voltou em mai 2025 (270), saiu em ago 2026 (280) · 10
- **marcado** (antes): entrou em dez 2024 (267), saiu em ago 2026 (280) · 13
- **sendo** (antes): entrou em mai 2025 (270), saiu em ago 2026 (280) · 10
- **prazos/prazo** (depois): entrou em dez 2021 (243), saiu em set 2022 (249)\* · 6; voltou em mar 2023 (253)\*, saiu em jun 2023 (255) · 2
- **risco** (antes): entrou em out 2021 (242)\*, saiu em set 2022 (249)\* · 7
- **mais** (depois): entrou em dez 2021 (243), saiu em set 2022 (249)\* · 6
- **ambiente** (antes): entrou em jun 2025 (271), saiu em jan 2026 (276) · 5
- **maior** (depois): entrou em mar 2023 (253)\*, saiu em ago 2023 (256)\* · 3; voltou em mai 2024 (262)\*, saiu em jul 2024 (264) · 2
- **adicional** (depois): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3; voltou em ago 2026 (280), saiu em set 2026 (281) · 1
- **atenção** (antes): entrou em ago 2026 (280), está no mais recente · 4
- **inflação** (antes): entrou em mar 2023 (253)\*, saiu em ago 2023 (256)\* · 3; voltou em mai 2024 (262)\*, saiu em jun 2024 (263) · 1
- **monitora** (antes): entrou em ago 2026 (280), está no mais recente · 4
- **demandam** (depois): entrou em mai 2024 (262)\*, saiu em set 2024 (265) · 3
- **é** (antes): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3
- **recente** (antes): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3

Só chegam a 3 comunicados somando as duas posições: elevado (4). Não foram marcadas.

## ociosidade

Em 30 comunicados. 21 candidatas; 8 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **nível** | antes | 26 | jul 2016 (200) | jan 2021 (236) | alto nível de ociosidade (200); nível de ociosidade pode produzir trajetória de inflação (236) | may (24), economic (25), level (18) |
| **pode** | depois | 22 | jul 2016 (200) | jan 2021 (236) | nível de ociosidade na economia pode produzir desinflação (200); nível de ociosidade pode produzir trajetória de inflação (236) | may (21), continue (13), economic (21) |
| **produzir** | depois | 20 | jul 2016 (200) | jan 2021 (236) | nível de ociosidade na economia pode produzir desinflação (200); nível de ociosidade pode produzir trajetória de inflação (236) | may (19), economic (19), lead (9) |
| **trajetória** | depois | 20 | ago 2018 (216) | jan 2021 (236) | nível de ociosidade ainda elevado podem produzir trajetória (216); nível de ociosidade pode produzir trajetória de inflação (236) | may (20), continue (13), produce (13) |
| **elevado** | depois | 13 | ago 2018 (216) | fev 2020 (228) | nível de ociosidade ainda elevado podem produzir trajetória (216); nível de ociosidade elevado pode continuar produzindo trajetória (228) | lower-than-expected (10), high (13), level (13) |
| **economia** | depois | 9 | jul 2016 (200) | out 2018 (218) | nível de ociosidade na economia pode produzir desinflação (200); mitigados pelo grau de ociosidade na economia e pelas expectativas (218) | anchored (4), disinflation (4), expectations (4) |
| **inflação** | depois | 8 | mar 2020 (229) | jan 2021 (236) | nível de ociosidade pode produzir trajetória de inflação (229); nível de ociosidade pode produzir trajetória de inflação (236) | continue (8), produce (8), concentrated (4) |
| **prospectiva** | depois | 6 | set 2018 (217) | mai 2019 (222) | nível de ociosidade elevado pode produzir trajetória prospectiva (217); nível de ociosidade elevado pode produzir trajetória prospectiva (222) | lead (6), lower-than-expected (6), high (6) |
| **continuar** | depois | 5 | jun 2019 (223) | fev 2020 (228) | nível de ociosidade elevado pode continuar produzindo trajetória (223); nível de ociosidade elevado pode continuar produzindo trajetória (228) | continue (5), produce (5), high (5) |
| **desinflação** | depois | 5 | jul 2016 (200) | jan 2017 (204) | nível de ociosidade na economia pode produzir desinflação (200); elevado nível de ociosidade na economia podem produzir desinflação (204) | disinflation (4), level (5), can (1) |
| **presença** | antes | 5 | dez 2020 (235) | jun 2021 (239) | presença de ociosidade (235); Devido à presença de ociosidade (239) | bank (4), central (4), communication (4) |
| **produzindo** | depois | 5 | jun 2019 (223) | fev 2020 (228) | nível de ociosidade elevado pode continuar produzindo trajetória (223); nível de ociosidade elevado pode continuar produzindo trajetória (228) | continue (5), produce (5), high (5) |
| **concentrada** | depois | 4 | set 2020 (233) | jan 2021 (236) | notadamente quando essa ociosidade está concentrada no setor (233); notadamente quando essa ociosidade está concentrada no setor (236) | concentrated (4), is (4), service (4) |
| **está** | depois | 4 | set 2020 (233) | jan 2021 (236) | notadamente quando essa ociosidade está concentrada no setor (233); notadamente quando essa ociosidade está concentrada no setor (236) | concentrated (4), is (4), service (4) |
| **expectativas** | depois | 4 | jun 2018 (215) | out 2018 (218) | mitigados pelo grau de ociosidade na economia e pelas expectativas (215); mitigados pelo grau de ociosidade na economia e pelas expectativas (218) | anchored (4), expectations (4), inflation (4) |
| **grau** | antes | 4 | jun 2018 (215) | out 2018 (218) | mitigados pelo grau de ociosidade na economia e pelas expectativas (215); mitigados pelo grau de ociosidade na economia e pelas expectativas (218) | anchored (4), expectations (4), inflation (4) |
| **mitigados** | antes | 4 | jun 2018 (215) | out 2018 (218) | mitigados pelo grau de ociosidade na economia e pelas expectativas (215); mitigados pelo grau de ociosidade na economia e pelas expectativas (218) | anchored (4), expectations (4), inflation (4) |
| **notadamente** | antes | 4 | set 2020 (233) | jan 2021 (236) | notadamente quando essa ociosidade está concentrada no setor (233); notadamente quando essa ociosidade está concentrada no setor (236) | concentrated (4), is (4), service (4) |
| **setor** | depois | 4 | set 2020 (233) | jan 2021 (236) | notadamente quando essa ociosidade está concentrada no setor (233); notadamente quando essa ociosidade está concentrada no setor (236) | concentrated (4), is (4), service (4) |
| **alto** | antes | 3 | jul 2016 (200) | out 2016 (202) | alto nível de ociosidade (200); alto nível de ociosidade (202) | high (3), level (3), economic (2) |
| **podem** | depois | 3 | nov 2016 (203) | ago 2018 (216) | elevado nível de ociosidade na economia podem produzir desinflação (203); nível de ociosidade ainda elevado podem produzir trajetória (216) | disinflation (2), high (3), may (3) |

Entradas e saídas ao lado da expressão:

- **nível** (antes): já estava em jul 2016 (200), saiu em fev 2017 (205)\* · 5; voltou em ago 2018 (216), saiu em mar 2021 (237) · 21
- **pode** (depois): já estava em jul 2016 (200), saiu em nov 2016 (203) · 3; voltou em set 2018 (217), saiu em out 2019 (226) · 9; voltou em dez 2019 (227), saiu em mar 2021 (237) · 10
- **produzir** (depois): já estava em jul 2016 (200), saiu em fev 2017 (205)\* · 5; voltou em ago 2018 (216), saiu em jun 2019 (223) · 7; voltou em mar 2020 (229), saiu em mar 2021 (237) · 8
- **trajetória** (depois): entrou em ago 2018 (216), saiu em out 2019 (226) · 10; voltou em dez 2019 (227), saiu em mar 2021 (237) · 10
- **elevado** (depois): entrou em ago 2018 (216), saiu em mar 2020 (229) · 13
- **economia** (depois): já estava em jul 2016 (200), saiu em fev 2017 (205)\* · 5; voltou em jun 2018 (215)\*, saiu em dez 2018 (219) · 4
- **inflação** (depois): entrou em mar 2020 (229), saiu em mar 2021 (237) · 8
- **prospectiva** (depois): entrou em set 2018 (217), saiu em jun 2019 (223) · 6
- **continuar** (depois): entrou em jun 2019 (223), saiu em out 2019 (226) · 3; voltou em dez 2019 (227), saiu em mar 2020 (229) · 2
- **desinflação** (depois): já estava em jul 2016 (200), saiu em fev 2017 (205)\* · 5
- **presença** (antes): entrou em dez 2020 (235), saiu em ago 2021 (240)\* · 5
- **produzindo** (depois): entrou em jun 2019 (223), saiu em out 2019 (226) · 3; voltou em dez 2019 (227), saiu em mar 2020 (229) · 2
- **concentrada** (depois): entrou em set 2020 (233), saiu em mar 2021 (237) · 4
- **está** (depois): entrou em set 2020 (233), saiu em mar 2021 (237) · 4
- **expectativas** (depois): entrou em jun 2018 (215)\*, saiu em dez 2018 (219) · 4
- **grau** (antes): entrou em jun 2018 (215)\*, saiu em dez 2018 (219) · 4
- **mitigados** (antes): entrou em jun 2018 (215)\*, saiu em dez 2018 (219) · 4
- **notadamente** (antes): entrou em set 2020 (233), saiu em mar 2021 (237) · 4
- **setor** (depois): entrou em set 2020 (233), saiu em mar 2021 (237) · 4
- **alto** (antes): já estava em jul 2016 (200), saiu em nov 2016 (203) · 3
- **podem** (depois): entrou em nov 2016 (203), saiu em fev 2017 (205)\* · 2; voltou em ago 2018 (216), saiu em set 2018 (217) · 1

## balanço de riscos

Em 71 comunicados. 27 candidatas; 37 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **amplo** | depois | 66 | ago 2016 (201) | nov 2024 (266) | balanço de riscos e o amplo conjunto (201); balanço de riscos e o amplo conjunto (266) | current (5) |
| **conjunto** | depois | 66 | ago 2016 (201) | nov 2024 (266) | balanço de riscos e o amplo conjunto (201); balanço de riscos e o amplo conjunto (266) | current (5) |
| **expectativas** | depois | 24 | mai 2018 (214) | jun 2022 (247) | balanço de riscos e das projeções e expectativas (214); balanço de riscos e das projeções e expectativas (247) | — |
| **maior** | depois | 24 | mar 2020 (229) | fev 2023 (252) | balanço de riscos de variância maior (229); balanço de riscos com variância ainda maior (252) | higher-than-usual (24), variance (24), consistent (7) |
| **projeções** | depois | 24 | mai 2018 (214) | jun 2022 (247) | balanço de riscos e das projeções e expectativas (214); balanço de riscos e das projeções e expectativas (247) | — |
| **variância** | depois | 24 | mar 2020 (229) | fev 2023 (252) | balanço de riscos de variância maior (229); balanço de riscos com variância ainda maior (252) | higher-than-usual (24), variance (24), consistent (7) |
| **assimetria** | antes | 21 | out 2018 (218) | mar 2025 (269) | grau de assimetria do balanço de riscos diminuiu desde sua reunião anterior (218); assimetria altista no balanço de riscos para os cenários prospectivos (269) | asymmetry (16), upward (12), diminished (1) |
| **prospectiva/prospectivos** | depois | 21 | mai 2018 (214) | mar 2025 (269) | mudança recente no balanço de riscos para a inflação prospectiva (214); assimetria altista no balanço de riscos para os cenários prospectivos (269) | associated (14), convergence (4), is (5) |
| **altista** | antes | 17 | out 2020 (234) | mar 2025 (269) | assimetria altista no balanço de riscos (234); assimetria altista no balanço de riscos para os cenários prospectivos (269) | upward (12), asymmetry (12) |
| **inflação** | depois | 17 | mar 2018 (213) | jan 2021 (236) | balanço de riscos para a inflação (213); análise usual do balanço de riscos para a inflação prospectiva (236) | associated (14), is (7), convergence (4) |
| **prescreve** | depois | 12 | jun 2018 (215) | out 2019 (226) | balanço de riscos prescreve manutenção da taxa Selic (215); balanço de riscos prescreve ajuste no grau (226) | prescribes (12), keeping (9), rate (9) |
| **manutenção** | depois | 9 | jun 2018 (215) | jun 2019 (223) | balanço de riscos prescreve manutenção da taxa Selic (215); balanço de riscos prescreve manutenção da taxa Selic (223) | keeping (9), rate (9), selic (9) |
| **selic** | depois | 9 | jun 2018 (215) | jun 2019 (223) | balanço de riscos prescreve manutenção da taxa Selic (215); balanço de riscos prescreve manutenção da taxa Selic (223) | keeping (9), rate (9), selic (9) |
| **taxa** | depois | 9 | jun 2018 (215) | jun 2019 (223) | balanço de riscos prescreve manutenção da taxa Selic (215); balanço de riscos prescreve manutenção da taxa Selic (223) | keeping (9), rate (9), selic (9) |
| **ainda** | depois | 8 | mar 2022 (245) | fev 2023 (252) | balanço de riscos com variância ainda maior (245); balanço de riscos com variância ainda maior (252) | higher-than-usual (8), variance (8), consistent (4) |
| **alterar** | antes | 5 | mai 2018 (214) | out 2018 (218) | podem alterar o balanço de riscos ao reduzir as chances (214); alterar o balanço de riscos (218) | change (5), chances (1), may (1) |
| **atividade** | depois | 5 | mai 2018 (214) | out 2018 (218) | seu balanço de riscos e da atividade econômica (214); seu balanço de riscos e da atividade econômica (218) | — |
| **cenários** | depois | 5 | set 2024 (265) | mar 2025 (269) | assimetria altista em seu balanço de riscos para os cenários prospectivos (265); assimetria altista no balanço de riscos para os cenários prospectivos (269) | — |
| **econômica** | depois | 5 | mai 2018 (214) | out 2018 (218) | seu balanço de riscos e da atividade econômica (214); seu balanço de riscos e da atividade econômica (218) | — |
| **indicam** | depois | 4 | jul 2016 (200) | out 2021 (242) | atual balanço de riscos indicam não haver espaço (200); balanço de riscos do Copom indicam ser apropriado (242) | indicate (4), appropriate (3), advance (2) |
| **adicionando** | antes | 3 | jun 2020 (231) | set 2020 (233) | adicionando uma assimetria ao balanço de riscos (231); adicionando uma assimetria ao balanço de riscos (233) | asymmetry (3) |
| **ajuste** | depois | 3 | jul 2019 (224) | out 2019 (226) | balanço de riscos prescreve ajuste no grau (224); balanço de riscos prescreve ajuste no grau (226) | adjusting (3), degree (3), prescribes (3) |
| **apropriado** | depois | 3 | ago 2021 (240) | out 2021 (242) | balanço de riscos do Copom indicam ser apropriado (240); balanço de riscos do Copom indicam ser apropriado (242) | appropriate (3), indicate (3), advance (2) |
| **comitê** | antes | 3 | mar 2019 (221) | jul 2019 (224) | Comitê avalia que o balanço de riscos para a inflação mostra-se simétrico (221); Comitê reconhece que o balanço de riscos para a inflação evoluiu (224) | committee (3), evolved (2), favorably (2) |
| **copom** | depois | 3 | ago 2021 (240) | out 2021 (242) | balanço de riscos do Copom indicam ser apropriado (240); balanço de riscos do Copom indicam ser apropriado (242) | appropriate (3), indicate (3), advance (2) |
| **grau** | depois | 3 | jul 2019 (224) | out 2019 (226) | balanço de riscos prescreve ajuste no grau (224); balanço de riscos prescreve ajuste no grau (226) | adjusting (3), degree (3), prescribes (3) |
| **ser** | depois | 3 | ago 2021 (240) | out 2021 (242) | balanço de riscos do Copom indicam ser apropriado (240); balanço de riscos do Copom indicam ser apropriado (242) | appropriate (3), indicate (3), advance (2) |

Entradas e saídas ao lado da expressão:

- **amplo** (depois): entrou em ago 2016 (201), saiu em dez 2024 (267) · 66
- **conjunto** (depois): entrou em ago 2016 (201), saiu em dez 2024 (267) · 66
- **expectativas** (depois): entrou em mai 2018 (214), saiu em mar 2020 (229) · 15; voltou em mai 2021 (238), saiu em jun 2021 (239) · 1; voltou em ago 2021 (240), saiu em ago 2022 (248) · 8
- **maior** (depois): entrou em mar 2020 (229), saiu em mar 2023 (253) · 24
- **projeções** (depois): entrou em mai 2018 (214), saiu em mar 2020 (229) · 15; voltou em mai 2021 (238), saiu em jun 2021 (239) · 1; voltou em ago 2021 (240), saiu em ago 2022 (248) · 8
- **variância** (depois): entrou em mar 2020 (229), saiu em mar 2023 (253) · 24
- **assimetria** (antes): entrou em out 2018 (218), saiu em dez 2018 (219) · 1; voltou em jun 2020 (231), saiu em mai 2022 (246) · 15; voltou em set 2024 (265), saiu em mai 2025 (270) · 5
- **prospectiva/prospectivos** (depois): entrou em mai 2018 (214), saiu em mar 2020 (229) · 15; voltou em jan 2021 (236), saiu em mar 2021 (237) · 1; voltou em set 2024 (265), saiu em mai 2025 (270) · 5
- **altista** (antes): entrou em out 2020 (234), saiu em mai 2022 (246) · 12; voltou em set 2024 (265), saiu em mai 2025 (270) · 5
- **inflação** (depois): entrou em mar 2018 (213), saiu em mar 2020 (229) · 16; voltou em jan 2021 (236), saiu em mar 2021 (237) · 1
- **prescreve** (depois): entrou em jun 2018 (215), saiu em dez 2019 (227) · 12
- **manutenção** (depois): entrou em jun 2018 (215), saiu em jul 2019 (224) · 9
- **selic** (depois): entrou em jun 2018 (215), saiu em jul 2019 (224) · 9
- **taxa** (depois): entrou em jun 2018 (215), saiu em jul 2019 (224) · 9
- **ainda** (depois): entrou em mar 2022 (245), saiu em mar 2023 (253) · 8
- **alterar** (antes): entrou em mai 2018 (214), saiu em dez 2018 (219) · 5
- **atividade** (depois): entrou em mai 2018 (214), saiu em dez 2018 (219) · 5
- **cenários** (depois): entrou em set 2024 (265), saiu em mai 2025 (270) · 5
- **econômica** (depois): entrou em mai 2018 (214), saiu em dez 2018 (219) · 5
- **indicam** (depois): já estava em jul 2016 (200), saiu em ago 2016 (201) · 1; voltou em ago 2021 (240), saiu em dez 2021 (243) · 3
- **adicionando** (antes): entrou em jun 2020 (231), saiu em out 2020 (234) · 3
- **ajuste** (depois): entrou em jul 2019 (224), saiu em dez 2019 (227) · 3
- **apropriado** (depois): entrou em ago 2021 (240), saiu em dez 2021 (243) · 3
- **comitê** (antes): entrou em mar 2019 (221), saiu em mai 2019 (222) · 1; voltou em jun 2019 (223), saiu em set 2019 (225) · 2
- **copom** (depois): entrou em ago 2021 (240), saiu em dez 2021 (243) · 3
- **grau** (depois): entrou em jul 2019 (224), saiu em dez 2019 (227) · 3
- **ser** (depois): entrou em ago 2021 (240), saiu em dez 2021 (243) · 3

Só chegam a 3 comunicados somando as duas posições: monetária (3). Não foram marcadas.

## estimulativa

Em 21 comunicados. 4 candidatas; 1 outra linha aparece em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **monetária** | antes | 21 | set 2017 (209) | mar 2020 (229) | econômica prescreve política monetária estimulativa (209); ainda prescreve política monetária estimulativa (218) | conditions (21), economic (21), monetary (21) |
| **política** | antes | 21 | set 2017 (209) | mar 2020 (229) | econômica prescreve política monetária estimulativa (209); ainda prescreve política monetária estimulativa (218) | conditions (21), economic (21), monetary (21) |
| **prescreve** | antes | 21 | set 2017 (209) | mar 2020 (229) | econômica prescreve política monetária estimulativa (209); ainda prescreve política monetária estimulativa (218) | conditions (21), economic (21), monetary (21) |
| **econômica** | antes | 19 | set 2017 (209) | mar 2020 (229) | econômica prescreve política monetária estimulativa (209); econômica prescreve política monetária estimulativa (229) | conditions (19), economic (19), monetary (19) |

Entradas e saídas ao lado da expressão:

- **monetária** (antes): entrou em set 2017 (209)\*, saiu em mai 2020 (230)\* · 21
- **política** (antes): entrou em set 2017 (209)\*, saiu em mai 2020 (230)\* · 21
- **prescreve** (antes): entrou em set 2017 (209)\*, saiu em mai 2020 (230)\* · 21
- **econômica** (antes): entrou em set 2017 (209)\*, saiu em set 2018 (217) · 8; voltou em dez 2018 (219), saiu em mai 2020 (230)\* · 11

## contracionista

Em 34 comunicados. 22 candidatas; 12 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **monetária/monetário** | antes | 21 | set 2021 (241) | dez 2025 (275) | monetário avance no território contracionista (241); monetária em patamar significativamente contracionista por período bastante prolongado (275) | policy (20), monetary (17), disinflationary (6) |
| **política** | antes | 11 | ago 2023 (256) | mar 2025 (269) | política monetária contracionista até que se consolide não (256); política monetária mais contracionista (269) | monetary (11), disinflationary (6), policy (11) |
| **mais** | antes | 10 | out 2021 (242) | mar 2025 (269) | ainda mais no território contracionista (242); política monetária mais contracionista (269) | more (9), even (6), territory (5) |
| **manter** | antes | 9 | ago 2023 (256) | jul 2024 (264) | manter uma política monetária contracionista para a reancoragem das expectativas (256); monetária deve se manter contracionista por tempo suficiente em patamar (264) | keep (6), necessary (6), disinflationary (6) |
| **patamar** | antes | 9 | mai 2025 (270) | jun 2026 (279) | monetária em patamar significativamente contracionista por período prolongado para assegurar (270); juros em patamar contracionista propiciou evidências da transmissão (279) | very (5), expectations (5), significantly (6) |
| **significativamente** | antes | 8 | dez 2021 (243) | dez 2025 (275) | avance significativamente em território contracionista (243); monetária em patamar significativamente contracionista por período bastante prolongado (275) | significantly (8), very (5), expectations (5) |
| **território** | antes | 8 | set 2021 (241) | ago 2022 (248) | monetário avance no território contracionista (241); território ainda mais contracionista (248) | territory (8), even (5), tightening (3) |
| **consolide** | depois | 7 | ago 2023 (256) | mai 2024 (262) | política monetária contracionista até que se consolide não (256); monetária deve se manter contracionista até que se consolide não (262) | persist (6), disinflationary (6), policy (7) |
| **não** | depois | 7 | ago 2023 (256) | mai 2024 (262) | política monetária contracionista até que se consolide não (256); monetária deve se manter contracionista até que se consolide não (262) | persist (6), disinflationary (6), policy (7) |
| **ainda** | antes | 6 | out 2021 (242) | dez 2024 (267) | ainda mais no território contracionista (242); política monetária ainda mais contracionista (267) | even (6), territory (5), more (5) |
| **desinflacionário** | depois | 6 | ago 2023 (256) | mar 2024 (261) | manter a política monetária contracionista necessária para o processo desinflacionário (256); manter a política monetária contracionista necessária para o processo desinflacionário (261) | keep (6), necessary (6), disinflationary (6) |
| **necessária** | depois | 6 | ago 2023 (256) | mar 2024 (261) | manter a política monetária contracionista necessária para o processo desinflacionário (256); manter a política monetária contracionista necessária para o processo desinflacionário (261) | keep (6), necessary (6), disinflationary (6) |
| **período** | depois | 6 | mai 2025 (270) | dez 2025 (275) | monetária em patamar significativamente contracionista por período prolongado para assegurar (270); monetária em patamar significativamente contracionista por período bastante prolongado (275) | very (5), expectations (5), significantly (6) |
| **processo** | depois | 6 | ago 2023 (256) | mar 2024 (261) | manter a política monetária contracionista necessária para o processo desinflacionário (256); manter a política monetária contracionista necessária para o processo desinflacionário (261) | keep (6), necessary (6), disinflationary (6) |
| **prolongado** | depois | 6 | mai 2025 (270) | dez 2025 (275) | monetária em patamar significativamente contracionista por período prolongado para assegurar (270); monetária em patamar significativamente contracionista por período bastante prolongado (275) | very (5), expectations (5), significantly (6) |
| **bastante** | depois | 5 | jun 2025 (271) | dez 2025 (275) | monetária em patamar significativamente contracionista por período bastante prolongado (271); monetária em patamar significativamente contracionista por período bastante prolongado (275) | very (5), expectations (5), requires (5) |
| **avance** | antes | 3 | set 2021 (241) | fev 2022 (244) | monetário avance no território contracionista (241); avance significativamente em território contracionista (244) | tightening (3), territory (3), further (1) |
| **deve** | antes | 3 | mai 2024 (262) | jul 2024 (264) | monetária deve se manter contracionista até que se consolide não (262); monetária deve se manter contracionista por tempo suficiente em patamar (264) | being (3), continue (3), should (3) |
| **evidências** | depois | 3 | mar 2026 (277) | jun 2026 (279) | juros em patamar contracionista propiciou evidências da transmissão (277); juros em patamar contracionista propiciou evidências da transmissão (279) | evidence (3), level (3), provided (2) |
| **juros** | antes | 3 | mar 2026 (277) | jun 2026 (279) | juros em patamar contracionista propiciou evidências da transmissão (277); juros em patamar contracionista propiciou evidências da transmissão (279) | evidence (3), level (3), provided (2) |
| **propiciou** | depois | 3 | mar 2026 (277) | jun 2026 (279) | juros em patamar contracionista propiciou evidências da transmissão (277); juros em patamar contracionista propiciou evidências da transmissão (279) | evidence (3), level (3), provided (2) |
| **transmissão** | depois | 3 | mar 2026 (277) | jun 2026 (279) | juros em patamar contracionista propiciou evidências da transmissão (277); juros em patamar contracionista propiciou evidências da transmissão (279) | evidence (3), level (3), provided (2) |

Entradas e saídas ao lado da expressão:

- **monetária/monetário** (antes): entrou em set 2021 (241)\*, saiu em out 2021 (242) · 1; voltou em ago 2023 (256)\*, saiu em jan 2026 (276)\* · 20
- **política** (antes): entrou em ago 2023 (256)\*, saiu em mai 2024 (262) · 6; voltou em set 2024 (265), saiu em mai 2025 (270) · 5
- **mais** (antes): entrou em out 2021 (242), saiu em dez 2021 (243) · 1; voltou em mar 2022 (245), saiu em set 2022 (249)\* · 4; voltou em set 2024 (265), saiu em mai 2025 (270) · 5
- **manter** (antes): entrou em ago 2023 (256)\*, saiu em set 2024 (265) · 9
- **patamar** (antes): entrou em mai 2025 (270), saiu em jan 2026 (276)\* · 6; voltou em mar 2026 (277)\*, saiu em ago 2026 (280)\* · 3
- **significativamente** (antes): entrou em dez 2021 (243), saiu em mar 2022 (245) · 2; voltou em mai 2025 (270), saiu em jan 2026 (276)\* · 6
- **território** (antes): entrou em set 2021 (241)\*, saiu em set 2022 (249)\* · 8
- **consolide** (depois): entrou em ago 2023 (256)\*, saiu em jun 2024 (263) · 7
- **não** (depois): entrou em ago 2023 (256)\*, saiu em jun 2024 (263) · 7
- **ainda** (antes): entrou em out 2021 (242), saiu em dez 2021 (243) · 1; voltou em mar 2022 (245), saiu em set 2022 (249)\* · 4; voltou em dez 2024 (267), saiu em jan 2025 (268) · 1
- **desinflacionário** (depois): entrou em ago 2023 (256)\*, saiu em mai 2024 (262) · 6
- **necessária** (depois): entrou em ago 2023 (256)\*, saiu em mai 2024 (262) · 6
- **período** (depois): entrou em mai 2025 (270), saiu em jan 2026 (276)\* · 6
- **processo** (depois): entrou em ago 2023 (256)\*, saiu em mai 2024 (262) · 6
- **prolongado** (depois): entrou em mai 2025 (270), saiu em jan 2026 (276)\* · 6
- **bastante** (depois): entrou em jun 2025 (271), saiu em jan 2026 (276)\* · 5
- **avance** (antes): entrou em set 2021 (241)\*, saiu em out 2021 (242) · 1; voltou em dez 2021 (243), saiu em mar 2022 (245) · 2
- **deve** (antes): entrou em mai 2024 (262), saiu em set 2024 (265) · 3
- **evidências** (depois): entrou em mar 2026 (277)\*, saiu em ago 2026 (280)\* · 3
- **juros** (antes): entrou em mar 2026 (277)\*, saiu em ago 2026 (280)\* · 3
- **propiciou** (depois): entrou em mar 2026 (277)\*, saiu em ago 2026 (280)\* · 3
- **transmissão** (depois): entrou em mar 2026 (277)\*, saiu em ago 2026 (280)\* · 3

## reformas

Em 39 comunicados. 16 candidatas; 14 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **ajustes** | depois | 37 | nov 2016 (203) | set 2021 (241) | implementação das reformas e ajustes necessários na economia (203); perseverar no processo de reformas e ajustes necessários na economia (241) | adjustments (37), necessary (35), regarding (21) |
| **economia** | depois | 37 | nov 2016 (203) | set 2021 (241) | implementação das reformas e ajustes necessários na economia (203); perseverar no processo de reformas e ajustes necessários na economia (241) | adjustments (37), necessary (35), regarding (18) |
| **necessários** | depois | 37 | nov 2016 (203) | set 2021 (241) | implementação das reformas e ajustes necessários na economia (203); perseverar no processo de reformas e ajustes necessários na economia (241) | necessary (35), adjustments (37), process (18) |
| **processo** | antes | 36 | nov 2016 (203) | set 2021 (241) | processo de aprovação das reformas fiscais têm sido positivos até (203); perseverar no processo de reformas e ajustes necessários na economia (241) | adjustments (34), necessary (32), process (19) |
| **continuidade** | antes | 33 | set 2017 (209) | set 2021 (241) | continuidade das reformas e ajustes necessários na economia (209); continuidade das reformas e alterações de caráter permanente (241) | continuation (33), agenda (26), necessary (19) |
| **relação** | antes | 14 | set 2019 (225) | mai 2021 (238) | relação à continuidade das reformas e à perseverança nos ajustes (225); relação à continuidade das reformas (238) | increase (9), may (9), risk (9) |
| **afeta** | depois | 13 | ago 2018 (216) | fev 2020 (228) | continuidade da agenda de reformas afeta as expectativas e projeções (216); continuidade da agenda de reformas afeta as expectativas e projeções (228) | affects (13), current (13), expectations (13) |
| **agenda** | antes | 13 | ago 2018 (216) | fev 2020 (228) | continuidade da agenda de reformas afeta as expectativas e projeções (216); continuidade da agenda de reformas afeta as expectativas e projeções (228) | affects (13), current (13), expectations (13) |
| **alterações** | depois | 13 | mar 2020 (229) | set 2021 (241) | continuidade das reformas e alterações de caráter permanente (229); continuidade das reformas e alterações de caráter permanente (241) | changes (13), permanent (13), agenda (13) |
| **caráter** | depois | 13 | mar 2020 (229) | set 2021 (241) | continuidade das reformas e alterações de caráter permanente (229); continuidade das reformas e alterações de caráter permanente (241) | changes (13), permanent (13), agenda (13) |
| **expectativas** | depois | 13 | ago 2018 (216) | fev 2020 (228) | continuidade da agenda de reformas afeta as expectativas e projeções (216); continuidade da agenda de reformas afeta as expectativas e projeções (228) | affects (13), current (13), expectations (13) |
| **permanente** | depois | 13 | mar 2020 (229) | set 2021 (241) | continuidade das reformas e alterações de caráter permanente (229); continuidade das reformas e alterações de caráter permanente (241) | changes (13), permanent (13), agenda (13) |
| **perseverar** | antes | 13 | mar 2020 (229) | set 2021 (241) | perseverar no processo de reformas e ajustes necessários na economia (229); perseverar no processo de reformas e ajustes necessários na economia (241) | process (13), necessary (13), adjustments (13) |
| **projeções** | depois | 13 | ago 2018 (216) | fev 2020 (228) | continuidade da agenda de reformas afeta as expectativas e projeções (216); continuidade da agenda de reformas afeta as expectativas e projeções (228) | affects (13), current (13), expectations (13) |
| **implementação** | antes | 5 | nov 2016 (203) | jul 2017 (208) | implementação das reformas e ajustes necessários na economia (203); ritmo de implementação de reformas e ajustes na economia impactou (208) | implementation (4), economy (3), notably (2) |
| **perseverança** | depois | 4 | set 2019 (225) | fev 2020 (228) | relação à continuidade das reformas e à perseverança nos ajustes (225); relação à continuidade das reformas e à perseverança nos ajustes (228) | perseverance (4), regarding (3), continuation (4) |

Entradas e saídas ao lado da expressão:

- **ajustes** (depois): entrou em nov 2016 (203)\*, saiu em fev 2017 (205) · 2; voltou em mai 2017 (207), saiu em out 2021 (242)\* · 35
- **economia** (depois): entrou em nov 2016 (203)\*, saiu em fev 2017 (205) · 2; voltou em mai 2017 (207), saiu em out 2021 (242)\* · 35
- **necessários** (depois): entrou em nov 2016 (203)\*, saiu em fev 2017 (205) · 2; voltou em mai 2017 (207), saiu em out 2021 (242)\* · 35
- **processo** (antes): entrou em nov 2016 (203)\*, saiu em jan 2017 (204) · 1; voltou em mai 2017 (207), saiu em out 2021 (242)\* · 35
- **continuidade** (antes): entrou em set 2017 (209), saiu em out 2021 (242)\* · 33
- **relação** (antes): entrou em set 2019 (225), saiu em jun 2021 (239) · 14
- **afeta** (depois): entrou em ago 2018 (216), saiu em mar 2020 (229) · 13
- **agenda** (antes): entrou em ago 2018 (216), saiu em mar 2020 (229) · 13
- **alterações** (depois): entrou em mar 2020 (229), saiu em out 2021 (242)\* · 13
- **caráter** (depois): entrou em mar 2020 (229), saiu em out 2021 (242)\* · 13
- **expectativas** (depois): entrou em ago 2018 (216), saiu em mar 2020 (229) · 13
- **permanente** (depois): entrou em mar 2020 (229), saiu em out 2021 (242)\* · 13
- **perseverar** (antes): entrou em mar 2020 (229), saiu em out 2021 (242)\* · 13
- **projeções** (depois): entrou em ago 2018 (216), saiu em mar 2020 (229) · 13
- **implementação** (antes): entrou em nov 2016 (203)\*, saiu em mai 2017 (207) · 4; voltou em jul 2017 (208), saiu em set 2017 (209) · 1
- **perseverança** (depois): entrou em set 2019 (225), saiu em mar 2020 (229) · 4

## política fiscal

Em 41 comunicados. 15 candidatas; 8 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **desenvolvimentos** | antes | 23 | dez 2022 (251) | dez 2026 (283) | desenvolvimentos futuros da política fiscal (251); como os desenvolvimentos da política fiscal doméstica impactam a política monetária (283) | developments (23), monetary (22), financial (21) |
| **impactam** | depois | 21 | jun 2024 (263) | dez 2026 (283) | desenvolvimentos recentes da política fiscal impactam a política monetária (263); como os desenvolvimentos da política fiscal doméstica impactam a política monetária (283) | financial (21), impact (21), policy (21) |
| **monetária** | depois | 21 | jun 2024 (263) | dez 2026 (283) | desenvolvimentos recentes da política fiscal impactam a política monetária (263); como os desenvolvimentos da política fiscal doméstica impactam a política monetária (283) | financial (21), impact (21), policy (21) |
| **política** | depois | 21 | jun 2024 (263) | dez 2026 (283) | desenvolvimentos recentes da política fiscal impactam a política monetária (263); como os desenvolvimentos da política fiscal doméstica impactam a política monetária (283) | financial (21), impact (21), policy (21) |
| **pandemia** | depois | 14 | mai 2020 (230) | dez 2021 (243) | políticas fiscais de resposta à pandemia (230); novos prolongamentos das políticas fiscais de resposta à pandemia (243) | pandemic (14), responses (14), extensions (6) |
| **resposta** | depois | 14 | mai 2020 (230) | dez 2021 (243) | políticas fiscais de resposta à pandemia (230); novos prolongamentos das políticas fiscais de resposta à pandemia (243) | pandemic (14), responses (14), extensions (6) |
| **doméstica** | depois | 11 | set 2025 (273) | dez 2026 (283) | como os desenvolvimentos da política fiscal doméstica impactam a política monetária (273); como os desenvolvimentos da política fiscal doméstica impactam a política monetária (283) | domestic (11), financial (11), impact (11) |
| **prolongamentos/prolongamento** | antes | 10 | out 2020 (234) | dez 2021 (243) | prolongamento das políticas fiscais de resposta à pandemia (234); novos prolongamentos das políticas fiscais de resposta à pandemia (243) | pandemic (10), responses (10), extensions (6) |
| **novos** | antes | 6 | mai 2021 (238) | dez 2021 (243) | novos prolongamentos das políticas fiscais de resposta à pandemia (238); novos prolongamentos das políticas fiscais de resposta à pandemia (243) | extensions (6), further (6), pandemic (6) |
| **recentes** | antes | 6 | mai 2024 (262) | dez 2024 (267) | desenvolvimentos recentes da política fiscal e seus impactos sobre (262); desenvolvimentos recentes da política fiscal impactam a política monetária (267) | recent (6), monetary (6), developments (6) |
| **comitê** | antes | 5 | mai 2024 (262) | nov 2024 (266) | Comitê reafirma que uma política fiscal crível e comprometida (262); Comitê reafirma que uma política fiscal crível e comprometida (266) | credible (5), stresses (5), committed (1) |
| **comprometida** | depois | 5 | mai 2024 (262) | nov 2024 (266) | Comitê reafirma que uma política fiscal crível e comprometida (262); Comitê reafirma que uma política fiscal crível e comprometida (266) | credible (5), stresses (5), committed (1) |
| **crível** | depois | 5 | mai 2024 (262) | nov 2024 (266) | Comitê reafirma que uma política fiscal crível e comprometida (262); Comitê reafirma que uma política fiscal crível e comprometida (266) | credible (5), stresses (5), committed (1) |
| **reafirma** | antes | 5 | mai 2024 (262) | nov 2024 (266) | Comitê reafirma que uma política fiscal crível e comprometida (262); Comitê reafirma que uma política fiscal crível e comprometida (266) | credible (5), stresses (5), committed (1) |
| **impliquem** | depois | 3 | fev 2022 (244) | jun 2022 (247) | políticas fiscais que impliquem impulso adicional (244); políticas fiscais que impliquem sustentação da demanda (247) | additional (2), imply (2), impulses (2) |

Entradas e saídas ao lado da expressão:

- **desenvolvimentos** (antes): entrou em dez 2022 (251)\*, saiu em fev 2023 (252)\* · 1; voltou em mai 2024 (262)\*, está no mais recente · 22
- **impactam** (depois): entrou em jun 2024 (263), está no mais recente · 21
- **monetária** (depois): entrou em jun 2024 (263), está no mais recente · 21
- **política** (depois): entrou em jun 2024 (263), está no mais recente · 21
- **pandemia** (depois): entrou em mai 2020 (230)\*, saiu em fev 2022 (244) · 14
- **resposta** (depois): entrou em mai 2020 (230)\*, saiu em fev 2022 (244) · 14
- **doméstica** (depois): entrou em set 2025 (273), está no mais recente · 11
- **prolongamentos/prolongamento** (antes): entrou em out 2020 (234), saiu em fev 2022 (244) · 10
- **novos** (antes): entrou em mai 2021 (238), saiu em fev 2022 (244) · 6
- **recentes** (antes): entrou em mai 2024 (262)\*, saiu em jan 2025 (268) · 6
- **comitê** (antes): entrou em mai 2024 (262)\*, saiu em dez 2024 (267) · 5
- **comprometida** (depois): entrou em mai 2024 (262)\*, saiu em dez 2024 (267) · 5
- **crível** (depois): entrou em mai 2024 (262)\*, saiu em dez 2024 (267) · 5
- **reafirma** (antes): entrou em mai 2024 (262)\*, saiu em dez 2024 (267) · 5
- **impliquem** (depois): entrou em fev 2022 (244), saiu em mai 2022 (246)\* · 2; voltou em jun 2022 (247)\*, saiu em ago 2022 (248)\* · 1

## cautela

Em 40 comunicados. 27 candidatas; 22 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **emergentes** | depois | 26 | nov 2023 (258) | dez 2026 (283) | cautela por parte de países emergentes (258); Tal cenário exige cautela por parte de países emergentes (283) | economies (26), emerging (26), market (26) |
| **países** | depois | 26 | nov 2023 (258) | dez 2026 (283) | cautela por parte de países emergentes (258); Tal cenário exige cautela por parte de países emergentes (283) | economies (26), emerging (26), market (26) |
| **parte** | depois | 26 | nov 2023 (258) | dez 2026 (283) | cautela por parte de países emergentes (258); Tal cenário exige cautela por parte de países emergentes (283) | economies (26), emerging (26), market (26) |
| **condução** | depois | 23 | dez 2017 (211) | dez 2026 (283) | estágio do ciclo recomenda cautela na condução da política monetária (211); cautela na sua condução (283) | monetary (21), conduct (14), policy (6) |
| **cenário** | antes | 22 | dez 2023 (259) | dez 2026 (283) | cenário segue exigindo cautela por parte de países emergentes (259); Tal cenário exige cautela por parte de países emergentes (283) | economies (22), emerging (22), market (22) |
| **política** | depois | 22 | dez 2017 (211) | set 2026 (281) | estágio do ciclo recomenda cautela na condução da política monetária (211); cautela na condução da política monetária (281) | monetary (22), conduct (12), policy (7) |
| **monetária** | depois | 21 | dez 2017 (211) | set 2026 (281) | estágio do ciclo recomenda cautela na condução da política monetária (211); cautela na condução da política monetária (281) | monetary (21), conduct (12), policy (6) |
| **exige** | antes | 15 | nov 2023 (258) | dez 2026 (283) | exige cautela na condução da política monetária (258); Tal cenário exige cautela por parte de países emergentes (283) | requires (15), economies (12), emerging (12) |
| **segue** | antes | 14 | jun 2023 (255) | jun 2025 (271) | segue demandando cautela e parcimônia (255); Tal cenário segue exigindo cautela por parte de países emergentes (271) | continues (14), require (14), environment (8) |
| **exigindo** | antes | 13 | dez 2023 (259) | jun 2025 (271) | cenário segue exigindo cautela por parte de países emergentes (259); Tal cenário segue exigindo cautela por parte de países emergentes (271) | continues (13), require (13), environment (8) |
| **maior** | depois | 13 | dez 2021 (243) | dez 2026 (283) | claramente a necessidade de cautela frente à maior persistência (243); reforçando a postura de cautela em cenário de maior incerteza (283) | reinforcing (11), stance (12), scenario (12) |
| **cenário** | depois | 12 | jul 2025 (272) | dez 2026 (283) | reforçando a postura de cautela em cenário de maior incerteza (272); reforçando a postura de cautela em cenário de maior incerteza (283) | reinforcing (11), stance (12), scenario (12) |
| **incerteza** | depois | 12 | jul 2025 (272) | dez 2026 (283) | reforçando a postura de cautela em cenário de maior incerteza (272); reforçando a postura de cautela em cenário de maior incerteza (283) | reinforcing (11), stance (12), scenario (12) |
| **postura** | antes | 12 | jul 2025 (272) | dez 2026 (283) | reforçando a postura de cautela em cenário de maior incerteza (272); reforçando a postura de cautela em cenário de maior incerteza (283) | reinforcing (11), stance (12), scenario (12) |
| **reforçando** | antes | 12 | jul 2025 (272) | dez 2026 (283) | reforçando a postura de cautela em cenário de maior incerteza (272); reforçando a postura de cautela em cenário de maior incerteza (283) | reinforcing (11), stance (12), scenario (12) |
| **adicional** | depois | 4 | mai 2022 (246) | mai 2025 (270) | demandam cautela adicional em sua atuação (246); demanda cautela adicional na atuação da política (270) | additional (4), actions (3), action (1) |
| **atuação** | depois | 4 | mai 2022 (246) | mai 2025 (270) | demandam cautela adicional em sua atuação (246); demanda cautela adicional na atuação da política (270) | additional (4), actions (3), action (1) |
| **ciclo** | antes | 4 | dez 2017 (211) | fev 2020 (228) | estágio do ciclo recomenda cautela na condução da política monetária (211); ciclo econômico recomenda cautela na condução da política monetária (228) | cycle (4), recommends (4), business (3) |
| **recomenda** | antes | 4 | dez 2017 (211) | fev 2020 (228) | estágio do ciclo recomenda cautela na condução da política monetária (211); ciclo econômico recomenda cautela na condução da política monetária (228) | cycle (4), recommends (4), business (3) |
| **avalia** | antes | 3 | fev 2019 (220) | mai 2019 (222) | Copom avalia que cautela (220); Copom avalia que cautela (222) | asserts (3), copom (3) |
| **copom** | antes | 3 | fev 2019 (220) | mai 2019 (222) | Copom avalia que cautela (220); Copom avalia que cautela (222) | asserts (3), copom (3) |
| **demanda** | antes | 3 | jun 2022 (247) | mai 2025 (270) | demanda cautela adicional em sua atuação (247); demanda cautela adicional na atuação da política (270) | additional (3), actions (2), action (1) |
| **demandam** | antes | 3 | mai 2022 (246) | jun 2024 (263) | demandam cautela adicional em sua atuação (246); expectativas desancoradas demandam maior cautela (263) | observed (1), greater (2), actions (1) |
| **econômico** | antes | 3 | out 2019 (226) | fev 2020 (228) | ciclo econômico recomenda cautela em eventuais novos ajustes (226); ciclo econômico recomenda cautela na condução da política monetária (228) | business (3), cycle (3), recommends (3) |
| **externo** | antes | 3 | dez 2024 (267) | mar 2025 (269) | cenário externo segue exigindo cautela por parte de países emergentes (267); cenário externo segue exigindo cautela por parte de países emergentes (269) | environment (3), continues (3), require (3) |
| **maior** | antes | 3 | mai 2024 (262) | jul 2024 (264) | exigindo maior cautela na condução da política monetária (262); internacional exigem ainda maior cautela na condução da política monetária (264) | greater (3), even (1), requiring (2) |
| **particular** | antes | 3 | jul 2025 (272) | nov 2025 (274) | Tal cenário exige particular cautela por parte de países emergentes (272); Tal cenário exige particular cautela por parte de países emergentes (274) | particular (3), requires (3), economies (3) |

Entradas e saídas ao lado da expressão:

- **emergentes** (depois): entrou em nov 2023 (258)\*, está no mais recente · 26
- **países** (depois): entrou em nov 2023 (258)\*, está no mais recente · 26
- **parte** (depois): entrou em nov 2023 (258)\*, está no mais recente · 26
- **condução** (depois): entrou em dez 2017 (211)\*, saiu em fev 2018 (212)\* · 1; voltou em dez 2019 (227), saiu em mai 2020 (230)\* · 3; voltou em nov 2023 (258)\*, saiu em set 2024 (265) · 7; voltou em jul 2025 (272), está no mais recente · 12
- **cenário** (antes): entrou em dez 2023 (259), saiu em jul 2024 (264) · 5; voltou em dez 2024 (267), está no mais recente · 17
- **política** (depois): entrou em dez 2017 (211)\*, saiu em fev 2018 (212)\* · 1; voltou em dez 2019 (227), saiu em mai 2020 (230)\* · 3; voltou em nov 2023 (258)\*, saiu em set 2024 (265) · 7; voltou em mai 2025 (270), saiu em jun 2025 (271) · 1; voltou em jul 2025 (272), saiu em nov 2026 (282) · 10
- **monetária** (depois): entrou em dez 2017 (211)\*, saiu em fev 2018 (212)\* · 1; voltou em dez 2019 (227), saiu em mai 2020 (230)\* · 3; voltou em nov 2023 (258)\*, saiu em set 2024 (265) · 7; voltou em jul 2025 (272), saiu em nov 2026 (282) · 10
- **exige** (antes): entrou em nov 2023 (258)\*, saiu em mar 2024 (261) · 3; voltou em jul 2025 (272), está no mais recente · 12
- **segue** (antes): entrou em jun 2023 (255)\*, saiu em ago 2023 (256)\* · 1; voltou em dez 2023 (259), saiu em jul 2025 (272) · 13
- **exigindo** (antes): entrou em dez 2023 (259), saiu em jul 2025 (272) · 13
- **maior** (depois): entrou em dez 2021 (243)\*, saiu em fev 2022 (244)\* · 1; voltou em jul 2025 (272), está no mais recente · 12
- **cenário** (depois): entrou em jul 2025 (272), está no mais recente · 12
- **incerteza** (depois): entrou em jul 2025 (272), está no mais recente · 12
- **postura** (antes): entrou em jul 2025 (272), está no mais recente · 12
- **reforçando** (antes): entrou em jul 2025 (272), está no mais recente · 12
- **adicional** (depois): entrou em mai 2022 (246)\*, saiu em set 2022 (249)\* · 3; voltou em mai 2025 (270), saiu em jun 2025 (271) · 1
- **atuação** (depois): entrou em mai 2022 (246)\*, saiu em set 2022 (249)\* · 3; voltou em mai 2025 (270), saiu em jun 2025 (271) · 1
- **ciclo** (antes): entrou em dez 2017 (211)\*, saiu em fev 2018 (212)\* · 1; voltou em out 2019 (226)\*, saiu em mar 2020 (229) · 3
- **recomenda** (antes): entrou em dez 2017 (211)\*, saiu em fev 2018 (212)\* · 1; voltou em out 2019 (226)\*, saiu em mar 2020 (229) · 3
- **avalia** (antes): entrou em fev 2019 (220)\*, saiu em jun 2019 (223)\* · 3
- **copom** (antes): entrou em fev 2019 (220)\*, saiu em jun 2019 (223)\* · 3
- **demanda** (antes): entrou em jun 2022 (247), saiu em set 2022 (249)\* · 2; voltou em mai 2025 (270), saiu em jun 2025 (271) · 1
- **demandam** (antes): entrou em mai 2022 (246)\*, saiu em jun 2022 (247) · 1; voltou em mai 2024 (262), saiu em jul 2024 (264) · 2
- **econômico** (antes): entrou em out 2019 (226)\*, saiu em mar 2020 (229) · 3
- **externo** (antes): entrou em dez 2024 (267), saiu em mai 2025 (270) · 3
- **maior** (antes): entrou em mai 2024 (262), saiu em set 2024 (265) · 3
- **particular** (antes): entrou em jul 2025 (272), saiu em dez 2025 (275) · 3

## vigilante

Em 15 comunicados. 5 candidatas; 8 outras linhas aparecem em menos de 3 comunicados.

| Palavra | Posição | Comunicados | Primeira | Última | Exemplos | Inglês, nas mesmas frases |
|---|---|---:|---|---|---|---|
| **comitê** | antes | 14 | set 2022 (249) | dez 2025 (275) | Comitê se manterá vigilante (249); Comitê enfatiza que seguirá vigilante (275) | remain (11), will (11), committee (10) |
| **manterá** | antes | 6 | set 2022 (249) | mai 2025 (270) | Comitê se manterá vigilante (249); Comitê se manterá vigilante e a calibragem do aperto (270) | committee (6), remain (6), will (6) |
| **seguirá** | antes | 6 | ago 2022 (248) | dez 2025 (275) | Copom enfatiza que seguirá vigilante e que os passos futuros (248); Comitê enfatiza que seguirá vigilante (275) | remain (6), will (6), emphasizes (2) |
| **enfatiza** | antes | 5 | ago 2022 (248) | dez 2025 (275) | Copom enfatiza que seguirá vigilante e que os passos futuros (248); Comitê enfatiza que seguirá vigilante (275) | remain (5), will (5), emphasizes (2) |
| **segue** | antes | 3 | fev 2023 (252) | mai 2023 (254) | Comitê segue vigilante (252); Comitê segue vigilante (254) | remains (3), committee (3) |

Entradas e saídas ao lado da expressão:

- **comitê** (antes): entrou em set 2022 (249), saiu em jun 2023 (255)\* · 6; voltou em jun 2024 (263)\*, saiu em set 2024 (265)\* · 2; voltou em mai 2025 (270)\*, saiu em jan 2026 (276)\* · 6
- **manterá** (antes): entrou em set 2022 (249), saiu em fev 2023 (252) · 3; voltou em jun 2024 (263)\*, saiu em set 2024 (265)\* · 2; voltou em mai 2025 (270)\*, saiu em jun 2025 (271) · 1
- **seguirá** (antes): entrou em ago 2022 (248)\*, saiu em set 2022 (249) · 1; voltou em jun 2025 (271), saiu em jan 2026 (276)\* · 5
- **enfatiza** (antes): entrou em ago 2022 (248)\*, saiu em set 2022 (249) · 1; voltou em jun 2025 (271), saiu em set 2025 (273) · 2; voltou em nov 2025 (274), saiu em jan 2026 (276)\* · 2
- **segue** (antes): entrou em fev 2023 (252), saiu em jun 2023 (255)\* · 3

## Palavras agrupadas

Todas as formas reunidas pela regra de plural e gênero, para conferência: adicionais/adicional, ajuste/ajustes, cenário/cenários, doméstica/doméstico, economia/economias, econômica/econômico, elevado/elevados, meta/metas, monetária/monetário, necessária/necessários, novas/novos, positivo/positivos, prazo/prazos, prolongamento/prolongamentos, prospectiva/prospectivos, recente/recentes, risco/riscos.

## Palavras ignoradas

As que apareceram nas janelas e não foram contadas, com o número de vezes: de (287), e (276), das (129), na (116), o (104), da (90), a (70), do (68), para (63), no (61), por (51), que (45), à (38), em (36), se (32), os (23), como (17), seu (15), as (14), tal (14), com (13), ao (10), uma (10), até (9), sua (8), dos (7), essa (4), nos (4), pelas (4), pelo (4), quando (4), nas (3), dessa (2), e/ou (2), ou (2), quanto (2), sobre (2), às (1), desde (1), esses (1), pela (1), seus (1), suas (1), um (1).

## Limites

- **Não separa modificadores de outras palavras.** Substantivos e verbos vizinhos ("expectativas", "segue") aparecem como candidatos pelo mesmo critério de contagem. A escolha do que é modificador fica para a leitura humana.
- **Proximidade não é ligação gramatical.** Uma palavra da janela pode modificar outra palavra, e não a expressão. Em "política monetária contracionista até que se consolide não" (256), o "não" pertence ao trecho seguinte.
- **Só vê a janela.** Um modificador a mais de 4 palavras antes ou 5 depois, do outro lado de uma vírgula ou depois de um corte em conectivo não entra. Em "No cenário externo, o ambiente segue menos favorável" (244), "menos favorável" fica de fora. Em "ambiente externo segue volátil e mostra-se menos" (259), a janela acaba no "menos".
- **A janela do site também corta palavras no começo.** Antes da expressão, ela retira artigos, preposições e "particular", se for a primeira palavra. "Particular" só conta quando há outra palavra antes, como em "exige particular cautela" (272).
- **Conta palavras isoladas.** "Menos adverso" (223) vira duas linhas, "menos" e "adverso", sem ligação entre elas. "Por período bastante prolongado" (271) vira "período", "bastante" e "prolongado".
- **Uma saída pode ser só mudança de ordem.** Se a palavra passa de antes para depois da expressão, a linha de uma posição registra a saída e a outra, a entrada. O mesmo vale para uma palavra que continua na frase, mas fora da janela.
- **Só a forma agrupa.** Sinônimos, palavras da mesma família ("incerto" e "incerteza") e flexões de verbo contam separadamente. A regra de final de palavra pode juntar formas que não são a mesma palavra; a lista acima mostra todas.
- **Texto repetido pesa.** Uma frase mantida por muitos comunicados sobe na contagem, mesmo tendo sido escrita uma vez.
- **O inglês é coincidência de frase**, não equivalência. Nos parágrafos que os dois idiomas dividem de modo diferente, a frase comparada é o parágrafo inteiro.
- **Expressões que reúnem variações** ("ambiente externo", "cenário externo", "cenário global") somam os vizinhos de todas elas.
