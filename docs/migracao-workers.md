# Migração do Cloudflare Pages para Workers

**Concluída em 25 de dezembro de 2026.** `macrolexicon.org` e `www` são servidos pelo Worker `macrolexicon`. O deploy sai da `main`, e o projeto do Pages foi apagado.

## O que foi diferente do roteiro

- **Rota do ensaio (C1):** o padrão precisa ser `macrolexicon.org/*`. Com `*.macrolexicon.org/*`, a rota só pega subdomínios, e o domínio principal continua no Pages.
- **DNS (C2 e C3):** remover os domínios no projeto do Pages apagou os `CNAME` automaticamente. Não foi preciso apagá-los à mão.
- **Web Analytics (C4):** o do Pages sumiu. Foi refeito como site novo para `macrolexicon.org`, com instalação automática (**Enable**).
- **Conferir o script do Web Analytics:** ele só é posto em pedidos de navegador. O `curl` simples não o mostra, mesmo com tudo certo. Este mostra:

      curl -s -A 'Mozilla/5.0' -H 'Accept: text/html' https://macrolexicon.org/ | grep -c cloudflareinsights    # 1

- **Pages apagado no mesmo dia (F4):** o roteiro previa esperar a noite de 27/01/2027. A parte E, na volta ao Pages, não vale mais: para desfazer um deploy, use **Worker > Deployments** e volte para a versão anterior.
- **`workers.dev` e prévias (F2):** desligados no `wrangler.jsonc` (`workers_dev` e `preview_urls`), com efeito no primeiro deploy depois disso. O teste da parte B não funciona mais.

Abaixo, o roteiro como foi escrito antes da troca, para registro. Só a última parte, "Como o `_headers` funciona", descreve o site de hoje e deve ser mantida em dia.

---

# Roteiro do painel (registro)

Escrito em 25/12/2026, com a documentação do Cloudflare lida nesse dia. Os passos são do Ricardo, no painel. Os passos A e B não mudam nada para quem visita o site.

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
    curl -sI $H/v1/meta.json       # 200, application/json, access-control-allow-origin: *, cache-control: public, no-cache
    curl -sI $H/share/pt/ | grep -i cache-control    # no-store, sem mais nada
    E=$(curl -sI $H/v1/meta.json | tr -d '\r' | sed -n 's/^etag: //Ip')
    curl -s -o /dev/null -w '%{http_code}\n' -H "If-None-Match: $E" $H/v1/meta.json    # 304

Abra no navegador a página inicial, uma reunião e um endereço que não existe, em português e em inglês.

