# Mudanças

As mudanças de cada versão do Macrolexicon ficam registradas aqui, da mais recente para a mais antiga.

## 1.0.0 — 21 de dezembro de 2026

Primeira versão pública, em https://macrolexicon.org.

- **Comunicados:** 84 comunicados do Copom, das reuniões 200 (julho de 2016) a 283 (dezembro de 2026), com 1952 frases. O texto é o do Banco Central do Brasil, sem correção, em português e na tradução oficial em inglês. Se houver diferença entre os idiomas, vale o português.
- **Expressões acompanhadas:** 14 verbetes, cada um com sua linha do tempo: quando entrou, mudou, saiu e voltou ao texto, e as formulações usadas em cada comunicado.
- **Reuniões:** uma página por reunião, que compara o comunicado com o anterior frase a frase (igual, mudou, nova, retirada) e traz a decisão e os votos.
- **Glossário:** 18 termos, com definição e um exemplo tirado dos comunicados. Em 16 deles, também a fonte da definição.
- **Indicadores:** IPCA em 12 meses e taxa de desemprego (PNAD Contínua) de cada reunião, como o IBGE os divulgou até o dia da reunião, com data de publicação e link para a divulgação original.
- **API `/v1/`:** arquivos estáticos em JSON e CSV, sem chave de acesso e com CORS liberado: frases, reuniões, comparações, linhas do tempo dos verbetes, votos, indicadores, glossário, tabelas e notas, e `meta.json`.
- **Duas línguas:** todas as páginas em português e em inglês.

A API `/v1/` não terá mudanças que quebrem a compatibilidade. Um formato diferente terá um caminho novo. As mudanças futuras serão registradas neste arquivo.
