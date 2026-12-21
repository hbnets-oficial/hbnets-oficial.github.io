# Site da HBnets

Código do site [hbnets.com.br](https://hbnets.com.br). O site é estático (só HTML, CSS, JavaScript, imagens e vídeos) e é publicado pelo GitHub Pages.

## Como o site vai ao ar

1. Toda alteração enviada (push) para a branch `main` dispara o workflow **Publicar site** (`.github/workflows/publicar.yml`).
2. O workflow monta o site (`npm run build`), confere todos os endereços (`npm run check:links`) e os preços (`npm run check:prices`), abre todas as páginas num navegador e preenche o formulário até a confirmação (`npm run test:publicar`), e só então publica.
3. Se uma conferência falhar, nada é publicado e o site continua como estava.

Ou seja: **push na `main` = publicar**. Trabalhe em outra branch e só junte na `main` quando quiser que vá ao ar.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala as ferramentas (uma vez por computador). |
| `npm run build` | Monta o site em `dist/client/_hbnets_content/`, exatamente o que vai ao ar. |
| `npm run check:links` | Confere links, imagens, vídeos, scripts, estilos, âncoras e endereços dentro dos estilos. |
| `npm run check:prices` | Confere se cada preço mostrado no site é igual ao catálogo (`src/planos.mjs`) e se a cópia do Apps Script também é. |
| `npm run planos:planilha` | Depois de mudar um preço em `src/planos.mjs`, atualiza a cópia do Apps Script. |
| `npm run test:publicar` | Os testes que rodam antes de cada publicação: formulário completo e todas as páginas. Usam uma planilha de mentira. |
| `node tests/support/static-server.mjs` | Abre o site montado em `http://127.0.0.1:4173` para olhar no navegador. |
| `npx playwright test` | Testes no navegador (precisa de `npm run build` antes). Para usar outra porta: `HB_TEST_PORT=4181 npx playwright test`. |

## Onde fica cada coisa

| Pasta ou arquivo | Conteúdo |
|---|---|
| `index.html` e as pastas de cada página (`quem-somos/`, `central-de-ajuda/`, `tv-e-streaming/`...) | O texto e a estrutura de cada página. |
| `partials/header.html` e `partials/footer.html` | Cabeçalho e rodapé, iguais em todas as páginas. A montagem coloca os dois no lugar dos marcadores `<!-- hb:header -->` e `<!-- hb:footer -->`. |
| `src/planos.mjs` | Catálogo dos planos: **o único lugar onde os preços são escritos**. Nas páginas, `{{preco 700-tv}}` e `{{menor-preco}}` são trocados pelo valor na montagem. |
| `styles.css` | Estilo original do site (camada `legacy`). |
| `src/styles/` | Estilo organizado em camadas (`tokens`, `base`, `components`...) e, por último, os ajustes por área (`areas/shared.css`, `areas/home.css`, `areas/pages.css`). |
| `src/js/` | Comportamento das páginas, um arquivo por assunto (`header/`, `components/`, `shared/`). `src/js/features.mjs` lista as partes, a ordem e em que páginas cada uma entra. `src/js/consent.js` cuida do aviso de cookies e só carrega o Google Tag Manager depois do aceite. `src/js/components/hero-banner.mjs` troca sozinho os banners do topo da página inicial. |
| `imgs/hero-banners/` | Banners do topo da página inicial (imagem e vídeo, com versão própria para celular). |
| `formulario/` | Formulário de contratação. Não tem link no site: é o endereço enviado pelo WhatsApp. Não aparece no Google. A proteção contra robôs está descrita abaixo. |
| `imgs/`, `assets/`, `fonts/` | Imagens, vídeos e fontes. `imgs/marca/` tem o ícone do site e a imagem de compartilhamento. |
| `integracoes/google-sheets/` | Cópia de referência do Google Apps Script que grava o formulário na planilha, com o catálogo de planos e preços. |
| `build.mjs` | A montagem do site (veja abaixo). |
| `tests/` | Conferências automáticas (`check-links.mjs`, `check-prices.mjs`) e testes do navegador (Playwright). |

## O que a montagem faz (`build.mjs`)

1. Copia só o que é publicado. PNG e JPG ficam de fora (o site usa WebP), menos os ícones de `imgs/marca/`.
2. Coloca o cabeçalho e o rodapé em todas as páginas e troca os marcadores de preço pelos valores de `src/planos.mjs`.
3. Preenche título, descrição, endereço canônico, prévia para WhatsApp e redes sociais, ícones e o `sitemap.xml`. O formulário e a página 404 ficam fora do Google.
4. Junta e compacta os scripts e estilos. **Script por página**: cada página recebe um arquivo (em `/assets/js/`) só com as partes de `src/js/features.mjs` que ela usa.
5. Coloca o aviso de cookies em todas as páginas, antes de qualquer outro script.
6. **Estilo por página**: cada página recebe um arquivo de estilo (em `/assets/css/`) só com as regras que podem valer para ela. Uma classe conta como usada se aparece no HTML ou nos scripts da página, então nada que o JavaScript liga depois se perde. Para montar com o estilo completo (útil em comparações): `HB_NO_PURGE=1 npm run build`.
7. **Versões automáticas**: cada script e estilo recebe `?v=` com um resumo do conteúdo. Quando o arquivo muda, a versão muda sozinha e o visitante recebe o novo; quando não muda, continua no cache. Não é preciso trocar versões à mão.
8. Deixa de fora imagens e vídeos que nenhuma página usa.

## Formulário e proteção contra robôs

O formulário grava o pedido na planilha da empresa pelo Apps Script (`integracoes/google-sheets/`). Antes de gravar, o Apps Script recusa:

1. pedidos com o campo escondido `campo_armadilha` preenchido (só robôs veem esse campo);
2. pedidos preenchidos em menos de 15 segundos;
3. pedidos sem a verificação "não sou um robô" (Cloudflare Turnstile), quando ela está ligada;
4. mais de 30 envios em 10 minutos.

Um pedido repetido (mesmo número de pedido) não é gravado de novo. O Turnstile fica desligado enquanto `TURNSTILE_SITE_KEY` (em `formulario/review.js`) estiver vazio; para ligar, siga a ordem do `integracoes/google-sheets/LEIA-ME.md`. A chave secreta fica só nas propriedades do Apps Script, nunca neste repositório.

Nos testes, nunca deixe o navegador chegar a `script.google.com`: isso gravaria um pedido de verdade na planilha.

## Tema de Natal

Galhos de pinheiro com bolinhas penduradas (`galhos.mjs`, com física; no celular só um galho), neve caindo na página (`neve.mjs`) e neve com gorro nos botões (`botoes.mjs`). Fica em `src/js/natal/`, `src/styles/areas/natal.css` e `imgs/natal/`.

- **Automático todo ano:** aparece de 1º a 31 de dezembro (horário de Brasília) e nos outros meses o site fica normal. A regra está em `src/js/natal/temporada.mjs`.
- A neve não cai no formulário, não aparece para quem pediu menos movimento no aparelho e usa menos flocos no celular e em aparelho simples. A animação roda na placa de vídeo, sem código por quadro.
- O galho encolhe, ou não aparece, quando encostaria em um texto do começo da página.
- Botão novo que deva ganhar neve e gorro: inclua a classe na lista de `src/js/natal/botoes.mjs`. O botão Continuar do formulário fica de fora de propósito (a barra dele é recortada no iPhone).
- Para ver o site sem o tema em um navegador: `localStorage.setItem("hb_natal", "nao")` e recarregar.

## Regras importantes

- Regras de texto, cores e publicação para quem edita o site: [AGENTS.md](AGENTS.md).
- Preços: mude só em `src/planos.mjs`, rode `npm run planos:planilha` e implante a cópia no Apps Script da planilha. Se o Apps Script ficar com outro preço, é o valor dele que vai para a planilha.
- Privacidade (LGPD): nenhum rastreador carrega antes do aceite do visitante. Não coloque códigos de rastreamento direto no HTML; use `src/js/consent.js`.
- Nunca grave senhas, chaves ou tokens em arquivos deste repositório.
