# Site da HBnets

Código do site [hbnets.com.br](https://hbnets.com.br). O site é estático (só HTML, CSS, JavaScript, imagens e vídeos) e é publicado pelo GitHub Pages.

## Como o site vai ao ar

1. Toda alteração enviada (push) para a branch `main` dispara o workflow **Publicar site** (`.github/workflows/publicar.yml`).
2. O workflow monta o site (`npm run build`), confere todos os endereços (`npm run check:links`) e os preços (`npm run check:prices`) e só então publica.
3. Se uma conferência falhar, nada é publicado e o site continua como estava.

Ou seja: **push na `main` = publicar**. Trabalhe em outra branch e só junte na `main` quando quiser que vá ao ar.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala as ferramentas (uma vez por computador). |
| `npm run build` | Monta o site em `dist/client/_hbnets_content/`, exatamente o que vai ao ar. |
| `npm run check:links` | Confere links, imagens, vídeos, scripts, estilos, âncoras e endereços dentro dos estilos. |
| `npm run check:prices` | Confere se cada preço mostrado no site é igual ao catálogo da planilha (Apps Script). |
| `node tests/support/static-server.mjs` | Abre o site montado em `http://127.0.0.1:4173` para olhar no navegador. |
| `npx playwright test` | Testes no navegador (precisa de `npm run build` antes). Para usar outra porta: `HB_TEST_PORT=4181 npx playwright test`. |

## Onde fica cada coisa

| Pasta ou arquivo | Conteúdo |
|---|---|
| `index.html` e as pastas de cada página (`quem-somos/`, `central-de-ajuda/`, `tv-e-streaming/`...) | O texto e a estrutura de cada página. |
| `partials/header.html` e `partials/footer.html` | Cabeçalho e rodapé, iguais em todas as páginas. A montagem coloca os dois no lugar dos marcadores `<!-- hb:header -->` e `<!-- hb:footer -->`. |
| `styles.css` | Estilo original do site (camada `legacy`). |
| `src/styles/` | Estilo organizado em camadas (`tokens`, `base`, `components`...) e, por último, os ajustes por área (`areas/shared.css`, `areas/home.css`, `areas/pages.css`). |
| `script.js` e `src/js/` | Comportamento das páginas. `src/js/consent.js` cuida do aviso de cookies e só carrega o Google Tag Manager depois do aceite. `src/js/components/hero-banner.mjs` troca sozinho os banners do topo da página inicial. |
| `imgs/hero-banners/` | Banners do topo da página inicial (imagem e vídeo, com versão própria para celular). |
| `formulario/` | Formulário de contratação. Não tem link no site: é o endereço enviado pelo WhatsApp. Não aparece no Google. A proteção contra robôs está descrita abaixo. |
| `imgs/`, `assets/`, `fonts/` | Imagens, vídeos e fontes. `imgs/marca/` tem o ícone do site e a imagem de compartilhamento. |
| `integracoes/google-sheets/` | Cópia de referência do Google Apps Script que grava o formulário na planilha, com o catálogo de planos e preços. |
| `build.mjs` | A montagem do site (veja abaixo). |
| `tests/` | Conferências automáticas (`check-links.mjs`, `check-prices.mjs`) e testes do navegador (Playwright). |

## O que a montagem faz (`build.mjs`)

1. Copia só o que é publicado. PNG e JPG ficam de fora (o site usa WebP), menos os ícones de `imgs/marca/`.
2. Coloca o cabeçalho e o rodapé em todas as páginas.
3. Preenche título, descrição, endereço canônico, prévia para WhatsApp e redes sociais, ícones e o `sitemap.xml`. O formulário e a página 404 ficam fora do Google.
4. Junta e compacta os scripts e estilos.
5. Coloca o aviso de cookies em todas as páginas, antes de qualquer outro script.
6. **Estilo por página**: cada página recebe um arquivo de estilo (em `/assets/css/`) só com as regras que podem valer para ela. Uma classe conta como usada se aparece no HTML da página ou em qualquer script do site, então nada que o JavaScript liga depois se perde. Para montar com o estilo completo (útil em comparações): `HB_NO_PURGE=1 npm run build`.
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

## Regras importantes

- Regras de texto, cores e publicação para quem edita o site: [AGENTS.md](AGENTS.md).
- Preços: o catálogo `PLANOS_HBNETS` do Apps Script e os preços das páginas precisam ser iguais; se não forem, o formulário recusa o pedido. `npm run check:prices` avisa antes de publicar.
- Privacidade (LGPD): nenhum rastreador carrega antes do aceite do visitante. Não coloque códigos de rastreamento direto no HTML; use `src/js/consent.js`.
- Nunca grave senhas, chaves ou tokens em arquivos deste repositório.
