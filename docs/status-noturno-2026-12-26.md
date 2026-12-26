# Status da noite de 26/12/2026

As duas tarefas estão prontas, em commits locais. Nada foi enviado ao GitHub nem publicado. O repositório ficou na branch `mcp`.

**O que mais precisa da sua atenção antes do merge:** o primeiro pedido ao MCP depois que o Worker inicia gasta de 10 a 15 ms de CPU, e o plano gratuito dá 10. O Cloudflare diz tolerar excessos ocasionais, mas isso só se confirma no ar.

## O que foi feito

### Tarefa 1: candidatos a moduladores (`main`)

- `ed253f5` docs: report on candidate modifiers around tracked expressions
- Relatório em `docs/relatorios/moduladores-candidatos-2026-12.md` e `.csv`, gerado por `node tools/modifier-candidates.mjs`.
- São 420 linhas (palavra e posição) nas 14 expressões, e **226 são candidatas** (3 comunicados ou mais). Muitas são substantivos e verbos vizinhos, como "expectativas" e "segue": separá-los exigiria classificar as palavras.
- Conferi três contagens direto em `texts/pt`, e bateram: "cautela por parte de países emergentes" (26), "pressões no mercado de trabalho" (14) e "particular cautela" (3).

### Tarefa 2: servidor MCP (branch `mcp`, a partir da `main`)

- `d99026a` build: worker script serving /mcp alongside static assets
- `7623a9d` feat: read-only MCP tools over the v1 data
- `0e32f44` docs: MCP server documentation
- Este relatório, num commit à parte.

O que foi verificado:

- **Ferramentas:** 19 testes passam. `search("cenário externo")` dá 48 de 84, a 283 tem 18 frases, e "hiato do produto" saiu em dezembro de 2026. A busca dá o mesmo que a página em 78 buscas (45 em português e 33 em inglês). Todos os endereços devolvidos nos testes existem no site.
- **Protocolo:** o cliente oficial e o MCP Inspector funcionam contra o `wrangler dev`. O cliente foi testado na especificação atual (2026-07-28) e na de 2025.
- **Site igual:** comparei a configuração da `main` com a nova em 441 pedidos (todos os arquivos, 404, redirecionamentos, 304, HEAD, POST e OPTIONS). Status, cabeçalhos e conteúdo são idênticos. Um teste à parte mostrou que as 404 não passam pelo script.
- **Links:** nenhum quebrado em 6.333. A seção nova foi vista a 390 e 1100 px, nas duas línguas.
- **Inglês atrasado:** numa cópia sem o inglês da 283, os testes passam, e o servidor avisa que o texto é o português.

## Decisões tomadas sem consultar você

**Tarefa 1**

- Além de artigos, preposições e conjunções, ignorei contrações e pronomes ("se", "seu", "tal"). A lista do que ficou de fora está no relatório, com as contagens.
- O agrupamento reúne plural e gênero ("necessários/necessária"). Todas as formas reunidas estão listadas.
- O mínimo de 3 comunicados vale por posição. Dois casos só chegam a 3 somando antes e depois; estão anotados e não foram marcados.
- O CSV traz todas as palavras, com as colunas que você pediu. A coluna em inglês está só no `.md` e mostra coincidência na mesma frase, não tradução.

**Tarefa 2**

- **SDK oficial do MCP**, e não o pacote do Cloudflare, que embrulha o mesmo SDK e traz muitas dependências.
- **O repositório passa a ter `package.json` e `node_modules`** (fora do Git), com versões fixas, inclusive a do wrangler. Os geradores continuam só com o Node.
- **Índice gerado no build** (`worker/mcp-index.json`, 571 kB), que vai com o Worker. Sem ele, a busca gastaria uns 20 ms de CPU por pedido. Ele não fica em `/v1/`.
- A busca reaproveita o `site/timeline.js`, onde está a lógica que o `search.js` usa. O `search.js` só monta a página.
- Quem busca o nome exato de um verbete recebe a contagem exata e um aviso sobre o verbete. No site, essa busca abre o verbete.
- Até 20 trechos por busca. `get_term` aceita o nome em inglês e em português.
- Qualquer site pode chamar o servidor, como na `/v1/`.
- Atualizei também o `README.md`, que dizia "sem código e sem etapa de build".
- Usei a data de geração que já estava nos dados (21/12/2026), para o build não mudar todas as páginas.

