# Migração do Cloudflare Pages para Workers: roteiro do painel

Escrito em 25/12/2026, com a documentação do Cloudflare lida nesse dia. Os passos são do Ricardo, no painel. Até o passo C2, nada muda para quem visita o site.

**Motivo.** O Pages passa todo pedido pelo Browser Integrity Check da zona `pages.dev`, que não pode ser desligado e recusa o `User-Agent` padrão do Python (403, erro 1010). Um Worker num domínio próprio usa a configuração da nossa zona. Fonte: [Browser Integrity Check on Pages](https://developers.cloudflare.com/pages/platform/known-issues/#browser-integrity-check-on-pages).

**Prazo.** A próxima decisão sai em 27/01/2027. Termine até o passo F1 com alguns dias de folga, ou deixe a troca para depois dela.

## Antes de começar

- A branch `workers` precisa estar no GitHub (`git push -u origin workers`). O projeto do Pages pode gerar uma prévia dessa branch. Ela não afeta o site.
- Anote, ou guarde em captura de tela, o que será preciso para voltar:
  - **DNS > Records**: os registros de `macrolexicon.org` e `www` (tipo, conteúdo, nuvem laranja). O de `@` é um `CNAME` para `macrolexicon.pages.dev`.
  - **Workers & Pages > projeto do Pages > Custom domains**: os domínios da lista.
  - **Rules**: a regra de redirecionamento do `www`.
- Confira em **Security > Settings** se o **Browser integrity check** da zona `macrolexicon.org` está desligado.

## A. Conectar o repositório ao Worker

1. **Workers & Pages > Create application > GitHub**, e escolha o repositório `macrolexicon`.
2. Preencha:
   - Nome: `macrolexicon`. Tem de ser igual ao `name` do `wrangler.jsonc`, ou o build falha.
   - Branch: `workers`.
   - Build command: vazio.
   - Deploy command: `npx wrangler deploy` (o padrão).
   - Root directory: vazio (a raiz do repositório).
3. Desligue as prévias (**Settings > Build > Branch control > Enable Preview Builds**). Se ficarem ligadas, todo push na `main` dispara um build de uma branch que ainda não tem `wrangler.jsonc`, e o Cloudflare pode abrir um pull request de configuração automática.
4. **Save and Deploy**, e espere o build terminar.

Não acrescente `routes` ao `wrangler.jsonc`. Com um domínio ali, o deploy seguinte ligaria o domínio sozinho, trocando o registro DNS. Sem `routes`, o deploy não mexe no que foi ligado pelo painel.

Documentação: [Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), [Build branches](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/).

## B. Conferir o Worker no endereço workers.dev

O endereço aparece na página do Worker: `macrolexicon.<sua-conta>.workers.dev`.

    H=https://macrolexicon.<sua-conta>.workers.dev
    curl -sI $H/reuniao/232/       # 200
    curl -sI $H/reuniao/232        # 307, location: /reuniao/232/
    curl -s -o /dev/null -w '%{http_code}\n' $H/nada $H/en/meeting/nada/x    # 404 nos dois
    curl -sI $H/v1/meta.json       # 200, application/json, access-control-allow-origin: *

Abra no navegador a página inicial, uma reunião e um endereço que não existe, em português e em inglês.

**Não faça o teste do Python aqui.** A zona `workers.dev` também tem o Browser Integrity Check sempre ligado ([documentação](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#browser-integrity-check-on-workersdev)). O erro 1010 nesse endereço é esperado e não diz nada sobre o domínio próprio.

## C. A troca

### C1. Ensaio com uma rota, sem mexer no DNS

A documentação sugere este passo, opcional. Ele testa o Worker no domínio de verdade, e desfazer é apagar a rota.

1. No Worker: **Settings > Domains & Routes > Add > Route**. Zona `macrolexicon.org`, padrão `macrolexicon.org/*`.
2. Os visitantes passam a receber o Worker, com o Pages ainda ligado por trás. Faça os testes da parte D, menos os do `www` e do Web Analytics.
3. Se algo falhar, apague a rota: o Pages volta a responder.

Deixe a rota ligada até o C2 terminar.

### C2. Passar o domínio principal

O painel não aceita um Custom Domain num nome que já tem `CNAME`. Entre apagar o registro e criar o novo, o domínio fica sem endereço, e um servidor de DNS que perguntar nesse intervalo pode guardar a resposta vazia por até 30 minutos (o prazo da zona é de 1.800 segundos). Deixe as três telas abertas antes de começar e faça os passos em seguida:

1. **DNS > Records**: apague o `CNAME` de `macrolexicon.org` (`@`).
2. **Projeto do Pages > Custom domains**: nos três pontos de `macrolexicon.org`, **Remove domain**.
3. **Worker > Settings > Domains & Routes > Add > Custom Domain**: `macrolexicon.org`. O Cloudflare cria o registro DNS e o certificado.
4. Quando o Custom Domain estiver ativo e o site abrir em HTTPS, apague a rota do C1.

### C3. Passar o www

O Custom Domain vale só para o nome exato, então o `www` depende da regra de redirecionamento. A regra só funciona se `www` tiver um registro DNS com a nuvem laranja.

1. **DNS > Records**: apague o `CNAME` de `www` que aponta para `macrolexicon.pages.dev`.
2. **Projeto do Pages > Custom domains**: remova `www.macrolexicon.org`, se estiver na lista.
3. **DNS > Records > Add record**: tipo `A`, nome `www`, conteúdo `192.0.2.0`, nuvem laranja ligada. É um endereço reservado; o Cloudflare responde antes de chegar a ele.
4. **Rules**: confira se a regra do `www` continua ativa, com destino `https://macrolexicon.org`, código 301, e mantendo caminho e parâmetros.

O `macrolexicon.com.br` tem zona própria e já redireciona para o .org. Não precisa mudar.

### C4. Web Analytics

Hoje é o Pages que põe o script nas páginas, e o Worker não faz isso. Para não contar duas vezes, a ordem importa: primeiro a troca, depois isto.

1. Abra o código-fonte de https://macrolexicon.org/ e confirme que o script antigo sumiu (não há `cloudflareinsights`).
2. **Web Analytics > Add a site**, escolha `macrolexicon.org` na lista e confirme. Num domínio com a nuvem laranja, a instalação é automática, e não é preciso mudar as páginas. Se o nome já estiver na lista de sites, use **Manage site** e escolha **Enable**.
3. Recarregue o código-fonte: deve haver **um** `cloudflareinsights`. No dia seguinte, veja se há visitas no painel.
4. Se o script não aparecer, escolha **Enable with JS Snippet installation** e ponha o trecho nas páginas pelo gerador (`pages.mjs`). Nunca use as duas formas juntas.
5. No projeto do Pages, desligue o Web Analytics em **Metrics**, se o painel oferecer a opção.

A documentação garante a injeção automática para sites com proxy do Cloudflare, mas não cita arquivos estáticos de Workers. Por isso o passo 3. O histórico anterior continua no site antigo do Web Analytics.

Documentação: [Migrate a live custom domain](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#migrate-a-live-custom-domain), [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/).

## D. Testes depois da troca

O teste que motivou a migração, que falhava com 403:

    python -c "import pandas as pd; print(pd.read_csv('https://macrolexicon.org/v1/meetings.csv').tail(2))"

Deve mostrar as reuniões 282 e 283. Sem pandas, este usa o mesmo `User-Agent`:

    python3 -c "import urllib.request as u; print(u.urlopen('https://macrolexicon.org/v1/meta.json').status)"

Os outros:

    S=https://macrolexicon.org
    for p in / /en/ /reuniao/232/ /en/meeting/232/ /glossario/ /en/glossary/ /como-ler/ /en/how-to-read/ /dados/ /en/data/ \
      /feed.xml /en/feed.xml /llms.txt /sitemap.xml /robots.txt /v1/openapi.json; do
      curl -s -o /dev/null -w "%{http_code} %{content_type} $p\n" $S$p; done                # tudo 200
    for p in /nada /reuniao/nada/x /en/nada /en/meeting/nada/x; do
      curl -s -o /dev/null -w "%{http_code} $p\n" $S$p; done                                # tudo 404
    curl -sI $S/reuniao/232 | grep -i 'http/\|location'                                     # 307, /reuniao/232/
    curl -sI $S/v1/meta.json | grep -i 'http/\|content-type\|access-control'                # 200, json, *
    curl -sI "https://www.macrolexicon.org/reuniao/232/?x=1" | grep -i 'http/\|location'    # 301, https://macrolexicon.org/reuniao/232/?x=1
    curl -sI http://macrolexicon.org/ | head -1                                             # 301
    curl -sI https://macrolexicon.com.br/ | grep -i 'http/\|location'                       # 301, https://macrolexicon.org/

No navegador: a página inicial e a busca nas duas línguas, uma reunião, e um endereço que não existe em `/` (404 em português) e em `/en/` (404 em inglês).

## E. Como voltar ao Pages

**Durante o ensaio (C1):** apague a rota.

**Defeito num arquivo, com o Worker já no domínio:** não precisa voltar ao Pages. Em **Worker > Deployments**, volte para a versão anterior.

**Depois do C2:**

1. Apague qualquer rota do Worker em `macrolexicon.org`. O Pages não aceita um domínio que tenha rota de Worker.
2. **Worker > Settings > Domains & Routes**: remova o Custom Domain `macrolexicon.org`, e confira em **DNS > Records** se o registro dele sumiu.
3. **Projeto do Pages > Custom domains > Set up a custom domain**: `macrolexicon.org`. O painel recria o `CNAME`. Não crie o `CNAME` à mão antes disso: sem o domínio ligado no Pages, o site responde com erro 522.
4. Espere o domínio ficar ativo. Até lá, pode haver erro no site.
5. Se o `www` já tinha mudado, pode ficar como está: a regra de redirecionamento não depende do Pages.
6. Desligue a instalação automática do Web Analytics (**Manage site > Disable**) antes de religar a do Pages.

## F. Depois da troca

**F1. Mudar a branch do deploy para `main`, no mesmo dia ou no seguinte, com os testes da parte D passando.** Enquanto o deploy vier da `workers`, um push na `main` não chega ao site. Nesta ordem:

1. **Worker > Settings > Build > Branch control**: branch de produção `main`. A mudança vale a partir do próximo build.
2. Junte a `workers` na `main` e faça o push. Ele dispara o deploy.
3. Confira em **Deployments** se a versão no ar é a desse commit.

O Pages continua a publicar a `main` em `macrolexicon.pages.dev`. Ele não usa o `wrangler.jsonc`, que não tem `pages_build_output_dir`. Deixe assim por enquanto: a cópia para a volta fica em dia.

**F2. Fechar o `workers.dev`**, para não haver outra cópia do site na internet: `"workers_dev": false` no `wrangler.jsonc`. Só pelo painel não basta, porque o deploy seguinte liga de novo.

**F3. Tirar o aviso do `User-Agent`** da documentação da API, do `llms.txt` e dos exemplos de Python (versão 1.2, `docs/status.md`).

**F4. Desligar o Pages depois da noite de 27/01/2027**, com a página da reunião 284 publicada pelo Worker e o Web Analytics contando:

1. **Projeto do Pages > Settings > Build > Branch control**: desligue os deploys automáticos.
2. Uma ou duas semanas depois, sem problema, apague o projeto. Isso não tem volta, e `macrolexicon.pages.dev` deixa de existir. Antes, confira se nenhum domínio continua ligado a ele e se nenhum registro DNS aponta para `pages.dev`.

## O que muda no site

Comparação de 25/12/2026, do site publicado com o `wrangler dev` 4.177.0 local, nos 366 arquivos. Sem contar o script do Web Analytics, 363 são idênticos byte a byte; nos outros três, só os e-mails mudam. Diferenças:

| O quê | Pages | Worker | Efeito |
|---|---|---|---|
| Endereço sem barra final, `/index.html`, `/404.html` | 308 | 307 | O destino é o mesmo, e o `canonical` já aponta para o endereço com barra. O 307 não é guardado pelo navegador. |
| CORS fora de `/v1/` | `*` em tudo, por padrão do Pages | ausente | Uma página de outro site não lê `/feed.xml` ou `/llms.txt` por JavaScript. Leitores de feed e scripts não são afetados. |
| `Referrer-Policy`, `X-Content-Type-Options` | por padrão do Pages | ausentes | O primeiro repete o padrão dos navegadores. O segundo é uma proteção que se perde. |
| `Cache-Control` nas 404 | `no-store` | `public, max-age=0, must-revalidate` | Nenhum na prática: o navegador confere a cada visita. |
| `Cache-Control` de CSV, JS, imagens, fontes e `robots.txt` | 4 horas | 0, com revalidação | As 4 horas vêm da nossa zona, não do Pages. Só dá para saber o valor final no domínio próprio. |
| Tipo dos arquivos `.js` | `application/javascript` | `text/javascript; charset=utf-8` | Nenhum. |
| Script do Web Analytics | posto pelo Pages | ausente | Passo C4. |
| E-mails nas páginas (`/sobre/`, `/en/about/`, `/en/meeting/223/`) | trocados por um código pela zona | texto original | A troca é da nossa zona (Email Address Obfuscation). Confira no domínio próprio. |

O 308 pode ser reproduzido com um arquivo `_redirects` (213 linhas, uma por pasta), e o CORS e os dois cabeçalhos com uma regra `/*` no `_headers`. Os dois foram testados numa cópia local e funcionam, mas não foram aplicados.