**Não faça o teste do Python aqui.** A zona `workers.dev` também tem o Browser Integrity Check sempre ligado ([documentação](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#browser-integrity-check-on-workersdev)). O erro 1010 nesse endereço é esperado e não diz nada sobre o domínio próprio.

## C. A troca

### C0. Dois ajustes na zona, antes da troca

Os dois valem para a zona `macrolexicon.org` inteira e têm efeito na hora, também no site atual do Pages. Faça-os ao menos quatro horas antes do C1: um navegador que já guardou um arquivo com o prazo antigo pode usá-lo por até quatro horas.

1. **Desligar o Email Address Obfuscation.** **Security > Settings**, filtro **Client-side abuse**, **Email Address Obfuscation** em **Off**. Ele troca os e-mails das páginas por um código e com isso altera o texto dos comunicados: no 223 em inglês, quem lê sem JavaScript via "[email protected]" no lugar do endereço da assessoria de imprensa do Banco Central. Com ele desligado, o e-mail de contato da página Sobre também fica legível para robôs. [Documentação](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/).
2. **Respeitar o cache definido pelo site.** **Caching > Configuration**, **Browser Cache TTL** em **Respect Existing Headers**. O padrão, de 4 horas, substitui todo prazo menor que ele, e o `_headers` pede que o navegador confira a cada visita (`no-cache`). [Documentação](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/set-browser-ttl/).

Em 25/12/2026, às 18h45, o site no ar já respondia como se os dois estivessem feitos: e-mails no texto original e `max-age=0` no CSV e nos `.js`, que horas antes traziam `max-age=14400`. Confira no painel. Os testes estão na parte D.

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

**Email Address Obfuscation desligado (C0).** O e-mail tem de aparecer no HTML, e o código do Cloudflare, não:

    curl -s $S/en/meeting/223/ | grep -o 'imprensa@bcb.gov.br'                              # imprensa@bcb.gov.br
    for p in /sobre/ /en/about/ /en/meeting/223/; do
      curl -s $S$p | grep -c 'email-protection'; done                                       # 0 nas três

**Browser Cache TTL em "Respect Existing Headers" (C0).** Se aparecer `max-age=14400`, a zona ainda impõe as 4 horas:

    for p in / /reuniao/232/ /v1/meta.json /v1/meetings.csv /feed.xml /sitemap.xml /llms.txt /timeline.js /assets/site.css /nada /en/meeting/nada/x; do
      curl -sI $S$p | grep -i '^cache-control'; done                                        # tudo public, no-cache

**Segunda visita sem baixar de novo.** Com o ETag da primeira resposta, a segunda tem de ser 304:

    for p in /v1/meta.json /v1/meetings.csv /timeline.js /assets/site.css; do
      E=$(curl -sI $S$p | tr -d '\r' | sed -n 's/^etag: //Ip')
      curl -s -o /dev/null -w "%{http_code} $p\n" -H "If-None-Match: $E" $S$p; done         # tudo 304

As páginas HTML ficam fora deste teste: com o script do Web Analytics (C4), podem sair sem ETag (ver "Como o `_headers` funciona").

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

O Pages continua a publicar a `main` em `macrolexicon.pages.dev`. Ele não usa o `wrangler.jsonc`, que não tem `pages_build_output_dir`. Deixe assim por enquanto: a cópia para a volta fica em dia. O `_headers` novo também vale no Pages: no `wrangler pages dev`, as páginas saíram com os mesmos cabeçalhos, e as 404, com o `no-store` do próprio Pages.

**F2. Fechar o `workers.dev`**, para não haver outra cópia do site na internet: `"workers_dev": false` no `wrangler.jsonc`. Só pelo painel não basta, porque o deploy seguinte liga de novo.

**F3. Tirar o aviso do `User-Agent`** da documentação da API, do `llms.txt` e dos exemplos de Python (versão 1.2, `docs/status.md`).

**F4. Desligar o Pages depois da noite de 27/01/2027**, com a página da reunião 284 publicada pelo Worker e o Web Analytics contando:

1. **Projeto do Pages > Settings > Build > Branch control**: desligue os deploys automáticos.
2. Uma ou duas semanas depois, sem problema, apague o projeto. Isso não tem volta, e `macrolexicon.pages.dev` deixa de existir. Antes, confira se nenhum domínio continua ligado a ele e se nenhum registro DNS aponta para `pages.dev`.

## O que muda no site

Comparação de 25/12/2026, do site publicado com o `wrangler dev` 4.177.0 local, nos 366 arquivos. Sem contar o script do Web Analytics, 363 são idênticos byte a byte; nos outros três, só os e-mails mudavam. Os cabeçalhos do Worker são os do `_headers` atual. Diferenças:

| O quê | Pages | Worker | Efeito |
|---|---|---|---|
| Endereço sem barra final, `/index.html`, `/404.html` | 308 | 307 | O destino é o mesmo, e o `canonical` já aponta para o endereço com barra. O 307 não é guardado pelo navegador. |
| CORS, `Referrer-Policy`, `X-Content-Type-Options` | por padrão do Pages | iguais, pelo `_headers` | Nenhum. |
| `Cache-Control` das páginas e dos arquivos | 0, com revalidação (4 horas em CSV, JS, imagens, fontes e `robots.txt`, pela zona) | `no-cache`: o navegador guarda, mas confere a cada visita | O mesmo de `max-age=0, must-revalidate`. Dado novo aparece logo depois do deploy. |
| `Cache-Control` das 404 | `no-store` | `no-cache` | Nenhum na prática: a 404 é conferida a cada visita. |
| Tipo dos arquivos `.js` | `application/javascript` | `text/javascript; charset=utf-8` | Nenhum. |
| Script do Web Analytics | posto pelo Pages | ausente | Passo C4. |
| E-mails nas páginas (`/sobre/`, `/en/about/`, `/en/meeting/223/`) | trocados por um código pela zona, até o passo C0 | texto original | Testes na parte D. |

O 308 pode ser reproduzido com um arquivo `_redirects` (213 linhas, uma por pasta). Foi testado numa cópia local e funciona, mas não foi aplicado.

## Como o `_headers` funciona

`site/_headers` é um arquivo fixo, escrito à mão. O build não mexe nele. São duas regras, e o número não cresce com o site.

- **Tudo (`/*`):** `Cache-Control: public, no-cache`, mais o CORS, o `Referrer-Policy` e o `nosniff` que o Pages punha por padrão. O CORS de `/v1/` vem daqui. Uma regra própria para `/v1/*` só repetiria o cabeçalho, e o Cloudflare junta valores repetidos (`*, *`), o que o quebraria.
- **Cartões de compartilhamento (`/share/*`):** `no-store`. A linha `! Cache-Control` retira antes o valor de `/*`, pelo mesmo motivo.

**Por que `no-cache`.** Apesar do nome, ele deixa o navegador guardar a cópia, mas obriga a perguntar ao servidor antes de usá-la. Cada arquivo tem um ETag, um código do conteúdo. Se ele não mudou, a resposta é um 304, sem corpo; se mudou, vem o arquivo novo. Assim:

- o dado novo aparece logo depois do deploy, sem prazo de espera;
- uma 404 aberta antes da hora, como `/reuniao/284/` na noite da decisão, não fica presa no navegador;
- vale também para `/assets/`, onde os nomes não mudam a cada versão.

O custo é uma pergunta ao servidor por arquivo a cada visita, como era no Pages. Testado em 25/12/2026: no `wrangler dev` 4.177.0, ETag em todos os arquivos e 304 na segunda requisição; no site publicado, o mesmo em `/v1/meta.json`, `/v1/meetings.csv`, `/timeline.js` e `/assets/site.css`.

**Limite nas páginas HTML.** No site publicado, elas saem sem ETag, como já acontecia no Pages, e são baixadas de novo a cada visita (a de uma reunião tem cerca de 6 kB comprimida). A causa provável é a instalação automática do Web Analytics, que altera a página na passagem pelo Cloudflare. A página continua sempre atual; só não há a economia do 304.

**O que foi descartado.** Uma regra para cada endereço, com 5 minutos nas páginas e `no-store` nas 404, porque as regras valem pelo endereço e não pelo código da resposta. Eram 82 regras, de um limite de 100, e o número crescia com as reuniões e os verbetes.