## O que ficou de fora ou não foi testado

- **CPU real no Cloudflare.** Só medi neste computador.
- **O redirecionamento do `www`.** É uma regra do painel, que age antes do Worker e não mudou. Não dá para testar localmente.
- **O deploy.** Não rodei nem a simulação (`--dry-run`). Testei a instalação das dependências com o npm que o Cloudflare usa (10.9.2), e funciona.
- **Assistentes de verdade**, como o Claude ou o ChatGPT: precisam do endereço público.
- **O `CLAUDE.md` não foi alterado.** A regra 6 diz "Sem servidor", e o servidor MCP está na lista "para depois do lançamento". Decida se quer ajustar o texto.

## Riscos do deploy

1. **CPU no primeiro pedido** (acima). Sinal: erro 1102 em `/mcp`. O site não é afetado. Se for constante, as saídas são o plano pago ou deixar o MCP fora do ar.
2. **O deploy passa a instalar pacotes.** Hoje ele só copia arquivos. Se o npm falhar, o deploy falha, e a versão anterior continua no ar. **Evite fazer o merge perto de 27/01/2027.**
3. **A noite da decisão tem um arquivo a mais no commit:** `worker/mcp-index.json`, gerado pelo mesmo `build.mjs`. Os testes marcados com `today` têm números de dezembro e vão falhar até você atualizá-los. Isso não bloqueia o deploy.
4. **100 mil pedidos por dia** ao script no plano gratuito. Se acabarem, só o `/mcp` para.
5. **Servidor público, sem limite por visitante.** Se houver abuso, crie uma regra de *rate limiting* para `/mcp`.
6. **CHANGELOG:** a seção "1.2.0 (planejada)" está acima de "Não lançado", que é a 1.1. Lance a 1.1 antes, ou ajuste a ordem.

Para desfazer: **Worker > Deployments**, versão anterior.

## Como testar o MCP antes do merge

1. Na pasta do projeto:

       git switch mcp
       npm ci
       npm test

   Devem passar 19 testes.

2. Suba o site com o servidor e deixe o terminal aberto:

       npx wrangler dev

3. Abra http://localhost:8787/ e veja se o site está normal. A seção nova está em http://localhost:8787/dados/documentacao/#servidor-mcp.

4. Em outro terminal, abra o Inspector:

       npx @modelcontextprotocol/inspector

   Escolha **Streamable HTTP**, o endereço `http://localhost:8787/mcp` e **Connect**. Em **Tools > List Tools** devem aparecer seis.

5. Chame e confira:
   - `search`, com `cenário externo`: 48 de 84, com o aviso do verbete "ambiente externo".
   - `get_meeting`, com `283`: 18 frases e "hiato do produto" em `left`.
   - `get_term`, com `hiato-do-produto`: `left_in` em 9/12/2026.
   - `get_meeting`, com `100`: mensagem de que a reunião não está na base.

6. Para usar no Claude Code, com o servidor local no ar:

       claude mcp add --transport http macrolexicon-local http://localhost:8787/mcp

   Pergunte, por exemplo, "desde quando o Copom fala em serenidade?". Depois, `claude mcp remove macrolexicon-local`.

7. Se estiver tudo certo:

       git switch main
       git merge mcp

   O push na `main` publica. Depois dele, confira `/mcp` pelo Inspector com o endereço público e veja a CPU em **Worker > Metrics**.
